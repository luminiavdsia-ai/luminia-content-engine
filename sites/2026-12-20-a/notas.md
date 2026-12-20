# Leuna · notas para el vídeo

Concepto de diseño de Luminia. Clínica dental ficticia del Casco Viejo de Vitoria-Gasteiz con laboratorio de cerámica en la planta de arriba.

## Estilo y técnicas
- Estilo: **Galería cinética** (fondo de vitrina negra, piezas como obra expuesta).
- Momento «guau» (efecto `abanico-3d`): la guía de dieciséis tonos se abre en abanico con el scroll, viaja al centro y gira como un dial hasta dejar la A2 vertical; la muestra sale del abanico y se convierte en la foto de las carillas a pantalla completa (`clip-path` + tono de porcelana que se disuelve). Hero fijado de 420 vh con scrub.
- Técnicas de scroll: escena fija con scrub (hero), **galería horizontal fijada** con parallax interior y barra de progreso (#taller, solo escritorio; en móvil, carrusel con scroll-snap), **tarjetas apiladas** (#tratamientos).
- Lenis con el reloj de GSAP; no arranca si `navigator.webdriver` ni con movimiento reducido. Sin WebGL: todo CSS 3D + GSAP, se graba bien a escala 1 y 1,5.

## Recorrido de scroll (escritorio, 1440×900)
- 0 px: titular y abanico cerrado (las muestras suben en cascada al cargar).
- 0–1000 px: el abanico se abre.
- 1000–1900 px: el texto sale, el abanico va al centro y gira; aparece «Dieciséis tonos de porcelana. Uno es el tuyo.».
- 1900–3000 px: la A2 sale y se expande hasta las carillas; a ~3000 px, «Y se hace aquí, una planta más arriba.».
- ~3780 px: empieza la galería horizontal (#taller), ~3300 px de recorrido.
- Después: #tratamientos (tarjetas apiladas), #precios, #cita, pie.

## Estados de interacción
- `?estado=elegido`: día y hora (16:30 o primera libre de tarde) elegidos, nombre y móvil rellenos; listo para pulsar «Reservar este hueco» (muestra «Reservando…» 0,9 s y luego la confirmación).
- `?estado=error`: hora elegida y móvil incompleto → borde rojo y «Un móvil de 9 cifras para el SMS».
- `?estado=enviada`: tarjeta «Hueco reservado.» con motivo, día y hora.
- Chips de motivo, días (domingo cerrado), horas ocupadas tachadas, viernes solo mañana y sábado de 10 a 13.
- Hover: botón principal se oscurece; enlaces con subrayado que se dibuja; chips y huecos con borde porcelana.
- Móvil: barra fija abajo con **Llamar** (`tel:+34945000000`) y **Pedir cita** (lleva a #cita); aparece al terminar el hero.

## Tres decisiones que corrigen errores típicos de webs dentales
1. **Precio a la vista** en cada tratamiento y una tarifa completa (#precios), frente al «pide presupuesto sin compromiso».
2. **Llamar y pedir cita siempre a un pulgar** en móvil (barra fija), frente al teléfono escondido en el pie.
3. **Cita con hueco real** (día, hora, ocupados tachados) y confirmación inmediata, frente al formulario genérico de «te llamamos». Extra: el hero enseña el diferencial (laboratorio propio) y no una sonrisa de banco de imágenes.

## Datos ficticios
Teléfono 945 000 000, correo cita@leuna-vitoria.es, calle de la Cuchillería sin número. Precios de concepto, indicados como tales en la web.
