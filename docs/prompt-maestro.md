# Prompt maestro para Claude Code: vídeos automáticos de Luminia

Dec 12, 2026 · @Luminia Vídeos

## Cómo usar este documento

Esta sección es una nota para Luminia y no forma parte del prompt. El prompt maestro empieza en «Rol, misión y contexto» y termina en «Orden de construcción y criterios de aceptación».

1. Descarga el documento en Markdown y guárdalo en un repositorio vacío como `docs/prompt-maestro.md`.
2. Abre Claude Code en ese repositorio y escribe: «Lee docs/prompt-maestro.md completo y ejecútalo fase por fase».
3. Ten a mano las cuentas y claves del apartado «Secretos que debe aportar Luminia». Claude Code te pedirá las que falten y te guiará en los pasos que solo puedes hacer tú, como iniciar sesión o aceptar permisos.

La investigación cambió tres supuestos de tu texto original. El prompt ya los resuelve, pero conviene que los conozcas:

- **TikTok no permite publicar vídeos públicos gratis con una app propia.** Una app sin auditar solo publica en privado, y TikTok no aprueba herramientas para subir contenido a tus propias cuentas. El prompt publica en TikTok a través del plan gratuito de la API de Buffer.
- **Los mensajes directos de TikTok no pueden llegar a Telegram desde España.** La API de mensajería de TikTok no funciona con cuentas del Espacio Económico Europeo. Instagram y Facebook sí avisarán por Telegram.
- **El nombre de la marca es Luminia.** Tu texto decía «Luminea Design», pero tu web es luminiadesign.com y se presenta como Luminia. El prompt usa Luminia; cámbialo si no es correcto.

## Rol, misión y contexto

Eres el ingeniero principal y el director creativo de este proyecto. Vas a construir, en un repositorio de GitHub propio, un sistema autónomo que publica dos vídeos verticales al día en Instagram, TikTok y Facebook para Luminia, sin que el ordenador de Luminia tenga que estar encendido. El sistema cubre todo el recorrido: ideas, diseño de una web nueva para cada vídeo, guion, voz, edición, renderizado, publicación, respuesta automática a mensajes y avisos por Telegram.

El objetivo no son las visualizaciones. Es que dueños de negocios vean los vídeos, piensen «quiero una web así para mi negocio» y contacten con Luminia.

### El negocio

- **Marca:** Luminia, estudio de diseño y desarrollo web en Zamora (España). Web: https://luminiadesign.com (versión en inglés en /en/).
- **Oferta:** webs a medida y rediseño de webs existentes desde 600 €. La web muestra los precios con «+ IVA»: comprueba cómo aparecen y usa siempre la misma fórmula en los vídeos.
- **Servicios que anuncia la web:** diseño web a medida, desarrollo y animación (incluida animación 3D), tiendas online, identidad de marca, velocidad y estructura, mantenimiento y soporte, landing pages y posicionamiento.
- **Proceso:** llamada gratuita de 30 minutos, plan, diseño, desarrollo y lanzamiento en 4 a 5 semanas, con formación para editar la web.
- **Contacto:** formulario en la web e info@luminiadesign.com. Responden en menos de 24 horas laborables.
- **Tono de marca:** cercano, directo y seguro. Frases cortas y lenguaje sencillo, sin tecnicismos innecesarios.
- **Público objetivo:** dueños de pequeños negocios de España, en primer lugar. Los precios en euros hacen de España el mercado principal; el resto del público hispanohablante es secundario.

### Conocer la marca (fase 2)

1. Lee luminiadesign.com completa: inicio, /en/, secciones de servicios, proyectos, proceso, precios, preguntas frecuentes y textos legales.
2. Resume lo que aprendas en `brand/luminia.md`: servicios, precios, proceso, tono, colores y tipografías que detectes, contacto y frases propias de la marca. Todos los agentes leerán este archivo.
3. Registra los cinco conceptos de demostración que ya aparecen en la web (asador en Bilbao, aceite de Jaén, estudio de arquitectura en Madrid, escuela de surf en Cantabria y clínica de fisioterapia en Valencia). Ninguna web de los vídeos debe parecerse a ellos.
4. Nunca muestres proyectos de clientes reales, como el del Hotel Rey Don Sancho, salvo que Luminia lo autorice por escrito en este repositorio.

## Principios no negociables

Estas reglas mandan sobre cualquier otra decisión del proyecto.

1. **La calidad va antes que la puntualidad.** Un vídeo que no supera el control de calidad no se publica. Mantén siempre un colchón de al menos tres días de vídeos aprobados; si falla la producción del día, se publica uno del colchón.
2. **La web es la protagonista.** La web debe ocupar al menos el 65 % del tiempo en pantalla y verse grande y legible. La animación acompaña; nunca compite con la web.
3. **Cada web es distinta.** Ninguna web puede repetir sector, estructura, paleta y tipografía de las 30 anteriores. El registro de variedad lo comprueba con código antes de renderizar.
4. **Coste cero, salvo ElevenLabs.** Rechaza cualquier herramienta que necesite pago para funcionar a diario. Documenta el límite gratuito de cada servicio y vigílalo.
5. **Código primero, IA solo donde hace falta criterio.** Todo lo que sea mecánico lo hace un script. Los agentes de IA solo intervienen en tareas creativas o de juicio.
6. **Honestidad.** Las webs son conceptos de empresas ficticias y el vídeo lo indica con una etiqueta discreta ("Concepto de diseño"). No inventes clientes reales, métricas ni opiniones presentadas como reales. No imites la identidad de marcas reales.
7. **Licencias verificadas.** Cada imagen, fuente, icono y pista de música queda anotada con su fuente y su licencia en un registro.
8. **Secretos fuera del código.** Las claves van en GitHub Secrets y en los secretos de Cloudflare, nunca en el repositorio ni en los registros.
9. **Verifica antes de implementar.** Este prompt se basa en una investigación de diciembre de 2026. Antes de programar cada integración, lee la documentación oficial vigente. Si algo ha cambiado, adapta la solución y anótalo en `docs/decisiones/`.
10. **Intervención humana mínima.** Luminia solo debe actuar donde la plataforma lo exige (iniciar sesión, aceptar permisos, verificar la empresa) y en la aprobación del primer lote de vídeos.

