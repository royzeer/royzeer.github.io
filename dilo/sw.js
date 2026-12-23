// Guarda la app completa en el teléfono para usarla sin internet.
const V = 'dilo-1';
const CORE = ['./', 'manifest.json', 'lexend.woff2', 'icons/icon-192.png', 'd/words.json', 'd/es.json'];
const DATA = [...'abcdefghijklmnopqrstuvwxyz'].map(c => `d/${c}.json`);
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(V).then(c => c.addAll([...CORE, ...DATA])));
});
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('dilo-') && x !== V).map(x => caches.delete(x)))).then(() => clients.claim())
));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    if (e.request.mode === 'navigate') {
      try { const r = await fetch(e.request); if (r.ok) c.put('./', r.clone()); return r; }
      catch { return hit || c.match('./'); }
    }
    return hit || fetch(e.request);
  }));
});
