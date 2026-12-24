import { crearTicket, FOCOS, RESUMEN, BLANCO } from './ticket.js';
gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const movil = matchMedia('(max-width: 760px)').matches;

// Lenis solo en navegación normal: en las grabaciones el script ya suaviza el scroll.
let lenis;
if (!navigator.webdriver && !quieto && !movil) {
  lenis = new Lenis({ lerp: .08, wheelMultiplier: 1.2 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
}
$$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
  const d = $(a.getAttribute('href')); if (!d) return; e.preventDefault();
  lenis ? lenis.scrollTo(d, { duration: 1.6 }) : d.scrollIntoView();
}));

await Promise.all(['560px "Special Gothic Condensed One"', '600 100px "Sometype Mono"', '700 100px "Sometype Mono"', '400 18px "Special Gothic"'].map((f) => document.fonts.load(f, 'Renglón €'))).catch(() => {});

/* ---------- hero ---------- */
const ini = movil ? { foco: .62, d: 5.3, cx: .1, cy: -.42, ry: -.3, rz: .05 } : { foco: .72, d: 3.75, cx: .46, cy: -.02, ry: -.36, rz: .05 };
const est = { ...ini, rx: -.04, rizo: .95, onda: 1, plano: 0, m: [0, 0, 0, 0, 0] };
let sucio = true, ticket;
try { ticket = crearTicket($('#lienzo'), est, movil); } catch { $('#lienzo').remove(); }
const pintar = () => { sucio = true; };
gsap.ticker.add(() => { if (sucio && ticket) { sucio = false; ticket.dibujar(); } });
addEventListener('resize', pintar);

