// Guarda los datos en el dispositivo y los sincroniza con un gist secreto de la cuenta de GitHub.
// Cada dato lleva su fecha, asi que al unir dos dispositivos gana el cambio mas reciente de cada uno.
const Sync = (() => {
  const KEY = 'palabras.datos', TOK = 'palabras.llave', GID = 'palabras.gist', FILE = 'mis-palabras.json', API = 'https://api.github.com/gists';
  const get = k => { try { return localStorage.getItem(k) } catch { return null } };
  const set = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v) } catch {} };
  let docs = {}, dirty = false, timer = null, running = null, onData = () => {}, onState = () => {};
  const load = () => { try { const x = JSON.parse(get(KEY) || '{}'); docs = x.docs || {}; dirty = !!x.dirty } catch { docs = {} } };
  const keep = () => set(KEY, JSON.stringify({ docs, dirty }));
  load();

  async function call(url, opt = {}) {
    const r = await fetch(url, { cache: 'no-store', ...opt, headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + get(TOK) } });
    if (!r.ok) throw Object.assign(new Error('GitHub ' + r.status), { status: r.status });
    return r.json();
  }
  async function find() {
    const list = (await call(API + '?per_page=100')).filter(g => g.files[FILE]).sort((a, b) => a.created_at < b.created_at ? -1 : 1);
    if (list[0]) return list[0].id;
    return (await call(API, { method: 'POST', body: JSON.stringify({ description: 'Mis palabras de inglés: avance', public: false, files: { [FILE]: { content: JSON.stringify({ docs }) } } }) })).id;
  }
  async function read(id) {
    const f = (await call(API + '/' + id)).files[FILE];
    if (!f) return {};
    const text = f.truncated ? await (await fetch(f.raw_url, { cache: 'no-store' })).text() : f.content;
    return JSON.parse(text).docs || {};
  }
  function merge(other) {
    let mine = false, theirs = false;
    for (const k of new Set([...Object.keys(docs), ...Object.keys(other)])) {
      const a = docs[k], b = other[k];
      if (!b || (a && a.t > b.t)) mine = true;
      else if (!a || b.t > a.t) { docs[k] = b; theirs = true }
    }
    return { mine, theirs };
  }
  async function once() {
    onState('sincronizando');
    let id = get(GID);
    if (!id) { id = await find(); set(GID, id) }
    let other;
    try { other = await read(id) } catch (e) { if (e.status !== 404) throw e; set(GID, null); id = await find(); set(GID, id); other = await read(id) }
    const m = merge(other);
    dirty = m.mine; keep();
    if (m.theirs) onData();
    if (m.mine) {
      const sent = JSON.stringify({ docs });
      await call(API + '/' + id, { method: 'PATCH', body: JSON.stringify({ files: { [FILE]: { content: sent } } }) });
      dirty = JSON.stringify({ docs }) !== sent; keep();
      if (dirty) later();
    }
    onState('guardado');
  }
  function now() {
    if (!get(TOK)) { onState('local'); return Promise.resolve(false) }
    return running ??= once().then(() => true).catch(e => {
      if (e.status === 401) { set(TOK, null); onState('llave') } else onState(e.status ? 'error' : 'sinred');
      return false;
    }).finally(() => { running = null });
  }
  function later() { clearTimeout(timer); timer = setTimeout(async () => { if (running) await running; now() }, 1200) }

  addEventListener('visibilitychange', () => { clearTimeout(timer); now() });
  addEventListener('online', now);
  addEventListener('storage', e => { if (e.key === KEY) { load(); onData() } });
  setInterval(() => { if (!document.hidden) now() }, 45000);

  return {
    get: k => docs[k]?.v ?? null,
    all: p => Object.keys(docs).filter(k => k.startsWith(p + '/') && docs[k].v !== null).map(k => [k.slice(p.length + 1), docs[k].v]),
    put(k, v) { docs[k] = { v, t: Math.max(Date.now(), (docs[k]?.t || 0) + 1) }; dirty = true; keep(); if (get(TOK)) { onState('sincronizando'); later() } else onState('local') },
    start(data, state) { onData = data; onState = state; return now() },
    async connect(key) { const old = get(TOK); set(TOK, key); set(GID, null); if (running) await running; const ok = await now(); if (!ok && get(TOK) === key) set(TOK, old); return ok },
    disconnect() { set(TOK, null); set(GID, null); onState('local') },
    connected: () => !!get(TOK)
  };
})();
