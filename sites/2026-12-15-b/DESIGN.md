# Veterinaria Cierzo: sistema de diseño

> Concepto de diseño de Luminia. Veterinaria Cierzo es un negocio ficticio.

## Idea

Una clínica de barrio en Delicias (Zaragoza) que nunca cierra. La web se piensa para quien la abre de madrugada, con el móvil en una mano y el perro o el gato en la otra: oscura para no deslumbrar, letra muy legible y el teléfono de urgencias siempre a un pulgar. El cierzo, el viento del noroeste que todo zaragozano conoce, es el hilo: en el hero, un gato se forma con partículas que trae el viento, y una racha lo despeina de vez en cuando.

Modo: Persuade. Escena de uso: noche, interior, pantalla de móvil con poco brillo.

## Logotipo

Tipográfico. «Cierzo» en Archivo expandida (anchura 118, peso 600), precedido de tres trazos horizontales de distinta longitud, desplazados como líneas de viento. Debajo o al lado, «veterinaria» en Atkinson Hyperlegible Next 14 px. Un solo color (hueso sobre noche, noche sobre hueso). Nunca con degradado ni con brillo.

## Paleta

| Rol | Nombre | Hex | Uso |
| --- | --- | --- | --- |
| Fondo | Noche | `#0F1412` | Fondo principal, carbón con un punto verde |
| Superficie | Pizarra | `#161D1A` | Bloques elevados, formulario de cita |
| Superficie activa | Musgo | `#1E2823` | Hover de filas y chips |
| Texto | Hueso | `#ECE7DC` | Texto principal en oscuro y fondo de la sección clara |
| Texto secundario | Niebla | `#A3ABA4` | Textos de apoyo en oscuro (7,7:1 sobre Noche) |
| Texto secundario claro | Tinta suave | `#4A524C` | Textos de apoyo sobre Hueso (6,5:1) |
| Acento | Azafrán | `#E9A83A` | Solo urgencias y la acción principal; el ojo del gato del hero |
| Líneas | Hueso 12 % | `rgba(236,231,220,.12)` | Separadores finos |

Azafrán aparece como mucho dos veces por pantalla. Texto sobre Azafrán: Noche (9,5:1).

## Tipografía

- **Títulos:** Archivo variable (Google Fonts, OFL), `font-stretch: 118%`, peso 500, interletraje -0,02 em. Horizontal y firme, como el viento que la inspira.
- **Texto:** Atkinson Hyperlegible Next (Google Fonts, OFL), 17 a 18 px, interlineado 1,6. Elegida por legibilidad para gente con prisa y nervios.
- **Escala:** H1 `clamp(2.6rem, 5.2vw, 5rem)` / H2 `clamp(2rem, 3.4vw, 3.1rem)` / H3 1,6 rem / texto 1,0625 rem / pequeño 0,9375 rem.
- Cifras tabulares en horarios, teléfonos y precios. Sin cursivas. Sin mayúsculas espaciadas.

## Espaciado y rejilla

Escala de 4 px. Contenedor de 1320 px con márgenes de 24 px (móvil) y 40 px (escritorio). Secciones con 112 px arriba y abajo en escritorio y 80 px en móvil. Rejilla de 12 columnas usada de forma asimétrica: 5/7, 7/5, 4/8. Nada de tres tarjetas iguales.

## Componentes

- **Botón de urgencias:** Azafrán, texto Noche, icono de teléfono (Lucide), radio 999 px solo en este botón para que se reconozca al instante. Hover: Azafrán oscuro `#D4952A`. Pulsado: escala 0,98.
- **Botón secundario:** texto Hueso con subrayado a 6 px y flecha que avanza 4 px en hover.
- **Fila de servicio:** nombre en Archivo 1,75 rem, descripción en Niebla y dato a la derecha. Línea fina entre filas. Hover: fondo Musgo y flecha.
- **Chips de cita:** radios reales con aspecto de chip, radio 10 px, borde Hueso 16 %. Seleccionado: fondo Hueso y texto Noche. Deshabilitado: tachado y 40 % de opacidad.
- **Barra de llamada móvil:** fija abajo, dos botones (urgencias y cita), fondo Noche al 92 % con línea superior.
- **Guion de viento:** trazo corto de 14 × 2 px usado como viñeta en listas, eco del logotipo.

## Imagen

Fotos de Pixabay de animales tranquilos, con luz baja y fondos oscuros. Nunca personas reconocibles ni marcas. Una imagen grande por pantalla como máximo.

## Movimiento

- **Protagonista:** retrato de partículas «Cierzo» (three.js). Unos 25.000 puntos entran desde el noroeste como estelas y se posan formando un gato; el frente avanza de izquierda a derecha. Cada 8 s una racha cruza el gato y lo despeina. Al hacer scroll, el viento se lo lleva. El ratón aparta los puntos. Todo depende del tiempo (`?t=segundos` o `window.__t`) para capturarlo.
- **Resto:** una única entrada del texto del hero (subida de 16 px y fundido, 0,9 s, `expo.out`, escalonado de 0,08 s). En el resto de secciones, aparición discreta del título al entrar. Nada que lata.
- **Movimiento reducido:** el gato se dibuja ya formado y quieto, sin rachas ni estelas.

## Tono

Cercano y tranquilo, de tú. Frases cortas que dicen qué pasa y qué hacer. Detalles concretos de Zaragoza (Delicias, el cierzo, el registro de Aragón). Nada de cifras sin respaldo ni opiniones de clientes.
