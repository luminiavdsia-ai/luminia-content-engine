import { crearDeposito } from './deposito.js';
const { gsap, ScrollTrigger, Lenis } = window;
gsap.registerPlugin(ScrollTrigger);
const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const grabando = navigator.webdriver, quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const tramo = (a, b, x) => Math.min(1, Math.max(0, (x - a) / (b - a))), suave = (x) => x * x * (3 - 2 * x), mezcla = (a, b, t) => a + (b - a) * t;
const estrecho = () => innerWidth <= 760, SCRUB = grabando ? true : 0.3;
if (quieto) document.documentElement.classList.add('quieto');

let lenis;
if (!grabando && !quieto) {
  lenis = new Lenis({ lerp: 0.08, wheelMultiplier: 1.4 });
  lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
}

/* ---------- envases ---------- */
const VINO = { rosado: { n: 'rosado', t: 'Rosado', p: 3.2, c: '#E4596C' }, macabeo: { n: 'macabeo', t: 'Macabeo', p: 2.8, c: '#E2C55C' }, vermut: { n: 'vermut', t: 'Vermut', p: 4.6, c: '#8C2E12' }, garnacha: { n: 'garnacha', t: 'Garnacha', p: 3.4, c: '#560A20' } };
const FORMA = {
  botella: { w: 120, d: 'M47 22h26v88c0 30 35 38 35 78v188q0 20-20 20H32q-20 0-20-20V188c0-40 35-48 35-78z', tapon: '<path d="M50 2h20v24H50z" fill="#8F6B45"/>', alto: 262, corcho: 'M50 2h20v24H50z', cuello: 26, boca: 20, luz: 172, tinte: 'rgb(96 118 78/.3)' },
  litro: { w: 150, d: 'M59 34h32v66c0 34 47 44 47 96v180q0 20-20 20H32q-20 0-20-20V196c0-52 47-62 47-96z', tapon: '<path d="M59 10h32v24H59z" fill="#F1EDE4"/><path d="M55 58L51 46V24q0-5 5-5h38q5 0 5 5v22l-4 12" fill="none" stroke="#4A4542" stroke-width="3" stroke-linejoin="round"/><path d="M56 58h38" stroke="#4A4542" stroke-width="3"/>', alto: 270, corcho: 'M59 10h32v24H59z', cuello: 32, boca: 32, luz: 184, tinte: 'rgb(214 226 216/.3)' },
  frasca: { w: 214, d: 'M78 22h58v62c0 42 66 58 66 132v156q0 24-24 24H36q-24 0-24-24V216c0-74 66-90 66-132z', tapon: '<path d="M84 2h46v24H84z" fill="#8F6B45"/>', alto: 262, corcho: 'M84 2h46v24H84z', cuello: 58, boca: 20, luz: 204, tinte: 'rgb(214 226 216/.3)' },
  garrafa: { w: 320, d: 'M130 26h60v48c0 28 118 46 118 156v120q0 46-46 46H58q-46 0-46-46V230C12 120 130 102 130 74z', tapon: '<path d="M136 2h48v28h-48z" fill="#8F6B45"/>', alto: 268, corcho: 'M136 2h48v28h-48z', cuello: 60, boca: 24, luz: 210, tinte: 'rgb(150 172 140/.3)' },
};
let nid = 0;
// vidrio: el borde se oscurece por capas siguiendo el contorno, como en un envase real a contraluz
const CANTO = [...Array.from({ length: 16 }, (_, i) => [48 - i * 2.8, 0.014 + i * 0.0035]), [3, 0.42]];
function envase(el, forma, color) {
  const f = FORMA[forma], id = 'env' + nid++, W = f.w, cx = W / 2, r = (n) => `url(#${id}${n})`;
  const canto = (c, k) => CANTO.map(([w, o]) => `<path d="${f.d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-opacity="${(o * k).toFixed(3)}"/>`).join('');
  const brillo = (n, a, b) => `<linearGradient id="${id}${n}"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".3" stop-color="#fff" stop-opacity="${a}"/><stop offset=".62" stop-color="#fff" stop-opacity="${b}"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
  el.innerHTML = `<svg viewBox="0 0 ${W} 400" aria-hidden="true"><defs>
    <clipPath id="${id}c"><path d="${f.d}"/></clipPath>
    <mask id="${id}m" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="400"><path d="${f.d}" fill="#fff" stroke="#000" stroke-width="9"/><path d="M0 385Q${cx} 377 ${W} 385V400H0z" fill="#000"/></mask>
    <linearGradient id="${id}v"><stop offset="0" stop-color="#F4F3EA" stop-opacity=".1"/><stop offset=".3" stop-color="#F4F3EA" stop-opacity=".42"/><stop offset=".7" stop-color="#F4F3EA" stop-opacity=".26"/><stop offset="1" stop-color="#F4F3EA" stop-opacity=".06"/></linearGradient>
    <linearGradient id="${id}h"><stop offset="0" stop-color="#12040A" stop-opacity=".42"/><stop offset=".2" stop-color="#12040A" stop-opacity=".1"/><stop offset=".56" stop-color="#fff" stop-opacity=".13"/><stop offset=".82" stop-color="#12040A" stop-opacity=".08"/><stop offset="1" stop-color="#12040A" stop-opacity=".46"/></linearGradient>
    <linearGradient id="${id}t"><stop offset="0" stop-color="#1A0D06" stop-opacity=".5"/><stop offset=".35" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#1A0D06" stop-opacity=".55"/></linearGradient>
    <linearGradient id="${id}y" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".12" stop-color="#fff"/><stop offset=".7" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <mask id="${id}f" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="400"><rect y="${f.luz}" width="${W}" height="${372 - f.luz}" fill="${r('y')}"/></mask>
    <mask id="${id}n" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="400"><rect y="30" width="${W}" height="${f.luz - 62}" fill="${r('y')}"/></mask>
    ${brillo('a', 0.62, 0.34)}${brillo('b', 0.1, 0.26)}
    <radialGradient id="${id}s"><stop offset="0" stop-color="#190A0D" stop-opacity=".5"/><stop offset=".6" stop-color="#190A0D" stop-opacity=".2"/><stop offset="1" stop-color="#190A0D" stop-opacity="0"/></radialGradient></defs>
    <ellipse cx="${cx + 6}" cy="395" rx="${W * 0.56}" ry="9" fill="${r('s')}"/>
    ${f.tapon}<path d="${f.corcho}" fill="${r('t')}"/>
    <path d="${f.d}" fill="${f.tinte}"/><path d="${f.d}" fill="${r('v')}"/>
    <g clip-path="${r('c')}">
      <g mask="${r('m')}"><g class="vino" fill="${color}"><rect class="cuerpo" width="${W}" height="420"/><rect class="cuerpo" width="${W}" height="420" fill="${r('h')}"/><ellipse class="cara" cx="${cx}"/><ellipse class="cara" cx="${cx}" fill="#fff" fill-opacity=".2"/><path class="menisco" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.6"/></g></g>
      ${canto('#26302A', 1)}
      <path d="M8 386Q${cx} 376 ${W - 8} 386" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2"/><path d="M14 392Q${cx} 385 ${W - 14} 392" fill="none" stroke="#26302A" stroke-opacity=".35" stroke-width="3"/>
      <g mask="${r('f')}"><rect x="${W * 0.13}" width="${Math.max(16, W * 0.1)}" height="400" fill="${r('a')}"/><rect x="${W * 0.8}" width="${W * 0.1}" height="400" fill="${r('b')}"/></g>
      <rect x="${cx - f.cuello * 0.32}" y="34" width="${f.cuello * 0.24}" height="${f.luz - 70}" fill="${r('a')}" mask="${r('n')}"/>
    </g>
    <rect x="${cx - f.cuello / 2 - 3}" y="${f.boca}" width="${f.cuello + 6}" height="11" rx="4" fill="#DDE0D6" fill-opacity=".75" stroke="#26302A" stroke-opacity=".55" stroke-width="1.5"/></svg>`;
  // media anchura interior a cada altura, para que el menisco se ciña al cuello y a los hombros
  const linea = $('mask path', el), largo = linea.getTotalLength(), ancho = new Float32Array(401);
  for (let k = 0; k <= 900; k++) { const p = linea.getPointAtLength(largo * k / 900), y = Math.round(p.y); if (p.x > cx) ancho[y] = Math.max(ancho[y], p.x - cx); }
  for (let y = 1; y <= 400; y++) if (!ancho[y]) ancho[y] = ancho[y - 1];
  const cuerpos = $$('.cuerpo', el), caras = $$('.cara', el), men = $('.menisco', el); let y = 0;
  const sube = { get y() { return y; }, set y(v) {
    y = v; const top = 396 - f.alto + v, rx = Math.max(0, ancho[Math.round(Math.min(400, Math.max(0, top)))] - 4), ry = rx * 0.085;
    cuerpos.forEach((c) => c.setAttribute('y', top.toFixed(2)));
    caras.forEach((c) => { c.setAttribute('cy', top.toFixed(2)); c.setAttribute('rx', rx.toFixed(2)); c.setAttribute('ry', ry.toFixed(2)); });
    men.setAttribute('d', `M${(cx - rx).toFixed(2)} ${(top - 2).toFixed(2)}A${rx.toFixed(2)} ${(ry + 2).toFixed(2)} 0 0 0 ${(cx + rx).toFixed(2)} ${(top - 2).toFixed(2)}`);
  } };
  sube.y = 0;
  return { sube, alto: f.alto };
}

/* ---------- escena: el depósito se vacía, se rellena y los paneles se vacían uno sobre otro ---------- */
const N0 = 0.44, paneles = $$('.panel');
// posiciones en alturas de pantalla
const T = { baja: [0.08, 2.9], lleno: [3.45, 4.7], hold: 0.55, cae: 0.85, total: 9.45 };
const caidas = [0, 1, 2].map((i) => { const a = T.lleno[1] + T.hold + i * (T.cae + T.hold); return [a, a + T.cae]; });
const est = { p: 0 }, e = { vino: 'garnacha', nivel: N0, nivel0: N0, t: 0, agita: 0.3, densidad: 2.4, cubre: 0, moja: 0, ox: 0, oy: 0.1 };
const contador = $('#contador'), portada = $('#portada'), litros = $('#litros'), litrosTxt = $('#litros-txt'), vacio = $('#vacio');
const miles = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, '.');
let dep = null, sucio = true, enEscena = true, alto = innerHeight, tonoEscena = 'claro', px = 0, py = 0;
try { dep = crearDeposito($('#deposito')); } catch (err) { console.warn(err); }

// línea de líquido: un recorte SVG por elemento, en fracciones de su caja
const SVG = 'http://www.w3.org/2000/svg', recortes = document.createElementNS(SVG, 'svg'), olas = new Map();
recortes.setAttribute('aria-hidden', 'true'); recortes.setAttribute('class', 'recortes'); document.body.append(recortes);
function borde(el, prog, fuerza) {
  let ola = olas.get(el);
  if (!ola) {
    const c = document.createElementNS(SVG, 'clipPath'); ola = document.createElementNS(SVG, 'path'); c.id = 'ola' + olas.size;
    c.setAttribute('clipPathUnits', 'objectBoundingBox'); c.append(ola); recortes.append(c); olas.set(el, ola);
  }
  let d = '';
  for (let i = 0; i <= 32; i++) { const x = i / 32; d += `${i ? 'L' : 'M'}${x.toFixed(4)} ${(prog + fuerza * 0.009 * (Math.sin(x * 7 + prog * 9) * 0.7 + Math.sin(x * 15 - prog * 13) * 0.3)).toFixed(5)}`; }
  ola.setAttribute('d', d + 'L1 1.01L0 1.01Z'); el.style.clipPath = `url(#${ola.parentNode.id})`;
}
function pintar() {
  const v = est.p * T.total;
  const baja = tramo(...T.baja, v), sube = tramo(...T.lleno, v), relleno = v > T.lleno[0];
  if (!relleno) {
    const k = mezcla(baja, suave(baja), 0.45);
    e.vino = 'garnacha'; e.nivel = mezcla(N0, -1.03, k); e.densidad = mezcla(2.4, 0.95, tramo(0.02, 0.3, baja)); e.cubre = mezcla(0.42, 0, tramo(0, 0.25, baja)); e.moja = tramo(0, 0.05, baja);
    litros.textContent = miles(Math.max(0, Math.round(3240 * tramo(-1, N0, e.nivel)))); litrosTxt.textContent = estrecho() || baja > 0.985 ? 'litros' : 'litros quedan de garnacha';
  } else {
    const k = mezcla(sube, suave(sube), 0.5);
    e.vino = 'rosado'; e.moja = 1; e.nivel = mezcla(-1.03, 1.06, k); e.densidad = mezcla(1.2, 3, sube); e.cubre = suave(tramo(0.45, 0.93, sube));
    litros.textContent = miles(Math.round(1140 * tramo(-1, 1, e.nivel))); litrosTxt.textContent = estrecho() ? 'litros' : 'litros de rosado y subiendo';
  }
  const yNivel = (1 - e.nivel) / 2 * alto;
  gsap.set(portada, { y: (N0 - e.nivel) / 2 * alto, autoAlpha: relleno || baja > 0.97 ? 0 : 1 });
  const lim = alto - (estrecho() ? 104 : 104);
  const yc = Math.min(yNivel, lim + 24) - contador.offsetHeight;
  gsap.set(contador, { y: Math.max(estrecho() ? 62 : 76, yc), autoAlpha: relleno ? 1 - tramo(0.76, 0.84, sube) : 1 - tramo(3.2, 3.4, v) });
  gsap.set(vacio, { autoAlpha: tramo(2.72, 2.9, v) * (1 - tramo(3.45, 3.62, v)) });
  // el primer panel aparece dentro del rosado que sube; los demás caen como un depósito que se vacía
  if (!quieto) paneles.forEach((p, i) => {
    const antes = i ? caidas[i - 1] : null, cae = caidas[i] ? tramo(...caidas[i], v) : 0;
    const ver = (i ? v > antes[0] : relleno) && cae < 1; p.style.visibility = ver ? 'visible' : 'hidden'; p.style.zIndex = 9 - i;
    if (!ver) return;
    p.classList.toggle('calado', i === 0 && sube < 1);
    if (cae > 0) borde(p, cae * 1.04 - 0.02, Math.sin(cae * Math.PI)); else p.style.clipPath = i === 0 && sube < 1 ? `inset(${Math.max(0, yNivel)}px 0 0 0)` : 'none';
  });
  const arriba = caidas.reduce((n, c, i) => (v > c[0] + 0.07 ? i + 1 : n), 0);
  tonoEscena = sube < 0.93 ? 'claro' : arriba >= 2 ? 'claro' : 'tinta';
  if (grabando) e.t = v * 3.2;
  sucio = true; tono();
}
const cabecera = $('#cabecera'), barra = $('#barra-movil');
function tono() {
  let t = 'tinta';
  if ($('#escena').getBoundingClientRect().bottom > 36) t = quieto ? 'claro' : tonoEscena;
  else for (const s of $$('main > section[data-tono],footer')) { const r = s.getBoundingClientRect(); if (r.top <= 36 && r.bottom > 36) t = s.dataset.tono; }
  if (t === 'claro' && $('#origen').getBoundingClientRect().top <= 36 && $('#origen').getBoundingClientRect().bottom > 36 && !abierto) t = 'tinta';
  cabecera.dataset.tono = t; cabecera.classList.toggle('solida', !quieto && $('#escena').getBoundingClientRect().bottom < alto - 2);
  const res = $('#reserva').getBoundingClientRect();
  barra.classList.toggle('dentro', $('#escena').getBoundingClientRect().bottom < alto * 0.4 && !(res.top < alto * 0.85 && res.bottom > 80) && $('footer').getBoundingClientRect().top > alto * 0.7);
}
let abierto = false, yAnt = 0;
addEventListener('scroll', () => {
  tono(); const y = scrollY, dentro = $('#escena').getBoundingClientRect().bottom > 0;
  if (Math.abs(y - yAnt) > 4) { cabecera.classList.toggle('fuera', !dentro && y > yAnt); yAnt = y; }
}, { passive: true });

function medir() { alto = $('#escena .fijo').clientHeight; if (quieto) alto = $('#inicio').clientHeight; dep?.medir(); sucio = true; }
if (!quieto) {
  gsap.to(est, { p: 1, ease: 'none', onUpdate: pintar, scrollTrigger: { trigger: '#escena', start: 'top top', end: 'bottom bottom', scrub: SCRUB, onToggle: (s) => { enEscena = s.isActive || scrollY < 10; } } });
  addEventListener('pointermove', (ev) => { if (ev.pointerType === 'mouse') { px = ev.clientX / innerWidth - 0.5; py = ev.clientY / innerHeight - 0.5; } });
}
let vAnt = 0;
if (dep) {
  medir(); pintar();
  Promise.all([dep.preparar(), document.fonts.ready]).then(() => { pintar(); dep.dibujar(e); });
  addEventListener('resize', () => { medir(); dep.preparar().then(() => { pintar(); dep.dibujar(e); }); });
  gsap.ticker.add((t, dt) => {
    const tapado = est.p * T.total > T.lleno[1] + 0.02;
    if (quieto || tapado || !enEscena) return;
    if (!grabando) {
      const vel = Math.min(1, Math.abs(e.nivel - vAnt) * 60); vAnt = e.nivel;
      e.agita += (vel - e.agita) * (vel > e.agita ? 0.12 : 0.025); e.t += Math.min(dt, 50) / 1000 * (0.9 + e.agita);
      e.ox += (px * 0.34 - e.ox) * 0.05; e.oy += (0.1 - py * 0.22 - e.oy) * 0.05; sucio = true;
    }
    if (sucio) { sucio = false; dep.dibujar(e); }
  });
} else { $('#inicio').style.background = 'var(--garnacha)'; pintar(); }

/* ---------- navegación ---------- */
const irA = (y) => { if (lenis) lenis.scrollTo(y, { duration: 1.5 }); else scrollTo({ top: y, behavior: 'instant' }); };
function destino(id) {
  if (id === '#inicio') return 0;
  if (id === '#depositos' && !quieto) return $('#escena').offsetTop + ($('#escena').offsetHeight - alto) * ((T.lleno[1] + 0.15) / T.total);
  return $(id).getBoundingClientRect().top + scrollY;
}
$$('a[href^="#"]').forEach((a) => a.addEventListener('click', (ev) => { ev.preventDefault(); if (a.dataset.elige) elegir('vino', a.dataset.elige); irA(destino(a.getAttribute('href'))); }));

/* ---------- envases en horizontal ---------- */
const env = $$('#envases .envase').map((el) => ({ el, ...envase(el, el.dataset.envase, VINO[el.dataset.color].c) }));
if (!quieto) {
  const pista = $('#pista'), rec = () => pista.offsetWidth - innerWidth;
  const fijar = () => { $('#envases').style.height = `${rec() * 0.9 + innerHeight}px`; };
  fijar(); ScrollTrigger.addEventListener('refreshInit', fijar);
  const mover = gsap.to(pista, { x: () => -rec(), ease: 'none', scrollTrigger: { trigger: '#envases', start: 'top top', end: 'bottom bottom', scrub: SCRUB, invalidateOnRefresh: true } });
  env.forEach(({ el, sube, alto: h }) => gsap.fromTo(sube, { y: h + 4 }, { y: 0, ease: 'none', scrollTrigger: { trigger: el, containerAnimation: mover, start: 'left 92%', end: 'center 45%', scrub: true } }));
  gsap.from('#pista h2', { x: () => (estrecho() ? 0 : innerWidth * 0.5), ease: 'none', scrollTrigger: { trigger: '#envases', start: 'top bottom', end: 'top top', scrub: SCRUB } });
}

/* ---------- precios ---------- */
const CANT = [['0.75', '75 cl', 'botella'], ['1', '1 litro', 'litro'], ['2', '2 litros', 'frasca'], ['5', '5 litros', 'garrafa']];
const eur = (n) => n.toFixed(2).replace('.', ',') + ' €';
const NOM = { rosado: 'Rosado', macabeo: 'Macabeo', vermut: 'Vermut rojo', garnacha: 'Garnacha' };
$('#tabla').innerHTML = Object.entries(VINO).map(([k, v]) => `<tr data-v="${k}" style="--v:${v.c}"><th scope="row"><i></i>${NOM[k]}</th>${CANT.map(([l, t]) => `<td><button type="button" data-v="${k}" data-l="${l}" data-t="${t}" aria-label="Reservar ${t} de ${v.n}, ${eur(v.p * l)}">${eur(v.p * l)}</button></td>`).join('')}</tr>`).join('');
$('#tabla').addEventListener('click', (ev) => { const b = ev.target.closest('button'); if (!b) return; elegir('vino', b.dataset.v); elegir('litros', b.dataset.l); irA(destino('#reserva')); });
if (!quieto) gsap.from('#tabla th i', { scaleY: 0, transformOrigin: 'bottom', stagger: 0.12, ease: 'none', scrollTrigger: { trigger: '#tabla', start: 'top 85%', end: 'top 35%', scrub: SCRUB } });

/* ---------- origen y siguientes ---------- */
if (!quieto) {
  gsap.timeline({ scrollTrigger: { trigger: '#origen', start: 'top 60%', end: 'bottom bottom', scrub: SCRUB }, onUpdate() { abierto = this.progress() > 0.62; } })
    .fromTo('#marco', { clipPath: estrecho() ? 'inset(16% 12% 30% 12%)' : 'inset(14% 30% 14% 30%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.inOut', duration: 1 }).to('#marco img', { scale: 1, ease: 'power1.out', duration: 1 }, 0)
    .to('#bloque', { y: 0, yPercent: 0, startAt: { y: 0, yPercent: 101 }, ease: 'power2.out', duration: 0.35 }, 0.95).to({}, { duration: 0.2 });
  gsap.fromTo('#siguientes img', { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: '#siguientes', start: 'top bottom', end: 'bottom top', scrub: SCRUB } });
} else abierto = true;

