// Ejercicios para responder hablando. El navegador convierte la voz en texto y la respuesta se guarda con Sync.
const Hablar = (() => {
  const $ = i => document.getElementById(i), SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const movil = /android|iphone|ipad/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /mac/i.test(navigator.userAgent));
  let X = null, e = 0, q = 0, on = false, S = null, tgt = null, auto = false, granted = false, idle = 0, loading = null;
  const doc = i => Sync.get('ans/e' + (i + 1)) || { a: {}, ok: {} };
  const ans = (i, k) => (doc(i).a[k] || '').trim();
  const write = (i, k, t) => { const d = doc(i), ok = { ...d.ok }; delete ok[k]; Sync.put('ans/e' + (i + 1), { a: { ...d.a, [k]: t }, ok }) };
  const cnt = i => X[i].q.filter((_, k) => ans(i, k)).length;
  const first = i => Math.max(0, X[i].q.findIndex((_, k) => !ans(i, k)));
  const aviso = t => { $('aviso').textContent = t };

  // Correccion: ignora mayusculas, signos, contracciones y numeros escritos en letras.
  const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  const norm = t => t.toLowerCase().replace(/[’‘]/g, "'").replace(/\bcan't\b|\bcannot\b/g, 'can not').replace(/\bwon't\b/g, 'will not').replace(/n't\b/g, ' not')
    .replace(/'ve\b/g, ' have').replace(/'ll\b/g, ' will').replace(/'re\b/g, ' are').replace(/\bi'm\b/g, 'i am').replace(/:00\b/g, '').replace(/o'clock/g, '').replace(/([ap])\.\s?m\b\.?/g, '$1m').replace(/(\d)([ap]m)\b/g, '$1 $2')
    .replace(/[^a-z0-9' ]+/g, ' ').split(/\s+/).filter(Boolean).map(w => NUM.includes(w) ? String(NUM.indexOf(w)) : w).join(' ');
  const forms = t => { let L = [norm(t)]; for (const [a, bs] of [["'s", [' is', ' has']], ["'d", [' would', ' had']]]) L = L.flatMap(x => x.includes(a) ? [x, ...bs.map(b => x.replaceAll(a + ' ', b + ' ').replace(new RegExp(a + '$'), b))] : [x]); return L };
  const hueco = (i, k) => X[i].q[k][0].includes('___');
  function full(i, k) {
    if (!hueco(i, k)) return X[i].k[k];
    const p = X[i].k[k].split(' / '); let n = 0;
    return X[i].q[k][0].replace(/_{3,}/g, () => p[n++] ?? '').replace(/\s*\([^)]*\)/g, '').replace(/^./, c => c.toUpperCase());
  }
  function good(i, k) {
    const t = ans(i, k); if (!t) return false; if (doc(i).ok?.[k]) return true;
    let want = [full(i, k)];
    if (hueco(i, k)) {
      want.push(X[i].k[k].replace(/ \/ /g, ' '));
      if (/^Who, which/.test(X[i].t)) for (const a of ['who', 'which', 'that']) if (['who', 'which', 'that'].includes(X[i].k[k]) && !/, _/.test(X[i].q[k][0]) && !(a === 'who' && X[i].k[k] === 'that') ) want.push(X[i].q[k][0].replace(/_{3,}/, a === 'which' && X[i].k[k] === 'who' ? 'who' : a), a === 'which' && X[i].k[k] === 'who' ? 'who' : a);
      want.push(...full(i, k).split(/(?<=[.!?]) (?=[A-Z])/).filter((_, n, L) => L.length > 1 && X[i].q[k][0].split(/(?<=[.!?]) (?=[A-Z_])/)[n]?.includes('___')));
    } else want.push(want[0].replace(/\b(said|told me|told us|know|sure) that\b/g, '$1'));
    const W = new Set(want.flatMap(forms)); return forms(t).some(x => W.has(x));
  }

  function prog() {
    $('sel').replaceChildren(...X.map((x, i) => new Option(`${i + 1}. ${x.t} (${cnt(i)}/${x.q.length})`, i, false, i === e)));
    $('pb').style.width = X.reduce((s, _, i) => s + cnt(i), 0) / X.reduce((s, x) => s + x.q.length, 0) * 100 + '%';
  }
  function draw() {
    const x = X[e], [s, ask] = x.q[q]; prog(); $('preg').hidden = false; $('nota').hidden = true;
    $('part').textContent = `${x.part}. Pregunta ${q + 1} de ${x.q.length}`;
    $('ins').textContent = ask ? 'Di la frase como se pide.' : x.ins + (hueco(e, q) ? ' Di la frase completa.' : '');
    $('mod').hidden = !x.m; $('mod').textContent = 'Modelo: ' + x.m; $('bank').hidden = !x.bank.length; $('bank').textContent = x.bank.join('   |   ');
    $('s').textContent = s; $('ask').textContent = ask; $('resp').value = doc(e).a[q] || ''; $('live').textContent = '';
    $('sig').textContent = q < x.q.length - 1 ? 'Siguiente' : 'Terminar y calificar'; $('ant').disabled = !e && !q;
  }
  function look() {
    $('mic').setAttribute('aria-pressed', on);
    $('ml').textContent = !on ? 'Hablar' : S?.live && !S.cut ? 'Escuchando, toca para parar' : 'Espera un momento...';
  }
  // Solo puede haber un microfono abierto. Si se abre otro antes de que el navegador cierre el anterior,
  // queda encendido pero no oye nada; por eso siempre se espera a que termine (onend) antes de abrir el siguiente.
  // Cada resultado pertenece a la toma que estaba activa cuando empezo, asi no se cruzan las preguntas.
  function aim() { tgt = { i: e, k: q, t: '', dead: false } }
  function end(s) {
    clearTimeout(s.dog); if (S !== s) return; S = null;
    const r = s.r; r.onstart = r.onspeechstart = r.onresult = r.onerror = r.onend = null;
    if (on && movil && !s.cut && tgt.t) { on = false; aviso('Listo. Si te equivocaste, toca Repetir.') }
    else if (on && !s.cut && ++idle > 8) { on = auto = false; aviso('No escuché nada en un rato. Toca Hablar cuando quieras seguir.') }
    look(); if (on) setTimeout(listen, 350);
  }
  function close(how) {
    const s = S; if (!s || s.cut) return; s.cut = true; s.old = tgt; clearTimeout(s.dog); look();
    try { s.r[how]() } catch {} s.dog = setTimeout(() => end(s), 2000);
  }
  function wait(s, ms) { clearTimeout(s.dog); s.dog = setTimeout(() => { if (S === s && !s.cut) close('abort') }, ms) }
  function listen() {
    if (S || !on) return;
    const r = new SR(), s = S = { r, own: [], live: false, cut: false, old: null, open: false, dog: 0 };
    r.lang = 'en-US'; r.interimResults = true; r.continuous = !movil;
    if (granted) wait(s, 5000);
    r.onstart = () => { s.live = granted = true; if (s.cut) return; look(); aviso('Te escucho. Habla en inglés.'); wait(s, 9000) };
    r.onspeechstart = () => { if (!s.cut) { aviso('Te estoy oyendo...'); wait(s, 9000) } };
    r.onresult = ev => {
      idle = 0; if (!s.cut) wait(s, 20000); const T = new Map();
      for (let j = 0; j < ev.results.length; j++) {
        const t = ev.results[j][0].transcript.trim(); if (!t) continue;
        const o = s.own[j] ??= s.cut ? s.old : tgt; T.set(o, ((T.get(o) || '') + ' ' + t).trim());
      }
      s.open = ev.results.length > 0 && !ev.results[ev.results.length - 1].isFinal;
      for (const [o, t] of T) if (!o.dead && t !== o.t) { o.t = t; write(o.i, o.k, t); if (o === tgt) $('resp').value = t }
      prog();
    };
    r.onerror = ev => {
      if (['no-speech', 'aborted'].includes(ev.error)) return;
      on = auto = false;
      aviso({ 'not-allowed': 'Permite el micrófono para esta página y toca Hablar otra vez.', 'service-not-allowed': 'Aquí el micrófono está bloqueado. Abre la página directamente en Google Chrome.', 'audio-capture': 'No encontré un micrófono.', network: 'Sin internet el micrófono no puede escribir.' }[ev.error] || 'El micrófono falló. Toca Hablar otra vez.');
    };
    r.onend = () => end(s);
    look(); try { r.start() } catch { end(s) }
  }
  // Empieza la frase de cero: descarta lo anterior y vuelve a escuchar.
  function take() {
    close('abort'); if (tgt) tgt.dead = true; aim(); write(e, q, ''); $('resp').value = ''; prog();
    on = auto = true; idle = 0; aviso('Espera a que diga "Te escucho".'); look(); listen();
  }
  function stop() { auto = on = false; close('stop'); look() }
  function off() { on = false; close('abort'); look() }
  function go(i, k) {
    // Si ya termino de escribir la frase anterior, el mismo microfono sigue abierto; si no, se cierra bien y se abre otro.
    if (S && (movil || S.open)) close('stop');
    e = i; q = k; aim(); draw(); on = auto && !ans(e, q); idle = 0;
    if (!on) close('stop'); look(); listen();
  }

  function grade() {
    on = false; close('stop'); look(); const x = X[e], N = x.q.length, g = x.q.map((_, k) => good(e, k)), n = g.filter(Boolean).length, box = $('nota');
    $('preg').hidden = true; box.hidden = false; box.replaceChildren();
    const el = (t, s, c) => { const z = document.createElement(t); z.textContent = s; if (c) z.className = c; return z };
    const btn = (s, f, c) => { const b = el('button', s, c); b.onclick = f; return b };
    box.append(el('h2', `${n} de ${N} bien`), el('p', x.t, 'mut'));
    if (/^(Del español|Reescribe|Une|Should)/.test(x.t)) box.append(el('p', 'En este ejercicio puede haber otra respuesta correcta. Compara la tuya con la que aparece.', 'cj'));
    x.q.forEach(([s, ask], k) => {
      if (g[k]) return; const d = el('div', '', 'no'), t = ans(e, k);
      d.append(el('p', ask ? `${s} ${ask}` : s, 'mut'), el('p', t || 'Sin responder', 'd'), el('p', full(e, k), 'c'));
      const f = el('div', '', 'row act'); f.append(btn('Repetir', () => { write(e, k, ''); auto = !!SR; go(e, k) }));
      if (t) f.append(btn('La dije bien', () => { const o = doc(e); Sync.put('ans/e' + (e + 1), { a: o.a, ok: { ...o.ok, [k]: true } }); grade() }));
      d.append(f); box.append(d);
    });
    const f = el('div', '', 'row act');
    if (e < X.length - 1) f.append(btn('Siguiente ejercicio', () => { go(e + 1, first(e + 1)); scrollTo(0, 0) }, 'go'));
    const malas = x.q.map((_, k) => k).filter(k => !g[k]);
    if (malas.length) f.append(btn('Repetir todas las malas', () => { const o = doc(e), a = { ...o.a }; malas.forEach(k => delete a[k]); Sync.put('ans/e' + (e + 1), { a, ok: o.ok || {} }); auto = !!SR; go(e, malas[0]); scrollTo(0, 0) }));
    f.append(btn('Copiar mis respuestas', async ev => {
      const t = `Ejercicio ${e + 1}. ${x.t} (${n}/${N})\n` + x.q.map(([s, ask], k) => `${k + 1}. ${s}${ask ? ' [' + ask + ']' : ''}\n   Dije: ${ans(e, k) || '(sin responder)'}`).join('\n');
      try { await navigator.clipboard.writeText(t); ev.target.textContent = 'Copiado' } catch { ev.target.textContent = 'No se pudo copiar' }
    }));
    box.append(f); prog(); scrollTo(0, 0);
  }

  // Trae avance de otro lugar con un enlace: #avance=1-0.1.2_2-0 marca esas preguntas como ya respondidas bien.
  function traer() {
    if (!location.hash.startsWith('#avance=')) return;
    for (const p of location.hash.slice(8).split('_')) {
      const [i, ks] = p.split('-'); if (!X[i - 1] || !ks) continue; const d = doc(i - 1), a = { ...d.a };
      for (const k of ks.split('.')) if (X[i - 1].q[k] && !(a[k] || '').trim()) a[k] = full(i - 1, k);
      Sync.put('ans/e' + i, { a, ok: d.ok || {} });
    }
    history.replaceState(null, '', location.pathname);
  }
  function bind() {
    if (!SR) { $('mic').hidden = true; aviso('Este navegador no tiene micrófono para escribir. Abre la página en Google Chrome, o usa el micrófono del teclado.') }
    else aviso('Puedes repetir cada frase las veces que quieras: la última es la que cuenta.');
    $('mic').onclick = () => on ? stop() : take();
    $('sig').onclick = () => q < X[e].q.length - 1 ? go(e, q + 1) : grade();
    $('ant').onclick = () => q ? go(e, q - 1) : e && go(e - 1, X[e - 1].q.length - 1);
    if (SR) $('bor').textContent = 'Repetir';
    $('bor').onclick = () => { if (SR) return take(); write(e, q, ''); $('resp').value = ''; prog() };
    $('resp').oninput = () => { if (tgt) tgt.dead = true; if (on) off(); write(e, q, $('resp').value) };
    $('resp').onchange = prog;
    $('sel').onchange = () => { const i = +$('sel').value; go(i, first(i)) };
    $('cal').onclick = grade;
  }
  async function open() {
    if (X) return;
    loading ??= fetch('ejercicios.json', { cache: 'no-cache' }).then(r => { if (!r.ok) throw 0; return r.json() }).then(x => {
      X = x; traer(); bind(); const i = X.findIndex((z, n) => cnt(n) < z.q.length); e = Math.max(0, i); q = first(e); draw(); look();
    }).catch(() => { loading = null; aviso('No se pudieron cargar los ejercicios. Revisa tu internet y recarga.') });
    return loading;
  }
  addEventListener('visibilitychange', () => { if (document.hidden && on) stop() });
  return { open, stop() { if (X) stop() }, refresh() { if (!X || on || !$('nota').hidden) return; prog(); look(); if (document.activeElement !== $('resp')) $('resp').value = doc(e).a[q] || '' } };
})();
