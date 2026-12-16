# Estilos web avanzados para las webs de demostración

Luminia quiere que las webs de los vídeos parezcan carísimas, futuristas y hechas por un estudio premiado, y nunca generadas por IA (14-12-2026). Este catálogo recoge lo que se premia en Awwwards en 2026: experiencias inmersivas, historias que avanzan al hacer scroll, tipografía en movimiento y 3D con Three.js, sobre Lenis y GSAP. Todo es gratis: GSAP es 100 % gratuito con todos sus plugins (SplitText, ScrollSmoother, Flip, MorphSVG, DrawSVG), Lenis tiene licencia MIT y Three.js también.

**Regla:** cada web elige **un estilo** de este catálogo, distinto de las dos webs anteriores (lo vigila `registro-variedad`), y como mínimo **dos técnicas de scroll** y **un momento «guau»**. Las demos funcionales están en `lab/scroll/` y `lab/efectos/`.

## Estilos

| Estilo | Cómo se ve | Técnicas firma | Sectores |
| --- | --- | --- | --- |
| **Editorial cinético** | Rejilla suiza, una grotesca enorme, casi monocromo con un solo acento. El texto es la imagen. | Palabra que crece desde un pivote al hacer scroll, letras que se enfocan desde un desenfoque, cifras que cuentan | Despachos, consultoras, arquitectura, academias |
| **Inmersivo 3D** | Fondo oscuro profundo, un objeto o una escena 3D que reacciona al scroll y al cursor, luz que barre | Cámara de Three.js que recorre una escena con el scroll, galería en hélice, brillo al pasar el ratón | Tecnología, clínicas de estética, talleres premium, ópticas |
| **Lujo silencioso** | Serif de alto contraste, mucho aire, fotos que se abren despacio, ritmo lento | Imagen que se expande con `clip-path` hasta ocupar la pantalla, revelado de líneas con máscara, parallax suave | Hoteles, joyerías, restaurantes de autor, inmobiliarias |
| **Galería cinética** | La web es una exposición: imágenes grandes que se desplazan en horizontal y se apilan | Sección fijada con desplazamiento horizontal, tarjetas apiladas que se inclinan, rejilla que hace zoom | Fotografía, reformas, interiorismo, floristerías |
| **Cristal y luz** | Degradados vivos que se mueven (shader), paneles translúcidos, profundidad | Fondo con shader de ruido, paneles con `backdrop-filter`, el cursor desplaza la luz | Bienestar, clínicas, apps, gimnasios boutique |
| **Retrofuturo técnico** | Tramado, monoespaciada, rejillas de líneas finas, guiños de interfaz técnica | Imagen en ASCII o tramado, texto que se descifra, contadores, líneas que se dibujan (DrawSVG) | Talleres, electrónica, estudios de grabación, gaming |
| **Orgánico táctil** | Formas blandas, colores cálidos, todo responde al tacto con muelles | Formas que se deforman con el cursor, botones magnéticos, muelles en las microinteracciones | Pastelerías, guarderías, veterinarias, viveros |
| **Brutalismo pulido** | Líneas de rejilla a la vista, tipos grandes en mayúscula de frase, contraste duro, sin sombras | Marquesinas, transiciones de página con cortinas, texto que se desplaza a pantalla completa | Barberías, tatuajes, bares, marcas jóvenes |

## Técnicas (con valores probados)

