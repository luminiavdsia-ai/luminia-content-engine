// Descarga imágenes de Pixabay y registra su licencia.
// Uso: node scripts/stock.mjs <carpeta-destino> "<búsqueda>" [cantidad] [orientacion]
// Cumple las condiciones de la API: descarga los archivos (sin enlazarlos) y
// cachea cada respuesta 24 h en tmp/cache-pixabay.
import { mkdirSync, existsSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { leerEnv, RAIZ } from './lib/env.mjs';

export async function buscar(q, { cantidad = 5, orientacion = 'all', tipo = 'photo' } = {}) {
  const { PIXABAY_API_KEY } = leerEnv();
  if (!PIXABAY_API_KEY) throw new Error('Falta PIXABAY_API_KEY en .env');
  const params = new URLSearchParams({ key: PIXABAY_API_KEY, q, image_type: tipo, orientation: orientacion, safesearch: 'true', per_page: String(Math.max(3, cantidad * 3)), order: 'popular' });
  const cacheDir = join(RAIZ, 'tmp', 'cache-pixabay');
  mkdirSync(cacheDir, { recursive: true });
  const clave = createHash('sha1').update(params.toString().replace(PIXABAY_API_KEY, '')).digest('hex');
  const archivoCache = join(cacheDir, `${clave}.json`);
  if (existsSync(archivoCache) && Date.now() - statSync(archivoCache).mtimeMs < 24 * 3600e3) return JSON.parse(readFileSync(archivoCache, 'utf8'));
  const r = await fetch(`https://pixabay.com/api/?${params}`);
  if (!r.ok) throw new Error(`Pixabay ${r.status}`);
  const d = await r.json();
  writeFileSync(archivoCache, JSON.stringify(d));
  return d;
}

export async function descargar(destino, q, cantidad = 5, orientacion = 'all') {
  mkdirSync(destino, { recursive: true });
  const d = await buscar(q, { cantidad, orientacion });
  const elegidas = d.hits.filter((h) => h.imageWidth >= 1600).slice(0, cantidad);
  const licPath = join(destino, 'licencias.json');
  const lic = existsSync(licPath) ? JSON.parse(readFileSync(licPath, 'utf8')) : [];
  const archivos = [];
  for (const h of elegidas) {
    const nombre = `pixabay-${h.id}.jpg`;
    const ruta = join(destino, nombre);
    if (!existsSync(ruta)) {
      const img = await fetch(h.largeImageURL);
      if (!img.ok) continue;
      writeFileSync(ruta, Buffer.from(await img.arrayBuffer()));
    }
    if (!lic.find((l) => l.archivo === nombre)) {
      lic.push({ archivo: nombre, fuente: 'Pixabay', id: h.id, autor: h.user, pagina: h.pageURL, licencia: 'Pixabay Content License', busqueda: q, ancho: h.imageWidth, alto: h.imageHeight, fecha: new Date().toISOString().slice(0, 10) });
    }
    archivos.push(nombre);
  }
  writeFileSync(licPath, `${JSON.stringify(lic, null, 2)}\n`);
  return archivos;
}

if (process.argv[1]?.endsWith('stock.mjs')) {
  const [destino, q, cantidad = '5', orientacion = 'all'] = process.argv.slice(2);
  if (!destino || !q) { console.error('Uso: node scripts/stock.mjs <carpeta> "<búsqueda>" [cantidad] [orientacion]'); process.exit(2); }
  const archivos = await descargar(destino, q, Number(cantidad), orientacion);
  console.log(`${archivos.length} imágenes en ${destino}: ${archivos.join(', ')}`);
}
