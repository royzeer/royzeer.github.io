// Guarda la app completa en el teléfono para usarla sin internet.
const V = 'dilo-9';
const CORE = ['./', 'app.css', 'app.js', 'content.js', 'content2.js', 'content3.js', 'clips.js', 'a/index.json', 'h/index.json', 'manifest.json', 'lexend.woff2', 'icons/icon-192.png', 'd/words.json', 'd/es.json', 'd/forms.json'];
const DATA = [...[...'abcdefghijklmnopqrstuvwxyz'].map(c => `d/${c}.json`)];
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(V).then(c => c.addAll([...CORE, ...DATA])));
});
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('dilo-') && x !== V).map(x => caches.delete(x)))).then(() => clients.claim())
));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return; // YouTube y GitHub van directo a internet
  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    if (e.request.mode === 'navigate') {
      try { const r = await fetch(e.request); if (r.ok) c.put('./', r.clone()); return r; }
      catch { return hit || c.match('./'); }
    }
    if (hit && !/(h\/index|videos)\.json$/.test(e.request.url)) return hit;
    let r;
    try { r = await fetch(e.request); } catch (x) { if (hit) return hit; throw x; }
    if (r.ok && r.status === 200 && new URL(e.request.url).origin === location.origin) c.put(e.request, r.clone()); // lecciones y audios: se guardan al usarlos
    return r;
  }));
});
