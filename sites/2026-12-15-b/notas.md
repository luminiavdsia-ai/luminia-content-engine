# Notas para el vídeo: Veterinaria Cierzo

Concepto de diseño. Negocio ficticio. Teléfono ficticio: todos los enlaces de llamada apuntan a `#urgencias` y no marcan ningún número.

## Efecto protagonista: «Cierzo» (retrato de partículas)

- Archivo: `cierzo.js` (three.js, adaptado de `lab/efectos/particulas.html`).
- Unos 25.000 puntos (escritorio) o 11.000 (móvil) entran desde el noroeste como estelas y forman un gato gris con el ojo en azafrán. El frente se posa de izquierda a derecha.
- Línea de tiempo (segundos):
  - 0 a 4,6: entrada. Mejor tramo para el gancho: 0,5 a 4,6.
  - 5,8 a 8,2: primera racha de cierzo cruza el gato y lo despeina. Se repite cada 8 s (13,8; 21,8...).
  - Estelas de viento sueltas cruzan el hero todo el rato, muy tenues.
- Captura: `?t=segundos` o `window.__t`. Con `?t` la entrada del texto (GSAP) se salta y el texto aparece ya colocado. Ejemplo: `/sites/2026-12-15-b/?t=3`.
- Scroll: al bajar, el viento se lleva el gato hacia la derecha (depende de `scrollY`, no del tiempo).
- Ratón: al pasar por el hero, los puntos se apartan del cursor.
- En escritorio, los puntos que cruzan la columna del titular se atenúan para que el texto se lea durante la entrada.
- `prefers-reduced-motion`: gato formado y quieto, sin rachas ni estelas en movimiento. Sin WebGL: se ve la foto original.

## Estados de interacción que se pueden enseñar

1. **Botón de urgencias de la cabecera**: con contorno mientras se ve el hero (para no repetir azafrán junto al botón del hero y el ojo del gato) y azafrán sólido al bajar.
2. **Botón de urgencias del hero**: azafrán; hover más oscuro (`#D4952A`), pulsado a escala 0,98. Lleva al bloque «¿Es urgente?» con el teléfono grande y los tres pasos.
2b. **Pedir cita online** (enlace del hero): subrayado que se completa y flecha que avanza 4 px.
3. **Filas de servicios**: hover con fondo musgo y flecha que aparece a la derecha.
4. **Cita online** (`#cita`):
   - Chips de animal, motivo, día y hora (radios reales, navegables con teclado). El seleccionado pasa a fondo hueso.
   - Horas 10:00 y 13:00 deshabilitadas (tachadas, borde discontinuo).
   - El botón resume la elección en vivo: «Reservar miércoles 16, 17:00».
   - Al enviar: estado «Cita reservada» con el resumen («Miércoles 16 a las 17:00, consulta para tu perro.») y «Pedir otra cita» para volver.
   - Recorrido recomendado: Gato, Revisión anual, jue 17, 18:30, Reservar.
5. **Versión móvil con llamada directa**: en la cabecera, botón con el teléfono siempre visible. Al pasar el botón del hero, sube desde abajo una barra fija con «Llamar a urgencias» y «Cita».
6. **Foco de teclado**: anillo azafrán en todos los controles.

## Secciones (ids)

`#inicio` hero · `#servicios` · `#gatos` sala de espera para gatos (sección clara) · `#hospitalizacion` y `#cachorros` · `#urgencias` y `#cita` · pie con la etiqueta «Concepto de diseño».

## Archivos

- Librerías locales en `js/vendor/` (three.js y GSAP). Fotos en WebP de 640, 960 y 1280 px con `srcset`.
- `src.css` es la fuente de Tailwind 4; `estilos.css` es el compilado que carga la web.
- Capturas de control en `capturas/` (`node scripts/capturar.mjs sites/2026-12-15-b`).
