# Aterune · notas para el vídeo

Concepto de empresa ficticia. Bodas y eventos en Bilbao, siempre con dos planes (al sol y a cubierto) por el mismo precio.
Estilo: orgánico táctil. Efecto protagonista: `tela`.

## Momentos por posición de scroll (escritorio, 900 px de alto)
| Momento | Scroll | Qué se ve |
| --- | --- | --- |
| Lona extendida | 0 a 500 | «Que llueva» estampado en lona encerada con gotas |
| **Guau** | 550 a 2000 | La lona se recoge como un estor, con el lema plegándose, y aparece la mesa |
| La foto se vuelve canto | 2150 a 2900 | De pantalla completa a canto rodado; entra el horario |
| Cambio de plan | 3450 a 4200 | Una gota crece, la mesa pasa al sol y cambia el horario |
| Recorrido | `#jueves` a `#precios` | Desplazamiento horizontal con el hilo de agua |
| Cierre | `#cierre` + 0 a 1440 | La lona vuelve a caer con el nombre |

## Interacciones
- Conmutador: `[data-plan=lluvia]`, `[data-plan=sol]` (mueve el scroll a su punto).
- Tarifas: `.tarifa:nth-of-type(1|2|3) button`; cambia también la foto.
- Fechas: `#meses button:nth-child(n)`, `[data-dia="19"]` (junio) y `#mas` / `#menos`.
- Reserva: rellenar `#nombre` y `#telefono` (600 000 000) y pulsar `#guardar`. Sale la confirmación. Vacío, enseña el error.
- Móvil: barra fija `#barra` con «Llamar» y «Ver sábados libres». Se esconde en la reserva para no tapar el formulario.
- El cursor hunde la lona (solo con ratón): mover el ratón sobre el hero.

## Tres decisiones que corrigen errores del sector
1. El precio está a la vista: en el hero y con detalle, sin «pide presupuesto».
2. La fecha se consulta tocando un sábado, sin escribir un correo ni esperar respuesta.
3. La pregunta que todos hacen en Bilbao (qué pasa si llueve) es el titular, no una nota al final.

## Grabación
Sin Lenis si `navigator.webdriver`. En grabación la lona usa una versión ligera (sin antialias ni anisotropía); a escala 1,5 el borde queda limpio.
Cuenta con cerca de 1 s por fotograma a escala 1 en un servidor sin gráfica; a 1,5 tarda más.
La lona no usa el reloj de la página al grabar: avanza 1/30 s por cada `scrollTo` con `behavior: 'instant'`, que `scripts/grabar-web.mjs` llama una vez por fotograma. Si se graba con otro script, la lona queda quieta.

## Ronda 1 del crítico
- Lona: pliegues aclarados detrás de los textos del hero y del cierre.
- Cabecera de escritorio: vuelve al subir, con fondo pétalo.
- Barra móvil: «Llamar» en burdeos con borde pétalo.
- Fotos nuevas en lunes, jueves, boda completa y cierre.
- Calendario: borde burdeos en los sábados libres y en la leyenda.
