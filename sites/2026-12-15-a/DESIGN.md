---
marca: Raíz Pilates (negocio ficticio, concepto de diseño de Luminia)
mundo: plano antiguo del casco de Toledo
modo: claro
---

# Raíz Pilates · sistema de diseño

## Idea

Toledo se entiende con un plano en la mano: callejones que se cierran, un río que abraza el cerro y una casa que hay que saber encontrar. La web es esa hoja de plano. El papel es el fondo, la tinta sepia es el texto, el almagre de los ladrillos mudéjares marca lo que se puede pulsar y el verde del Tajo dice lo que está libre. El estudio se presenta como un punto del plano al que se llega andando, y la clase como un sitio tranquilo dentro de la ciudad.

Dirección elegida sin entrevista (el brief basta): de siete mundos del entorno toledano (casa con patio, láminas de ejercicios, plano del casco, rótulos de azulejo, damasquinado, tablón de horarios, cajas de mazapán) se construye el tercero, el plano. Disciplinas tomadas de otras propuestas descartadas: anotaciones con línea de referencia ancladas a un punto (columna de tensegridad) y jerarquía solo por contraste de tamaño (muestrario tipográfico).

## Logotipo

Palabra «Raíz» en Bodoni Moda 500, tamaño óptico alto, sin interletraje forzado. A la izquierda, un símbolo de trazo: el meandro del Tajo como una herradura abierta hacia arriba con un punto dentro (el estudio). Trazo de 1,5 px en almagre, sin rellenos ni degradados. Debajo o al lado, «pilates · Toledo» en Figtree 14 px, color tinta suave.

## Paleta

| Rol | Hex | Uso | Contraste sobre papel |
| --- | --- | --- | --- |
| Papel | `#E2DBCA` | Fondo de toda la página: papel de plano envejecido, más gris y más hondo que un crema | — |
| Papel hondo | `#D8CFB9` | Manzanas del plano, superficies, celdas del horario | — |
| Tinta | `#2A2119` | Titulares y texto | 11,4:1 |
| Tinta suave | `#5E5042` | Texto secundario, pies | 5,6:1 (5,0:1 sobre papel hondo) |
| Almagre | `#8E3A24` | Botón principal, enlaces, selección | 5,5:1 (papel sobre almagre 5,5:1) |
| Tajo | `#3F5E58` | Plazas libres, río, estado correcto | 5,2:1 |
| Línea | tinta al 18 % | Filetes, marcos, rejilla | — |

Una sola cosa en almagre por pantalla además de los enlaces: el botón de reservar. Nada de degradados ni brillos.

## Tipografía

- **Titulares:** Bodoni Moda (OFL), pesos 400 y 500, eje óptico activo. Escala: 88 / 56 / 36 / 26 px en escritorio; 46 / 36 / 28 / 22 px en móvil. Interlineado 0,98 a 1,1. La cursiva solo donde un plano la usaría: el nombre del río y de los lugares en el mapa.
- **Texto:** Figtree (OFL), de ojo medio alto y formas abiertas, legible para el público de más de 60 sin los ceros tachados de las tipografías de alta legibilidad. Base 18 px en escritorio y 17 px en móvil, interlineado 1,55, medida de 60 a 70 caracteres. Cifras tabulares en horarios y precios.
- **Etiquetas:** Figtree 14 px en minúscula de frase. Las versalitas espaciadas quedan solo para los rótulos del mapa, como en un plano real.

## Componentes

