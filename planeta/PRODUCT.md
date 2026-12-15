# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Una sola persona: el titular de Luminia, dueño del Luminia Content Engine. Lo abre un rato al día, sobre todo en el móvil, para saber cómo va la producción de ese día sin leer registros ni abrir GitHub. No quiere jugar ni manejar nada: quiere mirar, tocar una casa para ver más y volver.

## Product Purpose

El Planeta Luminia enseña, como un pequeño mundo habitado, lo que hace cada pieza del sistema que publica dos vídeos al día (una web nueva al día, dos vídeos con franja A y B, tres redes). Cada agente de Claude y cada script es un habitante con su casa. Éxito: al abrirlo, en segundos sabe cómo va el día (qué paso va, qué falta, si algo se ha parado) y si alguien le necesita.

## Positioning

No es un panel de control: es un mundo vivo construido sobre datos reales del propio sistema, que se actualiza solo y no gasta tokens. Ningún otro panel tiene estos habitantes, estos pasos ni este ritual diario de producción.

## Operating Context

- La producción corre cada madrugada en GitHub Actions (03:17 UTC, reintento 05:47) o a mano en el Mac; diez pasos: elección, música, web, crítica, storyboard, guion, revisión, render, publicar, registro.
- Control diario a las 13:07 (hora de Madrid) que avisa por Telegram si falta algo.
- Telegram ya recibe los avisos y los vídeos; el planeta no lo sustituye, lo complementa.
- Franjas de publicación: laborables 13:30 y 20:30; fines de semana 12:00 y 20:00.

## Capabilities and Constraints

- Sin tokens: solo lee archivos del repositorio, la rama `planeta` (latidos) y GitHub Actions con `gh`. Servidor local `node scripts/planeta.mjs` (puerto 4330), emisión en directo por Server-Sent Events.
- Interacción permitida: girar y acercar el planeta, tocar una casa para entrar, abrir el informe del día, colgar un aviso («visto»). Nada más; no es un juego.
- Habitantes (nombre · tarea): Ruli · sorteo del día; DJ Bongo · música; Pixi · diseño web; Lupo · crítica de diseño; Clack · dirección de vídeo; Pluma · guion; Sello · revisión final; Forja · render; Buzi · publicación; Nota · registro; Faro · control diario; Estrella · estrategia (aún fuera de la cadena diaria). La sede, «La Lámpara», guarda el informe del día.
- Estados de un habitante: trabaja, te llama (plátano-teléfono), hecho, espera, duerme, libre.
- Los habitantes son monitos (en el sentido de «monos» = graciosos), no animales concretos.
- Abierto: cómo llegar al planeta desde el móvil fuera de la red de casa (hoy solo escucha en 127.0.0.1).

## Brand Commitments

- Es una herramienta interna de Luminia («Tu marca, bajo la mejor luz»). Colores de marca disponibles: #060E22, #0B1535, #2D3470, #7D89DB, #A6AEF0, #F1F2F7. No es obligatorio usarlos aquí.
- Todo en español de España, de tú.
- El plátano con pantalla (plátano-teléfono) es la forma fija de «te necesito»: el titular lo pidió así.
- El titular pidió el tono «monos graciosillos» y «pijadas»: el mundo puede ser divertido.

## Evidence on Hand

Datos reales: `data/produccion/<día>/estado.json`, `data/publicaciones.json`, `data/produccion/historial.json`, `sites/*/critica-ronda-*.json`, `anuncio/out/*-revision.json`, latidos en `data/planeta/vivo.json` o la rama `planeta`. No inventar métricas, seguidores ni resultados de redes: hoy no hay métricas en el sistema.

## Product Principles

1. Primero cómo va el día; luego quién me necesita; luego el detalle de cada uno.
2. Mirar, no jugar: cero tareas para el usuario salvo colgar un aviso.
3. Verdad del sistema: cada estado sale de un archivo real; si no se sabe, se dice.
4. Cero tokens, siempre.
5. Gracia sin ruido: el humor vive en el mundo y los habitantes, no en etiquetas por todas partes.

## Accessibility & Inclusion

Uso principal en móvil: objetivos táctiles cómodos, texto legible a 390 px y respeto de `prefers-reduced-motion`.
