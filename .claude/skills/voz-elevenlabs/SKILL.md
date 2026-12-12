---
name: voz-elevenlabs
description: Cómo escribir el texto que lee la voz de ElevenLabs para los vídeos de Luminia (ritmo, pausas, números, pronunciación y etiquetas de tono). Úsala al escribir o revisar un guion de locución.
---

# Guion para la voz

La voz es una persona que sabe de webs hablando con el dueño de un negocio: profesional, segura y cercana. La voz principal y sus ajustes están en `config/voz.json` (se fijan en la calibración de la fase 5).

## Ritmo y duración

- De 150 a 165 palabras por minuto. Un vídeo de 25 s lleva entre 60 y 68 palabras.
- El guion se ajusta a la duración del storyboard, no al revés. Calcula las palabras de cada escena con su duración.
- Pausa real antes de la idea clave y antes de la llamada a la acción: un punto y aparte, o `<break time="0.4s" />` si el modelo lo admite.

## Texto que va a la voz (distinto del texto en pantalla)

- Números y precios con letra: «seiscientos euros más IVA», «treinta minutos», «cuatro o cinco semanas».
- URL hablada: «luminia design punto com».
- Sin emojis, sin símbolos (€, %, +, /), sin abreviaturas.
- Frases de 6 a 14 palabras. Una idea por frase.
- Puntuación para respirar: comas donde se respira, no donde manda la gramática formal.

## Pronunciación

Usa el diccionario `config/pronunciacion.pls` cuando exista. Mientras tanto, escribe así:

| Palabra | Escribir en el guion |
| --- | --- |
| Luminia | Luminia (acento en la segunda i: lu-MI-nia) |
| luminiadesign.com | luminia design punto com |
| landing page | landing |
| SEO | posicionamiento en Google |
| responsive | que se adapta al móvil |
| web | web |

## Etiquetas de tono (solo con modelos que las admiten, como Eleven v3 o v4)

- Úsalas poco: como mucho dos por guion, y solo donde aporten (`[entusiasmado]` en el gancho, `[cercano]` en la llamada a la acción).
- Nunca risas, suspiros ni efectos.

## Control

Después de generar el audio, un script lo transcribe con faster-whisper y lo compara con el guion. Si hay errores o la duración se desvía más de un 8 %, se regenera (máximo dos veces). Escribe pensando en que la transcripción tiene que coincidir.