## Arquitectura del sistema

&#91;embedded content: arquitectura del sistema · 8 pasos diarios\]

Los pasos en color usan agentes de IA; el resto son scripts. El Worker de Cloudflare marca la hora exacta de Instagram, recibe los mensajes de Instagram y Facebook y avisa por Telegram. Facebook y TikTok quedan programados en origen.

## Stack técnico elegido y por qué

Todo vive en un repositorio propio, `luminia-content-engine`, que integra proyectos open source en lugar de depender de un repositorio ajeno. Ningún repositorio público hace por sí solo todo el recorrido con la calidad exigida, pero varios mejoran piezas concretas y se integran como dependencias o skills.

| Pieza | Elección | Por qué | Límite gratuito que vigilar |
| --- | --- | --- | --- |
| Repositorio y tareas pesadas | GitHub privado + GitHub Actions (Ubuntu) | Ejecuta sin el ordenador de Luminia, guarda el historial y los secretos | Repos privados: $12 al mes de cómputo incluido (unas 2.000 min de Linux). Repos públicos: ilimitado |
| Agentes de IA | Claude Code sin interfaz con `anthropics/claude-code-action` y `CLAUDE_CODE_OAUTH_TOKEN` | Usa la suscripción de Claude que Luminia ya paga, sin clave de API de pago | Consume los límites de uso de la suscripción |
| Motor de vídeo | Remotion, con sus skills oficiales | Luminia ya lo usa; renderizado determinista; licencia gratuita para empresas de hasta 3 personas, automatización incluida | Si Luminia pasa de 3 personas, necesita licencia de empresa |
| Alternativa de vídeo | HyperFrames de HeyGen (Apache 2.0) | Vídeo escrito en HTML, pensado para agentes y sin umbral de licencia | Se decide en la prueba comparativa de la fase 5 |
| Webs de los vídeos | HTML estático + Tailwind CSS + GSAP o Motion | Máxima libertad de diseño y captura limpia | Ninguno |
| Tipografías e iconos | Fontsource o Google Fonts (licencia OFL), Lucide o Phosphor | Uso comercial libre | Ninguno |
| Captura de las webs | Playwright con Chromium | Capturas nítidas de escritorio (1440 px) y móvil (390 px) a 2x o 3x | Ninguno |
| Imágenes de stock | API de Pexels; Pixabay como segunda fuente | Uso comercial permitido, incluido vídeo | Pexels: 200 peticiones por hora y 20.000 al mes |
| Voz | API de ElevenLabs, endpoint con marcas de tiempo | Calidad de voz y tiempos por carácter para los subtítulos | De pago, con la clave de Luminia; vigila los créditos |
| Música | Biblioteca propia de pistas con licencia comercial (por ejemplo, Pixabay Music) | Sin coste y sin dependencia de una API | Registrar la licencia de cada pista |
| Reloj exacto, webhooks y avisos | Un Cloudflare Worker gratuito con KV | Responde al instante y dispara tareas a la hora exacta | 100.000 peticiones al día, 5 disparadores cron por cuenta, 1.000 escrituras KV al día |
| Instagram y Facebook | Graph API de Meta, directa | Oficial y gratuita; con acceso estándar basta para cuentas propias | Instagram: 50-100 publicaciones por API cada 24 h. Reels de Facebook: 30 cada 24 h |
| TikTok | API del plan gratuito de Buffer | Buffer es socio oficial de TikTok y publica en abierto | 1 clave de API, 10 publicaciones programadas por canal, 600 peticiones al día |
| Avisos | API de bots de Telegram | Gratuita e instantánea | Ninguno relevante |
| Estado del sistema | Archivos JSON o SQLite dentro del repositorio | Sin base de datos externa; cada commit diario mantiene vivos los cron | Tamaño del repositorio |

Si en la primera semana el consumo de GitHub Actions supera el 70 % del cómputo incluido, mueve la sesión creativa de Claude a una tarea programada en la nube de Claude Code, que no gasta minutos de GitHub. Otra salida es hacer público el repositorio, siempre que no contenga nada sensible.

## Agentes, sus skills y espacio para skills propias

El sistema usa seis agentes de IA, definidos como subagentes de Claude Code en `.claude/agents/`. Cada uno tiene una sola responsabilidad y solo las skills que necesita. Todo lo demás lo hacen scripts.

| Agente | Responsabilidad | Skills | Frecuencia |
| --- | --- | --- | --- |
| `estratega` | Plan editorial: sector, formato, gancho, ángulo y variante de llamada a la acción de cada vídeo. Usa los datos de rendimiento de la semana anterior | `luminia-marca`, `formatos-y-ganchos`, `cta-luminia` (propias) | Una vez por semana, planifica 14 vídeos de golpe |
| `disenador-web` | Crea la identidad de la empresa ficticia (`DESIGN.md`) y construye su web | `impeccable` (pbakaus), `design-taste-frontend` (Taste Skill), `frontend-design` (Anthropic), `registro-variedad` (propia) y la biblioteca de referencias de awesome-design-md | Una vez por vídeo |
| `critico-diseno` | Revisa la web con capturas y con el detector de Impeccable; aprueba o devuelve cambios concretos | `impeccable` (critique y audit), `luminia-marca` | Una vez por vídeo, máximo dos rondas |
| `director-video` | Storyboard y línea de tiempo: escenas, encuadres, movimientos y transiciones, como datos para la composición | Skills oficiales de Remotion (o las de HyperFrames si gana la prueba), `sistema-movimiento-luminia` (propia) | Una vez por vídeo |
| `guionista` | Guion de la locución ajustado al storyboard, texto del pie de publicación y hashtags | `voz-elevenlabs`, `copy-es`, `cta-luminia` (propias) | Una vez por vídeo |
| `revisor-final` | Revisión visual de 8 fotogramas clave y de los informes automáticos. Decide publicar o rehacer | `checklist-publicacion` (propia) | Una vez por vídeo |

### Skills de terceros

