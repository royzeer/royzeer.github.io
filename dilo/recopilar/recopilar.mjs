// Recopila escenas de YouTube para el shadowing de Dilo.
// Revisa los canales de "novedades" y las búsquedas de lista.json, se queda solo con canales oficiales y videos cortos,
// comprueba que YouTube permita insertarlos y los guarda en ../videos.json.
// Uso: node dilo/recopilar/recopilar.mjs [búsquedas por categoría]
import { readFile, writeFile } from 'node:fs/promises';
const aqui = f => new URL(f, import.meta.url);
const { canales, busquedas, novedades, a_veces_bloqueados } = JSON.parse(await readFile(aqui('lista.json')));
const guardados = JSON.parse(await readFile(aqui('../videos.json')).catch(() => '[]'));
const cortados = await readFile(aqui('../clips.js'), 'utf8');
const POR_CATEGORIA = +process.argv[2] || 5, MAXIMO = 400, POR_BUSQUEDA = 5;
const oficiales = new Set(canales.map(c => c.toLowerCase()));
const FUERA = /trailer|teaser|compilation|marathon|podcast|full (episode|movie|documentary)|bloopers|featurette|behind the scenes|soundtrack|music video|lyric|official (audio|video)|karaoke|ambient|reacts?\b|supercut|sex|nude|kill|murder(?!s in)|death|dead|dies|shoot|blood|gore|suicid|rape|torture|fight|battle|explo|trump|biden|election|congress|#shorts|\bhell\b|\bgays?\b|nympho|exorcis|demon|voodoo|nightmare|zombie|attack|\bsaw\b|chase|making of|breaking down|best moments|first \d+ minutes|\bsongs?\b|\bsings?\b|guitar|music|perform|docking|wormhole|\bvs\.? |mamma mia|girls gone wild|vomit|marathon|sponsored|breakdown of/i;
const viejos = guardados.filter(v => !FUERA.test(v.t));
const cabeceras = { 'accept-language': 'en-US,en;q=0.9', cookie: 'SOCS=CAI', 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36' };
const NOMBRE = { '@MOVIECLIPS': 'Movieclips', '@StrangerThings': 'Stranger Things', '@FallonTonight': 'The Tonight Show Starring Jimmy Fallon' };
const pausa = ms => new Promise(r => setTimeout(r, ms));
const segundos = t => (t || '').split(':').reduce((s, x) => s * 60 + +x, 0);
const revolver = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
const hoy = new Date().toISOString().slice(0, 10);

// q es una búsqueda o un canal (@nombre)
const buscar = async q => {
  const r = await fetch(q[0] == '@' ? `https://www.youtube.com/${q}/videos?hl=en&gl=US` : 'https://www.youtube.com/results?hl=en&gl=US&search_query=' + encodeURIComponent(q), { headers: cabeceras });
  const m = (await r.text()).match(/var ytInitialData = (\{.*?\});<\/script>/s);
  if (!m) throw new Error('YouTube no devolvió resultados (' + r.status + ')');
  const out = [], ver = o => {
    if (!o || typeof o != 'object') return;
    const v = o.videoRenderer;
    if (v) out.push({ id: v.videoId, t: v.title?.runs?.map(x => x.text).join('') || '', f: v.ownerText?.runs?.[0]?.text || '', d: segundos(v.lengthText?.simpleText) });
    else if (q[0] == '@' && o.lockupViewModel) {
      const l = o.lockupViewModel;
      out.push({ id: l.contentId, t: l.metadata?.lockupMetadataViewModel?.title?.content || '', f: NOMBRE[q] || q.slice(1), d: segundos(JSON.stringify(l).match(/"text":"(\d+(?::\d+)+)"/)?.[1]) });
    } else Object.values(o).forEach(ver);
  };
  ver(JSON.parse(m[1]));
  return out;
};
const seInserta = async id => (await fetch('https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=' + id, { headers: cabeceras })).status;

const vistos = new Set(viejos.map(v => v.id)), nuevos = [];
let fallos = 0, total = 0;
for (const [c, lista] of Object.entries(busquedas)) for (const q of [...(novedades[c] || []), ...revolver(lista).slice(0, POR_CATEGORIA)]) {
  total++;
  try {
    let n = 0;
    for (const v of await buscar(q)) {
      if (n >= POR_BUSQUEDA) break;
      if (!/^[\w-]{11}$/.test(v.id) || vistos.has(v.id) || cortados.includes(v.id) || !oficiales.has(v.f.toLowerCase()) || v.d < 45 || v.d > 480 || FUERA.test(v.t)) continue;
      vistos.add(v.id);
      if (await seInserta(v.id) != 200) continue;
      nuevos.push({ ...v, c, a: hoy, ...(a_veces_bloqueados.includes(v.f) && { x: 1 }) }); n++; // x: la app lo muestra al final
      await pausa(300);
    }
    console.log(`${q}: ${n}`);
  } catch (e) { fallos++; console.log(`${q}: ${e.message}`); }
  await pausa(1200);
}
if (fallos == total) { console.error('Ninguna búsqueda funcionó. No se cambió nada.'); process.exit(1); }
const todos = [...nuevos, ...viejos].slice(0, MAXIMO);
if (nuevos.length || viejos.length != guardados.length) await writeFile(aqui('../videos.json'), '[\n' + todos.map(v => JSON.stringify(v)).join(',\n') + '\n]\n');
console.log(`Nuevos: ${nuevos.length}. En total: ${todos.length}.`);
