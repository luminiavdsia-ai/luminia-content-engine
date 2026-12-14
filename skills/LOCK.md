# Skills de terceros fijadas

Cada skill se leyó entera antes de activarla (SKILL.md, referencias y scripts). Se instalaron copiando la carpeta de la skill desde el commit indicado, que es lo mismo que hace `npx skills add`, pero permite fijar la versión y revisarla antes. Para actualizar una skill: volver a leerla, cambiar el commit aquí y anotar el motivo.

| Skill | Carpeta | Repositorio | Commit | Versión | Licencia | Fecha | Motivo |
| --- | --- | --- | --- | --- | --- | --- | --- |
| impeccable | `.claude/skills/impeccable` | pbakaus/impeccable (oficial; `ourslyio/impeccable` es un fork) | `d5d8b7526ed8818e8715ae446ed60dc3d949c900` | 4.13.8 (motor 0.1.42) | Apache-2.0 | 2026-12-12 | Diseño, crítica y auditoría (`detect`, `critique`, `audit`) para `disenador-web` y `critico-diseno` |
| design-taste-frontend | `.claude/skills/design-taste-frontend` | Leonxlnx/taste-skill (`skills/taste-skill`) | `952435f63acece7d2fcb4b4d3c1786c1c43603e0` | 2.5.1 | MIT | 2026-12-12 | Criterio anti-plantilla para webs de empresa; comprobador en navegador |
| frontend-design | `.claude/skills/frontend-design` | anthropics/skills (`skills/frontend-design`) | `c82f95bc9d46711013adb11f692bcd915f559ce0` | — | Apache-2.0 | 2026-12-12 | Dirección estética y tipografía para `disenador-web` |
| remotion-best-practices | `.claude/skills/remotion-best-practices` | remotion-dev/skills | `95b307d6c8b2de01548b5c8f8a1e396c18c83bbd` | 4.0.549 | Sin archivo de licencia; Remotion las publica para uso con agentes | 2026-12-12 | Enrutador de buenas prácticas de Remotion para `director-video` |
| remotion-create | `.claude/skills/remotion-create` | remotion-dev/skills | igual | 4.0.549 | igual | 2026-12-12 | Crear composiciones |
| remotion-render | `.claude/skills/remotion-render` | remotion-dev/skills | igual | 4.0.549 | igual | 2026-12-12 | Renderizado |
| remotion-captions | `.claude/skills/remotion-captions` | remotion-dev/skills | igual | 4.0.549 | igual | 2026-12-12 | Subtítulos palabra a palabra |
| remotion-multimedia | `.claude/skills/remotion-multimedia` | remotion-dev/skills | igual | 4.0.549 | igual | 2026-12-12 | Audio y vídeo con Mediabunny |
| remotion-elements | `.claude/skills/remotion-elements` | remotion-dev/skills | igual | 4.0.549 | igual | 2026-12-12 | Componentes reutilizables (títulos, fondos, estilos de subtítulos) |
| viral-hooks | `.claude/skills/viral-hooks` | vyralcontent/content-skills | `349e495d97029a3e6303a7510e3f39c73f36d8fe` | 0.1.0 | MIT | 2026-12-12 | Ganchos en tres capas (visual, voz y texto) para `guionista`. **Modificada:** se quitó la sección que promociona Vyral |
| viral-captions-and-ctas | `.claude/skills/viral-captions-and-ctas` | vyralcontent/content-skills | igual | 0.1.0 | MIT | 2026-12-12 | Pies, texto en pantalla, hashtags y llamadas sin cebos de interacción para `guionista`. **Modificada:** igual |
| viral-short-form-ideas | `.claude/skills/viral-short-form-ideas` | vyralcontent/content-skills | igual | 0.1.0 | MIT | 2026-12-12 | Pilares, matrices de contenido y ángulos para `estratega`. **Modificada:** igual |
| social | `.claude/skills/social` | coreyhaines31/marketingskills | `64d38bd2457a813a7c8db1f2f7d0a0cd87bdecb1` | 2.7.1 | MIT | 2026-12-12 | Estrategia orgánica por red (Instagram, TikTok y Facebook) para `estratega`. Lee `.agents/product-marketing.md` |
| motion-design | `.claude/skills/motion-design` | LottieFiles/motion-design-skill | `d77a9fc8cb371cab1ba5420df5bfd232cd14c9bb` | 1.0.0 | MIT | 2026-12-12 | Tiempos, curvas, coreografía y principios de Disney para `director-video`. **Modificada:** se quitó la derivación al servicio de exportación de LottieFiles |
| web-design-guidelines | `.claude/skills/web-design-guidelines` | vercel-labs/agent-skills | `18e8440f8e9eebe072fe1617bf19af957e942a97` | 1.1.0 | Sin archivo de licencia (Vercel la publica para agentes) | 2026-12-12 | Reglas de interfaz (accesibilidad, foco, formularios, rendimiento) sobre el código de la web, para `critico-diseno`. Reglas incluidas en la skill, sin descargas |
| accessibility-review | `.claude/skills/accessibility-review` | anthropics/knowledge-work-plugins (`design/skills`) | `ac1fedc80c3113d3e2dee55b7c5a17ff887d0c25` | — | Apache-2.0 | 2026-12-12 | Auditoría WCAG 2.1 AA para `critico-diseno`. **Modificada:** se quitaron referencias a conectores que no existen aquí |

