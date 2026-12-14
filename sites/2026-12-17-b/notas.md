# Azulete · notas para el vídeo

Concepto de diseño: residencia de mayores ficticia en Santa Marina (Córdoba), 28 plazas alrededor de un patio. Diferencial: el **taller de patio** diario con terapeuta ocupacional y la maceta con el nombre de cada residente.

Estilo: **editorial cinético**. Técnicas de scroll: escena fija con scrub y palabra que crece desde un pivote (hero), galería horizontal fijada con reloj que cuenta las horas (Un día), enfoque de palabras desde un desenfoque (manifiesto) e imagen que se abre con `clip-path` (foto del taller). Efecto protagonista: tipografía cinética (`tipografia-cinetica`).

Modo grabación: sin Lenis si `navigator.webdriver`. Todo depende del scroll o del reloj (`?t=segundos` o `window.__t`). No hay WebGL: graba bien a escala 1, 1,5 o 2.

## Momentos

1. **Guau del hero** (`#hero`, 340 vh). Hacer scroll de 0 a ~2.200 px en escritorio: la palabra «patio», calada en la cal, deja ver el patio y respira en peso y anchura; al bajar crece desde la «i» hasta que la foto llena la pantalla y aparece «Veintiocho habitaciones. Todas dan aquí.». Para enseñar solo la respiración de las letras, quedarse en y = 0 tres segundos.
2. **Manifiesto** (`#taller`): las palabras se enfocan con el scroll.
3. **Un día** (`#dia`): sección fijada; el reloj pasa de 08:00 a 21:30 mientras las escenas se desplazan en horizontal.
4. **Detalle que vende** (`#maceta`): escribir en `#nombreMaceta` (por ejemplo «Rafael» o «Dolores») repinta el nombre en la maceta con una pincelada; el geranio (capa recortada de la foto) se mece con el reloj. Buen primer plano: `.maceta-pared`.
5. **Plaza** (`#plaza`): al bajar, las líneas de cada servicio se dibujan de izquierda a derecha.
6. **Reserva** (`#visita`): al pulsar otra ficha de día u hora, el indicador azulete se desliza hasta ella.
5. **Acción principal en móvil**: la barra fija inferior (`#barraMovil`) con «Llamar» (`tel:+34957000000`) y «Visitar el patio» aparece al empezar a bajar. En `#visita` las fichas de día y hora se pueden pulsar; «Reservar la visita» valida nombre y teléfono.

## Estados

- `?estado=enviada`: confirmación «Te esperamos el martes 22 de diciembre a las 10:00».
- `?estado=error`: mensaje de error y campos marcados.
- Envío real: botón en «Reservando…» (aria-busy) durante 0,9 s y después la confirmación.
- Hover: botones de tinta a azulete, enlaces del menú con subrayado que se dibuja, fichas con fondo de cal sombra; la elegida, con el indicador azulete que se desliza.
- Foco: anillo azulete de 3 px en todos los controles.
- `prefers-reduced-motion`: palabra estática sobre la foto, el día se lee en rejilla y sin pincelada.

## Datos ficticios

Teléfono 957 000 000, correo visitas@azulete.example, «Barrio de Santa Marina, Córdoba (dirección de concepto)». Sin testimonios ni personas.
