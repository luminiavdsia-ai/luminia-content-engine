const { gsap, ScrollTrigger, Lenis } = window;
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const raiz = document.documentElement, acota = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const tramo = (p, a, b) => acota((p - a) / (b - a)), mezcla = (a, b, t) => a + (b - a) * t;
const io = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2), sal = (x) => 1 - (1 - x) ** 3;
const movil = () => innerWidth <= 820;
gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
let quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- subida: de 600 m a la superficie ---------- */
async function subida() {
  const { crearSonda } = await import('./sonda.js');
  const s = crearSonda($('#sonda'), { celda: movil() ? 2 : 3 });
  const sec = $('#subida'), bloques = $$('.bloque'), aire = $('#aire'), plomo = $('#plomo'), metros = $('#metros');
  const orden = ['gamba', 'cigala', 'langostino', 'clochina'], hondo = [600, 380, 40, 6, 0], aguas = [0.75, 1.3, 2.2, 3.1, 4];
  // tramos del recorrido: reposo y viaje
  const viajes = [[0.27, 0.36], [0.47, 0.56], [0.66, 0.75], [0.84, 0.93]];
  const carga = { h: 0 }; let p = 0, W = 0, H = 0, visible = true;
  const medir = () => { W = innerWidth; H = $('#subida .fijo').clientHeight; s.medida(W, H); };
  medir(); let w0 = W; addEventListener('resize', () => { if (movil() && innerWidth === w0) return; w0 = innerWidth; medir(); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(sec);
  ScrollTrigger.create({ trigger: sec, start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: (t) => { p = t.progress; }, onRefresh: (t) => { p = t.progress; } });
  gsap.to(carga, { h: 1, duration: 1.9, delay: 0.15, ease: 'power1.inOut' });
  let ultimo = '';
  const dibuja = (t) => {
    if (!visible) return;
    const m = movil(), D = H * 1.2; let q = 0; viajes.forEach(([a, b]) => { q += io(tramo(p, a, b)); });
    const i = Math.min(3, Math.floor(q + 1e-6)), f = q - i;
    // profundidad y agua
    const prof = mezcla(hondo[i], hondo[i + 1] ?? 0, f), val = String(Math.round(prof > 100 ? prof / 5 : prof) * (prof > 100 ? 5 : 1));
    if (val !== ultimo) { metros.textContent = val; ultimo = val; }
    s.u.prof.value = mezcla(aguas[i], aguas[i + 1], f);
    s.u.fondo.value = (H * (m ? 0.85 : 0.84) + q * D) / s.celda;
    // superficie: baja por la pantalla y deja el aire a la vista
    const k = io(tramo(p, 0.845, 0.925)), sup = mezcla(-130, H + 110, k);
    s.u.sup.value = sup / s.celda; aire.style.clipPath = `inset(0 0 ${Math.max(0, H - sup)}px 0)`; sec.dataset.tono = sup > 50 ? 'tinta' : 'claro'; if (sup > H) sec.dataset.seca = 1; else delete sec.dataset.seca;
    // piezas
    const g = tramo(p, 0.04, 0.27), cx = m ? W * 0.03 : W * 0.215, cy = m ? H * 0.19 : 0, L = m ? W * 0.84 : Math.min(W * 0.56, H * 0.95);
    const giro = (a, b) => tramo(p, a, b), lento = Math.sin(t * 0.5);
    const hm = m ? 1 - io(tramo(p, 0.11, 0.2)) : 0; // en móvil, la gamba deja libre el texto del hero
    s.pon('gamba', cx + (m ? 14 : 0), cy - H * (m ? 0.012 : 0.045) + lento * (m ? 8 : 15) + 20 * hm + q * D, L * (1 + 0.16 * io(g)) * (1 - 0.12 * hm), 0.15 + 0.3 * io(g), 0.38 + Math.sin(g * Math.PI) * 0.75 - 0.15 * g, 0.03 * lento);
    const c = giro(0.27, 0.56); s.pon('cigala', cx + (m ? 46 : W * 0.09), cy + lento * (m ? 8 : 15) + (q - 1) * D + (m ? 20 : 48), L * (m ? 0.74 : 0.65), 0.5 - c * 0.3, 1.0 - c * 1.1, 0.04 * lento);
    const l = giro(0.47, 0.75); s.pon('langostino', cx + (m ? 6 : W * 0.05), cy + (m ? 0 : 54) + lento * (m ? 8 : 15) + (q - 2) * D, L * (m ? 1 : 0.84), 0.1 + 0.25 * l, -0.5 + l * 1.3, -0.1 + 0.03 * lento);
    const v = giro(0.66, 0.93); s.pon('clochina', cx, cy + lento * (m ? 8 : 15) + (q - 3) * D, L * (m ? 0.95 : 0.86), 0.55 - v * 0.35, 0.95 - v * 1.15, 0.35 - v * 0.5);
    // haz: el eco entra en bloques gruesos y se afina de izquierda a derecha
    let haz = 9999, g0 = 1;
    if (carga.h < 1 && p < 0.02) { haz = carga.h * s.ancho; g0 = m ? 12 : 10; s.u.corte.value = 9999; }
    else viajes.slice(0, 3).forEach(([a, b], n) => { const e = tramo(p, a, b + 0.045); if (e > 0 && e < 1) { g0 = m ? 12 : 10; haz = tramo(e, 0.42, 1) * (s.ancho + 4); s.u.corte.value = (H / 2 + (q - n - 0.5) * D + cy) / s.celda; } });
    s.u.grueso.value = g0; s.u.haz.value = haz;
    // textos: viajan con su pieza; el primero cede su sitio a la gamba
    bloques.forEach((b, n) => {
      const e = n === 0 ? 0 : n - 1, y = (q - e) * D; let ver = Math.abs(y) < D * 0.98, cl = 'none';
      if (n === 0) { const z = tramo(p, 0.075, 0.115); cl = z > 0 ? `inset(-10% -20% -10% ${z * 120}%)` : 'none'; ver = ver && z < 1; }
      if (n === 1) { const z = tramo(p, 0.12, 0.165); cl = z < 1 ? `inset(-10% ${(1 - z) * 120 - 20}% -10% 0)` : 'none'; ver = ver && z > 0; }
      // en móvil el texto que sale se recorta antes de cruzarse con la etiqueta de metros
      if (m && n > 0 && q > e) { const z = tramo(p, viajes[e][0], viajes[e][0] + 0.022); cl = `inset(-10% -20% -10% ${z * 120}%)`; ver = ver && z < 1; }
      b.style.visibility = ver ? 'visible' : 'hidden'; b.style.clipPath = cl; b.style.transform = `translate3d(0,${y}px,0)${m ? '' : ' translateY(-50%)'}`;
    });
    const ys = m ? [0.9, 0.52, 0.45, 0.43, 0.28] : [0.945, 0.31, 0.205, 0.19, 0.18], yp = H * mezcla(ys[i], ys[i + 1], f);
    plomo.style.transform = `translate3d(0,${yp - (m ? 54 : 84)}px,0)`; plomo.classList.toggle('seco', sup > yp - 20);
    s.pinta(t);
  };
  gsap.ticker.add(dibuja);
}

/* ---------- lonja: el precio baja hasta que pulsamos ---------- */
function lonja() {
  const sec = $('#lonja'), cifras = $('#cifras'), precio = $('#precio'), cuenta = $('#cuenta'), filas = $$('#cuenta dl>div, #cuenta .filas>p');
  const pinta = (n) => { const t = n.toFixed(2).replace('.', ','); if (cifras.dataset.v === t) return; cifras.dataset.v = t; cifras.innerHTML = [...t].map((c) => `<b${c === ',' ? ' class="co"' : ''}>${c}</b>`).join(''); };
  if (quieto) { sec.classList.add('ya'); sec.dataset.tono = 'claro'; return pinta(61.4); } pinta(96);
  ScrollTrigger.create({ trigger: sec, start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: ({ progress: p }) => {
    const m = movil(), a = tramo(p, 0, 0.46); pinta(Math.round(mezcla(96, 61.4, 1 - (1 - a) ** 1.7) * 5) / 5);
    const ya = p >= 0.47; sec.classList.toggle('ya', ya); sec.dataset.tono = ya ? 'claro' : 'tinta';
    const k = io(tramo(p, 0.56, 0.72)), W = innerWidth, H = innerHeight;
    precio.style.transform = m ? `translate3d(0,${-k * (H - 128 - W * 0.43 * 0.66 * 0.62 - 210)}px,0) scale(${1 - 0.38 * k})` : `translate3d(0,0,0) scale(${1 - 0.56 * k})`;
    const f = tramo(p, 0.52, 0.6); $('.l-texto').style.clipPath = `inset(-5% 0 -5% ${f * 101}%)`; $('.lote').style.clipPath = `inset(0 0 -5% ${f * 101}%)`;
    cuenta.style.visibility = p > 0.6 ? 'visible' : 'hidden';
    $('#cuenta h3').style.clipPath = `inset(-10% ${(1 - tramo(p, 0.62, 0.7)) * 101}% -10% 0)`;
    filas.forEach((e, i) => { e.style.clipPath = `inset(0 ${(1 - sal(tramo(p, 0.68 + i * 0.045, 0.76 + i * 0.045))) * 101}% 0 0)`; });
  } });
}

/* ---------- cocina: el eco se vuelve plato ---------- */
async function cocina() {
  const foto = $('#foto'), eco = $('#eco'), marco = $('#marco'), pasos = $$('#pasos li'); pasos[0].classList.add('on'); if (quieto) return;
  await foto.decode().catch(() => {});
  const tintas = ['#080F5C', '#0B1A8C', '#0F2CBE', '#5E0A22', '#A3121A', '#DB2410', '#F4501C', '#FF8A2A', '#FFC04A', '#FFD02B', '#FFF0C0', '#F4F1E4', '#7C8FE0', '#1446DC'].map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
  const base = document.createElement('canvas'), x = eco.getContext('2d'); let p = 0;
  const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const prepara = () => {
    const r = marco.getBoundingClientRect(), c = movil() ? 4 : 6, w = Math.ceil(r.width / c), h = Math.ceil(r.height / c); base.width = eco.width = w; base.height = eco.height = h;
    const k = Math.max(w / 1280, h / 789), dw = 1280 * k, dh = 789 * k, b = base.getContext('2d', { willReadFrequently: true }); b.drawImage(foto, (w - dw) * 0.42, (h - dh) * 0.5, dw, dh);
    const d = b.getImageData(0, 0, w, h);
    for (let i = 0; i < w * h; i++) { const X = i % w, Y = (i / w) | 0, o = (B[(Y % 4) * 4 + (X % 4)] / 15 - 0.5) * 46; const v = [0, 1, 2].map((j) => (d.data[i * 4 + j] - 128) * 1.15 + 128 + o); let m = 1e9, e; for (const t of tintas) { const q = (v[0] - t[0]) ** 2 * 1.1 + (v[1] - t[1]) ** 2 + (v[2] - t[2]) ** 2 * 0.8; if (q < m) { m = q; e = t; } } d.data[i * 4] = e[0]; d.data[i * 4 + 1] = e[1]; d.data[i * 4 + 2] = e[2]; }
    b.putImageData(d, 0, 0); pinta();
  };
  const pinta = () => { const w = eco.width, h = eco.height, c = Math.round(tramo(p, 0.1, 0.72) * (w + 1)); x.clearRect(0, 0, w, h); if (c < w) { x.drawImage(base, c, 0, w - c, h, c, 0, w - c, h); if (c > 0) { x.fillStyle = '#FFD02B'; x.fillRect(c, 0, 1, h); } } };
  prepara(); ScrollTrigger.addEventListener('refresh', prepara);
  ScrollTrigger.create({ trigger: '#cocina', start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: (t) => { p = t.progress; pinta(); const n = p < 0.36 ? 0 : p < 0.66 ? 1 : 2; pasos.forEach((e, i) => e.classList.toggle('on', i === n || (!movil() && i < n))); } });
}

/* ---------- tarde: la barra se estira a la velocidad del reloj ---------- */
function tarde() {
  if (quieto || movil()) return;
  gsap.fromTo('.horas', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', ease: 'none', scrollTrigger: { trigger: '.horas', start: 'top 88%', end: 'top 42%', scrub: 0.3 } });
}

/* ---------- reserva ---------- */
function reserva() {
  const e = { personas: 2, gramos: 300 }, lim = { personas: [1, 8], gramos: [200, 600] }, total = $('#total'), ver = { n: 0 }, f = $('#form');
  const pieza = () => f.querySelector('[name=pieza]:checked'), dia = () => f.querySelector('[name=dia]:checked').value;
  const cuenta = () => Math.ceil(e.personas * (e.gramos / 1000 * +pieza().dataset.kg + 24) - 1e-6);
  const pinta = (anima = true) => {
    for (const k in e) { $(`#${k}`).textContent = e[k]; $$(`[data-c=${k}]`).forEach((b) => { b.disabled = +b.dataset.d < 0 ? e[k] <= lim[k][0] : e[k] >= lim[k][1]; }); }
    const n = cuenta(); gsap.to(ver, { n, duration: anima && !quieto ? 0.45 : 0, ease: 'power2.out', overwrite: true, onUpdate: () => { total.textContent = Math.round(ver.n); } });
    $('#detalle').textContent = `Como mucho, para ${e.personas} ${e.personas === 1 ? 'persona' : 'personas'}. Si en la subasta sale más barato, pagas menos.`;
    $('#enviar').textContent = `Apartar para el ${dia()}`;
  };
  $$('[data-c]').forEach((b) => b.addEventListener('click', () => { const k = b.dataset.c; e[k] = acota(e[k] + +b.dataset.d, ...lim[k]); pinta(); }));
  f.addEventListener('change', () => pinta());
  const ok = { nombre: (v) => v.trim().length > 1, telefono: (v) => v.replace(/\D/g, '').length >= 9 };
  const mira = (k) => { const i = $(`#${k}`), b = ok[k](i.value); i.toggleAttribute('aria-invalid', false); if (!b) i.setAttribute('aria-invalid', 'true'); $(`#e-${k}`).hidden = b; return b; };
  for (const k in ok) $(`#${k}`).addEventListener('input', () => { if ($(`#${k}`).hasAttribute('aria-invalid')) mira(k); });
  f.addEventListener('submit', (ev) => {
    ev.preventDefault(); const mal = Object.keys(ok).filter((k) => !mira(k)); if (mal.length) return $(`#${mal[0]}`).focus();
    $('#h-tit').textContent = `Apuntado para el ${dia()}`;
    $('#h-txt').textContent = `${$('#nombre').value.trim()}, pujaremos por ${e.personas * e.gramos >= 1000 ? `${String(e.personas * e.gramos / 1000).replace('.', ',')} kg` : `${e.personas * e.gramos} g`} de ${pieza().dataset.n}. Pagarás ${cuenta()} € como mucho. Ese día a las seis te escribimos al ${$('#telefono').value.trim()} con el precio final. Mesa a las 21:00.`;
    f.hidden = true; $('#hecho').hidden = false; ScrollTrigger.refresh(); $('#hecho').focus({ preventScroll: true }); $('#hecho').scrollIntoView({ block: 'center', behavior: 'instant' });
  });
  $('#cambiar').addEventListener('click', () => { $('#hecho').hidden = true; f.hidden = false; ScrollTrigger.refresh(); });
  ver.n = cuenta(); total.textContent = ver.n; pinta(false);
}

/* ---------- cabecera y barra ---------- */
function marco() {
  const cab = $('#cab'), barra = $('#barra'), ss = $$('[data-tono]'), res = $('#reserva');
  const fondos = { lonja: '#FFD02B', cocina: '#F4F1E4', tarde: '#F4F1E4', reserva: '#0B1A8C', pie: '#FFD02B' };
  const mira = () => { const s = ss.find((e) => { const r = e.getBoundingClientRect(); return r.top <= 44 && r.bottom > 44; }); cab.classList.toggle('tinta', s?.dataset.tono === 'tinta'); cab.style.backgroundColor = !s ? '' : s.id === 'subida' ? (s.dataset.seca ? '#FFD02B' : quieto ? '#0B1A8C' : '') : s.classList.contains('ya') ? '#D9210D' : fondos[s.id]; const r = res.getBoundingClientRect(); barra.classList.toggle('fuera', r.top < innerHeight * 0.55 && r.bottom > innerHeight * 0.5); };
  gsap.ticker.add(mira);
  const suave = !navigator.webdriver && !quieto && !movil() && Lenis ? new Lenis({ lerp: 0.08, wheelMultiplier: 1.4 }) : null;
  if (suave) { suave.on('scroll', ScrollTrigger.update); gsap.ticker.add((t) => suave.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => { const d = $(a.getAttribute('href')); if (!d) return; e.preventDefault(); if (suave) suave.scrollTo(d, { duration: 1.6 }); else d.scrollIntoView({ behavior: 'instant' }); }));
}

if (quieto) raiz.classList.add('quieto');
else await subida().catch((e) => { console.warn(e); quieto = true; raiz.classList.add('quieto'); });
lonja(); reserva(); marco(); tarde(); cocina();
document.fonts.ready.then(() => ScrollTrigger.refresh());
