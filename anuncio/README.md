# Luminia · Anuncios estilo Apple (Remotion)

Cuatro anuncios para Luminia (luminiadesign.com), cada uno en 16:9 y 9:16, 4K a 60 fps.

| Vídeo | Duración | Hook | Música |
|---|---|---|---|
| **Calma** | 36 s | «Ahora mismo, alguien está buscando lo que tú ofreces.» | 90 BPM, Re mayor (piano eléctrico, arpegio, campanas) |
| **Intenso** | 29,5 s | «Esto no es una plantilla.» | 120 BPM, Fa menor (four-on-the-floor, impactos) |
| **Noche** (2.ª tanda) | 34,5 s | «Son las tres de la madrugada… y alguien acaba de pedir cita en tu web.» | 96 BPM, Mi♭ mayor (celesta nocturna → amanecer con groove) |
| **Copia** (2.ª tanda) | 28,5 s | «Haz que tu competencia quiera copiarte.» | 130 BPM, trap/phonk en Sol menor (808, cencerro) |

Webs de ejemplo (`src/sites/`), ninguna repetida entre vídeos:
- Calma: Sereno (clínica dental), Huellas (veterinaria), Raíz (pilates), Casa Olmo (casa rural)
- Intenso: Navaja (barbería), Torque (taller), Ascua (asador), Forja (boxeo)
- Noche: Movere (fisioterapia), Amapola (floristería), Albar (interiorismo), Espacio Abril (psicología)
- Copia: Obsidiana (tatuajes), Compás (baile), Obra Prima (reformas), Ámbar (coctelería)

Fotos: Unsplash (licencia gratuita, uso comercial) en `public/img/`.

## Comandos

Node no está en el PATH: `export PATH=$HOME/.local/node/bin:$PATH`

- Studio: `npx remotion studio src/index.ts`
- Audio (música + efectos + voz, −14 LUFS): `node scripts/score-{calma,intenso,noche,copia}.mjs`
- Colocación de la voz: `python3 scripts/make-timeline.py` (escribe `src/timeline/*.json`, que usan tanto el audio como la animación)
- Fotogramas de prueba: `scripts/stills.sh <Comp> <carpeta> <escala> <t1> <t2>…`
- Previsualización rápida: `scripts/preview.sh <Comp> 0.5`
- Render final 4K60: `scripts/render-final.sh` (1.ª tanda) y `scripts/render-final-2.sh` (2.ª tanda) → `out/luminia-*-4k60.mp4`

## Voz

Edge-TTS `es-ES-AlvaroNeural`. Tomas elegidas en `scripts/vo/` (wav + tiempos por palabra).
Correcciones de pronunciación: «Lumínia» con tilde; «Diseño de páginas web a medida» (evita «hueva medida»);
la URL se escribe «lumínia disáin punto com»; «Para talleres.» en lugar de «Talleres.» suelto.
