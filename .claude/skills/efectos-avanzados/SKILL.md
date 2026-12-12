---
name: efectos-avanzados
description: Catálogo de efectos de animación avanzados y llamativos (partículas, distorsión líquida, desintegración, vista explotada, galería en espiral, ASCII, antes y después y más) con cuándo usarlos, cómo construirlos y cómo capturarlos para vídeo. Úsala al diseñar el momento «guau» de una web o al planificar las escenas de un vídeo.
---

# Efectos avanzados

Luminia quiere que cada web y cada vídeo tengan un momento que haga parar el dedo. No efectos básicos: efectos gráficos y muy animados que un estudio pequeño casi nunca enseña. Aunque el cliente no los pida, demuestran nivel.

## Reglas

1. **Uno protagonista por web**, como mucho uno secundario. Dos efectos grandes compitiendo es ruido y parece hecho con IA.
2. **El efecto sirve al negocio:** se elige por lo que cuenta (un restaurante: el plato que se forma de partículas; una reforma: la vista explotada de la casa o el antes y después; una tienda: el producto que se ensambla).
3. **Rota:** el mismo efecto no se repite en las 5 webs anteriores (eje `efecto` de la huella en `registro-variedad`).
4. **Calidad de acabado:** curvas suaves, sin aberraciones cromáticas exageradas ni arcoíris, 60 fps en un portátil normal, y versión estática digna con `prefers-reduced-motion`.
5. **Imágenes aptas:** sujeto aislado y con contraste para partículas, ASCII y desintegración; nunca personas reconocibles ni marcas.
6. **Capturable:** el efecto se dibuja a partir del tiempo (`reloj()` de `lab/efectos/comun.js`, que acepta `?t=segundos` y `window.__t`). Así el script de vídeo puede capturarlo fotograma a fotograma sin saltos.

## Catálogo probado (demos en `lab/efectos/`)

| Efecto | Demo | Técnica | Encaja con |
| --- | --- | --- | --- |
| Retrato de partículas | `particulas.html` | three.js `Points` + shader; los puntos vuelan desde una esfera y se ensamblan en la imagen; se descarta el fondo oscuro | Producto, plato, logotipo, cafetería, bodega, tienda |
| Distorsión líquida | `liquido.html` | Plano a pantalla completa con shader de ruido fbm, transición entre fotos y onda al ratón | Interiorismo, hoteles, moda, estética, inmobiliaria |
| Desintegración | `disolucion.html` | Partículas por píxel con umbral de ruido; borde incandescente y polvo que se lleva el viento, y vuelta a formarse | Antes y después, «adiós a tu web vieja», restaurantes, eventos |
| Galería en espiral | `espiral.html` | Hélice 3D con CSS (`preserve-3d`), profundidad con desenfoque y opacidad, giro continuo y con la rueda | Portfolios, fotógrafos, arquitectura, bodas, galerías |
| Animación ASCII | `ascii.html` | Canvas: la foto se muestrea y se dibuja como caracteres; ola de brillo y barrido que revela la foto real | Tecnología, estudios creativos, academias, gaming, música |
| Vista explotada | `explosion-web.html` | La propia web separada en capas 3D (base, imagen, tipografía, componentes, llamada a la acción, navegación) con etiquetas, y vuelta a montarse (GSAP) | Formato «el detalle que vende»; cualquier sector |
| Antes y después | `antes-despues.html` | Web anticuada frente al rediseño, con `clip-path`, línea luminosa y arrastre | Formato `antes-despues`; servicio de rediseño |

## Banco para investigar y construir (no probados todavía)

Constrúyelos en `lab/efectos/` con el mismo patrón (reloj, imagen local con licencia, etiqueta) antes de usarlos en una web:

- **Texto que se forma de partículas** o se disuelve en pétalos (MSDF + partículas).
- **Lente o lupa** que distorsiona y separa canales RGB solo bajo el cursor.
- **Transición de cortinas o persianas** con máscaras SVG y GSAP al hacer scroll.
- **Tela o bandera:** imagen que ondea como tela al pasar entre secciones.
- **Morphing de formas SVG** (logotipo que se transforma en icono de servicio).
- **Scroll que dibuja** un plano o un trazo (arquitectura, reformas) con `stroke-dashoffset`.
- **Revelado por rejilla de baldosas** que giran en 3D.
- **Producto 3D** que gira y se despieza con el scroll (cuando haya un modelo con licencia).
- **Campo de puntos o malla** que reacciona al ratón detrás del hero.
- **Tipografía cinética variable** (peso y anchura que ondulan con el tiempo).

Fuentes de técnica: tutoriales de Codrops (disolución con partículas, efectos con GSAP y shaders), The Book of Shaders y ejemplos de three.js.

## Cómo se usa en el vídeo

El `director-video` reserva una escena de 3 a 5 segundos para el efecto, normalmente justo después del gancho o en el giro del recorrido. Se captura desde la web real con `?t=` para que sea nítido y fluido a 30 o 60 fps.
