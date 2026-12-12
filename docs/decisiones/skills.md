# Skills: elegidas, descartadas y candidatas

Fecha: 12 de diciembre de 2026. Las versiones fijadas están en `skills/LOCK.md`.

## Cómo se asignan las skills a cada agente

Claude Code admite un campo `skills:` en el frontmatter de los subagentes, que precarga el contenido de esas skills al arrancar. Hay informes de 2026 de que la precarga no siempre se aplica, así que cada agente lleva además en su prompt las rutas exactas de sus skills, la orden de leer su carpeta `propias/` y la prohibición de usar las demás.

| Agente | Modelo | Skills |
| --- | --- | --- |
| `estratega` | sonnet | luminia-marca, formatos-y-ganchos, cta-luminia, social, viral-short-form-ideas |
| `disenador-web` | opus | Siempre: luminia-marca, registro-variedad, efectos-avanzados, impeccable. Según el caso: design-taste-frontend, ui-ux-pro-max, frontend-design, copywriting, copy-es y unslop (pasada final obligatoria) |
| `critico-diseno` | opus | luminia-marca, impeccable, web-design-guidelines, accessibility-review, unslop |
| `director-video` | sonnet | luminia-marca, sistema-movimiento-luminia, remotion-best-practices, remotion-create, remotion-captions, remotion-elements, motion-design, efectos-avanzados |
| `guionista` | sonnet | luminia-marca, voz-elevenlabs, copy-es, cta-luminia, viral-hooks, viral-captions-and-ctas, humanizer |
| `revisor-final` | sonnet | checklist-publicacion |

Se añadió `copy-es` al `disenador-web` (no estaba en el prompt) porque escribe todos los textos de las webs y deben seguir las mismas normas de español. `remotion-render` y `remotion-multimedia` no se asignan a ningún agente: los usan los scripts de render y audio, que se escriben con ellas en la fase 5.

## Segunda búsqueda (12 de diciembre de 2026)

A petición de Luminia se buscaron más skills de terceros para cada agente en skills.sh, GitHub y catálogos de skills. Se leyeron enteras y se adoptaron siete (ver `skills/LOCK.md`). Hallazgos que cambian el sistema:

- **Cebos de interacción:** `viral-captions-and-ctas` documenta que pedir «comenta SÍ», «dale like» o varias acciones a la vez resta alcance. Se añadió esa regla a `cta-luminia`. La palabra clave por mensaje se mantiene porque la respuesta automática entrega lo prometido.
- **Enviar a alguien** es la señal más fuerte en Instagram (según Mosseri, citado por la skill). Se probará en la fase 7 una variante «envíaselo a alguien con un negocio» en el pie, sin romper la regla de una sola petición en la voz.
- Las skills de Vyral y LottieFiles incluían secciones para promocionar sus productos de pago; se eliminaron (licencia MIT) para que los agentes no las mencionen en el contenido.
- Las skills de marketing de terceros piden contexto antes de trabajar; `.agents/product-marketing.md` y `.agents/brand.md` las remiten a la ficha de marca para que no pregunten.

## Skills que pidió Luminia (12 de diciembre de 2026)

Luminia propuso una lista de skills que le gustan. No se usan todas en cada vídeo: cada agente carga las suyas y el `disenador-web` elige «según el caso».

| Skill | Qué hace | Decisión |
| --- | --- | --- |
| UI UX Pro Max | Base de estilos, paletas, tipografías, reglas de UX y presets de GSAP | **Instalada** para `disenador-web` (según el caso) |
| Taste (design-taste-frontend) | Criterio anti-plantilla para webs de empresa | Ya estaba instalada |
| Impeccable | Diseño, crítica y auditoría | Ya estaba instalada |
| unslop (heydamir) | Convierte una interfaz con aspecto de IA en una diseñada | **Instalada**: pasada final del `disenador-web` y auditoría del `critico-diseno` |
| Humanizer (blader) | Quita rastros de escritura de IA | **Instalada** para `guionista` |
| Copywriting (Marketing Skills) | Titulares y textos de venta de páginas | **Instalada** para `disenador-web` |
| Marketing Skills | Colección de 50 skills de marketing | Se usan `social` y `copywriting`; el resto (SEO, anuncios, correos) no encaja |
| Remotion | Motor de vídeo | Ya estaba instalada (6 skills) |
| HyperFrames | Motor de vídeo en HTML | Candidata para la comparativa de la fase 5 |
| Brag | Convierte una web en un vídeo de lanzamiento con HyperFrames | Candidata para la fase 5: es casi nuestro caso de uso |
| Diagram Design | Diagramas editoriales en HTML y SVG | Candidata para escenas del formato «el detalle que vende» |
| OpenMontage | Sistema completo de producción de vídeo con 700 skills | **No se instala**: licencia AGPL-3.0 y es un sistema entero que se solaparía con el nuestro. Se puede estudiar como inspiración |
| PPT Master | Presentaciones de PowerPoint | No encaja con vídeos ni webs |
| Archify, Understand Anything, Graphify | Entender código y arquitectura con diagramas y grafos | No encajan con los vídeos; son útiles para programadores, no para estos agentes |
| Agent Reach | Leer y buscar en Twitter, Reddit, YouTube y otras redes | No por ahora: necesita sesiones en redes. Puede servir al `estratega` para buscar tendencias más adelante |
| Career Ops | Búsqueda de empleo | No encaja |
| Headroom | Proxy que comprime lo que llega al modelo para gastar menos tokens | No por ahora; se reconsidera si el consumo de la suscripción de Claude se dispara |
| unslop (theclaymethod) | Quitar rastros de IA en textos | No: Humanizer cubre lo mismo y es más completa |
| Rea | — | No se encontró; pendiente de que Luminia aclare el nombre |

