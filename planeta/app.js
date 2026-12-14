// Planeta Luminia: une los datos en directo con el mundo 3D y la interfaz.
import { crearMundo } from './mundo.js';
import { ACTORES, ACTOR, PASOS, NOMBRE_PASO, PASOS_A_ACTOR, contexto, cifrasHoy, eventosHoy, madrid, hhmm, fechaLarga, horaMadrid, marcarVisto, fotoDemo } from './datos.js';

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const num = (n) => new Intl.NumberFormat('es-ES').format(Math.round(n || 0));
const dinero = (n) => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(n || 0);
const SEDE = { id: 'sede', nombre: 'La Lámpara', rol: 'Informe del día', color: '#a6aef0' };
const ETIQUETA_ESTADO = { trabaja: 'trabajando', llama: 'te llama', hecho: 'hecho', espera: 'esperando', duerme: 'zzz', libre: 'libre' };
const FRASES = [
  'Ningún monito ha sufrido haciendo estos vídeos.', 'Hoy también se ha regado cada florecita del planeta.', 'Pixi dice que el degradado era necesario.',
  'Lupo ha limpiado la lupa dos veces. Por si acaso.', 'Buzi jura que el cohete no es para él.', 'Forja ha pedido que el humo sea rosa. Concedido.',
  'Ruli no hace trampas con la ruleta. Casi nunca.', 'DJ Bongo lleva los cascos incluso durmiendo.', 'Nota lo apunta todo. Esta frase también.',
];

const mundo = crearMundo($('#lienzo'));
const demo = new URLSearchParams(location.search).has('demo');
let foto = null; let ctx = null; let abierto = null; let vistosEventos = null;

// ——— Avatar en SVG (el mismo monito, en plano) ———
function avatar(a, conPlatano = false) {
  const c = a.color;
  return `<svg class="avatar" viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="13" cy="24" r="6" fill="${c}"/><circle cx="51" cy="24" r="6" fill="${c}"/>
    <ellipse cx="32" cy="35" rx="22" ry="22" fill="${c}"/>
    <ellipse cx="32" cy="42" rx="13" ry="11" fill="#fff" opacity=".45"/>
    <circle cx="24" cy="31" r="5.5" fill="#fff"/><circle cx="40" cy="31" r="5.5" fill="#fff"/>
    <circle cx="24.5" cy="32" r="3.4" fill="#1d1830"/><circle cx="40.5" cy="32" r="3.4" fill="#1d1830"/>
    <circle cx="25.6" cy="30.8" r="1.1" fill="#fff"/><circle cx="41.6" cy="30.8" r="1.1" fill="#fff"/>
    <ellipse cx="17" cy="38" rx="3.4" ry="2" fill="#ff9ec0"/><ellipse cx="47" cy="38" rx="3.4" ry="2" fill="#ff9ec0"/>
    <path d="M29 38.5q3 3 6 0" stroke="#1d1830" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    ${conPlatano ? '<path d="M52 8q12 12 2 26" stroke="#ffd84a" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="55" y="15" width="4" height="9" rx="1.5" fill="#7ff0ff"/>' : ''}
  </svg>`;
}
const platanoSvg = `<svg viewBox="0 0 64 92" aria-hidden="true"><path d="M18 8C40 20 50 48 36 84" stroke="#e8b923" stroke-width="20" fill="none" stroke-linecap="round"/><path d="M18 8C40 20 50 48 36 84" stroke="#ffd84a" stroke-width="15" fill="none" stroke-linecap="round"/><circle cx="18" cy="8" r="4" fill="#6b4a2b"/><circle cx="36" cy="84" r="3.5" fill="#6b4a2b"/><rect x="31" y="34" width="11" height="20" rx="3" fill="#13324a" transform="rotate(-8 36 44)"/><rect x="33" y="37" width="7" height="13" rx="2" fill="#7ff0ff" transform="rotate(-8 36 44)"/></svg>`;

