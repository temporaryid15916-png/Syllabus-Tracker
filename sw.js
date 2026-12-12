/* Syllabus Tracker service worker — versioned precache, network-first HTML with offline fallback, cached static assets. */
const params = new URL(self.location.href).searchParams;
const BUILD = params.get('v') || '2026-12-12-ssc2';
const CACHE_NAME = `syllabus-tracker-${BUILD}`;
const V = encodeURIComponent(BUILD);
const FONT_CACHE = 'syllabus-fonts-v1';
// Same-origin files needed to run offline. Versioned URLs match the <link>/<script> tags in index.html.
const APP_SHELL = ['./', './index.html', './manifest.webmanifest',
  './app-shell.css?v=' + V, './app-shell.js?v=' + V,
  './visual2.css?v=' + V, './visual2.js?v=' + V, './scheduler.css?v=' + V, './scheduler-config.js?v=' + V, './scheduler-core.js?v=' + V, './scheduler-ui.js?v=' + V, './banner-manager.js?v=' + V, './single-session.js?v=' + V, './badge-96.png',
  './icon-192.png', './icon-512.png', './icon-192.png?v=2', './favicon-32.png?v=2', './apple-touch-icon.png?v=2'];
// Public, non-sensitive third-party static files that are safe to keep for offline use (fonts + supabase-js library).
const SHARED_STATIC = ['fonts.googleapis.com', 'fonts.gstatic.com', 'cdn.jsdelivr.net'];

// ---- Pomodoro / reminder notifications -------------------------------------------------------
// ONE writer rule: the page decides what the live Pomodoro notification says and when it changes.
// The worker no longer runs its own 1-second countdown (a worker is killed by the browser when idle,
// so that loop froze the text and fought the page over the same notification tag).
const POMO_TAG = 'syllabus-pomodoro';
const POMO_DONE_TAG = 'syllabus-pomodoro-done';
let notifQueue = Promise.resolve();

function swUrl(file) {
  try { return new URL(file, self.registration.scope).href; } catch (_) { return './' + file; }
}

// Serialise every notification operation so two messages can never interleave and flicker.
function queueNotif(fn) {
  notifQueue = notifQueue.then(fn, fn).catch(() => {});
  return notifQueue;
}

function showPomoNotification(title, body, opts) {
  opts = opts || {};
  const silent = opts.silent !== false;
  const tag = opts.tag || POMO_TAG;
  return queueNotif(async () => {
    // Same tag + silent + no renotify = the existing notification is updated in place (no sound, no re-alert).
    const options = {
      body: body || '',
      tag: tag,
      renotify: opts.renotify != null ? !!opts.renotify : !silent,
      silent: silent,
      requireInteraction: opts.requireInteraction != null ? !!opts.requireInteraction : false,
      icon: swUrl('icon-192.png'),
      badge: swUrl('badge-96.png'),
      data: { source: 'pomodoro' }
    };
    if (!silent) options.vibrate = [220, 100, 220];
    await self.registration.showNotification(title, options);
  });
}

function closeByTag(tag) {
  return self.registration.getNotifications({ tag: tag })
    .then(list => Promise.all(list.map(n => n.close())))
    .catch(() => {});
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.all(APP_SHELL.map(async path => {
      try {
        const response = await fetch(path, { cache: 'reload' });
        if (response.ok) await cache.put(path, response);
      } catch (_) {}
    }));
    // Pre-warm the Supabase client library so Community can load its code offline (data still needs internet).
    try {
      const lib = await fetch('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2', { mode: 'no-cors' });
      const fc = await caches.open(FONT_CACHE);
      await fc.put('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2', lib);
    } catch (_) {}
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter(key => key.startsWith('syllabus-tracker-') && key !== CACHE_NAME)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  const data = event.data || {};
  if (data.type === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }

  // Page-driven notification (single source of truth). POMODORO_SYNC is kept as an alias for older pages.
  if (data.type === 'POMODORO_SYNC' || data.type === 'POMODORO_UPDATE') {
    const p = data.payload || {};
    const title = p.title || 'Syllabus Tracker';
    const body = p.body != null ? p.body : (p.bodyBase || '');
    event.waitUntil(showPomoNotification(title, body, { silent: p.silent !== false, tag: p.tag || POMO_TAG, requireInteraction: !!p.requireInteraction }));
    return;
  }

  if (data.type === 'POMODORO_STOP') {
    event.waitUntil(queueNotif(() => Promise.all([closeByTag(POMO_TAG), closeByTag(POMO_DONE_TAG)])));
  }
});

