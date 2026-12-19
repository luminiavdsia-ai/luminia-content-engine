import { crearTermico } from './termico.js';

gsap.registerPlugin(ScrollTrigger, SplitText);
const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
const movil = () => innerWidth <= 820;

// Reloj capturable: ?t=segundos o window.__t fijan el instante (como lab/efectos/comun.js)
const params = new URLSearchParams(location.search);
if (params.has('t')) window.__t = parseFloat(params.get('t'));
const t0 = performance.now();
const reloj = () => (typeof window.__t === 'number' ? window.__t : (performance.now() - t0) / 1000);

// Lenis con el reloj de GSAP, salvo en modo grabación (navigator.webdriver) o movimiento reducido
if (!navigator.webdriver && !reducido) {
  const lenis = new Lenis({ lerp: 0.08, wheelMultiplier: 1.4 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (id.length > 1) { e.preventDefault(); lenis.scrollTo(id, { offset: -10 }); }
  }));
}

const fmt = (n) => n.toFixed(1).replace('.', ',') + ' °C';

// ---------- 1 · Termografía ----------
const lienzo = document.getElementById('lienzo');
const sonda = document.getElementById('sonda');
const lectura = document.getElementById('lectura');
const media = document.getElementById('media');
const hora = document.getElementById('hora');
const fijo = document.querySelector('.termo-fijo');
let progreso = 0;
let termico = null;
let heroVisible = true;
ScrollTrigger.create({ trigger: '#termo', start: 'top bottom', end: 'bottom top', onToggle: (s) => { heroVisible = s.isActive; } });

const imgHero = new Image();
imgHero.src = 'img/pixabay-1560788.jpg';
imgHero.decode().then(() => {
  try { termico = crearTermico(lienzo, imgHero, { foco: movil() ? 0.72 : 0.5 }); } catch (e) { console.error(e); }
  if (!termico) document.documentElement.classList.add('sin-webgl');
}).catch(() => document.documentElement.classList.add('sin-webgl'));

// sonda: sigue al cursor; si no hay cursor (móvil, grabación), recorre la sala sola
const puntero = { x: 0, y: 0, activo: false, ultimo: -10 };
fijo.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse') return;
  const r = fijo.getBoundingClientRect();
  puntero.x = (e.clientX - r.left) / r.width; puntero.y = (e.clientY - r.top) / r.height;
  puntero.activo = true; puntero.ultimo = reloj();
});
fijo.addEventListener('pointerleave', () => { puntero.activo = false; });
const pos = { x: 0.74, y: 0.3 };
// recorrido automático acotado: mitad derecha y por encima del bloque de texto, para no tapar nunca el titular
const zona = { x0: 0.62, x1: 0.88, y0: 0.24, y1: 0.6 };
const textos = ['#fase1', '#fase2', '#fase3'].map((s) => document.querySelector(s));
function medirZona() {
  const h = fijo.clientHeight, w = fijo.clientWidth;
  const techo = Math.min(...textos.map((el) => el.offsetTop));
  const m = movil();
  zona.x0 = m ? 0.5 : 0.62; zona.x1 = m ? 0.8 : 0.88;
  zona.y0 = m ? 150 / h : 0.24;
  zona.y1 = m ? Math.max(zona.y0 + 0.02, (techo - 36) / h) : Math.min(0.66, (h - 170) / h);
  // en escritorio, si el texto llega a la mitad derecha, la sonda sube por encima de él
  const derecha = Math.max(...textos.map((el) => el.offsetLeft + el.offsetWidth)) / w;
  if (!m && derecha > zona.x0 - 0.04) zona.y1 = Math.max(zona.y0 + 0.04, (techo - 36) / h);
}
medirZona();
addEventListener('resize', medirZona);
document.fonts.ready.then(medirZona);

gsap.ticker.add(() => {
  const t = reloj();
  // recorrido automático lento: de la mancha de sol del suelo a la ventana y la pared
  const u = 0.5 + Math.sin(t * 0.21) * 0.38 + Math.sin(t * 0.083) * 0.12;
  const v = 0.5 + Math.sin(t * 0.17 + 1.3) * 0.5;
  const ax = zona.x0 + (zona.x1 - zona.x0) * u;
  const ay = zona.y0 + (zona.y1 - zona.y0) * v;
  const sigue = puntero.activo && t - puntero.ultimo < 4;
  const ox = sigue ? puntero.x : ax, oy = sigue ? puntero.y : ay;
  pos.x += (ox - pos.x) * 0.12; pos.y += (oy - pos.y) * 0.12;
  const w = fijo.clientWidth, h = fijo.clientHeight;
  sonda.style.transform = `translate(${(pos.x * w).toFixed(1)}px, ${(pos.y * h).toFixed(1)}px)`;
  sonda.classList.toggle('izq', pos.x * w > w - 150);
  if (!termico || !heroVisible) return;
  termico.dibujar(reducido ? 0 : t, progreso);
  const revelado = gsap.utils.clamp(0, 1, (progreso - 0.72) / 0.25);
  const g = termico.grados(pos.x, pos.y, progreso);
  lectura.textContent = fmt(gsap.utils.interpolate(g, 24 + (g - 24) * 0.08, revelado));
});

