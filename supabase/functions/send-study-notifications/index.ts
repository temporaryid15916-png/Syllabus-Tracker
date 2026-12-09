// deno-lint-ignore-file no-explicit-any
// User-invoked (JWT required). action "test": sends a test push to the CALLER's own subscriptions only.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { setupPush, sendOne, json, cors } from '../_shared/push.ts';
import { buildPayload } from '../_shared/logic.js';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  const auth = req.headers.get('Authorization') ?? '';
  if (!auth.startsWith('Bearer ')) return json({ error: 'unauthorized' }, 401);
  const url = Deno.env.get('SUPABASE_URL')!;
  const asUser = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
  const { data: u, error } = await asUser.auth.getUser();
  if (error || !u?.user) return json({ error: 'unauthorized' }, 401);
  let body: any = {}; try { body = await req.json(); } catch (_) { /* empty */ }
  if (body.action !== 'test') return json({ error: 'unknown action' }, 400);
  try { setupPush(); } catch (e) { return json({ error: String((e as Error).message) }, 500); }

  const db = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
  const uid = u.user.id;
  // basic abuse guard: max 5 tests per 10 minutes per user
  const since = new Date(Date.now() - 10 * 60000).toISOString();
  const { count } = await db.from('study_notification_logs').select('id', { count: 'exact', head: true }).eq('user_id', uid).is('job_id', null).gte('created_at', since);
  if ((count ?? 0) >= 5) return json({ error: 'rate limited — try again in a few minutes' }, 429);
  const { data: st } = await db.from('study_scheduler_settings').select('lang').eq('user_id', uid).maybeSingle();
  const { data: subs } = await db.from('study_push_subscriptions').select('*').eq('user_id', uid).eq('enabled', true);
  if (!subs?.length) return json({ summary: { sent: 0, failed: 0, expired: 0, note: 'no active subscription on any device' } });
  const payload = buildPayload('test', null, st?.lang === 'bn' ? 'bn' : 'en');
  const out = { sent: 0, failed: 0, expired: 0 };
  for (const s of subs) {
    const r = await sendOne(s, payload, 300);
    if (r.ok) { out.sent++; await db.from('study_push_subscriptions').update({ last_success_at: new Date().toISOString(), failure_count: 0, status: 'active' }).eq('id', s.id); }
    else if (r.gone) { out.expired++; await db.from('study_push_subscriptions').update({ enabled: false, status: 'expired', last_error: r.error }).eq('id', s.id); }
    else { out.failed++; }
    await db.from('study_notification_logs').insert({ user_id: uid, subscription_id: s.id, outcome: r.ok ? 'sent' : r.gone ? 'expired' : 'failed', http_status: r.status, error: r.error });
  }
  return json({ summary: out });
});