// ——— Etiquetas sobre las casas ———
const etiquetas = {};
for (const a of [...ACTORES, SEDE]) {
  const el = document.createElement('div');
  el.className = 'etiqueta'; el.style.setProperty('--c', a.color);
  el.innerHTML = `<div class="bocadillo" hidden></div><div class="chapa"><span class="punto"></span>${esc(a.nombre)} <span class="estado-pill"></span></div>`;
  el.addEventListener('click', () => abrir(a.id));
  $('#etiquetas').append(el);
  etiquetas[a.id] = el;
}
mundo.al({
  clicar: (id) => abrir(id),
  volver: () => cerrar(),
  etiquetas(lista) {
    for (const l of lista) {
      const el = etiquetas[l.id]; if (!el) continue;
      const o = Math.max(0, Math.min(1, (l.visible - 0.12) * 4));
      const oculta = abierto === l.id && l.id !== 'sede';
      el.style.opacity = oculta ? 0 : o; el.style.visibility = o < 0.02 || oculta ? 'hidden' : 'visible';
      el.style.transform = `translate(${l.x}px, ${l.y}px) translate(-50%, -100%)`;
      el.style.left = '0'; el.style.top = '0';
      el.style.zIndex = String(Math.round(1000 - l.distancia * 10));
      el.classList.toggle('lejos', l.distancia > 70 && !el.classList.contains('llama'));
    }
  },
});

function pintarEtiquetas() {
  for (const a of ACTORES) {
    const e = ctx.estados[a.id]; const el = etiquetas[a.id];
    el.className = `etiqueta ${e.estado}`;
    const pill = el.querySelector('.estado-pill'); pill.className = `estado-pill ${e.estado}`; pill.textContent = ETIQUETA_ESTADO[e.estado];
    const b = el.querySelector('.bocadillo');
    const texto = e.estado === 'llama' ? 'Te llama con el plátano. Toca para cogerlo.' : e.estado === 'trabaja' ? e.texto : '';
    b.hidden = !texto; b.textContent = texto.length > 90 ? `${texto.slice(0, 88)}…` : texto;
  }
  const s = etiquetas.sede.querySelector('.estado-pill'); s.className = 'estado-pill'; s.textContent = 'informe';
}

// ——— Muelle de habitantes ———
function pintarMuelle() {
  $('#muelle').innerHTML = [...ACTORES, SEDE].map((a) => {
    const e = a.id === 'sede' ? null : ctx.estados[a.id];
    return `<button class="cara ${a.id === 'sede' ? 'sede' : ''} ${e?.estado === 'duerme' ? 'duerme' : ''} ${abierto === a.id ? 'activa' : ''}" style="--c:${a.color}" data-id="${a.id}" aria-label="${esc(a.nombre)}">
      ${e ? `<i class="${e.estado}"></i>` : ''}<span class="nombre">${esc(a.nombre)} · ${esc(a.rol)}</span></button>`;
  }).join('');
  $('#muelle').querySelectorAll('.cara').forEach((b) => b.addEventListener('click', () => abrir(b.dataset.id)));
}

// ——— Barra de progreso del día ———
function pintarProgreso() {
  const est = ctx.est;
  const actual = foto.vivo?.actual;
  const hechos = PASOS.filter((p) => est?.pasos?.[p]?.hecho).length;
  const pasoAhora = actual?.paso ?? (ctx.enCurso ? ctx.pendiente : null);
  const piedras = PASOS.map((p) => `<span class="piedra ${est?.pasos?.[p]?.hecho ? 'hecha' : p === pasoAhora ? 'ahora' : ''}" title="${NOMBRE_PASO[p]}"></span>`).join('');
  let texto;
  if (!est) texto = `Aún no hay producción para el ${ctx.dia.slice(8)}/${ctx.dia.slice(5, 7)}. La de mañana arranca a las 04:17.`;
  else if (hechos === PASOS.length) texto = `Día ${ctx.dia.slice(8)}/${ctx.dia.slice(5, 7)} completo: web, vídeos y publicaciones.`;
  else if (pasoAhora) texto = `Ahora: <b>${NOMBRE_PASO[pasoAhora]}</b> · ${hechos} de ${PASOS.length} pasos`;
  else texto = `Parado tras «${NOMBRE_PASO[PASOS[hechos - 1]] ?? 'inicio'}» · ${hechos} de ${PASOS.length} pasos`;
  $('#progreso').innerHTML = `<h3>Producción del ${fechaLarga(ctx.dia)}</h3><div class="piedras">${piedras}</div><div class="texto">${texto}</div>`;
}

