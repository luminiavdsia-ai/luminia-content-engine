# Amengua · notas para el vídeo

Concepto de consulta de psicología nocturna en Santander. Estilo: inmersivo 3D. Efecto protagonista: `sombra-que-mengua`.

## Momentos (escritorio, 1440 × 900)
El porcentaje es el avance dentro de cada sección fijada: `y = offsetTop + (alto − 900) × avance`.

| Momento | Dónde | Qué se ve |
| --- | --- | --- |
| Hero | `#hero` 0 a 10 % | Se enciende la bombilla y aparece la sombra enorme con el titular dentro |
| **Guau** | `#hero` 15 a 75 % | La vista se aleja, sube la bombilla, la sombra mengua y se ve la silla: «Era la ropa de ayer» |
| Entrada | `#hero` 85 a 100 % | La pared se vuelve amarilla y enlaza con la sección siguiente |
| La noche | `#noche` | El reloj pasa de 21:00 a 3:00 mientras la sombra tapa la pantalla en diagonal |
| La cómoda | `#repisa` 10, 32, 55 y 78 % | El miedo escrito dentro de la sombra de un sobre, un móvil, un vaso y un chupete |
| La cómoda | `#repisa` 21, 44, 67 y 90 % | La luz se aparta y se lee qué es cada cosa |
| **Reserva** | `#reserva` | Edificio con ventanas encendidas: cada una es una hora libre |
| Amanecer | `#alba` | Entra el sol por la persiana y la silla sigue ahí |

## Interacciones
- Cursor en el hero (primer tercio): mueve la bombilla y con ella la sombra.
- Reserva: `.libre[data-c="2"][data-h="23:00"]`, `input[name=modo]`, `#nombre`, `#telefono` (600 000 000), `#enviar`. Vacía, enseña el aviso. Completa, se apagan todas las ventanas menos la elegida; `#cambiar` vuelve atrás.
- `data-c` es la noche (0 a 4, desde hoy y sin domingos). Libres: 21:00 (3, 4), 22:00 (1, 4), 23:00 (0, 2, 4), 0:00 (1, 2, 3), 1:00 (todas), 2:00 (1, 3, 4).
- Preguntas: `.dudas summary`.
- Móvil: `#barra .llamar` y `#barra .res`, visibles desde el final del hero hasta la reserva.

## Tres decisiones que corrigen errores del sector
1. La imagen cuenta el problema de quien entra, en lugar de un sofá vacío o una pila de piedras.
2. El precio está a la vista y es el mismo a cualquier hora, en lugar de «consúltanos».
3. Se elige una hora libre con un toque, en lugar de un formulario de contacto sin fecha.

## Grabación
- Sin Lenis si `navigator.webdriver`. El lienzo se limita a escala 1,5.
- Con dibujado por procesador, unos 2 segundos por fotograma a escala 1: conviene grabar tomas cortas por sección.
- `capturar.mjs` oculta los elementos fijos y pegajosos, que contienen el lienzo 3D: para hero, noche, cómoda y amanecer, usar la grabación.
- Toma de ejemplo: `taller/toma-escritorio.json`.

## Por confirmar
- El nombre no se ha buscado en registros de marcas. amengua.es y amengua.com no resolvían el 30-12-2026.
- El 024 (atención a la conducta suicida) y el 112 son teléfonos reales y están puestos a propósito; no conviene quitarlos.