// ---- Study reminders: best-effort background check -------------------------------------------
// localStorage is not readable from a worker, so the page mirrors its reminder list into a small cache entry.
// Chrome (installed PWA, with enough site engagement) may wake this worker via Periodic Background Sync.
// Other browsers / iOS do not, and no browser can guarantee exact-minute delivery while fully closed.
const RM_CACHE = 'syllabus-reminders-v1';
const RM_WINDOW_MIN = 30;
function rmRequest() { return new Request(new URL('reminders-mirror.json', self.registration.scope).href); }
async function rmRead() {
  try {
    const cache = await caches.open(RM_CACHE);
    const res = await cache.match(rmRequest());
    if (res) { const j = await res.json(); return { list: Array.isArray(j.list) ? j.list : [], fired: j.fired || {} }; }
  } catch (_) {}
  return { list: [], fired: {} };
}
async function rmWrite(data) {
  try {
    const cache = await caches.open(RM_CACHE);
    await cache.put(rmRequest(), new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json' } }));
  } catch (_) {}
}
function rmDayKey(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
async function checkRemindersFromWorker() {
  const data = await rmRead();
  const now = new Date(), today = rmDayKey(now), nowMin = now.getHours() * 60 + now.getMinutes();
  let changed = false;
  for (const r of data.list) {
    if (!r || !r.enabled || !/^\d{2}:\d{2}$/.test(r.time || '')) continue;
    if (data.fired[r.id] === today || r.lastFired === today) continue;
    if (r.days && r.days.length && r.days.indexOf(now.getDay()) < 0) continue;
    const p = r.time.split(':'), late = nowMin - ((+p[0]) * 60 + (+p[1]));
    if (late < 0 || late > RM_WINDOW_MIN) continue;
    data.fired[r.id] = today; changed = true;
    try {
      await self.registration.showNotification('⏰ ' + (r.title || 'Reminder'), {
        body: r.message || 'পড়ার সময় হয়েছে!',
        tag: 'rm-' + r.id + '-' + today,   // same tag as the page uses => never two notifications for one reminder/day
        icon: swUrl('icon-192.png'), badge: swUrl('badge-96.png'), vibrate: [200, 100, 200],
        data: { source: 'reminder' }
      });
    } catch (_) {}
  }
  if (changed) await rmWrite(data);
}
self.addEventListener('periodicsync', event => {
  if (event.tag === 'syllabus-reminders') event.waitUntil(checkRemindersFromWorker());
});

// ---- Smart Study Scheduler: server-sent Web Push ---------------------------------------------
// Payload (JSON): { title, body, tag, kind, sid, url, data }. A push is ALWAYS shown (userVisibleOnly requirement).
self.addEventListener('push', event => {
  let p = {};
  try { p = event.data ? event.data.json() : {}; } catch (_) { try { p = { body: event.data.text() }; } catch (__) {} }
  const kind = p.kind || 'reminder', sid = p.sid || '';
  const actions = (kind === 'upcoming' || kind === 'start') && sid
    ? [{ action: 'start', title: p.aStart || 'Start Studying' }, { action: 'snooze', title: p.aSnooze || 'Snooze' }, { action: 'open', title: p.aOpen || 'Open Routine' }] : [];
  const opts = {
    body: p.body || '', tag: p.tag || ('sched-' + kind + '-' + sid), renotify: true,
    icon: swUrl('icon-192.png'), badge: swUrl('badge-96.png'), vibrate: [200, 100, 200],
    requireInteraction: kind === 'start', data: { source: 'scheduler', kind, sid, url: p.url || './?sched=open' }
  };
  try { if (actions.length && 'actions' in Notification.prototype) opts.actions = actions; } catch (_) {}
  event.waitUntil(self.registration.showNotification(p.title || 'Study Scheduler', opts));
});
self.addEventListener('pushsubscriptionchange', event => {
  // Browser rotated the subscription: tell open pages to re-register it (server rows are re-validated by the app).
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => list.forEach(c => c.postMessage({ type: 'PUSH_SUB_CHANGED' }))));
});

