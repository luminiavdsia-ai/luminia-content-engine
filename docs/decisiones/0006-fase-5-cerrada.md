# 0006 · Fase 5 cerrada: vídeo

Fecha: 2026-12-14. Luminia aprueba el estilo: «de los vídeos así de momento están bien».

## Qué queda

- **Motor:** `anuncio/` (copia del motor de los anuncios de `~/Claude/luminia-apple`, que Luminia considera la referencia), Remotion 4, render a 4K y 60 fps. Cómo se hace un vídeo: `docs/como-se-hace-un-video.md`.
- **Producción guiada por datos:** cada vídeo es un plan JSON (`anuncio/src/formato/tipos.ts`) que ejecuta `node anuncio/scripts/producir.mjs`. El script graba las tomas, genera la voz frase a frase, repite las preguntas hasta que suben al final, coloca cada plano en el compás de la música, mezcla y renderiza.
- **Comparativa Remotion frente a HyperFrames:** gana Remotion (ver `0005-motor-de-video.md`).
- **Voz:** Álex (principal) y David Martín (reserva), con ElevenLabs v3, etiquetas de emoción y comprobación automática de la entonación de las preguntas (`anuncio/scripts/subida.py`).
- **Música:** Mixkit con licencia y sin atribución obligatoria, nunca melancólica.
- **Variedad medible:** `data/experimentos-video.json` registra en cada vídeo el formato, el tipo de gancho, la intensidad, el fondo, la voz, la música y si dice el precio. En la fase 7 se cruzará con las estadísticas.

## Pilotos

| Piloto | Formato | Estado |
| --- | --- | --- |
| Cierzo intensa / suave | sector | Aprobados por Luminia |
| p3 Vereda | sector | Enviado (con el marco de móvil antiguo) |
| p4 Cierzo | detalle | Enviado (zoom real, sin recortes) |
| p5 Vereda | errores | Plan listo, sin renderizar |
| p6 Cierzo | antes y después | Plan listo, sin renderizar (web «antes» de 2012 en `sites/antes/`) |
| p7 Clarea | sector | Enviado. Primera web de nivel premium |

## Lecciones (Luminia)

1. Que no parezca IA: nada de recortes pegados, marcos de móvil falsos, fondos negros con neón ni subtítulos de colores palabra a palabra.
2. Las webs de demostración deben ser carísimas y moverse al hacer scroll: catálogo en `references/estilos-web-avanzados.md` y demo en `lab/scroll/`. El crítico puntúa el «nivel premium en movimiento».
3. Los ganchos tienen que servir para cualquier sector. El guion habla de lo que gana el negocio, y el formato «errores» pesa más.
4. Telegram debe recibir el vídeo con ancho y alto, o lo muestra deformado.
5. Las escenas WebGL se graban a escala 1,5.

## Pendiente fuera de la fase

Meta ha bloqueado la cuenta de desarrollador por «actividad inusual» y pide confirmarla. Hasta entonces, la API de Instagram y Facebook no responde: no llegan avisos de mensajes y no se puede publicar en esas redes. Luminia lo confirmará cuando pueda. Después hay que pasar la app a modo público (Live).
