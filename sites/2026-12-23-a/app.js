import { crearLona } from './lona.js';
const { gsap, ScrollTrigger, Lenis } = window;
gsap.registerPlugin(ScrollTrigger);
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const grabando = navigator.webdriver, quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const tramo = (a, b, x) => Math.min(1, Math.max(0, (x - a) / (b - a)));
const suave = (x) => x * x * (3 - 2 * x), mezcla = (a, b, t) => a + (b - a) * t;
const movil = () => innerWidth <= 820;

let lenis;
if (!grabando && !quieto) {
  lenis = new Lenis({ lerp: 0.08, wheelMultiplier: 1.4 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
}
const irA = (y) => (lenis ? lenis.scrollTo(y, { duration: 1.4 }) : scrollTo({ top: y, behavior: quieto || grabando ? 'auto' : 'smooth' }));
$$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
  const d = $(a.getAttribute('href')); if (!d) return;
  e.preventDefault(); irA(d.getBoundingClientRect().top + scrollY); d.setAttribute('tabindex', '-1'); d.focus({ preventScroll: true });
}));

/* Cantos rodados: superelipse irregular. n alto = rectángulo, n bajo = piedra. */
function canto({ cx, cy, a, b, n = 3.2, ola = 0.035, s = 0, bulto = 0, ang = 0 }) {
  let d = '';
  for (let i = 0; i < 180; i++) {
    const t = (i / 180) * Math.PI * 2, c = Math.cos(t), z = Math.sin(t);
    const x = a * Math.sign(c) * Math.abs(c) ** (2 / n), y = b * Math.sign(z) * Math.abs(z) ** (2 / n);
    let r = 1 + ola * (Math.sin(t * 2 + s * 1.7) + 0.7 * Math.sin(t * 3 + s * 2.9));
    if (bulto) { const q = Math.atan2(y, x); r *= 1 + bulto * Math.exp(-((Math.atan2(Math.sin(q - ang), Math.cos(q - ang)) / 0.6) ** 2)); }
    d += `${i ? 'L' : 'M'}${(cx + x * r).toFixed(1)} ${(cy + y * r).toFixed(1)}`;
  }
  return `path("${d}Z")`;
}
// los cantos sueltos se abomban hacia el cursor
$$('.canto').forEach((el) => {
  const e = { b: 0, ang: 0 }, s = +el.dataset.semilla;
  const pinta = () => { const w = el.offsetWidth, h = el.offsetHeight; el.style.clipPath = canto({ cx: w / 2, cy: h / 2, a: w * 0.465, b: h * 0.465, n: 2.9, ola: 0.024, s, bulto: e.b, ang: e.ang }); };
  pinta(); addEventListener('resize', pinta);
  if (quieto) return;
  el.addEventListener('pointermove', (ev) => { const r = el.getBoundingClientRect(); e.ang = Math.atan2(ev.clientY - r.top - r.height / 2, ev.clientX - r.left - r.width / 2); gsap.to(e, { b: 0.07, duration: 0.5, ease: 'power3.out', onUpdate: pinta, overwrite: true }); });
  el.addEventListener('pointerleave', () => gsap.to(e, { b: 0, duration: 1, ease: 'elastic.out(1,.45)', onUpdate: pinta, overwrite: true }));
});

