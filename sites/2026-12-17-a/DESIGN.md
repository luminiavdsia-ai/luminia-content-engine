# Clarea · óptica y taller (Russafa, Valencia)

Concepto de diseño de Luminia. Clarea es una óptica ficticia.

## Idea

Una óptica se elige por cómo se ve después. La web entera es una prueba de visión: el titular está ahí, enorme, y unas gafas de cristal pasan por delante, lo agrandan, lo desenfocan y lo vuelven a enfocar mientras la página pregunta lo que pregunta el optometrista: «¿mejor con la uno o con la dos?». Después, la carta optométrica se lee de arriba abajo, cada línea se enfoca al llegar, y las monturas se enseñan como fichas de taller con sus medidas reales de calibre.

Estilo: inmersivo 3D (`references/estilos-web-avanzados.md`). Modo: persuadir.

## Logotipo

Tipográfico. «Clarea» en Funnel Display 500, interletrado −0,02 em, con el descriptor «óptica y taller» en Funnel Sans 400 a la derecha y en gris papel. Sin símbolo: el nombre basta. En el pie, el nombre a gran tamaño cortado por el borde.

## Paleta

| Rol | Color | Uso |
| --- | --- | --- |
| Grafito | `#0C0D0F` | Fondo de toda la página (sala de graduación a oscuras) |
| Superficie | `#16181B` | Fichas de montura, formulario |
| Superficie alta | `#1F2226` | Campos, franjas horarias |
| Línea | `rgba(239,237,232,0.12)` | Filetes de 1 px |
| Papel | `#EFEDE8` | Texto principal y tipografía del titular (como las letras de un optotipo) |
| Papel tenue | `#A8A59E` | Texto secundario (7,3:1 sobre grafito) |
| Bermellón | `#F0573A` | Un solo acento: botón de reserva, cifra clave. Sale del rojo del test bicromático |
| Verde bicromático | `#5DBB84` | Solo en el detalle del test rojo y verde y en la confirmación de la reserva |

El botón bermellón lleva texto grafito (`#0C0D0F` sobre `#F0573A`: 6,1:1).

## Tipografías

- **Funnel Display** (OFL, Google Fonts), 400 y 500: titulares, la carta optométrica y el titular que se refracta en 3D. Interletrado −0,03 em en tamaños grandes.
- **Funnel Sans** (OFL, Google Fonts), 400 y 500: texto, botones, datos. Cifras tabulares para graduaciones, horas y calibres.
- Escala: 14 · 16 · 18 · 22 · 32 · 48 · 72 · 96 px; el titular del hero se dibuja en WebGL a 12,5 vw (escritorio) y 23 vw (móvil).

## Tono

Óptica de barrio que sabe lo que hace. Frases cortas, de tú, con el vocabulario del oficio dicho en llano: graduación, calibre, biselado, puente, varilla. Nada de «visión perfecta» ni promesas médicas: se dice lo que se hace y cuánto tarda.

## Componentes

- **Escena de la prueba (hero):** lienzo WebGL fijado con GSAP durante 3,2 pantallas (2,4 en móvil). Titular en textura, gafas de cristal (lentes con sombreado de refracción propio y montura de acetato cristal con `MeshPhysicalMaterial` y transmisión). Encima, en HTML: texto, dos botones, la pregunta del optometrista y una lectura de graduación (esfera, cilindro, eje) que cambia con el scroll.
- **Carta optométrica:** seis líneas de tamaño decreciente con su agudeza decimal (0,1 a 1,0) en el margen. Cada línea se enfoca letra a letra al llegar.
- **Fichas de montura:** dibujo técnico en SVG de cada montura en vista frontal, con cotas de calibre, puente y varilla, material, taller de origen y precio. Pista horizontal fijada en escritorio, carrusel con imán en móvil.
- **Un día en el taller:** foto del foróptero a la izquierda y horario del día a la derecha, con horas en cifras tabulares.
- **Reserva de la revisión:** días, franjas (las ocupadas, tachadas y desactivadas), nombre, teléfono, consentimiento y botón. Estados: elegido, enviando, confirmado (`?estado=enviada`).
- **Botones:** primario bermellón con texto grafito, radio 999 px, 48 px de alto; secundario con filete papel al 30 %. Foco visible: anillo de 2 px papel con separación de 3 px.
- **Radios:** fichas 20 px, campos 12 px, franjas 10 px.

## Movimiento

- Lenis (lerp 0,08) con el reloj de GSAP, salvo con `navigator.webdriver` (grabación) o `prefers-reduced-motion`.
- Una sola curva de salida: `cubic-bezier(0.16, 1, 0.3, 1)`; en GSAP, `expo.out` y `power2.inOut` para los scrub.
- Hero: línea de tiempo con `scrub: 0.5` que gira las gafas, cambia el desenfoque de la lente (prueba uno y dos), cambia el titular enfocando el segundo y acerca las gafas a la cámara hasta que la lente ocupa la pantalla.
- Carta: SplitText por letras, de `blur(14px)` y opacidad 0,12 a nítido, orden aleatorio, con scrub.
- Monturas: pista horizontal fijada, cada dibujo con un ligero desplazamiento interior.
- Taller: la foto se abre con `clip-path` al entrar; el resto, quieto.
- La deriva de las gafas en reposo se calcula con el reloj (`?t=`, `window.__t`), así que se puede capturar fotograma a fotograma.
- `prefers-reduced-motion`: gafas quietas y nítidas, sin scrub, letras enfocadas.
