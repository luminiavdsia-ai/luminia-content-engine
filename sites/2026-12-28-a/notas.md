# Pisalba · notas para el vídeo

Concepto de empresa ficticia. Estilo: lujo silencioso. Efecto protagonista: `arena-rastrillada`.

## Momentos por posición de scroll (escritorio, 1440 × 900)
| Momento | Scroll | Qué se ve |
| --- | --- | --- |
| Hero | 0 | Titular rodeado de surcos, como la piedra de un jardín seco |
| Pasos | 110 a 2340 | Unos pies que no se ven cruzan la arena |
| **Guau** | 2400 a 3240 | La vista entra recta en la última pisada |
| **Detalle** | 3240 a 4070 | Curvas de apoyo sobre la huella y tres lecturas: talón, arco y dedo gordo |
| Rastrillo | 4400 a 5360 | Un rastrillo de madera borra la huella y la arena queda lisa |
| La sala | `#sala` | La foto se abre desde una rendija hasta ocupar la pantalla |
| La sesión | `#sesion` | Cuatro momentos; cada imagen tapa a la anterior como una cortina |
| Reserva | `#reserva` | Formulario entero en una pantalla |
| Pie | final | Las huellas se marchan una a una |

Para el primer plano: scroll 3900, recorte sobre la huella.

## Interacciones
- Sitio: `#sitios .sitio:nth-child(3) input`. Al tocarlo se marcan el pie izquierdo y luego el derecho.
- Día y hora: `#dias label:nth-child(n) input`, `#horas label:nth-child(n) input`. Los sitios ocupados cambian.
- Envío: `#nombre`, `#telefono` (600 000 000), `#enviar`. Vacío enseña los avisos; completo confirma con «Sitio guardado».
- Móvil: `#barra-movil .llamar` y `#barra-movil .res`, visibles desde «La sesión».

## Tres decisiones que corrigen errores del sector
1. Se elige sitio y se ven las plazas libres, en lugar de «pide información».
2. Precios a la vista, sin matrícula escondida.
3. Se enseña qué pasa minuto a minuto, no cuerpos perfectos.

## Grabación
- Sin Lenis si `navigator.webdriver`. La arena solo se redibuja cuando cambia el scroll.
- El lienzo limita la densidad a 1,5: grabar a escala 1 o 1,5.
- `capturar.mjs` oculta los elementos pegajosos: para valorar hero, sala y sesión, usar los fotogramas de la grabación.
- No se ha comprobado el nombre en buscadores ni en registros de marcas.

## Rehacer las imágenes
En `taller/`: `hornear.mjs` (arena) y `sala.c` con `revelar.c` (sala y pesas).
