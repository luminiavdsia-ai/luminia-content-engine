# Trujaz · sistema de diseño

Despacho de vino de grifo en La Magdalena, Zaragoza (negocio ficticio). Nombre inventado a partir de «trujal» y Zaragoza.

**Servicio diferencial:** cuatro depósitos de hormigón con los litros que quedan y el precio por litro a la vista. Se reservan litros, se trae el envase y se paga solo el vino.

## Dirección
- **Estilo:** brutalismo pulido. El hormigón es literal: el hero es el interior de un depósito.
- **Idea única:** el nivel del vino manda. Baja, sube y descubre el contenido en el hero, los paneles, los envases y el pie.
- **Contra el tópico:** ni barricas, ni escudos, ni notas de cata.

## Paleta
| Nombre | Valor | Uso |
| --- | --- | --- |
| Garnacha | `#560A20` | hero, reserva, pie |
| Hormigón | `#C7C2B8` | envases, próximas aperturas |
| Cal | `#F1EDE4` | texto sobre vino, tabla, botón principal |
| Tinta | `#190A0D` | texto, botones sobre vino claro |
| Rosado | `#E4596C` | depósito 1 |
| Macabeo | `#E2C55C` | depósito 2 |
| Vermut | `#8C2E12` | depósito 3 |

El color siempre dice qué vino es. No hay color decorativo.

## Tipografía
- **Dela Gothic One** (OFL): titulares, cifras y letras fundidas. Mayúscula de frase, nunca todo en mayúsculas.
- **Radio Canada Big** (OFL): texto. Mínimo 15 px, 17 px de base en móvil.

## Componentes
Esquinas rectas, líneas de 2 px, sin sombras. Botones de 60 px que se llenan desde abajo. Tabla de precios en la que cada casilla lleva a la reserva. Placa de litros apoyada en el nivel; en móvil es compacta y nunca tapa las letras fundidas. Envases de vidrio dibujados en SVG: canto oscurecido por capas, reflejo suave, menisco y sombra de contacto.

## Movimiento
- Escena fija con scrub: vaciar, rellenar y tres cortinas líquidas entre depósitos.
- Desplazamiento horizontal fijado con envases que se llenan.
- Foto que se expande; el vino que sube sobre el rótulo del pie.
- `prefers-reduced-motion`: sin escenas fijadas, todo en flujo normal.
