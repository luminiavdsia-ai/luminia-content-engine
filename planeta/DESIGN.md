---
name: Planeta Luminia
description: Plano ilustrado de pueblo donde se lee cómo va la producción del día
colors:
  mar: "#1d3f8f"
  mar-noche: "#102a66"
  papel: "#f7f8fb"
  papel-2: "#eceff5"
  tinta: "#14213d"
  tinta-2: "#46526b"
  regla: "#c9cfdc"
  ahora: "#e8452c"
  ahora-texto: "#b8301b"
  platano: "#f2b134"
  prado: "#5fb860"
  bosque: "#3f9b57"
  campos: "#c9862c"
  arena: "#e3a53c"
  agua: "#2f6fd0"
  teja: "#c8553d"
typography:
  rotulo:
    fontFamily: "Anybody, Arial Narrow, sans-serif"
    fontSize: "15px"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "0.04em"
    fontVariation: "'wdth' 140"
  titulo:
    fontFamily: "Anybody, Arial Narrow, sans-serif"
    fontSize: "20px"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "0.02em"
    fontVariation: "'wdth' 135"
  seccion:
    fontFamily: "Anybody, Arial Narrow, sans-serif"
    fontSize: "13px"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "0.05em"
    fontVariation: "'wdth' 125"
  cuenta:
    fontFamily: "Anybody, Arial Narrow, sans-serif"
    fontSize: "25px"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.02em"
    fontFeature: "'tnum'"
  texto:
    fontFamily: "Onest, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.45
    fontFeature: "'tnum'"
rounded:
  plano: "3px"
  disco: "50%"
spacing:
  borde: "10px"
  hoja: "16px"
  asa: "64px"
components:
  cartela:
    backgroundColor: "{colors.papel}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.plano}"
    padding: "12px 14px"
  boton:
    backgroundColor: "{colors.papel}"
    textColor: "{colors.tinta}"
    typography: "{typography.seccion}"
    rounded: "{rounded.plano}"
    height: "44px"
  boton-activo:
    backgroundColor: "{colors.tinta}"
    textColor: "{colors.papel}"
  disco-hecho:
    backgroundColor: "{colors.tinta}"
    textColor: "{colors.papel}"
    rounded: "{rounded.disco}"
    size: "21px"
  disco-ahora:
    backgroundColor: "{colors.papel}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.disco}"
    size: "21px"
  disco-pendiente:
    backgroundColor: "{colors.papel}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.disco}"
    size: "21px"
  llamada:
    backgroundColor: "{colors.platano}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.plano}"
    padding: "6px 10px"
---

# Design System: Planeta Luminia

## Overview

**Creative North Star: "El plano del pueblo"**

El planeta es un plano ilustrado de pueblo impreso: un mar de imprenta, tierra en gouache plana, casas y monitos con contorno de tinta, y la ruta del día dibujada de casa en casa. Saber cómo va el día es leer hasta dónde llega la tinta: los tramos hechos van entintados, el tramo de ahora va en bermellón y lo que falta son puntos blancos. La interfaz son las piezas de un plano: una cartela con filete doble arriba, una leyenda numerada (abajo en el móvil, a la derecha en escritorio) y rótulos en placas de papel con línea guía.

Rechaza dos caminos: el HUD de juego acogedor (tarjetas crema redondeadas, pastillas, pastel, lila, letra redondita) y el centro de control oscuro con paneles translúcidos y neón.

**Key Characteristics:**
- Mar ultramar con trama de olas; nunca degradados ni halos.
- Tinta azul noche para contornos, filetes, texto y lo terminado.
- Un único bermellón para «ahora» y un único amarillo para el plátano-teléfono.
- Rótulos anchos de caja alta (Anybody) y texto en Onest, siempre con cifras tabulares.
- Sombreado en tres tonos planos (toon) en el 3D, sin brillos ni reflejos.

## Colors

Tintas de imprenta sobre papel blanco frío: pocas, planas y con un papel fijo para cada una.

