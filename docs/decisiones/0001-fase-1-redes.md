# 0001 · Fase 1: redes, avisos y bot

Fecha: 12 de diciembre de 2026.

## Comprobado en la documentación vigente

- **Graph API v26.0** es la versión actual que usan los ejemplos de Meta. Se fija en `worker/wrangler.toml` (`GRAPH_VERSION`) y en `scripts/lib/env.mjs`.
- **Instagram con inicio de sesión de Instagram** usa `graph.instagram.com` y tokens de usuario de Instagram. Los webhooks de este tipo de app se configuran en el panel de la app, no con `subscribed_fields`. El campo `messages` necesita `instagram_business_basic` e `instagram_business_manage_messages`.
- **Firma de webhooks:** cabecera `X-Hub-Signature-256` (`sha256=` + HMAC-SHA256 del cuerpo crudo). Las apps de Instagram con inicio de sesión de Instagram tienen su propia clave secreta, distinta de la de la app de Meta. El Worker acepta cualquiera de las dos.
- **Páginas de Facebook:** suscripción con `POST /{page-id}/subscribed_apps` y `subscribed_fields=messages,feed,...`; necesita `pages_messaging` y `pages_manage_metadata`. Si los webhooks fallan durante mucho tiempo, Meta da de baja la suscripción: el control diario de la fase 8 debe comprobarla.
- **Problema conocido:** hay desarrolladores con acceso estándar que no reciben el webhook `messages` de mensajes reales aunque la API de conversaciones sí los ve. Por eso el Worker sondea la API de conversaciones cada 5 minutos.
- **Buffer:** API GraphQL en `https://api.buffer.com` con clave personal (`Authorization: Bearer`). Canales con `channels(input: { organizationId })`. Las peticiones que cambian algo (crear publicaciones) se harán en la fase 6.

## Decisiones

1. **Un solo disparador cron (`*/5 * * * *`)** en el Worker. La cuenta gratuita admite 5; se reservan para más adelante. El Worker reparte el trabajo internamente (sondeo, renovación del token y, en la fase 6, disparo de Instagram a la hora exacta).
2. **Escrituras en KV acotadas:** una escritura por mensaje avisado, la marca de sondeo como mucho una vez por hora y red (48 al día), y las alertas de error como mucho una cada 6 horas. Muy por debajo de 1.000 al día.
3. **Sin duplicados entre webhook y sondeo:** ambos usan el identificador del mensaje (`mid`) como clave `visto:` con 7 días de vida. El sondeo deja un minuto de margen para que el webhook llegue primero.
4. **El Worker renueva el token de Instagram** cada 7 días y guarda el nuevo en KV. Pendiente para la fase 6: cómo obtiene GitHub Actions el token vigente para publicar. Como la publicación de Instagram la lanzará el propio Worker, la opción preferida es que el Worker publique en Instagram directamente o que el flujo de GitHub pida el token al Worker por un endpoint autenticado.
5. **Claves solo en `.env` local** (ignorado por git) y, de ahí, a GitHub Secrets y a los secretos del Worker con `scripts/subir-secretos.sh`. Nunca en el chat ni en el código.
6. **Comandos `/cola`, `/vetar` e `/informe`** responden que estarán disponibles en las fases 6 y 7. `/pausa` y `/reanudar` ya guardan el estado en KV.
7. **Precio en perfiles:** «desde 600 € + IVA», igual que la web. En la web, 600 € es el precio de partida de una landing page.

## Confirmado por Luminia (12 de diciembre de 2026)

- Usuarios: Instagram @luminia_design, TikTok @luminiadesign, página de Facebook «Luminia» (URL por confirmar).
- No se muestra dirección en ningún perfil: Luminia trabaja en remoto, sin atención presencial. Si una plataforma lo exige, solo «Zamora».
- Trabajan con negocios de toda España por videollamada.
- Tiene cuenta de GitHub. Buffer y Cloudflare: hay que crearlas.
- TikTok se queda como cuenta personal: TikTok pide un identificador fiscal de empresa para cambiarla. Buffer afirma en buffer.com/TikTok que admite cuentas personales (su centro de ayuda aún dice que solo de empresa); se comprueba al conectar. Sin enlace en la biografía hasta los 1.000 seguidores.

## Despliegue (12 de diciembre de 2026)

- Worker en `https://luminia-avisos.luminiavdsia.workers.dev`, con cron cada 5 minutos y KV `ESTADO`.
- TikTok personal conectado a Buffer sin problemas.
- Desde la red de Luminia, `*.workers.dev` no responde (también otros Workers ajenos), aunque el DNS resuelve. Es casi seguro el bloqueo de IP de Cloudflare que aplican operadores españoles durante los partidos de LaLiga. No afecta al sistema (Meta y Telegram llaman desde fuera de España), pero las pruebas locales del Worker deben hacerse fuera de esos horarios o comprobando `getWebhookInfo` de Telegram.

## Cambio: Instagram API con Unified Login (12 de diciembre de 2026)

Meta ya no deja configurar «Instagram API with Instagram Login» en apps nuevas; el panel solo ofrece **Unified Login** y **Facebook Login**. Se adopta Unified Login (la vía donde Meta lanza las novedades):

- Host `graph.facebook.com`, versión **v27.0**, y el ID de la cuenta (`/me/assigned_instagram_accounts`) en lugar de `/me`.
- Token de usuario del sistema de integración empresarial, generado en el panel. Que caduque depende de la configuración: el script de verificación lo muestra. Se elimina la renovación semanal del Worker (era para tokens de Instagram Login).
- Credenciales: las de la app de Meta. Ya no hacen falta `INSTAGRAM_APP_ID` ni `INSTAGRAM_APP_SECRET`; los webhooks se firman con `META_APP_SECRET`.
- Webhooks en el objeto **Instagram** de la app y suscripción con `POST graph.facebook.com/{ig-user-id}/subscribed_apps` (`scripts/suscribir-instagram.mjs`).
- Con acceso estándar basta para cuentas con rol en la app (Luminia como Instagram Tester).

Fuente: https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/migration-guide

## Perfiles y respuestas automáticas (12 de diciembre de 2026)

- Biografía de Instagram publicada (sin ubicación, como pidió Luminia). El enlace solo se edita desde el móvil; se mantiene luminiadesign.com.
- Facebook: descripción larga publicada por API; la presentación corta ya incluía el precio y se mantiene.
- Imágenes de perfil: no se cambian; Luminia ya usa el mismo logotipo en las tres redes. Los gráficos de `perfiles/graficos/` quedan como opción.
- **Respuestas automáticas de Meta Business Suite: bloqueadas por un error del servidor de Meta** (`biz_inbox_automation_rule_mutation` → `field_exception`, código 1675030), incluso con el texto de ejemplo y solo con Instagram. Reintentar más tarde o desde la app móvil de Meta Business Suite. Alternativa: que el Worker responda por API, pero con acceso estándar solo puede escribir a cuentas con rol en la app; para clientes reales haría falta acceso avanzado (revisión de Meta).
