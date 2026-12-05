// Graba un video corto de cada demo y saca su miniatura.
//
// Uso:
//   npm install
//   npx playwright install chromium     (solo la primera vez)
//   npm run grabar                      (graba todas)
//   npm run grabar -- alba-sonrisa      (graba solo las que nombres)
//
// Requiere ffmpeg instalado y en el PATH (https://ffmpeg.org/download.html).
//
// Que hace con cada demo de src/data/demos.js:
//   1. Abre la demo en un servidor local, en tamano escritorio (1280 x 800).
//   2. Saca una captura del inicio y la guarda como public/thumbs/<slug>.webp
//   3. Hace scroll suave por toda la pagina y lo graba.
//   4. Convierte la grabacion a public/videos/<slug>.mp4 (H.264) y <slug>.webm (VP9),
//      de unos 30 a 36 segundos y livianos.

import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile, mkdir, rm, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { DEMOS } from '../src/data/demos.js';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const OUT_VIDEOS = join(ROOT, 'public/videos');
const OUT_THUMBS = join(ROOT, 'public/thumbs');
const TMP = join(ROOT, '.grabaciones');
const SIZE = { width: 1280, height: 800 };
const SCROLL_SECONDS = 30;   // tiempo bajando por la pagina
const HOLD_START = 2500;     // pausa en el inicio (ms)
const HOLD_END = 1800;       // pausa al final (ms)

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript',
  '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml',
  '.json': 'application/json', '.mp4': 'video/mp4', '.webm': 'video/webm', '.woff2': 'font/woff2'
};

// Servidor estatico minimo para servir el repositorio
function serve() {
  const server = createServer(async (req, res) => {
    try {
      let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (path.endsWith('/')) path += 'index.html';
      const file = normalize(join(ROOT, path));
      if (!file.startsWith(ROOT)) throw new Error('fuera de la carpeta');
      const body = await readFile(file);
      res.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream' });
      res.end(body);
    } catch {
      res.writeHead(404); res.end('No encontrado');
    }
  });
  return new Promise(ok => server.listen(0, '127.0.0.1', () => ok(server)));
}

function ffmpeg(args) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: 'inherit' });
  if (r.error) throw new Error('No se encontró ffmpeg. Instálalo y vuelve a intentar.');
  if (r.status !== 0) throw new Error('ffmpeg falló');
}

async function record(browser, base, demo) {
  const dir = join(TMP, demo.slug);
  await rm(dir, { recursive: true, force: true });
  await mkdir(dir, { recursive: true });

  const context = await browser.newContext({
    viewport: SIZE, deviceScaleFactor: 1,
    recordVideo: { dir, size: SIZE },
    reducedMotion: 'no-preference'
  });
  const page = await context.newPage();
  // ?video=1 oculta el distintivo "Demo de Roycer Cervantes" durante la grabacion
  await page.goto(`${base}/demos/${demo.slug}/?video=1`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts && document.fonts.ready);
  await page.waitForTimeout(HOLD_START - 1000);

  // Miniatura: captura del inicio de la pagina
  const png = join(dir, 'thumb.png');
  await page.screenshot({ path: png });

  await page.waitForTimeout(1000);

  // Scroll suave por toda la pagina, a velocidad constante
  await page.evaluate(async ({ seconds }) => {
    const html = document.documentElement;
    html.style.scrollBehavior = 'auto';
    const total = () => Math.max(0, html.scrollHeight - innerHeight);
    const start = performance.now();
    const ease = t => (t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
    await new Promise(done => {
      function frame(now) {
        const t = Math.min(1, (now - start) / (seconds * 1000));
        // mezcla de lineal y suave: arranca y frena sin saltos
        const p = t * 0.6 + ease(t) * 0.4;
        window.scrollTo(0, total() * p);
        if (t < 1) requestAnimationFrame(frame); else done();
      }
      requestAnimationFrame(frame);
    });
  }, { seconds: SCROLL_SECONDS });

  await page.waitForTimeout(HOLD_END);
  await page.close();
  await context.close();

  const raw = (await readdir(dir)).find(f => f.endsWith('.webm'));
  if (!raw) throw new Error('Playwright no generó la grabación');
  const src = join(dir, raw);

  // Miniatura WebP de 960 px
  ffmpeg(['-i', png, '-vf', 'scale=960:-2', '-quality', '78', join(OUT_THUMBS, `${demo.slug}.webp`)]);

  // MP4 H.264 liviano (compatible con todos los navegadores y celulares)
  ffmpeg(['-i', src, '-an', '-vf', 'fps=30,scale=1280:-2,format=yuv420p',
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '30', '-movflags', '+faststart',
    join(OUT_VIDEOS, `${demo.slug}.mp4`)]);

  // WebM VP9, todavia mas liviano para navegadores que lo soportan
  ffmpeg(['-i', src, '-an', '-vf', 'fps=30,scale=1280:-2',
    '-c:v', 'libvpx-vp9', '-b:v', '450k', '-maxrate', '700k', '-bufsize', '1400k', '-crf', '40', '-deadline', 'realtime', '-cpu-used', '8', '-row-mt', '1',
    join(OUT_VIDEOS, `${demo.slug}.webm`)]);
}

async function main() {
  const only = process.argv.slice(2);
  const list = only.length ? DEMOS.filter(d => only.includes(d.slug)) : DEMOS;
  if (!list.length) { console.log('No hay demos con esos nombres.'); return; }

  for (const d of list) {
    if (!existsSync(join(ROOT, 'demos', d.slug, 'index.html'))) {
      throw new Error(`Falta la carpeta demos/${d.slug}/ con su index.html`);
    }
  }
  await mkdir(OUT_VIDEOS, { recursive: true });
  await mkdir(OUT_THUMBS, { recursive: true });

  const server = await serve();
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});

  try {
    for (const [i, demo] of list.entries()) {
      const t0 = Date.now();
      process.stdout.write(`[${i + 1}/${list.length}] ${demo.nombre} ... `);
      await record(browser, base, demo);
      console.log(`listo (${Math.round((Date.now() - t0) / 1000)} s)`);
    }
  } finally {
    await browser.close();
    server.close();
    await rm(TMP, { recursive: true, force: true });
  }
  console.log('\nVideos en public/videos y miniaturas en public/thumbs.');
}

main().catch(err => { console.error('\nError:', err.message); process.exit(1); });
