import { crearCristal } from './cristal.js';
const { gsap, ScrollTrigger, SplitText, Lenis } = window;
gsap.registerPlugin(ScrollTrigger, SplitText);
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const grabando = navigator.webdriver, quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const tramo = (a, b, x) => Math.min(1, Math.max(0, (x - a) / (b - a)));
const suave = (x) => x * x * (3 - 2 * x), movil = () => innerWidth <= 820;

let lenis;
if (!grabando && !quieto) {
  lenis = new Lenis({ lerp: 0.08, wheelMultiplier: 1.4 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
}
$$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
  const d = $(a.getAttribute('href')); if (!d) return;
  e.preventDefault(); const y = d.getBoundingClientRect().top + scrollY;
  if (lenis) lenis.scrollTo(y, { duration: 1.4 }); else scrollTo({ top: y, behavior: quieto || grabando ? 'auto' : 'smooth' });
  d.setAttribute('tabindex', '-1'); d.focus({ preventScroll: true });
}));

/* ---------- 1. Un día detrás del cristal ---------- */
const vertical = matchMedia('(max-aspect-ratio: 9/10)').matches;
const serie = { pre: vertical ? 'm' : 'd', n: vertical ? 24 : 40 };
const cuadros = Array(serie.n).fill(null);
const cargar = (i) => new Promise((ok) => {
  const im = new Image(); im.src = `img/dia/${serie.pre}-${String(i).padStart(2, '0')}.webp`;
  im.decode().then(() => { cuadros[i] = im; sucio = true; ok(); }).catch(ok);
});
let sucio = true;
const cristal = crearCristal($('#cristal'), { ancla: vertical ? [0.5, 0.2] : [0.5, 0] });
const cerca = (i, d) => { for (let j = i; j >= 0 && j < serie.n; j += d) if (cuadros[j]) return j; return -1; };
const estado = { borde: 0, t: 0 }, mano = { x: -9, y: -9 };
function pintarDia() {
  if (!cristal) return;
  const f = estado.t * (serie.n - 1); let a = cerca(Math.floor(f), -1), b = cerca(Math.min(serie.n - 1, Math.floor(f) + 1), 1);
  if (a < 0) a = b; if (b < 0) b = a; if (a < 0) return;
  cristal.dibujar({ a: cuadros[a], b: cuadros[b], k: a === b ? 0 : tramo(a, b, f), borde: estado.borde, luz: 1 - 0.75 * tramo(0.74, 0.9, estado.t), mano: [mano.x, mano.y] });
}
$('#hora').innerHTML = [...'08:45'].map((c) => `<i>${c}</i>`).join(''); const cifras = $$('#hora i');
const frases = $$('.momentos p'), cortes = [0, 0.3, 0.7, 0.835];
function dia(p) {
  estado.borde = suave(tramo(0.08, 0.28, p)) * 1.02;
  estado.t = 0.06 * tramo(0.04, 0.24, p) + 0.94 * tramo(0.24, 0.93, p);
  const fi = tramo(0.18, 0.22, p); gsap.set('#intro', { autoAlpha: 1 - fi, y: -fi * 50 });
  const fr = suave(tramo(0.24, 0.28, p)); gsap.set('#reloj', { autoAlpha: fr, y: (1 - fr) * 30 });
  const min = Math.round((525 + estado.t * 795) / 5) * 5; [...`${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`].forEach((c, i) => { if (cifras[i].textContent !== c) cifras[i].textContent = c; });
  gsap.set('#sol', { x: estado.t * ($('.arco').clientWidth - 14), y: -6 });
  const q = cortes.findLastIndex((c) => estado.t >= c); frases.forEach((e, i) => e.classList.toggle('on', i === q));
  sucio = true;
}
const sd = { p: 0 };
if (quieto) { estado.borde = 0.72; estado.t = 0.35; $('#reloj').style.display = 'none'; }
else gsap.to(sd, { p: 1, ease: 'none', onUpdate: () => dia(sd.p), scrollTrigger: { trigger: '#inicio', start: 'top top', end: 'bottom bottom', scrub: 0.3 } });
if (matchMedia('(hover: hover)').matches && !quieto) {
  const mx = gsap.quickTo(mano, 'x', { duration: 0.7, ease: 'power3', onUpdate: () => { sucio = true; } }), my = gsap.quickTo(mano, 'y', { duration: 0.7, ease: 'power3' });
  addEventListener('pointermove', (e) => { mx(e.clientX / innerWidth); my(1 - e.clientY / innerHeight); });
}