// ——— Diario ———
function textoEvento(e) {
  const a = ACTOR[e.actor];
  const quien = a ? a.nombre : e.actor;
  const verbo = { empieza: 'empieza:', termina: '', falla: 'ha tropezado:', recado: 'te llama:', 'dia-completo': '🎉' }[e.tipo] ?? '';
  return `<b>${esc(quien)}</b> ${verbo} ${esc(e.texto)}`;
}
function pintarDiario() {
  const ev = (foto.vivo?.eventos ?? []).slice(-6).reverse();
  $('#listaDiario').innerHTML = ev.length
    ? ev.map((e) => `<li><time>${hhmm(e.t)}</time><span>${textoEvento(e)}</span></li>`).join('')
    : '<li class="vacio">Todo en calma. Cuando un habitante empiece algo, lo verás aquí al momento.</li>';
}

// ——— Botón de teléfonos sonando ———
function pintarTelefonos() {
  const n = ctx.recados.length; const b = $('#btnTelefonos');
  b.hidden = !n;
  b.innerHTML = `${platanoSvg.replace('<svg', '<svg style="width:18px;height:24px"')} ${n === 1 ? 'Un plátano sonando' : `${n} plátanos sonando`}`;
  b.onclick = () => { const r = ctx.recados.at(-1); if (r) abrir(r.actor); };
}

