// Vereda Reformas · comportamiento de la página
import { montar } from './derribo.js';

const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
const q = new URLSearchParams(location.search);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// Cabecera y menú
const cabecera = $('#cabecera');
const alDesplazar = () => cabecera.classList.toggle('con-filete', scrollY > 8);
addEventListener('scroll', alDesplazar, { passive: true }); alDesplazar();
const abrir = $('#abrirMenu'), menu = $('#menuMovil');
abrir.addEventListener('click', () => {
  const ab = abrir.getAttribute('aria-expanded') === 'true';
  abrir.setAttribute('aria-expanded', String(!ab)); abrir.setAttribute('aria-label', ab ? 'Abrir menú' : 'Cerrar menú');
  menu.hidden = ab;
});
$$('a', menu).forEach((a) => a.addEventListener('click', () => { menu.hidden = true; abrir.setAttribute('aria-expanded', 'false'); }));

// Entrada del titular
if (!reducido && window.gsap) {
  document.documentElement.classList.add('js-mov');
  gsap.to('[data-lineas] .linea', { opacity: 1, y: 0, duration: 0.9, ease: 'expo.out', stagger: 0.09, delay: 0.1 });
}

// Efecto protagonista: el derribo
const mando = $('#mando'), pausa = $('#pausa');
const etiquetas = $$('.etiqueta-ad');
let arrastrando = false;
function pintarMando(v) {
  if (!arrastrando) mando.value = String(Math.round(v * 100));
  mando.style.setProperty('--av', `${v * 100}%`);
  etiquetas[0].classList.toggle('activa', v < 0.5);
  etiquetas[1].classList.toggle('activa', v >= 0.5);
}
pintarMando(0);
function hayWebGL() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } }
if (hayWebGL()) {
  montar($('#derribo'), { antes: 'img/pixabay-426383.jpg', despues: 'img/pixabay-3115450-recorte.jpg', reducido, alCambiar: pintarMando })
    .then((api) => {
      if (reducido) { api.fijar(1); pintarMando(1); pausa.hidden = true; }
      mando.addEventListener('pointerdown', () => { arrastrando = true; });
      addEventListener('pointerup', () => { arrastrando = false; });
      mando.addEventListener('input', () => {
        const v = Number(mando.value) / 100; api.fijar(v); pintarMando(v);
        pausa.setAttribute('aria-pressed', 'true'); pausa.setAttribute('aria-label', 'Reanudar la animación');
      });
      pausa.addEventListener('click', () => {
        const pausado = pausa.getAttribute('aria-pressed') === 'true';
        if (pausado) api.reanudar(); else api.pausar();
        pausa.setAttribute('aria-pressed', String(!pausado));
        pausa.setAttribute('aria-label', pausado ? 'Pausar la animación' : 'Reanudar la animación');
      });
    })
    .catch(() => { pausa.hidden = true; });
} else { pausa.hidden = true; mando.closest('.deslizador').hidden = true; }

