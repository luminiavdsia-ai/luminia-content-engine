# Oskarbi · Psicología en Vitoria-Gasteiz (concepto de diseño)

**Negocio ficticio.** Consulta de psicología en la calle Fueros con un servicio que la distingue: sesiones de 50 minutos **caminando por cinco tramos del Anillo Verde** (Armentia, Salburua, Zadorra, Zabalgana y La Florida), que se combinan con consulta y online. La entrada siempre es una conversación telefónica de 20 minutos sin coste.

**Estilo:** Cristal y luz. **Idea:** un cristal empañado de un día de niebla en Vitoria que se aclara al bajar. Ver con claridad es la promesa de la terapia; el vaho es el «antes» y el sendero nítido, el «después».

## Logotipo
Tipográfico: `oskarbi.` en Newsreader regular, minúsculas, con el punto en ámbar. *Oskarbi* es «cielo despejado» en euskera.

## Paleta
| Papel | Color | Uso |
| --- | --- | --- |
| Niebla | `#E8ECE8` | Fondo general |
| Niebla 2 | `#DCE3DE` | Tarifas, pie |
| Musgo claro | `#C9D3CD` | Texto secundario sobre tinta |
| Tinta | `#1B2621` | Texto, botones secundarios, sección de tramos |
| Tinta 2 | `#46544C` | Texto secundario (7:1 sobre niebla) |
| Ámbar | `#9A4F1C` | Botón principal y un acento por pantalla (4,9:1 con blanco) |

## Tipografías
- **Newsreader** (OFL), óptica display, para titulares de 40 a 132 px con -0,02 em; cursiva para la palabra que gira el sentido (*empañado*, *caminando*).
- **Hanken Grotesk** (OFL) para texto, 16-19 px, interlineado 1,6.

## Tono
De tú, tranquilo y concreto. Frases cortas, sin jerga clínica ni promesas. Lugares reales de la ciudad, precios claros y qué pasa después de pulsar.

## Componentes
- **Cristal:** panel translúcido con `backdrop-filter: blur(22px)`, borde blanco al 55 % y una luz que sigue al cursor. Solo en tres sitios: panel del hero, caja de reserva y barra móvil.
- **Selector de sitio:** pastilla de tres opciones (En consulta, Caminando, Online) con una pieza de tinta que se desliza y una línea en cursiva que cambia dirección, duración y precio.
- **Listas editoriales** con filetes de 1 px (sitios, temas, tarifas), nunca rejilla de tarjetas.
- **Botones:** ámbar (acción principal), tinta, claro; 48 px de alto mínimo, magnéticos hasta 8 px con puntero fino.

## Movimiento
1. **Vaho (efecto protagonista):** shader de three.js; foto desenfocada bajo una capa lechosa con gotas de condensación que refractan la foto. Con el scroll (escena fija de 340 vh, scrub 0,4) se limpia desde el centro con borde irregular; el dedo o el cursor limpian a su paso y el cristal se vuelve a empañar en unos cuatro segundos. Se dibuja con el reloj (`?t=` o `window.__t`).
2. **Letras que se enfocan:** el segundo titular entra letra a letra desde `blur(14px)` en orden aleatorio.
3. **Imagen que se expande:** bancos en la niebla de `inset(22% 32%)` a pantalla completa; la frase sube por líneas con máscara.
4. **Galería horizontal fijada:** cinco tramos con parallax interior.
5. Detalles: filas de temas que se dibujan con `clip-path`, pasos que se enfocan, fondo de la reserva que pasa de borroso a nítido.

Lenis con el reloj de GSAP salvo con `navigator.webdriver` o `prefers-reduced-motion` (entonces el hero queda despejado y estático).
