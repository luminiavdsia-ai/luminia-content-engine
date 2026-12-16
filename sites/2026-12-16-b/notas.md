# Notas para el vídeo · Oskarbi

## Momento «guau» (hero, formato antes-después)
- Carga: cristal empañado con gotas y el titular «Hay días en que todo se ve *empañado*.» que se enfoca palabra a palabra.
- Scroll de 0 a ~2,2 pantallas: el vaho se limpia desde el centro y el claro crece de forma continua desde el centro entre el 10 % y el 70 % del recorrido (centro nítido y bordes aún empañados en los fotogramas intermedios) y aparece el sendero, tratado hacia la niebla; entra «Se aclara hablando. A veces, *caminando*.» letra a letra y sube el panel de cristal.
- Cursor o dedo sobre el hero: limpia el vaho a su paso y se vuelve a empañar en ~4 s (acción `hover` encadenada en la toma).
- Reloj fijable con `?t=segundos` o `window.__t`. Grabar a escala 1,5 (o 1).

## Técnicas de scroll
- `#hero`: escena fija con scrub (340 vh).
- `#caminar`: imagen que se expande + frase por líneas (300 vh).
- `#tramos`: galería horizontal fijada con parallax.

## Acción principal en móvil (390 px)
- Barra inferior de cristal con **Llamar** (`tel:+34945000000`) y **Pedir conversación** (ancla `#reservar`); aparece al dejar atrás el 30 % del hero.
- Formulario `#formulario`: selector `#segmento` (En consulta / Caminando / Online), franjas, nombre, teléfono y botón `#enviar`.

## Estados que se pueden enseñar
- `?sitio=caminando` · selector con «Caminando» marcado y la línea «Tú eliges el tramo del Anillo Verde · 50 min · 65 €».
- Clic en las opciones del selector: la pieza de tinta se desliza (0,55 s).
- `#enviar` con campos vacíos o `?estado=error`: mensaje de error y bordes en rojo.
- Envío válido: «Enviando…» 0,9 s y luego «Recibido.» con check que se dibuja. Directo: `?estado=enviada`.
- Hover: filas de «Qué tratamos» con fondo de cristal, luz que sigue al cursor en los paneles, botón ámbar magnético, subrayado que se dibuja en el menú.

## Detalle en primer plano
El selector de sitio dentro de la caja de cristal (sección `#reservar`) o las gotas del hero ampliadas.

## Ronda 2
- Gotas planas de condensación (radio de 2 a 5 px), sin brillo ni sombra; franja limpia de gotas bajo el menú (96 px).
- Foto del hero desaturada en el shader (saturación ~0,4 y velo verde grisáceo); la reserva usa ahora pixabay-4685230 con `saturate(.55)` y velo.
- Pista del hero a 17 px en tinta sobre pastilla de cristal.
- «Qué tratamos»: título, enfoque y enlace fijados juntos en la columna izquierda; menos relleno en «Tres sitios».
- Móvil: segundo titular en 2 líneas, galería de tramos compactada para que la barra inferior no tape los textos, botones de la barra de 48 px y oculta al llegar a `#enviar`.
- Detector: `impeccable detect` devuelve `[]` (capturas/impeccable-detect.json).
