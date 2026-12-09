// deno-lint-ignore-file no-explicit-any
import webpush from 'npm:web-push@3.6.7';

let configured = false;
export function setupPush() {
  if (configured) return;
  const pub = Deno.env.get('VAPID_PUBLIC_KEY'), priv = Deno.env.get('VAPID_PRIVATE_KEY'), subj = Deno.env.get('VAPID_SUBJECT');
  if (!pub || !priv || !subj) throw new Error('VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY / VAPID_SUBJECT secrets are not set');
  webpush.setVapidDetails(subj, pub, priv);
  configured = true;
}
export type SendResult = { ok: boolean; status?: number; gone?: boolean; error?: string };
/** Send one payload to one subscription row. 404/410 => subscription is gone (caller disables it). */
export async function sendOne(sub: any, payload: unknown, ttl = 3600): Promise<SendResult> {
  try {
    const r = await webpush.sendNotification({ endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } }, JSON.stringify(payload), { TTL: ttl, urgency: 'high' });
    return { ok: true, status: r.statusCode };
  } catch (e: any) {
    const status = e?.statusCode as number | undefined;
    return { ok: false, status, gone: status === 404 || status === 410, error: String(e?.body || e?.message || e).slice(0, 300) };
  }
}
export const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
export const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
