// Horario semanal, selección de clase y reserva de prueba (demostración: no envía datos).
// Parámetros para el vídeo: ?sesion=mar-0930  ?filtro=embarazo  ?dia=jue  ?estado=enviada

const DIAS = [
  { id: 'lun', corto: 'Lun', num: 14, largo: 'lunes 14' },
  { id: 'mar', corto: 'Mar', num: 15, largo: 'martes 15' },
  { id: 'mie', corto: 'Mié', num: 16, largo: 'miércoles 16' },
  { id: 'jue', corto: 'Jue', num: 17, largo: 'jueves 17' },
  { id: 'vie', corto: 'Vie', num: 18, largo: 'viernes 18' },
  { id: 'sab', corto: 'Sáb', num: 19, largo: 'sábado 19' },
];
const TIPOS = { espalda: 'Espalda', embarazo: 'Embarazo y posparto', mayores: 'Mayores de\u00a060' };
const FRANJAS = ['Mañana', '', 'Tarde', ''];
// fila: 0 y 1 mañana, 2 y 3 tarde. ocupadas de 6 reformers.
const SESIONES = [
  ['lun', 0, '9:30', 'espalda', 4], ['lun', 1, '11:00', 'mayores', 6], ['lun', 2, '18:00', 'espalda', 3], ['lun', 3, '19:15', 'espalda', 5],
  ['mar', 0, '9:30', 'espalda', 4], ['mar', 1, '11:00', 'mayores', 3], ['mar', 2, '17:00', 'embarazo', 4], ['mar', 3, '19:15', 'espalda', 6],
  ['mie', 0, '9:30', 'mayores', 5], ['mie', 1, '11:00', 'espalda', 2], ['mie', 2, '18:00', 'embarazo', 3], ['mie', 3, '19:15', 'espalda', 4],
  ['jue', 0, '9:30', 'espalda', 6], ['jue', 1, '11:00', 'mayores', 5], ['jue', 2, '17:00', 'embarazo', 4], ['jue', 3, '19:15', 'espalda', 3],
  ['vie', 0, '9:30', 'espalda', 4], ['vie', 1, '11:00', 'mayores', 4], ['vie', 2, '18:00', 'espalda', 5],
  ['sab', 0, '10:00', 'embarazo', 2], ['sab', 1, '11:15', 'espalda', 4],
].map(([dia, fila, hora, tipo, ocupadas]) => ({ id: `${dia}-${hora.replace(':', '').padStart(4, '0')}`, dia, fila, hora, tipo, ocupadas, libres: 6 - ocupadas }));
const HERO = ['mar-0930', 'mie-1800', 'jue-1100'];

const SIGNOS = {
  espalda: '<circle cx="14" cy="14" r="10" stroke="currentColor" stroke-width="2.2"/><circle cx="14" cy="14" r="3.5" fill="currentColor"/>',
  embarazo: '<path d="M14 3.5 24.5 14 14 24.5 3.5 14Z" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>',
  mayores: '<rect x="4.5" y="4.5" width="19" height="19" stroke="currentColor" stroke-width="2.2"/><path d="M4.5 14 14 4.5M4.5 23.5l19-19M14 23.5l9.5-9.5" stroke="currentColor" stroke-width="1.6"/>',
};
const signo = (tipo, t = 16) => `<svg class="signo" width="${t}" height="${t}" viewBox="0 0 28 28" fill="none" aria-hidden="true">${SIGNOS[tipo]}</svg>`;
const plazas = (s) => `<span class="plazas" aria-hidden="true">${Array.from({ length: 6 }, (_, i) => `<span class="plaza${i < s.ocupadas ? ' ocupada' : ''}"></span>`).join('')}</span>`;
const textoLibres = (s) => (s.libres === 0 ? 'Completa' : s.libres === 1 ? '1 libre' : `${s.libres} libres`);
const dia = (id) => DIAS.find((d) => d.id === id);
const flecha = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>';

