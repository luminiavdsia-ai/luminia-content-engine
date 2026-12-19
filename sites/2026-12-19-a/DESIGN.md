# Garbí · sistema de diseño

> Concepto de diseño de Luminia. Garbí es un negocio ficticio de climatización e instalaciones en Alicante.

## Marca

- **Nombre:** Garbí, el viento de mar del sudoeste que refresca la costa valenciana por la tarde.
- **Propuesta:** antes de instalar nada, mide tu casa siete días con seis sensores y propone el equipo justo para cada habitación (a veces, ninguno). El estudio cuesta 49 € y se descuenta si instalas.
- **Acción principal:** reservar el estudio térmico. Acción secundaria: llamar (965 000 000) si el aparato se ha parado.

## Logotipo

Palabra «garbı» en Familjen Grotesk 600, en minúscula y con tracking −0,04 em. La tilde de la í es una cuña coral (`#D9481F`) inclinada −24°, como una ráfaga de aire. Funciona sola en tinta o en luz; la cuña siempre en coral.

## Estilo

**Galería cinética** (`references/estilos-web-avanzados.md`): la web se recorre como una exposición de habitaciones medidas. La pieza rica de cada pantalla es la imagen; el resto, papel y filetes finos.

## Paleta (salitre-tinta-coral, modo claro con hero oscuro)

| Rol | Color | Uso |
| --- | --- | --- |
| Papel | `#EEF0EB` | Fondo general, como cal con salitre |
| Superficie | `#E1E5DF` | Tarjetas |
| Tinta | `#0E1719` | Texto, botones principales, hero y bloque de reserva |
| Tinta 2 | `#46524F` | Texto secundario (7,4:1 sobre papel) |
| Salitre | `#1F5E63` | Lo frío: conductos, tarjeta de aerotermia, hover de botones |
| Coral | `#D9481F` | Lo caliente: curvas, picos, rejillas y la cuña del logo. Nunca texto pequeño |
| Coral oscuro | `#B03A15` | Errores de formulario (5,1:1 sobre papel) |
| Luz | `#FFF4DC` | Texto sobre tinta y extremo caliente de la rampa |

La rampa térmica del hero va de tinta a salitre, coral y luz. Sin morados ni azules eléctricos: es la paleta de la marca puesta en grados.

## Tipografía

- **Títulos:** Familjen Grotesk 500, interlineado 0,96–1, tracking −0,025 a −0,035 em. Máximo 92 px.
- **Texto:** Albert Sans 400/500, 17 px en escritorio y 16 px en móvil, interlineado 1,55.
- **Medidas:** Spline Sans Mono 400 con cifras tabulares, solo para datos de verdad: grados, horas, metros, precios y teléfonos.
- Sin etiquetas en mayúsculas espaciadas. Frases en mayúscula inicial.

## Componentes

- **Botón:** píldora de 52 px de alto. Variantes: luz sobre tinta (hero), tinta sobre papel (reserva, hover salitre), línea (teléfono, en mono). Al pulsar, escala 0,97.
- **Ficha de habitación:** foto de 34 vw × 66 vh con parallax interior, nombre, ficha en mono, curva de 24 h que se dibuja con el scroll (punto coral en el pico), temperatura máxima y recomendación separada por un filete.
- **Tarjeta de servicio:** 74 vh, radio 16 px, texto a la izquierda y una pieza distinta en cada una (foto, plano de conductos dibujado en SVG, cifra grande, producto). Precios en lista de definición con filetes.
- **Chips del formulario:** 44 px de alto, borde fino; seleccionado en tinta; deshabilitado con borde discontinuo y la palabra «completa».
- **Sonda:** retícula de 64 px con la lectura en mono sobre una pastilla de tinta al 72 %.
- **Barra móvil:** fija abajo, aparece al pasar el 60 % del hero: «Llamar» y «Reservar estudio».

## Movimiento

- **Efecto protagonista (termografía):** shader WebGL2 sobre la foto del salón. El brillo se convierte en calor; un frente de aire frío con borde de ruido baja desde el techo al hacer scroll; al final la foto real aparece con una costura de luz. La sonda sigue al cursor y lee los grados del mismo campo de calor; sin cursor, recorre la sala sola. Todo depende del tiempo (`?t=` y `window.__t`).
- **Técnicas de scroll:** escena fija con scrub en el hero (360 vh), galería horizontal fijada con parallax y curvas por `containerAnimation`, tarjetas apiladas que se hunden e inclinan bajo un velo de tinta, e imagen que se expande con `clip-path` y titular por líneas enmascaradas.
- **Entrada:** el titular se enfoca letra a letra desde `blur(12px)`.
- Curvas `expo.out` y `power2`; scrub 0,4. Lenis con el reloj de GSAP salvo con `navigator.webdriver`. Con movimiento reducido, sin Lenis ni grano animado.
