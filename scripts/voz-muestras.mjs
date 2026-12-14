// Calibración de voz: genera las mismas tres frases con varias voces y las envía por Telegram.
// Uso: node scripts/voz-muestras.mjs [modelo]
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { leerEnv, RAIZ } from './lib/env.mjs';

const env = leerEnv();
const modelo = process.argv[2] ?? 'eleven_v4';
const VOCES = [
  ['Nh2zY9kknu6z4pZy6FhD', 'David Martín', 'hombre joven, seguro y equilibrado'],
  ['ZCh4e9eZSUf41K4cmCEL', 'Emilio', 'hombre, cálido, sólido y convincente'],
  ['7ilYbYb99yBZGMUUKSaf', 'Álex', 'hombre de 40, natural y tranquilo'],
  ['SDVJaMLoJa7wc3s2sn7d', 'Lydia', 'mujer, cálida, con energía y segura'],
  ['UOIqAnmS11Reiei1Ytkc', 'Carolina', 'mujer, natural, neutra y clara'],
  ['yiWEefwu5z3DQCM79clN', 'Laura López', 'mujer joven, luminosa y dinámica'],
];
// Tres guiones de prueba: gancho enérgico, explicación tranquila y llamada a la acción.
const TEXTO = [
  '¿Tienes una clínica y tu web parece de dos mil quince? Mira esto.',
  'Esta web está pensada para que tus pacientes pidan cita en dos toques, desde el móvil y sin llamar. Cada sección responde a una duda antes de que la hagan.',
  '¿Quieres una web así para tu negocio? Escríbenos «web» y hablamos. La primera llamada es gratis.',
].join('\n\n');
const dir = join(RAIZ, 'tmp', 'voz', modelo); mkdirSync(dir, { recursive: true });
const resultados = [];
for (const [id, nombre, desc] of VOCES) {
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${id}/with-timestamps?output_format=mp3_44100_128`, {
    method: 'POST',
    headers: { 'xi-api-key': env.ELEVENLABS_API_KEY, 'content-type': 'application/json' },
    body: JSON.stringify({ text: TEXTO, model_id: modelo, language_code: 'es', voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0.3, speed: 1.0 } }),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) { console.log(`✗ ${nombre}: ${r.status} ${JSON.stringify(d.detail ?? d).slice(0, 200)}`); continue; }
  const archivo = join(dir, `${nombre.replace(/\s+/g, '-').toLowerCase()}.mp3`);
  writeFileSync(archivo, Buffer.from(d.audio_base64, 'base64'));
  const fin = d.alignment?.character_end_times_seconds?.at(-1) ?? 0;
  const palabras = TEXTO.split(/\s+/).length;
  resultados.push({ nombre, desc, archivo, duracion: fin, ppm: Math.round(palabras / (fin / 60)), marcas: !!d.alignment });
  console.log(`✓ ${nombre}: ${fin.toFixed(1)} s, ${Math.round(palabras / (fin / 60))} palabras/min, marcas de tiempo: ${!!d.alignment}`);
}
writeFileSync(join(dir, 'resultados.json'), JSON.stringify(resultados, null, 2));
if (process.argv.includes('--telegram')) {
  const base = `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}`;
  await fetch(`${base}/sendMessage`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, parse_mode: 'HTML', text: `🎙 <b>Elige la voz de Luminia</b>\n\nTe mando ${resultados.length} voces leyendo lo mismo: un gancho, una explicación y la llamada a la acción.\n\nResponde en el chat de Claude con la <b>principal</b> y una <b>de reserva</b>.` }) });
  for (const [i, x] of resultados.entries()) {
    const fd = new FormData();
    fd.append('chat_id', env.TELEGRAM_CHAT_ID);
    fd.append('title', `${i + 1}. ${x.nombre}`);
    fd.append('performer', 'Luminia · prueba de voz');
    fd.append('caption', `${i + 1}. ${x.nombre}: ${x.desc}`);
    fd.append('audio', new Blob([(await import('node:fs')).readFileSync(x.archivo)], { type: 'audio/mpeg' }), `${i + 1}-${x.nombre}.mp3`);
    const r = await fetch(`${base}/sendAudio`, { method: 'POST', body: fd });
    console.log(`Telegram ${x.nombre}: ${r.status}`);
  }
}
