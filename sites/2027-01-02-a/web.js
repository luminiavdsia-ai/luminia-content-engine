import { crearCinta } from './cinta.js';
import { crearMonturas } from './monturas.js';
gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, movil = matchMedia('(max-width: 860px)').matches, grabando = navigator.webdriver;

// En grabación el script mueve el scroll: sin Lenis y sin suavizado añadido.
let lenis; const scrub = grabando ? true : .3;
if (!grabando && !quieto && !movil) { lenis = new Lenis({ lerp: .08, wheelMultiplier: 1.3 }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
$$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => { const d = $(a.getAttribute('href')); if (!d) return; e.preventDefault(); lenis ? lenis.scrollTo(d, { duration: 1.6 }) : d.scrollIntoView(); }));

await Promise.all(['800 100px', '600 100px', '400 18px'].map((f) => document.fonts.load(`${f} "Pathway Extreme"`, 'móvil 40'))).catch(() => {});

/* ---------- reglas impresas ---------- */
const NS = 'http://www.w3.org/2000/svg';
function regla(svg, desde, hasta, cm, { alto, num, abajo }) {
  let t = ''; const r = (x, y, w, h, f) => { t += `<rect x="${x}" y="${y}" width="${w}" height="${h}"${f ? ` fill="${f}"` : ''}/>`; };
  for (let m = desde * 10; m <= hasta * 10; m++) { const x = (m - desde * 10) / 10 * cm; r(x - 1, 0, m % 10 ? 1.5 : 2.5, alto * (m % 10 === 0 ? 1 : m % 5 === 0 ? .58 : .36)); }
  const txt = (x, y, s, f, w, c) => { t += `<text x="${x}" y="${y}" font-size="${s}" text-anchor="end" font-weight="${w}"${c ? ` fill="${c}"` : ''}>${f}</text>`; };
  for (let n = desde + 1; n <= hasta; n++) { const x = (n - desde) * cm; if (n % 10 === 0) { r(x - num * 1.72, alto * .46, num * 1.72, num * 1.16); txt(x - num * .18, alto * .46 + num * .94, num, n, 800, '#FFCB05'); } else txt(x - 5, alto * .46 + num * .9, num * .86, n, 600); }
  if (abajo) for (const d of [5, 4.5, 4, 3.5, 3.25, 3, 2.75, 2.5, 2.25, 2, 1.75, 1.5, 1.25, 1]) { const x = (100 / d - desde) * cm; r(x - 1, abajo - 20, 2.5, 20); txt(x - 7, abajo - 7, 15, `${String(d).replace('.', ',')} D`, 600); }
  svg.innerHTML = t;
}
const reglas = () => $$('.regla').forEach((s) => { const c = movil ? 48 : 72; regla(s, 0, Math.ceil(innerWidth / c) + 1, c, { alto: movil ? 38 : 50, num: movil ? 19 : 25 }); });
reglas(); addEventListener('resize', reglas);

/* ---------- hero: la cinta ---------- */
const P = movil ? { dist: 14, ini: 22, oyI: -.3, oy: -.3, ret: 4.1, retI: 5.4, oxI: 0 } : { dist: 20.5, ini: 30, oyI: -.27, oy: -.3, ret: 4.3, retI: 5.2, oxI: .13 };
const est = { L: 16, G: 16, intro: 1, roll: .95, comba: 0, ola: 0, fase: 0, foco: 16 - P.retI, dist: P.ini, yaw: .6, pitch: .06, ox: P.oxI, oy: P.oyI, gira: 0, centro: 0 };
let sucio = true, cinta; const enHero = () => $('#inicio').getBoundingClientRect().bottom > 0;
try { cinta = crearCinta($('#lienzo'), est, movil); } catch (e) { console.warn('Sin 3D', e.message); $('#lienzo').remove(); document.documentElement.classList.add('quieto'); }
gsap.ticker.add(() => { if (sucio && cinta && enHero()) { sucio = false; cinta.dibujar(); } });
addEventListener('resize', () => { sucio = true; sucioM = true; });
const marca = $('.marcador b'); let ultimo;
const pintar = () => { sucio = true; const n = Math.round(est.L); if (n !== ultimo) { ultimo = n; marca.textContent = n; } };
const conMovimiento = !quieto && cinta;
if (!conMovimiento) { document.documentElement.classList.add('quieto'); $('.metros b').textContent = 40; }

