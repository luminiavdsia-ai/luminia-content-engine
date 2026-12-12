# Conexión de las redes (fase 1)

Guía para conectar Instagram, Facebook, TikTok y Telegram con el sistema. Los pasos marcados con **Tú** solo los puede hacer Luminia porque piden iniciar sesión, aceptar permisos o verificar la empresa. El resto lo hacen los scripts del repositorio.

Comprobado contra la documentación oficial el 12 de diciembre de 2026 (Graph API v27.0). Si una pantalla ha cambiado, avisa y se actualiza esta guía.

## Cómo se guardan las claves

Las claves nunca se escriben en el chat ni en el código.

1. Copia `.env.ejemplo` como `.env` en la raíz del repositorio (`.env` está en `.gitignore` y nunca se sube).
2. Pega cada clave en su línea a medida que la consigas.
3. `scripts/verificar-conexiones.mjs` comprueba cada una contra su API y te dice cuál falla.
4. `scripts/subir-secretos.sh` copia las claves a GitHub Secrets y a los secretos del Worker de Cloudflare.

## 0. Herramientas del ordenador (una vez)

**Tú**, en la app Terminal (pide la contraseña del Mac):

```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

Después Claude Code instala Node.js, la CLI de GitHub y Wrangler. Solo hacen falta para montar el sistema: una vez desplegado, nada se ejecuta en tu ordenador.

## 1. GitHub

1. **Tú:** crea una cuenta en github.com si no la tienes.
2. **Tú:** en la Terminal, `gh auth login` (GitHub.com, HTTPS, iniciar sesión con el navegador).
3. Claude Code crea el repositorio privado `luminia-content-engine` y sube el código.

## 2. Telegram (bot de avisos)

1. **Tú:** abre Telegram, busca **@BotFather** (con la marca azul de verificado) y envía `/newbot`.
2. Nombre del bot: `Luminia Avisos`. Usuario: uno libre que termine en `bot`, por ejemplo `luminia_avisos_bot`.
3. BotFather responde con un token. Pégalo en `.env` como `TELEGRAM_BOT_TOKEN`.
4. **Tú:** abre el chat con tu bot y envía `/start`.
5. Ejecuta `node scripts/telegram-chat-id.mjs`: lee tu mensaje y escribe `TELEGRAM_CHAT_ID` en `.env`. El bot solo obedecerá a ese chat.

## 3. Instagram

### 3.1 Cuenta profesional

1. **Tú:** en la app de Instagram, Perfil > menú > Tipo de cuenta y herramientas > Cambiar a cuenta profesional > **Empresa**.
2. Categoría: «Diseñador de sitios web» (o «Servicio de diseño web» si aparece así).
3. Conecta la página de Facebook de Luminia cuando lo pregunte (la crearás en el paso 4 si aún no existe). No es obligatorio para la API, pero unifica la bandeja de mensajes en Meta Business Suite.

### 3.2 App de Meta (Instagram API con Unified Login)

Las apps nuevas ya no pueden usar «Instagram Login»: se usa **Unified Login** (`graph.facebook.com`).

1. **Tú:** https://developers.facebook.com/apps > **Create App** > nombre `Luminia Content Engine` > caso de uso **Manage messaging & content on Instagram**.
2. **App settings > Basic:** **App ID** → `META_APP_ID`; **App secret** (Show) → `META_APP_SECRET`.
3. **Use cases > Instagram > Customize > API setup with Unified login:**
   - **Create new configuration** > **Use this configuration**. Redirect URL: `https://www.luminiadesign.com/` > **Save**.
   - **Add account** > `luminia_design` como **Instagram Tester**.
   - En instagram.com (ordenador): **Configuración > Permisos de sitios web > Apps y sitios web > Invitaciones de prueba** > aceptar.
   - Vuelve al panel > **Generate token** > inicia sesión, elige el portfolio y la cuenta > copia el token (solo se muestra una vez) → `INSTAGRAM_TOKEN`.
4. En la app de Instagram: **Configuración > Mensajes y respuestas a historias > Herramientas conectadas > Permitir acceso a los mensajes** activado.
5. El script de verificación rellena `INSTAGRAM_USER_ID` y dice si el token caduca.

### 3.3 Webhooks de Instagram

