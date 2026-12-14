# Azulete · residencia de mayores en Córdoba (marca ficticia)

> Concepto de diseño de Luminia. Azulete no existe.

## Idea

Una residencia pequeña (28 plazas) en el barrio de Santa Marina construida alrededor de un patio cordobés. Su servicio diferencial es el **taller de patio**: cada mañana, a las diez, los residentes que quieren riegan, trasplantan y encalan las macetas con la terapeuta ocupacional. Es terapia ocupacional de verdad (movilidad fina, rutina, conversación), no decoración. Cada residente tiene su maceta con su nombre pintado en azulete. Todas las habitaciones dan al patio, y las familias entran sin cita de 9:00 a 21:00.

La web hace evidente ese diferencial: la palabra «patio» es el hero, la foto del patio se ve a través de sus letras y el visitante entra en él al hacer scroll.

## Estilo

**Editorial cinético** (catálogo `references/estilos-web-avanzados.md`): rejilla editorial, una grotesca enorme, casi monocromo (cal y tinta) con un único acento, el azul azulete de las macetas cordobesas. El texto es la imagen.

## Logotipo

Palabra «azulete» en minúscula, Bricolage Grotesque 600, anchura 85, interletraje −0,02 em. La «e» final lleva el acento azulete. Sin símbolo.

## Paleta

| Rol | Color | Uso |
| --- | --- | --- |
| Cal con azulete | `#EDF0F1` | Fondo general: la cal cordobesa lleva una pizca de azulete, por eso es fría y no crema |
| Cal sombra | `#DCE1E4` | Superficies, bandas, campos de formulario |
| Tinta | `#16181C` | Texto y botón principal (contraste 16,5:1 sobre cal) |
| Tinta suave | `#4A4D55` | Texto secundario (7,9:1 sobre cal) |
| Azulete | `#1F45B5` | Acento único: enlaces, ficha elegida, foco (7,1:1 sobre cal) |
| Azulete de noche | `#5A7EE4` | El mismo azulete aclarado (mismo tono, 224°) solo sobre tinta: la «e» del logotipo gigante del pie (4,7:1 sobre `#16181C`, pasa AA) |
| Línea | `rgba(22,24,28,.14)` | Filetes de la rejilla |

Una sola cosa azul por pantalla como norma.

## Tipografías (OFL, Google Fonts)

- **Bricolage Grotesque** variable (`opsz 12–96`, `wdth 75–100`, `wght 200–800`) para titulares. El hero usa 800 y anchura 75–100 animadas; el resto de titulares, 500 con anchura 85.
- **Onest** (400, 500, 600) para el texto. Cuerpo 18 px en escritorio, 17 px en móvil, interlineado 1,55, medida máxima 62 caracteres.
- Escala: 14 · 17 · 18 · 22 · 32 · 48 · 72 · 96 px. Números con `tabular-nums`.

## Tono

De tú a las familias, sereno, concreto. Horas, nombres de calles del barrio, lo que se hace cada día. Nada de «cuidamos con amor»: se dice qué pasa y a qué hora.

## Rejilla y espaciado

12 columnas, margen 40 px en escritorio y 20 px en móvil. Escala de 4 px: 8, 12, 16, 24, 32, 48, 64, 96, 160. Filetes de 1 px en tinta al 14 % separan bloques; no hay tarjetas con sombra.

## Componentes

- **Botón principal:** fondo tinta, texto cal, radio 999 px, 56 px de alto. Hover: fondo azulete. Pulsado: escala 0,98. Foco: anillo azulete de 3 px con separación 3 px.
- **Botón secundario:** borde tinta 1 px, mismo radio.
- **Fichas de día y hora:** radio 12 px, borde de línea; seleccionada en tinta con texto cal.
- **Lista de servicios:** filas con filete, título a la izquierda y detalle a la derecha; sin iconos.
- **Maceta con nombre:** foto real (Pixabay) de una maceta azulete en una pared encalada. El nombre se pinta encima como texto SVG sobre una curva que sigue la panza de la maceta, con giro de −3° y sesgo de −5°, y un filtro de pincel (bordes desplazados y trazo seco). El geranio es una capa recortada de la misma foto que se mece medio grado; sus hojas tapan el nombre, como en una pared de verdad.
- **Fichas de día y hora:** un indicador azulete se desliza hasta la ficha elegida (0,55 s, power3.inOut).
- **Lista de la plaza:** cada fila se dibuja con una línea que crece de izquierda a derecha ligada al scroll.
- **Barra móvil fija:** «Llamar» y «Visitar el patio», 56 px, visible tras salir del hero.

## Movimiento

- **Momento guau (hero):** la palabra «patio» está calada en la cal y deja ver la foto; las letras respiran en peso y anchura (onda con el reloj, capturable) y al hacer scroll la palabra crece desde la «i» hasta que la foto llena la pantalla (escena fija de 320 vh con scrub 0,3).
- **Técnica 2 · galería horizontal fijada:** «Un día en Azulete», de las 8:00 a las 21:30; el reloj grande cuenta las horas con el scroll.
- **Técnica 3 · enfoque de letras:** el manifiesto del taller de patio se enfoca palabra a palabra desde un desenfoque al entrar.
- Curvas `power2`/`power3.out`. Solo `transform`, `opacity`, `filter` y `font-variation-settings` en el hero.
- Lenis con el reloj de GSAP salvo si `navigator.webdriver` (grabación) o `prefers-reduced-motion`.
- Con movimiento reducido: la palabra queda estática, la foto aparece entera debajo y el día se lee en vertical.
