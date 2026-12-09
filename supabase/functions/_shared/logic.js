// Pure, dependency-free logic (unit-tested with Node). Used by both Edge Functions.
export const MAX_ATTEMPTS = 5;
/** Exponential backoff with deterministic jitter: 30s, 60s, 120s, 240s, 480s (+0–10%). */
export function backoffMs(attempt, jitter = 0) { return Math.round(30000 * Math.pow(2, Math.max(0, attempt - 1)) * (1 + 0.1 * jitter)); }
export function nextState(attempts, now = Date.now(), jitter = 0) {
  if (attempts >= MAX_ATTEMPTS) return { status: 'dead' };
  return { status: 'pending', next_attempt_at: new Date(now + backoffMs(attempts, jitter)).toISOString() };
}
const T = {
  en: {
    upcoming: (s, m) => ({ title: `Study soon: ${s.book} 📚`, body: `Starts in ${m} min — ${s.book} — ${s.chapter_name} (${s.time}, ${s.duration_min} min).` }),
    start: (s) => ({ title: `Time to study ${shortSubject(s.book)}! 📚`, body: `Your scheduled session for ${s.book} — ${s.chapter_name} is starting now. (${s.time} · ${s.duration_min} min)` }),
    snooze: (s) => ({ title: `Reminder: ${shortSubject(s.book)} 📚`, body: `Snoozed session: ${s.book} — ${s.chapter_name} (${s.duration_min} min).` }),
    missed: (s) => ({ title: `Missed session: ${shortSubject(s.book)}`, body: `${s.book} — ${s.chapter_name} (${s.time}) was not completed. Open the app to reschedule.` }),
    completion: (s) => ({ title: `Session time is over ✅`, body: `Did you finish ${s.book} — ${s.chapter_name}? Mark it completed in the app.` }),
    daily: (n, first) => ({ title: `Today's study plan 🗓️`, body: `${n} session(s) planned today. First: ${first}.` }),
    test: () => ({ title: 'Test notification ✅', body: 'Push notifications work on this device.' }),
    a: { start: 'Start Studying', snooze: 'Snooze', open: 'Open Routine' }
  },
  bn: {
    upcoming: (s, m) => ({ title: `শিগগিরই পড়া: ${s.book} 📚`, body: `${m} মিনিট পরে শুরু — ${s.book} — ${s.chapter_name} (${s.time}, ${s.duration_min} মিনিট)।` }),
    start: (s) => ({ title: `${shortSubject(s.book)} পড়ার সময়! 📚`, body: `${s.book} — ${s.chapter_name} এর নির্ধারিত সেশন এখন শুরু হচ্ছে। (${s.time} · ${s.duration_min} মিনিট)` }),
    snooze: (s) => ({ title: `রিমাইন্ডার: ${shortSubject(s.book)} 📚`, body: `স্নুজ করা সেশন: ${s.book} — ${s.chapter_name} (${s.duration_min} মিনিট)।` }),
    missed: (s) => ({ title: `মিসড সেশন: ${shortSubject(s.book)}`, body: `${s.book} — ${s.chapter_name} (${s.time}) সম্পন্ন হয়নি। অ্যাপ খুলে নতুন সময় ঠিক করুন।` }),
    completion: () => ({ title: 'সেশনের সময় শেষ ✅', body: 'পড়াটা কি শেষ করেছেন? অ্যাপে সম্পন্ন চিহ্নিত করুন।' }),
    daily: (n, first) => ({ title: 'আজকের পড়ার পরিকল্পনা 🗓️', body: `আজ ${n} টি সেশন আছে। প্রথমটি: ${first}।` }),
    test: () => ({ title: 'টেস্ট নোটিফিকেশন ✅', body: 'এই ডিভাইসে পুশ নোটিফিকেশন কাজ করছে।' }),
    a: { start: 'পড়া শুরু করুন', snooze: 'স্নুজ', open: 'রুটিন খুলুন' }
  }
};
export function shortSubject(book) { return String(book || '').replace(/ (1st|2nd) Paper$/, ''); }
export function dhakaTime(iso) { const d = new Date(new Date(iso).getTime() + 6 * 3600e3); return String(d.getUTCHours()).padStart(2, '0') + ':' + String(d.getUTCMinutes()).padStart(2, '0'); }
/** Build the push payload. `s` = session row (DB column names). */
export function buildPayload(kind, s, lang = 'en', extra = {}) {
  const L = T[lang] || T.en; const sess = s ? { ...s, time: dhakaTime(s.start_at) } : null;
  let m;
  if (kind === 'upcoming') m = L.upcoming(sess, extra.early || 10);
  else if (kind === 'daily_summary') m = L.daily(extra.count || 0, extra.first || '');
  else if (kind === 'test') m = L.test();
  else m = (L[kind] || L.start)(sess);
  const sid = s ? s.id : '';
  return { ...m, kind: kind === 'snooze' ? 'start' : kind, sid, tag: kind === 'test' ? 'sched-test' : `sched-${kind}-${sid || 'day'}`, url: sid ? `./?sched=open&sid=${sid}` : './?sched=open', aStart: L.a.start, aSnooze: L.a.snooze, aOpen: L.a.open };
}
/** Should this job still be sent, given the current session row? returns 'send' | 'cancel' | 'markMissed' */
export function decide(kind, s, now = Date.now()) {
  if (kind === 'daily_summary') return 'send';
  if (!s) return 'cancel';
  const st = s.status, start = Date.parse(s.start_at), end = Date.parse(s.end_at);
  if (kind === 'upcoming' || kind === 'start' || kind === 'snooze') {
    if (st !== 'scheduled' && st !== 'in_progress' && !(kind === 'snooze' && st === 'missed')) return 'cancel';
    if (kind !== 'snooze' && now > start + 20 * 60000) return 'cancel';
    return 'send';
  }
  if (kind === 'missed') { if (st === 'scheduled' && end <= now) return 'markMissed'; return st === 'missed' ? 'send' : 'cancel'; }
  if (kind === 'completion') return (st === 'scheduled' || st === 'in_progress') ? 'send' : 'cancel';
  return 'cancel';
}
export function safeEqual(a, b) { a = String(a || ''); b = String(b || ''); if (a.length !== b.length || !a) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; }