/* Lona */
const lona = crearLona({ quieta: quieto, ligera: grabando });
const cajas = { inicio: $('#lona'), cierre: $('#lona2') };
let zona = null, pInicio = 0, pCierre = 0;
const mano = { x: innerWidth * 0.6, y: innerHeight * 0.6, p: 0 };
if (matchMedia('(hover: hover)').matches && !quieto) {
  const mx = gsap.quickTo(mano, 'x', { duration: 0.5, ease: 'power3' }), my = gsap.quickTo(mano, 'y', { duration: 0.5, ease: 'power3' });
  addEventListener('pointermove', (e) => { mx(e.clientX); my(e.clientY); gsap.to(mano, { p: 1, duration: 0.6, overwrite: 'auto' }); });
  document.addEventListener('pointerleave', () => gsap.to(mano, { p: 0, duration: 0.8 }));
}
// Estampa el texto del DOM en la tela, en la misma posición y tamaño
const estampa = (sel, raiz) => (x) => {
  const r0 = raiz.getBoundingClientRect(); x.fillStyle = '#000'; x.textBaseline = 'alphabetic';
  $$(sel).forEach((el) => {
    const cs = getComputedStyle(el), r = el.getBoundingClientRect(), t = parseFloat(cs.fontSize);
    x.font = `700 ${t}px Corben`; x.letterSpacing = cs.letterSpacing;
    const m = x.measureText('H'); const alto = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent;
    x.fillText(el.textContent, r.left - r0.left, r.top - r0.top + (r.height - alto) / 2 + m.fontBoundingBoxAscent);
  });
};
const caja = (el, raiz, m = 20) => { const a = el.getBoundingClientRect(), b = raiz.getBoundingClientRect(); return { x: a.left - b.left - m, y: a.top - b.top - m, w: a.width + m * 2, h: a.height + m * 2 }; };
function ponerLona(z) {
  zona = z; const c = cajas[z]; c.append(lona.lienzo); c.classList.add('con-gl');
  lona.medir(c.clientWidth, c.clientHeight);
  gsap.set(['#intro', '#pie'], { y: 0 });
  if (z === 'inicio') lona.estampar(z, estampa('#lema span', c), caja($('#intro'), c)); else lona.estampar(z, estampa('#nombre2', c), caja($('#pie'), c));
}

/* Escena: la lona sube, la foto se vuelve canto y una gota cambia el plan */
const marco = $('#marco'), fotos = $('#fotos'), fotoSol = $('#fotoSol'), planes = $('#cajaPlanes'), intro = $('#intro');
const bulto = { b: 0, ang: 0 };
function escena(p) {
  pInicio = p; const W = marco.clientWidth, H = marco.clientHeight;
  const subida = suave(tramo(0.12, 0.42, p));
  marco.style.visibility = p < 0.04 ? 'hidden' : ''; // la lona tapa la foto entera: no se pinta hasta poco antes de recogerse
  gsap.set('#sombra', { opacity: 1 - tramo(0.12, 0.42, p) });
  const fi = tramo(0.12, 0.18, p); gsap.set(intro, { autoAlpha: 1 - fi, y: -fi * 60 });
  const k = suave(tramo(0.46, 0.62, p));
  const m = movil();
  const cx = mezcla(W / 2, m ? W / 2 : W * 0.735, k), cy = mezcla(H / 2, m ? H * 0.205 : H * 0.52, k);
  const a = mezcla(W * 0.56, m ? W * 0.445 : W * 0.225, k), b = mezcla(H * 0.56, m ? H * 0.16 : H * 0.405, k);
  const n = mezcla(26, 2.9, Math.sqrt(k));
  marco.style.clipPath = k === 0 ? 'none' : canto({ cx, cy, a, b, n, ola: 0.024 * k, s: 2 + p * 3, bulto: bulto.b * k, ang: bulto.ang });
  const e = mezcla(1.08 - 0.08 * tramo(0.1, 0.46, p), Math.max((2.1 * a) / W, (2.1 * b) / H), k);
  gsap.set(fotos, { x: cx - W / 2, y: cy - H / 2, scale: e });
  const t = tramo(0.56, 0.64, p); gsap.set(planes, { autoAlpha: t, x: m ? 0 : (1 - suave(t)) * -36, y: m ? (1 - suave(t)) * 50 : 0, yPercent: m ? 0 : -50 });
  const g = tramo(0.74, 0.9, p), R = (Math.hypot(a, b) * 1.15) / e;
  fotoSol.style.visibility = g > 0 ? 'visible' : 'hidden';
  if (g > 0) { const r = R * g ** 1.7 + 6; fotoSol.style.clipPath = canto({ cx: W / 2, cy: H / 2, a: r, b: r * 1.08, n: 2, ola: 0.07 * (1 - g * 0.5), s: 5 + g * 4 }); }
  const sol = g > 0.42; if (planes.classList.contains('sol') !== sol) { planes.classList.toggle('sol', sol); $$('[data-plan]').forEach((x) => x.setAttribute('aria-pressed', String((x.dataset.plan === 'sol') === sol))); }
  lonaInicio = subida;
}
let lonaInicio = 0;
const stEscena = ScrollTrigger.create({ trigger: '#inicio', start: 'top top', end: 'bottom bottom', onRefresh: (s) => escena(s.progress) });
const sc = { p: 0 };
gsap.to(sc, { p: 1, ease: 'none', onUpdate: () => escena(sc.p), scrollTrigger: { trigger: '#inicio', start: 'top top', end: 'bottom bottom', scrub: 0.3 } });
$$('[data-plan]').forEach((b) => b.addEventListener('click', () => irA(stEscena.start + (stEscena.end - stEscena.start) * (b.dataset.plan === 'sol' ? 0.95 : 0.69))));
if (!quieto) {
  marco.addEventListener('pointermove', (e) => { const W = innerWidth, H = innerHeight; bulto.ang = Math.atan2(e.clientY - H * 0.52, e.clientX - W * 0.735); gsap.to(bulto, { b: 0.07, duration: 0.5, overwrite: true, onUpdate: () => escena(sc.p) }); });
  marco.addEventListener('pointerleave', () => gsap.to(bulto, { b: 0, duration: 1, ease: 'elastic.out(1,.45)', overwrite: true, onUpdate: () => escena(sc.p) }));
}