// Presupuesto por partidas
const OBRAS = {
  bano: {
    titulo: 'Baño completo en Nervión', meta: 'Piso de 1974 · baño de 5,2 m² · una sola planta', num: '2027-014', fecha: '12 de marzo de 2027',
    capitulos: [
      ['Derribo y retirada', [['Picado de alicatado y solería', 'm²', 24.6, 14], ['Retirada de bañera y sanitarios a vertedero autorizado', 'ud', 1, 180]]],
      ['Fontanería', [['Red de agua fría y caliente en multicapa', 'ud', 1, 690], ['Desagües en PVC y bote sifónico nuevo', 'ud', 1, 240]]],
      ['Electricidad', [['Puntos de luz, enchufes y extractor', 'ud', 1, 420]]],
      ['Alicatado y solería', [['Porcelánico rectificado de 60 × 120 en paredes', 'm²', 19.4, 46], ['Suelo antideslizante de clase 3', 'm²', 5.2, 52]]],
      ['Sanitarios y mampara', [['Plato de ducha de resina de 160 × 80 a ras de suelo', 'ud', 1, 410], ['Inodoro suspendido con cisterna empotrada', 'ud', 1, 520], ['Mueble de lavabo de 80 cm con espejo', 'ud', 1, 460], ['Mampara fija de vidrio de 8 mm', 'ud', 1, 380], ['Toallero eléctrico', 'ud', 1, 145, 'toallero', false]]],
      ['Pintura y limpieza', [['Techo con pintura antihumedad y limpieza final', 'ud', 1, 210]]],
    ],
  },
  cocina: {
    titulo: 'Cocina en Los Remedios', meta: 'Piso de 1981 · cocina de 9,8 m² · se mantiene la distribución', num: '2027-022', fecha: '23 de abril de 2027',
    capitulos: [
      ['Derribo y retirada', [['Picado de alicatado y solería, desmontaje de muebles', 'm²', 38.5, 12.5], ['Contenedor y retirada de escombros', 'ud', 1, 260]]],
      ['Fontanería', [['Tomas para fregadero, lavavajillas y lavadora', 'ud', 1, 540]]],
      ['Electricidad', [['Línea independiente para placa y horno', 'ud', 1, 380], ['Luz bajo mueble y enchufes sobre encimera', 'ud', 1, 460]]],
      ['Revestimientos', [['Suelo porcelánico de 60 × 60', 'm²', 9.8, 48], ['Frente de encimera en azulejo de 7,5 × 30', 'm²', 6.2, 54]]],
      ['Muebles y encimera', [['Muebles a medida lacados en blanco roto', 'ml', 5.4, 690], ['Encimera de cuarzo de 2 cm', 'ml', 5.4, 210], ['Columna para frigorífico integrable', 'ud', 1, 520, 'columna', true]]],
      ['Electrodomésticos', [['Placa de inducción, horno y campana colocados', 'ud', 1, 1290], ['Lavavajillas integrable', 'ud', 1, 560, 'lavavajillas', false]]],
      ['Pintura y limpieza', [['Techo y paredes, limpieza final', 'ud', 1, 240]]],
    ],
  },
};
const euros = (n) => `${n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' })} €`;
const medida = (n, u) => `${n.toLocaleString('es-ES', { maximumFractionDigits: 2, useGrouping: 'always' })} ${u}`;
const marcadas = {};
const contenedorPartidas = $('#partidas');
let obraActual = 'bano';
const mostrado = { base: 0 };

function calcular() {
  let base = 0;
  for (const [, partidas] of OBRAS[obraActual].capitulos) for (const p of partidas) {
    const [, , cant, precio, id] = p;
    if (!id || marcadas[id]) base += cant * precio;
  }
  return Math.round(base * 100) / 100;
}
function pintarTotales(base) {
  $('#totBase').textContent = euros(base);
  $('#totIva').textContent = euros(base * 0.1);
  $('#totTotal').textContent = euros(base * 1.1);
}
function actualizarTotales(animar) {
  const base = calcular();
  if (animar && !reducido && window.gsap) {
    gsap.to(mostrado, { base, duration: 0.7, ease: 'expo.out', onUpdate: () => pintarTotales(mostrado.base) });
  } else { mostrado.base = base; pintarTotales(base); }
}
function subtotal(partidas) { return partidas.reduce((s, [, , c, pr, id]) => s + (!id || marcadas[id] ? c * pr : 0), 0); }

