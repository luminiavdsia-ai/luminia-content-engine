# Abolla · sistema de diseño

Inmobiliaria ficticia de Logroño. Una aparejadora revisa cada casa antes de anunciarla, y la web publica primero lo malo, lo que cuesta arreglarlo y el total a pagar.

## Idea
Toda casa tiene alguna abolladura. Por eso todo está hecho de arcilla con huellas de pulgar: la casa, las maquetas, el precio, la llave y el logotipo. No hay fotos: el stock disponible no enseñaba casas de Logroño ni defectos, y las maquetas no engañan con un gran angular.

## Logotipo
«Abolla» en Bagel Fat One, tinta verde. En el pie, las seis letras modeladas en arcilla tomate con tres huellas. Sin símbolo aparte.

## Color
| Uso | Valor |
| --- | --- |
| Pera (hero, precio, pie) | `#C3CB55` |
| Tomate (la casa, el logotipo de arcilla; nunca en botones) | `#E8532F` en arcilla |
| Tinta (texto y botón principal) | `#1B2A17` |
| Teja (revisión) | `#1F4A37` |
| Rubor, cielo, crema, mostaza (un color por casa) | `#F0B5AD` `#9CC4E4` `#F6EFDC` `#F2B632` |

Colores planos, sin degradados. El volumen lo pone la arcilla.

## Tipografía
- **Bagel Fat One** (OFL): títulos, cifras y precios. Peso único, interlineado 0,86 a 1,04.
- **Reddit Sans** (OFL): texto, 400 a 700. Mínimo 16 px.
- Las cifras que cuentan van en casillas de ancho fijo para que no tiemblen.

## Forma
Radios desiguales, como cortados a mano (24/28/26/30). Las secciones de casas entran con un borde superior curvo. Sin sombras en la interfaz, salvo la barra del móvil.

## Movimiento
- **Protagonista:** la casa gira, enseña cuatro defectos, levanta el tejado, abre la fachada y la vista entra recta en el salón (secuencia de fotogramas propia).
- La masa cede: la imagen del hero y el logotipo del pie se hunden bajo el dedo y se recuperan despacio.
- Capas apiladas: cada casa cubre a la anterior, que se aplasta.
- Bolas: el volumen de cada una es proporcional a su importe.
- Canica: rueda sobre el suelo irregular mientras pasa la revisión en horizontal.
- `prefers-reduced-motion`: todo estático y legible.

## Tono
De tú, frases cortas, el defecto con su precio. Sin adjetivos de inmobiliaria.