// media de la estancia: de 30,8 a 24,0 °C con el scroll; hora del día fija del estudio
const mediaDe = (p) => {
  const k = gsap.utils.clamp(0, 1, (p - 0.08) / 0.8);
  return 30.8 - (30.8 - 24.0) * (k * k * (3 - 2 * k));
};
const horaDe = (p) => { const min = 18 * 60 + 40 + Math.round(p * 50); return `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')} · agosto`; };

ScrollTrigger.create({
  trigger: '#termo', start: 'top top', end: 'bottom bottom', scrub: reducido ? true : 0.4,
  onUpdate: (s) => {
    progreso = s.progress;
    media.textContent = fmt(mediaDe(progreso));
    hora.textContent = horaDe(progreso);
  },
});

// textos del hero: titular → explicación del aire → resultado
const tl = gsap.timeline({ scrollTrigger: { trigger: '#termo', start: 'top top', end: 'bottom bottom', scrub: 0.4 } });
tl.to('#fase1', { autoAlpha: 0, y: -40, filter: 'blur(6px)', duration: 0.12, ease: 'power2.in' }, 0.14)
  .fromTo('#fase2', { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.1, ease: 'power2.out' }, 0.3)
  .to('#fase2', { autoAlpha: 0, y: -30, duration: 0.08, ease: 'power2.in' }, 0.6)
  .fromTo('#fase3', { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.1, ease: 'power2.out' }, 0.8)
  // salida: textos y lecturas se apagan en el último 8 % para no cruzarse nunca con la cabecera
  .to(['#fase3', '.hud', '#sonda'], { autoAlpha: 0, duration: 0.06, ease: 'power1.in' }, 0.92)
  .to({}, { duration: 0.02 }, 0.98);

// entrada del titular: letras que se enfocan desde el desenfoque
if (!reducido) {
  const split = SplitText.create('.titular', { type: 'words,chars' });
  gsap.from(split.chars, { autoAlpha: 0, filter: 'blur(12px)', duration: 1, ease: 'power2.out', stagger: { each: 0.018, from: 'random' }, delay: 0.25 });
  gsap.from('.entradilla, .acciones, .hud > *', { autoAlpha: 0, y: 14, duration: 0.9, ease: 'expo.out', stagger: 0.08, delay: 0.9 });
}

// cabecera clara al salir del hero y barra de acciones en móvil
const cabecera = document.getElementById('cabecera');
const barra = document.querySelector('.barra-movil');
ScrollTrigger.create({ trigger: '#estudio', start: 'top 70px', onEnter: () => cabecera.classList.add('clara'), onLeaveBack: () => cabecera.classList.remove('clara') });
ScrollTrigger.create({ start: () => innerHeight * 0.6, end: 'max', onToggle: (s) => barra.classList.toggle('visible', s.isActive) });