/* Recorrido horizontal con hilo de agua */
const pista = $('#pista'), rec = $('#jueves'), agua = $('#hiloAgua'), fondo = $('#hiloFondo'), gota = $('#gota');
let largo = 1, tabla = [];
function hilar() {
  const extra = pista.scrollWidth - innerWidth; rec.style.height = `${extra + innerHeight}px`;
  const r0 = pista.getBoundingClientRect(), H = innerHeight, m = movil();
  const pts = [[innerWidth * (m ? 0.1 : 0.36), H * (m ? 0.86 : 0.9)]];
  $$('#pista .canto').forEach((c) => { const r = c.getBoundingClientRect(); pts.push([r.left - r0.left + r.width / 2, r.top - r0.top + r.height / 2]); });
  pts.push([pista.scrollWidth + 60, H * 0.3]);
  let d = `M${pts[0]}`;
  for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], q = (x1 - x0) * 0.5; d += `C${x0 + q} ${y0 + (i % 2 ? 60 : -60)} ${x1 - q} ${y1 + (i % 2 ? 60 : -60)} ${x1} ${y1}`; }
  agua.setAttribute('d', d); fondo.setAttribute('d', d);
  largo = agua.getTotalLength(); agua.style.strokeDasharray = `${largo} ${largo}`;
  tabla = Array.from({ length: 301 }, (_, i) => { const q = agua.getPointAtLength((largo * i) / 300); return [q.x, q.y]; });
}
function correr(p) {
  const x = p * (pista.scrollWidth - innerWidth); gsap.set(pista, { x: -x });
  const meta = x + innerWidth * mezcla(0.42, 0.72, p); let i = tabla.findIndex((q) => q[0] >= meta); if (i < 1) i = tabla.length - 1;
  const A = tabla[i - 1], B = tabla[i], f = Math.min(1, (meta - A[0]) / (B[0] - A[0] || 1));
  agua.style.strokeDashoffset = largo * (1 - (i - 1 + f) / 300);
  gsap.set(gota, { x: mezcla(A[0], B[0], f) - 16, y: mezcla(A[1], B[1], f) - 24, rotation: gsap.utils.clamp(-60, 60, ((B[1] - A[1]) / (B[0] - A[0] || 1)) * 30) - 90 });
  $$('#pista .canto img').forEach((im) => { const c = im.parentElement.parentElement.offsetLeft - x; gsap.set(im, { scale: 1.16, xPercent: gsap.utils.clamp(-7, 7, (c / innerWidth) * -7) }); });
}
hilar(); const rc = { p: 0 };
ScrollTrigger.addEventListener('refreshInit', () => { gsap.set(pista, { x: 0 }); hilar(); });
gsap.to(rc, { p: 1, ease: 'none', onUpdate: () => correr(rc.p), scrollTrigger: { trigger: rec, start: 'top top', end: 'bottom bottom', scrub: 0.3, onRefresh: () => correr(rc.p) } });
correr(0);

