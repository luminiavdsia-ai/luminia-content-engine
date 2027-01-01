# Dospams · notas para el vídeo

Concepto de óptica en Santa Catalina, Palma. Estilo: editorial cinético. Efecto protagonista: `cinta-metrica`.

## Momentos (escritorio, 1440 × 900)
`y = offsetTop + (alto − 900) × avance`.

| Momento | Dónde | Qué se ve |
| --- | --- | --- |
| Hero | `#inicio` 0 % | La cinta sale disparada de las gafas al cargar |
| Paradas | `#inicio` 15 a 75 % | 25, 33, 40, 62 y 80 cm, con la palabra impresa en la cinta |
| **Guau** | `#inicio` 78 a 92 % | La cinta se suelta, vuelve de un latigazo y las gafas te miran |
| De lejos a cerca | `.lejos` 0 a 100 % | «aquí» crece de 600 a 40 cm |
| Monturas | `#monturas` 0 a 100 % | Una montura pasa por cuatro formas y cambian sus medidas |
| **Reserva** | `.medidor` | La cinta se arrastra bajo el aro y el botón cambia de centímetros |

**Detalle para primer plano:** la escala inferior de la cinta marca las dioptrías que pide cada distancia (100 dividido entre los centímetros). Se ve en el hero y en `#tira`.

## Interacciones
- `#tira` se arrastra con el dedo o el ratón; `#menos` y `#mas` cambian de uno en uno.
- `#donde`, `#dia` y `#hora`: opciones. `#nombre`, `#telefono` (600 000 000) y `#enviar`. Vacío, enseña dos avisos; completo, confirma. `#cambiar` vuelve atrás.
- Móvil: `#barra .llamar` y `#barra .boton`, siempre a la vista salvo en la reserva.

## Tres decisiones que corrigen errores del sector
1. Un servicio concreto y visible (medir tu distancia), en lugar de un muro de monturas.
2. Precios completos, en lugar de «consulta en tienda».
3. La reserva empieza por lo que miras, en lugar de por un formulario.

## Grabación
- Sin Lenis si `navigator.webdriver`. Los lienzos se limitan a escala 1,5.
- Toma completa: `taller/toma-escritorio.json` (34 s, 30 fps, escala 1). Revisada en hojas de fotogramas.
- El latigazo se ha grabado también a escala 1,5 (`taller/toma-prueba-1,5.json`): sin texturas en negro.
- En móvil se ha revisado con capturas; no se ha grabado vídeo.
- `capturar.mjs` oculta los elementos pegajosos: hero, «aquí» y monturas se juzgan mejor en la grabación.

## Por confirmar
- El nombre no se ha buscado en registros de marcas ni de dominios.
- En la huella, `imagen` figura como `textura` porque la protagonista es una superficie impresa, pero la escena se dibuja en 3D. Con `3d` coincidiría en tres ejes con Clarea (sector, imagen y movimiento). Conviene que el crítico lo valore.
- El detector da dos avisos de `cramped-padding` (no errores) en secciones cuyo margen está en los elementos interiores.
- Lenis en navegación normal no se ha probado.
