-- Scheduled execution. REQUIRES manual one-time setup (see docs/NOTIFICATION_SETUP_BN.md):
--   1) Enable extensions pg_cron and pg_net (Dashboard → Database → Extensions).
--   2) Store the secrets in Vault:  select vault.create_secret('<PROJECT_URL>','study_project_url');
--                                   select vault.create_secret('<CRON_SECRET>','study_cron_secret');
-- This file is safe to run even if the extensions are missing (it then does nothing and raises a NOTICE).
do $$
begin
  if not exists (select 1 from pg_extension where extname='pg_cron') or not exists (select 1 from pg_extension where extname='pg_net') then
    raise notice 'pg_cron/pg_net not enabled — enable them, then re-run this migration.'; return;
  end if;
  perform cron.unschedule(jobid) from cron.job where jobname in ('study-process-notifications','study-plan-daily','study-reconcile-missed');
  -- every minute: ask the Edge Function to process due jobs
  perform cron.schedule('study-process-notifications','* * * * *', $cmd$
    select net.http_post(
      url := (select decrypted_secret from vault.decrypted_secrets where name='study_project_url') || '/functions/v1/process-study-notifications',
      headers := jsonb_build_object('Content-Type','application/json','x-cron-secret',(select decrypted_secret from vault.decrypted_secrets where name='study_cron_secret')),
      body := '{}'::jsonb, timeout_milliseconds := 20000) $cmd$);
  perform cron.schedule('study-plan-daily','*/10 * * * *', $cmd$ select public.study_plan_daily_summaries() $cmd$);
  perform cron.schedule('study-reconcile-missed','*/5 * * * *', $cmd$ select public.study_reconcile_missed() $cmd$);
end $$;