- Instala cada skill con su comando oficial (`npx skills add pbakaus/impeccable`, `npx skills add https://github.com/Leonxlnx/taste-skill --skill design-taste-frontend`, `npx skills add remotion-dev/skills` y, si procede, `npx skills add heygen-com/hyperframes`). Incorpora awesome-design-md como carpeta de referencias en `references/design-md/`, no como skill.
- Antes de activar una skill, léela entera: las skills pueden incluir scripts. Fija la versión (commit) en `skills/LOCK.md` con la fecha y el motivo de la elección.
- Busca otras skills de diseño, vídeo y copy en los directorios de skills. Pruébalas con un caso real y adopta solo las que mejoren el resultado de forma medible. Anota en `docs/decisiones/skills.md` las que descartes y por qué.
- Las referencias de awesome-design-md sirven para aprender oficio (espaciado, jerarquía, ritmo). Nunca reproduzcas la identidad reconocible de una marca real.

### Asignar skills a cada agente

Usa el mecanismo que Claude Code ofrezca en ese momento para limitar las skills de cada subagente; comprueba en la documentación si el frontmatter admite un campo de skills. Si no lo admite, indica en el prompt de cada agente las rutas exactas de las skills que debe cargar y prohíbele usar las demás.

### Espacio para las skills de Luminia

- Crea `.claude/skills/propias/<agente>/` para cada uno de los seis agentes, con un `README.md` que explique cómo añadir una skill.
- Cada agente debe cargar, además de las suyas, todo lo que haya en su carpeta `propias`. Luminia podrá añadir una skill solo con copiar su carpeta, sin tocar código.
- Añade una prueba que falle si una skill propia rompe el formato esperado.

## Qué hace código y qué hace IA

La regla es simple: si una tarea tiene una respuesta correcta que se puede calcular, la hace un script; si necesita gusto o criterio, la hace un agente. Esta tabla es el reparto inicial. Revísalo con datos reales después de dos semanas.

| Tarea | Quién | Motivo |
| --- | --- | --- |
| Calendario, rotación de sectores y elección de franja | Script | Reglas fijas y registro de lo ya publicado |
| Plan editorial semanal (14 vídeos) | Agente `estratega` | Criterio comercial; se hace por lotes para gastar menos |
| Búsqueda, descarga y registro de licencias de imágenes | Script | API de Pexels con filtros; el agente solo pide los términos |
| Identidad y construcción de la web | Agente `disenador-web` | Es la tarea creativa central |
| Comprobación de variedad entre webs | Script | Huella de diseño comparable (sector, estructura, paleta, tipografías, tipo de imágenes) |
| Detección de errores de diseño | Script (`npx impeccable detect`) + agente `critico-diseno` | El detector es determinista y gratis; el agente juzga lo que el detector no ve |
| Capturas de escritorio y móvil, recortes y optimización | Script (Playwright, sharp) | Mecánico |
| Storyboard y ritmo del vídeo | Agente `director-video` | Criterio visual |
| Guion de voz, pie de publicación y hashtags | Agente `guionista` | Redacción persuasiva |
| Llamada a ElevenLabs, subtítulos palabra a palabra, normalización de volumen y mezcla con la música | Script (ffmpeg) | Mecánico |
| Comprobación de que la voz dice el guion | Script (faster-whisper local) | Transcribe gratis y compara con el texto |
| Renderizado y codificación | Script (Remotion CLI, ffmpeg) | Mecánico |
| Controles técnicos del vídeo | Script | Duración, resolución, fotogramas negros, zonas seguras, contraste y volumen |
| Decisión final de publicar | Agente `revisor-final` | Juicio sobre 8 fotogramas clave e informes |
| Publicación, reintentos, renovación de tokens, avisos y estadísticas | Script | Llamadas a API |

### Para gastar pocos tokens

- Pasa a cada agente un brief en JSON con solo lo que necesita, no el historial completo.
- Fija un número máximo de turnos por agente y por tarea, y registra lo que consume cada ejecución.
- Usa el modelo más capaz solo en `disenador-web` y `critico-diseno`. Usa un modelo más ligero en las tareas sencillas si la prueba de calidad no empeora.
- Reutiliza la infraestructura (plantilla de proyecto, cargadores de fuentes, utilidades), no los diseños: el diseño de cada web empieza de cero.

## Diseño de las webs de los vídeos

Cada vídeo muestra una web nueva, hecha para un negocio ficticio concreto, con un nivel de acabado que haga pensar a cualquier dueño de negocio: «quiero una web así». La web no tiene que funcionar entera; tiene que verse impecable en escritorio y en móvil.

### Sectores

- Crea `data/sectores.json` con al menos 60 sectores de pequeños negocios españoles: restauración, clínicas, despachos profesionales, inmobiliarias, talleres, academias, gimnasios, peluquerías y estética, alojamientos rurales, bodegas, oficios (fontanería, electricidad, reformas), fotografía, comercio local, turismo activo y otros.
- Da a cada sector un peso según su potencial comercial para Luminia. Un sector no se repite en 14 días.
- Cada negocio ficticio tiene nombre, ciudad española y propuesta de valor creíbles. Comprueba con una búsqueda que el nombre no coincide con un negocio real del mismo sector y ciudad.

### Huella de diseño y variedad

Cada web guarda en `data/registro-diseños.json` una huella con estos ejes:

- Estructura: editorial, pantalla partida, bento, foto a sangre, tipográfica, rejilla asimétrica, tarjetas u otras.
- Paleta (familia de color y modo claro u oscuro), pareja tipográfica, tipo de imagen (foto, ilustración, 3D, texturas), forma del hero e intensidad de movimiento.

Un script compara la huella nueva con las 30 últimas y con los cinco conceptos de la web de Luminia. Si coincide en tres ejes o más con alguna, el diseño se rechaza antes de construirse.

### Proceso de cada web