function pintarObra(clave, animar = false) {
  obraActual = clave;
  const o = OBRAS[clave];
  $('#hojaTitulo').textContent = o.titulo; $('#hojaMeta').textContent = o.meta; $('#hojaFecha').textContent = o.fecha;
  $('.hoja-num').textContent = `Presupuesto de ejemplo · nº ${o.num}`;
  contenedorPartidas.innerHTML = o.capitulos.map(([nombre, partidas], i) => `
    <div class="capitulo"><span class="capitulo-nombre">${String(i + 1).padStart(2, '0')} · ${nombre}</span><span class="capitulo-sub" data-sub="${i}">${euros(subtotal(partidas))}</span></div>
    ${partidas.map(([concepto, u, cant, precio, id]) => {
      const imp = euros(cant * precio);
      if (!id) return `<div class="fila partida"><span class="concepto">${concepto}</span><span class="medida">${medida(cant, u)}</span><span class="precio">${euros(precio)}</span><span class="importe">${imp}</span></div>`;
      const on = !!marcadas[id];
      return `<label class="fila partida partida-opcional${on ? '' : ' fuera'}" data-id="${id}"><span class="concepto"><input type="checkbox" ${on ? 'checked' : ''} aria-label="Incluir ${concepto.toLowerCase()}"><span class="concepto-texto">${concepto}</span> <span class="etiqueta-opcional">opcional</span></span><span class="medida">${medida(cant, u)}</span><span class="precio">${euros(precio)}</span><span class="importe">${imp}</span></label>`;
    }).join('')}`).join('');
  $$('.partida-opcional input', contenedorPartidas).forEach((inp) => inp.addEventListener('change', () => {
    const fila = inp.closest('.partida-opcional'); marcadas[fila.dataset.id] = inp.checked;
    fila.classList.toggle('fuera', !inp.checked);
    o.capitulos.forEach(([, partidas], i) => { $(`[data-sub="${i}"]`, contenedorPartidas).textContent = euros(subtotal(partidas)); });
    actualizarTotales(true);
  }));
  actualizarTotales(animar);
}
for (const o of Object.values(OBRAS)) for (const [, ps] of o.capitulos) for (const p of ps) if (p[4]) marcadas[p[4]] = p[5];
if (q.get('partida')) for (const id of q.get('partida').split(',')) marcadas[id] = true;

const pestanas = $$('.pestanas [role="tab"]');
function elegir(tab, foco = false) {
  pestanas.forEach((t) => { const sel = t === tab; t.setAttribute('aria-selected', String(sel)); t.tabIndex = sel ? 0 : -1; });
  $('#hojaCuerpo').setAttribute('aria-labelledby', tab.id);
  if (foco) tab.focus();
  pintarObra(tab.dataset.obra, true);
}
pestanas.forEach((t, i) => {
  t.addEventListener('click', () => elegir(t));
  t.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); elegir(pestanas[(i + (e.key === 'ArrowRight' ? 1 : pestanas.length - 1)) % pestanas.length], true); }
  });
});
const inicial = q.get('obra') === 'cocina' ? pestanas[1] : pestanas[0];
pestanas.forEach((t) => { const sel = t === inicial; t.setAttribute('aria-selected', String(sel)); t.tabIndex = sel ? 0 : -1; });
pintarObra(inicial.dataset.obra);

// Formulario
const form = $('#formulario'), ok = $('#formOk');
const tel = form.elements.telefono, errTel = $('#errorTel');
function validarTel() {
  const valido = /^[6789]\d{8}$/.test(tel.value.replace(/\s/g, ''));
  tel.closest('.campo').classList.toggle('con-error', !valido);
  tel.setAttribute('aria-invalid', String(!valido)); errTel.hidden = valido;
  return valido;
}
tel.addEventListener('blur', () => { if (tel.value) validarTel(); });
form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!validarTel()) { tel.focus(); return; }
  const boton = form.querySelector('button[type="submit"]');
  boton.disabled = true; boton.firstChild.textContent = 'Enviado ';
  ok.hidden = false;
});
if (q.get('formulario') === 'error') { tel.value = '95412'; validarTel(); }
if (q.get('formulario') === 'enviado') { form.elements.nombre.value = 'Carmen'; tel.value = '600 123 456'; form.requestSubmit(); }
