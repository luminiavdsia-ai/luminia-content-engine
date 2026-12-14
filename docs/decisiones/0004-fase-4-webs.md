# 0004 · Fase 4: tres webs de prueba

Fecha: 14 de diciembre de 2026.

## Resultado

| Web | Sector y ciudad | Efecto | Ronda 1 | Ronda 2 | Estado |
| --- | --- | --- | --- | --- | --- |
| `sites/2026-12-16-a` Vereda Reformas | Reformas, Sevilla | Desintegración (baño viejo que se deshace y deja ver el reformado) | 7,0 | 8,0 | Aprobada y registrada |
| `sites/2026-12-15-b` Veterinaria Cierzo | Veterinaria, Zaragoza | Partículas (gato que forma el cierzo) | 7,57 | 8,0 | Aprobada y registrada |
| `sites/2026-12-15-a` Raíz Pilates | Pilates, Toledo | Distorsión líquida con curvas de nivel | 7,1 | 7,6 | Descartada |

El proceso completo funcionó: brief, dirección y huella, construcción, capturas a 1440 y 390 px, detector de Impeccable, crítica con rúbrica, ronda de cambios y registro de variedad. El crítico es exigente: ninguna web aprobó a la primera.

## Lecciones

1. **Las fotos de stock son la causa número uno de suspenso.** En las tres webs, el criterio más bajo fue la coherencia de las imágenes. Pixabay tiene poco de algunos servicios (salas de pilates con reformer, clínicas) y sus fotos de gran tamaño llegan a 1280 px por la API. Cambio: el `disenador-web` busca primero las fotos y, si el servicio no tiene imágenes dignas, elige una dirección que no dependa de ellas. Pendiente de valorar: añadir Pexels si reabre sus claves, o fuentes como Unsplash con licencia registrada.
2. **Límites de turnos.** 40 turnos no bastan para diseñar una web completa (subido a 70) y 15 no bastan para una crítica (subido a 30).
3. **Consumo de la suscripción.** Tres diseñadores con el modelo más potente en paralelo agotaron el límite de 5 horas de Claude. Cambio: los retoques pequeños se hacen con un modelo más ligero, y en producción las webs se diseñan de una en una.
4. **Datos ficticios peligrosos.** Un diseñador usó un teléfono con prefijo real de Zaragoza. Regla: los teléfonos de las webs son claramente ficticios (por ejemplo, 976 000 000).
5. **Capturas:** las cabeceras fijas se colaban a media imagen en las capturas por sección; `capturar.mjs` ya las oculta.
6. **Producción:** Tailwind se compila en local (instalado en el proyecto), three.js y GSAP se copian a la carpeta de cada web y las fotos van en WebP con `srcset` (sharp instalado). El detector de Impeccable funciona con la telemetría desactivada.