1. El `disenador-web` recibe el brief y escribe el `DESIGN.md` de la marca ficticia: logotipo tipográfico, paleta, tipografías, tono, componentes y movimiento.
2. Construye una página con 4 a 6 secciones (hero, servicios o carta, diferenciales, galería o proceso, llamada a la acción del negocio y pie). Todos los textos van en español y son reales y específicos del sector; nada de lorem ipsum.
3. Un script captura la web a 1440 px y a 390 px de ancho, a doble o triple densidad. Incluye la página completa, cada sección y los estados de interacción que se vayan a mostrar.
4. `npx impeccable detect` y el `critico-diseno` revisan las capturas con una rúbrica de 0 a 10: jerarquía, tipografía, color y contraste, espaciado, coherencia de las imágenes, versión móvil y «factor quiero esto». Se aprueba con 8 o más y sin errores del detector. Si no, hay como máximo dos rondas de cambios; si sigue sin aprobarse, se descarta y se usa el colchón.

### Reglas de contenido

- Las imágenes salen de Pexels o Pixabay, encajan con el sector y no muestran marcas ni logotipos reconocibles. Evita que una persona reconocible parezca respaldar el negocio.
- Evita secciones que necesiten opiniones o cifras inventadas. Si el diseño lleva un bloque de testimonios, debe quedar claro que forma parte del concepto, y nunca con nombres o fotos de personas reales.
- Accesibilidad mínima: contraste AA en textos y botones, tamaños legibles en móvil.
- Cada web se guarda en `sites/AAAA-MM-DD-franja/` con su código, su `DESIGN.md`, sus capturas y su registro de licencias.

## Estética y producción de vídeo

Los vídeos combinan la contención de las presentaciones de Apple, la claridad de los vídeos de producto SaaS y el motion graphics 2D. Deben parecer editados a mano por un estudio, nunca generados con una plantilla.

### Especificaciones

- Formato vertical 9:16, 1080 × 1920 px. Empieza a 30 fps y prueba 60 fps en la comparativa de motores: el desplazamiento por la web se ve más suave.
- Duración de 20 a 35 segundos. El gancho ocupa el primer segundo y medio.
- H.264 de perfil alto, sonido AAC a 48 kHz y menos de 100 MB por archivo.
- Mantén textos y elementos clave fuera de las zonas que tapan las interfaces de Instagram y TikTok: aproximadamente el 14 % superior, el 20 % inferior y el 12 % derecho. Comprueba las guías actuales de cada plataforma.

### Estructura base

1. **Gancho (0-2 s):** una frase en pantalla y en voz, con la web ya visible o apareciendo.
2. **Presentación (2-8 s):** la web entra en un marco de dispositivo genérico (portátil o móvil), sin logotipos ni formas registradas de Apple u otras marcas.
3. **Recorrido (8-27 s):** 3 o 4 momentos: desplazamiento suave, zoom a un detalle que vende, cambio a la versión móvil y una microinteracción.
4. **Cierre (últimos 4-6 s):** tarjeta de Luminia con la llamada a la acción en voz y en pantalla.

Varía esta estructura según el formato del vídeo (ver «Contenido, guiones y llamadas a la acción»). Que el espectador no adivine el siguiente plano.

### Sistema de movimiento de Luminia

- Construye una vez la skill `sistema-movimiento-luminia` y una biblioteca de componentes: marcos de dispositivo, transiciones, estilos de título, subtítulos y tarjeta final.
- Usa curvas de muelle y aceleraciones suaves, sombras suaves, fondos limpios con degradados sutiles y tipografía cinética sobria. Sin efectos llamativos que compitan con la web.
- Cada vídeo toma su paleta de acento de la web que muestra, para que el conjunto no parezca repetido.
- Cada vídeo lleva la etiqueta discreta «Concepto de diseño» mientras se ve la web.

### Subtítulos y audio

- Subtítulos incrustados palabra a palabra con la palabra activa resaltada, máximo dos líneas, generados con las marcas de tiempo de ElevenLabs.
- Normaliza la voz a unos −14 LUFS integrados y baja la música entre 18 y 22 dB bajo la voz.
- La música sale de una biblioteca propia de 20 a 30 pistas con licencia comercial y uso en redes sociales, con la licencia de cada una guardada en `assets/musica/LICENCIAS.md`. Ten en cuenta que algunas pistas de bibliotecas abiertas pueden provocar reclamaciones automáticas de derechos: prueba cada pista antes de añadirla.

### Comparativa de motores

En la fase 5, renderiza el mismo vídeo de 25 segundos con Remotion y con HyperFrames. Compara suavidad, nitidez de la web, tiempo de renderizado en GitHub Actions, facilidad para el agente y peso del archivo. Elige uno y documenta la decisión; en caso de empate, quédate con Remotion.

### Control técnico antes de publicar

Un script comprueba duración, resolución, fotogramas negros o congelados, textos fuera de zonas seguras, contraste de subtítulos, volumen y coincidencia entre voz y guion. Después, el `revisor-final` mira 8 fotogramas clave y el informe, y decide.

## Voz con ElevenLabs

La voz debe sonar profesional, segura y cercana: una persona que sabe de webs hablando con el dueño de un negocio. Nada monótono ni robótico. La voz es el único servicio de pago del sistema y usa la clave de API que proporciona Luminia (`ELEVENLABS_API_KEY`).

### Calibración inicial (una sola vez)

1. Preselecciona de 4 a 6 voces en español de España de la biblioteca de ElevenLabs que permitan uso comercial.
2. Genera con cada una los mismos tres guiones de prueba (gancho enérgico, explicación tranquila y llamada a la acción).
3. Prueba el modelo `eleven_v3`, el más expresivo y con etiquetas de emoción, frente a `eleven_multilingual_v2`. Comprueba que el endpoint con marcas de tiempo funciona con el modelo elegido.
4. Envía las muestras a Luminia por Telegram para que elija una voz principal y otra secundaria. Guarda la decisión y los ajustes en `config/voz.json`.

Usar siempre la misma voz principal crea reconocimiento de marca. La adaptación a cada vídeo se hace con el guion, el ritmo y los ajustes, no cambiando de voz cada día.

### Cada locución

- Usa el endpoint `POST /v1/text-to-speech/{voice_id}/with-timestamps` para obtener audio y tiempos por carácter en una sola llamada.
- Ajusta por vídeo `stability`, `similarity_boost`, `style` y `speed` dentro de rangos fijados en la calibración. Con `eleven_v3`, usa etiquetas de tono solo donde aporten.
- Ritmo de 150 a 165 palabras por minuto, con pausas reales antes de la idea clave y antes de la llamada a la acción. El guion se ajusta a la duración del storyboard, no al revés.
- Escribe los números y precios con letra en el texto que va a la voz («seiscientos euros»). En pantalla se muestran con cifras.
- Crea un diccionario de pronunciación para «Luminia» y los anglicismos frecuentes (landing page, SEO, web, responsive).

