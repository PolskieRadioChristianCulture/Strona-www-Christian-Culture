/* Biblia Christian Culture — Offline PWA Service Worker (wersjonowany cache treści publicznych) */
const BCC_CACHE_NAME = 'bcc-platform-v0.7.0';
const CORE_ASSETS = [
  '/biblia-christian-culture/',
  '/biblia-christian-culture/jana/',
  '/biblia-christian-culture/jana/1/',
  '/biblia-christian-culture/jana/1/tekst/',
  '/biblia-christian-culture/1-jana/',
  '/biblia-christian-culture/1-jana/1/',
  '/biblia-christian-culture/1-jana/1/tekst/',
  '/biblia-christian-culture/psalmy/',
  '/biblia-christian-culture/psalmy/1/',
  '/biblia-christian-culture/psalmy/1/tekst/',
  '/biblia-christian-culture/psalmy/23/',
  '/biblia-christian-culture/css/bcc.css?v=20261210_8',
  '/biblia-christian-culture/js/bcc-reader.js?v=20261213_1',
  '/biblia-christian-culture/assets/fonts/fonts.css?v=20261209_5',
  '/biblia-christian-culture/assets/fonts/cormorant-garamond-normal-latin-ext.woff2',
  '/biblia-christian-culture/assets/fonts/cormorant-garamond-normal-latin.woff2',
  '/biblia-christian-culture/assets/images/bcc-makieta-3d.webp?v=20261210_6',
  '/biblia-christian-culture/assets/images/bcc-okladka.webp?v=20261210_2',
  '/biblia-christian-culture/assets/images/bcc-logo.webp?v=20261210_4',
  '/biblia-christian-culture/assets/images/bcc-qr.webp?v=20261210_6',
  '/biblia-christian-culture/data/community-proposals.json',
  '/data/bcc/books.json',
  '/data/bcc/chapters/JHN/001.json',
  '/data/bcc/chapters/1JN/001.json',
  '/data/bcc/chapters/PSA/001.json'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(BCC_CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).catch(() => null)
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith('bcc-platform-') && key !== BCC_CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (!event.data) return;
  if (event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  } else if (event.data.type === 'CLEAR_BCC_CACHE') {
    event.waitUntil(
      caches.keys().then((keys) =>
        Promise.all(
          keys.filter((k) => k.startsWith('bcc-platform-')).map((k) => caches.delete(k))
        )
      )
    );
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (
    url.pathname.startsWith('/api/') ||
    url.pathname.includes('/zglos-uwage') ||
    req.headers.has('Authorization')
  ) {
    return;
  }
  if (
    !url.pathname.startsWith('/biblia-christian-culture/') &&
    !url.pathname.startsWith('/data/bcc/')
  ) {
    return;
  }

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(BCC_CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => null);
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
