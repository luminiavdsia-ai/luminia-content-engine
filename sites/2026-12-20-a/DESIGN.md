# Leuna · clínica dental con laboratorio propio (Vitoria-Gasteiz)

> Concepto de diseño de Luminia. Negocio ficticio.

## La idea

Leuna es una clínica dental del Casco Viejo de Vitoria con el laboratorio de cerámica en la planta de arriba. Las carillas, coronas e incrustaciones se hacen a diez metros del sillón: el ceramista baja, toma el color contigo junto a la ventana (luz de norte, sin focos) y, si el tono no convence en la prueba, lo corrige esa misma mañana.

La web es una **galería**: fondo negro de vitrina, piezas de porcelana iluminadas como si fueran obra expuesta. Nada de sonrisas de banco de imágenes.

## Logotipo

Tipográfico: `leuna` en Gloock, minúsculas, con un punto final en rojo papel de articular (`leuna.`). Al lado, en Public Sans 13 px: «clínica dental · laboratorio». Sin símbolo.

## Paleta (modo oscuro, «vitrina»)

| Rol | Color | Uso |
| --- | --- | --- |
| Vitrina | `#0B0B0A` | Fondo. Casa con el negro de las fotos de producto |
| Peana | `#161614` | Superficies, tarjetas, campos |
| Línea | `#ECE6DA` al 12 % | Filetes de 1 px |
| Porcelana | `#ECE6DA` | Texto principal (17:1) |
| Gris escayola | `#A39C8F` | Texto secundario (7:1) |
| Papel de articular | `#E8654A` | Acento único: botones principales, punto del logo, hueco elegido (6:1 sobre la vitrina; texto `#0B0B0A` encima) |

Los tonos de la guía de colores (A1 … D4) son la única «paleta extra» y solo viven en el abanico del hero.

## Tipografía

- **Gloock** (OFL) para titulares, solo 400. Tamaños: 88/64/44/28 px en escritorio; 48/38/30/24 en móvil. Interlineado 1,02 a 1,1, tracking −0,01 em.
- **Public Sans** (OFL) para texto, 400 y 500. 17 px de base (16 en móvil), interlineado 1,6, medida máxima 62 ch. Cifras tabulares en precios y horas.
- Sin etiquetas en mayúsculas espaciadas. Los rótulos pequeños van en minúscula de frase.

## Ritmo y espaciado

Escala de 4 px: 8, 12, 16, 24, 32, 48, 64, 96, 144. Secciones separadas por 144 px en escritorio y 96 en móvil. Márgenes laterales de 48 px (20 en móvil). Radios: 4 px en campos y huecos, 999 px solo en botones, 14 px en tarjetas grandes.

## Componentes

- **Botón principal:** píldora de papel de articular con texto vitrina, 48 px de alto. Hover: se oscurece un paso; pulsado: escala 0,98. Foco: anillo de 2 px porcelana con 3 px de separación.
- **Botón secundario:** texto porcelana con filete inferior que se dibuja al pasar.
- **Muestra de color (tab):** mango de acero satinado y diente con degradado de material (cervical cálido → incisal translúcido). Lleva el código grabado en el mango.
- **Figura de galería:** foto sin marco, pie en dos líneas (cuándo · qué), cifras tabulares.
- **Tarjeta de tratamiento:** peana `#161614`, foto a la derecha, precio «desde» visible y tres cosas que incluye.
- **Selector de cita:** chips de motivo, siete días, huecos de 30 min (ocupados tachados), nombre y teléfono. Estados: vacío, elegido, error, enviando y confirmada.
- **Barra móvil:** fija abajo tras el hero, «Llamar» y «Pedir cita», 56 px.

## Movimiento

- Lenis (lerp 0,08) con el reloj de GSAP, desactivado si `navigator.webdriver` o `prefers-reduced-motion`.
- **Momento protagonista (abanico 3D):** la guía de dieciséis tonos se abre en abanico con el scroll, gira como un dial hasta dejar la A2 vertical en el centro y esa muestra se convierte en la foto de las carillas a pantalla completa (`clip-path`).
- **Galería horizontal fijada:** el recorrido del caso, del gabinete al horno, con parallax interior de cada foto.
- **Tarjetas apiladas:** los tratamientos se apilan; la anterior se hunde y se inclina.
- Curvas `power3.out` y `power2.inOut`. Nada late ni flota. Con movimiento reducido, todo aparece en su estado final.

## Tono

De tú, concreto, vitoriano sin folclore. Nombres de calles, horas y precios en vez de adjetivos. Nunca «sonrisa perfecta», nunca «experiencia».
