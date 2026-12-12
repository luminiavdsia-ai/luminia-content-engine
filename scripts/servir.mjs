// Servidor estático mínimo para ver el laboratorio y las webs en local.
// Uso: node scripts/servir.mjs [puerto]   →  http://localhost:<puerto>/lab/efectos/
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { RAIZ } from './lib/env.mjs';

const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp4': 'video/mp4' };
const puerto = Number(process.argv[2] ?? 4321);

createServer(async (req, res) => {
  try {
    let ruta = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
    let archivo = join(RAIZ, ruta);
    if (!archivo.startsWith(RAIZ)) throw new Error('fuera');
    if ((await stat(archivo)).isDirectory()) archivo = join(archivo, 'index.html');
    const cuerpo = await readFile(archivo);
    res.writeHead(200, { 'content-type': TIPOS[extname(archivo)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(cuerpo);
  } catch {
    if (!res.headersSent) { res.writeHead(404); res.end('No encontrado'); }
  }
}).listen(puerto, '127.0.0.1', () => console.log(`http://localhost:${puerto}/lab/efectos/`));
