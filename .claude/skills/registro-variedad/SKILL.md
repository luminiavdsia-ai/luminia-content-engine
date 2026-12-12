---
name: registro-variedad
description: Huella de diseño de cada web (estructura, paleta, tipografías, imagen, hero y movimiento) y comprobación de variedad contra las 30 webs anteriores y los conceptos de Luminia. Úsala antes de diseñar una web nueva para elegir una dirección distinta y validarla.
---

# Registro de variedad

Ninguna web puede coincidir en **3 ejes o más** con ninguna de las 30 últimas (`data/registro-diseños.json`) ni con los cinco conceptos de Luminia (`data/conceptos-web-luminia.json`). Se comprueba con código **antes** de construir.

## Ejes de la huella

| Eje | Valores |
| --- | --- |
| `sector` | id del sector en `data/sectores.json` |
| `estructura` | `editorial`, `pantalla-partida`, `bento`, `foto-a-sangre`, `tipografica`, `rejilla-asimetrica`, `tarjetas`, `otra` |
| `paleta.familia` | nombre corto de la familia de color (por ejemplo `verde-oliva-crema`) |
| `paleta.modo` | `claro` u `oscuro` |
| `tipografias` | pareja `titulos` + `texto` (cuenta como un solo eje) |
| `imagen` | `foto`, `ilustracion`, `3d`, `textura`, `degradado`, `ninguna` |
| `hero` | descripción breve de la forma del hero |
| `movimiento` | `baja`, `media`, `alta` |
| `efecto` | id del efecto protagonista de `efectos-avanzados` (por ejemplo `particulas`, `liquido`, `disolucion`, `espiral`, `ascii`, `vista-explotada`, `antes-despues`). Además de contar como eje, **no puede repetirse en las 5 webs anteriores** |

`paleta.familia` y `paleta.modo` cuentan como un solo eje (`paleta`) y coinciden si coinciden ambos. `hero` coincide si las descripciones comparten la misma forma principal (lo decide el script por palabras clave).

## Cómo se usa

1. Lee las 10 últimas huellas para saber qué evitar.
2. Propón la huella nueva en JSON (mismo formato que `data/conceptos-web-luminia.json`).
3. Ejecuta `node scripts/variedad.mjs comprobar <archivo-huella.json>`. Devuelve `ok` o la web con la que choca y los ejes repetidos.
4. Si choca, cambia al menos los ejes necesarios y vuelve a comprobar. No construyas nada hasta tener `ok`.
5. Al aprobarse la web, `node scripts/variedad.mjs registrar <archivo-huella.json>` la añade al registro.
