# Vereda Reformas · sistema de diseño

> Concepto de diseño de Luminia. Vereda Reformas es una empresa ficticia de Sevilla.

## Mundo: cal y zócalo

La casa sevillana de toda la vida: paredes encaladas, un zócalo pintado de almagra a la altura de la rodilla, una cenefa fina de albero que lo separa del blanco y las rejas de forja como única línea negra. La web es esa pared. Arriba, la cal (aire, texto, el presupuesto); abajo, el zócalo, que crece hasta ocupar la sección de contacto. Nada de azulejo trianero ni farolillos: el tópico se queda fuera.

El mecanismo del negocio (presupuesto cerrado por partidas y fecha de entrega en contrato) se cuenta con un objeto que el cliente conoce: el presupuesto de obra, con sus capítulos, mediciones, precio unitario e importe. Es el componente firma de la marca.

## Logotipo

- Palabra «Vereda» en Gloock 400, sin adornos.
- Debajo, una regla de almagra de 3 px que mide exactamente lo que la palabra: el zócalo.
- Descriptor «reformas · Sevilla» en Hanken Grotesk 500, 12 px, a la derecha de la palabra o debajo en móvil.
- Nunca en degradado, nunca con símbolo añadido.

## Paleta

| Rol | Nombre | Hex | Uso |
| --- | --- | --- | --- |
| Fondo | Cal | `#F3EEE3` | Fondo general |
| Superficie | Cal vieja | `#E9E2D3` | Hover de filas, fondos de bloque |
| Papel | Papel de obra | `#FBF8F1` | Hoja del presupuesto, campos del formulario |
| Texto | Hierro | `#1E1A16` | Titulares, texto, pie |
| Texto secundario | Hierro gastado | `#5A5048` | Texto de apoyo (6,8:1 sobre cal) |
| Acento | Almagra | `#8A3A22` | Zócalo, botón principal, subtotales, sello (8,6:1 con cal) |
| Línea | Albero | `#C8922E` | Solo la cenefa de 3 px y el borde del polvo en el efecto. Nunca texto |
| Filetes | Hierro al 14 % | `rgba(30,26,22,.14)` | Separadores de 1 px |

Regla: el almagra aparece como mucho dos veces por pantalla (botón y un dato). El albero es una línea, no un color de relleno.

## Tipografía

- **Titulares:** Gloock 400 (SIL OFL). Romana de alto contraste con remates afilados, como los rótulos pintados sobre cal. Solo en un peso: la jerarquía va por tamaño.
  - H1 escritorio 76/78 px, móvil 44/46 px, tracking -0,02 em.
  - H2 escritorio 52/56 px, móvil 34/38 px.
  - H3 30/34 px.
- **Texto:** Hanken Grotesk 400 y 500 (SIL OFL). Cuerpo 18/28 px en escritorio, 17/26 px en móvil. Medida máxima 62 caracteres.
- **Cifras:** Hanken con `tabular-nums` en precios, mediciones y fechas. Formato español: `1.400,00 €`, `24,6 m²`.
- Sin mayúsculas espaciadas como etiqueta. Sin cursivas de énfasis.

## Espaciado y rejilla

- Escala de 4 px: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128.
- Contenedor de 1320 px con márgenes de 40 px (escritorio) y 20 px (móvil).
- Rejilla de 12 columnas; el hero parte en 5 + 7.
- Entre secciones: 128 px en escritorio, 88 px en móvil. Más aire encima de un titular que debajo.

## Componentes

- **Botón principal:** almagra, texto cal, 52 px de alto, radio 2 px (esquinas de obra, no de app). Hover: hierro. Pulsado: baja 1 px. Foco: anillo de 2 px de hierro con separación de 3 px.
- **Enlace secundario:** texto hierro subrayado con desplazamiento de 5 px; la flecha avanza 4 px al pasar.
- **Fila de servicio:** nombre en Gloock 40 px, descripción, plazo habitual y precio desde en columnas tabulares; filete de 1 px entre filas. Hover: fondo cal vieja.
- **Hoja de presupuesto:** papel sobre cal vieja con sombra corta y suave (0 10px 30px de hierro al 10 %). Cabecera con número, obra y superficie; pestañas Baño y Cocina; capítulos con sus partidas (concepto, medición, precio, importe); partidas opcionales con casilla; pie con base, IVA al 10 %, total y fecha de entrega. Sello circular en almagra «precio cerrado».
- **Formulario:** campos de papel con filete inferior de 1 px, etiqueta encima, 52 px de alto. Error en almagra con texto que explica cómo corregir.
- **Iconos:** Lucide, trazo 1,75, 20 px, color del texto.

## Movimiento

- **Protagonista: el derribo.** El baño antiguo se deshace en polvo de obra de izquierda a derecha, cae con gravedad y deja ver un baño reformado a través de una neblina que se asienta. Three.js (puntos por píxel con umbral de ruido) dibujado a partir del tiempo: acepta `?t=segundos` y `window.__t`. Ciclo de 10 s. Control para arrastrar entre antes y después y botón de pausa.
- **Resto:** entrada del titular por líneas (subida de 16 px y opacidad, 0,7 s, `cubic-bezier(0.16, 1, 0.3, 1)`), y el total del presupuesto que cuenta al marcar una partida opcional. Nada más se mueve.
- `prefers-reduced-motion`: sin polvo ni entradas; la imagen muestra el después y el control cambia entre las dos fotos.

## Tono

De tú, concreto y tranquilo, como un jefe de obra serio. Se habla de partidas, metros, semanas y fechas. Barrios reales de Sevilla (Nervión, Triana, Los Remedios, la Macarena) y el Aljarafe. Nada de «soluciones integrales» ni «tu hogar soñado».
