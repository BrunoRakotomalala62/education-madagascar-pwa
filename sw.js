// Service Worker — Éducation Madagascar PWA
const C = 'education-mada-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok) { const c = r.clone(); caches.open(C).then(ca => ca.put(e.request, c)); }
      return r;
    }).catch(() => caches.match(e.request).then(c => c || caches.match('/')))
  );
});
