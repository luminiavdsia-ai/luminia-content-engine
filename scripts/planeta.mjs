// Planeta Luminia: un planeta de hexágonos donde cada habitante del sistema tiene su casita y se le ve trabajar.
// No gasta tokens: lee los archivos del proyecto (los vigila) y, con `gh`, la rama «planeta» y los flujos de GitHub
// Actions, y lo emite al navegador en directo (Server-Sent Events).
//   node scripts/planeta.mjs [puerto]   →  http://localhost:4330
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { existsSync, readFileSync, readdirSync, statSync, watch } from 'node:fs';
import { execFile } from 'node:child_process';
import { extname, join, normalize } from 'node:path';
import { createHash } from 'node:crypto';
import { RAIZ } from './lib/env.mjs';
import { unir, leerVivo, PASO_ACTOR } from './lib/planeta.mjs';

const PUERTO = Number(process.argv[2] ?? 4330);
const REPO = 'luminiavdsia-ai/luminia-content-engine';
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.mp4': 'video/mp4' };
// Solo se sirve lo que el planeta necesita: su página, three.js y las webs para abrirlas desde su casita.
const PERMITIDO = [/^\/planeta\/(?:$|[\w-]+\.(?:html|js|css)$|assets\/fonts\/[\w-]+\.woff2$)/, /^\/node_modules\/three\//, /^\/sites\//, /^\/anuncio\/out\/[^/]+-fotos\//, /^\/brand\//];

const NOMBRES = { eleccion: 'Elección', musica: 'Música', web: 'Web', critica: 'Crítica', planes: 'Storyboard', guion: 'Guion', revision: 'Revisión', render: 'Render', publicar: 'Publicar', registro: 'Registro' };
const madrid = (d = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(d);
const sumarDias = (dia, n) => { const d = new Date(`${dia}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const leerJson = (ruta, def = null) => { try { return JSON.parse(readFileSync(join(RAIZ, ruta), 'utf8')); } catch { return def; } };

// ——— GitHub (gratis: API de GitHub con la sesión de gh, nada de Claude) ———
const remoto = { vivo: null, estados: {}, publicaciones: null, historial: null, ejecuciones: {}, conexion: 'comprobando', comprobado: null };

function gh(args) {
  return new Promise((ok, mal) => execFile('gh', args, { timeout: 20000, maxBuffer: 16 << 20 }, (e, out, err) => (e ? mal(new Error(err || e.message)) : ok(out))));
}
const crudo = (ruta, ref = 'main') => gh(['api', '-H', 'Accept: application/vnd.github.raw', `repos/${REPO}/contents/${ruta}?ref=${ref}`]).then((t) => JSON.parse(t));

async function sondearEjecuciones() {
  try {
    for (const flujo of ['producir', 'control']) {
      const runs = JSON.parse(await gh(['run', 'list', '--repo', REPO, '--workflow', `${flujo}.yml`, '-L', '1', '--json', 'status,conclusion,createdAt,updatedAt,url,event']));
      remoto.ejecuciones[flujo] = runs[0] ?? null;
    }
    remoto.conexion = 'ok';
  } catch (e) {
    remoto.conexion = /could not find|not found|404/i.test(e.message) ? 'ok' : (/command not found|ENOENT/.test(e.message) ? 'sin-gh' : 'error');
  }
  remoto.comprobado = new Date().toISOString();
}
async function sondearVivo() {
  try { remoto.vivo = await crudo('vivo.json', 'planeta'); } catch { /* la rama aún no existe */ }
}
async function sondearMain() {
  const hoy = madrid();
  await Promise.all([
    crudo('data/publicaciones.json').then((d) => { remoto.publicaciones = d; }).catch(() => {}),
    crudo('data/produccion/historial.json').then((d) => { remoto.historial = d; }).catch(() => {}),
    ...[hoy, sumarDias(hoy, 1)].map((dia) => crudo(`data/produccion/${dia}/estado.json`).then((d) => { remoto.estados[dia] = d; }).catch(() => {})),
  ]);
}
const enCurso = () => remoto.ejecuciones.producir?.status && remoto.ejecuciones.producir.status !== 'completed';

// ——— Foto completa del sistema ———
const hechos = (e) => Object.values(e?.pasos ?? {}).filter((p) => p.hecho).length;
const ultimoCuando = (e) => Object.values(e?.pasos ?? {}).map((p) => p.cuando ?? '').sort().at(-1) ?? '';
const masAvanzado = (a, b) => (!a ? b : !b ? a : (hechos(b) > hechos(a) || (hechos(b) === hechos(a) && ultimoCuando(b) > ultimoCuando(a)) ? b : a));
const maxCuando = (p) => (p?.publicaciones ?? []).flatMap((x) => Object.values(x.redes ?? {}).map((r) => r.cuando ?? '')).sort().at(-1) ?? '';

function construir() {
  const hoy = madrid();
  const estados = {};
  const dirProd = join(RAIZ, 'data', 'produccion');
  if (existsSync(dirProd)) {
    for (const d of readdirSync(dirProd)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) continue;
      const e = leerJson(`data/produccion/${d}/estado.json`);
      if (e) estados[d] = { ...e, modificado: statSync(join(dirProd, d, 'estado.json')).mtime.toISOString() };
    }
  }
  for (const [d, e] of Object.entries(remoto.estados)) estados[d] = masAvanzado(estados[d], e);

  const locPub = leerJson('data/publicaciones.json', { publicaciones: [] });
  const publicaciones = (maxCuando(remoto.publicaciones) > maxCuando(locPub) ? remoto.publicaciones : locPub).publicaciones ?? [];
  const locHist = leerJson('data/produccion/historial.json', []);
  const historial = (remoto.historial?.length ?? 0) > locHist.length ? remoto.historial : locHist;

  const criticas = {};
  const dirSites = join(RAIZ, 'sites');
  if (existsSync(dirSites)) {
    for (const s of readdirSync(dirSites)) {
      for (const r of [1, 2]) {
        const c = leerJson(`sites/${s}/critica-ronda-${r}.json`);
        if (c) criticas[s] = { ronda: r, media: c.media, aprobada: c.aprobada, veredicto: String(c.veredicto ?? '').slice(0, 240) };
      }
    }
  }
  const revisiones = {};
  const dirOut = join(RAIZ, 'anuncio', 'out');
  if (existsSync(dirOut)) {
    for (const f of readdirSync(dirOut)) {
      const m = /^(.+)-revision\.json$/.exec(f);
      if (m) { const r = leerJson(`anuncio/out/${f}`); if (r) revisiones[m[1]] = { publicar: r.publicar, motivos: (r.motivos ?? []).slice(0, 3) }; }
    }
  }
  const sitios = existsSync(dirSites) ? readdirSync(dirSites).filter((s) => existsSync(join(dirSites, s, 'index.html'))) : [];

  // Días sin latidos (producciones lanzadas con una versión anterior del script): el diario se reconstruye con
  // los pasos hechos y las sesiones de Claude que dejó estado.json.
  const vivo = unir(leerVivo(), remoto.vivo);
  const conLatido = new Set(vivo.eventos.map((e) => e.dia));
  const sinteticos = [];
  for (const [dia, e] of Object.entries(estados)) {
    if (conLatido.has(dia)) continue;
    for (const [p, x] of Object.entries(e.pasos ?? {})) if (x.hecho && x.cuando) sinteticos.push({ t: x.cuando, actor: PASO_ACTOR[p], tipo: 'termina', texto: `«${NOMBRES[p] ?? p}» del ${dia.slice(8)}/${dia.slice(5, 7)} hecho`, dia, cohete: p === 'publicar' });
    for (const u of e.uso ?? []) {
      if (!u.cuando) continue;
      const tokens = (u.entrada ?? 0) + (u.salida ?? 0);
      sinteticos.push(u.error
        ? { t: u.cuando, actor: u.agente, tipo: 'falla', texto: `Sesión fallida: ${String(u.error).slice(-140)}`, dia }
        : { t: u.cuando, actor: u.agente, tipo: 'nota', texto: `Sesión de Claude terminada: ${u.turnos ?? 0} ${u.turnos === 1 ? "turno" : "turnos"}, ${tokens.toLocaleString('es-ES')} tokens`, dia });
    }
  }
  if (sinteticos.length) vivo.eventos = [...vivo.eventos, ...sinteticos].sort((a, b) => a.t.localeCompare(b.t)).slice(-400);

  return {
    hoy,
    vivo,
    estados,
    publicaciones: publicaciones.filter((p) => p.dia >= sumarDias(hoy, -7)),
    historial: historial.slice(-14),
    criticas,
    revisiones,
    sitios,
    horarios: leerJson('config/horarios.json', {}),
    github: { conexion: remoto.conexion, comprobado: remoto.comprobado, ejecuciones: remoto.ejecuciones },
  };
}

// ——— Emisión en directo ———
let foto = construir();
let huella = '';
const clientes = new Set();
function emitir(forzar = false) {
  foto = construir();
  const h = createHash('sha1').update(JSON.stringify(foto)).digest('hex');
  if (!forzar && h === huella) return;
  huella = h;
  const msg = `event: estado\ndata: ${JSON.stringify(foto)}\n\n`;
  for (const c of clientes) c.write(msg);
}
let espera;
const pronto = () => { clearTimeout(espera); espera = setTimeout(() => emitir(), 350); };
for (const [dir, recursivo] of [['data', true], ['sites', true], ['anuncio/out', false]]) {
  try {
    watch(join(RAIZ, dir), { recursive: recursivo }, (_, archivo) => { if (!archivo || /\.json$/.test(archivo)) pronto(); });
  } catch { /* carpeta ausente */ }
}

// Ritmo de sondeo: rápido solo mientras la producción corre en GitHub.
let tick = 0;
async function sondeo() {
  await sondearEjecuciones();
  if (remoto.conexion === 'ok') {
    if (enCurso() || tick % 8 === 0) await sondearVivo();
    if (tick % 8 === 0) await sondearMain();
  }
  tick++;
  emitir();
  setTimeout(sondeo, enCurso() ? 15000 : 30000);
}
sondeo();

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/') { res.writeHead(302, { location: '/planeta/' }); return res.end(); }
  if (url.pathname === '/api/estado') { res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }); return res.end(JSON.stringify(construir())); }
  if (url.pathname === '/api/directo') {
    res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store', connection: 'keep-alive' });
    res.write(`retry: 3000\nevent: estado\ndata: ${JSON.stringify(foto)}\n\n`);
    clientes.add(res);
    const latir = setInterval(() => res.write(': ok\n\n'), 25000);
    req.on('close', () => { clearInterval(latir); clientes.delete(res); });
    return;
  }
  try {
    const ruta = normalize(decodeURIComponent(url.pathname));
    if (!PERMITIDO.some((r) => r.test(ruta)) || ruta.includes('..')) throw new Error('fuera');
    let archivo = join(RAIZ, ruta);
    if ((await stat(archivo)).isDirectory()) archivo = join(archivo, 'index.html');
    const cuerpo = await readFile(archivo);
    res.writeHead(200, { 'content-type': TIPOS[extname(archivo)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(cuerpo);
  } catch {
    if (!res.headersSent) { res.writeHead(404); res.end('No encontrado'); }
  }
}).listen(PUERTO, '127.0.0.1', () => console.log(`Planeta Luminia en http://localhost:${PUERTO}`));
