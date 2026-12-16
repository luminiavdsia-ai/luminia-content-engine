---
name: formatos-y-ganchos
description: Formatos de vídeo corto de Luminia, reparto semanal y bancos de ganchos para los primeros 1,5 segundos. Úsala al planificar el calendario editorial o al decidir el formato y el gancho de un vídeo.
---

# Formatos y ganchos

Objetivo de cada vídeo: que un dueño de pequeño negocio en España piense «quiero una web así» y escriba a Luminia. No se persiguen visualizaciones por sí mismas.

## Formatos y reparto inicial (14 vídeos por semana)

| Formato | Qué muestra | Reparto | Vídeos/semana |
| --- | --- | --- | --- |
| `sector` | «Así sería la web de tu [sector]»: recorrido por una web nueva | 40 % | 6 |
| `antes-despues` | Web ficticia anticuada y su rediseño (refuerza el servicio de rediseño) | 20 % | 3 |
| `detalle` | Una decisión de diseño explicada: botón de reserva, hero, versión móvil o velocidad | 15 % | 2 |
| `errores` | Tres errores típicos de las webs de un sector, corregidos en la web nueva | 25 % | 3 |

Ajusta el reparto con los datos de la semana anterior (guardados, compartidos y mensajes recibidos pesan más que las reproducciones). Ningún formato baja de un vídeo por semana.

## Qué convence al dueño de un negocio (14-12-2026)

Luminia duda de que una web bonita baste para convencer. Por eso cada guion:

- **Habla de lo que gana el negocio, no de la web.** Por ejemplo: «que nadie se vaya a la competencia por no encontrar tu teléfono», «el cliente sabe lo que paga antes de llamarte» o «te piden cita mientras duermes». Nada de cifras ni resultados inventados.
- **Pone el dedo en un problema que el dueño reconoce** en su propia web: es la razón de dar más peso al formato `errores`.
- **Dice el precio en voz en uno de cada tres cierres:** «Webs desde seiscientos euros más IVA». En pantalla va siempre en las etiquetas.
- **Enseña la web en movimiento de verdad:** el scroll y las animaciones son la prueba de que no es una plantilla.

## Reglas del gancho (0 a 1,5 s)

- **El gancho vende webs (Luminia, 16-12-2026).** Le habla al dueño de un negocio de su web, de sus clientes o de su competencia. El negocio ficticio del vídeo es solo el ejemplo: **nunca anuncies el negocio ficticio** («Veintiocho residentes, veintiocho macetas» vende una residencia, no una web).
- **Original:** nada de fórmulas gastadas. Cada gancho tiene que poder leerse en el móvil y hacer que el dueño piense «eso me pasa a mí» o «quiero ver eso».
- **Intensidad:** al menos uno de cada tres vídeos lleva un gancho intenso (provocación, reto, contraste u opinión impopular), sin insultar ni prometer cifras.
- Voz y texto en pantalla desde el primer fotograma; la web ya visible o entrando. Menos de 10 palabras.
- El mensaje principal se entiende antes de los 3 segundos.
- Nunca: «Hola, somos Luminia», «¿Sabías que…?», promesas medibles («+300 % de reservas»), hashtags o emojis en la voz.

## Banco de tipos de gancho

El elector del día (`scripts/elegir-dia.mjs`) elige el **tipo** probando los que menos se han usado y, cuando haya datos (fase 7), explotando los que mejor funcionan. El guionista escribe la frase concreta. Las plantillas son ejemplos, no textos fijos: escribe uno nuevo cada vez.

| Tipo | Intensidad | Idea | Ejemplos |
| --- | --- | --- | --- |
| `llamada-al-publico` | media | Nombra al dueño | «¿Tienes una [negocio]? Mira esta web.» |
| `imagina` | suave | Su negocio con esta web | «Si tu [negocio] tuviera esta web…» |
| `afirmacion` | media | Frase rotunda sobre la web | «Esto no es una plantilla.» · «Una web así no se compra hecha.» |
| `problema-solucion` | media | Un dolor real del dueño | «Tus clientes te buscan a las once de la noche. Tu web no contesta.» |
| `lista` | media | Errores o claves numeradas | «3 cosas que tu web hace mal sin que lo sepas.» |
| `provocacion` | intensa | Toca el orgullo | «Tu web te está costando clientes.» · «Tu competencia ya tiene esto.» |
| `reto` | intensa | Desafía al espectador | «Apuesto a que tu web no hace esto.» |
| `contraste` | intensa | Antes y ahora en una frase | «Web de 2015. Web de 2026.» |
| `opinion-impopular` | intensa | Va contra lo habitual | «Opinión impopular: tu web no necesita más texto.» |
| `pov` | media | Escena desde el cliente | «POV: buscas un [negocio] y encuentras esta web.» |
| `curiosidad` | media | Deja algo pendiente | «Mira lo que pasa cuando bajas.» · «Nadie hace webs así para un [negocio].» |
| `cuenta-atras` | media | Tiempo que da el cliente | «Tienes tres segundos. Tu web también.» |
| `dato` | media | Un hecho cierto y comprobable, sin inventar cifras | «Casi todos tus clientes te ven primero en el móvil.» |
| `interrupcion` | intensa | Empieza en el momento «guau» con dos palabras | «Mira esto.» · «Espera.» |

Los formatos limitan el tipo: `errores` usa `lista`, `provocacion` o `reto`; `antes-despues` usa `contraste`, `provocacion` o `afirmacion`; `detalle` y `sector`, cualquiera.

## Variedad

El script de calendario evita repetir sector en 14 días. Tú decides formato, ángulo, gancho y variante de llamada a la acción (skill `cta-luminia`) para cada hueco.
