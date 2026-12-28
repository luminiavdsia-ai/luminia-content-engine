# Quedria · DESIGN.md

Hotel boutique ficticio en Malasaña, Madrid. **El número de cada puerta son sus decibelios** (de 16 a 24). La noche que pase de 25 dB con la ventana cerrada no se paga.

## Idea
Las mismas líneas que dibujan el ruido de Madrid dibujan tu cama. Referencia de época: los sintetizadores de vídeo por barrido de los setenta y el dial de una radio.
Carácter: exacto, nocturno, con humor seco. Estilo: retrofuturo técnico.

## Color
| Token | Valor | Uso |
| --- | --- | --- |
| Noche | `#0B1A1A` | Fondo, tinta sobre claro |
| Celadón | `#C5DDD2` | Silencio: líneas en calma, reserva |
| Pálido | `#E2EEE7` | Cámara de aire, campos |
| Ruido | `#FF6A3A` | Solo lo que suena: calle, aguja, sección del disco |
| Luz | `#FFCB6B` | Lámpara, acción principal, lana |

El color informa: celadón es bajo, amarillo es medio y naranja es alto, como en un vúmetro.

## Tipografía
- **Michroma** (400): títulos, logotipo y cifras. Frase normal, sin versalitas ni mayúsculas.
- **Martian Mono** (anchura 85 %, 400 a 600): texto, datos y controles. 15 px en escritorio, 14 en móvil, interlineado 1,7.

## Componentes
- Medidor de decibelios con treinta segmentos.
- Dial de nueve habitaciones (botones de opción reales, se maneja con teclado).
- Botón: 52 px de alto, radio 4, amarillo con tinta oscura. En la reserva, noche con texto claro.
- Barra inferior de móvil: Llamar y Reservar.

## Movimiento
- Relieve de barrido (`relieve.js`): un campo de alturas pintado con renglones. Un círculo de silencio lo cruza desde el centro.
- Muro: recorrido horizontal fijado; la onda avanza y pierde fuerza en cada capa.
- Ventana: una línea plana se abre hasta ser foto. Disco: el surco se graba con el scroll.
- Nada vibra en reposo salvo la calle, que es lo que hace ruido.
- Con movimiento reducido, cada escena queda en su estado final.