| ui-ux-pro-max | `.claude/skills/ui-ux-pro-max` | nextlevelbuilder/ui-ux-pro-max-skill | `a1f412b42178` | — | MIT | 2026-12-12 | Base de estilos, 194 paletas por tipo de negocio, 74 parejas tipográficas y presets de GSAP para variar cada web (`disenador-web`, según el caso). Scripts de búsqueda en Python sin red; se quitaron sus pruebas |
| unslop | `.claude/skills/unslop` | heydamir/unslop | `896748a3220f` | — | CC-BY-4.0 (se mantiene el crédito a Damir Sokolovsky) | 2026-12-12 | Pasada final contra el aspecto de web hecha con IA (`disenador-web`) y auditoría (`critico-diseno`). Su script `snapshot.mjs` solo usa Playwright en local |
| humanizer | `.claude/skills/humanizer` | blader/humanizer | `a32f24407364` | 4.0.0 | MIT | 2026-12-12 | Quitar rastros de texto escrito por IA en guiones y pies (`guionista`). Se quitaron archivos de otros agentes (OpenAI, paquete) |
| cinetic | `.claude/skills/cinetic` (+ kit copiado a `pelicula/`) | Leonxlnx/cinetic | `95252313ff82` | — | MIT | 2026-12-14 | Motor de vídeo: método de dirección, kit de Remotion, biblioteca de movimientos, comprobaciones y sonido con licencia (`director-video`) |
| video-shotcraft | `references/video-shotcraft/` (solo referencia) | Vincentwei1021/video-shotcraft | `16e66b021d9d` | — | Apache-2.0 | 2026-12-14 | Fichas de plano para variar encuadres. No se instala como skill |
| copywriting | `.claude/skills/copywriting` | coreyhaines31/marketingskills | `64d38bd2457a813a7c8db1f2f7d0a0cd87bdecb1` | — | MIT | 2026-12-12 | Titulares y textos de venta de las webs ficticias (`disenador-web`, según el caso) |

## Referencias (no son skills)

| Recurso | Carpeta | Repositorio | Commit | Licencia | Uso |
| --- | --- | --- | --- | --- | --- |
| awesome-design-md | `references/design-md/` (134 marcas) | VoltAgent/awesome-design-md | `f263c872e7ca1d41581cfee762df0017ce9018cc` | MIT | Aprender oficio (espaciado, jerarquía, ritmo). Nunca reproducir la identidad de una marca real |

## Candidatas pendientes

| Skill | Repositorio | Commit revisado | Cuándo |
| --- | --- | --- | --- |
| hyperframes (+ hyperframes-cli, media-use) | heygen-com/hyperframes | `529233546147571119dc28a5a8d733bc97ec0278` | Descartada en la fase 5: gasta más tokens que Remotion + Cinetic (ver `docs/decisiones/0005-motor-de-video.md`) |
| brag (+ brag-slim) | latent-spaces/brag | `06379432a924` | Descartada en la fase 5: depende de HyperFrames |
| diagram-design | cathrynlavery/diagram-design | `bf8074d0449c` | Diagramas editoriales para escenas del formato «el detalle que vende» (por ejemplo, el proceso en 5 pasos). Fase 5 si hace falta |

## Notas de seguridad de la revisión

- **impeccable:** `scripts/impeccable` es un lanzador que, la primera vez, descarga el motor binario desde las *releases* de `github.com/pbakaus/impeccable` y verifica su SHA-256 contra `scripts/engine-checksums.txt` del propio commit fijado. No se instalan los *hooks* que propone el repositorio.
- **design-taste-frontend:** sus scripts levantan un servidor solo en `127.0.0.1` y abren Chrome sin interfaz para comprobar páginas. Trae fotos con licencia (Wikimedia) y una búsqueda en Wikimedia: **los agentes no deben usarlas**; las imágenes salen solo de Pixabay (o Pexels) con licencia registrada, según el prompt maestro.
- **remotion-\*:** solo documentación y ejemplos. Se descartaron `remotion-maps`, `remotion-studio`, `remotion-upgrade`, `remotion-interactivity`, `remotion-markup`, `remotion-docs`, `remotion-saas` (crear apps, no vídeos SaaS) y `remotion-license` (puede abrir pagos).
