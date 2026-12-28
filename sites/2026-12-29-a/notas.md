# Quedria · notas para el vídeo

Concepto de hotel ficticio. Estilo: retrofuturo técnico. Efecto protagonista: `relieve-de-barrido`.

## Momentos por posición de scroll (escritorio, 1440 × 900)
| Momento | Scroll | Qué se ve |
| --- | --- | --- |
| Hero | 0 | Los tejados de Madrid vibran en naranja; el medidor marca 71 dB |
| **Guau** | 300 a 2000 | Un círculo de silencio aplana la ciudad y las mismas líneas levantan una cama; el medidor baja a 19 |
| Entrada | 2700 a 3300 | La vista entra recta en el edredón y todo queda en celadón |
| El muro | `#muro` a `#habitaciones` | La onda cruza calle, ladrillo, aire, muelles y lana |
| **Detalle** | `#habitaciones` + 140 | El 19 gigante, el dial y la cama en relieve |
| Ventana | `#ventana` | Una línea se abre hasta ser foto |
| Disco | `#noche` | El surco de la noche se graba con el scroll |
| Reserva | `#reserva` | Formulario entero en una pantalla |
| Pie | final | Madrid vuelve a sonar |

Primer plano alternativo: `#noche` + 2300, etiqueta del disco.

## Interacciones
- Dial: `#dial [value="17"]` (bañera), `[value="20"]` (dos camas), `[value="19"]` (cama grande). El relieve cambia en 1,7 s y la reserva hereda la habitación.
- Reserva: `#nueve [value="n"]`, `#dias [value="n"]`, `#noches [value="n"]`, `#nombre`, `#telefono` (600 000 000), `#enviar`. Vacío enseña dos avisos; completo confirma con «Reserva guardada» y el resumen.
- Móvil: `#barra-movil .llamar` y `#barra-movil .res`, visibles entre el muro y el disco.

## Tres decisiones que venden
1. El dato que importa al dormir es el nombre de la habitación.
2. Precio por habitación a la vista antes de pedir datos.
3. La garantía está junto al botón, con su condición (ventana cerrada).

## Grabación
- Sin Lenis si `navigator.webdriver`; en ese modo se dibuja una vez por fotograma de vídeo.
- Probado a escala 1 (recorrido completo) y a 1,5 (2 segundos del hero).
- El hero es lo más lento de grabar: puede tardar cerca de un segundo por fotograma sin tarjeta gráfica.
- Tomas de ejemplo en `taller/toma-escritorio.json` y `taller/toma-movil.json`.
- `capturar.mjs` oculta los elementos pegajosos: para hero, muro, ventana y disco, usar la grabación.
- El nombre no se ha buscado en registros de marcas; quedria.es y quedria.com no resolvían en DNS el 28-12-2026.
