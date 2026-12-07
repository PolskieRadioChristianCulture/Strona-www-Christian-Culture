const CACHE_NAME = 'cc-dobrze-v1';
const SHELL = [
  '/dobrze-ze-jestes/',
  '/dobrze-ze-jestes/index.html',
  '/manifest-dobrze.json',
  '/aplikacje/dobrze-ze-jestes/icon-192.png',
  '/aplikacje/dobrze-ze-jestes/icon-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(SHELL).catch(() => {})).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('cc-dobrze-') && k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin !== location.origin) return;
  if (u.pathname.endsWith('/rozwazania_baza.json')) {
    e.respondWith(
      fetch(req).then((r) => {
        if (r && r.ok) caches.open(CACHE_NAME).then((c) => c.put('/rozwazania_baza.json', r.clone()).catch(() => {}));
        return r;
      }).catch(() => caches.match('/rozwazania_baza.json'))
    );
    return;
  }
  e.respondWith(
    fetch(req).then((r) => {
      if (r && r.ok && u.pathname.startsWith('/dobrze-ze-jestes')) {
        caches.open(CACHE_NAME).then((c) => c.put(req, r.clone()).catch(() => {}));
      }
      return r;
    }).catch(() => caches.match(req))
  );
});
