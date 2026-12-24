# Renglo · notas para el vídeo

Concepto de empresa ficticia. Dietistas-nutricionistas en Santander que leen los tickets de la compra de un mes y cambian cinco renglones.
Estilo: editorial cinético. Efecto protagonista: `ticket-impreso`.

## Momentos por posición de scroll (escritorio, 1440 × 900)
| Momento | Scroll | Qué se ve |
| --- | --- | --- |
| Hero | 0 | «Trae el ticket del súper» y el ticket sobre el muro rosa |
| **Guau** | 0 a 4600 | El titular se aplasta, el ticket sube y el rotulador cambia cinco renglones |
| Entrada en el papel | 4600 a 5700 | «Cambian 5» y la cámara entra recta en el papel |
| Método | 6300 a 14400 | Mandas, Leemos, Cambiamos, Compramos, con los alimentos en trama |
| Motivos | `#motivos` + 0 a 4100 | Siete palabras sobre un rodillo |
| Precios | `#cuenta` | El rotulador marca «El mes completo» |
| Reserva | `#reserva` | Sube el resguardo de la cita |
| Cierre | `#pie` hasta el final | Las rayas rosas llenan la pantalla: «Se acabó el rollo» |

## Interacciones
- Reserva: `#opsDia label`, `#opsHora label` y `#opsQue label` cambian el resguardo al momento. `#nombre`, `#telefono` (600 000 000) y `#enviar`. Vacío enseña el error; completo, el sello «Cita guardada».
- Móvil: barra fija `#barra` con «Llamar» y «Reservar lectura». Se esconde en la reserva.

## Tres decisiones que corrigen errores del sector
1. Ni manzanas con metro ni cuerpos de antes y después: el protagonista es la compra real.
2. Precios cerrados a la vista, y también lo que no se cobra porque no se hace.
3. Una acción concreta (reservar la lectura, con día y hora) en lugar de «pide información».

## Grabación
Sin Lenis si `navigator.webdriver`. El ticket solo se dibuja cuando cambia el scroll.
En móvil, `#barra` y `.cambios` llevan `opacity: .996` a propósito: con 1, Chrome recorta el lienzo WebGL por arriba. No cambiarlo.