// ——— Panel de un habitante ———
function dato(k, v) { return v === undefined || v === null || v === '' ? '' : `<div class="dato"><span>${esc(k)}</span><b>${v}</b></div>`; }
function extraDe(a) {
  const est = ctx.est; const el = est?.pasos?.eleccion?.dato; const web = el?.web;
  const ids = (el?.videos ?? []).map((v) => v.id);
  switch (a.id) {
    case 'elector':
      return el ? `<div class="bloque"><h3>Lo que salió en la ruleta</h3>${dato('Sector', esc(web.sector))}${dato('Ciudad', esc(web.ciudad))}${dato('Estilo de web', esc(web.estilo))}
        ${el.videos.map((v) => dato(`Vídeo ${v.franja}`, `${esc(v.formato)} · gancho «${esc(v.gancho_tipo)}» · ${esc(v.voz?.nombre)} · ${esc(v.intensidad)}`)).join('')}</div>` : '';
    case 'dj': {
      const m = est?.pasos?.musica?.dato;
      return m ? `<div class="bloque"><h3>Lo que suena</h3>${Object.entries(m).map(([f, x]) => dato(`Franja ${f}`, `${esc(x.mixkit)} · ${x.bpm} BPM · desde ${x.desde}s`)).join('')}</div>` : '';
    }
    case 'disenador-web': case 'critico-diseno': {
      if (!web) return '';
      const c = foto.criticas[web.id];
      const enlace = foto.sitios.includes(web.id) ? `<a class="enlace" href="/${esc(web.carpeta)}/" target="_blank" rel="noopener">Ver la web ↗</a>` : '';
      const ultimas = Object.entries(foto.criticas).slice(-4).reverse().map(([id, x]) => dato(id, `${x.media} · <span class="chip ${x.aprobada ? 'ok' : 'mal'}">${x.aprobada ? 'aprobada' : 'cambios'}</span>`)).join('');
      return `<div class="bloque"><h3>La web del día</h3>${dato('Carpeta', esc(web.carpeta))}${dato('Negocio', `${esc(web.sector)} en ${esc(web.ciudad)}`)}${dato('Estilo', esc(web.estilo))}
        ${c ? dato('Nota del crítico', `${c.media} / 10 · ronda ${c.ronda}`) : ''}${enlace}</div>
        ${a.id === 'critico-diseno' && c ? `<div class="bloque"><h3>Veredicto</h3><p class="nada">${esc(c.veredicto)}…</p></div>` : ''}
        ${a.id === 'critico-diseno' && ultimas ? `<div class="bloque"><h3>Últimas notas</h3>${ultimas}</div>` : ''}`;
    }
    case 'director-video': case 'guionista': case 'render':
      return ids.length ? `<div class="bloque"><h3>Vídeos del día</h3>${el.videos.map((v) => dato(v.id, `${esc(v.formato)} · ${esc(v.tema)} · ${esc(v.intensidad)}`)).join('')}</div>` : '';
    case 'revisor-final':
      return ids.length ? `<div class="bloque"><h3>Veredictos</h3>${ids.map((id) => { const r = foto.revisiones[id]; return dato(id, r ? `<span class="chip ${r.publicar ? 'ok' : 'mal'}">${r.publicar ? 'sale' : 'vetado'}</span>` : '<span class="chip">pendiente</span>'); }).join('')}</div>` : '';
    case 'cartero': {
      const pubs = foto.publicaciones.filter((p) => p.dia >= foto.hoy).slice(0, 4);
      return pubs.length ? `<div class="bloque"><h3>Envíos en camino</h3>${tablaPublicaciones(pubs)}</div>` : '<div class="bloque"><h3>Envíos en camino</h3><p class="nada">Nada programado a partir de hoy.</p></div>';
    }
    case 'archivera':
      return foto.historial.length ? `<div class="bloque"><h3>Sus últimos apuntes</h3>${foto.historial.slice(-6).reverse().map((h) => dato(h.dia, `${esc(h.sector)} · ${esc(h.ciudad)}`)).join('')}</div>` : '';
    case 'vigia': {
      const c = foto.github?.ejecuciones?.control;
      return `<div class="bloque"><h3>Última ronda</h3>${c ? `${dato('Cuándo', `${new Date(c.createdAt).toLocaleDateString('es-ES')} ${hhmm(c.createdAt)}`)}${dato('Resultado', chipRun(c))}<a class="enlace" href="${esc(c.url)}" target="_blank" rel="noopener">Abrir en GitHub ↗</a>` : '<p class="nada">Sin rondas registradas en GitHub todavía.</p>'}</div>`;
    }
    case 'estratega':
      return '<div class="bloque"><h3>Su agenda</h3><p class="nada">Planifica la semana de vídeos con las métricas de la anterior. Todavía no está en la cadena diaria: cuando se active (fase 7) la verás trabajar los lunes.</p></div>';
    default: return '';
  }
}
function chipRun(r) {
  if (!r) return '<span class="chip">sin datos</span>';
  if (r.status !== 'completed') return '<span class="chip pend">en marcha</span>';
  return `<span class="chip ${r.conclusion === 'success' ? 'ok' : 'mal'}">${r.conclusion === 'success' ? 'bien' : esc(r.conclusion)}</span>`;
}
function tablaPublicaciones(pubs) {
  const redes = ['instagram', 'facebook', 'tiktok'];
  return `<table class="tabla"><tr><th>Vídeo</th>${redes.map((r) => `<th>${r[0].toUpperCase() + r.slice(1)}</th>`).join('')}</tr>
    ${pubs.map((p) => `<tr><td><b>${esc(p.dia.slice(8))}/${esc(p.dia.slice(5, 7))} ${esc(p.franja)}</b></td>${redes.map((r) => {
      const x = p.redes?.[r]; if (!x) return '<td><span class="chip">—</span></td>';
      const cls = x.estado === 'publicado' ? 'ok' : x.estado === 'programado' ? 'pend' : 'mal';
      return `<td><span class="chip ${cls}">${esc(x.estado)}</span> ${x.hora ? hhmm(x.hora) : ''}</td>`;
    }).join('')}</tr>`).join('')}</table>`;
}

