# Raíz Pilates · notas para el vídeo

Concepto de diseño ficticio. Se sirve desde la raíz del repositorio: `/sites/2026-12-15-a/`.

## Efecto protagonista (hero)

Distorsión líquida con curvas de nivel (WebGL propio, adaptado de `lab/efectos/liquido.html`). Ciclo de 21 s: la ciudad sobre el Tajo (0 a 7 s), la puerta de la casa (7 a 14 s) y el patio (14 a 21 s). Cada paso empieza en el segundo 4,2 de su foto y dura 2,8 s; las curvas de nivel color papel barren la imagen durante el paso. La foto respira (zoom suave) con periodo de 7 s.

- Instante fijo: `?t=segundos` o `window.__t = 5.6` (todo depende del tiempo, también las anotaciones y la leyenda «La ciudad · La puerta · El patio»).
- Mejores momentos: `t=4.2` a `t=7` (ciudad a puerta) y `t=11.2` a `t=14` (puerta a patio). Anotaciones visibles hacia `t=1.5`, `t=8.5` y `t=15.5` (solo escritorio).
- El ratón deja una onda suave sobre la foto.
- `t=18`: el patio a pantalla completa, sin azules ni grises fríos. Es el mismo patio que se ve en «La casa».
- `prefers-reduced-motion`: foto fija del patio, sin transición; la ruta del mapa aparece dibujada.

## Estados que se pueden enseñar

- **Hero, cartela de reserva:** tres próximas plazas; al pulsar una se marca (fondo papel hondo) y el botón cambia: «Reservar el miércoles a las 18:00». El botón baja al horario con la clase ya elegida.
- **Filtros del horario:** Todas, Espalda, Embarazo y posparto, Mayores de 60; las demás clases se apagan. También desde «Ver sus horas» en la sección de clases. Parámetro `?filtro=embarazo`.
- **Clase elegida:** el bloque se vuelve tinta y el panel muestra día, hora, plazas libres y el formulario. Parámetro `?sesion=mar-0930` (id = día + hora sin dos puntos: `lun-1915`, `sab-1000`).
- **Clase completa:** `lun-1100`, `mar-1915`, `jue-0930`. El botón pasa a «Apuntarme a la lista de espera».
- **Errores del formulario:** enviar vacío muestra tres mensajes en almagre (nombre, móvil de 9 cifras, casilla).
- **Reserva hecha:** `?sesion=mar-0930&estado=enviada` muestra «Plaza guardada» con la confirmación.
- **Móvil (390 px):** el horario pasa a pestañas de día (Lun 14 a Sáb 19) con la lista de clases del día; `?dia=jue`. Al tocar una clase, la página baja al formulario y el foco queda en «Nombre». Los filtros van en una fila que se desliza en horizontal. Botón «Menú» en la cabecera con los cuatro enlaces.
- **Cómo llegar:** la ruta del remonte de Recaredo al estudio se dibuja en el plano al entrar en pantalla.
- Pasar el ratón: botones principales de almagre a tinta; enlaces con subrayado en almagre; bloques del horario con filete tinta.

## Fotos

Una sola casa: la ciudad, la puerta y el patio del hero son los mismos que aparecen en «La casa». El reformer (recorte sin personas, con virado cálido) está en la sección «Clases», bajo los precios. Archivos y licencias en `imagenes.json` e `img/licencias.json`.

## Honestidad

Pie con «Concepto de diseño de Luminia»; precios, horarios y formulario son de muestra y no envían datos. Sin testimonios ni personas reconocibles.
