// Envíos a Telegram desde los scripts (el Worker tiene su propia copia para los avisos).
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { tmpdir } from 'node:os';
import { leerEnv } from './env.mjs';

const bin = (n) => (existsSync(`/opt/homebrew/bin/${n}`) ? `/opt/homebrew/bin/${n}` : n);

export async function mensaje(texto, { html = true } = {}) {
  const env = leerEnv();
  const r = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text: texto, parse_mode: html ? 'HTML' : undefined, disable_web_page_preview: true }),
    signal: AbortSignal.timeout(30000),
  });
  const d = await r.json();
  if (!d.ok) throw new Error(`Telegram: ${d.description}`);
}

// Vídeo con ancho, alto y duración (sin ellos Telegram puede mostrarlo deformado). Si pasa de 1080 de ancho,
// se envía una copia 1080×1920. El pie de Telegram admite como mucho 1024 caracteres.
export async function video(archivo, texto = '') {
  const env = leerEnv();
  const sonda = (f) => JSON.parse(execFileSync(bin('ffprobe'), ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration', '-of', 'json', f]).toString());
  let info = sonda(archivo);
  let envio = archivo;
  if (info.streams[0].width > 1080) {
    envio = join(tmpdir(), `telegram-${Date.now()}.mp4`);
    execFileSync(bin('ffmpeg'), ['-loglevel', 'error', '-y', '-i', archivo, '-vf', 'scale=1080:-2:flags=lanczos', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', envio]);
    info = sonda(envio);
  }
  const datos = readFileSync(envio);
  let ultimo;
  for (let intento = 1; intento <= 4; intento++) {
    try {
      const form = new FormData();
      form.append('chat_id', env.TELEGRAM_CHAT_ID);
      form.append('caption', texto.slice(0, 1024));
      form.append('parse_mode', 'HTML');
      form.append('supports_streaming', 'true');
      form.append('width', String(info.streams[0].width));
      form.append('height', String(info.streams[0].height));
      form.append('duration', String(Math.round(Number(info.format.duration))));
      form.append('video', new Blob([datos], { type: 'video/mp4' }), basename(archivo));
      const r = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendVideo`, { method: 'POST', body: form, signal: AbortSignal.timeout(180000) });
      const d = await r.json();
      if (!d.ok) throw new Error(d.description);
      return;
    } catch (e) {
      ultimo = e;
      await new Promise((r) => setTimeout(r, 3000 * intento));
    }
  }
  throw new Error(`Telegram: ${ultimo?.message}`);
}

export const escapar = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