function pintarPanel() {
  if (!abierto || abierto === 'sede') return;
  const a = ACTOR[abierto]; const e = ctx.estados[a.id];
  const cifras = cifrasHoy(foto, a.id);
  const evs = eventosHoy(foto, a.id).slice(-12).reverse();
  const telefono = e.estado === 'llama' ? `<div class="platano">${platanoSvg}<div class="pantallita"><small>${esc(a.nombre)} · ${hhmm(e.recado.t)}</small>${esc(e.texto)}</div>
    <div class="botones"><button data-visto="${esc(e.recado.id)}">Visto, cuelga</button></div></div>` : '';
  const ahora = e.estado === 'llama' ? '' : `<div class="bloque"><h3>Ahora mismo</h3><div class="ahora">${esc(e.texto)}${e.desde ? ` <span class="estado-pill">desde las ${hhmm(e.desde)}</span>` : ''}</div></div>`;
  $('#contenidoPanel').innerHTML = `
    <div class="ficha" style="--c:${a.color}">${avatar(a, e.estado === 'llama')}<div><h2>${esc(a.nombre)}</h2><p>${esc(a.rol)} · ${a.tipo === 'agente' ? 'agente de Claude' : 'script (sin tokens)'}</p><span class="estado-pill ${e.estado}">${ETIQUETA_ESTADO[e.estado]}</span></div></div>
    <p class="lema">${esc(a.lema)}</p>
    ${telefono}${ahora}
    ${a.tipo === 'agente' ? `<div class="bloque"><h3>Hoy ha gastado</h3><div class="cifras"><div class="cifra"><b>${num(cifras.turnos)}</b><span>turnos</span></div><div class="cifra"><b>${num(cifras.tokens)}</b><span>tokens</span></div><div class="cifra"><b>${dinero(cifras.coste)}</b><span>coste</span></div></div></div>` : ''}
    <div class="bloque" style="--c:${a.color}"><h3>Lo que ha hecho hoy</h3>${evs.length ? `<ol class="linea">${evs.map((x) => `<li class="${x.tipo}"><time>${hhmm(x.t)}</time>${esc(x.texto)}</li>`).join('')}</ol>` : '<p class="nada">Nada todavía hoy.</p>'}</div>
    ${extraDe(a)}`;
  $('#contenidoPanel').querySelectorAll('[data-visto]').forEach((b) => b.addEventListener('click', () => { marcarVisto(b.dataset.visto); refrescar(); }));
}

