// Habitantes del Planeta Luminia y cómo se calcula qué hace cada uno a partir de la foto del sistema.

export const PASOS = ['eleccion', 'musica', 'web', 'critica', 'planes', 'guion', 'revision', 'render', 'publicar', 'registro'];
export const NOMBRE_PASO = {
  eleccion: 'Elección', musica: 'Música', web: 'Web', critica: 'Crítica', planes: 'Storyboard', guion: 'Guion',
  revision: 'Revisión', render: 'Render', publicar: 'Publicar', registro: 'Registro',
};

// color: cuerpo del monito · casa: modelo de su casita · gorro: accesorio
export const ACTORES = [
  { id: 'elector', nombre: 'Ruli', rol: 'Sorteo del día', casa: 'ruleta', color: '#f28c28', gorro: 'helice', pasos: ['eleccion'], tipo: 'script',
    lema: 'Gira la ruleta cada madrugada: sector, ciudad y estilo de la web del día.', script: 'scripts/elegir-dia.mjs' },
  { id: 'dj', nombre: 'DJ Bongo', rol: 'Música', casa: 'musica', color: '#22a699', gorro: 'cascos', pasos: ['musica'], tipo: 'script',
    lema: 'Busca dos temas con licencia, mide su BPM y encuentra el mejor arranque.', script: 'pelicula/scripts/sfx.mjs' },
  { id: 'disenador-web', nombre: 'Pixi', rol: 'Diseño web', casa: 'estudio', color: '#e8679f', gorro: 'boina', pasos: ['web'], tipo: 'agente',
    lema: 'Inventa una empresa y le construye una web carísima, con su momento «guau».' },
  { id: 'critico-diseno', nombre: 'Lupo', rol: 'Crítica de diseño', casa: 'torre', color: '#3a78d6', gorro: 'gafas', pasos: ['critica'], tipo: 'agente',
    lema: 'Mira cada web con lupa, le pone nota del 0 al 10 y la aprueba o pide cambios.' },
  { id: 'director-video', nombre: 'Clack', rol: 'Dirección de vídeo', casa: 'cine', color: '#a33a5b', gorro: 'gorra', pasos: ['planes'], tipo: 'agente',
    lema: 'Convierte la web aprobada en un storyboard vertical, toma a toma.' },
  { id: 'guionista', nombre: 'Pluma', rol: 'Guion', casa: 'pluma', color: '#f2b134', gorro: 'lazo', pasos: ['guion'], tipo: 'agente',
    lema: 'Escribe lo que dice la voz, los textos en pantalla y los pies de cada red.' },
  { id: 'revisor-final', nombre: 'Sello', rol: 'Revisión final', casa: 'aduana', color: '#6aa84f', gorro: 'visera', pasos: ['revision'], tipo: 'agente',
    lema: 'Última barrera: mira 8 fotogramas y decide si el vídeo sale o se rehace.' },
  { id: 'render', nombre: 'Forja', rol: 'Render', casa: 'fabrica', color: '#c8553d', gorro: 'casco', pasos: ['render'], tipo: 'script',
    lema: 'Funde los vídeos a 1080p y 60 fotogramas en su fábrica de humo rosa.', script: 'anuncio/scripts/producir.mjs' },
  { id: 'cartero', nombre: 'Buzi', rol: 'Publicación', casa: 'correos', color: '#29a3d6', gorro: 'cartero', pasos: ['publicar'], tipo: 'script',
    lema: 'Lleva cada vídeo en cohete a Instagram, TikTok y Facebook a su hora.', script: 'scripts/publicar.mjs' },
  { id: 'archivera', nombre: 'Nota', rol: 'Registro', casa: 'biblioteca', color: '#8d6e63', gorro: 'moño', pasos: ['registro'], tipo: 'script',
    lema: 'Apunta todo lo publicado para que el sistema aprenda qué funciona.' },
  { id: 'vigia', nombre: 'Faro', rol: 'Control diario', casa: 'faro', color: '#d94040', gorro: 'antena', pasos: [], tipo: 'script',
    lema: 'A las 13:07 comprueba que todo está programado. Si no, te llama.', script: 'scripts/control-diario.mjs' },
  { id: 'estratega', nombre: 'Estrella', rol: 'Estrategia', casa: 'observatorio', color: '#2d6a4f', gorro: 'estrella', pasos: [], tipo: 'agente',
    lema: 'Mira las estrellas (y las métricas) y planifica la semana de vídeos.' },
];
export const ACTOR = Object.fromEntries(ACTORES.map((a) => [a.id, a]));