const estado = { sesion: null, diaMovil: 'mar', enviada: false, errores: {}, valores: { nombre: '', telefono: '', aviso: '' }, heroSesion: HERO[0] };

function botonSesion(s) {
  const d = dia(s.dia);
  return `<button type="button" class="sesion${s.libres === 0 ? ' llena' : ''}" data-id="${s.id}" data-tipo="${s.tipo}" aria-pressed="${estado.sesion === s.id}"
    aria-label="${TIPOS[s.tipo]}, ${d.largo} a las ${s.hora}, ${s.libres === 0 ? 'completa' : textoLibres(s)}">
    <span class="flex items-center justify-between"><span class="hora tabular">${s.hora}</span>${signo(s.tipo)}</span>
    <span class="nombre">${TIPOS[s.tipo]}</span>
    <span class="mt-auto flex flex-col gap-1.5">${plazas(s)}<span class="libres">${textoLibres(s)}</span></span>
  </button>`;
}

function pintarRejilla() {
  const r = document.getElementById('rejilla');
  let h = '<div class="cab"></div>' + DIAS.map((d) => `<div class="cab">${d.corto}<strong class="tabular">${d.num}</strong></div>`).join('');
  for (let f = 0; f < 4; f++) {
    h += `<div class="franja">${FRANJAS[f]}</div>`;
    for (const d of DIAS) {
      const s = SESIONES.find((x) => x.dia === d.id && x.fila === f);
      h += s ? `<div class="celda">${botonSesion(s)}</div>` : '<div class="celda vacia" aria-hidden="true"></div>';
    }
  }
  r.innerHTML = h;
}

function pintarMovil() {
  document.getElementById('dias').innerHTML = DIAS.map((d) => `<button type="button" class="dia-btn" data-dia="${d.id}" aria-pressed="${estado.diaMovil === d.id}">${d.corto}<strong class="tabular">${d.num}</strong></button>`).join('');
  document.getElementById('lista-dia').innerHTML = SESIONES.filter((s) => s.dia === estado.diaMovil).map((s) => `<li>${botonSesion(s)}</li>`).join('');
}

function pintarHero() {
  const html = `
    <p class="font-titulo text-h4">Clase de prueba, 15 €</p>
    <p class="mt-1 text-[0.9375rem] leading-snug text-suave">50 minutos de clase y, antes, veinte para conocerte.</p>
    <p class="mt-5 text-sm text-suave">Próximas plazas</p>
    <ul class="mt-2 border-t border-tinta" role="list">
      ${HERO.map((id) => { const s = SESIONES.find((x) => x.id === id), d = dia(s.dia); return `
      <li class="border-b border-linea"><button type="button" class="hueco flex w-full items-center gap-3 px-2 pt-3 pb-3 text-left text-base transition-colors hover:bg-hondo/60" data-hero="${id}" aria-pressed="${estado.heroSesion === id}">
        <span class="w-16 flex-none tabular"><span class="block text-sm text-suave">${d.corto} ${d.num}</span><span class="font-semibold">${s.hora}</span></span>
        <span class="flex flex-1 items-center gap-2">${signo(s.tipo, 14)}<span>${TIPOS[s.tipo]}</span></span>
        <span class="flex-none text-sm font-medium text-tajo">${textoLibres(s)}</span>
      </button></li>`; }).join('')}
    </ul>
    <a href="#horario" class="btn btn-principal mt-5 w-full" data-cta-hero>${etiquetaCta()} ${flecha}</a>`;
  for (const id of ['reserva-hero', 'reserva-movil']) document.getElementById(id).innerHTML = html;
}
function etiquetaCta() { const s = SESIONES.find((x) => x.id === estado.heroSesion), d = dia(s.dia); return `Reservar el ${d.largo.split(' ')[0]} a las ${s.hora}`; }

