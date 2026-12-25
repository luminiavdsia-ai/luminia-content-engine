# Perpalo · sistema de diseño

Box de entrenamiento funcional en Almería (negocio ficticio). Nombre: inspirado en «perpalo», palabra que recordamos como voz del sureste para la barra de hacer palanca (sin verificar; por eso la web no lo afirma).

**Servicio diferencial:** ocho personas por clase y ocho barras montadas antes de que lleguen, cada una con su nombre a tiza y sus kilos. Si la barra sale limpia, la semana siguiente sube 1,25 kg por lado.

## Dirección
- **Estilo:** galería cinética. La web entera es una barra: en el hero se carga, en la galería sostiene las fotos y en la reserva se monta con cada dato.
- **Contra el tópico:** nada de fondo negro, neón ni torsos. Cielo de Poniente, color de huerta y el material como protagonista.
- **Elemento rico por pantalla:** uno solo (barra 3D, foto, plataforma o disco). El resto, plano.

## Paleta
| Nombre | Valor | Uso |
| --- | --- | --- |
| Cielo | `#BFD9EA` | fondo principal, texto del pie |
| Berenjena | `#23152A` | texto, botones, disco de 2,5 |
| Tomate | `#D6361E` | disco de 15, cierres, pantalla del lema |
| Melón | `#F3B63F` | disco de 10, clases con pocas barras |
| Raf | `#1F5B3F` | disco de 5, tarjeta de la clase |
| Sal | `#F6F8F7` | disco de 1,25, horario y precios |

Los colores codifican peso: el mismo disco tiene el mismo color en toda la web.

## Tipografía
- **Boldonse** (OFL): titulares y cifras. Interlineado 1,4 porque es muy alta. Nunca por debajo de 24 px salvo en los discos.
- **Rethink Sans** (OFL): texto a 17-21 px, pesos 400 a 700.

## Componentes
- Botón: 56 px de alto, radio 12, berenjena. Al pasar el ratón, tomate oscuro `#B92C16`.
- Canto de disco: rectángulo con luz cilíndrica; altura según el peso.
- Horario: matriz de barras libres; al tocar una hora se rellena la reserva.
- Barra fija en móvil: «Llamar» y «Reservar mi barra».

## Movimiento
- Hero: los discos encajan con aceleración de entrada (pesan), la cifra cambia al tocar, giro a la vista frontal y entrada recta por el centro.
- Galería fijada: los discos corren por la barra hasta tocar cada foto.
- Tarjetas apiladas: la anterior se inclina hacia atrás.
- Pie: los anillos ruedan y dejan el nombre detrás.
- `prefers-reduced-motion`: barra ya montada, galería con desplazamiento propio y tarjetas en flujo normal.