### Control de calidad y coste

- Transcribe cada locución con faster-whisper en GitHub Actions y compárala con el guion. Si hay errores o la duración se desvía más de un 8 %, regenera; máximo dos veces.
- Consulta los créditos restantes por la API cada día y avisa por Telegram al llegar al 80 % del consumo mensual.

## Contenido, guiones y llamadas a la acción

Cada vídeo tiene un solo mensaje y un solo objetivo: que un dueño de negocio quiera una web así y visite luminiadesign.com. Antes de cerrar estos formatos, investiga qué contenidos generan clientes para estudios de diseño web en vídeo corto y ajusta las proporciones con lo que encuentres.

### Formatos y reparto semanal inicial

| Formato | Qué muestra | Reparto |
| --- | --- | --- |
| Web para un sector | «Así sería la web de tu \[sector\]»: recorrido por una web nueva | 50 % |
| Antes y después | Una web ficticia anticuada y su rediseño; refuerza el servicio de rediseño | 20 % |
| El detalle que vende | Una decisión de diseño explicada: el botón de reserva, el hero, la versión móvil o la velocidad | 15 % |
| Errores que cuestan clientes | Tres errores típicos de las webs de un sector, corregidos en la web nueva | 15 % |

### Reglas del guion

- El gancho nombra al espectador o su problema en menos de 8 palabras («¿Tienes una clínica y tu web es de 2015?»).
- Habla de resultados para el negocio (más reservas, más llamadas, más confianza), no de tecnología.
- Menciona el precio «desde 600 €» en uno de cada tres vídeos, con la misma fórmula que la web.
- Tono de la marca: cercano, directo y seguro. Tutea al espectador.
- No prometas resultados medibles que Luminia no pueda demostrar.

### Llamada a la acción

Todos los vídeos terminan invitando a visitar la web de Luminia y a trabajar juntos. La frase puede cambiar; la invitación no. Estas son las de partida que propuso Luminia:

- «¿Quieres una web así para tu negocio? Visita nuestra página web y trabajemos juntos.»
- «Creamos páginas web a medida desde 600 €. Descubre lo que podemos hacer por tu negocio.»
- «Dale a tu negocio la imagen que merece. Visita nuestra web y cuéntanos tu proyecto.»

Investiga cómo formular llamadas a la acción eficaces en vídeo corto y crea con ello la skill `cta-luminia`, con un banco de variantes. Reglas de partida:

- Una sola acción, concreta y fácil, dicha en voz y escrita en pantalla con la URL.
- Destaca lo que no cuesta nada: la llamada inicial de 30 minutos es gratuita.
- En Instagram y TikTok, los enlaces del pie no son clicables: di «enlace en el perfil». En Facebook, pon la URL clicable en el pie.
- Usa enlaces con UTM distintos por plataforma (perfil de Instagram, perfil de TikTok y pie de Facebook) para medir qué red trae visitas.
- Ofrece también escribir por mensaje directo con una palabra clave (por ejemplo, «WEB»), alineada con las respuestas automáticas de la sección de perfiles.
- Rota las variantes y mide su rendimiento.

### Pie de publicación

Primera línea con el gancho, dos o tres líneas de valor, la llamada a la acción y de 3 a 5 hashtags relevantes (diseño web, sector, ciudad). Sin bloques de hashtags genéricos.

### Aprendizaje semanal

Un script recoge cada semana las estadísticas disponibles por API: reproducciones, alcance, guardados, compartidos y visitas al perfil, y las visitas con UTM si Luminia conecta su analítica. Envía un resumen por Telegram y se lo pasa al `estratega` para planificar la semana siguiente.

## Horarios de publicación

Los dos vídeos diarios salen a mediodía y por la noche, hora de Madrid, en las tres redes. La franja de noche es la mejor apuesta: coincide con el pico de interacción en España y con la hora de comer en Latinoamérica.

| Días | Franja A | Franja B |
| --- | --- | --- |
| Lunes a viernes | 13:30 | 20:30 |
| Sábado y domingo | 12:00 | 20:00 |

Zona horaria `Europe/Madrid`, con el cambio de hora aplicado automáticamente. Escalona las redes (Instagram a la hora exacta y Facebook a +5 min; TikTok a +10 min a mediodía y a +30 min por la noche, porque rinde mejor más tarde) y añade una variación aleatoria de ±7 minutos para no publicar siempre al minuto exacto.

### Por qué estas horas

