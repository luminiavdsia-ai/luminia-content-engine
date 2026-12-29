# Abolla · notas para el vídeo

Concepto de inmobiliaria ficticia en Logroño. Estilo: orgánico táctil. Efecto protagonista: `casa-de-arcilla-que-se-abre`.

## Momentos (escritorio, 1440 × 900; el hero mide 690 vh, unos 5.310 px de recorrido)
| Momento | Scroll | Qué se ve |
| --- | --- | --- |
| Hero | 0 | «Primero, lo malo» y la casa con sus abolladuras |
| Defectos | 950, 1.450, 1.960, 2.340 | Gotera, humedad, ventana y grieta señaladas; la suma sube a 2.190 € |
| **Guau** | 2.500 a 3.500 | Se levanta el tejado, se abre la fachada y crecen los muebles |
| Entrada | 3.600 a 4.500 | La vista entra recta en el salón y la pared se convierte en la sección siguiente |
| Casas | `#casa`, `#bloque`, `#atico`, `#bajo` | Cada casa cae, se aplasta y tapa a la anterior |
| **Precio** | `#precio` + 0 a 2.000 | Caen cuatro bolas con volumen proporcional al importe; el total llega a 202.860 € |
| Revisión | `#revision` | La canica rueda por el suelo torcido en horizontal |
| Reserva | `#reserva` | Formulario entero en una pantalla |
| Pie | final | Logotipo de arcilla |

## Interacciones
- Pasar el ratón por el hero o por el logotipo del pie: la arcilla se hunde y se recupera.
- Clic en `.maqueta`: la casa se aplasta y rebota.
- `[data-casa="atico"]` lleva a la reserva con esa casa elegida.
- Reserva: `#op-casa [value="bloque"]`, `#op-dia [value="0..5"]`, `#op-hora [value="17:00"]`, `#nombre`, `#telefono` (600 000 000), `#enviar`. Vacío enseña el aviso; completo enseña la llave y el resumen (`#cambiar` vuelve atrás).
- Móvil: `#barra-movil .llamar` y `#barra-movil .res`, visibles desde las casas hasta la reserva.

## Tres decisiones que corrigen errores del sector
1. Los defectos van antes que las virtudes y con su precio, en lugar de «para entrar a vivir».
2. El total con impuestos, notaría y arreglos está en la ficha, no en una llamada.
3. Cuatro casas y una visita que se reserva con día y hora, en lugar de cientos de anuncios y un «solicitar información».

## Grabación
- Sin Lenis si `navigator.webdriver`.
- El hero es una secuencia de imágenes pintada con un sombreador ligero: admite escala 1,5.
- `capturar.mjs` oculta los elementos pegajosos: para hero, casas, precio y revisión, usar la grabación.
- Tomas de ejemplo: `taller/toma-escritorio.json` y `taller/toma-movil.json`. En móvil la secuencia tiene 72 fotogramas y la casa también se abre. Para rehacer los renders: `taller/casa.py`, `taller/objetos.py` y `taller/exportar.sh`.
- Los impuestos usan el 7 % (tipo general para vivienda usada en La Rioja); conviene confirmarlo si el vídeo lo menciona.
- El nombre no se ha buscado en registros de marcas. abolla.es no resolvía y abolla.com respondía con una página genérica el 28-12-2026.
