/* EasySales service worker: keeps the app working with no signal.
   Bump the number in VERSION whenever any app file changes. */
// Caches are named after this app's GitHub folder, so apps on the same github.io address never delete each other's files.
const APP = (self.location.pathname.split('/').filter(Boolean)[0] || 'app');
const VERSION = 'es-' + APP + '-v61';
const FILES = ['./', 'index.html', 'extras.js', 'extras2.js', 'extras3.js', 'docs.js', 'biz.js', 'cards.js', 'look.js', 'html2canvas.min.js', 'manifest.webmanifest'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.indexOf('es-' + APP + '-') === 0 && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('message', e => { if (e.data === 'SKIP') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(caches.match(req, { ignoreSearch: true, cacheName: VERSION }).then(hit => {
    if (hit) return hit;
    return fetch(req).catch(() => req.mode === 'navigate' ? caches.match('index.html', { cacheName: VERSION }) : Response.error());
  }));
});
