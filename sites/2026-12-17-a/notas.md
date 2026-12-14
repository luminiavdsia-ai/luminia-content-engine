# Clarea · notas para el vídeo

Concepto de diseño de Luminia; Clarea es una óptica ficticia de Russafa (Valencia). La etiqueta aparece arriba del todo y en el pie.

## Efecto protagonista: la lente (hero, `#prueba`)

- Gafas de cristal en 3D (three.js) delante del titular «Nítido, el mismo día.». Las lentes aumentan y desvían el texto que tienen detrás; la montura es acetato cristal con `MeshPhysicalMaterial` y transmisión.
- La escena se fija con GSAP durante 3,2 pantallas (2,4 en móvil) y todo va con scrub. Recorrido, en fracción del scroll fijado:
  - 0 – 0,05: reposo. Titular nítido, gafas sobre «mismo» (en móvil, las gafas esperan debajo del titular para que se lea entero y suben a «mismo» al empezar la prueba).
  - 0,05 – 0,2: «¿Mejor con la uno…»: las gafas giran y la lente se desenfoca. La lectura de graduación (abajo a la derecha) pasa de −0,50 a −1,00.
  - 0,2 – 0,34: «…o con la dos?»: la lente vuelve a enfocar y el resto de la página se desenfoca (dentro de la lente, nítido; fuera, borroso). Graduación −1,25.
  - 0,36 – 0,45: «Con la dos.»
  - 0,42 – 0,62: cambio de enfoque: el primer titular se desenfoca y aparece «Graduado en 30 minutos.», centrado; la lente izquierda se coloca sobre el «30».
  - 0,75 – 0,88: «te las pones»: las gafas se acercan hasta que la lente derecha, entera y con el aro a la vista, enmarca el titular completo. Es una lente negativa (como la graduación −1,25 de la lectura), así que reduce un poco la imagen; el borde del cristal desenfoca y separa canales, y fuera de la lente todo queda desenfocado. Toma fija recomendada: 0,85–0,93 del recorrido.
  - 0,93 – 1: las gafas pasan por detrás de la cámara y queda el segundo titular, nítido. Al terminar la fijación la cabecera se vuelve sólida antes de que el titular suba.
- Mejor escena de 3 a 5 s: del reposo a «…o con la dos?» (el contraste lente nítida / mundo borroso es el momento que para el dedo) o el acercamiento final.
- En escritorio, con el ratón las gafas se inclinan un poco hacia el cursor (no en grabación).
- La deriva en reposo se calcula con el reloj: `?t=segundos` o `window.__t`. `#escenario[data-listo="true"]` indica que WebGL está listo. Estado accesible desde `window.__lente.estado`.
- Sin WebGL: se ve el titular en HTML y el cambio de titular se hace con un fundido desenfocado. Con movimiento reducido: gafas quietas y nítidas, sin fijación.

## Cabecera y menú

- Escritorio: enlaces a Graduación, Monturas, Taller y Horario y botón «Pedir revisión».
- Móvil: botón «Pedir revisión» y botón de menú de 44 px que despliega los cuatro enlaces (se cierra al elegir uno o con Escape).

## Carta optométrica (`#carta`)

- Seis líneas de tamaño decreciente con su agudeza (0,1 a 1,0). Cada línea se enfoca letra a letra, en orden aleatorio, desde `blur(14px)` mientras sube de 94 % a 50 % de la pantalla. La nota y la agudeza pasan de #8C8981 (5,5:1) a #A8A59E entre el 94 % y el 70 % de la pantalla: siempre legibles.
- Para el vídeo: scroll lento de 3 s desde `#carta` muestra dos o tres líneas enfocándose.

## Monturas (`#monturas`)

- Escritorio: pista horizontal fijada con cinco fichas (Túria, Malva-rosa, Cabanyal, Albufera, Benimaclet) dibujadas en SVG con cotas de calibre y puente; cada dibujo se desplaza un poco dentro de su ficha. Fichas alternas a distinta altura.
- Móvil: carrusel horizontal con imán (scroll-snap).

## Taller (`#taller`)

- La foto del foróptero se abre con `clip-path` al entrar (ya no es pegajosa, así que en las capturas por sección se ve entera) junto al horario del día (10:00, 10:30, 11:00, 18:00).

## Reserva de la revisión (`#revision`) · momento móvil

- Seis días abiertos a partir de hoy (sin domingos), franjas de 30 min; las ocupadas salen tachadas y desactivadas.
- Estados: sin hora (botón desactivado «Elige una hora»), hora elegida (franja bermellón y botón «Reservar el jueves 17 a las 11:30»), error (mensaje que dice qué falta: hora, nombre, teléfono de nueve cifras o casilla), enviando («Reservando…», 0,9 s) y confirmado («Reservado», marca verde y día y hora).
- Consultas: `?dia=0..5` elige el día (por defecto, el segundo), `?hora=11:30` deja la franja marcada, `?estado=enviada` abre la confirmación.
- Toma móvil recomendada: `?dia=2&hora=11:30`, scroll a `#reserva`, escribir nombre y teléfono, marcar la casilla y pulsar `#reservar`; la confirmación aparece a 0,9 s.
- Hover: días y franjas con filete más claro; botones con cambio de color. Foco visible en todo.

## Grabación de comprobación

- `scripts/grabar-web.mjs` a 1440 × 900, 30 fps, 24 s, scroll lineal de 0 a 9.991 px (alto 10.891 px): la lente, el cambio de enfoque, la carta enfocándose y la pista horizontal se ven fluidos.
