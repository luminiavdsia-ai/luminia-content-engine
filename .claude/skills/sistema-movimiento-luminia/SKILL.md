---
name: sistema-movimiento-luminia
description: Principios de movimiento y biblioteca de componentes de vídeo de Luminia (marcos de dispositivo, transiciones, títulos, subtítulos y tarjeta final). Úsala al hacer el storyboard o la línea de tiempo de un vídeo.
---

# Sistema de movimiento de Luminia

Estado: fase 5. El motor es Remotion + el kit Cinetic en `pelicula/` (ver `docs/decisiones/0005-motor-de-video.md`). El método detallado está en la skill `cinetic`; aquí van solo las reglas propias de Luminia, que mandan si chocan.

## Estética

Contención de las presentaciones de Apple, claridad de los vídeos de producto SaaS y motion graphics 2D. Debe parecer editado a mano por un estudio, nunca una plantilla.

## Principios

1. **La web es la protagonista:** al menos el 65 % del tiempo, grande y legible. El movimiento acompaña; nunca compite.
2. **Curvas suaves:** muelles con poco rebote y aceleraciones `cubic-bezier(0.16, 1, 0.3, 1)` para entradas, `cubic-bezier(0.65, 0, 0.35, 1)` para cambios de plano. Nada lineal salvo el desplazamiento continuo por la web.
3. **Gramática Apple (prototipo 4, `pelicula/src/films/main/Film.tsx`):** fondo liso negro `#000` o gris `#F5F5F7`; letra Inter 600 muy ajustada; frases a dos tonos (parte en gris `#86868B`, parte en tinta) que entran subiendo 34 px en 16 fotogramas y se van en 8; titular grande con subtítulo pequeño en gris cuando la frase es larga. La web es lo único con color. Nada de acentos de neón, brillos ni subtítulos de colores palabra a palabra.
4. **Dispositivos genéricos en 3D:** portátil y móvil sin marca que suben inclinados (unos 38° → 8-19°, escala 0,8 → 1, `ease.out` en 30-42 fotogramas) y luego orbitan muy despacio. Sombra suave en el suelo. Las piezas reales de la interfaz se recortan con `scripts/recortar-ui.mjs` y se despegan de la pantalla con un muelle, sombra y un leve giro; en los planos macro el fondo se apaga y se desenfoca (profundidad de campo) y la pulsación lleva una onda.
5. **El texto es un acontecimiento:** frases de 1 a 4 palabras, grandes (100-190 px), en minúscula de frase, que entran palabra a palabra al ritmo de la voz. Varía la entrada (subir, enfocar, crecer, barrido de enfoque) y no repitas la misma en todas.
6. **La web se graba, no se anima:** tomas reales con `scripts/grabar-web.mjs` (hover, clics, formularios). La cámara empuja hacia lo que importa; el sujeto pasa de un plano al siguiente sin fundidos a negro.
7. **Sonido:** voz delante; música de `sfx.mjs` (con licencia) a unos -18 dB bajo la voz; un clic suave solo en las pulsaciones.
8. **Marcos de dispositivo genéricos** (portátil y móvil), sin logotipos ni formas registradas de Apple u otras marcas.
9. **Etiqueta «Concepto de diseño»** discreta mientras se ve la web.
10. **Que no se adivine el siguiente plano:** alterna escala, dirección y ritmo.

## Estructura base (varía según el formato)

1. Gancho (0-2 s): frase en voz y pantalla, web visible o entrando.
2. Presentación (2-8 s): la web entra en un marco de dispositivo.
3. Recorrido (8-27 s): desplazamiento suave, zoom a un detalle que vende, cambio a móvil y una microinteracción.
4. Cierre (últimos 4-6 s): tarjeta de Luminia con la llamada a la acción.

## Especificaciones

9:16, 1080 × 1920, 30 fps (se prueba 60 en la fase 5), 20 a 35 s, H.264 alto + AAC 48 kHz, menos de 100 MB. Zonas seguras: evitar el 14 % superior, el 20 % inferior y el 12 % derecho.
