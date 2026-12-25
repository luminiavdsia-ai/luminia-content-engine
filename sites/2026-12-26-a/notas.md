# Perpalo · notas para el vídeo

Concepto de empresa ficticia. Estilo: galería cinética. Efecto protagonista: `barra-que-se-carga`.

## Momentos por posición de scroll (escritorio, 1440 × 900)
| Momento | Scroll | Qué se ve |
| --- | --- | --- |
| Hero | 0 | «Tu barra, puesta antes de que llegues» y cinco discos en el aire |
| **Guau 1** | 700 a 2700 | Los discos encajan uno a uno y la cifra sube de 15 a 82,5 kg |
| **Guau 2** | 2700 a 3900 | La barra gira, quedan anillos concéntricos y se entra por el centro |
| Lema | 3900 a 5310 | «Un kilo y cuarto más por lado» sobre tomate |
| Galería | `#pesa` + 0 a 3900 | Seis fotos ensartadas en la barra, de 1,25 a 25 kg |
| La clase | `#hora` + 0 a 2700 | Cuatro tarjetas apiladas |
| Horario y precios | `#horario`, `#precios` | Barras libres por hora y precios cerrados |
| Reserva | `#reserva` | Cada dato pone un disco |
| Pie | final | Los anillos ruedan y dejan «Perpalo» |

## Interacciones
- Horario: `.tabla button[data-d="3"][data-h="18:15"]` lleva a la reserva con día y hora puestos.
- Reserva: `#f-dia label:nth-child(4)`, `#f-hora label:nth-child(7)`, `#f-nivel label:nth-child(1)`, `#nombre`, `#telefono` (600 000 000) y `#enviar`. Vacía enseña los errores; completa cierra los topes y confirma.
- Móvil: `#barra-movil .llamar` y `#barra-movil .res`. Se esconde en la reserva.

## Tres decisiones que corrigen errores del sector
1. Ni fondo negro ni cuerpos sudados: se enseña el servicio, la barra ya montada.
2. Horario con plazas y precios a la vista, sin «pide información».
3. Se habla a quien no ha cogido una barra nunca: qué pasa el primer día, con cuánto peso y por cuánto dinero.

## Grabación
- Sin Lenis si `navigator.webdriver`.
- El WebGL dibuja como mucho una vez por fotograma y se para cuando el tomate tapa la escena. En Chrome sin pantalla, el tramo 3600 a 3850 va lento (cerca de 1 s por fotograma): es normal, no es un cuelgue.
- El nombre no se ha podido contrastar en buscadores ni registros de marcas: conviene una comprobación manual.
- `capturas/*-seccion-02.png` sale vacía porque el capturador oculta los elementos pegajosos y el hero lo es: para valorarlo, usar `recorrido-escritorio-*.png` y las hojas de fotogramas.