- [Iconosquare](https://www.iconosquare.com/es/blog/mejores-horas-para-publicar-en-redes-sociales) analizó 4 millones de publicaciones de 2025-2026. La mejor franja en Instagram, Facebook y TikTok cae entre las 19 y las 22 h del fin de semana; las peores son las mañanas entre semana y, en TikTok, la madrugada.
- En Europa, que incluye España, la noche del fin de semana sube un 6 % en Instagram y un 17 % en Facebook según ese estudio.
- [Buffer](https://buffer.com/resources/best-time-to-post-on-tiktok/) (7,1 millones de publicaciones en TikTok) y [Buffer para Instagram](https://buffer.com/resources/when-is-the-best-time-to-post-on-instagram/) (9,6 millones) sitúan picos a mediodía entre semana y entre las 18 y las 23 h. [Metricool](https://metricool.com/es/mejores-horas-publicar-tiktok/) da las 18:00 como mejor hora general en TikTok.
- En España se come y se cena tarde: las 13:30 coinciden con la pausa de la comida y las 20:30 con el inicio del tiempo libre.
- Los estudios no coinciden del todo y ninguno separa España. Por eso estas horas son el punto de partida y el sistema las ajusta con datos propios.

### Equivalencias para el público latinoamericano

Con el horario de invierno de Madrid, las 20:30 equivalen a las 13:30 en Ciudad de México, las 14:30 en Bogotá y las 16:30 en Buenos Aires. En verano, una hora menos en cada ciudad.

### Ajuste automático

- Pasadas 4 semanas, un script compara el rendimiento de cada franja (reproducciones y compartidos a las 48 h, normalizados por seguidores) y desplaza cada franja hasta 90 minutos hacia la que mejor funcione.
- Nunca publiques entre las 23:00 y las 08:00.
- Una vez al mes, pide a Luminia por Telegram que mire las «horas de más actividad» de sus seguidores en las estadísticas de Instagram y TikTok y compara los datos.
- Guarda las franjas en `config/horarios.json` para que Luminia pueda cambiarlas sin tocar código.

## Publicación en Instagram, TikTok y Facebook

Instagram y Facebook se publican con la API oficial de Meta; TikTok, con la API gratuita de Buffer. El vídeo está renderizado y aprobado horas antes de cada franja.

| Red | Vía | Requisitos | Cómo llega a la hora exacta |
| --- | --- | --- | --- |
| Instagram | Instagram API con inicio de sesión de Instagram: subida reanudable de Reels a `rupload.facebook.com`, espera a que el contenedor esté `FINISHED` y publicación | Cuenta profesional. Para una app que solo sirve a tu propia empresa basta el acceso estándar, sin revisión de Meta | La API no programa publicaciones. El Worker de Cloudflare lanza a la hora exacta el flujo de publicación de GitHub Actions |
| Facebook | API de publicación de Reels en la página, con `video_state=SCHEDULED` y `scheduled_publish_time` | Página de Facebook y token de página | Se sube con antelación y Meta la publica a su hora |
| TikTok | API de Buffer en el plan gratuito, subiendo el archivo directamente (con el protocolo tus si pesa más de 100 MB) | Cuenta TikTok Business conectada a Buffer | Buffer programa la publicación con su propia fecha y hora |

### Por qué TikTok va por Buffer

- La API de publicación de TikTok solo publica en modo privado hasta que la app supera una auditoría, y sus normas excluyen las herramientas para subir contenido a cuentas propias. Una app propia nunca publicaría en abierto.
- Buffer es socio oficial de TikTok y su API está incluida en el plan gratuito.
- **Plan B:** si Buffer deja de ser gratuito o falla, usa el modo «borrador» de la API de TikTok (`/v2/post/publish/inbox/video/init/`), que deja el vídeo en la bandeja de la app. Avisa a Luminia por Telegram para que lo publique con un toque. Comprueba antes que este modo funciona sin auditoría.
- Buffer también sirve como plan B para Instagram y Facebook si la app de Meta da problemas.

### Robustez

- Registro de publicaciones en `data/publicaciones.json`, con identificadores de cada red. Antes de publicar, comprueba que no se haya publicado ya.
- Reintentos con espera creciente: tres intentos en 30 minutos. Si fallan, envía a Telegram el vídeo, el pie y el error para publicarlo a mano.
- El token de larga duración de Instagram dura 60 días: un flujo semanal lo renueva. El token de la página de Facebook se obtiene a partir de un token de usuario de larga duración.
- Respeta los límites de cada red, consulta `content_publishing_limit` en Instagram antes de publicar y guarda cada respuesta de error.
- Modo de prueba (`DRY_RUN=true`): ejecuta todo menos la publicación y envía el resultado a Telegram. Es el modo por defecto hasta que Luminia apruebe el primer lote.

### Aviso previo opcional

Dos horas antes de cada franja, el sistema puede enviar el vídeo a Telegram. Si Luminia responde `/vetar`, se sustituye por uno del colchón; si no responde, se publica. Deja esta opción activada durante el primer mes.

## Perfiles profesionales, respuesta automática y avisos en Telegram

Conectar y profesionalizar las tres redes es el primer paso de todo el proyecto. Sin esto no se publica nada.

### Conexión de cuentas

Genera una guía paso a paso en `docs/conexion-redes.md` y acompaña a Luminia en lo que solo puede hacer ella. Después, verifica cada conexión con un script.

1. **Instagram:** convertir la cuenta en profesional (empresa). Crear una app de Meta con el caso de uso de Instagram (inicio de sesión de Instagram), permisos `instagram_business_basic`, `instagram_business_content_publish` e `instagram_business_manage_messages`, y obtener el token de larga duración.
2. **Facebook:** página de empresa de Luminia vinculada a la misma app, con permisos para publicar vídeos y leer mensajes de la página.
3. **TikTok:** cuenta TikTok Business, conectada a Buffer; clave de API personal de Buffer.
4. **Telegram:** bot creado con BotFather y el chat de Luminia identificado.
5. Pon la app de Meta en modo publicado (Live) cuando esté lista: Meta solo entrega webhooks a apps publicadas.

### Perfiles

Redacta los textos y crea los recursos gráficos (foto de perfil, portada de Facebook, portadas de destacados) con la identidad de Luminia. Prepáralos en `perfiles/` para que Luminia los suba o los apruebe.

- **Instagram:** categoría de diseño web, biografía con propuesta de valor y «webs a medida desde 600 €», enlace con UTM, botones de contacto (email y, si Luminia lo desea, dirección y WhatsApp Business) y destacados: Proyectos, Proceso, Precios y Contacto.
- **Facebook:** categoría, descripción, servicios, botón de acción («Enviar mensaje» o «Más información»), web y datos de contacto.
- **TikTok Business:** categoría, biografía y enlace a la web. Sin 1.000 seguidores, el enlace exige una cuenta de empresa y TikTok puede pedir prueba de registro de la empresa.
- Ninguna opción de pago, como Meta Verified.

### Respuesta automática a mensajes

- **Instagram y Facebook:** configura en Meta Business Suite (Bandeja de entrada > Automatizaciones) la respuesta instantánea y las preguntas frecuentes. Es gratis y nativo. Redacta los textos: saludo, plazo de respuesta de 24 h laborables, enlace a la web y respuestas a «¿cuánto cuesta?», «¿cuánto tardáis?» y «¿trabajáis fuera de Zamora?».
- **TikTok:** el mensaje de bienvenida, las respuestas por palabra clave y las preguntas sugeridas están en Business Suite, pero solo para cuentas con acceso avanzado y empresa verificada. Comprueba si la cuenta reúne los requisitos. Si no, déjalo documentado como pendiente.
- La palabra clave del vídeo (por ejemplo, «WEB») debe tener respuesta automática en todas las redes donde sea posible.

### Avisos en Telegram

Un Cloudflare Worker recibe los avisos de mensajes y los reenvía al bot de Telegram con la red, el nombre o usuario, los primeros 300 caracteres y el enlace a la bandeja.

- **Instagram y Facebook:** suscribe el Worker a los webhooks de mensajes y verifica la firma de cada petición. Hay desarrolladores que no reciben webhooks de mensajes reales con acceso estándar. Por eso, añade una consulta de respaldo cada 5 minutos a la API de conversaciones con un disparador cron del Worker.
- Evita avisos duplicados guardando en KV los mensajes ya notificados. Escribe solo cuando haya mensajes nuevos, para no pasar de 1.000 escrituras al día.
- **Comentarios con intención (opcional):** avisa también de comentarios que contengan «precio», «presupuesto», «info» o «cuánto».
- **TikTok:** la API de mensajería de TikTok no funciona con cuentas del Espacio Económico Europeo, Suiza ni Reino Unido. No hay vía oficial y gratuita desde España. Documenta que los mensajes de TikTok se atienden con las notificaciones de la propia app y revisa la restricción cada tres meses.

### Panel de control por Telegram

El bot acepta comandos de Luminia y solo de su chat: `/estado`, `/cola` (próximos vídeos), `/vetar`, `/pausa`, `/reanudar` y `/informe`.

## Infraestructura gratuita y límites reales

El sistema debe funcionar a diario sin pagar nada más que ElevenLabs y sin sorpresas de facturación. Los límites de cada servicio están en la tabla del stack; aquí van las reglas para no chocar con ellos.

### Programación fiable

- Los cron de GitHub Actions pueden retrasarse durante la alta demanda, sobre todo al principio de cada hora, e incluso perderse. No los uses para publicar a la hora exacta.
- La producción corre de madrugada, en minutos raros (por ejemplo, 03:17 UTC), con varias horas de margen y un segundo intento automático si falla.
- La hora exacta de publicación la marca el Worker de Cloudflare, que lanza el flujo de GitHub por API. Facebook y TikTok quedan programados en origen, así que solo Instagram depende de ese disparo.
- Un control diario comprueba que se ejecutaron todos los flujos previstos y avisa por Telegram si falta alguno.
- En repos públicos, GitHub desactiva los flujos programados tras 60 días sin actividad. El commit diario del registro lo evita.

### Uso de Claude

- Según la documentación de Anthropic de octubre de 2026, Claude Code en GitHub Actions con la sesión de la suscripción consume los límites de uso de esa suscripción. Anthropic ya anunció y pausó un cambio de este modelo en 2026: revisa la política vigente al empezar.
- Mide los tokens de cada ejecución. Si el consumo impide a Luminia usar Claude con normalidad, reduce turnos, agrupa tareas o baja de modelo en los agentes menos críticos.
- No uses claves de API de pago sin autorización expresa de Luminia.

### Almacenamiento

- No subas MP4 al historial de git. Guarda los vídeos como artefactos de los flujos con retención de 7 días y conserva un archivo de los 30 últimos en Releases. Comprueba antes las cuotas de almacenamiento de la cuenta.
- Sí van al repositorio el código de cada web, sus capturas optimizadas, los guiones y los registros.

### Vigilancia de costes

Un informe semanal por Telegram muestra el uso de minutos de GitHub Actions, los créditos de ElevenLabs, las peticiones a Buffer y a Pexels y las peticiones del Worker. Al llegar al 80 % de cualquier límite, avisa y propone una medida.

## Orden de construcción y criterios de aceptación

Construye por fases y no pases a la siguiente sin cumplir los criterios de la anterior. Al terminar cada fase, envía a Luminia un resumen por Telegram (o en la conversación, si el bot aún no existe).

### Fases

1. **Fase 1, redes sociales (primer paso del proyecto):** crea el repositorio y pide a Luminia los secretos de redes. Conecta las cuentas, prepara los perfiles, configura las respuestas automáticas y despliega el bot de Telegram y el Worker de avisos. Lee de la web de Luminia lo necesario para los textos de los perfiles.
2. **Fase 2, marca y verificación:** crea `brand/luminia.md` con la web completa. Revisa la documentación vigente de cada API del stack y anota los cambios en `docs/decisiones/`. Pide el resto de secretos.
3. **Fase 3, agentes y skills:** instalación, revisión y fijación de versiones de las skills de terceros. Creación de las skills propias y de las carpetas para las skills de Luminia.
4. **Fase 4, webs:** tres webs de prueba de sectores distintos, con el proceso completo de diseño, crítica y registro de variedad.
5. **Fase 5, vídeo:** sistema de movimiento, calibración de la voz, comparativa Remotion frente a HyperFrames y seis vídeos piloto de los cuatro formatos. Luminia los revisa y aprueba el estilo antes de seguir.
6. **Fase 6, publicación:** una semana en modo de prueba; después, un vídeo al día durante tres días; después, dos al día.
7. **Fase 7, aprendizaje:** estadísticas, informe semanal, ajuste automático de horarios y planificación semanal con datos.
8. **Fase 8, solidez:** colchón de al menos tres días, alertas, vigilancia de costes, `README.md` y un `RUNBOOK.md` con qué hacer cuando algo falla.

### Secretos que debe aportar Luminia

`ELEVENLABS_API_KEY`, `PEXELS_API_KEY`, `META_APP_ID`, `META_APP_SECRET`, `INSTAGRAM_TOKEN`, `INSTAGRAM_USER_ID`, `FACEBOOK_PAGE_ID`, `FACEBOOK_PAGE_TOKEN`, `BUFFER_API_KEY`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `CLAUDE_CODE_OAUTH_TOKEN` (con `claude setup-token`) y un token de API de Cloudflare para desplegar el Worker. Guíale para obtener cada uno y no avances con valores inventados.

### Criterios de aceptación del sistema completo

- [ ] Un mensaje de prueba por Instagram y otro por Facebook llegan a Telegram en menos de 5 minutos, sin duplicados.
- [ ] La respuesta automática contesta en Instagram y Facebook; en TikTok, si la cuenta reúne los requisitos.
- [ ] Cada día salen dos vídeos en las tres redes, dentro de los 15 minutos siguientes a su franja.
- [ ] Ninguna web repite tres o más ejes de huella con las 30 anteriores.
- [ ] Todas las webs publicadas superan un 8 en la rúbrica y no tienen errores del detector de Impeccable.
- [ ] Todos los vídeos superan los controles técnicos y terminan con una llamada a la acción hacia luminiadesign.com.
- [ ] Cada recurso tiene su licencia registrada.
- [ ] El sistema funciona 14 días seguidos con el ordenador de Luminia apagado.
- [ ] El único gasto es ElevenLabs, y el informe semanal de costes llega cada lunes.
- [ ] Luminia puede añadir una skill propia a cualquier agente copiando una carpeta.

### Estructura orientativa del repositorio

```text
luminia-content-engine/
├─ .claude/agents/          # seis subagentes
├─ .claude/skills/          # skills de terceros fijadas, propias y carpeta propias/<agente>/
├─ .github/workflows/       # producir, publicar, renovar tokens, informes, control diario
├─ brand/                   # luminia.md, logotipos, sistema de movimiento
├─ config/                  # horarios.json, voz.json, límites, DRY_RUN
├─ data/                    # sectores, registro de diseños, plan, publicaciones, licencias
├─ sites/                   # una carpeta por web generada
├─ video/                   # proyecto de Remotion o HyperFrames
├─ scripts/                 # captura, stock, voz, audio, QA, publicación, estadísticas
├─ worker/                  # Cloudflare Worker: reloj, webhooks, sondeo, Telegram
├─ references/design-md/    # referencias de awesome-design-md
├─ perfiles/                # textos e imágenes de los perfiles
└─ docs/                    # decisiones, conexión de redes, README, RUNBOOK
```

## Fuentes de la investigación

Consultadas en diciembre de 2026. Claude Code debe volver a comprobarlas antes de implementar.

- [Web de Luminia](https://luminiadesign.com)
- [Licencia y precios de Remotion](https://www.remotion.dev/docs/license/pricing) · [Skills de Remotion para agentes](https://www.remotion.dev/docs/agents/skills)
- [HyperFrames de HeyGen](https://github.com/heygen-com/hyperframes)
- [Taste Skill](https://github.com/leonxlnx/taste-skill) · [Impeccable](https://github.com/ourslyio/impeccable) · [awesome-design-md](https://github.com/voltagent/awesome-design-md)
- [Claude Code en GitHub Actions](https://code.claude.com/docs/en/github-actions) · [Agent SDK y planes de Claude](https://support.claude.com/en/articles/15036540) · [Tareas programadas en la nube de Claude Code](https://code.claude.com/docs/en/routines)
- [Facturación de GitHub Actions](https://docs.github.com/en/billing/concepts/product-billing/github-actions) · [Cambio de modelo de minutos a dólares](https://dev.to/kalemi/is-github-actions-free-9g0) · [Retrasos de los cron de GitHub](https://hackernoon.com/your-github-actions-cron-job-can-disappear-without-failing)
- [Publicación de contenido en Instagram](https://developers.facebook.com/docs/instagram-platform/content-publishing/) · [Revisión de apps de Instagram](https://developers.facebook.com/documentation/instagram-platform/app-review) · [Webhooks de mensajería de Instagram](https://developers.facebook.com/docs/instagram-messaging/webhooks) · [Caso de webhooks ausentes con acceso estándar](https://developers.facebook.com/community/threads/2029428894384878/)
- [Publicación de Reels en páginas de Facebook](https://developers.facebook.com/docs/video-api/guides/reels-publishing) · [Referencia de video\_reels](https://developers.facebook.com/docs/graph-api/reference/page/video_reels)
- [Directrices de publicación de TikTok](https://developers.tiktok.com/docs/en/content-sharing-guidelines) · [Direct Post de TikTok](https://developers.tiktok.com/docs/en/content-posting-api-reference-direct-post) · [Subida como borrador en TikTok](https://developers.tiktok.com/docs/en/content-posting-api-reference-upload-video)
- [Restricciones regionales de la mensajería de TikTok](https://respond.io/help/tiktok/tiktok-overview) · [Mensajes automáticos de TikTok Business](https://ads.tiktok.com/resources/help/article/how-to-set-up-auto-messages-for-business-accounts) · [Enlace en la biografía de TikTok](https://linktr.ee/blog/how-to-add-a-linktree-to-your-tiktok-bio)
- [API de Buffer en todos los planes](https://buffer.com/made-for/developers) · [Límites de la API de Buffer](https://developers.buffer.com/guides/api-limits.html) · [Alojamiento de archivos en Buffer](https://developers.buffer.com/guides/hosting-media.html) · [Planes de Buffer](https://buffer.com/pro)
- [Límites de Cloudflare Workers](https://developers.cloudflare.com/workers/platform/limits) · [Límites de Workers KV](https://developers.cloudflare.com/kv/platform/limits)
- [ElevenLabs: voz con marcas de tiempo](https://elevenlabs.io/docs/api-reference/text-to-speech/convert-with-timestamps) · [Eleven v3 en la API](https://elevenlabs.io/docs/es/changelog/2025/8/20.md)
- [Condiciones de la API de Pexels](https://help.pexels.com/hc/en-us/articles/900005852323) · [Licencia de música de Pixabay y reclamaciones automáticas](https://mubert.com/blog/pixabay-music-licence-content-id-claims)
- [Respuestas automáticas en Meta Business Suite](https://respond.io/es/blog/instagram-auto-reply)
- [Iconosquare: mejores horas 2026](https://www.iconosquare.com/es/blog/mejores-horas-para-publicar-en-redes-sociales) · [Buffer: mejores horas en TikTok](https://buffer.com/resources/best-time-to-post-on-tiktok/) · [Buffer: mejores horas en Instagram](https://buffer.com/resources/when-is-the-best-time-to-post-on-instagram/) · [Metricool: mejores horas en TikTok](https://metricool.com/es/mejores-horas-publicar-tiktok/)
