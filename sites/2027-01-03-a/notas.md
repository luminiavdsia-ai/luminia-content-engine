# Pujamar · notas para el vídeo

Concepto de marisquería en el Grau de Valencia. Estilo: retrofuturo técnico. Efecto protagonista: `ecosonda`.

## Momentos (escritorio, 1440 × 900)
`y = offsetTop + (alto − 900) × avance`.

| Momento | Dónde | Qué se ve |
| --- | --- | --- |
| Hero | `#subida` 0 % | Gamba roja a 600 metros, sobre el eco del fondo |
| Giro | `#subida` 4 a 27 % | La gamba crece y se gira hasta mirarte |
| **Guau** | `#subida` 27 a 60 % | Cigala y langostino llegan en bloques gruesos y el haz los afina |
| Superficie | `#subida` 84 a 100 % | La línea de agua baja y deja ver el nombre |
| **Subasta** | `#lonja` 0 a 47 % | El precio cae de 96,00 a 61,40 €/kg; al pulsar, todo pasa a rojo |
| Cuenta | `#lonja` 62 a 90 % | 18,42 € de gamba más 24 € de cocina |
| **Del eco al plato** | `#cocina` 10 a 72 % | El haz cambia la imagen tramada por la foto. Sirve para `antes-despues` |
| **Reserva** | `#reserva` | Pieza, gramos, personas y noche; el total se mueve al tocar |

**Detalle para primer plano:** el plomo con los metros, arriba a la derecha (`#plomo`), y el haz amarillo al afinar la cigala (`#subida` 31 a 40 %).

## Interacciones
- `.piezas label:nth-child(2)`, `[data-c=personas][data-d="1"]`, `[data-c=gramos][data-d="50"]`, `#dias label:nth-child(4)`.
- `#nombre`, `#telefono` (600 000 000) y `#enviar`. Vacío, enseña dos avisos; completo, confirma. `#cambiar` vuelve atrás.
- Móvil: `#barra .llamar` y `#barra .boton`. La barra se esconde en la reserva. Probado en los dos tamaños con `taller/reserva.mjs`.

## Tres decisiones que corrigen errores del sector
1. Precio del marisco y de la cocina por separado, en lugar de «S/M, según mercado».
2. Un total máximo antes de reservar, en lugar de la sorpresa al final.
3. Se dice lo que no hay (clóchina en enero, fines de semana), en lugar de una carta fija todo el año.

## Grabación
- Sin Lenis si `navigator.webdriver`. El lienzo pinta una celda por píxel, así que es ligero a cualquier escala.
- Tomas: `taller/toma-escritorio.json` (34 s, 30 fps, escala 1), `taller/toma-movil.json` (26 s, 15 fps) y `taller/toma-prueba-1,5.json` (2 s). Los vídeos quedan en `out/2027-01-03-a/`, fuera de git.
- La entrada de la gamba al cargar ya ha terminado cuando empieza la grabación.
- `capturar.mjs` oculta los elementos pegajosos: `#subida`, `#lonja` y `#cocina` se juzgan mejor en la grabación.

## Por confirmar
- **Huella (sin resolver):** tras la ronda 1, `imagen` es `3d` y `estructura` es `otra`. Ya no coincide en tres ejes con ningún concepto de Luminia, pero `variedad.mjs comprobar` falla: choca con Clarea (2026-12-17-a) en estructura, imagen y movimiento. Con `3d` y movimiento `alta`, las ocho estructuras de la lista chocan con alguna web o con Vértice. El registro conserva la huella anterior (`editorial`, `ilustracion`). Hace falta una decisión del crítico.
- **Nombre:** pujamar.es, .com y .cat no resolvían el 02-01-2027. No se ha buscado en registros de marcas. Se descartó «Escandall» porque restaurantescandall.com sí resuelve.
- Precios, lotes y horarios son un ejemplo ficticio. Los hábitos de cada especie, la temporada de la clóchina y el funcionamiento de la subasta son de conocimiento general: conviene contrastarlos antes de decirlos en voz.
- Lenis en navegación normal no se ha probado.

## Ronda 1 aplicada
- Móvil: los párrafos de `#subida` acaban a 21 px o más de la línea del plomo, y el texto que sale se recorta antes de cruzarse con la etiqueta de metros. Medido en 400 puntos del recorrido, a 390 y 360 px.
- Móvil, hero: texto a 16 px y gamba algo más pequeña y baja; la antena queda al menos 35 px por debajo del texto en todo el vaivén.
- Escritorio: cigala más pequeña y más baja, sin tocar el menú en reposo; langostino más pequeño y a la derecha. En reposo quedan al menos 47 px entre texto y pieza (1440 × 900).
- Detector sin avisos: el margen está en los `.fijo` de `#lonja` y `#cocina`, que se ven igual que antes.
- Las tomas de vídeo no se han vuelto a grabar.
