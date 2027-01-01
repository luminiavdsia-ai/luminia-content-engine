# Briñón · notas para el vídeo

Concepto de centro de estética en Pamplona. Estilo: galería cinética. Efecto protagonista: `melocoton-que-se-depila`.

## Momentos (escritorio, 1440 × 900)
El porcentaje es el avance dentro de la sección: `y = offsetTop + (alto − 900) × avance`.

| Momento | Dónde | Qué se ve |
| --- | --- | --- |
| Hero | `#hero` 0 % | Al cargar, al melocotón le crece el pelo |
| **Guau** | `#hero` 12 a 80 % | El aro lo recorre seis veces; cae el pelo y el importe baja de 60 € a 0 € |
| Nombre | `#hero` 90 % | La nectarina ocupa la «ó» de Briñón |
| Entrada | `#hero` 92 a 100 % | La vista entra recta en la piel |
| Recuento | `#cuenta` 17 a 46 % y 52 a 90 % | 75 pelos numerados; seis semanas después, 54 |
| **Galería** | `#zonas` 5 a 75 % | Kiwi, coco, rambután y membrillo cruzan el aro |
| Caja | `#zonas` 78 a 100 % | La última sala encoge y aparece la caja con todos los precios |
| **Reserva** | `#reserva` | Zona, día, hora y previsión de las seis sesiones |

## Interacciones
- Cursor sobre el melocotón: peina el pelo (en escritorio, hasta el final de las pasadas).
- Caja: cada compartimento lleva a la reserva con su zona elegida (`.c-rin`, `.c-coc`, `.c-pie`…).
- Reserva: `#zonas-chips`, `#dias label:nth-child(3)`, `#horas label:nth-child(2)`, `#nombre`, `#telefono` (600 000 000), `#enviar`. Vacía, enseña cuatro avisos; completa, confirma. `#cambiar` vuelve atrás.
- Móvil: `#barra .llamar` y `#barra .res`. Se ocultan mientras pasan las frutas, que tienen su propio botón.

## Tres decisiones que corrigen errores del sector
1. Importe a la vista y ligado a algo que se puede contar, en lugar de un bono cerrado de diez sesiones.
2. Una imagen que explica el servicio en un segundo, en lugar de piedras, orquídeas y toallas.
3. Se dice cuándo no se hace, en lugar de prometer resultados a todo el mundo.

## Grabación
- Sin Lenis si `navigator.webdriver`. Los lienzos se limitan a escala 1,5.
- Toma completa de ejemplo: `taller/toma-escritorio.json` (960 fotogramas a escala 1, 12 minutos sin tarjeta gráfica). En grabación el scroll va sin suavizado para dibujar una vez por fotograma.
- No se ha grabado a escala 1,5 ni en móvil; el móvil se ha revisado en capturas.
- Grabación revisada el 01-01-2027: `out/2027-01-01-a/web-escritorio.mp4` (fuera de git). Tras verla se corrigió la cabecera, que se montaba sobre la caja de precios al irse: ahora se funde mientras la caja encoge y sube con ella.
- `capturar.mjs` oculta los elementos pegajosos: hero, recuento y galería se ven mejor en la grabación.

## Por confirmar
- El nombre no se ha buscado en registros de marcas. brinon.es y brinon-laser.es no resolvían el 01-01-2027.
- El uso de «briñón» en Navarra es de conocimiento general; conviene contrastarlo en un diccionario antes de decirlo en voz.
- Los porcentajes por sesión son un ejemplo ficticio, no datos clínicos.