function pintarPanel() {
  const p = document.getElementById('panel');
  const s = SESIONES.find((x) => x.id === estado.sesion);
  if (!s) {
    p.innerHTML = `<p class="font-titulo text-h4">Elige una clase</p>
      <p class="mt-3 text-suave">Toca cualquier hora del horario. Los cuadros verdes son reformers libres; si una clase está completa, te apuntamos a la lista de espera.</p>
      <p class="mt-6 border-t border-linea pt-4 text-sm text-suave">La primera vez llega veinte minutos antes: es la charla para conocerte, y va incluida.</p>`;
    return;
  }
  const d = dia(s.dia), llena = s.libres === 0;
  if (estado.enviada) {
    p.innerHTML = `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#3F5E58" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>
      <p class="mt-3 font-titulo text-h4">${llena ? 'Estás en la lista de espera' : 'Plaza guardada'}</p>
      <p class="mt-3 text-suave">${llena ? `Si alguien libera su plaza del ${d.largo} a las ${s.hora}, te avisamos por WhatsApp.` : `Te esperamos el ${d.largo} de diciembre a las ${s.hora}. Ven veinte minutos antes para la charla. Te lo confirmamos por WhatsApp hoy mismo.`}</p>
      <button type="button" class="enlace mt-6 font-medium" data-otra>Elegir otra clase</button>`;
    return;
  }
  const e = estado.errores, v = estado.valores;
  p.innerHTML = `<p class="text-sm text-suave">Tu clase de prueba</p>
    <p class="mt-1 flex items-center gap-2 font-titulo text-h4">${signo(s.tipo, 18)}${TIPOS[s.tipo]}</p>
    <p class="mt-1 tabular">${d.largo.charAt(0).toUpperCase() + d.largo.slice(1)} de diciembre, ${s.hora}</p>
    <p class="mt-2 flex items-center gap-3 text-sm ${llena ? 'text-suave' : 'text-tajo font-medium'}">${plazas(s)}${llena ? 'Completa: lista de espera' : `Quedan ${textoLibres(s).replace(' libres', ' plazas').replace(' libre', ' plaza')}`}</p>
    <form class="mt-6 grid gap-4" novalidate>
      <div><label for="f-nombre" class="mb-1.5 block text-base font-medium">Nombre</label>
        <input id="f-nombre" name="nombre" class="campo" autocomplete="given-name" value="${v.nombre}" ${e.nombre ? 'aria-invalid="true" aria-describedby="e-nombre"' : ''}>
        ${e.nombre ? `<p id="e-nombre" class="error mt-1.5">${e.nombre}</p>` : ''}</div>
      <div><label for="f-tel" class="mb-1.5 block text-base font-medium">Móvil (para WhatsApp)</label>
        <input id="f-tel" name="telefono" class="campo tabular" inputmode="tel" autocomplete="tel" value="${v.telefono}" ${e.telefono ? 'aria-invalid="true" aria-describedby="e-tel"' : ''}>
        ${e.telefono ? `<p id="e-tel" class="error mt-1.5">${e.telefono}</p>` : ''}</div>
      <div><label for="f-aviso" class="mb-1.5 block text-base font-medium">Algo que debamos saber</label>
        <select id="f-aviso" name="aviso" class="campo">
          ${['Nada en especial', 'Dolor lumbar o de cuello', 'Estoy embarazada', 'He dado a luz hace poco', 'Prótesis o una operación reciente', 'Otra cosa: llamadme'].map((o) => `<option${v.aviso === o ? ' selected' : ''}>${o}</option>`).join('')}
        </select></div>
      <label class="flex gap-3 text-sm text-suave"><input type="checkbox" name="ok" class="check-caja" ${v.ok ? 'checked' : ''} ${e.ok ? 'aria-invalid="true"' : ''}>
        <span>Acepto que Raíz Pilates use estos datos solo para gestionar la reserva. <a href="#privacidad" class="enlace">Privacidad</a></span></label>
      ${e.ok ? `<p class="error -mt-2">${e.ok}</p>` : ''}
      <button class="btn btn-principal w-full">${llena ? 'Apuntarme a la lista de espera' : 'Reservar clase de prueba'}</button>
    </form>`;
}

