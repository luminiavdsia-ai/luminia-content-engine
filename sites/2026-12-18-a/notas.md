# Zurrut · notas para el vídeo

Concepto de diseño: cafetería de especialidad ficticia en el Casco Viejo de Pamplona. Servicio diferencial: **muele cada bolsa para la cafetera que tienes en casa** (siete moliendas) y la reservas para recoger en barra.

Estilo: **Orgánico táctil**. Efecto protagonista: `liquido` (superficie de café en shader). Técnicas de scroll: escena fija con scrub (hero), galería horizontal fijada (moliendas) e imagen que se expande (tueste).

## Momento «guau» (hero, `#hero`, 360 vh)

- 0 %: superficie de café a pantalla completa. Con el ratón se remueve como con una cucharilla (remolino que sigue al cursor). Sin ratón (móvil o grabación) una cucharilla imaginaria gira despacio.
- 10–30 %: cae la leche en el centro y gira con el café.
- 22–60 %: la mancha se asienta en un corazón de latte art con capas y la cola del corte.
- 62–94 %: la pantalla se encoge hasta ser una taza vista desde arriba sobre el fondo verde; aparece «Mismo grano, siete moliendas.».
- Para el vídeo: grabar de `y: 0` a `#moliendas` en 7–9 s. Escala 1 o 1,5 (no 2).

## Acción principal en móvil (390 px)

- Barra fija abajo con **Reservar bolsa** (cereza) y botón redondo de **llamar** (`tel:+34948000000`). Se oculta al llegar a la reserva.
- Formulario real con radios: cafetera, café, peso y día. El total cambia en directo (12,90 € → 24,50 € con 500 g).
- Estados: sin cafetera → error «Elige tu cafetera: sin ella no sabemos cómo molerlo.» y los chips rebotan; al enviar, «Reservando…» 0,7 s y tarjeta **Bolsa reservada** con el resumen.
- Atajos de URL: `?estado=reservada` (confirmación con moka) y `?estado=error` (error visible).

## Tres decisiones que corrigen errores típicos de las webs de cafeterías

1. **La carta no es un PDF ni una foto de la pizarra.** Las moliendas, los orígenes y la barra están en texto real, con precios en cifras tabulares y legibles en el móvil.
2. **La acción se ve sin buscarla.** Reservar y llamar están siempre a un pulgar en el móvil; en escritorio, en la cabecera. Nada de «escríbenos por Instagram».
3. **Horario y dirección arriba, en el primer pantallazo.** «Abierto hoy de 8:00 a 20:00 · Calle Curia» en el hero, en vez de un mapa embebido al final que tarda en cargar.

(Extra para «errores»: una foto de stock de un barista no dice nada del servicio; aquí el servicio se ve con texturas generativas del tamaño real de cada molienda.)

## Microinteracciones

- Manchas de molienda que se deforman hacia el cursor y vuelven con muelle (escritorio).
- Botones magnéticos (hasta 8 px), con salida suave sin rebote.
- Chips que se aprietan y rebotan al elegir.
- Días de la semana (Martes, Miércoles, Jueves a sábado) que se encienden al leerlos.

## Datos ficticios

Teléfono 948 000 000, correo hola@zurrut-cafe.example, calle Curia sin número. Precios de ejemplo. Sin testimonios.
