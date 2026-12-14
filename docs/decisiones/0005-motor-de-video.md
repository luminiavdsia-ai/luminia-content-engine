# 0005 · Motor de vídeo: Remotion + kit Cinetic

Fecha: 2026-12-14 · Fase 5

## Problema

El primer prototipo (`video/`, Remotion con componentes propios) seguía pareciendo «hecho con IA»: plantillas de marco, movimientos de cámara sobre capturas fijas y la misma entrada para todos los textos.

## Qué se investigó

- **Estilo Apple y similares** (anuncios de producto de Apple, Linear, Stripe): una idea por plano, fondo negro o blanco con el color solo en el producto, transiciones casi invisibles en las que el sujeto pasa de un plano al siguiente, acción dentro del plano (la interfaz cambia de verdad), voz a unas 140-150 palabras por minuto, música por debajo de la voz y efectos de sonido solo en los golpes.
- **Cinetic** (Leonxlnx/cinetic, MIT): método de dirección (beats, un solo mundo, uniones que llevan al sujeto, el texto como acontecimiento) más un kit de Remotion y una biblioteca de movimientos terminados. Trae comprobaciones automáticas (`frames.mjs check`) y música y efectos con licencia (`sfx.mjs`).
- **video-shotcraft** (Apache-2.0): 124 fichas de plano; solo como referencia.
- **HyperFrames** (HeyGen, Apache-2.0): fácil de montar, pero las pruebas publicadas lo describen como más caro en tokens y con peor diseño final que Remotion.

## Decisión

- Motor: **Remotion 4 + kit Cinetic** en `pelicula/`. Gratis, local y con pocos tokens: el agente monta piezas ya hechas del kit en lugar de escribir animaciones desde cero.
- Las tomas de la web se **graban en movimiento** con `scripts/grabar-web.mjs` (reloj de Playwright, fotograma a fotograma), no se animan capturas.
- Voz: `scripts/voz.mjs` genera cada frase por separado con su tono (gancho, cuerpo, cierre) y contexto de la frase anterior y siguiente, para que las preguntas suban y las afirmaciones bajen. El plan Starter solo admite MP3 a 128 kbps.
- `video/` queda como primer prototipo y no se usa más.
- HyperFrames y brag no se instalan.

## Prototipo 2

`pelicula/src/films/main/Film.tsx` (Veterinaria Cierzo, 22 s): gancho tipográfico al ritmo de la voz, la web sube en 3D, empuje de cámara al botón de urgencias, móvil reservando una cita de verdad y la sala de gatos; cierre azul de Luminia. Revisión automática: sin fotogramas vacíos, sonido a -16,5 LUFS. Aviso pendiente: el final dura 3 s porque lo marca la voz.

## Prototipo 3 (tras «no es fluido y sigue pareciendo IA»)

Diagnóstico del prototipo 2: 10 saltos bruscos (subtítulos que se encendían palabra a palabra, corte entre dos grabaciones del hero, giros que no casaban entre planos). Además, el fondo negro con acento naranja, los desenfoques y los subtítulos de colores son rasgos típicos de vídeo hecho con IA.

Cambios, que pasan a ser norma del sistema de movimiento:

- Fondo claro `#F5F5F7`, letra `#1D1D1F` (Host Grotesk 600) y gris `#6E6E73`. La web es lo único con color.
- Una sola pantalla que nunca desaparece: sube, empuja hacia el elemento importante (el botón viaja al centro), cambia de forma a móvil y vuelve. Al cambiar de contenido se apaga un instante; nunca se mezclan dos imágenes.
- La frase grande de arriba es la locución; no hay subtítulos aparte. Cada frase sale antes de que entre la siguiente.
- Una grabación continua por plano (sin empalmar dos tomas de la misma sección).
- Ni desenfoques ni brillos. El cierre se acerca despacio hasta el último fotograma.

Resultado: de 10 saltos a 1 (la entrada de la pantalla), sin paradas en seco ni tirones.

## Cambio de motor (tras el prototipo 4)

Luminia señaló como referencia los anuncios que ya tenía hechos en `~/Claude/luminia-apple` (chats «Luminiadesign showcase video» y «Vídeo profesional agencia web»). Ese motor pasa a ser el de los vídeos y se copia en `anuncio/` (sin `node_modules`, audios ni fotos):

- Gancho de historia (p. ej., «Son las tres de la madrugada…»), móvil y navegador realistas, textos que aparecen con desenfoque y palabras clave en degradado lila de la marca, fichas de interfaz que salen de la pantalla, cierre de marca con botón y etiquetas.
- Cada frase de la voz se genera por separado (`anuncio/scripts/voz-lineas.mjs`, ElevenLabs v3) y se coloca sobre el compás de una música compuesta para el vídeo (`scripts/score-*.mjs` con `dsp.mjs`, sin licencias de terceros). Comprobado: la pregunta sube al final (97 → 145 Hz) y las afirmaciones bajan.
- Render a 4K y 60 fps; la web se graba a 60 fps y alta resolución con `scripts/grabar-web.mjs`.
- `pelicula/` (Cinetic) y `video/` quedan como pruebas descartadas.

Primer vídeo con este motor: `anuncio/src/cierzo/Cierzo.tsx`.