// ---- Notification click routing --------------------------------------------------------------
// One handler, three explicit routes (they cannot interfere because each notification carries its own marker):
//   scheduler  (data.source === 'scheduler')            -> deep link + 'SCHED_NAV' message (Start / Snooze / Open Routine)
//   pomodoro   (data.source === 'pomodoro' or Pomodoro tag) -> focus the app + 'pomodoro-notif-click' message
//   anything else (study reminders etc.)                -> original behaviour: focus an open window, else open the app
function notifKind(n) {
  const d = (n && n.data) || {};
  if (d.source === 'scheduler') return 'scheduler';
  if (d.source === 'pomodoro' || (n && (n.tag === POMO_TAG || n.tag === POMO_DONE_TAG))) return 'pomodoro';
  return 'other';
}
self.addEventListener('notificationclick', event => {
  const n = event.notification, d = n.data || {}, kind = notifKind(n), action = event.action;
  n.close();
  event.waitUntil((async () => {
    let url = swUrl('./');
    if (kind === 'scheduler') {
      const sid = encodeURIComponent(d.sid || '');
      url = swUrl(action === 'start' ? './?sched=start&sid=' + sid
                : action === 'snooze' ? './?sched=snooze&sid=' + sid   // snooze needs the signed-in app: the worker cannot read the login session
                : (d.url || './?sched=open'));
    }
    const clientsList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of clientsList) {
      if ('focus' in client) {
        await client.focus();
        if (kind === 'scheduler') client.postMessage({ type: 'SCHED_NAV', url });
        else if (kind === 'pomodoro') client.postMessage({ type: 'pomodoro-notif-click', tag: n.tag || '', source: 'pomodoro' });
        return;
      }
    }
    if (self.clients.openWindow) await self.clients.openWindow(url);
  })());
});

function timeout(ms) { return new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms)); }

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  // Public static third-party files only (fonts, supabase-js script). Stale-while-revalidate in a separate cache.
  if (url.origin !== self.location.origin) {
    if (!SHARED_STATIC.includes(url.hostname)) return; // Supabase API/auth/realtime, analytics etc. are never touched.
    if (url.hostname === 'cdn.jsdelivr.net' && !/\.js(\?|$)|supabase-js/.test(url.pathname + url.search)) return;
    event.respondWith((async () => {
      const cache = await caches.open(FONT_CACHE);
      const hit = await cache.match(request);
      const net = fetch(request).then(r => { if (r && (r.ok || r.type === 'opaque')) cache.put(request, r.clone()); return r; }).catch(() => null);
      return hit || (await net) || Response.error();
    })());
    return;
  }

  const isNavigation = request.mode === 'navigate';
  const isHtml = /\.html?$/i.test(url.pathname) || url.pathname.endsWith('/');

  // HTML: network-first (always fresh when online), 4s timeout, then cached copy => works offline, no stale-forever HTML.
  if (isNavigation || isHtml) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const fresh = await Promise.race([fetch(request, { cache: 'no-store' }), timeout(4000)]);
        if (fresh && fresh.ok) {
          await cache.put('./index.html', fresh.clone());
          await cache.put('./', fresh.clone());
        }
        return fresh;
      } catch (_) {
        return (await cache.match('./index.html')) || (await cache.match('./')) || Response.error();
      }
    })());
    return;
  }

  // Static same-origin assets: cache-first (URLs are versioned per build), fall back to network and store.
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const hit = await cache.match(request);
    if (hit) return hit;
    try {
      const fresh = await fetch(request);
      if (fresh && fresh.ok) await cache.put(request, fresh.clone());
      return fresh;
    } catch (_) {
      return Response.error();
    }
  })());
});
