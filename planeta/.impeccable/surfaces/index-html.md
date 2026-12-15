---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: ["app.js","estilo.css","mundo.js"]
---

# Planeta Luminia: vista principal

Scope: planeta/index.html (mundo 3D en mundo.js, interfaz en app.js y estilo.css). Mode: experience. Audiencia y tarea en PRODUCT.md: un rato al día en el móvil, primero «cómo va el día», luego quién te llama, luego cada habitante. Mobile-first (390 px), escritorio después.

Constraints: cero tokens; datos reales; plátano-teléfono como forma fija de «te necesito»; sin violeta ni lila (taste); tipografía del reparto de taste: Anybody (rótulos) + Onest (texto), autoalojadas.

## Direction contract

THESIS: El planeta es un plano ilustrado de pueblo con la ruta del día dibujada de casa en casa: saber cómo va el día es leer hasta dónde llega la tinta. Rechaza el HUD de juego acogedor (tarjetas redondeadas color crema, pastillas, pastel) y el centro de control oscuro con paneles translúcidos.

OWN-WORLD: Mar de imprenta azul ultramar con trama de olas; tierra en gouache plana (verde prado, ocre de campos, tejas terracota, muros blanco tiza) con contorno de tinta azul noche en casas, monitos, nubes y silueta del planeta; sombreado en tres tonos, sin halo atmosférico. Interfaz como cartelas de plano: hoja blanca fría, filete doble de tinta, esquinas casi rectas, sin sombras difusas. Leyenda con paradas numeradas en círculos de tinta. Un solo color para «ahora»: bermellón. Amarillo plátano solo para el plátano. Rótulos en Anybody ancha de caja alta; texto en Onest; cifras tabulares en posiciones fijas.

STORY: Abre en el móvil, ve la ruta del día sobre el planeta y en la cartela «paso 4 de 10 · ahora Crítica, Lupo». Si suena un plátano, la cartela lo pone primero y un toque le lleva al habitante. Toca una parada de la leyenda o una casa: el planeta vuela hasta ella y una hoja muestra quién es, qué hace ahora y desde cuándo, más lo de hoy. Vuelve al plano con un gesto.

FIRST VIEWPORT: 390x844: cartela a todo el ancho arriba (nombre pequeño, fecha, número de parada grande «4/10» y la parada en curso con su habitante); el planeta con la ruta ocupa el centro; abajo, la leyenda asomada como tira de diez paradas numeradas (hechas en tinta llena, la de ahora en bermellón, pendientes en contorno) con el asa «Leyenda» e «Informe». Escritorio: cartela arriba a la izquierda, leyenda como columna fija a la derecha, planeta centrado. Acción principal: tocar una parada.

FORM: candidata 4 de 7 de la lista propia (plano ilustrado de pueblo), seed:70c932da21e6314f. Subidas de las rivales: avance parada a parada (instalador), un color solo para «ahora» (portal), cifras fijas (nixie), ficha de tres pisos (pulp), estado en la luz (sotobosque), rótulos al borde con líneas guía (disco).

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