/* ---------- reserva ---------- */
const sel = { vino: 'garnacha', litros: '1', dia: '' };
const DIAS = [['Mar', 'el martes'], ['Mié', 'el miércoles'], ['Jue', 'el jueves'], ['Vie', 'el viernes'], ['Sáb', 'el sábado'], ['Dom', 'el domingo']];
const radio = (g, v, h, extra = '') => `<label${extra}><input type="radio" name="${g}" value="${v}"${sel[g] === v ? ' checked' : ''}><span>${h}</span></label>`;
$('.vinos').innerHTML = Object.entries(VINO).map(([k, v]) => radio('vino', k, `<i></i>${v.t}`, ` style="--v:${v.c}"`)).join('');
$('.cant').innerHTML = CANT.map(([l, t]) => radio('litros', l, t.replace('litros', 'L').replace('litro', 'L'))).join('');
$('.dias').innerHTML = DIAS.map(([d, l]) => radio('dia', l, d)).join('');
let forma = '', actual, precio = { v: 3.4 };
function actualizar(anima = true) {
  const v = VINO[sel.vino], c = CANT.find((x) => x[0] === sel.litros), total = v.p * +c[0];
  if (forma !== c[2]) { forma = c[2]; actual = envase($('#vaso'), forma, v.c); if (anima && !quieto) gsap.fromTo(actual.sube, { y: actual.alto + 4 }, { y: 0, duration: 1.1, ease: 'power2.out' }); }
  else $('.vino', $('#vaso')).setAttribute('fill', v.c);
  gsap.to(precio, { v: total, duration: anima && !quieto ? 0.6 : 0, ease: 'power2.out', overwrite: true, onUpdate: () => { $('#total').textContent = eur(precio.v); }, onComplete: () => { $('#total').textContent = eur(total); } });
  $('#resumen').textContent = `${c[1]} de ${v.n}`; $('#enviar').textContent = `Reservar ${c[1]} por ${eur(total)}`;
}
function elegir(g, v) { sel[g] = v; const r = $(`input[name=${g}][value="${v}"]`); if (r) r.checked = true; actualizar(); }
$('#formulario').addEventListener('change', (ev) => { if (ev.target.type === 'radio') { sel[ev.target.name] = ev.target.value; if (ev.target.name === 'dia') $('#e-dia').hidden = true; else actualizar(); } });
actualizar(false);
if (!quieto) gsap.fromTo(actual.sube, { y: actual.alto + 4 }, { y: 0, ease: 'none', scrollTrigger: { trigger: '#vaso', start: 'top 95%', end: 'bottom 88%', scrub: SCRUB } });
const marcar = (id, mal) => { $(`#e-${id}`).hidden = !mal; $('#' + id)?.setAttribute('aria-invalid', String(mal)); return mal; };
$('#formulario').addEventListener('submit', (ev) => {
  ev.preventDefault();
  const tel = $('#telefono').value.replace(/\D/g, ''), malDia = !sel.dia; $('#e-dia').hidden = !malDia;
  const malN = marcar('nombre', !$('#nombre').value.trim()), malT = marcar('telefono', tel.length < 9);
  const pri = malDia ? $('#f-dia input') : malN ? $('#nombre') : malT ? $('#telefono') : null;
  if (pri) { pri.focus({ preventScroll: true }); const r = pri.getBoundingClientRect(); if (r.top < 90 || r.bottom > innerHeight - 40) irA(r.top + scrollY - 160); return; }
  const c = CANT.find((x) => x[0] === sel.litros);
  $('#hecho-txt').textContent = `${c[1]} de ${VINO[sel.vino].n} a nombre de ${$('#nombre').value.trim()}. Te esperamos ${sel.dia} con el envase limpio. Son ${eur(VINO[sel.vino].p * +c[0])} y pagas al recoger.`;
  $('#formulario').inert = true; $('#hecho').hidden = false; $('#hecho').focus({ preventScroll: true });
  if (!quieto) gsap.fromTo('#hecho', { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 0.9, ease: 'power3.inOut' });
  if (estrecho()) irA(destino('#reserva'));
});
['nombre', 'telefono'].forEach((id) => $('#' + id).addEventListener('input', () => marcar(id, false)));
$('#otra').addEventListener('click', () => { $('#hecho').hidden = true; $('#formulario').inert = false; $('#nombre').focus(); });

/* ---------- pie: el vino sube sobre el rótulo ---------- */
if (!quieto) {
  const n = { p: 0 }, nivel = $('#nivel'), pon = () => { borde(nivel, 1.02 - n.p * 0.6, 0.9 * (1 - n.p * 0.5)); }; pon();
  gsap.to(n, { p: 1, ease: 'none', onUpdate: pon, scrollTrigger: { trigger: '#muro', start: 'top 80%', end: () => 'max', scrub: SCRUB } });
}
addEventListener('load', () => ScrollTrigger.refresh()); document.fonts.ready.then(() => ScrollTrigger.refresh());
