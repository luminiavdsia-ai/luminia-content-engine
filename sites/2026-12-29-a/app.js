import { crearRelieve } from './relieve.js';
gsap.registerPlugin(ScrollTrigger);
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, graba = !!navigator.webdriver;
const movil = () => innerWidth <= 760;
const cl = gsap.utils.clamp, SVG = 'http://www.w3.org/2000/svg';
if (quieto) document.documentElement.classList.add('quieto');

let lenis = null;
if (!graba && !quieto && matchMedia('(pointer: fine)').matches) {
  lenis = new Lenis({ lerp: 0.08, wheelMultiplier: 1.2 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
// En grabación el scroll ya llega suavizado: se lee en cada fotograma y el scrub va pegado
if (graba) gsap.ticker.add(() => ScrollTrigger.update(), false, true);
const scrub = graba ? true : 0.4;
$$('a[href^="#"]').forEach((a) => a.addEventListener('click', (ev) => {
  const d = $(a.getAttribute('href')); if (!d) return; ev.preventDefault();
  if (lenis) lenis.scrollTo(d, { duration: 1.8 }); else d.scrollIntoView({ behavior: quieto || graba ? 'auto' : 'smooth' });
}));
const relieve = (sel, op) => { try { return crearRelieve($(sel), op); } catch (err) { console.warn(err.message); return null; } };
// Al grabar basta un dibujo por fotograma de vídeo (el reloj da dos avisos por cada uno)
const freno = () => { let u = -1; return (t) => { if (!graba) return true; if (t - u < 0.025) return false; u = t; return true; }; };
const visible = (el, margen = '100px') => { const v = { on: false }; new IntersectionObserver(([x]) => { v.on = x.isIntersecting; if (v.on) v.sucio = true; }, { rootMargin: margen }).observe(el); return v; };

/* ---------- 1 · De la calle a la cama ---------- */
{
  const R = relieve('#relieve'), v = visible($('#inicio'));
  const barra = $('#barra'); barra.innerHTML = '<i></i>'.repeat(30); const leds = [...barra.children];
  const s = { db: 71, r1: 0, r2: 0, lamp: 0, plano: 0, grosor: 1.4, ox: 0, oy: 2.6, oz: 4.6, mx: 0, my: 0.2, mz: 0, dx: 0, dy: -0.42, ap: 0 };
  let ult = -1;
  const medidor = () => { const n = Math.round(s.db); if (n === ult) return; ult = n; $('#db').textContent = n; const k = Math.round(((n - 10) / 66) * 30); leds.forEach((l, i) => l.classList.toggle('on', i < k)); };
  const pintar = (t) => {
    medidor(); if (!R) return; const m = movil(), z = m ? 1.42 : 1;
    // en vertical la cámara se aleja lo justo; en el acercamiento final vuelve a su sitio
    const k = 1 + (z - 1) * (1 - s.plano);
    Object.assign(R.e, { t: t + 3, r1: s.r1, r2: s.r2, lampara: s.lamp, plano: s.plano, grosor: s.grosor, aparece: s.ap, fov: m ? 44 : 36, dx: m ? 0 : s.dx, dy: m ? s.dy * 1.12 : s.dy, ojo: [m ? s.ox * 0.45 : s.ox, s.oy * k, s.oz * k], mira: [m ? 0 : s.mx, s.my, s.mz], ruido: s.r1 > 5 ? 0 : 1 });
    R.dibujar();
  };
  R?.precargar('ciudad', 'grande');
  if (quieto) { Object.assign(s, { db: 19, r1: 7, r2: 8, lamp: 1, ap: 1, oy: 2.4, oz: 4.6 }); $('#d-calle').style.visibility = 'hidden'; $('#d-cama').style.visibility = 'visible'; pintar(0); addEventListener('resize', () => pintar(0)); }
  else {
    gsap.fromTo(s, { ap: 0 }, { ap: 1, duration: 1.6, ease: 'power2.out' });
    const m = movil();
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#inicio', start: 'top top', end: 'bottom bottom', scrub } });
    tl.to('#titular', { yPercent: -30, autoAlpha: 0, duration: 0.8, ease: 'power1.in' }, 0.35)
      .to(s, { oy: 3.1, oz: 4.4, dy: -0.12, duration: 2.6, ease: 'sine.inOut' }, 0.2)
      .to(s, { r1: 5.4, duration: 3.6, ease: 'sine.in' }, 0.5)
      .to(s, { db: 19, duration: 3.2, ease: 'power1.inOut' }, 0.6)
      .to(s, { r2: 5.4, duration: 2.6, ease: 'sine.inOut' }, 2.7)
      .to(s, { lamp: 1, duration: 0.9 }, 4.2)
      .to(s, { ox: -1.3, oy: 2.1, oz: 3.9, mx: -0.2, my: 0.35, mz: -0.2, dx: 0.3, dy: -0.12, duration: 2.8, ease: 'sine.inOut' }, 2.8)
      .to('#d-calle', { autoAlpha: 0, duration: 0.15 }, 2.45).to('#d-cama', { autoAlpha: 1, duration: 0.15 }, 2.6)
      .fromTo('#dentro', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power2.out' }, 4.5)
      .to('#dentro', { autoAlpha: 0, duration: 0.4 }, 6.6)
      .to('#medidor', { autoAlpha: 0, duration: 0.4 }, 6.6)
      .to(s, { ox: 0, oy: 1.9, oz: 0.55, mx: 0, my: 0.55, mz: 0.1, dx: 0, dy: 0, duration: 2, ease: 'power2.in' }, 6.5)
      .to(s, { grosor: m ? 40 : 64, duration: 1.3, ease: 'power3.in' }, 7.2)
      .to(s, { plano: 1, duration: 0.7, ease: 'power1.in' }, 7.8);
    let previo = ''; const toca = freno();
    gsap.ticker.add((t) => { if (!v.on || !toca(t)) return; const c = Object.values(s).filter(Number.isFinite).join() + innerWidth + innerHeight; if (s.r1 > 5.3 && c === previo && !v.sucio) return; previo = c; v.sucio = false; pintar(t); });
  }
}

/* ---------- 2 · El corte del muro ---------- */
{
  const svg = $('#corte'), pista = $('#pista'), sec = $('#muro');
  const datos = [['intro', 1000, 372, '#C5DDD2', 0], ['calle', 720, 330, '#FF6A3A', 200], ['ladrillo', 620, 316, '#0B1A1A', 96], ['aire', 560, 300, '#E2EEE7', 56], ['muelle', 760, 372, '#C5DDD2', 30], ['lana', 600, 316, '#FFCB6B', 12], ['cama', 900, 390, '#0B1A1A', 2]];
  const tinta = { calle: '#0B1A1A', ladrillo: '#FF6A3A', aire: '#C93F12', muelle: '#0B1A1A', lana: '#0B1A1A', cama: '#C5DDD2' };
  let ancho = 0, recorte, muelles = [], st;
  const montar = () => {
    const H = sec.querySelector('.fijo').clientHeight, m = movil(), W = innerWidth;
    const b = []; let x = 0;
    for (const [id, a, am, col, amp] of datos) { const w = id === 'intro' ? (m ? W * 0.96 : Math.max(a, W * 0.74)) : id === 'cama' ? (m ? W : Math.max(a, W * 0.64)) : m ? am : a; b.push({ id, x, w, col, amp: amp * (m ? 0.55 : 1) }); x += w; }
    ancho = Math.round(x); pista.style.width = ancho + 'px';
    b.forEach((c) => { const el = pista.querySelector('.c-' + c.id); el.style.left = c.x + 'px'; el.style.width = c.w + 'px'; });
    const g = Object.fromEntries(b.map((c) => [c.id, c])), cy = H * 0.5, lin = (d, est) => `<path d="${d}" fill="none" ${est}/>`;
    let o = '';
    for (const c of b) o += `<rect x="${c.x}" y="0" width="${c.w + 1}" height="${H}" fill="${c.col}"/>`;
    // ladrillo a soga: llagas y tendeles
    { const c = g.ladrillo, h = 36, w = 124; let d = ''; for (let j = 0; j * h < H; j++) { d += `M${c.x} ${j * h}H${c.x + c.w}`; for (let k = 0; k <= c.w / w + 1; k++) { const px = c.x + k * w - (j % 2 ? w / 2 : 0); if (px > c.x && px < c.x + c.w) d += `M${px} ${j * h}V${(j + 1) * h}`; } } o += lin(d, 'stroke="#C5DDD2" stroke-opacity=".2" stroke-width="1.5"'); }
    // muelles
    { const c = g.muelle, n = m ? 2 : 3, sep = c.w / n, y0 = H * 0.3, y1 = H * 0.7, r = m ? 46 : 74, vueltas = 6; let s = '';
      for (let k = 0; k < n; k++) { const px = c.x + sep * (k + 0.5); let at = '', de = '';
        for (let q = 0; q < vueltas; q++) { const p = (y1 - y0) / vueltas, a = y0 + q * p; at += `M${px + r} ${a + p / 2}C${px + r} ${a + p * 0.72} ${px - r} ${a + p * 0.78} ${px - r} ${a + p}`; de += `M${px - r} ${a}C${px - r} ${a + p * 0.3} ${px + r} ${a + p * 0.25} ${px + r} ${a + p / 2}`; }
        const gr = m ? 11 : 16;
        s += lin(at, `stroke="#5E7F77" stroke-width="${gr}" stroke-linecap="round"`) + lin(de, `stroke="#0B1A1A" stroke-width="${gr}" stroke-linecap="round"`) + lin(de, `stroke="#9DB5AD" stroke-width="${gr * 0.2}" stroke-linecap="round" transform="translate(0 ${-gr * 0.16})"`); }
      o += `<g class="muelles">${s}</g><rect class="placa" x="${c.x}" y="${y0 - 26}" width="${c.w}" height="18" fill="#0B1A1A"/><rect x="${c.x}" y="${y1 + 8}" width="${c.w}" height="18" fill="#0B1A1A"/>`; }
    // lana: rizos en hileras
    { const c = g.lana; let d = ''; for (let j = 0; j < H / 22 + 1; j++) { const y = j * 22; d += `M${c.x} ${y}`; for (let px = 0; px < c.w; px += 22) { const s = (j + px / 22) % 2 ? 1 : -1; d += `c6 ${-16 * s} 26 ${-12 * s} 20 ${2 * s} s-14 ${8 * s} 2 ${-2 * s}`; } } o += `<clipPath id="cl"><rect x="${c.x}" y="0" width="${c.w}" height="${H}"/></clipPath><g clip-path="url(#cl)">${lin(d, 'stroke="#0B1A1A" stroke-opacity=".26" stroke-width="1.5"')}</g>`; }
    // la onda: siete renglones que pierden fuerza en cada capa
    const amp = (px) => { let a = 0; b.forEach((c, i) => { if (!i) return; const t = cl(0, 1, (px - c.x + 26) / 52); a += (c.amp - (b[i - 1].amp || 0)) * t * t * (3 - 2 * t); }); return a; };
    let ondas = '';
    const hz = m ? 1.5 : 1;
    for (let k = 0; k < 7; k++) { let d = ''; const f = k - 3; for (let px = g.calle.x; px <= ancho; px += 3) { const a = amp(px), q = px * hz, en = 0.45 + 0.55 * Math.sin(q * 0.011 + 0.8) ** 2; const y = cy + f * (3 + a * 0.05) + a * en * (Math.sin(q * 0.052 + f * 0.16) * 0.62 + Math.sin(q * 0.121 - f * 0.22) * 0.3 + Math.sin(q * 0.23 + f * 0.3) * 0.14) * (1 - Math.abs(f) * 0.09); d += `${d ? 'L' : 'M'}${px} ${y.toFixed(1)}`; } ondas += `<path d="${d}"/>`; }
    o += `<clipPath id="avance"><rect x="0" y="0" width="${ancho}" height="${H}"/></clipPath><g clip-path="url(#avance)" fill="none" stroke-width="2" stroke-linejoin="round">`;
    b.slice(1).forEach((c) => { o += `<clipPath id="k-${c.id}"><rect x="${c.x}" y="0" width="${c.w}" height="${H}"/></clipPath><g clip-path="url(#k-${c.id})" stroke="${tinta[c.id]}">${ondas}</g>`; });
    svg.innerHTML = o + '</g>'; svg.setAttribute('viewBox', `0 0 ${ancho} ${H}`);
    recorte = svg.querySelector('#avance rect'); muelles = [svg.querySelector('.muelles'), svg.querySelector('.placa')];
    sec.style.height = quieto ? 'auto' : `${H + ancho - W}px`;
    const inicioOnda = g.calle.x;
    st = (p) => { const dx = p * (ancho - W); gsap.set(pista, { x: -dx }); recorte.setAttribute('width', Math.max(inicioOnda, dx + W * (0.72 + 0.3 * cl(0, 1, (p - 0.8) * 5))));
      // al llegar el golpe, los muelles ceden una vez y se quedan quietos
      const q = cl(0, 1, (dx + W * 0.72 - g.muelle.x) / (W * 0.7 + 200)), ced = Math.sin(q * Math.PI * 3) * Math.exp(-q * 2.6) * 0.12, y1 = H * 0.7;
      gsap.set(muelles[0], { attr: { transform: `translate(0 ${y1 * ced}) scale(1 ${1 - ced})` } }); gsap.set(muelles[1], { attr: { transform: `translate(0 ${H * 0.4 * ced})` } }); };
    if (!quieto) st(0);
  };
  montar();
  if (!quieto) ScrollTrigger.create({ trigger: sec, start: 'top top', end: 'bottom bottom', scrub, onUpdate: (x) => { if (graba) st(x.progress); }, onRefresh: (x) => st(x.progress), animation: gsap.to({ p: 0 }, { p: 1, ease: 'none', onUpdate() { st(this.targets()[0].p); } }) });
  let w = innerWidth; addEventListener('resize', () => { if (innerWidth === w && movil()) return; w = innerWidth; montar(); ScrollTrigger.refresh(); });
}

/* ---------- 3 · Habitaciones ---------- */
const CUARTOS = {
  16: ['banera', 214, 'Ático con bañera', 'La más callada. Al fondo del patio, bajo cubierta, con 34 m².'],
  17: ['banera', 206, 'Bañera junto a la cama', 'Interior, con 31 m² y la bañera a dos pasos de la almohada.'],
  18: ['grande', 188, 'Cama de 180, al patio', 'Da al patio del aljibe. Tiene 27 m² y butaca para leer.'],
  19: ['grande', 176, 'Cama de 180, segunda planta', 'La que más se repite. Tiene 26 m² y luz de mañana.'],
  20: ['doble', 168, 'Dos camas, al patio', 'Dos camas de 105 con lámpara en medio. Tiene 28 m².'],
  21: ['grande', 156, 'Cama de 180, a la calle', 'Con dos ventanales que se abren y 24 m².'],
  22: ['doble', 148, 'Dos camas, a la calle', 'Dos camas de 105 y mesa para trabajar. Tiene 25 m².'],
  23: ['grande', 136, 'Cama de 180, primera planta', 'Encima de la entrada. Tiene 21 m².'],
  24: ['doble', 128, 'Dos camas, sobre el bar', 'La que más oye, y aun así baja de 25. Tiene 23 m².'],
};
let elegida = 24; const alElegir = [];
const elegir = (n) => { elegida = +n; alElegir.forEach((f) => f(elegida)); };
{
  const R = relieve('#cuarto'), v = visible($('#habitaciones .escena'), '0px');
  const dial = $('#dial'), aguja = $('#aguja-dial'), s = { p: 1, lamp: 1, giro: 0 }; let a = 'llano', b = 'doble', tw, tocado = false, sucio = true;
  dial.insertAdjacentHTML('beforeend', Object.keys(CUARTOS).map((n) => `<label><input type="radio" name="dial" value="${n}" aria-label="Habitación ${n}, ${n} decibelios"${n === '24' ? ' checked' : ''}><span>${n}</span></label>`).join(''));
  const mover = (n, dur = 0.9) => gsap.to(aguja, { left: `${((n - 16 + 0.5) / 9) * 100}%`, duration: quieto ? 0 : dur, ease: 'power3.inOut' });
  gsap.set(aguja, { left: `${(8.5 / 9) * 100}%` });
  const ficha = (n) => { const [, pr, nom, tx] = CUARTOS[n]; $('#puerta').textContent = n; $('#f-nombre').textContent = nom; $('#f-texto').textContent = tx; $('#f-precio').textContent = `${pr} €`; $('#f-boton').textContent = `Reservar la ${n}`; };
  ficha(24);
  const pintar = () => { if (!R) return; const m = movil(), T = m ? 1.25 : 1; Object.assign(R.e, { a, b, r1: s.p * 5.6, r2: s.p * 6.4 - 0.4, ruido: 0, lampara: s.lamp, grosor: m ? 1.2 : 1.4, fov: m ? 40 : 28, filas: 168, dx: m ? 0.04 : 0.3, dy: m ? 0.1 : -0.02, ojo: [(1.1 + s.giro) * T, 2.35 * T, 4.4 * T], mira: [0.1, 0.42, -0.1] }); R.dibujar(); };
  const cambiar = (n) => {
    const t = CUARTOS[n][0]; if (tw) tw.kill(); a = s.p > 0.5 ? b : a; b = t; s.p = 0; s.lamp = 0; mover(n); ficha(n); dial.querySelector(`[value="${n}"]`).checked = true;
    if (quieto) { s.p = s.lamp = 1; pintar(); return; }
    tw = gsap.timeline({ onUpdate: () => { sucio = true; } }).to(s, { p: 1, duration: 1.7, ease: 'power2.inOut' }).to(s, { lamp: 1, duration: 0.5 }, 1.1);
  };
  alElegir.push(cambiar);
  dial.addEventListener('change', (ev) => { tocado = true; elegir(ev.target.value); });
  const lazy = () => { R?.precargar('doble', 'grande', 'banera', 'llano'); };
  (window.requestIdleCallback ?? setTimeout)(lazy);
  if (quieto) { pintar(); addEventListener('resize', pintar); setTimeout(() => elegir(19)); }
  else {
    // la cámara rodea la cama con el scroll; al centrarse, el dial se sintoniza solo una vez
    gsap.fromTo(s, { giro: -2.1 }, { giro: 0.25, ease: 'none', onUpdate: () => { sucio = true; }, scrollTrigger: { trigger: '#habitaciones .escena', start: 'top bottom', end: 'bottom top', scrub } });
    ScrollTrigger.create({ trigger: '#habitaciones .escena', start: 'top 55%', once: true, onEnter: () => { if (!tocado) elegir(19); } });
    const toca = freno(); gsap.ticker.add((t) => { if (v.on && (sucio || v.sucio) && toca(t)) { sucio = v.sucio = false; pintar(); } });
    addEventListener('resize', () => { sucio = true; });
  }
}

/* ---------- 4 · La ventana: de una línea plana a la foto entera ---------- */
if (!quieto) {
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#ventana', start: 'top 92%', end: 'bottom bottom', scrub } })
    .fromTo('#marco', { clipPath: 'inset(22% 50% 77.8% 50%)' }, { clipPath: 'inset(22% 0% 77.8% 0%)', duration: 0.8, ease: 'power2.inOut' })
    .to('#marco', { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'power2.inOut' })
    .fromTo('#marco img', { scale: 1.25 }, { scale: 1, duration: 2.4, ease: 'power1.out' }, 0.4)
    .fromTo('#frase', { autoAlpha: 1, yPercent: 101 }, { yPercent: 0, duration: 0.6, ease: 'power2.out' }, 2.1)
    .to({}, { duration: 0.6 });
}

/* ---------- 5 · El disco de la noche ---------- */
{
  const lz = $('#disco'), x = lz.getContext('2d'), s = { p: quieto ? 1 : 0 }, v = visible($('#noche'));
  const HITOS = [[0, '23:00', 'Terrazas llenas', 66, 19], [0.105, '', 'Última ronda', 64, 19], [0.2667, '', 'Cierra el bar de abajo', 71, 19], [0.36, '', 'La calle se vacía', 47, 18], [0.52, '', 'Pasa el camión del vidrio', 78, 20], [0.57, '', 'Un rato de nada', 41, 18], [0.708, '', 'Sale el primer metro', 58, 19], [0.77, '', 'Primeros repartos', 55, 19], [0.9, '', 'Suben los cierres', 64, 19], [0.975, '', 'Sigues durmiendo', 67, 19]];
  const azar = (n) => { const q = Math.sin(n * 91.7) * 43758.5; return q - Math.floor(q); }, bulto = (t, c, a) => Math.exp(-(((t - c) / a) ** 2));
  const calle = (t) => cl(0, 1, 0.5 * bulto(t, 0, 0.1) + 0.62 * bulto(t, 0.265, 0.035) + 1.0 * bulto(t, 0.52, 0.017) + 0.42 * bulto(t, 0.708, 0.018) + 0.5 * bulto(t, 0.9, 0.035) + 0.52 * bulto(t, 1, 0.05) + 0.04);
  const V = 40, PV = 540, R0 = 0.955, R1 = 0.375, paso = (R0 - R1) / V;
  const pts = Array.from({ length: V * PV + 1 }, (_, i) => { const t = i / (V * PV), n = calle(t), g = (i / PV) * Math.PI * 2, r = R0 - (R0 - R1) * t - paso * 0.6; const w = Math.sin(i * 0.33) * 0.55 + Math.sin(i * 0.71 + 2) * 0.3 + (azar(i >> 1) - 0.5) * 0.5; return { g, r: r + w * n * paso * 2.1, c: n > 0.42 ? 2 : n > 0.2 ? 1 : 0 }; });
  const COL = ['rgba(197,221,210,.5)', '#FFCB6B', '#FF6A3A'];
  let lado = 0, base, hecho = 0;
  const surco = (c, L, desde, hasta) => { c.lineWidth = Math.max(1, L / 900); c.lineJoin = 'round'; for (let i = desde; i < hasta;) { const col = pts[i].c; c.beginPath(); c.strokeStyle = COL[col]; let k = i; for (; k <= hasta && k <= i + 400; k++) { const p = pts[k], X = L / 2 + Math.sin(p.g) * p.r * L / 2, Y = L / 2 - Math.cos(p.g) * p.r * L / 2; k === i ? c.moveTo(X, Y) : c.lineTo(X, Y); if (pts[k].c !== col) break; } c.stroke(); i = Math.max(k, i + 1); } };
  const pintar = () => {
    const L = Math.round(lz.clientWidth * Math.min(2, devicePixelRatio)); if (!L) return;
    if (L !== lado) { lado = lz.width = lz.height = L; base = Object.assign(document.createElement('canvas'), { width: L, height: L }); hecho = 0; }
    const n = Math.round(cl(0, 1, s.p) * V * PV), b = base.getContext('2d');
    if (n < hecho) { b.clearRect(0, 0, L, L); hecho = 0; }
    if (n > hecho) { surco(b, L, hecho, n); hecho = n; }
    const c = L / 2; x.clearRect(0, 0, L, L);
    x.fillStyle = '#0B1A1A'; x.beginPath(); x.arc(c, c, c * 0.995, 0, 7); x.fill();
    x.save(); x.translate(c, c);
    // reflejo del vinilo, quieto mientras el disco gira
    const br = x.createConicGradient(0.5, 0, 0); [[0, 0], [0.06, 0.09], [0.13, 0], [0.5, 0], [0.57, 0.07], [0.64, 0], [1, 0]].forEach(([q, al]) => br.addColorStop(q, `rgba(226,238,231,${al})`)); x.fillStyle = br; x.beginPath(); x.arc(0, 0, c * 0.97, 0, 7); x.fill();
    x.rotate((s.p - 1) * Math.PI * 1.5);
    x.strokeStyle = 'rgba(197,221,210,.13)'; x.lineWidth = Math.max(1, L / 1100); for (let k = 0; k < V; k++) { const r = (R0 - paso * (k + 0.9)) * c; if (k / V < s.p) continue; x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); }
    x.drawImage(base, -c, -c);
    x.fillStyle = '#C5DDD2'; x.beginPath(); x.arc(0, 0, c * 0.33, 0, 7); x.fill();
    x.fillStyle = '#0B1A1A'; x.textAlign = 'center'; x.font = `${c * 0.062}px Michroma`; x.fillText('Quedria', 0, -c * 0.155);
    x.font = `500 ${c * 0.034}px "Martian Mono"`; x.fillText('Habitación 19', 0, c * 0.125); x.fillText('Sábado 13 de marzo', 0, c * 0.178); x.fillText('23:00 a 9:00', 0, c * 0.231);
    x.beginPath(); x.arc(0, 0, c * 0.03, 0, 7); x.fillStyle = '#FF6A3A'; x.fill(); x.restore();
    // la aguja que graba
    if (s.p > 0 && s.p < 1) { const r = (R0 - (R0 - R1) * s.p) * c, an = -Math.PI / 4, X = c + Math.cos(an) * r, Y = c + Math.sin(an) * r; x.strokeStyle = '#E8F1EC'; x.lineWidth = L / 260; x.lineCap = 'round'; x.beginPath(); x.moveTo(X, Y); x.lineTo(L * 0.985, L * 0.03); x.stroke(); x.fillStyle = '#FFCB6B'; x.beginPath(); x.arc(X, Y, L / 110, 0, 7); x.fill(); }
  };
  const lectura = () => { const min = Math.round(s.p * 600), h = (23 + Math.floor(min / 60)) % 24, mm = String(min % 60).padStart(2, '0'); $('#reloj').textContent = `${h}:${mm}`; let q = HITOS[0]; for (const e of HITOS) if (s.p >= e[0] - 0.02) q = e; $('#suceso').textContent = q[2]; $('#n-calle').textContent = `${q[3]} dB`; $('#n-cama').textContent = `${q[4]} dB`; };
  const todo = () => { pintar(); lectura(); };
  document.fonts.load('20px Michroma').then(() => document.fonts.load('500 20px "Martian Mono"')).then(() => { v.sucio = true; if (quieto) todo(); });
  if (!quieto) {
    gsap.timeline({ scrollTrigger: { trigger: '#noche', start: 'top 30%', end: 'bottom bottom', scrub } }).to(s, { p: 1, duration: 9, ease: 'none' }).to({}, { duration: 1.2 });
    let pr = -1; gsap.ticker.add(() => { if (v.on && (s.p !== pr || v.sucio)) { pr = s.p; v.sucio = false; todo(); } });
    addEventListener('resize', () => { v.sucio = true; });
  }
}

/* ---------- 6 · Reserva ---------- */
{
  const F = $('#formulario'), euros = (n) => `${n.toLocaleString('es-ES')} €`;
  $('#nueve').innerHTML = Object.keys(CUARTOS).map((n) => `<label class="op"><input type="radio" name="cuarto" value="${n}" aria-label="Habitación ${n}, ${CUARTOS[n][1]} euros"><span>${n}</span><small>${CUARTOS[n][1]} €</small></label>`).join('');
  const hoy = new Date(), dia = (k) => new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + k + 1);
  const corto = (d, o) => d.toLocaleDateString('es-ES', o).replace('.', '').replace(',', '');
  $('#dias').innerHTML = Array.from({ length: 14 }, (_, k) => { const d = dia(k); return `<label class="op"><input type="radio" name="dia" value="${k}"${k === 3 ? ' checked' : ''} aria-label="${corto(d, { weekday: 'long', day: 'numeric', month: 'long' })}"><span>${d.getDate()}</span><small>${corto(d, { weekday: 'short' })}</small></label>`; }).join('');
  $('#noches').innerHTML = [1, 2, 3, 4].map((n) => `<label class="op"><input type="radio" name="noches" value="${n}"${n === 2 ? ' checked' : ''}><span>${n}</span></label>`).join('');
  const dato = (n) => +F.querySelector(`[name=${n}]:checked`).value;
  const total = () => CUARTOS[elegida][1] * dato('noches');
  const poner = () => { $('#r-num').textContent = elegida; $('#r-tipo').textContent = `${CUARTOS[elegida][2]}. ${CUARTOS[elegida][3]}`; $('#enviar').textContent = `Reservar la ${elegida} por ${euros(total())}`; };
  alElegir.push((n) => { F.querySelector(`[name=cuarto][value="${n}"]`).checked = true; poner(); });
  F.querySelector('[name=cuarto][value="24"]').checked = true; poner();
  F.addEventListener('change', (ev) => { if (ev.target.name === 'cuarto') elegir(ev.target.value); else if (ev.target.type === 'radio') poner(); });
  const avisar = (id, msj) => { const i = $(id); i.setAttribute('aria-invalid', !!msj); i.parentElement.querySelector('.aviso').textContent = msj; return !msj; };
  const okN = () => avisar('#nombre', $('#nombre').value.trim() ? '' : 'Dinos a nombre de quién va');
  const okT = () => avisar('#telefono', /^(\+34)?\d{9}$/.test($('#telefono').value.replace(/\s/g, '')) ? '' : 'Escribe un teléfono de nueve cifras');
  $('#nombre').addEventListener('input', () => { if ($('#nombre').ariaInvalid === 'true') okN(); });
  $('#telefono').addEventListener('input', () => { if ($('#telefono').ariaInvalid === 'true') okT(); });
  F.addEventListener('submit', (ev) => {
    ev.preventDefault(); const a = okN(), b = okT(); if (!a || !b) { $(a ? '#telefono' : '#nombre').focus({ preventScroll: true }); return; }
    const n = dato('noches'), r = $('#resumen'); r.classList.add('ok');
    r.textContent = `La ${elegida} es tuya, ${$('#nombre').value.trim()}. Llegas el ${corto(dia(dato('dia')), { weekday: 'long', day: 'numeric', month: 'long' })} y duermes ${n === 1 ? 'una noche' : `${n} noches`}. Pagas ${euros(total())} al llegar.`;
    $('#enviar').textContent = 'Reserva guardada';
  });
}

/* ---------- 7 · Fuera sigue el ruido ---------- */
{
  const R = relieve('#fuera', { dpr: 1.25 }), v = visible($('#pie'), '0px'), s = { p: 0 };
  const pintar = (t) => { if (!R) return; const m = movil(); Object.assign(R.e, { a: 'ciudad', b: 'llano', t: t + 20, r1: 0, r2: 0, sube: 0.15 + 0.85 * s.p, ruido: 0.25 + 0.75 * s.p, fov: m ? 46 : 36, dy: -0.42, ojo: [0, m ? 3.2 : 2.3, (m ? 6 : 4.9)], mira: [0, 0.2, 0], grosor: 1.3 }); R.dibujar(); };
  if (quieto) { s.p = 1; pintar(0); addEventListener('resize', () => pintar(0)); }
  else { gsap.to(s, { p: 1, ease: 'none', scrollTrigger: { trigger: '#pie', start: 'top 80%', end: 'bottom bottom', scrub } }); const toca = freno(); gsap.ticker.add((t) => { if (v.on && toca(t)) pintar(t); }); }
}

/* Barra de móvil: aparece tras el titular y se aparta en la reserva y el pie */
{ const barra = $('#barra-movil'), mirar = () => { const r = $('#reserva').getBoundingClientRect().top; barra.classList.toggle('on', scrollY > innerHeight * 3.4 && r > innerHeight * 0.7); }; addEventListener('scroll', mirar, { passive: true }); mirar(); }
document.fonts.ready.then(() => ScrollTrigger.refresh());
