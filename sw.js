// Offline-first cache for the app shell.
const CACHE = 'mottle-v43';
const ASSETS = ['./', 'index.html', 'styles.css', 'manifest.webmanifest', 'js/app.js', 'js/layouts.js', 'js/layout-video.js', 'js/renderer.js', 'js/modes.js', 'js/textures.js', 'js/analyze.js', 'js/recommend.js', 'js/welcome.js', 'js/share.js', 'js/styles.js', 'js/detect.js',
  'icons/icon.svg', 'icons/apple-touch-icon.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png',
  'textures/library.json', 'textures/paper-stock.webp', 'textures/stucco.webp',
  'textures/thumbs/brick.webp', 'textures/thumbs/combed-crimson.webp', 'textures/thumbs/foxed-paper.webp', 'textures/thumbs/gilt-vein.webp', 'textures/thumbs/spanish-gold.webp', 'textures/thumbs/stone.webp', 'textures/thumbs/stucco.webp', 'textures/thumbs/tabby-wall.webp', 'textures/thumbs/turkish-stone.webp', 'textures/thumbs/wave-crimson.webp'];
// full-size textures and the sample photo are cached the first time they are used
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' }))))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => /^mottle-v\d+$/.test(k) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // the on-device detector (vendor/) never changes between app versions: its own cache, kept across updates
  const vendor = url.pathname.includes('/vendor/');
  const isAsset = vendor || /\.(webp|png|jpe?g|svg)$/i.test(url.pathname);
  e.respondWith(caches.open(vendor ? 'mottle-vendor-1' : CACHE).then(async c => {
    if (isAsset) {
      // images & textures: cache-first, filled on first use
      const hit = await c.match(e.request);
      if (hit) return hit;
      const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r;
    }
    // app code: network-first so updates land immediately, cache when offline
    // no-cache: always revalidate with the server, so the browser's HTTP cache can't serve stale code
    try { const r = await fetch(e.request, { cache: 'no-cache' }); if (r.ok) c.put(e.request, r.clone()); return r; }
    catch { return (await c.match(e.request, { ignoreSearch: true })) || Response.error(); }
  }));
});
