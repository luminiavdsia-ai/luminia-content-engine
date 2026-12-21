# Volta · notas para el vídeo

Concepto de diseño de Luminia. Volta (visitas guiadas al alba por Barcelona) es un negocio ficticio; teléfono 930 000 000 y correo hola@volta-alba.es inventados.

## Estilo y técnicas

- Estilo: **Galería cinética** (distinto de las dos webs anteriores).
- Momento «guau» y efecto protagonista (`tunel-galeria-3d`): túnel de cartelas en Three.js, fijado en 460 vh. La cámara avanza recta por un callejón con fotos colgadas a los lados; la niebla pasa de la hora azul (#121A26) a la luz de farola y a la arenisca de la mañana; el reloj cuenta de 07:15 a 09:00 y la cartela cambia en cada parada. Termina con el desayuno a pantalla completa.
- Técnica de scroll 2: rutas en **galería horizontal fijada**, con parallax interior de cada foto (`containerAnimation`).
- Técnica de scroll 3: **tarjetas apiladas** «La mañana, hora a hora»: la anterior se hunde e inclina.
- Extras: palabras del titular que se enfocan al cargar (SplitText), botón magnético en escritorio.
- Lenis solo si `navigator.webdriver` es falso y sin movimiento reducido. Con `prefers-reduced-motion`, rejilla estática de cuatro paradas en lugar del túnel.

## Estados que el vídeo puede enseñar

| Estado | Cómo llegar |
| --- | --- |
| Hero de noche con titular | Carga en `#tunel`, scroll 0 |
| Túnel a medio camino (07:26, 07:45, 08:08…) | Scroll dentro de `#tunel` (el reloj depende del progreso) |
| Desayuno a pantalla completa, 09:00 | Final de `#tunel` (justo antes de `#incluye`) |
| Ruta preseleccionada | Clic en «Reservar esta ruta» (`[data-ruta="born"]`…) o `?ruta=born` |
| Día completo (tachado, desactivado) | Siempre hay uno en `#dias` |
| Límite de plazas | Elige «Queda 1 plaza» o pulsa `#mas` hasta el máximo: se desactiva `+` y aparece el aviso |
| Total en vivo | `#mas` / `#menos` cambian «2 × 38 €», el total y el texto del botón |
| Enviando | Clic en `#enviar`: «Guardando tus plazas…» durante 0,9 s |
| Confirmación | Tras el clic, o directamente con `?estado=enviada` |
| Barra de reserva en móvil | Aparece al salir del túnel y se oculta en `#reservar` |
| Llamar | `a[href^="tel:"]` en la reserva |
| Hover | Botón farola pasa a tinta; opciones de ruta y día marcan borde; menú con subrayado que se dibuja |

## Tres decisiones que corrigen errores típicos de las webs de visitas guiadas

1. **El total, antes de pagar.** Muchas webs del sector enseñan «desde 15 €» y suman suplementos, entradas y gastos al final. Aquí el total (personas × precio, IVA y desayuno incluidos) está siempre a la vista y el botón lo repite: «Reservar 2 plazas · 76 €».
2. **Plazas libres en cada día.** En lugar de un calendario mudo y grupos de treinta, cada día dice «Quedan 2» o «Completo», y el contador no deja pasar del máximo.
3. **Punto de encuentro y hora en la propia reserva.** Nada de descubrirlo en un correo después de pagar: la ficha de cada ruta y el formulario muestran la plaza exacta y la hora de salida, sin salir a otra plataforma.

## Grabación

Grabada de arriba abajo con `scripts/grabar-web.mjs` (escritorio, escala 1, 30 fps, 36 s) y revisada en hoja de fotogramas: el túnel, las rutas y las tarjetas se mueven con el scroll sin saltos. Para el vídeo final, el túnel aguanta escala 1,5.

## Cambios de la ronda 2

- Hero: el titular se ve entero desde el primer fotograma; con `navigator.webdriver` no se anima y, si no, solo se enfoca (sin pasar por opacidad 0).
- Túnel: cámara más cerca, primera foto casi de frente (~48 % del ancho), cuadros de relleno en la pared de enfrente, suelo con charcos de luz de farola y niebla más larga. El reloj aparece entero de una vez, sin opacidades intermedias.
- Cartela: ficha opaca arenisca #DCD6C8 con texto tinta a 17 px (16 en móvil), mismo alto y radio que la caja del reloj.
- Reserva: la columna izquierda lleva la ficha de la ruta elegida (foto, encuentro, hora y recorrido), que cambia con el selector de ruta. Ya no es sticky.
- Rutas en móvil: el titular va encima de la pista y la primera tarjeta entra completa a 390 px.
- Fotos: gradación común (saturación baja, sombras cálidas y grano) aplicada con sharp a `img/web/`; los originales quedan en `img/web-orig/`.

## Ronda 2 (cambios de la crítica 1)
- Móvil: el titular, la entradilla y «Reservar plaza · desde 36 €» se quedan enteros y quietos durante el primer 15 % del túnel; el reloj 07:15 aparece después del 22 %.
- Escritorio: la foto de la catedral es más baja y está más arriba, así que la entradilla queda sobre el fondo matinada liso.
- Tarjetas apiladas: el contenido de la tarjeta que se hunde se apaga entre el 8 % y el 38 % del solape y solo queda su fondo opaco.
- Precio de entrada único: «desde 36 €» en la cabecera (solo escritorio), el CTA del hero, el bento y la barra móvil. Las rutas y el formulario mantienen su precio.
- La tarjeta 09:00 lleva ahora una taza en la barra del forn (img/web/5037800.jpg, recortada). Los cruasanes solo salen al final del túnel.
- Móvil: el bento, la mañana y las fichas de ruta dejan 104 px por debajo para la barra fija.
