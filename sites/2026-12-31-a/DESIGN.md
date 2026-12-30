# Amengua

Consulta de psicología ficticia en Santander que solo abre de noche, de 21:00 a 3:00. «Amengua»: se hace más pequeño.

**Idea:** de noche las cosas hacen mucha sombra. Con una luz delante se ve su tamaño. Toda la web sale de una bombilla.

- **Estilo:** inmersivo 3D. **Efecto protagonista:** la sombra que mengua. **Secundario:** el edificio de ventanas para reservar.
- **Logotipo:** «Amengua» en Besley 500, sin símbolo. El icono es la bombilla con su cable.
- **Paleta:** sombra `#13110D`, luz de mesilla `#F3C34E`, papel `#FBE9B4`, texto tenue `#BDAF8B`, azul de madrugada `#A9BFD3`; fondo de la reserva `#0D1319`. El amarillo significa «hay luz»: pared iluminada, hora libre, botón de reservar.
- **Tipografías:** Besley 400/500 para títulos, reloj y cifras; Gantari 400/500/600 para el resto. Texto mínimo 14 px.
- **Tono:** de tú, concreto y sin tecnicismos clínicos. Objetos y horas, nunca promesas de curación. Se aclara que no se quita importancia a lo que pasa.
- **Componentes:** botón de 56 px y radio 12; ventana (ocupada, libre, elegida con la persiana a medio bajar); línea de tarifa; pregunta desplegable; barra móvil con Llamar y Ver horas libres.
- **Movimiento:** la bombilla manda. Cámara y luz siguen curvas monótonas ligadas al scroll; los títulos del hero y de la cómoda están anclados a la pared en 3D. Con movimiento reducido no hay Lenis, encendido inicial ni respuesta al cursor.
- **Técnicas de scroll:** escena fija con cámara 3D (hero, cómoda y amanecer), pantalla dividida por una sombra que sube con el reloj, y recorrido lateral por la cómoda.
- **3D:** `escena.js` (Three.js, sombreador propio con penumbra calculada por el tamaño de la bombilla). Modelos hechos en Blender con `taller/modelos.py`; el jersey es una simulación de tela.
