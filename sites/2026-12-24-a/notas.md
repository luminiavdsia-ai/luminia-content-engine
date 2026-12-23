# Raxenta · notas para el vídeo

Concepto de empresa ficticia. Tienda de muebles en Vigo con «prueba de luz»: miden la luz de tu salón siete días y la repiten en la tienda.
Estilo: cristal y luz. Efecto protagonista: `cristal-acanalado`.

## Momentos por posición de scroll (escritorio, 1440 × 900)
| Momento | Scroll | Qué se ve |
| --- | --- | --- |
| Hero | 0 a 350 | La butaca naranja en franjas detrás del cristal acanalado |
| **Guau 1** | 350 a 1200 | El cristal se corre a la derecha y aparece la butaca |
| **Guau 2** | 1200 a 3900 | El sol cruza la pared, el reloj pasa de la mañana a la noche y se enciende la lámpara |
| La prueba | `#prueba` + 400 a 2500 | Tarjetas apiladas; la curva de la semana se dibuja; la butaca pasa de gris a sol de tarde |
| Muebles | `#muebles` + 0 a 3000 | Galería horizontal con cada mueble a una hora |
| Ría | `.ria` + 0 a 900 | La foto del puerto se abre a pantalla completa |
| Cierre | `#cierre` hasta el final | El cristal se corre y descubre el nombre, de noche |

## Interacciones
- Luz de los muebles: `[data-luz=manana|nublado|tarde|noche]`. Cambia los cuatro con un barrido por canales de 1,1 s.
- Telas: `[data-tela=mandarina|bruma|pizarra|toxo|avena]`.
- Reserva: `#opsLuz input` cambia la luz de la foto; `#opsDia input`; `#nombre`, `#telefono` (600 000 000) y `#enviar`. Vacío enseña el error; completo, la confirmación.
- Móvil: barra fija `#barra` con «Llamar» y «Reservar prueba de luz». Se esconde en la reserva.
- El cursor mueve un reflejo por el cristal del hero.

## Tres decisiones que corrigen errores del sector
1. Los muebles no salen sobre fondo blanco de catálogo: cada uno se ve con cuatro luces reales de una casa.
2. El precio incluye transporte y montaje, y va junto al mueble y sus medidas. Sin «consultar».
3. La web pide una acción concreta (reservar la prueba, con día) en lugar de un formulario de contacto genérico.

## Grabación
Sin Lenis si `navigator.webdriver`. El hero es una secuencia de renders (40 en horizontal, 24 en vertical) con un solo shader ligero: se graba bien a escala 1 y a 1,5. El fotograma depende solo del scroll.

La barra fija del móvil lleva `opacity: .996` a propósito: con 1, Chrome recorta el lienzo WebGL por arriba y sale una franja negra. No cambiarlo.
En móvil, al enviar la reserva la página no salta: la confirmación aparece donde estaba el formulario.

## Imágenes
Muebles y salas son renders propios (código en `render/`). La única foto es la de la ría.
