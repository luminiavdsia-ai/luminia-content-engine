// Garita · movimiento. GSAP + ScrollTrigger + SplitText; Lenis solo fuera del modo grabación.
gsap.registerPlugin(ScrollTrigger, SplitText);
const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
const movil = matchMedia('(max-width: 820px)').matches;

if (!navigator.webdriver && !reducido) {
  const lenis = new Lenis({ lerp: 0.08, wheelMultiplier: 1.4 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (id.length > 1) { e.preventDefault(); lenis.scrollTo(id, { offset: -56 }); }
  }));
}

/* ---------- 1 · persiana de lamas ---------- */
const contLamas = document.getElementById('lamas');
const N = movil ? 16 : 22;
const lamas = [];
const base = [], intro = [], toque = [];
for (let i = 0; i < N; i++) {
  const d = document.createElement('div');
  d.className = 'lama';
  contLamas.appendChild(d);
  lamas.push(d); base.push(0); intro.push(0); toque.push(0);
}
const dibujarLamas = () => {
  for (let i = 0; i < N; i++) {
    const a = base[i] + intro[i] + toque[i];
    lamas[i].style.transform = `rotateX(${a.toFixed(2)}deg)`;
    lamas[i].style.setProperty('--s', Math.min(0.6, Math.abs(a) / 150).toFixed(3));
  }
};
dibujarLamas();

if (!reducido) {
  // Al cargar, la persiana se cierra en cascada: un vistazo a las azoteas y se baja
  const lineas = document.querySelectorAll('.titular .linea > span');
  const estado = { k: 1 };
  gsap.timeline({ delay: 0.15 })
    .to(estado, { k: 0, duration: 1.5, ease: 'power3.inOut', onUpdate: () => {
      for (let i = 0; i < N; i++) {
        const local = gsap.utils.clamp(0, 1, estado.k * 1.6 - (i / N) * 0.6);
        intro[i] = local * 70;
      }
      dibujarLamas();
    } })
    .from(lineas, { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.12 }, 0.7)
    .from('.portada-pie', { autoAlpha: 0, y: 24, duration: 0.8, ease: 'power3.out' }, 1.1);
  for (let i = 0; i < N; i++) intro[i] = 70;
  dibujarLamas();

  // Con el scroll, cada lama gira desde arriba hasta quedar casi de canto
  const prog = { p: 0 };
  const tl = gsap.timeline({ scrollTrigger: { trigger: '#persiana', start: 'top top', end: 'bottom bottom', scrub: 0.3 } });
  tl.to('.titular .linea > span', { yPercent: -112, ease: 'power2.in', duration: 0.14, stagger: 0.03 }, 0)
    .to('.portada-pie', { autoAlpha: 0, y: -30, ease: 'power2.in', duration: 0.12 }, 0.02)
    .to(prog, { p: 1, ease: 'none', duration: 0.66, onUpdate: () => {
      for (let i = 0; i < N; i++) {
        const local = gsap.utils.clamp(0, 1, (prog.p - (i / N) * 0.45) / 0.55);
        base[i] = gsap.parseEase('power2.inOut')(local) * 86;
      }
      dibujarLamas();
    } }, 0.025)
    .fromTo('.vista img', { scale: 1.18 }, { scale: 1, ease: 'power1.out', duration: 0.9 }, 0.05)
    .to('#lamas', { autoAlpha: 0, duration: 0.1, ease: 'none' }, 0.78)
    .to('#vistaNota', { autoAlpha: 1, y: 0, duration: 0.1, ease: 'power2.out' }, 0.8)
    .from('#vistaNota', { y: 24, duration: 0.1, ease: 'power2.out' }, 0.8)
    .to({}, { duration: 0.1 });

  // En escritorio, las lamas cercanas al cursor se inclinan un poco, como al empujarlas con la mano
  if (!movil) {
    const objetivo = new Array(N).fill(0);
    let dentro = false;
    const fijo = document.querySelector('.persiana-fijo');
    fijo.addEventListener('pointermove', (e) => {
      dentro = true;
      const r = fijo.getBoundingClientRect();
      const y = (e.clientY - r.top) / r.height;
      for (let i = 0; i < N; i++) {
        const d = Math.abs((i + 0.5) / N - y);
        objetivo[i] = Math.max(0, 1 - d * 9) * 28;
      }
    });
    fijo.addEventListener('pointerleave', () => { dentro = false; objetivo.fill(0); });
    gsap.ticker.add(() => {
      let cambio = false;
      for (let i = 0; i < N; i++) {
        const v = toque[i] + (objetivo[i] - toque[i]) * 0.09;
        if (Math.abs(v - toque[i]) > 0.01) cambio = true;
        toque[i] = v;
      }
      if (cambio || dentro) dibujarLamas();
    });
  }
} else {
  document.getElementById('vistaNota').style.opacity = 1;
}

/* ---------- marquesina: avanza con el scroll, no sola ---------- */
if (!reducido) gsap.fromTo('.marquesina-pista', { xPercent: 0 }, { xPercent: -30, ease: 'none', scrollTrigger: { trigger: '.marquesina', start: 'top bottom', end: 'bottom top', scrub: 0.3 } });

