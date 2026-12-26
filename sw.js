// Gegenereerd door tools/gen_sw.py. Niet met de hand aanpassen.
const VERSION = '4a6aef82ee';
const CACHE = 'boei-' + VERSION;
const ASSETS = [
  './',
  '30er/index.html',
  'beeld.js',
  'boei.css',
  'bouw3d.js',
  'boxer/doos.js',
  'boxer/fysica.js',
  'boxer/index.html',
  'dice3d.js',
  'fonts/alfa-slab-one-latin-400-normal.woff2',
  'fonts/bodoni-moda-latin-400-italic-rest.woff2',
  'fonts/bodoni-moda-latin-400-italic.woff2',
  'fonts/bodoni-moda-latin-500-normal-rest.woff2',
  'fonts/bodoni-moda-latin-500-normal.woff2',
  'fonts/cg-lining.css',
  'fonts/cormorant-garamond-latin-500-normal.woff2',
  'fonts/cormorant-garamond-latin-600-italic-rest.woff2',
  'fonts/cormorant-garamond-latin-600-italic.woff2',
  'fonts/cormorant-garamond-latin-600-normal-rest.woff2',
  'fonts/cormorant-garamond-latin-600-normal.woff2',
  'fonts/cormorant-garamond-latin-700-normal-rest.woff2',
  'fonts/cormorant-garamond-latin-700-normal.woff2',
  'fonts/courier-prime-latin-400-normal.woff2',
  'fonts/courier-prime-latin-700-normal.woff2',
  'fonts/fonts.css',
  'fonts/inter-latin-400-normal-rest.woff2',
  'fonts/inter-latin-400-normal.woff2',
  'fonts/inter-latin-500-normal-rest.woff2',
  'fonts/inter-latin-500-normal.woff2',
  'fonts/inter-latin-600-normal-rest.woff2',
  'fonts/inter-latin-600-normal.woff2',
  'fonts/inter-latin-700-normal-rest.woff2',
  'fonts/inter-latin-700-normal.woff2',
  'glaslaag.js',
  'icons/apple-touch-icon.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/icon-maskable.svg',
  'icons/icon.svg',
  'index.html',
  'kiezer/index.html',
  'kit.js',
  'krokodiller/croc.js',
  'krokodiller/draad.js',
  'krokodiller/index.html',
  'krokodiller/los.js',
  'manifest.webmanifest',
  'mexxer/index.html',
  'ontwerp/GLASREGELS.md',
  'ontwerp/index.html',
  'ontwerp/proef.html',
  'ontwerp/spel.html',
  'ontwerp/start.html',
  'pwa.js',
  'toeper/index.html',
  'vendor/liquidglass/BRON.txt',
  'vendor/liquidglass/LICENSE',
  'vendor/liquidglass/components.js',
  'vendor/liquidglass/glass-webgl.js',
  'vendor/liquidglass/liquid-glass.js',
  'vendor/three/LICENSE',
  'vendor/three/addons/environments/RoomEnvironment.js',
  'vendor/three/addons/geometries/RoundedBoxGeometry.js',
  'vendor/three/three.module.min.js',
  'zeeglas.js',
  '30er/',
  'boxer/',
  'kiezer/',
  'krokodiller/',
  'mexxer/',
  'ontwerp/',
  'toeper/'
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
