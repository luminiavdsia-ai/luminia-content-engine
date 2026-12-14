# Cómo se hace cada vídeo

Motor: `anuncio/`, una copia del motor de los anuncios de Luminia de `~/Claude/luminia-apple`, que a Luminia le gustan. Es Remotion 4, gratis y local. Gasta pocos tokens porque los vídeos se montan con piezas que ya existen.

## Herramientas

| Paso | Herramienta | Coste |
| --- | --- | --- |
| Web del vídeo | Agentes `disenador-web` y `critico-diseno` | Suscripción de Claude |
| Grabar la web en movimiento (60 fps, alta resolución) | `scripts/grabar-web.mjs` (Playwright, fotograma a fotograma) | Gratis |
| Recortar piezas reales de la web (botones, fichas) | `scripts/recortar-ui.mjs` | Gratis |
| Voz, frase a frase, con emoción | `anuncio/scripts/voz-lineas.mjs` (ElevenLabs v3, Álex) | Plan Starter |
| Comprobar la entonación (las preguntas suben) | `anuncio/scripts/subida.py` | Gratis |
| Música | Mixkit con licencia, sin atribución (`pelicula/scripts/sfx.mjs`) | Gratis |
| Voz sobre el compás | `anuncio/scripts/timeline.py` | Gratis |
| Mezcla (la música baja cuando habla la voz, −14 LUFS) | `anuncio/scripts/mezcla.mjs` | Gratis |
| Montaje | `anuncio/src/cierzo/Escaparate.tsx` (móvil y navegador realistas, textos con desenfoque y degradado lila) | Gratis |
| Render a 1080×1920 y 60 fps (las redes no muestran más; `--4k` para YouTube o anuncios) | `node anuncio/scripts/producir.mjs <plan> --render` | Gratis |
| Envío para revisar | `scripts/telegram-video.mjs` (copia de 1080×1920 con sus medidas) | Gratis |

## Pasos

1. **Guion** (agente `guionista`). El gancho nombra al público o promete un resultado en el primer segundo y medio, y tiene que servir para cualquier sector. Ejemplos: «¿Tienes una [negocio]? Mira esta web» o «Si tu [negocio] tuviera esta web…». Después vienen tres detalles de la web y la llamada a la acción.
2. **Voz.** Cada frase se genera por separado con la etiqueta de emoción adecuada: `excited` o `confident` en la versión intensa, y `warmly` o `curious` en la suave. Si una pregunta no sube al final, se repite la toma.
3. **Música.** Una pista alegre, nunca melancólica: unos 120 BPM en la intensa y unos 100 BPM en la suave.
4. **Línea de tiempo.** Cada plano empieza en un compás (2 s a 120 BPM, 2,4 s a 100 BPM) y la frase cae sobre él.
5. **Tomas.** Hero, un detalle que vende, el móvil con una interacción real y una sección especial. Las fichas de interfaz salen de la pantalla.
6. **Montaje.**
   - Intensa: entradas con muelle y barridos rápidos.
   - Suave: entradas lentas y salidas en profundidad.
   - Cierre de marca: logo, pregunta, «Escríbenos WEB», luminiadesign.com y las etiquetas «Desde 600 € + IVA» y «Primera llamada gratis».
7. **Revisión.** Se revisan los fotogramas clave antes del render final. Después se renderiza en 4K60 y se envía a Telegram.
