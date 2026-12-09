-- Smart Study Scheduler — schema. Adds NEW tables only; no existing table, column, RPC or Community object is touched.
create extension if not exists pgcrypto;

create table if not exists public.study_scheduler_settings(
  user_id uuid primary key references auth.users(id) on delete cascade,
  early_default int not null default 10 check (early_default between 0 and 240),
  daily_summary boolean not null default true,
  daily_summary_time time not null default '07:00',
  recovery_hours int not null default 48 check (recovery_hours between 1 and 720),
  notifications_enabled boolean not null default true,
  timezone text not null default 'Asia/Dhaka',
  lang text not null default 'en' check (lang in ('en','bn')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());

create table if not exists public.study_routines(
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  mode text not null check (mode in ('single','range','recurring')),
  start_date date not null, end_date date,
  weekdays smallint[] not null default '{}', interval_weeks int not null default 1 check (interval_weeks between 1 and 8),
  status text not null default 'active' check (status in ('active','paused')),
  notes text not null default '', notify jsonb not null default '{}'::jsonb,
  slots jsonb not null default '[]'::jsonb, exdates jsonb not null default '[]'::jsonb,
  version int not null default 1, timezone text not null default 'Asia/Dhaka',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create index if not exists study_routines_user_idx on public.study_routines(user_id, status);

create table if not exists public.study_routine_sessions(
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  routine_id uuid references public.study_routines(id) on delete cascade,
  occurrence_key text not null,
  slot_id text,
  session_date date not null,
  start_at timestamptz not null, end_at timestamptz not null,
  duration_min int not null check (duration_min between 1 and 1440),
  break_min int not null default 0 check (break_min between 0 and 240),
  book text not null, chapter int not null check (chapter > 0), chapter_name text not null default '',
  status text not null default 'scheduled' check (status in ('scheduled','in_progress','completed','missed','rescheduled','skipped')),
  actual_seconds int not null default 0 check (actual_seconds >= 0),
  completed_at timestamptz, moved_to uuid, moved_from uuid,
  notify jsonb not null default '{}'::jsonb, notes text not null default '',
  is_override boolean not null default false, manual_entry boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  constraint study_sessions_occ_unique unique (user_id, occurrence_key),
  constraint study_sessions_time_ok check (end_at > start_at));
create index if not exists study_sessions_user_date_idx on public.study_routine_sessions(user_id, session_date);
create index if not exists study_sessions_due_idx on public.study_routine_sessions(status, start_at);
create index if not exists study_sessions_routine_idx on public.study_routine_sessions(routine_id);

create table if not exists public.study_push_subscriptions(
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null unique, p256dh text not null, auth text not null,
  device_id text, device_label text, user_agent text,
  enabled boolean not null default true, status text not null default 'active' check (status in ('active','expired','revoked','failing')),
  failure_count int not null default 0, last_success_at timestamptz, last_failure_at timestamptz, last_error text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create index if not exists study_push_user_idx on public.study_push_subscriptions(user_id, enabled);

create table if not exists public.study_notification_jobs(
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  session_id uuid references public.study_routine_sessions(id) on delete cascade,
  kind text not null check (kind in ('upcoming','start','missed','completion','daily_summary','snooze')),
  scheduled_for timestamptz not null,
  status text not null default 'pending' check (status in ('pending','processing','sent','failed','cancelled','dead')),
  attempts int not null default 0, next_attempt_at timestamptz not null,
  idempotency_key text not null unique,
  payload jsonb not null default '{}'::jsonb, locked_at timestamptz, last_error text, sent_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create index if not exists study_jobs_due_idx on public.study_notification_jobs(status, next_attempt_at);
create index if not exists study_jobs_session_idx on public.study_notification_jobs(session_id);
create index if not exists study_jobs_user_idx on public.study_notification_jobs(user_id, created_at desc);

create table if not exists public.study_notification_logs(
  id uuid primary key default gen_random_uuid(),
  job_id uuid references public.study_notification_jobs(id) on delete set null,
  user_id uuid not null references auth.users(id) on delete cascade,
  subscription_id uuid references public.study_push_subscriptions(id) on delete set null,
  outcome text not null check (outcome in ('sent','failed','expired','skipped','retry')),
  http_status int, error text, created_at timestamptz not null default now());
create index if not exists study_logs_user_idx on public.study_notification_logs(user_id, created_at desc);
create index if not exists study_logs_job_idx on public.study_notification_logs(job_id);

-- generic updated_at maintenance
create or replace function public.study_touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at := coalesce(new.updated_at, now()); if tg_op='UPDATE' and new.updated_at = old.updated_at then new.updated_at := now(); end if; return new; end $$;
do $$ declare t text; begin
  foreach t in array array['study_scheduler_settings','study_routines','study_routine_sessions','study_push_subscriptions','study_notification_jobs'] loop
    execute format('drop trigger if exists trg_%1$s_touch on public.%1$s; create trigger trg_%1$s_touch before update on public.%1$s for each row execute function public.study_touch_updated_at();', t);
  end loop; end $$;
