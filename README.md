# Luminia Content Engine

Sistema autónomo que publica dos vídeos verticales al día en Instagram, TikTok y Facebook para [Luminia](https://www.luminiadesign.com): ideas, una web nueva para cada vídeo, guion, voz, edición, publicación, avisos de mensajes por Telegram y aprendizaje semanal.

El encargo completo está en [docs/prompt-maestro.md](docs/prompt-maestro.md). Se construye por fases.

## Estado

| Fase | Estado |
| --- | --- |
| 1. Redes sociales, avisos y bot | Hecha (pendiente: respuestas automáticas por un fallo de Meta) |
| 2. Marca y verificación | Hecha (faltan claves de ElevenLabs, Pexels y Claude) |
| 3. Agentes y skills | Pendiente |
| 4. Webs | Pendiente |
| 5. Vídeo | Pendiente |
| 6. Publicación | Pendiente |
| 7. Aprendizaje | Pendiente |
| 8. Solidez | Pendiente |

## Estructura (fase 1)

- `docs/conexion-redes.md`: guía para conectar cada red, paso a paso.
- `perfiles/`: textos de los perfiles, respuestas automáticas y gráficos.
- `worker/`: Cloudflare Worker con webhooks de Meta, sondeo de respaldo, avisos y panel de Telegram.
- `scripts/`: verificación de conexiones, tokens y subida de secretos.
- `brand/logo/`: logotipos de Luminia.
- `docs/decisiones/`: decisiones y cambios respecto al prompt.

## Claves

Nunca en el repositorio. Copia `.env.ejemplo` como `.env`, rellénalo siguiendo `docs/conexion-redes.md` y ejecuta `npm run verificar`.