export const madrid = (d = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(d);
export const horaMadrid = (d = new Date()) => {
  const p = new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(d);
  return +p.find((x) => x.type === 'hour').value + +p.find((x) => x.type === 'minute').value / 60;
};
export const hhmm = (iso) => (iso ? new Date(iso).toLocaleTimeString('es-ES', { timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit' }) : '');
export const fechaLarga = (dia) => new Date(`${dia}T12:00:00Z`).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });

const VISTOS = 'planeta-luminia-vistos';
export const vistos = () => new Set(JSON.parse(localStorage.getItem(VISTOS) ?? '[]'));
export const marcarVisto = (id) => { const v = vistos(); v.add(id); localStorage.setItem(VISTOS, JSON.stringify([...v].slice(-200))); };

// El día de producción que importa ahora: el que está en marcha, el de hoy o el último tocado.
export function diaProduccion(f) {
  if (f.vivo?.actual?.dia && f.estados[f.vivo.actual.dia]) return f.vivo.actual.dia;
  if (f.estados[f.hoy]) return f.hoy;
  const dias = Object.entries(f.estados).sort((a, b) => (a[1].modificado ?? '').localeCompare(b[1].modificado ?? ''));
  return dias.at(-1)?.[0] ?? f.hoy;
}

const TRES_HORAS = 3 * 3600e3;
export function recadosActivos(f) {
  const v = vistos();
  return (f.vivo?.recados ?? []).filter((r) => !r.resuelto && !v.has(r.id) && Date.now() - new Date(r.t) < 3 * 86400e3);
}

// estado: trabaja | llama | hecho | espera | duerme | libre
export function estadoDe(a, f, ctx) {
  const recado = ctx.recados.filter((r) => r.actor === a.id).at(-1);
  if (recado) return { estado: 'llama', texto: recado.texto, recado };
  const act = f.vivo?.actual;
  if (act?.actor === a.id && Date.now() - new Date(act.desde) < TRES_HORAS) return { estado: 'trabaja', texto: act.texto, desde: act.desde };
  // Producción en GitHub sin latido (versión antigua del script): se adivina quién trabaja por el primer paso pendiente.
  if (!act && ctx.enCurso && ctx.pendiente && a.pasos.includes(ctx.pendiente)) return { estado: 'trabaja', texto: `Trabaja en «${NOMBRE_PASO[ctx.pendiente]}» del ${ctx.dia.slice(8)}/${ctx.dia.slice(5, 7)}` };
  const est = f.estados[ctx.dia];
  // La cadena se quedó parada justo en su parada: se dice con lo que dejó su última sesión.
  if (!ctx.enCurso && ctx.pendiente && a.pasos.includes(ctx.pendiente) && est && PASOS.some((p) => est.pasos?.[p]?.hecho)) {
    const u = (est.uso ?? []).filter((x) => x.agente === a.id).at(-1);
    const fecha = `${ctx.dia.slice(8)}/${ctx.dia.slice(5, 7)}`;
    const detalle = u?.error ? `: ${String(u.error).slice(-140)}` : u ? ` (su última sesión duró ${u.turnos ?? 0} ${u.turnos === 1 ? 'turno' : 'turnos'})` : '';
    return { estado: 'parado', texto: `La producción del ${fecha} se paró en su parada${detalle}. Se reanuda en el siguiente intento.`, desde: u?.cuando ?? est.modificado };
  }
  if (a.id === 'vigia') {
    const c = f.github?.ejecuciones?.control;
    if (c && madrid(new Date(c.createdAt)) === f.hoy && c.conclusion === 'success') return { estado: 'hecho', texto: 'Ronda de control hecha: todo en orden' };
  }
  if (a.pasos.length && a.pasos.every((p) => est?.pasos?.[p]?.hecho)) {
    const cuando = est.pasos[a.pasos.at(-1)].cuando;
    return { estado: 'hecho', texto: `Ha terminado «${NOMBRE_PASO[a.pasos[0]]}» del ${ctx.dia.slice(8)}/${ctx.dia.slice(5, 7)}`, desde: cuando };
  }
  if ((act || ctx.enCurso) && a.pasos.length) return { estado: 'espera', texto: 'Espera su turno en la cadena' };
  if (ctx.noche) return { estado: 'duerme', texto: 'Duerme hasta la próxima producción' };
  return { estado: 'libre', texto: 'Tiempo libre: riega sus plantitas' };
}

// Cifras de Claude de hoy: de estado.uso (todas las producciones) y de los latidos.
export function cifrasHoy(f, actorId) {
  let turnos = 0, tokens = 0, coste = 0, sesiones = 0;
  for (const e of Object.values(f.estados)) {
    for (const u of e.uso ?? []) {
      if (actorId && u.agente !== actorId) continue;
      if (madrid(new Date(u.cuando)) !== f.hoy) continue;
      sesiones++; turnos += u.turnos ?? 0; tokens += (u.entrada ?? 0) + (u.salida ?? 0); coste += u.coste_usd ?? 0;
    }
  }
  return { sesiones, turnos, tokens, coste };
}

export function eventosHoy(f, actorId) {
  return (f.vivo?.eventos ?? []).filter((e) => (!actorId || e.actor === actorId) && madrid(new Date(e.t)) === f.hoy);
}

export function contexto(f) {
  const dia = diaProduccion(f);
  const est = f.estados[dia];
  const h = horaMadrid();
  const run = f.github?.ejecuciones?.producir;
  const pendiente = PASOS.find((p) => !est?.pasos?.[p]?.hecho);
  // En curso: en GitHub, o en este Mac si estado.json se tocó hace poco y faltan pasos.
  const local = !!est && !!pendiente && Date.now() - new Date(est.modificado ?? 0) < TRES_HORAS;
  const enCurso = (!!run && run.status !== 'completed') || local;
  const ctx = { dia, est, hora: h, noche: h >= 23 || h < 7.5, enCurso, pendiente, recados: recadosActivos(f) };
  ctx.estados = Object.fromEntries(ACTORES.map((a) => [a.id, estadoDe(a, f, ctx)]));
  return ctx;
}

// ——— Modo demostración (?demo): se inventa un día movido para ver todas las animaciones ———
export function fotoDemo(base, t, t0) {
  const f = structuredClone(base);
  const dia = f.hoy;
  const ronda = Math.floor(t / 7000) % (PASOS.length + 2);
  const pasos = {};
  PASOS.forEach((p, i) => { if (i < ronda) pasos[p] = { hecho: true, cuando: new Date(t0 + (i + 1) * 7000).toISOString() }; });
  f.estados[dia] = { dia, pasos, uso: [{ agente: 'disenador-web', cuando: new Date(t0).toISOString(), turnos: 64, coste_usd: 3.1, entrada: 120000, salida: 41000 }], modificado: new Date(t0).toISOString() };
  const paso = PASOS[ronda];
  const ahora = new Date(t0 + ronda * 7000).toISOString();
  f.vivo = { actualizado: ahora, actual: paso ? { actor: PASOS_A_ACTOR[paso], paso, texto: TEXTOS_DEMO[paso], desde: ahora, dia } : null, eventos: [...(base.vivo?.eventos ?? [])], recados: [] };
  PASOS.slice(0, ronda).forEach((p) => f.vivo.eventos.push({ t: pasos[p].cuando, actor: PASOS_A_ACTOR[p], tipo: 'termina', texto: `«${NOMBRE_PASO[p]}» hecho`, dia, cohete: p === 'publicar' }));
  f.vivo.recados.push({ id: 'demo-1', t: new Date(t0).toISOString(), actor: 'vigia', texto: 'Esto es una demostración: así te llamo cuando algo necesita tus manos. Toca «Visto» para colgar.', dia });
  if (ronda > 5) f.vivo.recados.push({ id: 'demo-2', t: new Date(t0 + 42000).toISOString(), actor: 'revisor-final', texto: 'He vetado 2026-12-15-B: el texto del gancho se corta en móvil. Mira anuncio/out/…-revision.json.', dia });
  return f;
}
const PASOS_A_ACTOR = { eleccion: 'elector', musica: 'dj', web: 'disenador-web', critica: 'critico-diseno', planes: 'director-video', guion: 'guionista', revision: 'revisor-final', render: 'render', publicar: 'cartero', registro: 'archivera' };
export { PASOS_A_ACTOR };
const TEXTOS_DEMO = {
  eleccion: 'Gira la ruleta: sector, ciudad y estilo del día', musica: 'Busca música con licencia para los dos vídeos',
  web: 'Construye la web de Óptica en Valencia (Inmersivo 3D)', critica: 'Revisa la web con lupa, ronda 1',
  planes: 'Hace el storyboard de 2026-12-15-A y 2026-12-15-B', guion: 'Escribe la voz, los textos en pantalla y los pies',
  revision: 'Mira los fotogramas y decide si sale', render: 'Renderiza los vídeos aprobados',
  publicar: 'Lleva los vídeos a Instagram, TikTok y Facebook', registro: 'Apunta el día en los registros',
};
