// Envía un vídeo al chat de Telegram de Luminia. Uso: node scripts/telegram-video.mjs <video.mp4> "<texto>"
import { readFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { leerEnv } from './lib/env.mjs';
import { existsSync } from 'node:fs';
const bin = (n) => (existsSync(`/opt/homebrew/bin/${n}`) ? `/opt/homebrew/bin/${n}` : n);

const [archivo, texto = ''] = process.argv.slice(2);
if (!archivo) { console.error('Uso: node scripts/telegram-video.mjs <video.mp4> "<texto>"'); process.exit(1); }
const env = await leerEnv();
// Telegram necesita ancho, alto y duración: sin ellos puede mostrar el vídeo deformado.
// Si el vídeo pasa de 1080 de ancho, se envía una copia 1080×1920 (Telegram lo recomprimiría igual).
const sonda = (f) => execFileSync(bin('ffprobe'), ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration', '-of', 'json', f]).toString();
let info = JSON.parse(sonda(archivo));
let envio = archivo;
if (info.streams[0].width > 1080) {
  envio = join(tmpdir(), `telegram-${Date.now()}.mp4`);
  execFileSync(bin('ffmpeg'), ['-loglevel', 'error', '-y', '-i', archivo, '-vf', 'scale=1080:-2:flags=lanczos', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', envio]);
  info = JSON.parse(sonda(envio));
}
const datos = await readFile(envio);
for (let intento = 1; intento <= 4; intento++) {
  try {
    const form = new FormData();
    form.append('chat_id', env.TELEGRAM_CHAT_ID);
    form.append('caption', texto);
    form.append('supports_streaming', 'true');
    form.append('width', String(info.streams[0].width));
    form.append('height', String(info.streams[0].height));
    form.append('duration', String(Math.round(Number(info.format.duration))));
    form.append('video', new Blob([datos], { type: 'video/mp4' }), basename(archivo));
    const r = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendVideo`, { method: 'POST', body: form, signal: AbortSignal.timeout(120000) });
    const d = await r.json();
    if (!d.ok) throw new Error(d.description);
    console.log('✓ vídeo enviado a Telegram');
    process.exit(0);
  } catch (e) {
    console.error(`intento ${intento}: ${e.message}`);
    await new Promise((r) => setTimeout(r, 3000 * intento));
  }
}
process.exit(1);