if (conMovimiento) {
  if (scrollY < 10) { est.intro = 0; gsap.to(est, { intro: 1, duration: 1.3, delay: .25, ease: 'expo.out', onUpdate: () => { sucio = true; } }); gsap.from('#inicio h1 span', { clipPath: 'inset(0 100% -20% 0)', duration: 1.2, ease: 'expo.out', stagger: .1, clearProps: 'clipPath' }); }
  const tl = gsap.timeline({ defaults: { ease: 'none' }, onUpdate: pintar, scrollTrigger: { trigger: '#inicio', start: 'top top', end: 'bottom bottom', scrub } });
  const ir = (L, t, d, mas = {}) => tl.to(est, { L, G: L, foco: L - P.ret, duration: d, ease: 'power2.inOut', ...mas }, t);
  tl.to('#inicio h1 span:nth-child(1)', { xPercent: -130, duration: 8, ease: 'power2.in' }, 0).to('#inicio h1 span:nth-child(2)', { xPercent: -115, duration: 9, ease: 'power2.in' }, 0)
    .to('.entrada', { autoAlpha: 0, duration: 3 }, 0)
    .set('.marcador', { visibility: 'visible' }, 8.4).fromTo('.marcador', { clipPath: 'inset(0 0 100% 0)', yPercent: 30 }, { clipPath: 'inset(0 0 -10% 0)', yPercent: 0, duration: 4, ease: 'power3.out' }, 8.4);
  const sitios = [25, 33, 40, 62, 80], li = $$('.paradas li'); let t = 1;
  sitios.forEach((L, i) => {
    const d = i ? (L - sitios[i - 1] > 10 ? 11 : 7) : 10;
    ir(L, t, d, i ? { yaw: .6 + (i % 2 ? .1 : -.04) } : { dist: P.dist, oy: P.oy, ox: 0 });
    t += d;
    tl.set(li[i], { visibility: 'visible' }, t - 2).fromTo($('h2', li[i]), { clipPath: 'inset(0 100% -20% 0)' }, { clipPath: 'inset(0 0% -20% 0)', duration: 2.4, ease: 'power3.out' }, t - 2)
      .fromTo($('p', li[i]), { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.6 }, t - 1);
    t += 7; tl.to(li[i], { autoAlpha: 0, duration: 1.4 }, t - 1.2);
  });
  // se tensa, se suelta y vuelve de un latigazo; el gancho llega el último
  tl.to(est, { comba: .012, dist: P.dist * 1.55, foco: 80 - P.ret * 1.5, duration: 6, ease: 'power2.inOut' }, t)
    .to(est, { L: 0, duration: 10, ease: 'power1.in' }, t + 6).to(est, { ola: .42, comba: 0, duration: 4, ease: 'power1.out' }, t + 6).to(est, { ola: .12, duration: 4, ease: 'power1.in' }, t + 11).to(est, { fase: 9, duration: 9 }, t + 6)
    .to('.marcador', { clipPath: 'inset(0 0 100% 0)', duration: 2, ease: 'power2.in' }, t + 14.6)
    .to(est, { yaw: Math.PI / 2, pitch: 0, centro: 1, foco: 80, oy: movil ? -.12 : -.22, dist: movil ? 19 : 29, duration: 7, ease: 'power2.inOut' }, t + 14.5)
    .set('.pregunta', { visibility: 'visible' }, t + 17).fromTo('.pregunta .grande', { clipPath: 'inset(0 100% -20% 0)' }, { clipPath: 'inset(0 0% -20% 0)', duration: 5, ease: 'power3.out' }, t + 17)
    .fromTo('.pregunta .boton', { autoAlpha: 0 }, { autoAlpha: 1, duration: 2 }, t + 21).to({}, { duration: 5 });

  /* ---------- de seis metros a dos palmos: crece como crece de verdad, en proporción a 1/distancia ---------- */
  const m = { d: 600 }, aqui = $('.aqui span'), cifra = $('.metros b');
  const acercar = () => { aqui.style.transform = `translateY(8%) scale(${40 / m.d})`; cifra.textContent = Math.round(m.d); };
  acercar();
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.lejos', start: 'top 35%', end: 'bottom bottom', scrub } })
    .to({}, { duration: 3 }).to(m, { d: 40, duration: 12, ease: 'power3.out', onUpdate: acercar }, 3)
    .to('#medir .f1', { autoAlpha: 0, duration: 1.2 }, 5).set('#medir .f2', { visibility: 'visible' }, 6.4).fromTo('#medir .f2', { clipPath: 'inset(0 100% -20% 0)' }, { clipPath: 'inset(0 0% -20% 0)', duration: 2, ease: 'power3.out' }, 6.4).to({}, { duration: 2.5 });
  $$('.cota').forEach((c) => { const n = +c.style.getPropertyValue('--m'), b = $('b', c), o = { n: 0 }; gsap.timeline({ scrollTrigger: { trigger: c, start: 'top 92%', end: 'top 50%', scrub } }).fromTo($('i', c), { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', ease: 'none' }, 0).fromTo(b, { x: () => -$('i', c).offsetWidth }, { x: 0, ease: 'none' }, 0).fromTo(o, { n: 0 }, { n, ease: 'none', onUpdate: () => { b.textContent = `${Math.round(o.n)} min`; } }, 0); });
  gsap.fromTo('.gigante span', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', ease: 'none', scrollTrigger: { trigger: '.gigante', start: 'top 95%', end: movil ? 'top 55%' : 'top 45%', scrub } });
}

/* ---------- monturas que cambian de forma ---------- */
let sucioM = true, mont; const em = { f: 0, ry: -.35, rx: .04, y: movil ? .2 : -1.1, ancho: movil ? 17 : 32 };
try { mont = crearMonturas($('#montura'), em); } catch { $('#montura').remove(); }
const cal = $('#cal'), pue = $('#pue'), cerca = () => { const r = $('#monturas').getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; };
gsap.ticker.add(() => { if (sucioM && mont && cerca()) { sucioM = false; mont.dibujar(); const k = mont.medida(); cal.textContent = Math.round(k.calibre); pue.textContent = Math.round(k.puente); } });
if (conMovimiento) {
  const nom = $$('.nombres li'), uso = $$('.usos p');
  const tm = gsap.timeline({ defaults: { ease: 'power2.inOut' }, onUpdate: () => { sucioM = true; }, scrollTrigger: { trigger: '#monturas', start: 'top 60%', end: 'bottom bottom', scrub } });
  tm.to(em, { ry: .12, duration: 5, ease: 'power2.out' }, 0);
  for (let i = 0; i < 3; i++) {
    const t = 6 + i * 8;
    tm.to(em, { f: i + 1, duration: 4 }, t).to(em, { ry: i % 2 ? .28 : -.3, rx: i === 2 ? .16 : .05, duration: 6 }, t)
      .to(nom[i], { xPercent: -110, duration: 3, ease: 'power2.in' }, t).set(nom[i + 1], { visibility: 'visible' }, t + 1.6).fromTo(nom[i + 1], { xPercent: 110 }, { xPercent: 0, duration: 3.4, ease: 'power3.out' }, t + 1.6)
      .to(uso[i], { autoAlpha: 0, duration: 1.2 }, t).fromTo(uso[i + 1], { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.4 }, t + 3);
  }
  tm.to({}, { duration: 3 });
}

/* ---------- reserva: la cinta que se arrastra ---------- */
const form = $('#reserva form'), rango = $('#distancia'), tira = $('#tira'), dib = $('svg', tira), aro = $('.aro b'), que = $('#que'), dio = $('#dio'), enviar = $('#enviar');
const CM = movil ? 44 : 64, pos = { v: 40 }; let tocado = false;
regla(dib, 15, 105, CM, { alto: movil ? 44 : 54, num: movil ? 20 : 26, abajo: movil ? 144 : 168 });
const USOS = [[29, 'Una aguja, un reloj, las uñas'], [36, 'El móvil en la mano'], [46, 'Un libro, la carta, el punto'], [56, 'La tabla de cortar, un plano'], [70, 'La pantalla del ordenador'], [86, 'El atril, el segundo monitor'], [100, 'El caballete, el mostrador']];
let anterior;
function poner(v, fijar) {
  pos.v = Math.max(20, Math.min(100, v)); dib.style.transform = `translate3d(${-(pos.v - 15) * CM}px,0,0)`;
  const n = Math.round(pos.v); if (n !== anterior) { anterior = n; aro.textContent = n; rango.value = n; rango.setAttribute('aria-valuetext', `${n} centímetros`); que.textContent = USOS.find((u) => n <= u[0])[1]; dio.textContent = `A ${n} cm, el ojo enfoca ${(100 / n).toLocaleString('es-ES', { maximumFractionDigits: 1 })} dioptrías`; enviar.textContent = `Pedir medición a ${n} cm`; }
}
const llevar = (v, d = .5) => gsap.to(pos, { v: Math.max(20, Math.min(100, v)), duration: quieto ? 0 : d, ease: 'power3.out', overwrite: true, onUpdate: () => poner(pos.v) });
poner(40);
if (conMovimiento) { const e = { v: 24 }; gsap.to(e, { v: 40, ease: 'power1.out', onUpdate: () => { if (!tocado) poner(e.v); }, scrollTrigger: { trigger: '.medidor', start: 'top 100%', end: 'top 35%', scrub } }); }
let x0, v0, xa, ta, vel = 0;
tira.addEventListener('pointerdown', (e) => { tocado = true; gsap.killTweensOf(pos); tira.setPointerCapture(e.pointerId); x0 = xa = e.clientX; v0 = pos.v; ta = e.timeStamp; vel = 0; });
tira.addEventListener('pointermove', (e) => { if (x0 === undefined) return; const dt = e.timeStamp - ta; if (dt > 0) vel = vel * .6 + (e.clientX - xa) / dt * .4; xa = e.clientX; ta = e.timeStamp; poner(v0 - (e.clientX - x0) / CM); });
const soltar = () => { if (x0 === undefined) return; x0 = undefined; llevar(Math.round(pos.v - vel * 180 / CM), .7); };
tira.addEventListener('pointerup', soltar); tira.addEventListener('pointercancel', soltar);
rango.addEventListener('input', () => { tocado = true; llevar(+rango.value, .25); });
$('#menos').onclick = () => { tocado = true; llevar(anterior - 1, .3); }; $('#mas').onclick = () => { tocado = true; llevar(anterior + 1, .3); };

const campos = [['nombre', (v) => v.trim().length > 1, 'Escribe tu nombre para apuntar la cita'], ['telefono', (v) => v.replace(/\D/g, '').length >= 9, 'Escribe un teléfono de nueve cifras']];
const avisar = (id, t) => { const i = $('#' + id); t ? i.setAttribute('aria-invalid', 'true') : i.removeAttribute('aria-invalid'); $('#e-' + id).textContent = t; };
campos.forEach(([id]) => $('#' + id).addEventListener('input', () => avisar(id, '')));
form.addEventListener('submit', (e) => {
  e.preventDefault(); const mal = campos.filter(([id, ok, t]) => { const f = !ok($('#' + id).value); avisar(id, f ? t : ''); return f; });
  if (mal.length) { $('#' + mal[0][0]).focus(); return; }
  const n = form.nombre.value.trim(), h = $('.hecho'); form.classList.add('hecha'); h.hidden = false;
  $('.grande', h).textContent = `Nos vemos el ${form.dia.value}`;
  $('.resumen', h).textContent = `${n}, te esperamos ${form.donde.value === 'en tu sitio' ? 'en tu sitio: te llamamos para la dirección' : 'en el taller de Santa Catalina'} a las ${form.hora.value}. Empezaremos la medición a ${anterior} cm.`;
  ScrollTrigger.refresh(); h.focus({ preventScroll: true }); const yh = scrollY + h.getBoundingClientRect().bottom - innerHeight + (movil ? 110 : 90); lenis ? (lenis.resize(), lenis.scrollTo(yh, { immediate: true })) : scrollTo({ top: yh, behavior: 'instant' });
});
$('#cambiar').onclick = () => { form.classList.remove('hecha'); $('.hecho').hidden = true; ScrollTrigger.refresh(); $('#nombre').focus({ preventScroll: true }); };

/* ---------- cabecera y barra ---------- */
const cab = $('#cabecera'), barra = $('#barra'); let ant = scrollY;
const mirar = () => {
  const y = scrollY; if (Math.abs(y - ant) > 4) { cab.classList.toggle('fuera', y > ant && y > 120); ant = y; }
  // al volver hacia arriba la cabecera toma el color de la sección para no pisar los títulos
  const bajo = $$('main > section, #pie').find((s) => { const b = s.getBoundingClientRect(); return b.top <= 40 && b.bottom > 40; });
  cab.style.backgroundColor = y > 120 && bajo && bajo.id !== 'inicio' ? getComputedStyle(bajo).backgroundColor : 'transparent';
  const r = $('#reserva').getBoundingClientRect(); cab.classList.toggle('clara', r.top < 40 && r.bottom > 40); barra.classList.toggle('fuera', r.top < innerHeight * .6 && r.bottom > innerHeight * .5);
};
addEventListener('scroll', mirar, { passive: true }); mirar();
