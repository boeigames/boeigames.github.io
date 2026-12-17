// Gegenereerd door tools/gen_sw.py. Niet met de hand aanpassen.
const VERSION = '__VERSION__';
const CACHE = 'boei-' + VERSION;
const ASSETS = [
  __ASSETS__
];

self.addEventListener('install', e => {
  // cache: 'reload': altijd vers van de server, nooit uit de http-cache van de browser. Anders kan een oud
  // bestand (GitHub Pages laat ze 10 minuten cachen) in de cache van een nieuwe versie belanden.
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(a => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('boei-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Pagina's: eerst het netwerk (dan zie je updates meteen), offline uit de cache.
// De rest (css, js, lettertypes, 3D): eerst de cache, die is per versie volledig.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
        return res;
      }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./')))
    );
    return;
  }
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(r => r || fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }))
  );
});