/* ---------- 7. Cierre: el cristal vuelve y descubre el nombre ---------- */
const cristal2 = crearCristal($('#cristal2'), { ancla: vertical ? [0.5, 0.2] : [0.5, 0] });
let noche = null, pc = 0;
function hacerNoche() {
  const im = cuadros[serie.n - 1]; if (!im) return;
  // el nombre se imprime en la escena para que el cristal también lo refracte
  const c = $('#cristal2'), W = c.clientWidth, H = c.clientHeight, e = Math.min(1.5, 2200 / W), o = document.createElement('canvas'); o.width = W * e; o.height = H * e;
  const x = o.getContext('2d'); x.scale(e, e); const r = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * r, h = im.naturalHeight * r;
  x.drawImage(im, (W - w) / 2, (H - h) * (vertical ? 0.8 : 1), w, h);
  const el = $('#nombrePie'), cs = getComputedStyle(el), f = c.getBoundingClientRect(), b = el.getBoundingClientRect(), fs = parseFloat(cs.fontSize);
  c.style.fontStretch = '112%'; x.fontStretch = 'semi-expanded'; x.font = `460 ${fs}px "Mona Sans"`; x.letterSpacing = cs.letterSpacing; x.fillStyle = '#EDF1F1'; x.textBaseline = 'alphabetic';
  const m = x.measureText('R'), alto = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent; x.fillText('Raxenta', b.left - f.left, b.top - f.top + (b.height - alto) / 2 + m.fontBoundingBoxAscent);
  noche = o; el.style.opacity = 0; pintarCierre(pc);
}
function pintarCierre(p) {
  pc = p; const t = suave(tramo(0.12, 0.82, p));
  if (cristal2 && noche) cristal2.dibujar({ a: noche, borde: t * 1.02, luz: 0.2, fuerza: 1 });
  gsap.set('#pie', { autoAlpha: tramo(0.45, 0.62, p) });
}

