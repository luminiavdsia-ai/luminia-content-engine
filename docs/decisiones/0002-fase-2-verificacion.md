# 0002 · Fase 2: verificación del stack

Fecha: 12 de diciembre de 2026. Contraste del prompt maestro con la documentación vigente. Cada punto dice qué cambia en el sistema.

## Cambios respecto al prompt

| Pieza | Lo que decía el prompt | Lo que dice la documentación hoy | Decisión |
| --- | --- | --- | --- |
| Instagram | Instagram API con inicio de sesión de Instagram (`graph.instagram.com`, token de 60 días) | Las apps nuevas ya no pueden usarla; solo **Unified Login** (`graph.facebook.com`, token de usuario del sistema) | Hecho en la fase 1. Token sin caducidad. Ver [0001](0001-fase-1-redes.md) |
| Publicación de Reels en Instagram | Subida reanudable a `rupload.facebook.com` | Igual: contenedor `POST /{ig-id}/media` con `upload_type=resumable` y `media_type=REELS`, subida a `rupload.facebook.com/ig-api-upload/{versión}/{contenedor}`, después `media_publish`. Requiere Facebook Login for Business, que es lo que usa Unified Login | Sin cambios. Host `graph.facebook.com` |
| Reels de Facebook | `video_state=SCHEDULED` + `scheduled_publish_time` | Igual. La hora debe estar entre 10 minutos y unos 29 días en el futuro. Límite: 30 Reels por API cada 24 h | Programar con al menos 30 min de margen |
| TikTok vía Buffer | Plan gratuito, 10 publicaciones programadas por canal, 600 peticiones/día | API GraphQL en `https://api.buffer.com`. Vídeo: subir antes a `https://uploads.buffer.com` (protocolo tus; un solo envío hasta 100 MB, máximo 1 GB) y adjuntar el `id` del recurso en `createPost`. Plan gratuito: 1 clave, 150 peticiones/15 min, 600/24 h y **1.000 cada 30 días por canal** (con un solo canal, 1.000) | Presupuesto: unas 5 peticiones por vídeo, unas 300 al mes. Sin sondeos innecesarios. **La clave necesita los permisos `assets:write` y `assets:read`**: se comprueba en la fase 6 y, si faltan, Luminia crea otra clave con esos permisos |
| TikTok, publicación automática | Buffer publica en abierto | Buffer ofrece publicación automática o por notificación. Su página actual dice que acepta cuentas personales; una página antigua dice que solo de empresa. La cuenta personal de Luminia conectó sin problemas | En la fase 6, comprobar con un vídeo de prueba que se publica solo. Si Buffer obliga a notificación, se avisa por Telegram y se replantea |
| GitHub Actions | Repos privados: 12 $ al mes (unos 2.000 min de Linux) | La documentación oficial sigue hablando de 2.000 minutos al mes en el plan gratuito; solo blogs de terceros hablan de un fondo en dólares desde octubre de 2026 | Se mide en minutos; el informe de costes lee el consumo real de la API de facturación |
| Claude en GitHub Actions | `CLAUDE_CODE_OAUTH_TOKEN` con `claude setup-token`, consume la suscripción | Confirmado en la documentación oficial (planes Pro, Max, Ultra, Team y Enterprise). El token va ligado a la suscripción de quien lo genera. Un cambio a un fondo de créditos aparte se anunció y se pausó en junio de 2026 (fuente secundaria) | Se mantiene. Medir tokens por ejecución desde el primer día |
| Remotion | Gratis hasta 3 personas, automatización incluida | Confirmado: licencia gratuita para particulares y empresas de hasta 3 empleados, sin pago por render. Aviso: los términos cambiarán con Remotion 5.0 | Fijar la versión 4.x y revisar la licencia antes de actualizar a la 5 |
| HyperFrames | Apache 2.0 | Confirmado. Incluye skills para agentes (`npx skills add heygen-com/hyperframes`). Renderizado local gratis | Sin cambios; comparativa en la fase 5 |
| ElevenLabs | `eleven_v3` frente a `eleven_multilingual_v2` | `eleven_v3` ya es estable y existe **Eleven v4**, el modelo más expresivo. El endpoint `with-timestamps` acepta `model_id`; no está confirmado qué modelos devuelven marcas de tiempo | En la calibración de la fase 5 se prueban v4, v3 y multilingual v2, y se comprueba `with-timestamps` con cada uno antes de elegir |
| Cloudflare Workers | 100.000 peticiones/día, 5 cron, 1.000 escrituras KV/día | Confirmado. Además: 10 ms de CPU por ejecución de cron y 50 subpeticiones por invocación en el plan gratuito | El cron de 5 min hace pocas subpeticiones (2 sondeos); el disparo de Instagram de la fase 6 debe delegar el trabajo pesado en GitHub Actions |
| Pexels | 200 peticiones/hora y 20.000/mes | Confirmado. Se pide enlazar a Pexels; el límite se puede ampliar gratis si se cumplen sus requisitos | Registrar autor y URL de cada foto en el registro de licencias |
| Música (Pixabay) | Biblioteca propia con licencia comercial | Uso en redes permitido sin atribución, pero algunas pistas están registradas en Content ID (icono de escudo) y pueden provocar reclamaciones | Evitar pistas con escudo; guardar enlace, nombre de archivo y certificado de licencia de cada pista |
| Analítica con UTM | Medir visitas por red con UTM | **La web de Luminia no tiene analítica ni cookies** | Las UTM se mantienen en los enlaces, pero no se pueden medir hasta que Luminia instale una analítica. El aprendizaje semanal usa solo estadísticas de las redes |
| Respuestas automáticas de Meta | Configurar en Meta Business Suite | Al guardar da `field_exception` en el servidor de Meta. Causas posibles según foros: otra herramienta ocupa el «hueco» de respuesta automática, la página en modo ausente o el asistente de IA de Meta (Meta Business Agent) activo, que pausa las automatizaciones | Reintentar; si sigue fallando, desactivar el asistente de IA de Meta y comprobar la calidad de la página. Pendiente de la fase 1 |

