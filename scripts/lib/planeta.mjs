// Latido del Planeta Luminia: cada paso del sistema deja aquí lo que está haciendo, sin gastar tokens.
// Escribe data/planeta/vivo.json y, en GitHub Actions, lo copia a la rama «planeta» (un solo archivo, sin tocar
// main ni el directorio de trabajo) para que el planeta lo vea en directo mientras la producción corre en la nube.
// Nunca rompe a quien lo llama: si algo falla, se calla.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { RAIZ } from './env.mjs';

// Qué habitante del planeta hace cada paso de producir-dia.mjs.
export const PASO_ACTOR = {
  eleccion: 'elector', musica: 'dj', web: 'disenador-web', critica: 'critico-diseno', planes: 'director-video',
  guion: 'guionista', revision: 'revisor-final', render: 'render', publicar: 'cartero', registro: 'archivera',
};

const DIR = join(RAIZ, 'data', 'planeta');
const RUTA = join(DIR, 'vivo.json');
const EN_CI = process.env.GITHUB_ACTIONS === 'true';
const MAX_EVENTOS = 400;
let vivo = null;
let ultimoEnvio = 0;
let pendiente = false;

const vacio = () => ({ actualizado: null, actual: null, eventos: [], recados: [] });

// Une dos estados (local y de la rama planeta) sin perder eventos ni recados.
export function unir(a, b) {
  if (!a) return b ?? vacio();
  if (!b) return a;
  const clave = (e) => `${e.t}|${e.actor}|${e.tipo}|${e.texto}`;
  const ev = new Map();
  for (const e of [...(a.eventos ?? []), ...(b.eventos ?? [])]) ev.set(clave(e), e);
  const rc = new Map();
  for (const r of [...(a.recados ?? []), ...(b.recados ?? [])]) rc.set(r.id, { ...rc.get(r.id), ...r });
  const masNuevo = (a.actualizado ?? '') >= (b.actualizado ?? '') ? a : b;
  return {
    actualizado: masNuevo.actualizado,
    actual: masNuevo.actual,
    eventos: [...ev.values()].sort((x, y) => x.t.localeCompare(y.t)).slice(-MAX_EVENTOS),
    recados: [...rc.values()].sort((x, y) => x.t.localeCompare(y.t)).slice(-60),
  };
}

function git(args, opciones = {}) {
  const r = spawnSync('git', args, { cwd: RAIZ, encoding: 'utf8', timeout: 20000, ...opciones });
  if (r.status !== 0) throw new Error(r.stderr);
  return r.stdout.trim();
}

function cargar() {
  if (vivo) return vivo;
  let local = null;
  try { local = JSON.parse(readFileSync(RUTA, 'utf8')); } catch { /* primera vez */ }
  let remoto = null;
  if (EN_CI) {
    try { git(['fetch', '-q', 'origin', 'planeta']); remoto = JSON.parse(git(['show', 'FETCH_HEAD:vivo.json'])); } catch { /* rama aún sin crear */ }
  }
  vivo = unir(local, remoto);
  return vivo;
}

// Sube vivo.json a la rama «planeta» con plomería de git: no toca el índice ni el directorio de trabajo.
function enviar(forzar = false) {
  if (!EN_CI) return;
  if (!forzar && Date.now() - ultimoEnvio < 12000) { pendiente = true; return; }
  try {
    const blob = git(['hash-object', '-w', RUTA]);
    const arbol = git(['mktree'], { input: `100644 blob ${blob}\tvivo.json\n` });
    const env = { ...process.env, GIT_AUTHOR_NAME: 'luminia-bot', GIT_AUTHOR_EMAIL: 'luminia-bot@users.noreply.github.com', GIT_COMMITTER_NAME: 'luminia-bot', GIT_COMMITTER_EMAIL: 'luminia-bot@users.noreply.github.com' };
    const commit = git(['commit-tree', arbol, '-m', 'latido'], { env });
    git(['push', '-f', '-q', 'origin', `${commit}:refs/heads/planeta`]);
    ultimoEnvio = Date.now();
    pendiente = false;
  } catch { /* sin permiso o sin red: el planeta usará los datos de main */ }
}
process.on('exit', () => { if (pendiente) enviar(true); });

// latido({ actor, tipo, texto, dia, ...extra })
//   tipo: empieza | termina | nota | falla | recado | resuelto | dia-completo
//   recado: el habitante saca el plátano-teléfono hasta que vuelve a terminar algo bien (o se resuelve).
export function latido(ev) {
  try {
    const v = cargar();
    const t = new Date().toISOString();
    const e = { t, ...ev };
    v.eventos.push(e);
    if (v.eventos.length > MAX_EVENTOS) v.eventos = v.eventos.slice(-MAX_EVENTOS);
    if (ev.tipo === 'empieza') v.actual = { actor: ev.actor, paso: ev.paso, texto: ev.texto, desde: t, dia: ev.dia };
    if (['termina', 'falla', 'dia-completo'].includes(ev.tipo) && v.actual?.actor === ev.actor) v.actual = null;
    if (ev.tipo === 'recado') {
      v.recados.push({ id: `${t}-${ev.actor}`, t, actor: ev.actor, texto: ev.texto, dia: ev.dia, nivel: ev.nivel ?? 'aviso' });
      v.actual = null;
    }
    // Un trabajo bien terminado cuelga el teléfono de ese habitante.
    if (['termina', 'resuelto'].includes(ev.tipo)) for (const r of v.recados) if (r.actor === ev.actor && !r.resuelto) r.resuelto = t;
    v.actualizado = t;
    mkdirSync(DIR, { recursive: true });
    writeFileSync(RUTA, JSON.stringify(v, null, 1) + '\n');
    enviar(['recado', 'falla', 'dia-completo', 'empieza'].includes(ev.tipo));
  } catch { /* el latido nunca para la producción */ }
}

export const leerVivo = () => (existsSync(RUTA) ? JSON.parse(readFileSync(RUTA, 'utf8')) : vacio());
