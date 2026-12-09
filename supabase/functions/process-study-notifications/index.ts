// deno-lint-ignore-file no-explicit-any
// Invoked every minute by pg_cron (via pg_net) with header x-cron-secret. Claims due jobs atomically (FOR UPDATE SKIP LOCKED),
// validates each against the current session state, sends Web Push, logs every outcome, retries with exponential backoff.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { setupPush, sendOne, json, cors } from '../_shared/push.ts';
import { buildPayload, decide, nextState, safeEqual, dhakaTime } from '../_shared/logic.js';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (!safeEqual(req.headers.get('x-cron-secret'), Deno.env.get('CRON_SECRET'))) return json({ error: 'unauthorized' }, 401);
  try { setupPush(); } catch (e) { return json({ error: String((e as Error).message) }, 500); }
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
  const sum = { claimed: 0, sent: 0, cancelled: 0, retried: 0, dead: 0, expired: 0 };

  await db.rpc('study_reconcile_missed');
  const { data: jobs, error } = await db.rpc('study_claim_jobs', { p_limit: 50 });
  if (error) return json({ error: error.message }, 500);
  sum.claimed = jobs?.length ?? 0;

  for (const job of jobs ?? []) {
    const finish = (patch: any) => db.from('study_notification_jobs').update({ ...patch, locked_at: null }).eq('id', job.id);
    const log = (row: any) => db.from('study_notification_logs').insert({ job_id: job.id, user_id: job.user_id, ...row });
    try {
      const { data: st } = await db.from('study_scheduler_settings').select('notifications_enabled,lang').eq('user_id', job.user_id).maybeSingle();
      if (st && st.notifications_enabled === false) { await finish({ status: 'cancelled', last_error: 'notifications disabled' }); await log({ outcome: 'skipped', error: 'disabled' }); sum.cancelled++; continue; }
      const lang = st?.lang === 'bn' ? 'bn' : 'en';
      let sess: any = null;
      if (job.session_id) { const r = await db.from('study_routine_sessions').select('*').eq('id', job.session_id).maybeSingle(); sess = r.data; }
      let action = decide(job.kind, sess);
      if (action === 'markMissed') { await db.from('study_routine_sessions').update({ status: 'missed' }).eq('id', sess.id).eq('status', 'scheduled'); sess.status = 'missed'; action = 'send'; }
      if (action === 'cancel') { await finish({ status: 'cancelled', last_error: 'no longer relevant' }); sum.cancelled++; continue; }

      let extra: any = { early: job.payload?.early };
      if (job.kind === 'daily_summary') {
        const day = job.payload?.date;
        const { data: ds } = await db.from('study_routine_sessions').select('book,chapter_name,start_at').eq('user_id', job.user_id).eq('session_date', day).in('status', ['scheduled', 'in_progress']).order('start_at');
        if (!ds?.length) { await finish({ status: 'cancelled', last_error: 'empty day' }); sum.cancelled++; continue; }
        extra = { count: ds.length, first: `${ds[0].book} ${dhakaTime(ds[0].start_at)}` };
      }
      const payload = buildPayload(job.kind, sess, lang, extra);
      const { data: subs } = await db.from('study_push_subscriptions').select('*').eq('user_id', job.user_id).eq('enabled', true);
      if (!subs?.length) { await finish({ status: 'cancelled', last_error: 'no active subscription' }); await log({ outcome: 'skipped', error: 'no subscription' }); sum.cancelled++; continue; }

      let okCount = 0, transient = 0, lastErr = '';
      const ttl = job.kind === 'daily_summary' ? 6 * 3600 : 1800;
      for (const sub of subs) {
        const r = await sendOne(sub, payload, ttl);
        if (r.ok) {
          okCount++; await log({ subscription_id: sub.id, outcome: 'sent', http_status: r.status });
          await db.from('study_push_subscriptions').update({ last_success_at: new Date().toISOString(), failure_count: 0, status: 'active', last_error: null }).eq('id', sub.id);
        } else if (r.gone) {
          sum.expired++; await log({ subscription_id: sub.id, outcome: 'expired', http_status: r.status, error: r.error });
          await db.from('study_push_subscriptions').update({ enabled: false, status: 'expired', last_failure_at: new Date().toISOString(), last_error: r.error }).eq('id', sub.id);
        } else {
          transient++; lastErr = r.error ?? ''; await log({ subscription_id: sub.id, outcome: 'failed', http_status: r.status, error: r.error });
          const fc = (sub.failure_count ?? 0) + 1;
          await db.from('study_push_subscriptions').update({ failure_count: fc, status: fc >= 5 ? 'failing' : sub.status, last_failure_at: new Date().toISOString(), last_error: r.error }).eq('id', sub.id);
        }
      }
      if (okCount > 0) { await finish({ status: 'sent', sent_at: new Date().toISOString(), last_error: null }); sum.sent++; }
      else if (transient === 0) { await finish({ status: 'cancelled', last_error: 'all subscriptions expired' }); sum.cancelled++; }
      else {
        const ns = nextState(job.attempts, Date.now(), Math.random());
        await finish({ ...ns, last_error: lastErr });
        ns.status === 'dead' ? sum.dead++ : sum.retried++;
      }
    } catch (e) {
      const ns = nextState(job.attempts, Date.now(), Math.random());
      await finish({ ...ns, last_error: String((e as Error).message).slice(0, 300) });
      ns.status === 'dead' ? sum.dead++ : sum.retried++;
    }
  }
  return json({ ok: true, ...sum });
});
