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

## Referencias (no son skills)

| Recurso | Carpeta | Repositorio | Commit | Licencia | Uso |
| --- | --- | --- | --- | --- | --- |
| awesome-design-md | `references/design-md/` (134 marcas) | VoltAgent/awesome-design-md | `f263c872e7ca1d41581cfee762df0017ce9018cc` | MIT | Aprender oficio (espaciado, jerarquía, ritmo). Nunca reproducir la identidad de una marca real |

## Candidatas pendientes

| Skill | Repositorio | Commit revisado | Cuándo |
| --- | --- | --- | --- |
| hyperframes (+ hyperframes-cli, media-use) | heygen-com/hyperframes | `529233546147571119dc28a5a8d733bc97ec0278` | Se instala solo si HyperFrames gana la comparativa de la fase 5 |

## Notas de seguridad de la revisión

- **impeccable:** `scripts/impeccable` es un lanzador que, la primera vez, descarga el motor binario desde las *releases* de `github.com/pbakaus/impeccable` y verifica su SHA-256 contra `scripts/engine-checksums.txt` del propio commit fijado. No se instalan los *hooks* que propone el repositorio.
- **design-taste-frontend:** sus scripts levantan un servidor solo en `127.0.0.1` y abren Chrome sin interfaz para comprobar páginas. Trae fotos con licencia (Wikimedia) y una búsqueda en Wikimedia: **los agentes no deben usarlas**; las imágenes salen solo de Pixabay (o Pexels) con licencia registrada, según el prompt maestro.
- **remotion-\*:** solo documentación y ejemplos. Se descartaron `remotion-maps`, `remotion-studio`, `remotion-upgrade`, `remotion-interactivity`, `remotion-markup`, `remotion-docs`, `remotion-saas` (crear apps, no vídeos SaaS) y `remotion-license` (puede abrir pagos).
