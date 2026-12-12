# Skills: elegidas, descartadas y candidatas

Fecha: 12 de diciembre de 2026. Las versiones fijadas están en `skills/LOCK.md`.

## Cómo se asignan las skills a cada agente

Claude Code admite un campo `skills:` en el frontmatter de los subagentes, que precarga el contenido de esas skills al arrancar. Hay informes de 2026 de que la precarga no siempre se aplica, así que cada agente lleva además en su prompt las rutas exactas de sus skills, la orden de leer su carpeta `propias/` y la prohibición de usar las demás.

| Agente | Modelo | Skills |
| --- | --- | --- |
| `estratega` | sonnet | luminia-marca, formatos-y-ganchos, cta-luminia |
| `disenador-web` | opus | luminia-marca, registro-variedad, impeccable, design-taste-frontend, frontend-design, copy-es |
| `critico-diseno` | opus | luminia-marca, impeccable |
| `director-video` | sonnet | luminia-marca, sistema-movimiento-luminia, remotion-best-practices, remotion-create, remotion-captions, remotion-elements |
| `guionista` | sonnet | luminia-marca, voz-elevenlabs, copy-es, cta-luminia |
| `revisor-final` | sonnet | checklist-publicacion |

Se añadió `copy-es` al `disenador-web` (no estaba en el prompt) porque escribe todos los textos de las webs y deben seguir las mismas normas de español. `remotion-render` y `remotion-multimedia` no se asignan a ningún agente: los usan los scripts de render y audio, que se escriben con ellas en la fase 5.

## Descartadas

| Skill | Motivo |
| --- | --- |
| `ourslyio/impeccable` | Fork con 3 estrellas del repositorio oficial `pbakaus/impeccable` |
| `remotion-maps`, `remotion-studio`, `remotion-upgrade`, `remotion-interactivity`, `remotion-markup`, `remotion-docs` | No aportan a vídeos verticales de webs |
| `remotion-saas` | Sirve para construir apps con Remotion, no para vídeos de estilo SaaS |
| `remotion-license` | Puede abrir el pago de licencias; Luminia usa la licencia gratuita |
| Fotos y búsqueda en Wikimedia de `design-taste-frontend` | El prompt exige imágenes de Pixabay o Pexels con licencia registrada |
| `vercel-react-best-practices` | Las webs son HTML estático, no React |

## Candidatas a probar con un caso real

Se prueban en la fase 4 (webs) o 5 (vídeo) contra una versión sin la skill, y solo se adoptan si mejoran el resultado de forma medible (puntuación del crítico, retención, tiempo de agente).

| Skill | Repositorio | Para qué | Fase |
| --- | --- | --- | --- |
| hyperframes, hyperframes-cli, media-use | heygen-com/hyperframes | Motor alternativo de vídeo | 5 (comparativa) |
| motion-doctrine, captions-overlay | heygen-com/hyperframes (`.claude/skills`) | Doctrina de movimiento y subtítulos superpuestos; útiles incluso con Remotion | 5 |
| copywriting | coreyhaines31/marketingskills | Copy de conversión para guiones y pies | 5 |
| top-design | catálogo de skills.sh | Diseño web de gama alta | 4 |

## Fuentes

- [Subagentes de Claude Code](https://code.claude.com/docs/en/subagents.md) · [Informe sobre la precarga de skills](https://claudeissues.com/issue/67251-bug-agent-skills-frontmatter-field-does-not-inject-skill-content-at-startup)
- [skills.sh](https://www.skills.sh/101-skills/skills) · [Lista de skills de agentes](https://raw.githubusercontent.com/heilcheng/awesome-agent-skills/main/README.md)