// ---------- 2 · Curvas de temperatura del estudio ----------
function curva(svg, pico, max, min) {
  const W = 240, H = 90, pts = [];
  const y = (v) => H - 14 - ((v - 22) / (34 - 22)) * (H - 24);
  for (let h = 0; h <= 24; h += 0.5) {
    let d = Math.abs(h - pico); d = Math.min(d, 24 - d);
    const k = Math.exp(-(d * d) / (2 * 4.2 * 4.2));
    pts.push([(h / 24) * W, y(min + (max - min) * k)]);
  }
  const path = svg.querySelector('.curva-linea');
  path.setAttribute('d', 'M' + pts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L'));
  const ns = 'http://www.w3.org/2000/svg';
  const eje = document.createElementNS(ns, 'path');
  eje.setAttribute('class', 'eje'); eje.setAttribute('d', `M0 ${H - 0.5}H${W}M0 ${y(24).toFixed(1)}H${W}`);
  eje.setAttribute('stroke-dasharray', '2 4');
  svg.insertBefore(eje, path);
  const t24 = document.createElementNS(ns, 'text'); t24.setAttribute('x', W + 4); t24.setAttribute('y', y(24) + 3); t24.textContent = '24°';
  svg.appendChild(t24);
  [['0 h', 0], ['12 h', W / 2 - 10], ['24 h', W - 22]].forEach(([s, x]) => { const t = document.createElementNS(ns, 'text'); t.setAttribute('x', x); t.setAttribute('y', H + 12); t.textContent = s; svg.appendChild(t); });
  const c = document.createElementNS(ns, 'circle');
  c.setAttribute('class', 'marca'); c.setAttribute('r', 4);
  c.setAttribute('cx', ((pico / 24) * W).toFixed(1)); c.setAttribute('cy', y(max).toFixed(1));
  svg.appendChild(c);
  const L = path.getTotalLength();
  path.style.strokeDasharray = L; path.style.strokeDashoffset = L;
  return { path, c, L };
}
const salas = gsap.utils.toArray('.sala').map((s) => ({ s, ...curva(s.querySelector('.curva'), +s.dataset.pico, +s.dataset.max, +s.dataset.min) }));

const mm = gsap.matchMedia();
mm.add('(min-width: 821px)', () => {
  const pista = document.getElementById('pista');
  const mover = gsap.to(pista, {
    x: () => -(pista.scrollWidth - innerWidth), ease: 'none',
    scrollTrigger: { trigger: '#estudio', pin: true, start: 'top top', end: () => '+=' + (pista.scrollWidth - innerWidth) * 1.1, scrub: 0.4, invalidateOnRefresh: true },
  });
  salas.forEach(({ s, path, c }) => {
    gsap.fromTo(s.querySelector('img'), { xPercent: -6 }, { xPercent: 6, ease: 'none', scrollTrigger: { trigger: s, containerAnimation: mover, start: 'left right', end: 'right left', scrub: true } });
    gsap.timeline({ scrollTrigger: { trigger: s, containerAnimation: mover, start: 'left 75%', end: 'left 20%', scrub: true } })
      .to(path, { strokeDashoffset: 0, ease: 'none' })
      .from(c, { scale: 0, transformOrigin: '50% 50%', ease: 'back.out(3)', duration: 0.2 });
  });
});
mm.add('(max-width: 820px)', () => {
  salas.forEach(({ s, path, c }) => {
    gsap.timeline({ scrollTrigger: { trigger: s.querySelector('.curva'), start: 'top 85%', end: 'top 45%', scrub: true } })
      .to(path, { strokeDashoffset: 0, ease: 'none' })
      .from(c, { scale: 0, transformOrigin: '50% 50%', duration: 0.2 });
  });
});

// ---------- 3 · Tarjetas apiladas ----------
const tarjetas = gsap.utils.toArray('.tarjeta');
tarjetas.forEach((t, i) => {
  if (i === tarjetas.length - 1) return;
  const velo = document.createElement('div');
  velo.className = 'velo'; t.appendChild(velo);
  gsap.timeline({ scrollTrigger: { trigger: tarjetas[i + 1], start: 'top bottom', end: 'top 14%', scrub: 0.4 } })
    .to(t, { scale: 0.88, rotationX: 12, ease: 'none' }, 0)
    .to(velo, { opacity: 0.55, ease: 'none' }, 0);
});
gsap.from('.revision .filtro', { y: -46, ease: 'none', scrollTrigger: { trigger: '.tarjeta-revision', start: 'top 85%', end: 'top 25%', scrub: true } });
gsap.from('.tarjeta-plano:not(.tarjeta-revision) .conducto', { strokeDasharray: 900, strokeDashoffset: 900, ease: 'none', scrollTrigger: { trigger: '.tarjeta-plano', start: 'top 80%', end: 'top 20%', scrub: true } });

// ---------- 4 · Imagen que se expande ----------
const titExp = SplitText.create('#expande-tit', { type: 'lines', mask: 'lines' });
gsap.timeline({ scrollTrigger: { trigger: '#expande', start: 'top top', end: 'bottom bottom', scrub: 0.4 } })
  .fromTo('#marco', { clipPath: movil() ? 'inset(26% 12% 26% 12% round 14px)' : 'inset(24% 30% 24% 30% round 16px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'power2.inOut', duration: 1 })
  .to('#marco img', { scale: 1, ease: 'power2.out', duration: 1 }, 0)
  .from(titExp.lines, { yPercent: 110, stagger: 0.1, duration: 0.35, ease: 'power3.out' }, 0.6);

// pasos del método: el filete superior se dibuja de izquierda a derecha
gsap.utils.toArray('.pasos li').forEach((li, i) => {
  gsap.from(li, { clipPath: 'inset(0 100% 0 0)', duration: 1.1, ease: 'expo.out', delay: (i % 2) * 0.12, scrollTrigger: { trigger: li, start: 'top 88%' } });
});

// ---------- 5 · Formulario de reserva ----------
const form = document.getElementById('formulario');
const tel = document.getElementById('tel');
const error = document.getElementById('error');
const enviar = document.getElementById('enviar');
const hecho = document.getElementById('hecho');
const hechoTexto = document.getElementById('hecho-texto');
const confirmar = () => {
  const d = new FormData(form);
  enviar.hidden = true; hecho.hidden = false;
  hechoTexto.textContent = `Sensores para un ${String(d.get('tipo')).toLowerCase()} en ${d.get('zona')}, semana del ${d.get('semana')}. Te llamamos hoy para fijar la hora de la visita.`;
};
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const valido = tel.value.replace(/\D/g, '').length >= 9;
  error.hidden = valido; tel.setAttribute('aria-invalid', String(!valido));
  if (!valido) { tel.focus(); return; }
  enviar.disabled = true; enviar.textContent = 'Reservando…';
  setTimeout(confirmar, 900);
});
tel.addEventListener('input', () => { if (!error.hidden && tel.value.replace(/\D/g, '').length >= 9) { error.hidden = true; tel.removeAttribute('aria-invalid'); } });

// estados para el vídeo: ?estado=enviada | error
const estado = params.get('estado');
if (estado === 'enviada') { tel.value = '600 000 000'; confirmar(); }
if (estado === 'error') { error.hidden = false; tel.setAttribute('aria-invalid', 'true'); }

addEventListener('load', () => ScrollTrigger.refresh());