1. **Lenis con el reloj de GSAP:** `new Lenis({ lerp: 0.08, wheelMultiplier: 1.4 })`, `lenis.on('scroll', ScrollTrigger.update)`, `gsap.ticker.add(t => lenis.raf(t * 1000))` y `gsap.ticker.lagSmoothing(0)`. En móvil, con el sistema nativo.
2. **Escena fija con scrub:** un contenedor `position: sticky; top: 0` dentro de un bloque de 300 a 425 vh, y una línea de tiempo con `scrub: 0.3`. Solo se animan `transform` y `opacity`.
3. **Tarjetas apiladas:** cada tarjeta con `position: sticky`. La anterior pasa a `scale: 0.7, rotationX: 40` y se desvanece mientras llega la siguiente.
4. **Palabra que crece desde un pivote:** se mide el desplazamiento de la letra central y en `onUpdate` se aplica `gsap.set(el, { scale, x: -offset * scale })`, con una escala de 2,2 a 3.
5. **Enfoque de letras:** SplitText por caracteres, de `blur(12px)` y `autoAlpha: 0` a nítido, con `stagger: { each: 0.04, from: 'random' }` y `power2.out`.
6. **Desplazamiento horizontal fijado:** `pin: true` y `x: -(anchoPista - innerWidth)` con `scrub`. Dentro, parallax de cada imagen con `containerAnimation`.
7. **Imagen que se expande:** `clip-path: inset(20% 30% round 24px)` → `inset(0 round 0)` con scrub, y la foto de dentro con `scale: 1.3 → 1`.
8. **Cámara 3D con el scroll:** Three.js con la cámara sobre una `CatmullRomCurve3` según el progreso del scroll; se renderiza solo cuando cambia y se compila el shader antes de que aparezca.
9. **Secuencia de imágenes:** el progreso del scroll elige el fotograma (`idx += (objetivo - idx) * 0.12`). Se precargan en bloques con `img.decode()`.
10. **Pared de piezas en 3D que se voltean (Azulete, 16-12-2026):** una malla instanciada de Three.js con N×M piezas (azulejos, baldosas, teclas, fichas…) con el motivo de la marca por delante y un trozo de la foto por detrás. Caen en cascada desde el centro al cargar; con el scroll, una onda desde el centro las voltea hasta montar la foto, y la cámara avanza recta al centro. Código: `sites/2026-12-17-b/muro.js`.
11. **Microinteracciones premium:** botón magnético (se desplaza hasta 8 px hacia el cursor), cursor propio solo en escritorio, subrayados que se dibujan y contadores con `tabular-nums`.

## Lo que delata a la IA (prohibido)

- Degradados morados genéricos, brillos de neón sin motivo y emojis.
- Tarjetas idénticas en rejilla de tres y titulares centrados en todas las secciones.
- Iconos de librería en círculos de color y sombras grandes en todo.
- **Texto que «respira» o tiembla:** nunca animes en cada fotograma el grosor, el ancho o el tamaño de letras sueltas dentro de una palabra. Cambia el ancho de cada letra, las demás se empujan y la palabra tiembla (le pasó a Azulete y a Luminia le pareció un fallo).
- **Nada que se mezca, respire u oscile sin parar:** recortes de foto que se balancean, letras que cambian de grosor, iconos que flotan en bucle… Ampliados en el vídeo se ven como temblores (le pasó a la maceta de Azulete). El movimiento continuo solo vale si es lento, amplio y en una sola dirección (una cámara que avanza, un brillo que barre); el resto se mueve solo por el scroll o el cursor.
- **Zoom hacia un punto descentrado:** los acercamientos de cámara van recto al centro de la pantalla, no a una letra o un rincón.
- Animaciones de «aparecer al hacer scroll» iguales para todos los bloques (fundido y subida de 20 px): cada sección debe moverse con su propia lógica.
- Texto de relleno o con fórmulas: «Descubre», «Experiencia única», «Lleva tu negocio al siguiente nivel».

## Modo grabación (vídeos)

`scripts/grabar-web.mjs` mueve el scroll fotograma a fotograma con el reloj de Playwright. Si `navigator.webdriver` es verdadero, la web no arranca Lenis (el script ya suaviza el scroll) y las animaciones con scrub siguen funcionando. Toda web nueva debe respetar esta regla para que el vídeo enseñe exactamente lo que pasa al hacer scroll.

**Escenas WebGL pesadas** (cristal con refracción, texturas a pantalla completa): grábalas a escala 1,5, no a 2. A escala 2, el Chrome sin pantalla puede dejar texturas en negro o fallar al capturar (lo vimos con Clarea, 14-12-2026). En el vídeo, el navegador ocupa unos 2.000 px de ancho en 4K, así que 1,5 (2.160 px) basta.
