# Luminia Content Engine

Sistema autónomo que publica dos vídeos verticales al día en Instagram, TikTok y Facebook para [Luminia](https://www.luminiadesign.com): ideas, una web nueva para cada vídeo, guion, voz, edición, publicación, avisos de mensajes por Telegram y aprendizaje semanal.

El encargo completo está en [docs/prompt-maestro.md](docs/prompt-maestro.md). Se construye por fases.

## Estado

| Fase | Estado |
| --- | --- |
| 1. Redes sociales, avisos y bot | Hecha (pendiente: respuestas automáticas; **Meta bloqueó la cuenta de desarrollador el 14-12 y hay que confirmarla**) |
| 2. Marca y verificación | Hecha |
| 3. Agentes y skills | Hecha |
| 4. Webs | Hecha (2 aprobadas, 1 descartada) |
| 5. Vídeo | Hecha (motor `anuncio/`, ver `docs/como-se-hace-un-video.md`) |
| 6. Publicación | En curso |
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

## Planeta Luminia

Un planeta de hexágonos donde cada agente y script tiene su casita y se le ve trabajar en directo. No gasta tokens: lee los archivos del proyecto y, con `gh`, la rama `planeta` (latidos que deja la producción en GitHub) y los flujos de Actions.

```bash
node scripts/planeta.mjs
```

Abre http://localhost:4330 (o `?demo` para ver todas las animaciones). Cuando alguien necesita tus manos, saca el plátano-teléfono.

