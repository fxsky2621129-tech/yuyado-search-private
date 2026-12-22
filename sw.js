const PREFIX = 'yuyado-search-pwa-';
const CACHE = PREFIX + 'v1.14.0';
const ASSETS = ['./', './index.html', './pwa.js?v=1.14.0', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope)) return;
  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request).catch(() => caches.match('./index.html')));
    return;
  }
  const known = ASSETS.some(asset => new URL(asset, self.registration.scope).href === url.href);
  if (known) event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request)));
});