### Primary
- **Tinta azul noche** (#14213d): contornos, filetes, texto, botones activos y paradas hechas.
- **Bermellón de ahora** (#e8452c): solo el tramo y la parada en curso (anillo y tubo de la ruta). Para texto se usa su versión oscura (#b8301b).

### Secondary
- **Amarillo plátano** (#f2b134): solo el plátano-teléfono y la franja de llamada.

### Neutral
- **Mar de imprenta** (#1d3f8f; de noche #102a66): fondo de la página, con trama de olas (#2a52a6).
- **Papel frío** (#f7f8fb) y **papel 2** (#eceff5): cartela, hoja, placas de rótulos y estados de pasar el ratón.
- **Tinta suave** (#46526b) y **regla** (#c9cfdc): texto secundario y filetes finos de las listas.

### Tierra (3D)
- **Prado** (#5fb860), **bosque** (#3f9b57), **campos** (#c9862c), **arena** (#e3a53c), **agua** (#2f6fd0), **teja** (#c8553d), **nieve** (#f7f8fb), con los laterales de cada casilla oscurecidos hacia la tinta.

**The Un Solo Ahora Rule.** El bermellón marca una sola cosa: lo que está pasando ahora. Si dos elementos lo llevan, uno sobra.

**The Plátano Rule.** El amarillo plátano solo aparece cuando alguien te llama. Fuera de eso no se usa.

## Typography

**Rótulo:** Anybody (variable, ancho 50–150 %, peso 100–900), siempre en caja alta, ancho entre 105 y 140 % y peso 800: los nombres de un plano.
**Texto:** Onest (variable), peso 400–600, para todo lo que se lee de corrido.

### Hierarchy
- **Título de cartela** (800, 15px, ancho 140 %, tracking 0.04em): «Planeta Luminia».
- **Título de hoja** (800, 20px, ancho 135 %): nombre del habitante o del informe.
- **Sección** (800, 13px, ancho 125 %, tracking 0.05em, tinta plena): cabeceras de bloque en la hoja.
- **Cuenta** (800, 25px, tabular): «6/10» junto a la fila de paradas.
- **Texto** (400, 15px, interlineado 1.45, tabular): cuerpo y datos.
- **Etiqueta** (800, 12px, caja alta): términos de las fichas de tres pisos.

**The Cifras Quietas Rule.** Toda cifra (hora, paso, coste) va en números tabulares y en una posición fija; cambiar una no mueve nada alrededor.

## Layout

Una pantalla, sin desplazamiento de página: el planeta ocupa todo el fondo y la interfaz flota en tres piezas fijas.

- **Móvil (menos de 900px):** cartela arriba a todo el ancho (márgenes de 10px); hoja abajo, plegada en un asa de 64px (pestaña «Leyenda» con tirador y botón «Informe»), que se despliega hasta el 56 % de la altura. Con una ficha o el informe abiertos, la cartela se queda en título, paradas y estado, y la casa enfocada se ve en el hueco entre las dos piezas.
- **Escritorio (desde 900px):** cartela de 380px arriba a la izquierda y hoja como columna fija de 380px a la derecha; el planeta se dimensiona para caber entre ambas.
- **Ritmo:** filas de lista de al menos 52px, botones de 44px, más aire encima de cada título de sección (24px) que debajo (8px).

## Elevation & Depth

Plano impreso: sin sombras difusas. La profundidad la dan el filete doble (`inset 0 0 0 3px papel, inset 0 0 0 4px tinta`) y, en el 3D, las sombras proyectadas del sol sobre las casillas.

**The Papel No Flota Rule.** Ninguna pieza de la interfaz lleva sombra con desenfoque; se separa del mar por su borde de tinta.

## Shapes

Esquinas casi rectas (3px) en todo lo que es papel; círculos solo para los discos de parada. Bordes de tinta de 2px en piezas grandes y de 1,5px en placas y sellos. En el 3D, casillas hexagonales con hueco de tinta entre ellas y silueta entintada del planeta.

## Components

**Cartela.** La caja del título del plano: papel, borde de tinta de 2px más filete interior, título, señal (en directo, produciendo o solo datos locales), fecha con la producción del día, la cuenta «n/10», la fila de diez discos unidos por una línea de puntos y la línea de estado. Si alguien llama, debajo aparece la franja de llamada.

**Disco de parada.** Círculo de 21px con su número. Hecho: relleno de tinta. Ahora: papel con anillo bermellón doble. Parado: borde bermellón discontinuo. Pendiente: papel con borde de tinta.

**Botón.** 44px de alto, papel con borde de tinta, rótulo en caja alta. Al pasar el ratón, papel 2; al pulsar, baja 1px; activo, invertido en tinta. Foco: contorno amarillo de 3px.

**Franja de llamada / plátano-teléfono.** Amarillo plátano con borde de tinta, el plátano dibujado vibrando y el mensaje. En la ficha incluye «Visto, cuelga».

**Rótulo del planeta.** Placa de papel con filete de tinta, disco de parada delante y una línea guía hasta la casa. Se mantiene dentro de la pantalla y la línea se desplaza para seguir apuntando a su casa.

**Ficha de tres pisos.** Cabecera con la cara del monito, el nombre y la parada; después tres filas fijas (Ahora, Desde o A las, Es), el lema y los bloques de datos en filas tabulares.

**Hoja.** Leyenda, ficha o informe en el mismo contenedor; la vista cambia y el contenedor no.

## Do's and Don'ts

### Do:
- **Do** dibujar los iconos a trazo (2,2px, extremos redondos) o en el 3D como formas; nunca usar caracteres ni emojis como icono.
- **Do** mostrar las cifras como filas tabulares (`dl.datos`), no como número grande con etiqueta pequeña.
- **Do** orientar el planeta hacia el borde de la tinta (la parada en curso o la parada parada) cuando cambia.
- **Do** mantener los diez discos visibles en la cartela también con una ficha abierta.

### Don't:
- **Don't** usar crema, pastel, lila ni violeta, ni en la interfaz ni en el planeta.
- **Don't** usar sombras difusas, cristal, degradados de fondo ni halos de atmósfera.
- **Don't** usar el bermellón ni el amarillo plátano para nada que no sea «ahora» y «te llama».
- **Don't** usar fuentes redonditas ni la fuente del sistema como voz de rótulo.