// ——— Informe del día ———
function pintarInforme() {
  if ($('#informe').hidden) return;
  const est = ctx.est; const el = est?.pasos?.eleccion?.dato; const web = el?.web;
  const actual = foto.vivo?.actual;
  const camino = PASOS.map((p) => {
    const x = est?.pasos?.[p]; const ahora = actual?.paso === p || (!actual && ctx.enCurso && ctx.pendiente === p);
    return `<div class="pie ${x?.hecho ? 'hecha' : ahora ? 'ahora' : ''}">${NOMBRE_PASO[p]}<small>${x?.hecho ? hhmm(x.cuando) : ahora ? 'ahora' : ACTOR[PASOS_A_ACTOR[p]].nombre}</small></div>`;
  }).join('');
  const total = cifrasHoy(foto);
  const porAgente = ACTORES.filter((a) => a.tipo === 'agente').map((a) => ({ a, c: cifrasHoy(foto, a.id) }));
  const max = Math.max(1, ...porAgente.map((x) => x.c.tokens));
  const pubsHoy = foto.publicaciones.filter((p) => p.dia === foto.hoy);
  const run = foto.github?.ejecuciones?.producir;
  const semana = Array.from({ length: 7 }, (_, i) => { const d = new Date(`${foto.hoy}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - 3 + i); return d.toISOString().slice(0, 10); });
  const recados = ctx.recados;
  const hechos = PASOS.filter((p) => est?.pasos?.[p]?.hecho).length;
  $('#contenidoInforme').innerHTML = `
    <h2>Informe del ${fechaLarga(foto.hoy)}</h2>
    <p class="sub">Producción del ${fechaLarga(ctx.dia)} · ${hechos} de ${PASOS.length} pasos${run ? ` · GitHub: ${chipRun(run)}` : ''}</p>
    <div class="rejilla">
      <div class="bloque ancho"><h3>El camino del día</h3><div class="camino">${camino}</div></div>
      ${recados.length ? `<div class="bloque ancho"><h3>Plátanos sonando</h3>${recados.map((r) => `<div class="platano" style="margin-top:8px">${platanoSvg}<div class="pantallita"><small>${esc(ACTOR[r.actor]?.nombre ?? r.actor)} · ${hhmm(r.t)}</small>${esc(r.texto)}</div></div>`).join('')}</div>` : ''}
      <div class="bloque"><h3>La web</h3>${web ? `${dato('Negocio', `${esc(web.sector)} en ${esc(web.ciudad)}`)}${dato('Estilo', esc(web.estilo))}${foto.criticas[web.id] ? dato('Nota del crítico', `${foto.criticas[web.id].media} / 10`) : ''}
        ${foto.sitios.includes(web.id) ? `<a class="enlace" href="/${esc(web.carpeta)}/" target="_blank" rel="noopener">Ver la web ↗</a>` : ''}` : '<p class="nada">Aún no se ha elegido.</p>'}</div>
      <div class="bloque"><h3>Los vídeos</h3>${el ? el.videos.map((v) => { const r = foto.revisiones[v.id]; return dato(`Franja ${v.franja}`, `${esc(v.formato)} · ${esc(v.voz?.nombre)} · ${esc(v.intensidad)} ${r ? `<span class="chip ${r.publicar ? 'ok' : 'mal'}">${r.publicar ? 'sale' : 'vetado'}</span>` : ''}`); }).join('') : '<p class="nada">Aún no hay vídeos.</p>'}</div>
      <div class="bloque ancho"><h3>Publicaciones de hoy</h3>${pubsHoy.length ? tablaPublicaciones(pubsHoy) : '<p class="nada">Nada programado para hoy.</p>'}</div>
      <div class="bloque"><h3>Claude hoy</h3><div class="cifras"><div class="cifra"><b>${num(total.sesiones)}</b><span>encargos</span></div><div class="cifra"><b>${num(total.tokens)}</b><span>tokens</span></div><div class="cifra"><b>${dinero(total.coste)}</b><span>coste</span></div></div>
        <p class="nada" style="margin-top:8px">El planeta no gasta nada: solo mira archivos y GitHub.</p></div>
      <div class="bloque"><h3>Quién ha gastado más</h3><div class="barras">${porAgente.map(({ a, c }) => `<div class="barra" style="--c:${a.color}"><span>${esc(a.nombre)}</span><div><i style="width:${(c.tokens / max) * 100}%"></i></div><b>${num(c.tokens)}</b></div>`).join('')}</div></div>
      <div class="bloque ancho"><h3>La semana</h3><div class="semana">${semana.map((d) => { const h = foto.historial.find((x) => x.dia === d); return `<div class="dia ${d === foto.hoy ? 'hoy' : ''}"><b>${new Date(`${d}T12:00:00Z`).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric' })}</b>${h ? `${esc(h.sector)}<br>${esc(h.ciudad)}` : '—'}</div>`; }).join('')}</div></div>
    </div>
    <p class="frase">${FRASES[new Date().getDate() % FRASES.length]}</p>`;
}

// ——— Abrir y cerrar ———
function abrir(id) {
  abierto = id;
  mundo.irA(id);
  document.body.classList.add('enfocado');
  if (id === 'sede') { $('#panel').classList.remove('abierto'); setTimeout(() => abrirInforme(), 700); }
  else { pintarPanel(); $('#panel').classList.add('abierto'); $('#panel').scrollTop = 0; }
  pintarMuelle();
}
function cerrar() {
  abierto = null; mundo.volver();
  document.body.classList.remove('enfocado');
  $('#panel').classList.remove('abierto');
  pintarMuelle();
}
function abrirInforme() { $('#informe').hidden = false; pintarInforme(); }
function cerrarInforme() { $('#informe').hidden = true; if (abierto === 'sede') cerrar(); }
$('#cerrarPanel').addEventListener('click', cerrar);
$('#btnInforme').addEventListener('click', abrirInforme);
$('#cerrarInforme').addEventListener('click', cerrarInforme);
$('#informe').addEventListener('click', (e) => { if (e.target.id === 'informe') cerrarInforme(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (!$('#informe').hidden) cerrarInforme(); else cerrar(); } });

// ——— Avisos y efectos con cada latido nuevo ———
function aviso(a, texto) {
  const el = document.createElement('div'); el.className = 'aviso'; el.style.setProperty('--c', a?.color ?? '#a6aef0');
  el.innerHTML = `<span class="punto"></span><span>${texto}</span>`;
  $('#avisos').append(el); setTimeout(() => el.remove(), 5200);
}
function novedades(f) {
  const clave = (e) => `${e.t}|${e.actor}|${e.tipo}|${e.texto}`;
  const ev = f.vivo?.eventos ?? [];
  if (!vistosEventos) { vistosEventos = new Set(ev.map(clave)); return; }
  for (const e of ev) {
    const k = clave(e); if (vistosEventos.has(k)) continue; vistosEventos.add(k);
    const a = ACTOR[e.actor];
    if (e.tipo === 'termina') { mundo.chispas(e.actor); mundo.estrellaFugaz(); }
    if (e.tipo === 'empieza') mundo.chispas(e.actor, ['#ffffff', '#ffd166'], 10, 0.5);
    if (e.cohete) mundo.lanzarCohete();
    if (e.tipo === 'dia-completo') { mundo.confeti(); mundo.estrellaFugaz(); }
    if (e.tipo === 'recado') mundo.chispas(e.actor, ['#ffb020', '#ffd84a'], 20, 0.8);
    if (['empieza', 'termina', 'recado', 'dia-completo', 'falla'].includes(e.tipo)) aviso(a, textoEvento(e));
  }
}

// ——— Ciclo ———
function reloj() {
  const h = horaMadrid();
  const franja = h >= 20.5 || h < 7.5 ? 'noche' : h < 9 ? 'amanecer' : h >= 18 ? 'atardecer' : 'día';
  const hora = new Date().toLocaleTimeString('es-ES', { timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit' });
  $('#reloj').textContent = `${fechaLarga(madrid())} · ${hora} · ${franja}`;
  $('#cielo').className = franja === 'día' ? 'dia' : franja === 'noche' ? '' : 'tarde';
  mundo.ponerHora(h);
}
function refrescar() {
  if (!foto) return;
  ctx = contexto(foto);
  mundo.ponerEstados(ctx.estados);
  pintarEtiquetas(); pintarMuelle(); pintarProgreso(); pintarDiario(); pintarTelefonos(); pintarPanel(); pintarInforme();
}
function recibir(f) { foto = f; novedades(f); refrescar(); }

function senal(clase, texto) { const s = $('#senal'); s.className = `senal ${clase}`; s.textContent = texto; }
function conectar() {
  const fuente = new EventSource('/api/directo');
  fuente.addEventListener('estado', (m) => {
    const f = JSON.parse(m.data);
    if (demo) { baseDemo = f; return; }
    const gh = f.github?.conexion;
    senal(gh === 'ok' ? 'vivo' : 'local', gh === 'ok' ? (f.github.ejecuciones?.producir?.status && f.github.ejecuciones.producir.status !== 'completed' ? 'En directo · produciendo' : 'En directo') : 'Solo datos locales');
    recibir(f);
  });
  fuente.onerror = () => senal('local', 'Reconectando…');
}
let baseDemo = null;
if (demo) {
  senal('local', 'Modo demostración');
  const t0 = Date.now();
  setInterval(() => { if (baseDemo) recibir(fotoDemo(baseDemo, Date.now() - t0, t0)); }, 1000);
}
reloj(); setInterval(reloj, 15000);
setInterval(refrescar, 30000);
conectar();
