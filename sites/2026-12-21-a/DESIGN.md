# Garita · DESIGN.md

Concepto de diseño de Luminia. Garita es una marca ficticia: cuatro áticos con azotea propia en el casco antiguo de Cádiz. Su servicio diferencial es el **porteo**: te esperamos en la estación de tren o en el aparcamiento con un carro y subimos las maletas hasta la puerta del ático. En el casco antiguo casi no hay ascensores y los coches no llegan a la puerta.

## Estilo

Brutalismo pulido (`references/estilos-web-avanzados.md`): rejilla de líneas a la vista, tipos grandes en mayúscula de frase, contraste duro, cero sombras, cero esquinas redondeadas. Lo «pulido» está en el ritmo: un solo acento, mucho aire dentro de las celdas, datos en monoespaciada solo cuando son medidas (escalones, minutos, metros, euros).

## Logotipo

Palabra «Garita» en Archivo, anchura 112 y peso 700, con la «i» sustituida por una garita dibujada: un rectángulo con tejadillo en punta (las garitas de la muralla del Campo del Sur). Siempre en tinta o en cal, nunca en verde.

## Paleta

| Rol | Color | Uso |
| --- | --- | --- |
| Hormigón | `#DEDFDB` | Fondo general |
| Cal | `#F3F4F1` | Celdas elevadas, texto sobre verde y sobre tinta |
| Tinta | `#0E0E0C` | Texto, líneas de rejilla (1 px), bloques de contraste |
| Verde persiana | `#0B5D41` | Las lamas de la persiana, el botón principal y nada más |
| Gris piedra | `#55534D` | Texto secundario (7,0:1 sobre hormigón) |

Contraste: tinta sobre hormigón 16:1; cal sobre verde 7,4:1; gris piedra sobre hormigón 6,6:1.

## Tipografías (OFL, Google Fonts)

- **Archivo** (eje de anchura 62–125): titulares a 108–118 de anchura, peso 600–700, interletrado −0,035em. Texto corrido a anchura 100, peso 400, 17–18 px.
- **DM Mono** 400/500: solo cifras y medidas (escalones, minutos, m², € por noche), con `tabular-nums`.

Escala: 13 · 15 · 18 · 24 · 40 · 64 · clamp(56px, 9vw, 152px).

## Rejilla y espaciado

12 columnas con líneas de 1 px en tinta al 100 % en los bordes de sección y al 18 % dentro. Margen lateral 32 px (escritorio) y 20 px (móvil). Pasos de 8 px; las celdas tienen 32 px de relleno en escritorio y 20 px en móvil.

## Componentes

- **Botón principal:** bloque verde, texto cal, sin radio, 56 px de alto, flecha dibujada a mano. Al pasar: se invierte a tinta y la flecha avanza 4 px. Foco: contorno de 3 px en tinta separado 3 px.
- **Botón secundario:** contorno de 1,5 px en tinta, mismo alto.
- **Ficha de ático:** foto a la izquierda, tabla de datos en DM Mono a la derecha con líneas de 1 px; precio final por noche con todo incluido.
- **Selector de ático:** bloques de radio con borde de 1,5 px; el elegido se rellena de tinta.
- **Barra de reserva móvil:** fija abajo, precio total y botón «Reservar».

## Movimiento

- Lenis con el reloj de GSAP (no arranca si `navigator.webdriver`).
- **Protagonista:** persiana gaditana de lamas en 3D que se abre lama a lama con el scroll (escena fija con scrub) y deja ver las azoteas y la cúpula.
- **Escalera que se dibuja:** escena fija; el trazo de la escalera avanza con el scroll, la maleta sube y el contador marca los escalones.
- **Galería horizontal fijada** con los cuatro áticos.
- Marquesina de texto lenta (40 s por vuelta). Nada late ni flota.
- `prefers-reduced-motion`: persiana abierta, escalera dibujada, galería en vertical.

## Tono

Directo y gaditano sin chistes: datos concretos (escalones, minutos a pie, precio final) en lugar de adjetivos. De tú. Nada de «céntrico», «encantador» ni «con mucho encanto».
