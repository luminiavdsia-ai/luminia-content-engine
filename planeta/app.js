// Planeta Luminia: une los datos en directo con el plano 3D y la interfaz (cartela, leyenda, ficha e informe).
import { crearMundo } from './mundo.js';
import { ACTORES, ACTOR, PASOS, NOMBRE_PASO, PASOS_A_ACTOR, contexto, cifrasHoy, eventosHoy, madrid, hhmm, fechaLarga, horaMadrid, marcarVisto, fotoDemo } from './datos.js';

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const num = (n) => new Intl.NumberFormat('es-ES').format(Math.round(n || 0));
const dinero = (n) => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(n || 0);
const diaCorto = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric' });
const SEDE = { id: 'sede', nombre: 'La Lámpara', rol: 'Informe del día', color: '#ffd23f' };
const ESTADO = { trabaja: 'trabajando', llama: 'te llama', hecho: 'hecho', espera: 'espera su turno', parado: 'parado aquí', duerme: 'durmiendo', libre: 'libre' };
const numeroDe = (id) => PASOS.findIndex((p) => PASOS_A_ACTOR[p] === id) + 1;
const escritorio = () => matchMedia('(min-width: 900px)').matches;

// ——— Iconos dibujados (un solo trazo de 2 px) ———
const I = {
  volver: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
  externo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 16L17 7M9 7h8v8"/></svg>',
  leyenda: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="5" cy="7" r="1.6"/><circle cx="5" cy="12" r="1.6"/><circle cx="5" cy="17" r="1.6"/><path d="M10 7h10M10 12h10M10 17h10"/></svg>',
  informe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h9l4 4v14H6z"/><path d="M9 11h7M9 15h7M9 19h4" stroke-linecap="round"/></svg>',
  bajar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
};
const platano = (w = 30, h = 36) => `<svg viewBox="0 0 30 36" width="${w}" height="${h}" aria-hidden="true">
  <path d="M7 3c11 4 17 13 12 30" fill="none" stroke="#e0a800" stroke-width="10.5" stroke-linecap="round"/>
  <path d="M7 3c11 4 17 13 12 30" fill="none" stroke="#ffe066" stroke-width="7" stroke-linecap="round"/>
  <circle cx="7" cy="3" r="2.6" fill="#8a5a1f"/><circle cx="19" cy="33" r="2.4" fill="#8a5a1f"/>
  <rect x="13.5" y="13" width="6" height="10" rx="1.6" fill="#2b3a4d" transform="rotate(-10 16.5 18)"/>
  <rect x="14.8" y="14.6" width="3.4" height="6.6" rx=".6" fill="#7ff0ff" transform="rotate(-10 16.5 18)"/></svg>`;
// El monito, en plano y con contorno de tinta
function cara(a, w = 56) {
  return `<svg class="cara" viewBox="0 0 64 64" width="${w}" height="${w}" aria-hidden="true">
    <circle cx="12" cy="25" r="6.5" fill="${a.color}"/><circle cx="52" cy="25" r="6.5" fill="${a.color}"/>
    <ellipse cx="32" cy="36" rx="21" ry="21" fill="${a.color}"/>
    <ellipse cx="32" cy="44" rx="13" ry="10" fill="#fff" opacity=".35"/>
    <circle cx="24" cy="32" r="5.6" fill="#fff"/><circle cx="40" cy="32" r="5.6" fill="#fff"/>
    <circle cx="24.6" cy="33" r="3.2" fill="#2b2a3a"/><circle cx="40.6" cy="33" r="3.2" fill="#2b2a3a"/>
    <circle cx="25.7" cy="31.8" r="1.1" fill="#fff"/><circle cx="41.7" cy="31.8" r="1.1" fill="#fff"/>
    <ellipse cx="17" cy="39" rx="3.4" ry="2" fill="#ff9aa2"/><ellipse cx="47" cy="39" rx="3.4" ry="2" fill="#ff9aa2"/>
    <path d="M28.5 41q3.5 3.2 7 0" stroke="#2b2a3a" stroke-width="2.2" fill="none" stroke-linecap="round"/>
  </svg>`;
}
const disco = (n, clase) => `<span class="disco ${clase}">${n}</span>`;
function enClaro(texto = '') {
  const m = /^Me he parado en «([^»]+)»: (.*?)\.? Se reanuda desde aquí en el siguiente intento\.?$/s.exec(texto);
  if (!m) return { claro: texto, detalle: '' };
  const paso = NOMBRE_PASO[m[1]] ?? m[1];
  const tecnico = m[2];
  let causa = 'algo ha fallado';
  if (/command failed/i.test(tecnico)) causa = /--fotos/.test(tecnico) ? 'ha fallado el script al sacar las fotos de prueba del vídeo' : /--render/.test(tecnico) ? 'ha fallado el render del vídeo' : 'ha fallado un script';
  else if (/agente .* falló/i.test(tecnico)) causa = 'el agente de Claude no terminó su trabajo';
  else if (/no aprueba/i.test(tecnico)) causa = 'la web no ha aprobado la crítica';
  return { claro: `Me he parado en ${paso}: ${causa}. Se reanuda solo en el siguiente intento.`, detalle: tecnico };
}