if (!quieto) {
  const cerca = movil ? { d: 4.35, cx: 0, cy: .36, ry: -.1, rz: .02 } : { d: 2.55, cx: .44, cy: 0, ry: -.26, rz: .035 };
  const tl = gsap.timeline({ defaults: { ease: 'none' }, onUpdate: pintar, scrollTrigger: { trigger: '#inicio', start: 'top top', end: 'bottom bottom', scrub: .3 } });
  // el titular se recoge línea a línea, como papel que vuelve al rollo
  tl.to('#inicio h1 span', { scaleY: 0, duration: 7, ease: 'power2.in', stagger: 1.6 }, 1)
    .to('.entrada', { autoAlpha: 0, duration: 3 }, 1)
    .to(est, { ...cerca, rizo: 3, foco: FOCOS[0], duration: 15, ease: 'power1.inOut' }, 0);
  const D = 13, f = 13 + 5 * D;
  // en móvil el papel sale por una ranura y el texto va debajo
  if (movil) tl.fromTo('.cambios', { yPercent: 101 }, { yPercent: 0, duration: 4, ease: 'power2.out' }, 9).to('.cambios', { yPercent: 101, duration: 4, ease: 'power2.in' }, f);
  $$('.cambios li').forEach((li, i) => {
    const t = 13 + i * D, [v, n, p] = [$('del', li), $('ins', li), $('p', li)];
    if (i) tl.to(est, { foco: FOCOS[i], ry: cerca.ry * (i % 2 ? .55 : 1), duration: 5, ease: 'power2.inOut' }, t - 1);
    tl.set(li, { visibility: 'visible' }, t)
      .fromTo(v, { scaleY: 0, transformOrigin: '0 100%' }, { scaleY: 1, duration: 2.6, ease: 'power3.out' }, t)
      .to(est.m, { [i]: 1, duration: 5 }, t + 4)
      .set(v, { transformOrigin: '0 0' }, t + 6)
      .to(v, { scaleY: 0, duration: 1.8, ease: 'power2.in' }, t + 6)
      .fromTo(n, { scaleY: 0 }, { scaleY: 1, duration: 2.6, ease: 'power3.out' }, t + 7.2)
      .fromTo(p, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1.6, ease: 'power2.out' }, t + 7.8)
      .to(p, { autoAlpha: 0, duration: 1 }, t + D - 1)
      .to(n, { scaleY: 0, transformOrigin: '0 0', duration: 1.6, ease: 'power2.in' }, t + D - 1)
      .set(li, { visibility: 'hidden' }, t + D + .7);
  });
  tl.to(est, { foco: RESUMEN, d: movil ? 5 : 2.9, cx: 0, cy: 0, ry: 0, rz: 0, rx: 0, duration: 9, ease: 'power2.inOut' }, f)
    .to(est, { foco: BLANCO, onda: 0, d: .5, duration: 8, ease: 'power2.in' }, f + 9)
    .to(est, { plano: 1, duration: 3 }, f + 13.5).to({}, { duration: 9 });
  if (scrollY < 10) gsap.from('#inicio h1 span', { scaleY: 0, transformOrigin: '0 100%', duration: 1.1, ease: 'expo.out', stagger: .09, onComplete: () => ScrollTrigger.update(), immediateRender: false });

  /* ---------- método: la tira corre en horizontal ---------- */
  const pista = $('.pista'), largo = () => pista.scrollWidth - innerWidth;
  const mover = gsap.to(pista, { x: () => -largo(), ease: 'none', scrollTrigger: { trigger: '#metodo', pin: true, start: 'top top', end: () => '+=' + largo(), scrub: .3, invalidateOnRefresh: true } });
  $$('.paso').forEach((p) => {
    const c = { trigger: p, containerAnimation: mover };
    gsap.fromTo($('h3', p), { scaleY: .12 }, { scaleY: 1, ease: 'power2.out', scrollTrigger: { ...c, start: 'left 96%', end: 'left 30%', scrub: true } });
    gsap.fromTo($('img', p), { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', ease: 'steps(26)', scrollTrigger: { trigger: $('img', p), containerAnimation: mover, start: 'left 88%', end: 'left 34%', scrub: true } });
  });

  /* ---------- motivos: palabras sobre un rodillo ---------- */
  const pal = $$('.rodillo li'), det = $$('.detalle p'), n = pal.length, PASO = .5;
  const girar = (p) => {
    const x = p * (n - 1), b = Math.floor(x), t = x - b, q = b + (t < .5 ? 8 * t ** 4 : 1 - 8 * (1 - t) ** 4);
    const alto = pal[0].offsetHeight, R = alto / PASO * .98;
    pal.forEach((el, i) => {
      const a = (i - q) * PASO, c = Math.cos(a), v = Math.abs(a) < 1.5;
      el.style.visibility = v ? 'visible' : 'hidden';
      if (v) { el.style.transform = `translate3d(0,${(Math.sin(a) * R).toFixed(2)}px,0) scaleY(${c.toFixed(4)})`; const k = Math.min(1, Math.abs(i - q)); el.style.color = `color-mix(in srgb, #F5F6F8 ${Math.round((1 - k) * 100)}%, #45424F)`; }
      const o = Math.max(0, 1 - Math.abs(i - q) * 3); det[i].style.opacity = o; det[i].style.visibility = o ? 'visible' : 'hidden';
    });
  };
  ScrollTrigger.create({ trigger: '#motivos', start: 'top top', end: 'bottom bottom', onUpdate: (s) => girar(s.progress), onRefresh: (s) => girar(s.progress) });
  girar(0);

  /* ---------- cuenta, resguardo y pie ---------- */
  gsap.fromTo('.todo', { '--m': 0 }, { '--m': 1, ease: 'none', scrollTrigger: { trigger: '.todo', start: 'top 82%', end: 'top 50%', scrub: .3 } });
  gsap.fromTo('.ranura', { yPercent: 88 }, { yPercent: 0, ease: 'steps(16)', scrollTrigger: { trigger: movil ? '#reserva form' : '#reserva', start: movil ? 'bottom bottom' : 'top 60%', end: movil ? 'bottom 45%' : 'top top', scrub: .3 } });
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#pie', start: 'top 80%', end: 'bottom bottom', scrub: .3 } })
    .fromTo('.raya', { scaleX: .05 }, { scaleX: 1, duration: 5, ease: 'power2.inOut' })
    .fromTo('#pie h2 span', { scaleY: 0 }, { scaleY: 1, duration: 3, stagger: .8, ease: 'power3.out' }, 3)
    .fromTo('.datos', { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.2 }, 5.6).to({}, { duration: 1 });
} else {
  $$('.rodillo li').forEach((e) => { e.style.cssText = 'position:static;margin:0'; }); $('.rodillo').style.cssText = 'position:static;padding:160px 20px 40px';
  $('#motivos .fijo').style.height = 'auto'; $$('.detalle p').forEach((e) => { e.style.cssText = 'position:static;transform:none;visibility:visible;padding:8px 20px;width:auto'; });
}

/* ---------- cabecera y barra ---------- */
const cab = $('#cabecera'), barra = $('#barra'); let ant = scrollY;
const mirar = () => {
  const y = scrollY; if (Math.abs(y - ant) > 4) { cab.classList.toggle('fuera', y > ant && y > 80); ant = y; }
  const m = $('#motivos').getBoundingClientRect(); cab.classList.toggle('oscura', m.top < 40 && m.bottom > 40);
  const s = $('#reserva').getBoundingClientRect(); barra.classList.toggle('fuera', s.top < innerHeight * .7 && s.bottom > innerHeight * .4);
};
addEventListener('scroll', mirar, { passive: true }); mirar();

/* ---------- reserva ---------- */
const form = $('#reserva form'), r = (k) => $(`[data-r="${k}"]`), aviso = $('.aviso'), enviar = $('#enviar');
const copiar = () => {
  const q = form.querySelector('[name=que]:checked');
  r('dia').textContent = form.dia.value; r('hora').textContent = form.hora.value; r('que').textContent = q.value; r('precio').textContent = q.dataset.precio + ' €';
  r('nombre').textContent = form.nombre.value.trim() || 'Tu nombre';
};
form.addEventListener('input', (e) => { copiar(); e.target.removeAttribute('aria-invalid'); $('#reserva').classList.remove('hecha'); enviar.textContent = 'Reservar lectura'; aviso.textContent = ''; });
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const mal = [[form.nombre, form.nombre.value.trim().length > 1, 'Escribe tu nombre para ponerlo en la cita.'], [form.telefono, form.telefono.value.replace(/\D/g, '').length >= 9, 'Escribe un teléfono de nueve cifras para poder avisarte.']].filter((c) => !c[1]);
  if (mal.length) { mal.forEach((c) => c[0].setAttribute('aria-invalid', 'true')); aviso.textContent = mal[0][2]; mal[0][0].focus(); return; }
  $('#reserva').classList.add('hecha'); enviar.textContent = 'Cita guardada'; aviso.textContent = `${form.dia.value} de enero a las ${form.hora.value}. Ve juntando los tickets.`;
  if (movil) $('.resguardo').scrollIntoView({ block: 'end', behavior: quieto ? 'auto' : 'smooth' });
});
copiar();
ScrollTrigger.refresh(); window.__listo = true;
