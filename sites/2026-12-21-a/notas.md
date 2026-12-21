# Garita · notas para el vídeo

Concepto de diseño de Luminia. Garita no existe: cuatro áticos con azotea en el casco antiguo de Cádiz. Servicio diferencial: **porteo de maletas incluido**. Te esperan en la estación de Cádiz o en el aparcamiento de Santa Bárbara con un carro y suben el equipaje al ático (no hay ascensores en los edificios del casco antiguo).

Estilo: brutalismo pulido. Efecto protagonista: `persianas` (persiana gaditana de lamas en 3D, CSS + GSAP, sin WebGL: se graba bien a escala 1, 1,5 o 2).

## Momentos que se pueden grabar

1. **Momento «guau» (portada, `#persiana`, 380 vh):** al cargar, la persiana se cierra en cascada. Al hacer scroll, sale el titular y las 22 lamas (16 en móvil) giran de arriba abajo hasta quedar de canto y dejan ver las azoteas y la cúpula; la foto se acerca de 1,18 a 1 y aparece la nota «Lo que ves al abrir la persiana del ático Sacramento». En escritorio, las lamas cercanas al cursor se inclinan al pasar el ratón (hover sobre `.persiana-fijo` con el scroll en 0).
2. **Escalera que se dibuja (`#porteo`, 320 vh):** el trazo sube planta a planta con una maleta verde, el contador va de 0 a 72 escalones y se encienden los tres pasos del porteo (antes de venir, en el andén, en la puerta).
3. **Galería horizontal fijada (`#aticos`):** los cuatro áticos con planta, escalones, metros, minutos a pie y precio final por noche. Enlace «Elegir este ático» que marca el ático en el formulario.
4. **Tres decisiones contra errores del sector (`#claro`):** cada fila tacha la fórmula habitual y la sustituye:
   - «Desde 59 €» con la limpieza al final → precio por noche con limpieza e IVA, y total antes de pedir datos.
   - «Edificio con encanto» sin decir que no hay ascensor → escalones contados y ascensor dicho en cada ficha.
   - «Céntrico» → minutos a pie hasta La Caleta, el Mercado Central y la estación.
5. **Reserva en móvil (390 px):** tras la portada aparece una barra fija abajo con el total («384 €, 3 noches en Sacramento») y el botón «Reservar». En el formulario hay botones reales: ático (4 bloques), noches con − y + (de 2 a 14, el − se desactiva en 2), porteo (tren, coche, no lo necesito) y el total se recalcula al instante. Teléfono 956 000 000 con enlace `tel:`.

## Estados de interacción

- Botón principal: hover a tinta con la flecha avanzando 4 px; foco con contorno de 3 px.
- Selectores: hover en gris hormigón; elegido en tinta.
- Noches: `−` desactivado con 2 noches; `+` desactivado con 14.
- Envío con correo vacío o mal escrito: mensaje de error en rojo y borde rojo en el campo.
- Envío correcto: «Bloqueando fechas…» y, a los 0,9 s, el bloque verde «Fechas bloqueadas».
- Estado directo para grabar: `?estado=enviada`.
- `prefers-reduced-motion`: persiana abierta, escalera dibujada, galería en vertical y marquesina quieta.

## Grabación

- Sin Lenis si `navigator.webdriver` (modo grabación); todo va con scrub, así que el vídeo enseña lo mismo que el scroll.
- Toma probada: `tmp/garita/toma.json` (escritorio, escala 1, 30 fps, 34 s): portada 0–9 s, porteo 9–15 s, áticos 15–23 s, precio claro 23–28 s, reserva y pie 28–34 s.
- Los últimos 2 s de la toma son el pie estático: se pueden recortar.

## Datos ficticios

Teléfono 956 000 000, correo hola@garita-aticos.es, dirección «Calle Sacramento, casco antiguo» sin número, registro VFT/CA/00000 marcado como ficticio. Sin testimonios. Las cifras (escalones, metros, minutos, precios) son del concepto.
