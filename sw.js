// Offline support: the page and Kural data are cached; AI and voice calls always go to the network.
const CACHE = 'kftw-v6';
const FILES = ['/', '/index.html', '/kurals.json', '/manifest.webmanifest', '/icon-192.png', '/favicon-48.png', '/brand/emblem-256.png', '/brand/emblem-512.png', '/brand/kili-scene.jpg', '/brand/valluvar-scene.jpg', '/brand/valluvar-face.jpg'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.pathname.startsWith('/api/') || url.origin !== location.origin) return;
  // network first, so updates show up; fall back to the cache when offline
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r }).catch(() => caches.match(e.request).then(r => r || caches.match('/'))));
});
