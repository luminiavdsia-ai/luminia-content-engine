# Pujamar · sistema de diseño

Marisquería ficticia en el Grau de Valencia. Apartas tu pieza antes de las cuatro, la compran en la subasta de las cinco y la cenas a las nueve. Pagas el precio de lonja más 24 € por persona.

## Idea
La web empieza a 600 metros de profundidad y el scroll sube tu cena hasta la superficie. «Pujar» es subir en valenciano y ofrecer dinero en una subasta. Estilo: retrofuturo técnico. Referencia de época: las ecosondas de color de los barcos de pesca.
Carácter: exacto, salado, franco.

## Logotipo
«Pujamar» en Handjet 600, sin símbolo. Icono: el plomo de sondar.

## Color
| Nombre | Valor | Uso |
| --- | --- | --- |
| Hondo | `#080F5C` | Agua a 600 m |
| Azul de sonda | `#0B1A8C` | Agua, reserva |
| Amarillo de eco | `#FFD02B` | Superficie, acción principal, pie |
| Rojo de eco fuerte | `#D9210D` | Precio pulsado |
| Hielo | `#F4F1E4` | Cocina, horario, formulario |
| Tinta | `#0A0F3D` | Texto sobre claro |

Las piezas usan rampas de ocho tintas (`RAMPAS` en `mariscos.js`). Colores planos; el paso entre tintas se hace con tramado, nunca con degradado.

## Tipografía
- **Handjet** 500 y 600: títulos, cifras, horas y logotipo. Es una letra de celdas, como el eco.
- **Chivo** 400 a 600: texto e interfaz. Entre 17 y 22 px; 14 px en los topes de precio en móvil.

## Componentes
- Plomo con etiqueta de metros: es el detalle propio de la marca.
- Botón rectangular de 52 px, amarillo sobre azul o tinta sobre amarillo. Sin radios ni sombras.
- Formulario con piezas, pasos de cantidad, cinco noches y total máximo en grande.
- Barra inferior de móvil: Llamar y Apartar mi cena.

## Movimiento
1. **Ecosonda (efecto protagonista):** cada pieza llega en bloques gruesos y un haz la afina de izquierda a derecha.
2. **Ascenso fijado:** gamba 600 m, cigala 380 m, langostino 40 m, clóchina 6 m y superficie.
3. **Subasta a la baja:** el precio cae de 96,00 a 61,40 €/kg, se pulsa y se despliega la cuenta.
4. **Del eco al plato:** el haz convierte la imagen tramada en la foto real.
5. **Horario a escala:** cada tramo mide lo que dura.

Sin Lenis en grabación. Con movimiento reducido o sin WebGL, todo queda fijo y legible.