function seleccionar(id, { desplazar = false } = {}) {
  estado.sesion = id; estado.enviada = false; estado.errores = {};
  const s = SESIONES.find((x) => x.id === id); if (s) estado.diaMovil = s.dia;
  pintarRejilla(); pintarMovil(); pintarPanel();
  const comportamiento = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  if (matchMedia('(max-width: 1023px)').matches) {
    // En móvil y tableta el formulario queda debajo de la lista: se lleva allí y se enfoca
    document.getElementById('panel').scrollIntoView({ behavior: comportamiento, block: 'start' });
    document.getElementById('f-nombre')?.focus({ preventScroll: true });
  } else if (desplazar) document.getElementById('horario').scrollIntoView({ behavior: comportamiento });
}

function filtrar(tipo) {
  document.getElementById('zona-horario').dataset.filtro = tipo;
  document.querySelectorAll('#filtros .filtro').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filtro === tipo)));
}

document.addEventListener('click', (ev) => {
  const t = ev.target.closest('button, a'); if (!t) return;
  if (t.matches('.sesion')) seleccionar(t.dataset.id);
  else if (t.matches('.dia-btn')) { estado.diaMovil = t.dataset.dia; pintarMovil(); }
  else if (t.matches('#filtros .filtro')) filtrar(t.dataset.filtro);
  else if (t.matches('[data-filtrar]')) { filtrar(t.dataset.filtrar); document.getElementById('horario').scrollIntoView({ behavior: 'smooth' }); }
  else if (t.matches('[data-hero]')) { estado.heroSesion = t.dataset.hero; pintarHero(); }
  else if (t.matches('[data-cta-hero]')) { ev.preventDefault(); seleccionar(estado.heroSesion, { desplazar: true }); }
  else if (t.matches('[data-otra]')) { estado.sesion = null; estado.enviada = false; pintarRejilla(); pintarMovil(); pintarPanel(); }
});

document.addEventListener('submit', (ev) => {
  ev.preventDefault();
  const f = ev.target, v = { nombre: f.nombre.value.trim(), telefono: f.telefono.value.trim(), aviso: f.aviso.value, ok: f.ok.checked };
  const e = {};
  if (!v.nombre) e.nombre = 'Escribe tu nombre para guardarte la plaza';
  if (v.telefono.replace(/\D/g, '').length !== 9) e.telefono = 'Revisa el móvil: tiene que tener 9 cifras';
  if (!v.ok) e.ok = 'Marca la casilla para poder reservar';
  estado.valores = v; estado.errores = e; estado.enviada = Object.keys(e).length === 0;
  pintarPanel();
  if (!estado.enviada) document.querySelector('#panel [aria-invalid="true"]')?.focus();
});

const q = new URLSearchParams(location.search);
pintarHero(); pintarRejilla(); pintarMovil(); pintarPanel();
if (q.get('filtro') && TIPOS[q.get('filtro')]) filtrar(q.get('filtro'));
if (q.get('sesion') && SESIONES.some((s) => s.id === q.get('sesion'))) { estado.sesion = q.get('sesion'); estado.diaMovil = q.get('sesion').slice(0, 3); pintarRejilla(); pintarMovil(); pintarPanel(); }
if (q.get('dia') && dia(q.get('dia'))) { estado.diaMovil = q.get('dia'); pintarMovil(); }
if (q.get('estado') === 'enviada' && estado.sesion) { estado.valores = { nombre: 'Carmen', telefono: '600 000 000', aviso: 'Dolor lumbar o de cuello', ok: true }; estado.enviada = true; pintarPanel(); }
