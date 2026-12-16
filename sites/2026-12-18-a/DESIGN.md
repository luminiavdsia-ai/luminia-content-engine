# Zurrut · DESIGN.md

> Concepto de diseño. Zurrut es una cafetería de especialidad ficticia del Casco Viejo de Pamplona.
> «Zurrut» es el sorbo largo y ruidoso, en euskera. La marca suena a eso: cercana, sin pose.

## Propuesta

Tostamos cada martes y **molemos cada bolsa para la cafetera que el cliente tiene en casa** (espresso, moka, Aeropress, V60, Chemex, prensa francesa o cold brew). Se reserva en la web y se recoge en barra de jueves a sábado. La web lo hace evidente con una galería de siete moliendas que se ven y se tocan, y un formulario que empieza por la pregunta «¿Qué cafetera tienes?».

## Estilo

**Orgánico táctil** (catálogo `references/estilos-web-avanzados.md`). Formas blandas, colores del cafeto (grano verde, cereza) y de la taza (espresso, crema), todo responde al tacto con muelles. Nada de cristal, neón ni degradados de color.

## Logotipo

Palabra `zurrut` en minúscula, Young Serif, 26 px en la cabecera y a pantalla completa en el pie. Sin símbolo: la doble «r» ya hace de marca. Nunca con degradado ni contorno.

## Paleta

El suelo de la web es el **grano verde** (el café antes de tostar) y el acento, la **cereza del cafeto**. La crema y el espresso solo viven dentro del café del hero, la reserva y el pie. Así se evita el suelo crema con acento teja que repite cualquier web generada.

| Rol | Color | Uso |
| --- | --- | --- |
| Grano verde | `#D3D6B5` | Fondo general |
| Grano verde hondo | `#C3C79F` | Carta de barra, puntos de escala |
| Hoja clara | `#E4E6CF` | Cabecera en píldora, barra móvil, confirmación |
| Espresso | `#2A1B13` | Texto, sección de reserva, pie |
| Cereza | `#8E1F2F` | Acento único: botón principal, molienda activa, día activo (5,9:1 sobre grano verde) |
| Hoja | `#3F4B28` | Notas de cata |
| Crema | `#F3EADB` | Texto sobre espresso y café; chips elegidos |

Una sola cosa rica por pantalla: el café del hero o la textura de la molienda. El resto, plano.

## Tipografía

- **Titulares:** Young Serif 400 (OFL). Tamaños 88/64/44/30 px en escritorio, 46/38/30/24 en móvil. Interlineado 0,98–1,05. Tracking −0,02 em.
- **Texto:** Figtree 400/500 (OFL), 17–19 px, interlineado 1,55, medida máxima 60 ch.
- Cifras en `tabular-nums` (precios, gramos, tiempos).

## Componentes

- **Cabecera en píldora**: hoja clara sobre todo, borde de 1 px al 12 %, botón cereza «Reservar bolsa».
- **Botón principal**: píldora cereza con texto crema, 56 px de alto; magnético (hasta 8 px) con `expo.out`, sin rebote.
- **Chips de elección**: radio reales con forma de píldora; al elegir, se aprietan (`scale .94`) y rebotan.
- **Grano** (galería de moliendas): mancha orgánica con textura generada de partículas del tamaño real relativo de la molienda; se deforma con el cursor y vuelve con muelle.
- **Escala de molienda**: siete puntos, el activo en cereza. Es un dato, no decoración.

## Espaciado

Escala de 4 px. Secciones con 160 px de aire en escritorio y 96 px en móvil. Más espacio encima de un titular que debajo.

## Movimiento

1. **Hero (momento guau):** superficie de café en shader. El cursor la remueve como una cucharilla; al hacer scroll cae la leche, se dibuja un corazón de latte art y la pantalla se encoge hasta ser una taza vista desde arriba.
2. **Galería horizontal fijada** con las siete moliendas; cada mancha gira un poco con el desplazamiento.
3. **Imagen que se expande**: el grano de la semana se abre desde una forma redondeada hasta llenar la pantalla.
4. Días de la semana que se encienden según se leen. Sin fundidos iguales en todas las secciones.

Curvas: `power2.out` y `expo.out` para entradas; muelles solo en lo que se toca. Con `prefers-reduced-motion`, el café queda quieto con el corazón ya dibujado y no hay scrub.

## Ronda 2

- Hero: el corazón de leche es espuma (borde difuminado de ~8 px, microburbuja y halo de crema de ~10 px), sin anillos.
- Tueste: textura generativa de granos enteros (canvas) con la misma gama que las moliendas; sin foto de stock.
- Cómo funciona: la foto del gotero va en duotono espresso #2A1B13 / hueso #F3EADB.
- Chips y botones: `cubic-bezier(.22, 1, .36, 1)` y `expo.out`; el único muelle que queda es el de las manchas de molienda.
