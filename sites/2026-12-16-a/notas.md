# Vereda Reformas · notas para el vídeo

Concepto de diseño de Luminia; Vereda Reformas es una empresa ficticia (la etiqueta aparece arriba del todo y en el pie).

## Efecto protagonista: el derribo (hero)

- El baño antiguo (desaturado y envejecido) se deshace en polvo de obra de izquierda a derecha, cae con gravedad y deja ver un baño reformado a través de una neblina que se asienta.
- Ciclo de 10 s: antes 0–1,4 s · derribo 1,4–5,0 s · después 5,0–8,8 s · vuelta al antes 8,8–10 s.
- Capturable fotograma a fotograma: `?t=segundos` o `window.__t = segundos`. Espera a `#derribo[data-listo="true"]`.
- Par de ronda 2: baño antiguo (lavabo a la izquierda, bañera a la derecha) y baño reformado con el mismo reparto. Encaja con la pestaña Baño del presupuesto, que es la que se abre por defecto.
- Fotogramas buenos: `?t=2.4` (empieza el polvo), `?t=3.3` (mitad, el mejor), `?t=4.2` (últimos restos), `?t=6.5` (después limpio).
- Escena de 3 a 5 s recomendada: de `t=1.2` a `t=5.4`.
- Mando: deslizador Antes/Después (arrastrar fija el avance y pausa) y botón de pausa/reanudar. `window.__derribo.fijar(0..1)` y `.reanudar()` desde el script.
- Con `prefers-reduced-motion`: sin polvo; se ve el después y el deslizador cambia entre las dos fotos.

## Presupuesto por partidas (`#presupuesto`)

- Hoja de presupuesto con capítulos, medición, precio e importe, IVA al 10 %, total cerrado y fecha de entrega por contrato. Sello «precio cerrado» en escritorio.
- Pestañas Baño (por defecto) y Cocina. `?obra=cocina` abre la cocina.
- Partidas opcionales con casilla: al marcarlas, el subtotal del capítulo cambia y el total cuenta hasta el nuevo valor (0,7 s).
  - Baño: toallero eléctrico (desmarcado; marcarlo sube el total de 5.518,92 € a 5.678,42 €).
  - Cocina: columna para frigorífico (marcada) y lavavajillas integrable (desmarcado).
  - `?partida=toallero` (o `lavavajillas`, `columna`, separadas por comas) las deja marcadas al cargar.
- Hover de fila opcional: fondo cal vieja.

## Versión móvil (390 px)

- Hero en orden titular, efecto a sangre, botones y texto: el derribo y «Pedir visita sin coste» caben en la primera pantalla (el botón acaba a 728 px de 844).
- La tabla pasa a dos líneas por partida (concepto arriba; medición e importe abajo). Sin sello.
- Menú con botón de hamburguesa que despliega los enlaces.

## Otros estados

- Botones: hover pasa de almagra a hierro y la flecha avanza 4 px; foco con anillo de 2 px.
- Filas de servicio: hover con fondo cal vieja.
- Formulario (`#visita`): consentimiento «Al enviar aceptas la política de privacidad» encima del botón; tipo de obra en botones de opción; error de teléfono con `?formulario=error`; enviado con `?formulario=enviado` (botón «Enviado» desactivado y confirmación «Recibido. Te llamamos hoy antes de las 19:00…»).
- Cabecera fija: aparece un filete al bajar.

## Archivos

- `index.html`, `css/vereda.css`, `js/derribo.js` (efecto), `js/pagina.js` (presupuesto, formulario, menú).
- `PRODUCT.md` es el resumen de producto que pidió Impeccable para su paso de dirección; no forma parte de la web.
