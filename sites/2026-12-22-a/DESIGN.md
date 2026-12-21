# Volta · visitas al alba por Barcelona

Concepto de diseño de Luminia. Volta es un negocio ficticio.

## Propuesta

Visitas guiadas a pie por Ciutat Vella y el Eixample **de 7:15 a 9:00**, antes de que abran las tiendas y lleguen los grupos. Seis personas como máximo, sin auriculares y con desayuno en un forn de barrio incluido en el precio. El nombre juega con dos sentidos del catalán: la *volta* catalana (la bóveda) y *fer una volta* (dar un paseo).

## Estilo

**Galería cinética.** La web es una exposición que se recorre andando: las fotos cuelgan como cuadros a ambos lados de un callejón (túnel 3D del hero), las rutas pasan en horizontal como una sala y la mañana se apila en tarjetas. Todo lo demás es papel arenisca y texto tranquilo.

## Logotipo

Palabra `volta` en Schibsted Grotesk 600, en minúsculas, con un arco de medio punto dibujado a trazo encima de la «o» (la bóveda). Siempre en un solo color: tinta sobre arenisca o arenisca sobre matinada.

## Paleta

| Rol | Nombre | Hex | Uso |
| --- | --- | --- | --- |
| Fondo | Arenisca de Montjuïc | `#DCD6C8` | Papel de toda la página (piedra, no crema) |
| Superficie | Arenisca oscura | `#CEC5B2` | Fichas, bento, calendario |
| Texto | Tinta | `#16130E` | Titulares y texto |
| Texto secundario | Piedra | `#4D4539` | Datos y pies (AA sobre arenisca y superficie) |
| Noche | Matinada | `#121A26` | Inicio del túnel, pie |
| Alba (solo en el túnel) | Luz de farola | `#8A5A3E` | Tono intermedio de la niebla entre la noche y la mañana |
| Acento | Farola | `#D27A22` | Solo el botón de reservar y la hora; nunca texto pequeño sobre claro |

La luz de la web va de la hora azul (matinada) al papel de la mañana: es la misma idea que el negocio.

## Tipografías

- Titulares: **Schibsted Grotesk** 500/600, interletrado -0,03 em en tamaños grandes, mayúscula solo de frase.
- Texto: **Literata** 400, 17–18 px, interlineado 1,55: tono de cartela de museo.
- Horas y precios: Schibsted Grotesk con `tabular-nums`.

## Tono

De tú, frases cortas, con nombres de calle reales y horas exactas. Nada de «experiencia única» ni «descubre». La ciudad se describe por lo que se ve a esa hora: persianas bajadas, suelo regado, farolas que se apagan.

## Componentes

- **Cartela:** ficha de papel con hora grande y lugar; acompaña al túnel y a cada ruta.
- **Botón principal:** fondo farola, texto tinta, radio 999 px, 52 px de alto; al pasar, el fondo pasa a tinta y el texto a arenisca; al pulsar, escala 0,98.
- **Chip de día:** día, fecha y plazas libres; completo = tachado y desactivado.
- **Contador de personas:** botones − / + de 44 px, máximo según plazas libres.
- **Total:** siempre visible bajo el formulario, con lo que incluye.

## Movimiento

1. **Túnel de cartelas (protagonista):** escena Three.js fijada 460 vh (420 vh en móvil); la cámara avanza por el callejón con el scroll, la niebla pasa de matinada a luz de farola y de ahí a arenisca y el reloj va de 07:15 a 09:00. Termina con el desayuno a pantalla completa.
2. **Rutas en horizontal:** sección fijada con desplazamiento lateral y parallax interior de cada foto.
3. **La mañana en tarjetas apiladas:** la anterior se hunde e inclina cuando llega la siguiente.
4. Microinteracciones: botón magnético en escritorio, enfoque de palabras del titular al cargar.

Lenis con el reloj de GSAP, desactivado con `navigator.webdriver` y con `prefers-reduced-motion`. Con movimiento reducido, el túnel se sustituye por una rejilla estática de cartelas.
