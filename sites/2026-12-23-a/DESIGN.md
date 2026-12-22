# Aterune · sistema de diseño

**Quién es.** Organizadora de bodas y eventos de Bilbao (ficticia). «Aterune» es, en euskera, el rato en que deja de llover.
**Diferencial.** Cada celebración se diseña dos veces, al sol y a cubierto, por el mismo precio. El plan se elige el jueves a las 12:00.
**Estilo.** Orgánico táctil. Mundo de la marca: lona encerada, chubasquero de arrantzale, cantos de río y peonías.
**Carácter.** Tranquila, con humor seco, muy concreta.

## Color
| Nombre | Hex | Uso |
| --- | --- | --- |
| Chubasquero | `#F2B51D` | La lona, el pie, la opción activa |
| Peonía | `#F4D3D0` | Fondo general |
| Pétalo | `#FBE9E6` | Superficies elevadas |
| Burdeos | `#4A0F22` | Texto, botones, sección de precios |
| Clavel | `#A8234A` | Acento escaso: hilo de agua y fecha elegida |

## Tipografía
Corben 700 (títulos, redonda y con peso de rótulo estampado) y Wix Madefor Text (texto). Las dos con licencia OFL.
Corben 700 no trae un «¿» correcto: no se usan preguntas en títulos.

## Formas
Cantos rodados: superelipses irregulares calculadas en `app.js`, nunca círculos ni rectángulos con el mismo radio. Botones con radios desiguales.

## Movimiento
- Protagonista: la lona (WebGL). Se hunde bajo el cursor y se recoge como un estor con el scroll. En el pie vuelve a caer.
- La foto a pantalla completa se encoge hasta ser un canto rodado; una gota crece dentro y cambia el plan.
- Recorrido horizontal con un hilo de agua que se dibuja.
- Respuesta al tacto con muelles cortos. Sin temblores ni bucles decorativos.

## Tono
De tú, frases cortas, horas y precios a la vista. Nada de «mágico» ni «inolvidable».
