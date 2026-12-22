// NurtuRealm service worker: offline after the first visit. No birth data ever passes through here
// (it stays in the page and in localStorage).
// scripts/prerender.mjs fills in both lines after each build. A new build gets a new cache and the old one is deleted.
const CACHE = 'laso-dev';
const ASSETS = [];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(['/', '/manifest.webmanifest', '/favicon.svg', ...ASSETS])).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  // Pages: network first, fall back to the cached shell (the SPA routes client-side).
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).then((res) => {
        // only the real home page becomes the offline shell, never an error page
        if (res.ok && url.pathname === '/') { const copy = res.clone(); caches.open(CACHE).then((c) => c.put('/', copy)); }
        return res;
      }).catch(() => caches.match(url.pathname === '/' ? '/' : url.pathname).then((hit) => hit ?? caches.match('/'))),
    );
    return;
  }

  // Hashed build assets, fonts and icons: cache first (file names change when content changes).
  // ignoreVary: the kept copy was fetched by this worker, so its Origin header differs from the page's.
  if (url.pathname.startsWith('/assets/') || /\.(png|svg|webp|woff2?)$/.test(url.pathname)) {
    event.respondWith(caches.match(req, { ignoreVary: true }).then((hit) => hit ?? fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    })));
  }
});
