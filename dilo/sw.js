// Guarda la app completa en el teléfono para usarla sin internet.
const V = 'dilo-4';
const CORE = ['./', 'app.css', 'app.js', 'content.js', 'a/index.json', 'h/index.json', 'manifest.json', 'lexend.woff2', 'icons/icon-192.png', 'd/words.json', 'd/es.json', 'd/forms.json'];
const LESSONS = ['a/g1.json', 'a/g10.json', 'a/g11.json', 'a/g12.json', 'a/g13.json', 'a/g14.json', 'a/g15.json', 'a/g16.json', 'a/g2.json', 'a/g3.json', 'a/g4.json', 'a/g5.json', 'a/g6.json', 'a/g7.json', 'a/g8.json', 'a/g9.json', 'a/l1.json', 'a/l2.json', 'a/l3.json', 'a/l4.json', 'a/l5.json', 'a/l6.json', 'a/l7.json', 'a/l8.json', 'a/w-a.json', 'a/w-b.json', 'a/w-c.json', 'a/w-d.json', 'a/w-e.json', 'a/w-f.json', 'a/w-g.json', 'a/w-h.json', 'a/w-i.json', 'a/w-j.json', 'a/w-k.json', 'a/w-l.json', 'a/w-m.json', 'a/w-n.json', 'a/w-o.json', 'a/w-p.json', 'a/w-q.json', 'a/w-r.json', 'a/w-s.json', 'a/w-t.json', 'a/w-u.json', 'a/w-v.json', 'a/w-w.json', 'a/w-y.json', 'a/w1.json', 'a/w10.json', 'a/w2.json', 'a/w3.json', 'a/w4.json', 'a/w5.json', 'a/w6.json', 'a/w7.json', 'a/w8.json', 'a/w9.json'];
const DATA = [...LESSONS, ...[...'abcdefghijklmnopqrstuvwxyz'].map(c => `d/${c}.json`)];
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
    if (hit && !e.request.url.endsWith('h/index.json')) return hit;
    let r;
    try { r = await fetch(e.request); } catch (x) { if (hit) return hit; throw x; }
    if (r.ok && r.status === 200 && new URL(e.request.url).origin === location.origin) c.put(e.request, r.clone()); // audios: se guardan al usarlos
    return r;
  }));
});
