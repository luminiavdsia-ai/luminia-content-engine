---
name: sistema-movimiento-luminia
description: Principios de movimiento y biblioteca de componentes de vídeo de Luminia (marcos de dispositivo, transiciones, títulos, subtítulos y tarjeta final). Úsala al hacer el storyboard o la línea de tiempo de un vídeo.
---

# Sistema de movimiento de Luminia

Estado: principios fijados en la fase 3. La biblioteca de componentes se construye en la fase 5 dentro de `video/` y este archivo se completa entonces con sus nombres y parámetros.

## Estética

Contención de las presentaciones de Apple, claridad de los vídeos de producto SaaS y motion graphics 2D. Debe parecer editado a mano por un estudio, nunca una plantilla.

## Principios

1. **La web es la protagonista:** al menos el 65 % del tiempo, grande y legible. El movimiento acompaña; nunca compite.
2. **Curvas suaves:** muelles con poco rebote y aceleraciones `cubic-bezier(0.16, 1, 0.3, 1)` para entradas, `cubic-bezier(0.65, 0, 0.35, 1)` para cambios de plano. Nada lineal salvo el desplazamiento continuo por la web.
3. **Sombras suaves y fondos limpios** con degradados sutiles. La paleta de acento sale de la web del vídeo.
4. **Tipografía cinética sobria:** palabras que entran por líneas o máscaras, sin giros ni rebotes exagerados.
5. **Marcos de dispositivo genéricos** (portátil y móvil), sin logotipos ni formas registradas de Apple u otras marcas.
6. **Etiqueta «Concepto de diseño»** discreta mientras se ve la web.
7. **Que no se adivine el siguiente plano:** alterna escala, dirección y ritmo.

## Estructura base (varía según el formato)

1. Gancho (0-2 s): frase en voz y pantalla, web visible o entrando.
2. Presentación (2-8 s): la web entra en un marco de dispositivo.
3. Recorrido (8-27 s): desplazamiento suave, zoom a un detalle que vende, cambio a móvil y una microinteracción.
4. Cierre (últimos 4-6 s): tarjeta de Luminia con la llamada a la acción.

## Especificaciones

9:16, 1080 × 1920, 30 fps (se prueba 60 en la fase 5), 20 a 35 s, H.264 alto + AAC 48 kHz, menos de 100 MB. Zonas seguras: evitar el 14 % superior, el 20 % inferior y el 12 % derecho.