## Nombres y repositorios a revisar en la fase 3

- El prompt cita Impeccable como `pbakaus/impeccable` en el comando de instalación y como `ourslyio/impeccable` en las fuentes. Confirmar cuál es el repositorio oficial antes de instalar.
- Taste Skill: `Leonxlnx/taste-skill`. Remotion: `remotion-dev/skills`. awesome-design-md: `voltagent/awesome-design-md`.

## Fuentes

- [Licencia de Remotion](https://cdn.jsdelivr.net/npm/remotion@4.0.545/LICENSE.md) · [Precios de Remotion](https://remotion.dev/pricing) · [FAQ de la licencia](https://www.remotion.dev/docs/license/faq.md)
- [HyperFrames](https://github.com/heygen-com/hyperframes)
- [Claude Code en GitHub Actions](https://code.claude.com/docs/en/github-actions.md)
- [Facturación de GitHub Actions](https://docs.github.com/en/billing/concepts/product-billing/github-actions) · [Cambio de precios de enero de 2026](https://github.blog/changelog/2025-12-16-coming-soon-simpler-pricing-and-a-better-experience-for-GitHub-Actions/)
- [ElevenLabs: modelos](https://elevenlabs.io/docs/overview/models.mdx) · [Voz con marcas de tiempo](https://elevenlabs.io/docs/api-reference/text-to-speech/convert-with-timestamps/llms.txt) · [Eleven v3 estable y v4](https://elevenlabs.io/blog/eleven-v3)
- [Buffer: vídeo](https://developers.buffer.com/examples/create-video-post.md) · [Buffer: subida de archivos](https://developers.buffer.com/guides/hosting-media.md) · [Buffer: límites](https://developers.buffer.com/guides/api-limits.md) · [Buffer y TikTok](https://buffer.com/TikTok) · [Ayuda de Buffer sobre TikTok](https://support.buffer.com/articles/using-tiktok-with-buffer-oGEroY9Of2)
- [Instagram: subidas reanudables](https://developers.facebook.com/documentation/instagram-platform/content-publishing/resumable-uploads) · [Reels de Facebook](https://developers.facebook.com/docs/video-api/guides/reels-publishing) · [video_reels](https://developers.facebook.com/docs/graph-api/reference/page/video_reels)
- [Límites de Workers](https://developers.cloudflare.com/workers/platform/limits) · [Límites de KV](https://developers.cloudflare.com/kv/platform/limits)
- [Documentación de la API de Pexels](https://www.pexels.com/api/documentation/) · [FAQ de Pixabay](https://pixabay.com/service/faq/)
- [Foro de ManyChat sobre conflictos de respuesta automática](https://community.manychat.com/general-q-a-43/my-instagram-automation-isn-t-working-11036)