// Si el navegador no puede dibujar el 3D, la cartela, la leyenda y el informe siguen funcionando.
function sinMundo() {
  document.body.classList.add('sin-3d');
  const nada = () => {};
  return new Proxy({ foco: null }, { get: (o, k) => (k in o ? o[k] : nada) });
}
let mundo;
try { mundo = crearMundo($('#lienzo')); } catch { mundo = sinMundo(); }
$('#lienzo').addEventListener('webglcontextlost', () => document.body.classList.add('sin-3d'));
const demo = new URLSearchParams(location.search).has('demo');
let foto = null; let ctx = null; let vistosEventos = null;
let vista = 'leyenda'; let abierta = false; let abiertaAntes = false;

// estado de cada parada: hecho | ahora | mal | pendiente
function estadoParadas() {
  const est = ctx.est; const actual = foto.vivo?.actual;
  const pasoAhora = actual?.paso ?? (ctx.enCurso ? ctx.pendiente : null);
  const parado = !actual && !ctx.enCurso && ctx.pendiente && est && PASOS.some((p) => est.pasos?.[p]?.hecho);
  return Object.fromEntries(PASOS.map((p, i) => {
    if (est?.pasos?.[p]?.hecho) return [i, 'hecho'];
    if (p === pasoAhora) return [i, ctx.estados[PASOS_A_ACTOR[p]]?.estado === 'llama' ? 'mal' : 'ahora'];
    if (parado && p === ctx.pendiente) return [i, 'mal'];
    return [i, 'pendiente'];
  }));
}

