# Trujaz · notas para el vídeo

Concepto de empresa ficticia. Estilo: brutalismo pulido. Efecto protagonista: `deposito-que-se-vacia`.

## Momentos por posición de scroll (escritorio, 1440 × 900)
| Momento | Scroll | Qué se ve |
| --- | --- | --- |
| Hero | 0 | Titular dentro del vino y placa «3.240 litros» |
| **Guau 1** | 70 a 2610 | El nivel baja y descubre «Se abre. Se bebe. Se acaba.» |
| Vacío | 2610 a 3100 | Depósito manchado, contador a 0 |
| **Guau 2** | 3100 a 4230 | Se rellena de rosado y el nivel destapa el panel |
| Depósitos | 4230 a 8500 | Cuatro vinos; cada uno cae y deja ver el siguiente |
| Envases | `#envases` | Botella, garrafa y casco de vidrio que se llenan, con menisco |
| Precios | `#precios` | Tabla por vino y tamaño |
| Origen | `#origen` | La viña se abre a pantalla completa |
| Reserva | `#reserva` | Formulario con envase y total |
| Pie | final | El vino sube sobre «Trujaz» en relieve |

## Interacciones
- Precio a reserva: `#tabla button[data-v="vermut"][data-l="5"]`.
- Reserva: `.vinos label:nth-child(n)`, `.cant label:nth-child(n)`, `.dias label:nth-child(5)`, `#nombre`, `#telefono` (600 000 000), `#enviar`. Vacía enseña tres errores; completa confirma con «Guardado».
- Móvil: `#barra-movil .llamar` y `#barra-movil .res`, visibles tras la escena de los depósitos.

## Tres decisiones que corrigen errores del sector
1. Litros y precio por litro desde el principio, no escondidos tras la historia de la familia.
2. «Para ternasco asado» en lugar de notas de cata que nadie entiende.
3. Reservar en tres toques con el total en el botón, en lugar de «escríbenos un correo».

## Grabación
- Sin Lenis si `navigator.webdriver`; en ese modo las olas dependen del scroll, así que con la página quieta el vino está quieto.
- El nombre no se ha comprobado en buscadores ni en registros de marcas (solo que trujaz.com y trujaz.es no resolvían el 27-12-2026).
- `capturar.mjs` oculta los elementos pegajosos: para valorar las escenas fijadas, usar las hojas de fotogramas.
