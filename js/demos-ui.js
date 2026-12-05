// Cuadricula de demos, filtros por sector y modal de video.
// Los datos vienen de src/data/demos.js.
import { DEMOS, CATEGORIAS } from '../src/data/demos.js';

const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SITE = 'https://royzeer.github.io';

function card(d, base, i, big) {
  const cat = CATEGORIAS[d.categoria]?.nombre || '';
  const hasVideo = !!(d.video && (d.video.mp4 || d.video.webm));
  return `
  <article class="dcard${big ? ' big' : ''}" data-cat="${esc(d.categoria)}" style="--i:${i}">
    <button class="d-thumb" type="button" data-video="${esc(d.slug)}" aria-label="Ver video de ${esc(d.nombre)}">
      <img src="${base}${esc(d.miniatura)}" alt="Inicio de la página de ${esc(d.nombre)}" width="960" height="600" loading="lazy" decoding="async">
      <span class="d-fallback" aria-hidden="true">${esc(d.nombre)}</span>
      <span class="d-cat">${esc(cat)}</span>
      <span class="d-play" aria-hidden="true"><i></i></span>
    </button>
    <div class="d-body">
      <span class="d-type">${esc(d.tipo)}</span>
      <h3>${esc(d.nombre)}</h3>
      <p>${esc(d.descripcion)}</p>
      <ul class="d-tech" aria-label="Tecnologías">${d.tecnologias.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
      <div class="d-actions">
        <button class="btn dark sm" type="button" data-video="${esc(d.slug)}">${hasVideo ? 'Ver video' : 'Video próximamente'} <span class="tri" aria-hidden="true"></span></button>
        <a class="btn line sm" href="${base}${esc(d.enlace)}" target="_blank" rel="noopener">Abrir demo <span aria-hidden="true">&#8599;</span></a>
      </div>
    </div>
  </article>`;
}

/* ---------- Modal de video ---------- */
function setupModal(base) {
  const dlg = $('#videoModal');
  if (!dlg) return () => {};
  const media = $('#vmMedia');
  let lastFocus = null;

  function placeholder(d) {
    media.innerHTML = `<div class="vm-soon"><img src="${base}${esc(d.miniatura)}" alt=""><span>Video próximamente</span></div>`;
  }

  function open(slug) {
    const d = DEMOS.find(x => x.slug === slug);
    if (!d) return;
    lastFocus = document.activeElement;
    $('#vmTitle').textContent = d.nombre;
    $('#vmType').textContent = d.tipo;
    $('#vmOpen').href = base + d.enlace;

    if (d.video && (d.video.mp4 || d.video.webm)) {
      // El video solo se descarga aqui, cuando se abre el modal
      const v = document.createElement('video');
      v.muted = true; v.autoplay = true; v.controls = true; v.loop = true;
      v.playsInline = true; v.preload = 'auto';
      v.setAttribute('playsinline', ''); v.setAttribute('muted', '');
      v.poster = base + d.miniatura;
      // MP4 primero: con estos recorridos pesa menos que el WebM
      if (d.video.mp4) v.insertAdjacentHTML('beforeend', `<source src="${base}${esc(d.video.mp4)}" type="video/mp4">`);
      if (d.video.webm) v.insertAdjacentHTML('beforeend', `<source src="${base}${esc(d.video.webm)}" type="video/webm">`);
      v.addEventListener('error', () => placeholder(d), true);
      media.replaceChildren(v);
      media.classList.add('loading');
      v.addEventListener('loadeddata', () => media.classList.remove('loading'), { once: true });
      v.play().catch(() => {});
    } else {
      placeholder(d);
    }

    dlg.showModal();
    document.documentElement.classList.add('modal-open');
    $('#vmClose').focus();
  }

  function close() { dlg.open && dlg.close(); }

  dlg.addEventListener('close', () => {
    const v = media.querySelector('video');
    if (v) { v.pause(); v.removeAttribute('src'); v.querySelectorAll('source').forEach(s => s.remove()); v.load(); }
    media.replaceChildren();
    media.classList.remove('loading');
    document.documentElement.classList.remove('modal-open');
    lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true });
  });
  // Cerrar tocando afuera de la caja
  dlg.addEventListener('click', e => { if (e.target === dlg) close(); });
  $('#vmClose').addEventListener('click', close);
  return open;
}

/* ---------- Montaje ---------- */
// options: { grid, filters, share, base, category }
//   base: prefijo de rutas ('' en la pagina principal, '../' en las paginas de sector)
//   category: si se pasa, solo muestra ese sector y no dibuja filtros
export function mountDemos({ grid, filters, share, base = '', category = null, onRender } = {}) {
  if (!grid) return;
  const openVideo = setupModal(base);
  let current = category || 'todas';

  function render(animate) {
    const list = current === 'todas' ? DEMOS : DEMOS.filter(d => d.categoria === current);
    // Las primeras tarjetas van grandes (2 por fila) y el resto en filas de 3, sin huecos
    const r = list.length % 3, big = r === 0 ? 0 : r === 1 ? Math.min(4, list.length) : 2;
    grid.innerHTML = list.map((d, i) => card(d, base, i, i < big)).join('');
    if (animate) {
      grid.classList.remove('swap'); void grid.offsetWidth; grid.classList.add('swap');
    }
    onRender && onRender(grid);
  }

  // Si falta una miniatura, se muestra el nombre del negocio en su lugar
  grid.addEventListener('error', e => {
    if (e.target.tagName === 'IMG') e.target.closest('.d-thumb')?.classList.add('noimg');
  }, true);

  grid.addEventListener('click', e => {
    const b = e.target.closest('[data-video]');
    if (b) openVideo(b.dataset.video);
  });

  if (filters && !category) {
    const counts = DEMOS.reduce((a, d) => (a[d.categoria] = (a[d.categoria] || 0) + 1, a), {});
    const opts = [['todas', 'Todas', DEMOS.length], ...Object.entries(CATEGORIAS).map(([k, c]) => [k, c.nombre, counts[k] || 0])];
    filters.innerHTML = opts.filter(o => o[2] > 0).map(([k, n, c]) =>
      `<button role="tab" type="button" data-f="${k}" aria-selected="${k === current}" class="${k === current ? 'on' : ''}">${n}<small>${c}</small></button>`
    ).join('');

    const updateShare = () => {
      if (!share) return;
      share.hidden = current === 'todas';
      share.dataset.url = `${SITE}/${current}/`;
      $('#shareTxt', share).textContent = `Copiar link de ${CATEGORIAS[current]?.nombre.toLowerCase() || ''}`;
    };

    filters.addEventListener('click', e => {
      const b = e.target.closest('button[data-f]');
      if (!b || b.dataset.f === current) return;
      current = b.dataset.f;
      filters.querySelectorAll('button').forEach(x => {
        const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-selected', on);
      });
      updateShare();
      render(true);
    });

    if (share) {
      share.addEventListener('click', async () => {
        const txt = $('#shareTxt', share), prev = txt.textContent;
        try { await navigator.clipboard.writeText(share.dataset.url); txt.textContent = 'Link copiado: ' + share.dataset.url.replace('https://', ''); }
        catch { txt.textContent = share.dataset.url.replace('https://', ''); }
        setTimeout(() => (txt.textContent = prev), 2400);
      });
    }
    updateShare();
  }

  render(false);
}
