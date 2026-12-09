-- Row Level Security: every row is private to its owner. Clients can NEVER write notification jobs or logs.
alter table public.study_scheduler_settings enable row level security;
alter table public.study_routines enable row level security;
alter table public.study_routine_sessions enable row level security;
alter table public.study_push_subscriptions enable row level security;
alter table public.study_notification_jobs enable row level security;
alter table public.study_notification_logs enable row level security;

drop policy if exists sss_own on public.study_scheduler_settings;
create policy sss_own on public.study_scheduler_settings for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists sr_own on public.study_routines;
create policy sr_own on public.study_routines for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists srs_own on public.study_routine_sessions;
create policy srs_own on public.study_routine_sessions for all to authenticated using (user_id = auth.uid())
  with check (user_id = auth.uid() and (routine_id is null or exists(select 1 from public.study_routines r where r.id = routine_id and r.user_id = auth.uid())));
drop policy if exists sps_own on public.study_push_subscriptions;
create policy sps_own on public.study_push_subscriptions for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
-- jobs & logs: read-only for the owner (history). No insert/update/delete policy => denied.
drop policy if exists snj_read on public.study_notification_jobs;
create policy snj_read on public.study_notification_jobs for select to authenticated using (user_id = auth.uid());
drop policy if exists snl_read on public.study_notification_logs;
create policy snl_read on public.study_notification_logs for select to authenticated using (user_id = auth.uid());

revoke all on public.study_scheduler_settings, public.study_routines, public.study_routine_sessions, public.study_push_subscriptions, public.study_notification_jobs, public.study_notification_logs from anon, public;
grant select, insert, update, delete on public.study_scheduler_settings, public.study_routines, public.study_routine_sessions, public.study_push_subscriptions to authenticated;
grant select on public.study_notification_jobs, public.study_notification_logs to authenticated;
grant all on all tables in schema public to service_role;
