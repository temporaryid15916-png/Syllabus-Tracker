/* Syllabus Tracker service worker — versioned precache, network-first HTML with offline fallback, cached static assets. */
const params = new URL(self.location.href).searchParams;
const BUILD = params.get('v') || '2026-11-30-shell-3';
const CACHE_NAME = `syllabus-tracker-${BUILD}`;
const V = encodeURIComponent(BUILD);
const FONT_CACHE = 'syllabus-fonts-v1';
// Same-origin files needed to run offline. Versioned URLs match the <link>/<script> tags in index.html.
const APP_SHELL = ['./', './index.html', './manifest.webmanifest',
  './app-shell.css?v=' + V, './app-shell.js?v=' + V,
  './icon-192.png', './icon-512.png', './icon-192.png?v=2', './favicon-32.png?v=2', './apple-touch-icon.png?v=2'];
// Public, non-sensitive third-party static files that are safe to keep for offline use (fonts + supabase-js library).
const SHARED_STATIC = ['fonts.googleapis.com', 'fonts.gstatic.com', 'cdn.jsdelivr.net'];

let pomoSync = null;
let pomoSyncTimer = null;

function clearPomoSync() {
  if (pomoSyncTimer) {
    clearInterval(pomoSyncTimer);
    pomoSyncTimer = null;
  }
  pomoSync = null;
}

function formatPomoTime(remaining) {
  const r = Math.max(0, Math.floor(remaining));
  const m = Math.floor(r / 60);
  const s = r % 60;
  return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}

function pomoSwIconUrl() {
  try {
    // Same folder as this service worker / index.html
    return new URL('icon-192.png', self.registration.scope).href;
  } catch (_) {
    return './icon-192.png';
  }
}

async function showPomoNotification(title, body, silent) {
  try {
        const icon = pomoSwIconUrl();
    const badgeIcon = new URL('badge-96.png', self.registration.scope).href;
    await self.registration.showNotification(title, {
      body: body || '',
      tag: 'syllabus-pomodoro',
      renotify: !silent,
      silent: !!silent,
      icon: icon,
      badge: badgeIcon,
      data: { source: 'pomodoro' }
    });
  } catch (_) {}
}

function tickPomoSync() {
  if (!pomoSync || !pomoSync.end) return;
  const remaining = Math.max(0, Math.ceil((pomoSync.end - Date.now()) / 1000));
  const timeStr = formatPomoTime(remaining);
  const isFocus = pomoSync.mode !== 'break';
  const endStr = new Date(pomoSync.end).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const title = (isFocus ? '🍅 Focus running' : '☕ Break running') + ' · ends ' + endStr;
  let body = pomoSync.bodyBase || '';
  if (!body) {
    body = (isFocus ? 'Focus session' : 'Break') +
      (pomoSync.book ? ' • ' + pomoSync.book : '') +
      (pomoSync.chapterName ? ' · ' + pomoSync.chapterName : '') +
      (pomoSync.session ? ' · Session ' + pomoSync.session : '');
  }
  showPomoNotification(title, body, true);
  if (remaining <= 0) {
    // Page handles phase transition; stop ticking until the next POMODORO_SYNC.
    if (pomoSyncTimer) {
      clearInterval(pomoSyncTimer);
      pomoSyncTimer = null;
    }
  }
}

function startPomoSync(payload) {
  pomoSync = payload || null;
  if (!pomoSync || !pomoSync.end) return;
  tickPomoSync();
  if (pomoSyncTimer) clearInterval(pomoSyncTimer);
  // 1s countdown in the notification bar while the browser allows the worker to run.
  pomoSyncTimer = setInterval(tickPomoSync, 1000);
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

  if (data.type === 'POMODORO_SYNC') {
    startPomoSync(data.payload || data);
    return;
  }

  if (data.type === 'POMODORO_UPDATE') {
    const payload = data.payload || {};
    const title = payload.title || 'Pomodoro';
    const body = payload.body || '';
    const silent = payload.silent !== false;
    event.waitUntil(showPomoNotification(title, body, silent));
    return;
  }

  if (data.type === 'POMODORO_STOP') {
    clearPomoSync();
    event.waitUntil(
      self.registration.getNotifications({ tag: 'syllabus-pomodoro' })
        .then(list => Promise.all(list.map(n => n.close())))
        .catch(() => {})
    );
  }
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil((async () => {
    const clientsList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of clientsList) {
      if ('focus' in client) {
        await client.focus();
        return;
      }
    }
    if (self.clients.openWindow) {
      await self.clients.openWindow('./index.html');
    }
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