/* Precios */
const tarifas = $$('.tarifa'), fotosP = $$('#precioFoto img');
tarifas.forEach((t, i) => t.querySelector('button').addEventListener('click', () => {
  tarifas.forEach((o, j) => { o.classList.toggle('abierta', i === j); o.querySelector('button').setAttribute('aria-expanded', String(i === j)); });
  fotosP.forEach((f, j) => { f.style.zIndex = i === j ? 2 : f.classList.contains('activa') ? 1 : 0; });
  const nueva = fotosP[i], vieja = fotosP.find((f) => f.classList.contains('activa')); if (nueva === vieja) return;
  nueva.classList.add('activa'); setTimeout(() => { fotosP.forEach((f, j) => { if (tarifas[j].classList.contains('abierta')) return; f.classList.remove('activa'); }); }, 900);
}));

/* Fechas */
const MESES = ['mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre'], OCUPADOS = { 4: [8, 22], 5: [5, 26], 6: [3, 10], 7: [28], 8: [4, 11, 25], 9: [9] };
let mes = 5, dia = 12, invitados = 80;
const sab = $('#sabados'), fechaTxt = () => `${dia} de ${MESES[mes - 4]}`;
function rotular() { $('#elegida').textContent = dia ? `Sábado ${fechaTxt()}` : 'Elige un sábado'; $('#guardar').textContent = dia ? `Guardar el ${fechaTxt()}` : 'Guardar la fecha'; }
function pintarMes(animar) {
  $$('#meses button').forEach((b, i) => b.setAttribute('aria-pressed', String(i + 4 === mes)));
  sab.innerHTML = '';
  for (let d = 1; d <= new Date(2027, mes + 1, 0).getDate(); d++) if (new Date(2027, mes, d).getDay() === 6) {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = d; b.dataset.dia = d; const no = OCUPADOS[mes].includes(d);
    b.disabled = no; b.setAttribute('aria-label', `Sábado ${d} de ${MESES[mes - 4]}, ${no ? 'ocupado' : 'libre'}`); if (!no) b.setAttribute('aria-pressed', String(d === dia));
    b.addEventListener('click', () => { dia = d; $$('#sabados button:not(:disabled)').forEach((o) => o.setAttribute('aria-pressed', String(o === b))); rotular(); if (!quieto) gsap.fromTo(b, { scale: 0.88 }, { scale: 1, duration: 0.8, ease: 'elastic.out(1,.45)' }); });
    sab.append(b);
  }
  if (animar && !quieto) gsap.from(sab.children, { scale: 0.7, duration: 0.6, ease: 'back.out(1.6)', stagger: 0.04 });
}
MESES.forEach((m, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = m[0].toUpperCase() + m.slice(1); b.addEventListener('click', () => { mes = i + 4; dia = 0; pintarMes(true); rotular(); }); $('#meses').append(b); });
pintarMes(); rotular();
const cambia = (n) => { invitados = Math.min(200, Math.max(20, invitados + n)); $('#inv').textContent = invitados; };
$('#menos').onclick = () => cambia(-10); $('#mas').onclick = () => cambia(10);
$('#ficha').addEventListener('submit', (e) => {
  e.preventDefault(); const n = $('#nombre'), t = $('#telefono'), malN = !n.value.trim(), malT = t.value.replace(/\D/g, '').length < 9;
  n.setAttribute('aria-invalid', malN); t.setAttribute('aria-invalid', malT);
  $('#error').textContent = !dia ? 'Toca un sábado libre del calendario.' : malN ? 'Falta tu nombre.' : malT ? 'El teléfono necesita nueve cifras.' : '';
  if (!dia) return; if (malN) return n.focus(); if (malT) return t.focus();
  $('#hechoTit').textContent = `El ${fechaTxt()} es tuyo, ${n.value.trim()}`;
  $('#hechoTxt').textContent = `Guardado siete días para ${invitados} invitados. Te llamamos mañana para enseñarte los dos planes.`;
  $('#hecho').style.minHeight = `${$('#fichaForm').offsetHeight}px`; $('#fichaForm').hidden = true; $('#hecho').hidden = false; $('#hechoTit').focus({ preventScroll: true });
  if (!quieto) gsap.from('#hecho svg', { scale: 0.3, rotation: -30, duration: 1, ease: 'elastic.out(1,.5)' });
});
$('#otra').onclick = () => { $('#fichaForm').hidden = false; $('#hecho').hidden = true; };

