# Dilo

App web para avanzar en inglés pensando en inglés: gramática de B1 a C1 con dibujos, frases completas de uso diario, conversaciones y sesiones de shadowing. Todo está en inglés y la traducción solo aparece si tocas "Translate". Cada palabra se puede tocar para oírla. En "Your own sentence" escribes la frase que quieras, la app la dice y espera a que la repitas. Repasa lo aprendido a los 1, 3, 7, 14 y 30 días. El avance se guarda en el teléfono. Gratis, sin cuentas, sin anuncios, instalable y con uso sin conexión.

Hecha por Roycer Cervantes.

- `content.js`, `content2.js` y `content3.js`: lecciones, frases, conversaciones y shadowing
- `clips.js`: escenas de YouTube cortadas frase por frase (solo los tiempos)
- `videos.json`: escenas recopiladas de canales oficiales de YouTube; `recopilar/` tiene el programa y la lista de canales y búsquedas. GitHub Actions lo ejecuta los lunes y jueves
- `app.js` y `app.css`: la aplicación
- `a/`: voces de las lecciones; `d/`, `h/`, `v/`: diccionario y sus voces

## Datos y licencias

- Significados y pronunciación: Wiktionary, vía los paquetes `@langle/en` y `@langle/en-es` (CC BY-SA 4.0). Se seleccionaron y reorganizaron las entradas; los archivos de `d/` derivados de ellos se comparten con la misma licencia.
- Frases de ejemplo: Tatoeba (CC BY 2.0 FR), https://tatoeba.org
- Fonética adicional: ipa-dict (MIT)
- Voz principal: Pocket TTS de Kyutai (CC BY 4.0), a partir de una grabación del corpus VCTK (CC BY 4.0)
- Voz de las palabras menos comunes del diccionario: Kokoro (Apache 2.0) y Piper con LJ Speech (dominio público)
- Videos: se ven en el reproductor de YouTube y pertenecen a sus canales; aquí no se copia ni el video ni su texto
- Tipografía: Lexend (SIL Open Font License 1.1)