## Efectos avanzados

Luminia pidió animaciones muy llamativas aunque los clientes no las pidan. Se creó la skill propia `efectos-avanzados` y un laboratorio en `lab/efectos/` con siete efectos probados en el navegador (partículas, distorsión líquida, desintegración, galería en espiral, ASCII, vista explotada y antes y después). Cada web lleva un efecto protagonista, que no se repite en las 5 webs anteriores (eje `efecto` del registro de variedad).

## Descartadas

| Skill | Motivo |
| --- | --- |
| `ourslyio/impeccable` | Fork con 3 estrellas del repositorio oficial `pbakaus/impeccable` |
| `remotion-maps`, `remotion-studio`, `remotion-upgrade`, `remotion-interactivity`, `remotion-markup`, `remotion-docs` | No aportan a vídeos verticales de webs |
| `remotion-saas` | Sirve para construir apps con Remotion, no para vídeos de estilo SaaS |
| `remotion-license` | Puede abrir el pago de licencias; Luminia usa la licencia gratuita |
| Fotos y búsqueda en Wikimedia de `design-taste-frontend` | El prompt exige imágenes de Pixabay o Pexels con licencia registrada |
| `vercel-react-best-practices` | Las webs son HTML estático, no React |
| `design-critique` (Anthropic) | Genérica; Impeccable `critique` ya cubre la crítica con rúbrica |
| `copywriting`, `content-strategy` (marketingskills) | Orientadas a páginas de venta y blogs con SEO, no a vídeo corto |
| `viral-instagram-reels`, `viral-tiktok-content` (Vyral) | Solapan con `social` y `viral-hooks`; se valorarán si los datos de la fase 7 lo piden |
| `short-form-script` (pm-claude-skills), `ReelClaw` | La primera solapa con Vyral; la segunda está marcada como sospechosa en ClawHub |

## Candidatas a probar con un caso real

Se prueban en la fase 4 (webs) o 5 (vídeo) contra una versión sin la skill, y solo se adoptan si mejoran el resultado de forma medible (puntuación del crítico, retención, tiempo de agente).

| Skill | Repositorio | Para qué | Fase |
| --- | --- | --- | --- |
| hyperframes, hyperframes-cli, media-use | heygen-com/hyperframes | Motor alternativo de vídeo | 5 (comparativa) |
| motion-doctrine, captions-overlay | heygen-com/hyperframes (`.claude/skills`) | Doctrina de movimiento y subtítulos superpuestos; útiles incluso con Remotion | 5 |
| design-motion-principles | kylezantos/design-motion-principles | Microinteracciones de las webs (técnicas de Emil Kowalski y otros) para `disenador-web` | 4 |
| top-design | catálogo de skills.sh | Diseño web de gama alta | 4 |

## Fuentes

- [Subagentes de Claude Code](https://code.claude.com/docs/en/subagents.md) · [Informe sobre la precarga de skills](https://claudeissues.com/issue/67251-bug-agent-skills-frontmatter-field-does-not-inject-skill-content-at-startup)
- [Vyral content-skills](https://github.com/vyralcontent/content-skills) · [marketingskills](https://github.com/coreyhaines31/marketingskills) · [LottieFiles motion-design](https://github.com/lottiefiles/motion-design-skill) · [Vercel agent-skills](https://github.com/vercel-labs/agent-skills) · [Anthropic knowledge-work-plugins](https://github.com/anthropics/knowledge-work-plugins)
- [skills.sh](https://www.skills.sh/101-skills/skills) · [Lista de skills de agentes](https://raw.githubusercontent.com/heilcheng/awesome-agent-skills/main/README.md)