/* ---------- 2. Hojas apiladas y curva ---------- */
const hojas = $$('.hoja');
if (!quieto) hojas.slice(0, -1).forEach((h, i) => gsap.timeline({ scrollTrigger: { trigger: hojas[i + 1], start: 'top 88%', end: () => `top ${h.offsetTop >= 0 ? innerHeight * (movil() ? 0.09 : 0.12) : 0}`, scrub: 0.3 } })
  .to(h, { scale: 0.86, rotationX: -14, y: -24, ease: 'none' }, 0).to(h, { '--velo': 1, ease: 'none', duration: 0.42 }, 0.08));
{
  const svg = $('#curva'), X = (h) => 46 + ((h - 7) / 16) * 694, Y = (v) => 384 - v * 330;
  const g = (h, c, a) => Math.exp(-(((h - c) / a) ** 2));
  const dias = [[.22, .55], [.3, .82], [.18, .2], [.34, .9], [.2, .34], [.3, .74], [.26, .66]];
  const curva = (d, s) => { let r = ''; for (let h = 7; h <= 23.01; h += 0.25) { const v = d[0] * g(h, 14, 4.6) + d[1] * g(h, 18.9, 1.75) * (h > 20.4 ? Math.max(0, 1 - (h - 20.4) / 1.4) : 1) + 0.012 * Math.sin(h * 2.3 + s * 2); r += `${r ? 'L' : 'M'}${X(h).toFixed(1)} ${Y(Math.max(0.01, v)).toFixed(1)}`; } return r; };
  svg.innerHTML = [0, 1, 2, 3].map((k) => `<path d="M46 ${Y(k / 3)}H740" stroke="#EDF1F1" stroke-opacity=".14"/>`).join('')
    + (movil() ? [8, 14, 20] : [8, 11, 14, 17, 20, 23]).map((h) => `<text x="${X(h)}" y="${movil() ? 424 : 416}" text-anchor="middle">${h}:00</text>`).join('')
    + dias.map((d, i) => `<path class="fina" d="${curva(d, i)}" fill="none" stroke="#B9C8CB" stroke-opacity=".5" stroke-width="1.2"/>`).join('')
    + `<path class="media" d="${curva([.26, .68], 0)}" fill="none" stroke="#E8703A" stroke-width="4" stroke-linecap="round"/><circle r="9" fill="#E8703A" class="punto"/>`;
  const media = svg.querySelector('.media'), punto = svg.querySelector('.punto'), finas = [...svg.querySelectorAll('.fina')], L = media.getTotalLength();
  finas.forEach((f) => { f._l = f.getTotalLength(); f.style.strokeDasharray = f._l; }); media.style.strokeDasharray = L;
  const traza = (p) => {
    finas.forEach((f, i) => { f.style.strokeDashoffset = f._l * (1 - tramo(i * 0.05, 0.5 + i * 0.05, p)); });
    const t = tramo(0.25, 1, p); media.style.strokeDashoffset = L * (1 - t); const q = media.getPointAtLength(L * t); punto.setAttribute('cx', q.x); punto.setAttribute('cy', q.y); punto.style.opacity = t > 0 ? 1 : 0;
  };
  traza(quieto ? 1 : 0); const o = { p: 0 };
  if (!quieto) gsap.to(o, { p: 1, ease: 'none', onUpdate: () => traza(o.p), scrollTrigger: { trigger: '.h-curva', start: 'top 62%', end: '+=75%', scrub: 0.3 } });
}
if (quieto) $('#salaTarde').style.clipPath = 'inset(0 0 0 50%)';
else gsap.fromTo('#salaTarde', { clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0%)', ease: 'none', scrollTrigger: { trigger: '.h-sala', start: 'top 45%', end: 'top -12%', scrub: 0.3 } });

/* ---------- Barrido por canales: cambia una imagen por otra como si pasara el cristal ---------- */
const N = 12;
const mascara = (p) => { // cada canal se abre de izquierda a derecha con un pequeño retraso
  let d = ''; for (let i = 0; i < N; i++) { const a = suave(tramo(i / N * 0.6, i / N * 0.6 + 0.4, p)); if (a <= 0) continue; const x0 = (i / N) * 100, x1 = x0 + (a * 100) / N + 0.08; d += `${d ? ',' : ''}${x0}% 0,${x1}% 0,${x1}% 100%,${x0}% 100%,${x0}% 0`; }
  return d ? `polygon(${d.replace(/,(?=[\d.])/g, ',')})` : 'polygon(0 0,0 0,0 0)';
};
async function cambiar(caja, src, alt) {
  const act = caja.dataset.src || caja.querySelector('img').getAttribute('src'); if (act === src) return;
  caja.dataset.src = src; const im = new Image(); im.src = src; im.alt = alt; await im.decode().catch(() => {}); if (caja.dataset.src !== src) return;
  const viejas = [...caja.querySelectorAll('img')]; im.style.transform = viejas[0].style.transform; caja.append(im);
  if (quieto) { viejas.forEach((v) => v.remove()); return; }
  const o = { p: 0 }; im.style.clipPath = mascara(0);
  gsap.to(o, { p: 1, duration: 1.1, ease: 'power2.inOut', onUpdate: () => { im.style.clipPath = mascara(o.p); }, onComplete: () => { im.style.clipPath = ''; viejas.forEach((v) => v.remove()); } });
}

/* ---------- 3. Muebles ---------- */
const nombreLuz = { manana: 'la luz de la mañana', nublado: 'un día nublado', tarde: 'el sol de la tarde', noche: 'la lámpara encendida' };
const muebles = [
  ['butaca', 'Butaca Ons', '105 × 95 × 71 cm. Lana y roble', '890 €', 'manana'],
  ['sofa', 'Sofá Toralla', '236 × 99 × 71 cm. Tres plazas, lana y roble', '2.480 €', 'tarde'],
  ['mesa', 'Mesa Cabral', '126 cm de diámetro. Roble macizo, sillas aparte', '1.260 €', 'nublado'],
  ['aparador', 'Aparador Berbés', '170 × 44 × 79 cm. Puertas de persiana', '1.540 €', 'noche'],
];
$('#pista').innerHTML = muebles.map(([id, n, d, p, l]) => `<article class="mueble" data-id="${id}" data-n="${n}"><div class="foto"><img src="img/web/${id}-${l}.webp" alt="${n} con ${nombreLuz[l]}"></div><div class="ficha"><h3>${n}</h3><p>${d}</p><p class="precio">${p}</p></div></article>`).join('');
$$('[data-luz]').forEach((b) => b.addEventListener('click', () => {
  $$('[data-luz]').forEach((x) => x.setAttribute('aria-pressed', x === b)); const l = b.dataset.luz;
  $$('.mueble').forEach((m) => cambiar(m.querySelector('.foto'), `img/web/${m.dataset.id}-${l}.webp`, `${m.dataset.n} con ${nombreLuz[l]}`));
}));
if (!quieto) gsap.matchMedia().add('(min-width: 821px)', () => {
  const pista = $('#pista'), largo = () => pista.scrollWidth - innerWidth;
  const tw = gsap.to(pista, { x: () => -largo(), ease: 'none', scrollTrigger: { trigger: '#muebles', pin: '.fijo-m', start: 'top top', end: () => `+=${largo() * 1.05}`, scrub: 0.3, invalidateOnRefresh: true } });
  $$('.foto').forEach((f) => { const o = { x: 5 }; gsap.to(o, { x: -5, ease: 'none', onUpdate: () => f.querySelectorAll('img').forEach((i) => { i.style.transform = `translateX(${o.x}%)`; }), scrollTrigger: { trigger: f, containerAnimation: tw, start: 'left right', end: 'right left', scrub: true } }); });
});
else $('#pista').parentElement.style.overflowX = 'auto';

/* ---------- 4. Telas ---------- */
const telas = [
  ['mandarina', 'Mandarina', 'La que más cambia: melocotón a mediodía, óxido de noche. Pide verla a tu hora antes de decidir.'],
  ['bruma', 'Bruma', 'En salones al norte se va hacia el azul. Con sol de tarde se queda en crema.'],
  ['pizarra', 'Pizarra', 'Aguanta igual todo el día. Con poca luz se lee casi negra.'],
  ['toxo', 'Toxo', 'El amarillo del tojo en flor. Con lámpara cálida tira a mostaza.'],
  ['avena', 'Avena', 'La más estable de las cinco en salones con poca luz.'],
];
$('#muestras').innerHTML = telas.map(([id, n], i) => `<button type="button" data-tela="${id}" aria-label="${n}" aria-pressed="${!i}" style="background-image:url(img/web/muestra-${id}.webp)"></button>`).join('');
const nota = (i) => { $('#telaNota').innerHTML = `<strong>${telas[i][1]}</strong>${telas[i][2]}`; }; nota(0);
const ponerTela = (i) => { $$('[data-tela]').forEach((x, j) => x.setAttribute('aria-pressed', i === j)); nota(i); cambiar($('#telaVis'), `img/web/tela-${telas[i][0]}.webp`, `Butaca Ons tapizada en lana ${telas[i][1].toLowerCase()}`); };
let tocada = false; $$('[data-tela]').forEach((b, i) => b.addEventListener('click', () => { tocada = true; ponerTela(i); }));

/* ---------- 5. La ría se abre ---------- */
if (!quieto) {
  gsap.timeline({ scrollTrigger: { trigger: '.ria', start: 'top top', end: '+=110%', pin: true, scrub: 0.3 } })
    .fromTo('#ria', { clipPath: 'inset(22% 32% 22% 32% round 4px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'power1.inOut', duration: 0.7 }, 0)
    .fromTo('#ria img', { scale: 1.3 }, { scale: 1, ease: 'power1.inOut', duration: 0.7 }, 0)
    .fromTo('#riaTit', { opacity: 0, y: 60 }, { opacity: 1, y: 0, ease: 'power2.out', duration: 0.25 }, 0.5).to({}, { duration: 0.2 });
}

/* ---------- 6. Reserva ---------- */
{
  const f = new Date(); f.setHours(12, 0, 0, 0); const fest = ['12-24', '12-25', '12-31', '1-1', '1-6'], hay = []; f.setDate(f.getDate() + 2);
  while (hay.length < 5) { if (f.getDay() && !fest.includes(`${f.getMonth() + 1}-${f.getDate()}`)) hay.push(new Date(f)); f.setDate(f.getDate() + 1); }
  const fmt = (d, o) => d.toLocaleDateString('es-ES', o);
  $('#opsDia').innerHTML = hay.map((d, i) => `<label><input type="radio" name="dia" value="${i}" ${i ? '' : 'checked'} aria-label="${fmt(d, { weekday: 'long', day: 'numeric', month: 'long' })}"><span>${fmt(d, { weekday: 'short' })}<b>${d.getDate()}</b>${fmt(d, { month: 'short' })}</span></label>`).join('');
  $$('#opsLuz input').forEach((r) => r.addEventListener('change', () => cambiar($('#resVis'), `img/web/butaca-${r.value}.webp`, `Butaca Ons con ${nombreLuz[r.value]}`)));
  $('#form').addEventListener('submit', (e) => {
    e.preventDefault(); const n = $('#nombre'), t = $('#telefono'), mn = !n.value.trim(), mt = t.value.replace(/\D/g, '').length < 9;
    n.setAttribute('aria-invalid', mn); t.setAttribute('aria-invalid', mt);
    $('#error').textContent = mn ? 'Falta tu nombre' : mt ? 'Escribe un teléfono de nueve cifras' : ''; if (mn || mt) { (mn ? n : t).focus(); return; }
    const d = hay[+$('#form').elements.dia.value], v = new Date(d); v.setDate(v.getDate() + 7); const o = { weekday: 'long', day: 'numeric', month: 'long' };
    $('#hechoTxt').textContent = `${n.value.trim()}, el ${fmt(d, o)} te llevamos el medidor. A partir del ${fmt(v, o)} tu salón estará listo en la sala. Te llamamos antes para acordar la hora.`;
    const caja = $('.res-form'); caja.style.minHeight = `${caja.offsetHeight}px`; caja.classList.add('lista'); // la página no salta y la confirmación queda a la vista
    $('#form').hidden = true; $('#form').style.display = 'none'; $('#hecho').hidden = false; $('#hechoTit').focus({ preventScroll: true });
  });
  $('#otra').onclick = () => { $('#form').hidden = false; $('#form').style.display = ''; $('#hecho').hidden = true; $('.res-form').classList.remove('lista'); $('.res-form').style.minHeight = ''; };
}

/* Después de las secciones fijadas, para que cuente su altura */
const sc = { p: 0 };
if (!quieto) gsap.to(sc, { p: 1, ease: 'none', onUpdate: () => pintarCierre(sc.p), scrollTrigger: { trigger: '#cierre', start: 'top 40%', end: 'bottom bottom', scrub: 0.3 } });

/* ---------- Cabecera y barra móvil ---------- */
let yAntes = scrollY;
function chrome() {
  const H = innerHeight, y = scrollY, cab = $('#cabecera');
  if (y < H * 0.9) { cab.classList.remove('fuera', 'solida'); yAntes = y; }
  else if (movil()) cab.classList.add('fuera');
  else if (Math.abs(y - yAntes) > 6) { const sube = y < yAntes; cab.classList.toggle('fuera', !sube); cab.classList.toggle('solida', sube); yAntes = y; }
  const r = $('#reserva').getBoundingClientRect(), c = $('#cierre').getBoundingClientRect();
  $('#barra').classList.toggle('dentro', y > H * 1.4 && r.top > H * 0.75 && c.top > H);
}
addEventListener('scroll', chrome, { passive: true }); chrome();

/* ---------- Arranque ---------- */
function medir() { cristal?.medir(); cristal2?.medir(); sucio = true; if (noche) hacerNoche(); }
let w0 = innerWidth; addEventListener('resize', () => { if (innerWidth !== w0 || !movil()) { w0 = innerWidth; medir(); } });
medir();
gsap.ticker.add(() => { if (sucio && $('#inicio').getBoundingClientRect().bottom > 0) { sucio = false; pintarDia(); } });
await cargar(0);
if (!quieto) {
  await document.fonts.load('460 90px "Mona Sans"', 'El color'); await document.fonts.ready;
  const st = new SplitText('h1 span', { type: 'lines', mask: 'lines' });
  gsap.from(st.lines, { yPercent: 105, duration: 1.1, ease: 'expo.out', stagger: 0.09 });
}
const orden = [...Array(serie.n).keys()].sort((a, b) => (a % 4 ? 1 : 0) - (b % 4 ? 1 : 0) || a - b);
await Promise.all([0, 1, 2, 3].map(async () => { while (orden.length) await cargar(orden.shift()); }));
await cargar(serie.n - 1); hacerNoche(); ScrollTrigger.refresh();
document.documentElement.dataset.listo = '1';
