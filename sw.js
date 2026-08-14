// Service Worker — Éducation Madagascar PWA (v4)
const C = 'education-mada-v4';

// Assets à pré-cacher pour le mode hors-ligne
const PRECACHE = [
  '/',
  '/index.html',
  '/classe-intermediaire.html',
  '/6eme.html',
  '/Cours/6eme/lecon/leçon-math-6eme.pdf',
  '/manifest.webmanifest',
  '/manifest.json',
  '/icon-192.png',
  '/icon-512.png'
];

// Installation : pré-cache tous les assets essentiels
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(C).then(cache =>
      Promise.allSettled(PRECACHE.map(url =>
        cache.add(url).catch(err => console.warn('Precache skip:', url))
      ))
    )
  );
  self.skipWaiting();
});

// Activation : nettoie les vieux caches
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== C).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// Fetch : stratégie intelligente selon le type de requête
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;

  // Assets statiques : Cache-First
  if (e.request.destination === 'image' ||
      e.request.destination === 'style' ||
      e.request.destination === 'manifest' ||
      e.request.url.includes('icon-')) {
    e.respondWith(
      caches.match(e.request).then(cached =>
        cached || fetch(e.request).then(res => {
          const clone = res.clone();
          caches.open(C).then(c => c.put(e.request, clone));
          return res;
        })
      )
    );
  }
  // Documents HTML : Network-First avec fallback
  else if (e.request.destination === 'document' ||
           e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request).then(res => {
        const clone = res.clone();
        caches.open(C).then(c => c.put(e.request, clone));
        return res;
      }).catch(() =>
        caches.match(e.request).then(cached =>
          cached || caches.match('/')
        )
      )
    );
  }
  // Tout le reste : Cache-First avec fallback réseau
  else {
    e.respondWith(
      caches.match(e.request).then(cached =>
        cached || fetch(e.request).then(res => {
          const clone = res.clone();
          caches.open(C).then(c => c.put(e.request, clone));
          return res;
        })
      )
    );
  }
});