- **Marco graduado:** doble filete con una regla de segmentos alternos (tinta y papel) en el borde superior e izquierdo, como el marco de un plano del XIX. Enmarca la foto del hero y el mapa de «Cómo llegar». Coordenadas reales del casco (39° 51′ N, 4° 01′ O) en el margen.
- **Cartela:** caja de papel con filete doble que contiene un título o una acción, como la cartela de un mapa. En el hero, la cartela de reserva con las tres próximas plazas de prueba.
- **Anotación con línea de referencia:** punto de 6 px, línea fina y rótulo de 14 px. Señala algo concreto en una foto o en el mapa.
- **Leyenda:** filas separadas por filete, cada una con su signo convencional (círculo con punto = espalda, rombo = embarazo y posparto, cuadrado rayado = mayores de 60). Sustituye a las tarjetas.
- **Plazas:** seis cuadrados de 10 px por clase, uno por reformer; llenos en tinta si están ocupados; los libres, con borde de 1,5 px en Tajo y relleno Tajo al 16 %.
- **Botón principal:** fondo almagre, texto papel, radio 2 px, alto 48 px. Pasar el ratón: tinta. Pulsar: baja 1 px. Foco: anillo de 2 px en tinta con separación de 3 px.
- **Botón secundario:** texto tinta con subrayado a 4 px de separación.
- **Filtros del horario:** botones de texto con signo de la leyenda; activo con fondo papel hondo y filete tinta (`aria-pressed`).

Radios: 2 px en todo. Es papel, no plástico. Sombras: ninguna, salvo la cartela del hero sobre la foto (`0 10px 30px -12px` tinta al 35 %).

## Espaciado

Escala de 4 px. Secciones separadas 128 px en escritorio y 88 px en móvil. Más aire encima de un titular que debajo. Márgenes laterales de 40 px en escritorio y 20 px en móvil. Rejilla de 12 columnas con medianil de 24 px.

## Movimiento

- **Protagonista:** distorsión líquida (WebGL, adaptada de `lab/efectos/liquido.html`). Tres fotos que cuentan el camino hasta una sola casa: la ciudad sobre el Tajo, la puerta de la calle (piedra, ladrillo y vigas) y el patio, que es el mismo que aparece en «La casa». Pasan una a otra a través de un campo de ruido que deja curvas de nivel finas en color papel, como las isolíneas de un plano, y a la vez respira: la imagen se dilata y se contrae en un ciclo de 7 s, lo que dura cada foto. El ratón deja una onda suave. Todo se dibuja a partir del tiempo (`?t=` o `window.__t`) para capturarlo sin saltos.
- **Secundario discreto:** la ruta a pie del remonte al estudio se traza en el mapa al entrar en pantalla (`stroke-dashoffset`).
- Entradas: una sola subida corta (12 px, 0,7 s, `cubic-bezier(0.16, 1, 0.3, 1)`) en el titular del hero. El resto, quieto.
- `prefers-reduced-motion`: foto fija del patio, sin transiciones; la ruta del mapa aparece dibujada.

## Tono

De tú, tranquilo y concreto. Habla de la espalda, del embarazo y de las rodillas con palabras de la calle, sin promesas médicas. Toledo aparece con nombres que un vecino reconoce: Zocodover, el remonte de Recaredo, la Puerta de Bisagra. Nada de exclamaciones ni de «transforma tu cuerpo».

## Producción

- CSS compilado con la CLI de Tailwind v4: fuente en `src.css`, salida minificada en `estilos.css` (`npx @tailwindcss/cli -i src.css -o estilos.css --minify`).
- Rellenos verticales con `pt-*` y `pb-*` en lugar de `py-*`: Tailwind v4 compila `py-*` a `padding-block` y el detector de impeccable no lo lee.
- GSAP y ScrollTrigger en `js/vendor/`. Sin CDN ni rutas a `/node_modules`.
- Fotos en WebP a 640, 960 y 1280 px con `srcset` (Pixabay no da más de 1280 px por la API). Los JPG originales quedan en `img/originales/` solo como archivo de licencia.

## Imágenes

Una sola casa y una sola luz. Todas las fotos pasan por el mismo virado sepia suave (en el shader del hero y con `filter: sepia()` en la página), sin cielos azules ni grises fríos.

- Hero: la ciudad sobre el Tajo (`pixabay-1811636`), la puerta de la calle (`pixabay-5096708`) y el patio (`pixabay-595831`).
- La casa: el mismo patio, grande en el marco graduado, y un recorte de la misma puerta (muro de mampostería toledana) como detalle.
- Clases: un reformer sin personas, recortado de `pixabay-2959235` y pasado a blanco y negro con virado cálido (`pixabay-2959235-sala-{480,668}.webp`). Va pequeño, a 26 rem como mucho, porque el recorte mide 668 px.
