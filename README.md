# Portafolio - Roycer Cervantes

Portafolio web publicado en https://royzeer.github.io. Muestra mis proyectos en línea y diez demos de páginas web por sector para enviar a clientes.

Es un sitio estático: no necesita build. GitHub Pages lo publica tal cual.

## Estructura

```
├── index.html              Página principal
├── salud/ restaurantes/    Páginas de un solo sector (para enviar a un cliente)
│   comercio/ servicios/
├── demos/<slug>/           Las 10 demos, cada una con su index.html e imágenes
├── src/data/demos.js       Datos de todas las demos (lo único que hay que tocar)
├── public/videos/          Videos de las demos (MP4 H.264 y WebM)
├── public/thumbs/          Miniaturas de las demos (WebP)
├── css/styles.css          Estilos (colores y fuentes al inicio)
├── js/main.js              Interacciones de la página principal y datos de mis proyectos
├── js/demos-ui.js          Cuadrícula de demos, filtros y modal de video
├── js/sector.js            Lógica de las páginas de sector
├── scripts/grabar-demos.js Graba los videos y saca las miniaturas
└── img/                    Favicon, capturas de mis proyectos e imágenes para compartir
```

## Links para enviar a clientes

| A quién | Link |
| --- | --- |
| Clínicas, consultorios, spa, veterinarias | https://royzeer.github.io/salud/ |
| Restaurantes y bares | https://royzeer.github.io/restaurantes/ |
| Tiendas e inmobiliarias | https://royzeer.github.io/comercio/ |
| Gimnasios, talleres y servicios | https://royzeer.github.io/servicios/ |
| Una demo puntual | https://royzeer.github.io/demos/alba-sonrisa/ (cambia el final por el slug) |

En la sección de demos de la página principal, al elegir un sector aparece el botón "Copiar link de ..." que copia el link de ese sector.

## Agregar o cambiar una demo

1. Copia la carpeta de la página en `demos/<slug>/` (con su `index.html`).
2. Agrega un objeto en `src/data/demos.js` con el mismo `slug`. La categoría debe ser `salud`, `restaurantes`, `comercio` o `servicios`.
3. Graba su video y su miniatura: `npm run grabar -- <slug>`.
4. Si todavía no tiene video, pon `video: null`: la tarjeta muestra "Video próximamente".

## Grabar los videos

Necesitas Node.js 18 o más nuevo y ffmpeg instalado.

```bash
npm install
npx playwright install chromium   # solo la primera vez
npm run grabar                    # graba las 10 demos
npm run grabar -- torque huellitas   # solo algunas
```

El script levanta un servidor local, abre cada demo en tamaño escritorio (1280 x 800), saca la miniatura del inicio en WebP y graba un recorrido con scroll suave de unos 35 segundos. Guarda `public/videos/<slug>.mp4`, `public/videos/<slug>.webm` y `public/thumbs/<slug>.webp`.

En Windows, si ffmpeg no está instalado: `winget install Gyan.FFmpeg` y abre una terminal nueva.

## Ver el sitio en tu computador

```bash
npm run servir
```

y abre http://localhost:4173. Hace falta un servidor porque las demos se cargan como módulo de JavaScript (abrir el archivo con doble clic no funciona).

## Cómo editar

- Textos: `index.html`
- Mis proyectos (nombre, descripción, enlaces): objeto `PROJECTS` al inicio de `js/main.js`
- Colores: variables al inicio de `css/styles.css` (`--accent` es el verde)
- Capturas de mis proyectos: `img/shots/` con el mismo nombre
- Número de WhatsApp: buscar `573154930657`
