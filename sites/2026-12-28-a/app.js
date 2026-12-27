import { crearArena } from './arena.js';
gsap.registerPlugin(ScrollTrigger, SplitText);
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const movil = () => innerWidth <= 760;
if (quieto) document.documentElement.classList.add('quieto');

// En grabación (navigator.webdriver) el propio script ya suaviza el scroll
let lenis = null;
if (!navigator.webdriver && !quieto && matchMedia('(pointer: fine)').matches) {
  lenis = new Lenis({ lerp: 0.08, wheelMultiplier: 1.2 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
$$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => { const d = $(a.getAttribute('href')); if (!d) return; e.preventDefault(); if (lenis) lenis.scrollTo(d, { duration: 2 }); else d.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth' }); if (d.id === 'reserva') d.querySelector('input')?.focus({ preventScroll: true }); }));

/* ---------- 1 · La arena ---------- */
{
  let arena = null;
  try { arena = crearArena($('#arena'), { dpr: Math.min(devicePixelRatio, 1.5) }); } catch (err) { console.warn('Sin WebGL2:', err.message); }
  const titular = $('#titular');
  const PASOS = 7, s = { man: 0, fr: 0, andar: 0, cam: 0, zoom: 0, iso: 0, ras: 0 };
  let g = null, visible = true;
  const medir = () => {
    const W = innerWidth, H = $('#inicio .fijo').clientHeight, m = movil();
    gsap.set(titular, { clearProps: 'transform' });
    const alto = m ? 2.9 : 2, k = H / alto; // píxeles por metro
    const x = titular.offsetLeft, y = titular.offsetTop, w = titular.offsetWidth, h = titular.offsetHeight;
    const aire = m ? 20 : 40;
    // caja lisa del titular y franja lisa de la cabecera, en metros
    const cx = (x + w / 2 - W / 2) / k, cy = -(y + h / 2 - H / 2) / k, hx = (w / 2 + aire) / k, hy = (h / 2 + aire) / k;
    const franja = (m ? 58 : 74) / k, aMundo = ([a, b, c, d]) => (m ? [b, -a, d, c] : [a, b, c, d]);
    const giro = m ? 1 : 0, paso = m ? 0.5 : 0.52, anillos = m ? 3 : 4;
    const cajaTitular = aMundo([cx, cy, hx, hy]);
    const borde = (giro ? cy + hy : cx + hx) + anillos * 0.046;
    const u0 = borde + (m ? 0.2 : 0.3), v0 = m ? 0 : -0.02;
    const pisadas = Array.from({ length: PASOS }, (_, i) => ({ u: u0 + i * paso, v: v0 + (i % 2 ? -0.095 : 0.095), lado: i % 2 ? -1 : 1, a: i === PASOS - 1 ? 0 : (i % 2 ? -0.07 : 0.07) * (1 + 0.4 * Math.sin(i * 2.1)), k: 0 }));
    const f = pisadas[PASOS - 1];
    const fin = giro ? [-f.v, f.u] : [f.u, f.v];
    const cerca = m ? 0.66 : 0.36;
    g = { W, H, alto, k, giro, cajaTitular, franja, aMundo, anillos, pisadas, fin, cerca, sube: m ? 0.135 : 0.04, ancho: (alto * W) / H };
  };
  const ss = (a, b, x) => { x = gsap.utils.clamp(0, 1, (x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const pintar = () => {
    if (!g) return;
    const { fin, alto, cerca, giro } = g;
    const a = alto * (cerca / alto) ** s.zoom;
    const cam = [fin[0] * s.cam, fin[1] * s.cam - g.sube * a * s.zoom];
    g.pisadas.forEach((p, i) => { p.k = ss(i, i + 0.75, s.andar); });
    // la franja lisa de la cabecera va con la vista y se retira hacia arriba con ella
    const cajas = [g.cajaTitular];
    if (s.fr < 1) cajas.push(g.aMundo([cam[0], cam[1] + alto / 2 + 0.5 + s.fr * (g.franja + 0.25), g.W / g.k / 2 + 0.3, 0.5 + g.franja]));
    const px = -cam[0] * g.k, py = cam[1] * g.k;
    gsap.set(titular, { x: px, y: py, autoAlpha: s.cam > 0.75 ? 0 : 1 });
    // el rastrillo recorre la vista de un lado a otro
    const eje = giro ? fin[1] : fin[0], medio = (giro ? alto : g.ancho) / 2 + 0.25;
    const ras = s.man > 0 && s.ras < 1 ? eje - medio + 2 * medio * s.ras : s.ras >= 1 ? eje + medio + 2 : -99;
    if (arena) { Object.assign(arena.e, { cam, alto: a, giro, cajas, anillos: g.anillos, pisadas: g.pisadas, iso: s.iso, isoI: PASOS - 1, rastrillo: ras, mangoV: 1.5 * (1 - s.man) }); arena.dibujar(); }
  };
  let pend = false;
  const pedir = () => { if (pend || !visible) return; pend = true; requestAnimationFrame(() => { pend = false; pintar(); }); };
  const etiquetas = () => {
    // posición de cada etiqueta en la vista ya acercada
    const k = g.H / g.cerca, c = [g.W / 2, g.H / 2 - g.sube * g.H], L = 0.262 * k;
    const punto = (l, d) => (g.giro ? [c[0] + d * L, c[1] - l * L] : [c[0] + l * L, c[1] + d * L]);
    const pon = (id, l, d, dx, dy) => { const p = punto(l, d), el = $(id); gsap.set(el, { x: p[0] + dx(el), y: p[1] + dy(el) }); };
    if (g.giro) {
      pon('#e-talon', -0.36, -0.13, (e) => -e.offsetWidth - 6, (e) => -e.offsetHeight / 2);
      pon('#e-arco', -0.08, 0.06, () => 26, (e) => -e.offsetHeight / 2);
      pon('#e-dedo', 0.43, 0.19, () => 6, (e) => -e.offsetHeight / 2);
    } else {
      pon('#e-talon', -0.36, 0.0, () => -28, (e) => -e.offsetHeight - 150);
      pon('#e-arco', -0.1, 0.05, () => -28, () => 130);
      pon('#e-dedo', 0.43, 0.12, () => -28, () => 110);
      $('#e-talon').style.setProperty('--hilo', '150px'); $('#e-arco').style.setProperty('--hilo', '130px'); $('#e-dedo').style.setProperty('--hilo', '110px');
    }
  };
  medir(); etiquetas();
  if (quieto) pintar();
  else {
    const tl = gsap.timeline({ defaults: { ease: 'none' }, onUpdate: pedir, scrollTrigger: { trigger: '#inicio', start: 'top top', end: 'bottom bottom', scrub: 0.4 } });
    tl.to(s, { fr: 1, duration: 8, ease: 'sine.inOut' }, 0.5)
      .to(s, { andar: PASOS, duration: 40 }, 2)
      .to(s, { cam: 1, duration: 36, ease: 'sine.inOut' }, 9)
      .to(s, { zoom: 1, duration: 15, ease: 'power2.inOut' }, 43)
      .to(s, { iso: 1, duration: 8 }, 56)
      .fromTo('#lamina-1', { autoAlpha: 0, y: 60, rotation: 1.5 }, { autoAlpha: 1, y: 0, rotation: 0, duration: 4, ease: 'power3.out' }, 58)
      .fromTo('.etiqueta', { autoAlpha: 0, clipPath: 'inset(0% 100% -200px 0%)' }, { autoAlpha: 1, clipPath: 'inset(-200px -20px -200px -20px)', duration: 3, stagger: 1.6, ease: 'power2.out' }, 60)
      .to('.etiqueta', { autoAlpha: 0, duration: 2 }, 73)
      .to('#lamina-1', { autoAlpha: 0, y: -40, duration: 2.5, ease: 'power2.in' }, 73)
      .to(s, { iso: 0, duration: 3 }, 73)
      .to(s, { zoom: 0, duration: 11, ease: 'power2.inOut' }, 74.5)
      // el mango baja desde fuera de la vista antes de que entre la cabeza
      .to(s, { man: 1, duration: 7, ease: 'power2.out' }, 76.5)
      .to(s, { ras: 1, duration: 16, ease: 'sine.inOut' }, 80)
      .fromTo('#lamina-2', { autoAlpha: 0, y: 60, rotation: -1.5 }, { autoAlpha: 1, y: 0, rotation: 0, duration: 4, ease: 'power3.out' }, 92)
      .to({}, { duration: 4 }, 96);
    ScrollTrigger.create({ trigger: '#inicio', start: 'top bottom', end: 'bottom top', onToggle: (t) => { visible = t.isActive; pedir(); } });
    pintar();
    // al cargar, el titular se enfoca línea a línea sobre la arena
    document.fonts.ready.then(() => { medir(); etiquetas(); pintar(); const t = SplitText.create('#titular h1', { type: 'lines', mask: 'lines', linesClass: 'linea' }); gsap.from(t.lines, { yPercent: 105, duration: 1.3, ease: 'power3.out', stagger: 0.12, delay: 0.1, onComplete: () => t.revert() }); });
  }
  let ancho = innerWidth;
  addEventListener('resize', () => { if (innerWidth === ancho && movil()) return; ancho = innerWidth; medir(); etiquetas(); pintar(); });
}

/* ---------- 2 · La sala se abre desde una rendija ---------- */
if (!quieto) {
  const m = movil();
  gsap.set('.grande i', { yPercent: 115 });
  gsap.timeline({ scrollTrigger: { trigger: '#sala', start: 'top top', end: 'bottom bottom', scrub: 0.4 } })
    .fromTo('#marco', { clipPath: m ? 'inset(62% 6.2% 4% 6.2%)' : 'inset(13% 9% 13% 69%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 5, ease: 'power2.inOut' }, 0.6)
    .fromTo('#marco img', { scale: 1.22, xPercent: m ? 0 : 7 }, { scale: 1, xPercent: 0, duration: 6, ease: 'power1.out' }, 0)
    .to('.intro', { xPercent: m ? 0 : -8, yPercent: m ? -12 : 0, duration: 5, ease: 'power2.in' }, 0.6)
    .to('#marco', { '--velo': 1, duration: 1.2 }, 5.2)
    .to('.grande i', { yPercent: 0, duration: 1.1, stagger: 0.45, ease: 'power3.out' }, 5.5)
    .to({}, { duration: 1 });

  /* ---------- 3 · La sesión: cada toma se descubre como una cortina ---------- */
  const tomas = $$('.toma'), pasos = $$('.pasos li');
  tomas.forEach((t, i) => {
    if (!i) return;
    gsap.timeline({ scrollTrigger: { trigger: pasos[i], start: m ? 'top 92%' : 'top 80%', end: m ? 'top 58%' : 'top 15%', scrub: 0.4 } })
      .fromTo(t, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power1.inOut' }, 0)
      .fromTo(t.firstElementChild, { scale: 1.25, yPercent: 10 }, { scale: 1, yPercent: 0, ease: 'power1.inOut' }, 0)
      .to(tomas[i - 1].firstElementChild, { yPercent: -14, scale: 1.05, ease: 'power1.inOut' }, 0);
  });

  /* ---------- pie: las huellas se van, una a una ---------- */
  const cortes = [100, 83, 67.5, 53, 39, 25.5, 11, 0];
  gsap.set('#rastro', { clipPath: 'inset(0% 100% 0% 0%)' });
  ScrollTrigger.create({ trigger: '.playa', start: 'top 85%', end: 'bottom 75%', scrub: true, onUpdate: (t) => gsap.set('#rastro', { clipPath: `inset(0% ${cortes[Math.round(t.progress * 7)]}% 0% 0%)` }) });
}

/* ---------- cabecera y barra móvil ---------- */
{
  const c = $('#cabecera'), b = $('#barra-movil'); let antes = 0;
  const mirar = () => {
    const y = scrollY, fin = $('#inicio').offsetHeight - 80, r = $('#reserva').getBoundingClientRect(), s = $('#sala').getBoundingClientRect(), se = $('#sesion').getBoundingClientRect();
    const enEscena = y > 40 && y < fin, enSala = s.top < 0 && s.bottom > 80, visor = se.top < 0 && se.bottom > 80;
    c.classList.toggle('lejos', enEscena || (enSala && !quieto) || visor || (r.top < 60 && r.bottom > 80) || (y >= fin && y > antes)); c.classList.toggle('lisa', y >= fin);
    b.classList.toggle('ver', y >= fin && !(r.top < innerHeight * 0.7 && r.bottom > innerHeight * 0.3) && !enSala); antes = y;
  };
  addEventListener('scroll', mirar, { passive: true }); mirar();
}

/* ---------- 4 · Reserva ---------- */
{
  const HORAS = ['7:00', '8:00', '9:30', '13:30', '18:00', '19:15', '20:30'], SAB = ['9:30', '11:00', '12:30', '13:30'];
  const LUGAR = ['Junto a la ventana', 'Bajo la cuerda', 'En el centro', 'Junto al banco'];
  const fmt = (o) => new Intl.DateTimeFormat('es-ES', o);
  const dias = []; const d = new Date(); while (dias.length < 6) { d.setDate(d.getDate() + 1); if (d.getDay()) dias.push(new Date(d)); }
  // plazas cogidas de muestra: siempre las mismas para el mismo día y hora
  const cogidas = (di, h) => { const n = (di * 7 + h * 5 + 3) % 11; return [[0], [1, 2], [], [0, 1, 2, 3], [3], [0, 3], [2], [1], [0, 1, 3], [1, 3], [2, 3]][n]; };
  let dia = 0, hora = -1;
  $('#dias').innerHTML = dias.map((x, i) => `<label class="opcion"><input type="radio" name="dia" value="${i}" ${i ? '' : 'checked'} aria-label="${fmt({ weekday: 'long', day: 'numeric', month: 'long' }).format(x)}"><span><small>${fmt({ weekday: 'short' }).format(x)}</small>${x.getDate()}</span></label>`).join('');
  const horasDe = () => (dias[dia].getDay() === 6 ? SAB : HORAS);
  const pintaSitios = () => {
    const oc = cogidas(dia, hora);
    $('#sitios').innerHTML = LUGAR.map((l, i) => { const x = oc.includes(i); return `<label class="sitio ${x ? 'ocupado' : ''}" style="--i:${i}"><input type="radio" name="sitio" value="${i}" ${x ? 'disabled' : ''} aria-label="${l}${x ? ', ocupado' : ''}"><i class="capa lisa"></i><i class="capa pisada"></i><i class="capa pisada dos"></i><span class="rotulo">${x ? 'Ocupado' : l}</span></label>`; }).join('');
    resumir();
  };
  const pintaHoras = () => {
    const hs = horasDe(); hora = hs.findIndex((_, i) => { const l = 4 - cogidas(dia, i).length; return l > 1 && l < 4; });
    $('#horas').innerHTML = hs.map((h, i) => { const l = 4 - cogidas(dia, i).length; return `<label class="opcion"><input type="radio" name="hora" value="${i}" ${l ? '' : 'disabled'} ${i === hora ? 'checked' : ''}><span><b>${h}</b><small>${l === 0 ? 'llena' : l === 1 ? '1 libre' : `${l} libres`}</small></span></label>`; }).join('');
    pintaSitios();
  };
  const elegido = () => $('input[name=sitio]:checked');
  const cuando = () => `${fmt({ weekday: 'long', day: 'numeric' }).format(dias[dia])} a las ${horasDe()[hora]}`;
  const resumir = () => { const e = elegido(); $('#resumen').textContent = e ? `${LUGAR[e.value]}, el ${cuando()}` : ''; $('#enviar').textContent = 'Reservar por 24 €'; $('#enviar').disabled = false; };
  $('#dias').addEventListener('change', (e) => { dia = +e.target.value; pintaHoras(); });
  $('#horas').addEventListener('change', (e) => { hora = +e.target.value; pintaSitios(); });
  $('#sitios').addEventListener('change', () => { $('#aviso-sitio').textContent = ''; resumir(); });
  const avisa = (id, t) => { const c = $(id); c.setAttribute('aria-invalid', !!t); c.parentElement.querySelector('.aviso').textContent = t; return !t; };
  $$('.campo input').forEach((i) => i.addEventListener('input', () => avisa('#' + i.id, '')));
  $('#formulario').addEventListener('submit', (e) => {
    e.preventDefault();
    const sitio = elegido(); $('#aviso-sitio').textContent = sitio ? '' : 'Toca uno de los sitios libres';
    const n = avisa('#nombre', $('#nombre').value.trim() ? '' : 'Dinos cómo te llamas');
    const t = avisa('#telefono', $('#telefono').value.replace(/\D/g, '').length >= 9 ? '' : 'Escribe las nueve cifras de tu teléfono');
    if (!sitio || !n || !t) { const x = !sitio ? $('#sitios input:not(:disabled)') : !n ? $('#nombre') : $('#telefono'); x.focus({ preventScroll: true }); x.closest('fieldset,.campo').scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
    $('#enviar').textContent = 'Sitio guardado'; $('#enviar').disabled = true;
    $('#resumen').textContent = `Listo, ${$('#nombre').value.trim()}. ${LUGAR[sitio.value]}, el ${cuando()}. La arena estará lisa cuando llegues.`;
  });
  pintaHoras();
}
addEventListener('load', () => ScrollTrigger.refresh());