// ——— Cartela ———
function pintarCartela() {
  const ep = estadoParadas();
  const hora = new Date().toLocaleTimeString('es-ES', { timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit' });
  const dHoy = new Date(`${foto.hoy}T12:00:00Z`).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' });
  $('#fecha').textContent = `${dHoy} · ${hora}${ctx.dia !== foto.hoy ? ` · producción del día ${+ctx.dia.slice(8)}` : ''}`;
  $('#paradas').innerHTML = PASOS.map((p, i) => `<li title="${NOMBRE_PASO[p]}">${disco(i + 1, ep[i])}</li>`).join('');
  const hechos = PASOS.filter((p) => ctx.est?.pasos?.[p]?.hecho).length;
  $('#cuenta').innerHTML = `${hechos}<small>/10</small>`;
  const iAhora = Object.values(ep).indexOf('ahora'); const iMal = Object.values(ep).indexOf('mal');
  let linea;
  if (!ctx.est) linea = 'Sin producción hoy. La siguiente arranca a las 04:17.';
  else if (hechos === PASOS.length) linea = '<b>Día completo</b> · web, vídeos y publicaciones listos.';
  else if (iAhora >= 0) {
    const a = ACTOR[PASOS_A_ACTOR[PASOS[iAhora]]]; const e = ctx.estados[a.id];
    linea = `<b>${NOMBRE_PASO[PASOS[iAhora]]}</b> · ${esc(a.nombre)} trabaja${e.desde ? ` desde las <time>${hhmm(e.desde)}</time>` : ''}`;
  } else if (iMal >= 0) linea = `<span class="mal">Parado en ${NOMBRE_PASO[PASOS[iMal]]}</span> · se reanuda en el siguiente intento`;
  else linea = `Siguiente parada: <b>${NOMBRE_PASO[PASOS[hechos] ?? PASOS[0]]}</b>`;
  $('#ahora').innerHTML = linea;

  const r = ctx.recados.at(-1); const b = $('#llamada');
  b.hidden = !r;
  if (r) {
    const a = ACTOR[r.actor];
    const mas = ctx.recados.length > 1 ? ` y ${ctx.recados.length - 1} más` : '';
    const { claro } = enClaro(r.texto);
    b.innerHTML = `${platano()}<span><b>${esc(a?.nombre ?? r.actor)} te llama${mas}.</b> ${esc(claro.length > 90 ? `${claro.slice(0, 88)}…` : claro)}</span>`;
    b.onclick = () => abrirFicha(r.actor);
  }
}

// ——— Rótulos sobre el planeta ———
const rotulos = {};
for (const a of [...ACTORES, SEDE]) {
  const el = document.createElement('div');
  el.className = 'rotulo';
  el.innerHTML = '<div class="linea"></div><div class="nota" hidden></div>';
  el.addEventListener('click', () => (a.id === 'sede' ? abrirInforme() : abrirFicha(a.id)));
  $('#rotulos').append(el);
  rotulos[a.id] = el;
}
function pintarRotulos() {
  const ep = estadoParadas();
  for (const a of [...ACTORES, SEDE]) {
    const el = rotulos[a.id]; const e = ctx.estados[a.id]; const n = numeroDe(a.id);
    el.className = `rotulo ${e?.estado ?? ''}`;
    el._ancho = 0;
    el.querySelector('.linea').innerHTML = `${n ? disco(n, ep[n - 1]) : ''}${e?.estado === 'llama' ? `<span class="icono-platano">${platano(16, 20)}</span>` : ''}<span class="nombre">${esc(a.id === 'sede' ? 'Informe' : a.nombre)}</span>`;
    const nota = el.querySelector('.nota');
    const texto = e?.estado === 'llama' ? 'te llama' : e?.estado === 'parado' ? 'la cadena se paró aquí' : e?.estado === 'trabaja' ? e.texto : '';
    nota.hidden = !texto; nota.textContent = texto.length > 60 ? `${texto.slice(0, 58)}…` : texto;
  }
}
mundo.al({
  clicar: (id) => (id === 'sede' ? abrirInforme() : abrirFicha(id)),
  volver: () => volver(),
  etiquetas(lista) {
    const foco = vista.startsWith('ficha:') ? vista.slice(6) : null;
    const W = innerWidth; const derecha = escritorio() ? W - 412 : W - 8;
    for (const l of lista) {
      const el = rotulos[l.id]; if (!el) continue;
      const o = foco === l.id || l.visible < 0.22 ? 0 : 1;
      el.style.opacity = o; el.style.visibility = o ? 'visible' : 'hidden';
      const media = (el._ancho ||= el.offsetWidth || 90) / 2;
      const x = Math.min(Math.max(l.x, 8 + media), derecha - media);
      el.style.setProperty('--dx', `${(l.x - x).toFixed(1)}px`);
      el.style.transform = `translate(${x}px, ${l.y}px) translate(-50%, -100%)`;
      el.style.zIndex = String(Math.round(1000 - l.distancia * 10));
      el.classList.toggle('lejos', l.distancia > 75 && !el.classList.contains('llama'));
    }
  },
});

// ——— Hoja: leyenda ———
function filaParada(p, i, ep) {
  const a = ACTOR[PASOS_A_ACTOR[p]]; const e = ctx.estados[a.id]; const x = ctx.est?.pasos?.[p];
  const estado = ep[i] === 'mal' ? 'parado aquí' : e.estado === 'llama' ? 'te llama' : ep[i] === 'ahora' ? 'trabajando ahora' : ep[i] === 'hecho' ? 'hecho' : ESTADO[e.estado];
  return `<li><button class="fila ${ep[i]}" data-id="${a.id}">${disco(i + 1, ep[i])}<span class="que"><b>${NOMBRE_PASO[p]}</b><span>${esc(a.nombre)} · ${estado}</span></span><span class="cuando">${x?.hecho ? hhmm(x.cuando) : '—'}</span></button></li>`;
}
function vistaLeyenda() {
  const ep = estadoParadas();
  const fuera = ['vigia', 'estratega'].map((id) => {
    const a = ACTOR[id]; const e = ctx.estados[id];
    return `<li><button class="fila" data-id="${id}"><span class="simbolo">${cara(a, 26)}</span><span class="que"><b>${esc(a.nombre)}</b><span>${esc(a.rol)} · ${ESTADO[e.estado]}</span></span><span class="cuando"></span></button></li>`;
  }).join('');
  return `<h2 class="sec">La ruta ${ctx.dia === foto.hoy ? 'de hoy' : `del ${diaCorto(ctx.dia)}`}</h2>
    <ol class="lista">${PASOS.map((p, i) => filaParada(p, i, ep)).join('')}</ol>
    <h2 class="sec">Fuera de la ruta</h2>
    <ul class="lista">${fuera}<li><button class="fila" data-informe><span class="simbolo">${I.informe}</span><span class="que"><b>La Lámpara</b><span>El informe del día</span></span><span class="cuando"></span></button></li></ul>`;
}

// ——— Hoja: ficha de un habitante ———
function dato(k, v) { return v === undefined || v === null || v === '' ? '' : `<dt>${esc(k)}</dt><dd>${v}</dd>`; }
function sello(clase, texto) { return `<span class="sello ${clase}">${esc(texto)}</span>`; }
function chipRun(r) {
  if (!r) return sello('pend', 'sin datos');
  if (r.status !== 'completed') return sello('pend', 'en marcha');
  return r.conclusion === 'success' ? sello('ok', 'bien') : sello('mal', r.conclusion);
}
function tablaPublicaciones(pubs) {
  const redes = ['instagram', 'facebook', 'tiktok'];
  return `<table class="tabla"><thead><tr><th>Vídeo</th>${redes.map((r) => `<th>${r === 'tiktok' ? 'TikTok' : r[0].toUpperCase() + r.slice(1)}</th>`).join('')}</tr></thead><tbody>
    ${pubs.map((p) => `<tr><td><b>${esc(p.dia.slice(8))}/${esc(p.dia.slice(5, 7))} ${esc(p.franja)}</b></td>${redes.map((r) => {
      const x = p.redes?.[r]; if (!x) return '<td>—</td>';
      return `<td class="${['publicado', 'programado'].includes(x.estado) ? '' : 'mal'}"><b>${x.hora ? hhmm(x.hora) : '—'}</b><small>${esc(x.estado)}</small></td>`;
    }).join('')}</tr>`).join('')}</tbody></table>`;
}
function extraDe(a) {
  const est = ctx.est; const el = est?.pasos?.eleccion?.dato; const web = el?.web;
  const ids = (el?.videos ?? []).map((v) => v.id);
  switch (a.id) {
    case 'elector':
      return el ? `<h3>Lo que salió en la ruleta</h3><dl class="datos">${dato('Sector', esc(web.sector))}${dato('Ciudad', esc(web.ciudad))}${dato('Estilo', esc(web.estilo))}
        ${el.videos.map((v) => dato(`Vídeo ${v.franja}`, `${esc(v.formato)} · ${esc(v.voz?.nombre)} · ${esc(v.intensidad)}`)).join('')}</dl>` : '';
    case 'dj': {
      const m = est?.pasos?.musica?.dato;
      return m ? `<h3>Lo que suena</h3><dl class="datos">${Object.entries(m).map(([f, x]) => dato(`Franja ${f}`, `${esc(x.mixkit)} · ${x.bpm} BPM`)).join('')}</dl>` : '';
    }
    case 'disenador-web': case 'critico-diseno': {
      if (!web) return '';
      const c = foto.criticas[web.id];
      const enlace = foto.sitios.includes(web.id) ? `<a class="enlace" href="/${esc(web.carpeta)}/" target="_blank" rel="noopener">Abrir la web ${I.externo}</a>` : '';
      const notas = Object.entries(foto.criticas).slice(-4).reverse().map(([id, x]) => dato(id, `${x.media} ${sello(x.aprobada ? 'ok' : 'mal', x.aprobada ? 'aprobada' : 'cambios')}`)).join('');
      return `<h3>La web del día</h3><dl class="datos">${dato('Negocio', `${esc(web.sector)} en ${esc(web.ciudad)}`)}${dato('Estilo', esc(web.estilo))}${c ? dato('Nota del crítico', `${c.media} de 10, ronda ${c.ronda}`) : ''}</dl>${enlace}
        ${a.id === 'critico-diseno' && c ? `<h3>Veredicto</h3><p class="vacio">${esc(c.veredicto)}…</p>` : ''}
        ${a.id === 'critico-diseno' && notas ? `<h3>Últimas notas</h3><dl class="datos">${notas}</dl>` : ''}`;
    }
    case 'director-video': case 'guionista': case 'render':
      return ids.length ? `<h3>Vídeos del día</h3><dl class="datos">${el.videos.map((v) => dato(v.id, `${esc(v.formato)} · ${esc(v.intensidad)}`)).join('')}</dl>` : '';
    case 'revisor-final':
      return ids.length ? `<h3>Veredictos</h3><dl class="datos">${ids.map((id) => { const r = foto.revisiones[id]; return dato(id, r ? sello(r.publicar ? 'ok' : 'mal', r.publicar ? 'sale' : 'vetado') : sello('pend', 'pendiente')); }).join('')}</dl>` : '';
    case 'cartero': {
      const pubs = foto.publicaciones.filter((p) => p.dia >= foto.hoy).slice(0, 4);
      return `<h3>Envíos en camino</h3>${pubs.length ? tablaPublicaciones(pubs) : '<p class="vacio">Nada programado a partir de hoy.</p>'}`;
    }
    case 'archivera':
      return foto.historial.length ? `<h3>Sus últimos apuntes</h3><dl class="datos">${foto.historial.slice(-6).reverse().map((h) => dato(h.dia, `${esc(h.sector)} · ${esc(h.ciudad)}`)).join('')}</dl>` : '';
    case 'vigia': {
      const c = foto.github?.ejecuciones?.control;
      return `<h3>Última ronda</h3>${c ? `<dl class="datos">${dato('Cuándo', `${new Date(c.createdAt).toLocaleDateString('es-ES')} ${hhmm(c.createdAt)}`)}${dato('Resultado', chipRun(c))}</dl><a class="enlace" href="${esc(c.url)}" target="_blank" rel="noopener">Abrir en GitHub ${I.externo}</a>` : '<p class="vacio">Aún no hay rondas en GitHub.</p>'}`;
    }
    case 'estratega':
      return '<h3>Su agenda</h3><p class="vacio">Todavía no está en la cadena diaria. Cuando se active el plan semanal, trabajará los lunes con las métricas de la semana anterior.</p>';
    default: return '';
  }
}
function vistaFicha(id) {
  const a = ACTOR[id]; const e = ctx.estados[id]; const n = numeroDe(id);
  const cifras = cifrasHoy(foto, id);
  const evs = eventosHoy(foto, id).slice(-12).reverse();
  const rc = e.estado === 'llama' ? enClaro(e.texto) : null;
  const telefono = e.estado === 'llama' ? `<div class="telefono">${platano(44, 56)}<div><small>${esc(a.nombre)} · ${hhmm(e.recado.t)}</small><p>${esc(rc.claro)}</p>${rc.detalle ? `<details><summary>Ver detalle</summary><code>${esc(rc.detalle)}</code></details>` : ''}
    <button class="boton" data-visto="${esc(e.recado.id)}">Visto, cuelga</button></div></div>` : '';
  if (e.estado === 'llama') e.desde = e.recado.t;
  const desde = e.desde ? `las ${hhmm(e.desde)}${madrid(new Date(e.desde)) !== foto.hoy ? ` del ${diaCorto(madrid(new Date(e.desde)))}` : ''}` : '—';
  return `<div class="ficha">${cara(a)}<h2>${esc(a.nombre)}</h2><p class="rol">${n ? `Parada ${n} · ` : ''}${esc(a.rol)}</p></div>
    ${telefono}
    <dl class="pisos">
      <dt>Ahora</dt><dd class="${['trabaja', 'parado'].includes(e.estado) ? 'trabaja' : ''}">${esc(e.estado === 'llama' ? 'Te está llamando' : enClaro(e.texto).claro)}</dd>
      <dt>${e.estado === 'hecho' ? 'A las' : 'Desde'}</dt><dd>${desde.replace(/^las /, e.estado === 'hecho' ? '' : 'las ')}</dd>
      <dt>Es</dt><dd>${a.tipo === 'agente' ? 'Un agente de Claude' : 'Un script, sin tokens'}</dd>
    </dl>
    <p class="lema">${esc(a.lema)}</p>
    ${a.tipo === 'agente' ? `<h3>Gasto de hoy</h3><dl class="datos">${dato('Turnos', num(cifras.turnos))}${dato('Tokens', num(cifras.tokens))}${dato('Coste', dinero(cifras.coste))}</dl>` : ''}
    <h3>Lo de hoy</h3>${evs.length ? `<ol class="bitacora">${evs.map((x) => `<li class="${x.tipo}"><time>${hhmm(x.t)}</time><span>${esc(x.texto)}</span></li>`).join('')}</ol>` : '<p class="vacio">Nada todavía hoy.</p>'}
    ${extraDe(a)}`;
}

// ——— Hoja: informe del día ———
function textoEvento(e) {
  const a = ACTOR[e.actor];
  const verbo = { empieza: 'empieza:', falla: 'ha tropezado:', recado: 'te llama:' }[e.tipo] ?? '';
  return `<b>${esc(a ? a.nombre : e.actor)}</b> ${verbo} ${esc(e.texto)}`;
}
function vistaInforme() {
  const est = ctx.est; const el = est?.pasos?.eleccion?.dato; const web = el?.web;
  const total = cifrasHoy(foto);
  const porAgente = ACTORES.filter((a) => a.tipo === 'agente').map((a) => ({ a, c: cifrasHoy(foto, a.id) }));
  const max = Math.max(1, ...porAgente.map((x) => x.c.tokens));
  const pubsHoy = foto.publicaciones.filter((p) => p.dia === foto.hoy);
  const run = foto.github?.ejecuciones?.producir;
  const semana = Array.from({ length: 7 }, (_, i) => { const d = new Date(`${foto.hoy}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - 3 + i); return d.toISOString().slice(0, 10); });
  const hechos = PASOS.filter((p) => est?.pasos?.[p]?.hecho).length;
  const evs = (foto.vivo?.eventos ?? []).filter((e) => madrid(new Date(e.t)) === foto.hoy).slice(-14).reverse();
  return `<h2>Informe del ${diaCorto(foto.hoy)}</h2>
    <p class="sub">Producción del ${diaCorto(ctx.dia)}: ${hechos} de 10 paradas${run ? ` · GitHub ${chipRun(run)}` : ''}</p>
    ${ctx.recados.length ? `<h3>Te llaman</h3>${ctx.recados.map((r) => { const rc = enClaro(r.texto); return `<div class="telefono">${platano(44, 56)}<div><small>${esc(ACTOR[r.actor]?.nombre ?? r.actor)} · ${hhmm(r.t)}</small><p>${esc(rc.claro)}</p>${rc.detalle ? `<details><summary>Ver detalle</summary><code>${esc(rc.detalle)}</code></details>` : ''}</div></div>`; }).join('')}` : ''}
    <h3>La web</h3>${web ? `<dl class="datos">${dato('Negocio', `${esc(web.sector)} en ${esc(web.ciudad)}`)}${dato('Estilo', esc(web.estilo))}${foto.criticas[web.id] ? dato('Nota del crítico', `${foto.criticas[web.id].media} de 10`) : ''}</dl>
      ${foto.sitios.includes(web.id) ? `<a class="enlace" href="/${esc(web.carpeta)}/" target="_blank" rel="noopener">Abrir la web ${I.externo}</a>` : ''}` : '<p class="vacio">Aún no se ha elegido.</p>'}
    <h3>Los vídeos</h3>${el ? `<table class="tabla"><thead><tr><th>Franja</th><th>Formato</th><th>Voz</th><th>Revisión</th></tr></thead><tbody>${el.videos.map((v) => { const r = foto.revisiones[v.id]; return `<tr><td><b>${esc(v.franja)}</b></td><td>${esc(v.formato)}<small>${esc(v.intensidad)}</small></td><td>${esc(v.voz?.nombre)}</td><td>${r ? sello(r.publicar ? 'ok' : 'mal', r.publicar ? 'sale' : 'vetado') : sello('pend', 'pendiente')}</td></tr>`; }).join('')}</tbody></table>` : '<p class="vacio">Aún no hay vídeos.</p>'}
    <h3>Publicaciones de hoy</h3>${pubsHoy.length ? tablaPublicaciones(pubsHoy) : '<p class="vacio">Nada programado para hoy.</p>'}
    <h3>Claude hoy</h3><dl class="datos">${dato('Encargos', num(total.sesiones))}${dato('Tokens', num(total.tokens))}${dato('Coste', dinero(total.coste))}</dl>
    <h3>Quién ha gastado más</h3><div class="barras">${porAgente.map(({ a, c }) => `<span>${esc(a.nombre)}</span><i style="--p:${(c.tokens / max) * 100}%"></i><span>${num(c.tokens)}</span>`).join('')}</div>
    <h3>La semana</h3><div class="semana">${semana.map((d) => { const h = foto.historial.find((x) => x.dia === d); return `<div class="${d === foto.hoy ? 'hoy' : ''}"><b>${new Date(`${d}T12:00:00Z`).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric' })}</b>${h ? `${esc(h.sector)}<br>${esc(h.ciudad)}` : '—'}</div>`; }).join('')}</div>
    <h3>Bitácora</h3>${evs.length ? `<ol class="bitacora">${evs.map((e) => `<li class="${e.tipo}"><time>${hhmm(e.t)}</time><span>${textoEvento(e)}</span></li>`).join('')}</ol>` : '<p class="vacio">Hoy todavía no ha pasado nada.</p>'}
    <p class="pie-informe">El planeta no gasta tokens: solo lee archivos del proyecto y GitHub.</p>`;
}

// ——— Hoja: pintar y navegar ———
function pintarHoja() {
  const cuerpo = $('#cuerpo');
  const id = vista.startsWith('ficha:') ? vista.slice(6) : null;
  const scroll = cuerpo.scrollTop;
  cuerpo.innerHTML = id ? vistaFicha(id) : vista === 'informe' ? vistaInforme() : vistaLeyenda();
  cuerpo.scrollTop = scroll;
  cuerpo.querySelectorAll('[data-id]').forEach((b) => b.addEventListener('click', () => abrirFicha(b.dataset.id)));
  cuerpo.querySelectorAll('[data-informe]').forEach((b) => b.addEventListener('click', abrirInforme));
  cuerpo.querySelectorAll('[data-visto]').forEach((b) => b.addEventListener('click', () => { marcarVisto(b.dataset.visto); refrescar(); }));
  const enLeyenda = vista === 'leyenda';
  const volverBtn = $('#btnVolver');
  volverBtn.hidden = enLeyenda; volverBtn.innerHTML = `${I.volver} Leyenda`;
  const ley = $('#btnLeyenda');
  ley.hidden = !enLeyenda; ley.setAttribute('aria-expanded', String(abierta));
  ley.innerHTML = abierta ? `${I.bajar} Plegar` : `${I.leyenda} Leyenda`;
  const inf = $('#btnInforme');
  inf.hidden = vista === 'informe'; inf.innerHTML = `${I.informe} Informe`;
  $('#hoja').classList.toggle('abierta', abierta || escritorio());
  document.body.classList.toggle('detalle', !enLeyenda);
  hueco();
}
function hueco() {
  // deja la casa enfocada en el hueco libre entre la cartela y la hoja (móvil) o a la izquierda de la columna (escritorio)
  mundo.ponerMargen(escritorio() ? 412 : 0);
  if (escritorio()) { mundo.ponerHueco(205, 0, 0); return; }
  const arriba = $('#cartela').getBoundingClientRect().bottom;
  const abajo = $('#hoja').classList.contains('abierta') ? $('#hoja').offsetHeight : 64;
  mundo.ponerHueco(0, (abajo - arriba) / 2);
}
function abrirFicha(id) {
  if (!vista.startsWith('ficha:') && vista !== 'informe') abiertaAntes = abierta;
  vista = `ficha:${id}`; abierta = true;
  mundo.irA(id); pintarHoja(); $('#cuerpo').scrollTop = 0;
}
function abrirInforme() {
  if (!vista.startsWith('ficha:') && vista !== 'informe') abiertaAntes = abierta;
  vista = 'informe'; abierta = true;
  mundo.irA('sede'); pintarHoja(); $('#cuerpo').scrollTop = 0;
}
function volver() {
  if (vista === 'leyenda') { abierta = false; pintarHoja(); return; }
  vista = 'leyenda'; abierta = abiertaAntes;
  mundo.volver(); pintarHoja();
}
$('#btnVolver').addEventListener('click', volver);
$('#btnInforme').addEventListener('click', abrirInforme);
$('#btnLeyenda').addEventListener('click', () => { abierta = !abierta; pintarHoja(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape') volver(); });
addEventListener('resize', () => { if (foto) pintarHoja(); });

// ——— Papelitos y efectos con cada latido nuevo ———
function papelito(a, html) {
  const el = document.createElement('div'); el.className = 'papelito'; el.style.setProperty('--c', a?.color ?? '#ffd23f');
  el.innerHTML = `<i></i><span>${html}</span>`;
  $('#papelitos').append(el); setTimeout(() => el.remove(), 5200);
}
function novedades(f) {
  const clave = (e) => `${e.t}|${e.actor}|${e.tipo}|${e.texto}`;
  const ev = f.vivo?.eventos ?? [];
  if (!vistosEventos) { vistosEventos = new Set(ev.map(clave)); return; }
  for (const e of ev) {
    const k = clave(e); if (vistosEventos.has(k)) continue; vistosEventos.add(k);
    if (e.tipo === 'termina') { mundo.chispas(e.actor); mundo.estrellaFugaz(); }
    if (e.tipo === 'empieza') mundo.chispas(e.actor, ['#ffffff', '#ffd23f'], 10, 0.5);
    if (e.cohete) mundo.lanzarCohete();
    if (e.tipo === 'dia-completo') { mundo.confeti(); mundo.estrellaFugaz(); }
    if (e.tipo === 'recado') mundo.chispas(e.actor, ['#ffd23f', '#ffe066'], 20, 0.8);
    if (['empieza', 'termina', 'recado', 'dia-completo', 'falla'].includes(e.tipo)) papelito(ACTOR[e.actor], textoEvento(e));
  }
}

// ——— Ciclo ———
function reloj() {
  const h = horaMadrid();
  document.body.classList.toggle('noche', h >= 20.5 || h < 7.5);
  document.body.classList.toggle('tarde', (h >= 18 && h < 20.5) || (h >= 7.5 && h < 9));
  mundo.ponerHora(h);
  if (ctx) pintarCartela();
}
function refrescar() {
  if (!foto) return;
  ctx = contexto(foto);
  mundo.ponerEstados(ctx.estados);
  const ep = estadoParadas();
  mundo.ponerRuta(Object.fromEntries(Object.entries(ep).map(([i, e]) => [+i, e])));
  pintarCartela(); pintarRotulos(); pintarHoja();
}
// Enlace directo: ?ver=informe o ?ver=<habitante> (por nombre o id) abre el plano ahí.
let pendienteVer = new URLSearchParams(location.search).get('ver');
function abrirPedido() {
  if (!pendienteVer) return;
  const v = pendienteVer.toLowerCase(); pendienteVer = null;
  if (v === 'informe') return abrirInforme();
  const a = ACTORES.find((x) => x.id === v || x.nombre.toLowerCase().replace(/\s+/g, '-') === v);
  if (a) abrirFicha(a.id);
}
let paradaMirada = null;
function seguirRuta() {
  // el plano mira donde se acaba la tinta: la parada en curso, la parada parada o la siguiente pendiente
  const ep = Object.values(estadoParadas());
  let i = ep.indexOf('ahora'); if (i < 0) i = ep.indexOf('mal'); if (i < 0) i = Math.min(ep.lastIndexOf('hecho') + 1, PASOS.length - 1);
  const id = PASOS_A_ACTOR[PASOS[Math.max(0, i)]];
  if (id !== paradaMirada && !mundo.foco) { paradaMirada = id; mundo.orientar(id); }
}
function recibir(f) { foto = f; novedades(f); refrescar(); seguirRuta(); abrirPedido(); }

function senal(clase, texto) { const s = $('#senal'); s.className = `senal ${clase}`; s.textContent = texto; }
let baseDemo = null;
function conectar() {
  const fuente = new EventSource('/api/directo');
  fuente.addEventListener('estado', (m) => {
    const f = JSON.parse(m.data);
    if (demo) { const primera = !baseDemo; baseDemo = f; if (primera) recibir(fotoDemo(f, Date.now() - t0Demo, t0Demo)); return; }
    const gh = f.github?.conexion;
    const produce = f.github?.ejecuciones?.producir?.status && f.github.ejecuciones.producir.status !== 'completed';
    senal(gh !== 'ok' ? '' : produce ? 'produce' : 'vivo', gh !== 'ok' ? 'solo datos locales' : produce ? 'produciendo en GitHub' : 'en directo');
    recibir(f);
  });
  fuente.onerror = () => senal('', 'reconectando');
}
const t0Demo = Date.now();
if (demo) {
  senal('produce', 'demostración');
  setInterval(() => { if (baseDemo) recibir(fotoDemo(baseDemo, Date.now() - t0Demo, t0Demo)); }, 1000);
}
reloj(); setInterval(reloj, 15000);
setInterval(refrescar, 30000);
conectar();