Tras desplegar el Worker: **Webhooks** de la app > objeto **Instagram** > Callback URL `https://luminia-avisos.luminiavdsia.workers.dev/meta/webhook`, Verify token = `META_VERIFY_TOKEN` > **Verify and save** > suscribir `messages` y `comments`. Lo hacen `node scripts/configurar-webhooks-meta.mjs instagram` y `node scripts/suscribir-instagram.mjs`, sin tocar el panel.

## 4. Facebook

1. **Tú:** si no existe, crea la página de Luminia desde facebook.com/pages/create con los textos de `perfiles/facebook.md`.
2. En la misma app de Meta, **Añadir caso de uso > Gestionar todo en tu página** (Pages API). Añade también **Messenger** si aparece como caso de uso aparte.
3. Abre el **Explorador de la API Graph** (developers.facebook.com/tools/explorer), elige la app y pide un token de usuario con estos permisos: `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`, `pages_manage_metadata`, `pages_messaging` y `pages_read_user_content`. Acepta la ventana de permisos marcando solo la página de Luminia.
4. Copia ese token (dura una hora) y ejecuta `node scripts/meta-token-pagina.mjs <token>`. El script lo cambia por uno de larga duración, obtiene el token de la página, que no caduca, y escribe `FACEBOOK_PAGE_ID` y `FACEBOOK_PAGE_TOKEN` en `.env`.
5. Tras desplegar el Worker, en **Webhooks** del producto Páginas usa la misma URL y token de verificación y suscríbete a `messages` y `feed`. El script `scripts/suscribir-pagina.mjs` activa la suscripción de la página.
6. Cuando todo funcione, pasa la app a modo **Publicado (Live)** en la parte superior del panel. Meta solo entrega webhooks reales a apps publicadas. Te pedirá una URL de política de privacidad: usa https://www.luminiadesign.com/legal/privacidad.

## 5. TikTok (vía Buffer)

1. **Tú:** en la app de TikTok, Ajustes > Cuenta > **Cambiar a cuenta de empresa**. Categoría: «Servicios profesionales» o la más cercana a diseño web.
2. **Tú:** crea una cuenta gratuita en buffer.com y conecta el canal de TikTok (inicio de sesión en TikTok y aceptar permisos).
3. **Tú:** en publish.buffer.com > Ajustes > **API**, crea una clave personal y pégala en `BUFFER_API_KEY`.
4. El script de verificación localiza el canal de TikTok y guarda su identificador en `BUFFER_TIKTOK_CHANNEL_ID`.

Los mensajes directos de TikTok no pueden reenviarse a Telegram desde España: la API de mensajería de TikTok no funciona con cuentas del Espacio Económico Europeo. Los atiendes con las notificaciones de la app de TikTok. Esta restricción se revisa cada tres meses.

## 6. Cloudflare

1. **Tú:** crea una cuenta gratuita en dash.cloudflare.com.
2. En **Workers y Pages**, elige un subdominio `workers.dev` (por ejemplo `luminia`).
3. **Mi perfil > Tokens de API > Crear token > plantilla «Editar Cloudflare Workers»**. Cuenta: la tuya. Zonas: ninguna necesaria. Copia el token a `CLOUDFLARE_API_TOKEN`.
4. Copia el **ID de cuenta** (columna derecha de la página de inicio de Workers) a `CLOUDFLARE_ACCOUNT_ID`.

## 7. Despliegue y verificación

Claude Code ejecuta, en este orden:

```bash
node scripts/verificar-conexiones.mjs
```

```bash
bash scripts/subir-secretos.sh
```

```bash
cd worker && npx wrangler deploy
```

```bash
node scripts/telegram-webhook.mjs
```

Después vuelves a Meta para los pasos 3.3 y 4.5, y se hace la prueba final: un mensaje por Instagram y otro por Facebook deben llegar a Telegram en menos de 5 minutos, sin duplicados.

## Lo que no se puede automatizar

- Configurar las respuestas automáticas de Meta Business Suite: se hace a mano con los textos de `perfiles/respuestas-automaticas.md`.
- Subir la foto de perfil, la portada y los destacados: están listos en `perfiles/graficos/`.
- Respuestas automáticas de TikTok: solo para cuentas con acceso avanzado y empresa verificada. Ver `perfiles/tiktok.md`.
