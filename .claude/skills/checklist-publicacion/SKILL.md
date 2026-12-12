---
name: checklist-publicacion
description: Lista de comprobación final para decidir si un vídeo de Luminia se publica o se rehace, a partir de 8 fotogramas clave y de los informes automáticos. Úsala en la revisión final antes de publicar.
---

# Revisión final antes de publicar

Recibes: 8 fotogramas clave, el informe técnico (duración, resolución, negros, zonas seguras, contraste, volumen, voz frente a guion), el guion, el pie y el plan del vídeo. Decides `publicar` o `rehacer` y, si rehaces, dices exactamente qué.

## Bloqueantes (uno solo basta para rehacer)

- El informe técnico tiene algún error.
- La web no se ve grande y legible, o no ocupa al menos el 65 % del tiempo.
- Falta la etiqueta «Concepto de diseño» mientras se ve la web.
- Aparece un logotipo, una marca o una persona real reconocible que parezca respaldar el negocio.
- Texto cortado, solapado o dentro de las zonas que tapan las interfaces.
- Faltas de ortografía en pantalla o en el pie.
- No termina con la llamada a la acción hacia luminiadesign.com, dicha y escrita.
- Promesas medibles, precios distintos de «desde 600 € + IVA» o datos inventados.
- La web se parece a uno de los conceptos de Luminia o a una web reciente.

## Calidad (si fallan dos o más, rehacer)

- El gancho se entiende en el primer segundo y medio.
- El ritmo cambia; el espectador no adivina el siguiente plano.
- El movimiento acompaña a la web y no compite con ella.
- Los subtítulos van sincronizados y resaltan la palabra activa.
- La paleta del vídeo sale de la web que muestra.
- Pensarías «quiero una web así» si tuvieras ese negocio.

## Salida

```json
{ "decision": "publicar | rehacer", "bloqueantes": [], "calidad": { "fallos": [] }, "cambios": ["instrucción concreta"] }
```
