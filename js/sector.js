// Pagina de un solo sector (royzeer.github.io/salud/, /restaurantes/, ...)
import { mountDemos } from './demos-ui.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Menu */
const nav = $('#nav'), toggle = $('#navToggle');
const setMenu = open => { nav.classList.toggle('open', open); toggle.setAttribute('aria-expanded', open); };
toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
$$('#navLinks a').forEach(a => a.addEventListener('click', () => setMenu(false)));
addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 30), { passive: true });
$('#yr').textContent = new Date().getFullYear();

/* Aparicion al hacer scroll */
const io = reduced ? null : new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in'); io.unobserve(e.target);
}), { threshold: 0.12 });
const watch = (els, stagger) => io && els.forEach((el, i) => {
  el.classList.add('rv'); el.style.transitionDelay = (stagger ? (i % 3) * 90 : 0) + 'ms'; io.observe(el);
});

/* Demos del sector */
mountDemos({
  grid: $('#demoGrid'),
  base: '../',
  category: document.body.dataset.categoria,
  onRender: g => watch($$('.dcard', g), true)
});
watch($$('.other h2, .other-grid a, .process h2, .steps li, .contact h2, .contact p'), true);

/* Pasos del proceso */
const steps = $$('#steps li');
steps.forEach((s, i) => s.addEventListener('mouseenter', () => steps.forEach((x, k) => x.classList.toggle('on', k === i))));

/* Copiar correo */
$('#copyMail').addEventListener('click', async e => {
  const tag = $('#copyTag');
  try { await navigator.clipboard.writeText(e.currentTarget.dataset.mail); tag.textContent = 'Copiado'; }
  catch { tag.textContent = 'Cópialo a mano'; }
  setTimeout(() => (tag.textContent = 'Copiar'), 2000);
});
