# Garbí · notas para el vídeo

Concepto de diseño. Garbí es un negocio ficticio de climatización en Alicante. Diferencial: mide la casa siete días con sensores antes de presupuestar (estudio de 49 €, descontable).

## Momento «guau» (hero, 0–360 vh)

- Al cargar: el salón en termografía (pared y ventana en coral y luz, suelo en salitre) y el titular que se enfoca letra a letra.
- Scroll: el aire frío baja del techo con borde irregular; la media de la estancia pasa de 30,8 a 24,0 °C y la hora avanza de 18:40 a 19:30.
- Textos por fases: titular → «El aire frío sale pegado al techo…» → «24 °C en todo el salón, con un split de 3,5 kW. Te ofrecían uno de 5».
- Final: la foto real aparece con una costura de luz.
- Sonda: en escritorio sigue al ratón y marca los grados de cada punto (ventana unos 33 °C, suelo unos 27 °C). Sin ratón (móvil o grabación) recorre la sala sola, despacio.
- Grabable a escala 1 y 1,5 (WebGL2 ligero, `preserveDrawingBuffer`). `?t=segundos` congela el ruido del shader.

## Técnicas de scroll

1. Escena fija con scrub (hero).
2. Galería horizontal fijada (`#estudio`, solo escritorio): cinco habitaciones; la curva de 24 h de cada una se dibuja al entrar y el punto del pico salta.
3. Tarjetas apiladas (`#servicios`): la anterior se hunde, se inclina y se oscurece.
4. Imagen que se expande (`#expande`): la mesa frente al mar llena la pantalla y entra el titular por líneas.

## Acción principal en móvil (botones reales)

- Barra fija abajo a partir del 60 % del hero: «Llamar» (`tel:+34965000000`) y «Reservar estudio» (ancla a `#reserva`).
- Formulario: chips de zona, vivienda y semana (la del 25 de enero sale como completa y deshabilitada), teléfono y botón «Reservar el estudio · 49 €».
- Estados: hover y foco en chips y botones; error al enviar sin teléfono (borde y mensaje en coral oscuro); carga «Reservando…» durante 0,9 s; confirmación con el resumen de lo elegido.
- Atajos por URL: `?estado=enviada` (confirmación con datos) y `?estado=error` (mensaje de teléfono que falta).

## Tres decisiones que corrigen errores típicos de las webs del sector

1. **Fotos de aparatos y logotipos de fabricantes en el hero** → aquí se enseña la casa del cliente y sus grados. El aparato sale una vez, en la tarjeta de revisión.
2. **«Pide presupuesto sin compromiso» con un formulario de diez campos y sin precios** → precios orientativos en cada servicio, el precio del estudio en el botón y una reserva de tres toques con el teléfono como único campo para escribir.
3. **El teléfono escondido en el pie cuando el aparato se ha roto en agosto** → teléfono en la cabecera, en el hero, en el aviso de averías junto al formulario y en la barra fija del móvil.

## Otros detalles para enseñar

- Cabecera que pasa de transparente sobre el hero a papel translúcido.
- Recomendación honesta: en el despacho y la cocina Garbí dice que no hace falta aparato.
- El plano de conductos se dibuja al llegar a su tarjeta.

## Ronda 2 (cambios del crítico)
- Galería: despacho de casa con baldosa y pared blanca y local a pie de calle (puerta azul, escalón de mármol), con el mismo etalonado cálido en las cinco fotos.
- Revisión anual: ilustración de línea (unidad abierta, filtro que baja con el scroll, desagüe), del mismo estilo que el plano de conductos.
- Hero: textos, lecturas y sonda se apagan en el último 8 % del scrub; velo oscuro abajo a la izquierda para el titular de la fase 3.
- Sonda automática limitada a la zona derecha y por encima del bloque de texto (en móvil, entre la cabecera y el titular).
- Galería horizontal: margen final igual al izquierdo. En móvil, filete entre habitaciones para que cada foto quede con la suya.