/* Cierre: la lona vuelve a caer */
const cc = { p: 0 };
function cierre(p) { pCierre = p; const t = tramo(0.74, 0.86, p); gsap.set('#pie', { autoAlpha: t, y: (1 - suave(t)) * 30 }); }
gsap.to(cc, { p: 1, ease: 'none', onUpdate: () => cierre(cc.p), scrollTrigger: { trigger: '#cierre', start: 'top top', end: 'bottom bottom', scrub: 0.3 } });

/* Botones con imán */
if (!quieto && matchMedia('(hover: hover)').matches) $$('[data-iman]').forEach((b) => {
  const x = gsap.quickTo(b, 'x', { duration: 0.6, ease: 'elastic.out(1,.5)' }), y = gsap.quickTo(b, 'y', { duration: 0.6, ease: 'elastic.out(1,.5)' });
  b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); x(gsap.utils.clamp(-8, 8, (e.clientX - r.left - r.width / 2) * 0.15)); y(gsap.utils.clamp(-8, 8, (e.clientY - r.top - r.height / 2) * 0.25)); });
  b.addEventListener('pointerleave', () => { x(0); y(0); });
});

/* Cabecera y barra móvil */
let yAntes = scrollY;
function chrome() {
  const H = innerHeight, y = scrollY;
  // en escritorio vuelve al subir; bajando se esconde para dejar sitio a las escenas
  const cab = $('#cabecera'), arriba = y <= H * 0.45;
  if (arriba || movil()) { cab.classList.toggle('fuera', !arriba); cab.classList.remove('solida'); yAntes = y; }
  else if (Math.abs(y - yAntes) > 6) { const sube = y < yAntes; cab.classList.toggle('fuera', !sube); if (sube) cab.classList.add('solida'); yAntes = y; }
  const r = $('#reserva').getBoundingClientRect(), c = $('#cierre').getBoundingClientRect();
  $('#barra').classList.toggle('dentro', y > H * 2.6 && !(r.top < H * 0.7) && c.top > H);
}
addEventListener('scroll', chrome, { passive: true }); chrome();

/* En grabación el reloj de la página corre más que el vídeo. La lona usa el suyo: 1/30 s por fotograma.
   scripts/grabar-web.mjs llama a scrollTo con behavior «instant» una sola vez antes de cada captura; eso marca el fotograma. */
let fotograma = 0;
if (grabando) {
  const original = window.scrollTo.bind(window);
  window.scrollTo = (...a) => { if (a[0]?.behavior === 'instant') fotograma++; original(...a); };
}

/* Bucle de dibujo: solo cuando la lona está en pantalla */
await document.fonts.load('700 100px Corben', 'Que llueva Aterune'); await document.fonts.ready;
ScrollTrigger.refresh();
let W0 = innerWidth, H0 = innerHeight;
let ultimo = -1;
function cuadro(t) {
  if (grabando && t - ultimo < 0.03) return; // en grabación, un dibujo por fotograma
  ultimo = t;
  const r1 = $('#inicio').getBoundingClientRect(), r2 = $('#cierre').getBoundingClientRect(), H = innerHeight;
  const z = r2.top < H ? 'cierre' : r1.bottom > 0 ? 'inicio' : null; if (!z) return;
  if (lona) {
    const cambiada = W0 !== innerWidth || Math.abs(H0 - innerHeight) > 120;
    if (z !== zona || cambiada) { W0 = innerWidth; H0 = innerHeight; ponerLona(z); escena(sc.p); cierre(pCierre); }
    const s = z === 'inicio' ? lonaInicio : 1 - suave(tramo(0.12, 0.74, pCierre));
    if (z === 'inicio' && pInicio > 0.62) { lona.lienzo.style.visibility = 'hidden'; return; }
    lona.lienzo.style.visibility = 'visible';
    lona.lienzo.style.transform = z === 'inicio' ? `translateY(${-suave(tramo(0.44, 0.6, pInicio)) * 45}%)` : '';
    lona.mano(mano.x, mano.y, mano.p * (1 - s)); lona.dibujar(grabando ? fotograma / 30 : t, s);
  } else { gsap.set('#lona', { yPercent: -lonaInicio * 100 }); gsap.set('#lona2', { yPercent: -100 * (1 - suave(tramo(0.12, 0.74, pCierre))) }); }
}
gsap.ticker.add(cuadro); cuadro(0);
document.documentElement.dataset.listo = '1';