/* ---------- 2 · escalera que se dibuja ---------- */
const trazo = document.getElementById('trazo');
const maleta = document.getElementById('maleta');
const contador = document.getElementById('escalones');
const pasos = ['paso1', 'paso2', 'paso3'].map((id) => document.getElementById(id));
const L = trazo.getTotalLength();
trazo.style.strokeDasharray = L;
const pintarEscalera = (p) => {
  trazo.style.strokeDashoffset = L * (1 - p);
  const pt = trazo.getPointAtLength(L * p);
  maleta.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
  contador.textContent = Math.round(p * 72);
  const activo = p < 0.34 ? 0 : p < 0.68 ? 1 : 2;
  pasos.forEach((li, i) => li.classList.toggle('activo', i === activo));
};
if (reducido) pintarEscalera(1);
else {
  pintarEscalera(0);
  ScrollTrigger.create({ trigger: '#porteo', start: 'top top', end: 'bottom bottom', scrub: 0.3,
    onUpdate: (s) => pintarEscalera(gsap.utils.clamp(0, 1, s.progress / 0.9)) });
}

/* ---------- 3 · áticos en horizontal ---------- */
const pista = document.getElementById('pista');
if (!reducido) {
  const mover = gsap.to(pista, { x: () => -(pista.scrollWidth - innerWidth), ease: 'none',
    scrollTrigger: { trigger: '#aticos', pin: true, start: () => `top ${document.querySelector('.cabecera').offsetHeight}px`, end: () => '+=' + (pista.scrollWidth - innerWidth), scrub: 0.3, invalidateOnRefresh: true } });
  document.querySelectorAll('.atico-foto img').forEach((img) => {
    gsap.fromTo(img, { xPercent: -7 }, { xPercent: 7, ease: 'none', scrollTrigger: { trigger: img.closest('.atico'), containerAnimation: mover, start: 'left right', end: 'right left', scrub: true } });
  });
  const titulo = SplitText.create('#aticos-titulo', { type: 'words,chars' });
  gsap.from(titulo.chars, { autoAlpha: 0, filter: 'blur(10px)', duration: 0.8, ease: 'power2.out', stagger: { each: 0.03, from: 'random' }, scrollTrigger: { trigger: '#aticos', start: 'top 70%' } });
} else {
  pista.style.flexDirection = 'column'; pista.style.height = 'auto'; pista.style.width = 'auto';
}

/* ---------- 4 · precio claro ---------- */
if (!reducido) {
  gsap.to('.claro-foto', { clipPath: 'inset(0% 0 0% 0)', ease: 'power2.inOut', scrollTrigger: { trigger: '.claro-cabeza', start: 'top 80%', end: 'top 35%', scrub: 0.3 } });
  document.querySelectorAll('.fila').forEach((f) => {
    gsap.from(f.querySelector('.fila-dato'), { xPercent: 12, autoAlpha: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: f, start: 'top 78%' } });
  });
}

/* ---------- 5 · reserva ---------- */
const form = document.getElementById('formulario');
const llegada = document.getElementById('llegada');
const nochesNum = document.getElementById('nochesNum');
let noches = 3;
const menos = document.getElementById('menos');
const mas = document.getElementById('mas');
const ponerNoches = (n) => { noches = Math.min(14, Math.max(2, n)); nochesNum.textContent = noches; menos.disabled = noches <= 2; mas.disabled = noches >= 14; calcular(); };
menos.addEventListener('click', () => ponerNoches(noches - 1));
mas.addEventListener('click', () => ponerNoches(noches + 1));
document.querySelectorAll('.elegir').forEach((a) => a.addEventListener('click', () => {
  const r = form.querySelector(`input[name="atico"][value="${a.dataset.atico}"]`);
  if (r) { r.checked = true; calcular(); }
}));
const correo = document.getElementById('correo');
const fmt = new Intl.NumberFormat('es-ES');
const calcular = () => {
  const sel = form.querySelector('input[name="atico"]:checked');
  const total = noches * Number(sel.dataset.precio);
  document.getElementById('noches').textContent = `${noches} ${noches === 1 ? 'noche' : 'noches'}`;
  document.getElementById('aticoElegido').textContent = sel.value;
  document.getElementById('total').textContent = `${fmt.format(total)} €`;
  document.getElementById('barraTotal').textContent = `${fmt.format(total)} €`;
  document.querySelector('.barra-movil small').textContent = `${noches} noches en ${sel.value}`;
};
form.addEventListener('input', calcular);
ponerNoches(3);
const mostrarEnviado = () => {
  document.getElementById('enviado').hidden = false;
  document.getElementById('enviar').hidden = true;
};
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.value);
  document.getElementById('error').hidden = ok;
  correo.setAttribute('aria-invalid', String(!ok));
  if (!ok) { correo.focus(); return; }
  const b = document.getElementById('enviar');
  b.disabled = true; b.firstChild.textContent = 'Bloqueando fechas… ';
  setTimeout(mostrarEnviado, 900);
});
if (new URLSearchParams(location.search).get('estado') === 'enviada') { correo.value = 'nombre@correo.es'; mostrarEnviado(); }

// Barra de reserva en móvil: aparece tras la portada y se retira al llegar al formulario
const barra = document.getElementById('barraMovil');
let trasPortada = false, enReserva = false;
const barraVisible = () => barra.classList.toggle('visible', trasPortada && !enReserva);
ScrollTrigger.create({ trigger: '#porteo', start: 'top bottom', onToggle: (s) => { trasPortada = s.isActive || s.progress === 1; barraVisible(); }, end: 'max' });
ScrollTrigger.create({ trigger: '#reservar', start: 'top 70%', end: 'bottom top', onToggle: (s) => { enReserva = s.isActive; barraVisible(); } });

addEventListener('load', () => ScrollTrigger.refresh());
