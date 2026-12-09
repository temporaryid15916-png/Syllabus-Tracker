-- Server-authoritative job creation. Triggers (SECURITY DEFINER) derive notification jobs from session rows,
-- so a client can never enqueue arbitrary notifications. Idempotency keys make re-runs harmless.
create or replace function public.study_plan_jobs(s public.study_routine_sessions) returns void
language plpgsql security definer set search_path = public as $$
declare early int; n jsonb := coalesce(s.notify,'{}'::jsonb); mk text := to_char(s.start_at at time zone 'UTC','YYYYMMDD"T"HH24MI');
begin
  -- cancel everything still pending for this session, then re-plan (time/status may have changed)
  update public.study_notification_jobs set status='cancelled', updated_at=now()
   where session_id = s.id and status in ('pending','failed') and kind <> 'snooze';
  if s.status not in ('scheduled','in_progress') then
    if s.status = 'completed' and coalesce((n->>'completion')::boolean,false) then null; end if;
    return;
  end if;
  early := coalesce((n->>'early')::int, 10);
  if early > 0 and s.start_at - make_interval(mins=>early) > now() then
    insert into public.study_notification_jobs(user_id,session_id,kind,scheduled_for,next_attempt_at,idempotency_key,payload)
    values (s.user_id,s.id,'upcoming',s.start_at - make_interval(mins=>early),s.start_at - make_interval(mins=>early),'upcoming:'||s.id||':'||mk||':'||early,jsonb_build_object('early',early))
    on conflict (idempotency_key) do update set status='pending', attempts=0, updated_at=now() where study_notification_jobs.status='cancelled';
  end if;
  if coalesce((n->>'start')::boolean,true) and s.start_at > now() - interval '15 minutes' then
    insert into public.study_notification_jobs(user_id,session_id,kind,scheduled_for,next_attempt_at,idempotency_key)
    values (s.user_id,s.id,'start',s.start_at,s.start_at,'start:'||s.id||':'||mk)
    on conflict (idempotency_key) do update set status='pending', attempts=0, updated_at=now() where study_notification_jobs.status='cancelled';
  end if;
  if coalesce((n->>'missed')::boolean,true) then
    insert into public.study_notification_jobs(user_id,session_id,kind,scheduled_for,next_attempt_at,idempotency_key)
    values (s.user_id,s.id,'missed',s.end_at + interval '10 minutes',s.end_at + interval '10 minutes','missed:'||s.id||':'||mk)
    on conflict (idempotency_key) do update set status='pending', attempts=0, updated_at=now() where study_notification_jobs.status='cancelled';
  end if;
  if coalesce((n->>'completion')::boolean,false) then
    insert into public.study_notification_jobs(user_id,session_id,kind,scheduled_for,next_attempt_at,idempotency_key)
    values (s.user_id,s.id,'completion',s.end_at,s.end_at,'completion:'||s.id||':'||mk)
    on conflict (idempotency_key) do update set status='pending', attempts=0, updated_at=now() where study_notification_jobs.status='cancelled';
  end if;
end $$;
revoke all on function public.study_plan_jobs(public.study_routine_sessions) from public, anon, authenticated;

create or replace function public.study_sessions_after_write() returns trigger language plpgsql security definer set search_path = public as $$
begin perform public.study_plan_jobs(new); return new; end $$;
drop trigger if exists trg_study_sessions_jobs on public.study_routine_sessions;
create trigger trg_study_sessions_jobs after insert or update of start_at,end_at,status,notify on public.study_routine_sessions
for each row execute function public.study_sessions_after_write();

-- Snooze: owner-only RPC, creates one extra start-style job N minutes from now.
create or replace function public.snooze_study_session(p_session_id uuid, p_minutes int default 10) returns void
language plpgsql security definer set search_path = public as $$
declare s public.study_routine_sessions; m int := greatest(1, least(coalesce(p_minutes,10), 120));
begin
  select * into s from public.study_routine_sessions where id = p_session_id and user_id = auth.uid();
  if not found then raise exception 'not found' using errcode='42501'; end if;
  if s.status not in ('scheduled','in_progress','missed') then raise exception 'session not snoozable'; end if;
  insert into public.study_notification_jobs(user_id,session_id,kind,scheduled_for,next_attempt_at,idempotency_key,payload)
  values (s.user_id,s.id,'snooze',now()+make_interval(mins=>m),now()+make_interval(mins=>m),'snooze:'||s.id||':'||to_char(date_trunc('minute',now()),'YYYYMMDDHH24MI'),jsonb_build_object('minutes',m))
  on conflict (idempotency_key) do nothing;
end $$;
revoke all on function public.snooze_study_session(uuid,int) from public, anon;
grant execute on function public.snooze_study_session(uuid,int) to authenticated;

-- Worker helpers (service role only)
create or replace function public.study_claim_jobs(p_limit int default 50) returns setof public.study_notification_jobs
language plpgsql security definer set search_path = public as $$
begin
  -- recover jobs stuck in processing (worker crashed) after 5 minutes
  update public.study_notification_jobs set status='pending', locked_at=null where status='processing' and locked_at < now() - interval '5 minutes';
  return query
  with c as (select id from public.study_notification_jobs where status='pending' and next_attempt_at <= now()
             order by next_attempt_at limit greatest(1,least(p_limit,200)) for update skip locked)
  update public.study_notification_jobs j set status='processing', locked_at=now(), attempts=j.attempts+1, updated_at=now()
  from c where j.id=c.id returning j.*;
end $$;
revoke all on function public.study_claim_jobs(int) from public, anon, authenticated;
grant execute on function public.study_claim_jobs(int) to service_role;

-- Reconciliation: any session whose end passed without completion becomes 'missed' (also covers closed apps)
create or replace function public.study_reconcile_missed() returns int language plpgsql security definer set search_path = public as $$
declare n int;
begin
  update public.study_routine_sessions set status='missed', updated_at=now() where status='scheduled' and end_at < now();
  get diagnostics n = row_count; return n;
end $$;
revoke all on function public.study_reconcile_missed() from public, anon, authenticated;
grant execute on function public.study_reconcile_missed() to service_role;

-- Daily summary planner: one job per user per Dhaka day at their chosen time (idempotent)
create or replace function public.study_plan_daily_summaries() returns int language plpgsql security definer set search_path = public as $$
declare n int := 0; r record; d date := (now() at time zone 'Asia/Dhaka')::date; at_ts timestamptz;
begin
  for r in select g.user_id, g.daily_summary_time from public.study_scheduler_settings g
           where g.daily_summary and g.notifications_enabled loop
    at_ts := ((d::text || ' ' || r.daily_summary_time::text)::timestamp at time zone 'Asia/Dhaka');
    if exists(select 1 from public.study_routine_sessions s where s.user_id=r.user_id and s.session_date=d and s.status in ('scheduled','in_progress')) then
      insert into public.study_notification_jobs(user_id,kind,scheduled_for,next_attempt_at,idempotency_key,payload)
      values (r.user_id,'daily_summary',at_ts,at_ts,'daily:'||r.user_id||':'||d,jsonb_build_object('date',d))
      on conflict (idempotency_key) do nothing;
      if found then n := n + 1; end if;
    end if;
  end loop; return n;
end $$;
revoke all on function public.study_plan_daily_summaries() from public, anon, authenticated;
grant execute on function public.study_plan_daily_summaries() to service_role;
