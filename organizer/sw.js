/* Service Worker — Bliżej Boga (PWA Offline Shell & Plan Reminders) */
const CACHE_NAME = 'cc-organizer-2027-v20261227_30';
const SHELL_ASSETS = [
  '/organizer/',
  '/organizer/index.html',
  '/organizer/organizer.css?v=20261207_29',
  '/organizer/organizer-app.js?v=20261207_29',
  '/organizer/organizer-plan.js?v=20261207_29',
  '/organizer/organizer-qr.js?v=20261207_29',
  '/organizer/organizer-extensions.js?v=20261207_29',
  '/organizer/organizer-i18n.js?v=20261207_29',
  '/manifest-organizer.json?v=20261207_26',
  '/aplikacje/organizer/organizer-ikona-192.png?v=20261207_26',
  '/aplikacje/organizer/organizer-ikona-512.png?v=20261207_26'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(SHELL_ASSETS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((k) => k.startsWith('cc-organizer-2027-') && k !== CACHE_NAME)
          .map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (!req || req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch { return; }
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;

  const isOrganizerAsset =
    url.pathname.startsWith('/organizer/') ||
    url.pathname === '/manifest-organizer.json' ||
    url.pathname.startsWith('/aplikacje/organizer/');
  if (!isOrganizerAsset) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put('/organizer/', copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match('/organizer/').then((r) => r || caches.match('/organizer/index.html')))
    );
    return;
  }

  // Organizer 2027 (Czarek 2026-12-27): zawsze najpierw siec, cache tylko
  // jako offline fallback. Stale-while-revalidate pokazywalo poprzednia
  // wersje gwiazdki i ikony czatu mimo nowego kodu na produkcji.
  if (url.pathname.startsWith('/organizer/2027/')) {
    event.respondWith(
      fetch(req.url, { cache: 'no-store', credentials: 'same-origin' })
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      const netFetch = fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => cached);
      return cached || netFetch;
    })
  );
});

self.addEventListener('message', (event) => {
  const data = event?.data;
  if (!data || data.type !== 'SHOW_REMINDER') return;
  const title = String(data.title || 'Bliżej Boga 2027').slice(0, 120);
  const body = String(data.body || '').slice(0, 240);
  const tag = String(data.tag || 'cc-organizer-reminder').slice(0, 80);
  const url = String(data.url || '/organizer/').startsWith('/') ? String(data.url || '/organizer/') : '/organizer/';
  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      tag,
      icon: '/aplikacje/organizer/organizer-ikona-192.png?v=20261207_26',
      badge: '/aplikacje/organizer/organizer-ikona-192.png?v=20261207_26',
      data: { url }
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification?.close();
  const targetUrl = String(event.notification?.data?.url || '/organizer/');
  const fullTarget = new URL(targetUrl, self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if (client.url && client.url.includes('/organizer') && typeof client.focus === 'function') {
          if (typeof client.navigate === 'function') client.navigate(fullTarget).catch(() => {});
          return client.focus();
        }
      }
      if (self.clients.openWindow) return self.clients.openWindow(fullTarget);
      return undefined;
    })
  );
});
