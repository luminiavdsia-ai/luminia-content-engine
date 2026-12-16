// Zurrut · concepto de diseño de Luminia (cafetería ficticia).
// Hero: vertido real de latte art (vídeo) que avanza con el scroll y se recoge en una ventana.
import * as THREE from 'three';

const { gsap, ScrollTrigger } = window;
gsap.registerPlugin(ScrollTrigger);
const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finoPuntero = matchMedia('(pointer: fine)').matches;
const esMovil = () => innerWidth <= 900;

// Lenis con el reloj de GSAP; nunca en modo grabación (navigator.webdriver).
let lenis = null;
if (!navigator.webdriver && !reducido && window.Lenis) {
  lenis = new window.Lenis({ lerp: 0.08, wheelMultiplier: 1.4 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
  const destino = document.querySelector(a.getAttribute('href'));
  if (!destino) return;
  e.preventDefault();
  if (lenis) lenis.scrollTo(destino, { duration: 1.4 }); else destino.scrollIntoView({ behavior: reducido ? 'auto' : 'smooth' });
}));

/* ---------- 1 · Hero: vertido real de latte art que avanza con el scroll ----------
   Luminia (16-12-2026) pidió más realismo: el café en shader parecía dibujado. Ahora es una secuencia de 96
   fotogramas de un vídeo real (Pixabay 307249, licencia en licencias.json). Al bajar, la leche dibuja el corazón;
   al final, el plano se recoge en una ventana redondeada a la derecha sobre el fondo claro y entra «Mismo grano». */
const lienzo = document.getElementById('cafe');
const ctx = lienzo.getContext('2d');
const estado = { p: 0 };
const N = 96;
const fotos = Array.from({ length: N }, (_, i) => {
  const im = new Image();
  im.decoding = 'async';
  im.src = `img/vertido/f${String(i + 1).padStart(3, '0')}.jpg`;
  return im;
});
let w = 0, h = 0;
const dpr = Math.min(devicePixelRatio, 2);
const medir = () => { w = lienzo.clientWidth; h = lienzo.clientHeight; lienzo.width = Math.round(w * dpr); lienzo.height = Math.round(h * dpr); };
medir();
const mezcla = (a, b, k) => a + (b - a) * k;
const suave = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const hexRgb = (hx) => [1, 3, 5].map((o) => parseInt(hx.slice(o, o + 2), 16));
const oscuro = hexRgb('#2B170C'), claro = hexRgb('#D3D6B5');
let idx = 0;
let dibujar = () => {
  // fotograma: el corazón se forma entre el 4 % y el 76 % del recorrido de la portada
  const objetivo = Math.min(N - 1, Math.max(0, ((estado.p - 0.04) / 0.72) * (N - 1)));
  idx += (objetivo - idx) * (navigator.webdriver || reducido ? 1 : 0.35);
  let i = Math.round(idx);
  while (i > 0 && !(fotos[i].complete && fotos[i].naturalWidth)) i--;
  const im = fotos[i];
  // Final (16-12-2026): la cámara entra en el corazón. El corazón se desliza al centro, la cámara avanza recta hacia
  // él con un desenfoque de movimiento y la espuma se funde en el crema de la página: la leche se vuelve la web.
  const e = suave(Math.min(1, Math.max(0, (estado.p - 0.72) / 0.18)));
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = '#2B170C';
  ctx.fillRect(0, 0, w, h);
  if (!im || !im.naturalWidth) return;
  const HX = 0.54, HY = 0.56; // centro blanco del corazón en el fotograma final
  const zoom0 = 1.12 - 0.1 * Math.min(1, estado.p / 0.72);
  const esc0 = Math.max(w / im.naturalWidth, h / im.naturalHeight) * zoom0;
  const iw0 = im.naturalWidth * esc0, ih0 = im.naturalHeight * esc0;
  const ox0 = (w - iw0) / 2, oy0 = (h - ih0) * 0.42;
  const z = Math.exp(Math.log(9) * e * e); // acercamiento exponencial, recto al centro
  const mover = suave(Math.min(1, e * 1.7));
  const px = mezcla(ox0 + HX * iw0, w / 2, mover), py = mezcla(oy0 + HY * ih0, h / 2, mover);
  const iw = iw0 * z, ih = ih0 * z;
  ctx.save();
  if (e > 0.02) ctx.filter = `blur(${(e * e * 16).toFixed(1)}px)`;
  ctx.drawImage(im, px - HX * iw, py - HY * ih, iw, ih);
  ctx.restore();
  // velo para que el titular se lea sobre la espuma; se va con el titular
  const velo = 1 - Math.min(1, Math.max(0, (estado.p - 0.04) / 0.12));
  if (velo > 0.001) {
    const escritorio = w > 900;
    const g = ctx.createLinearGradient(0, 0, escritorio ? w * 0.62 : 0, escritorio ? 0 : h);
    if (escritorio) { g.addColorStop(0, `rgba(30, 17, 9, ${0.78 * velo})`); g.addColorStop(0.55, `rgba(30, 17, 9, ${0.45 * velo})`); g.addColorStop(1, 'rgba(30, 17, 9, 0)'); }
    else { g.addColorStop(0, 'rgba(30, 17, 9, 0)'); g.addColorStop(0.45, `rgba(30, 17, 9, ${0.35 * velo})`); g.addColorStop(1, `rgba(30, 17, 9, ${0.82 * velo})`); }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }
  // la espuma se vuelve el fondo crema de la página
  const crema = Math.min(1, Math.max(0, (e - 0.5) / 0.4));
  if (crema > 0) { ctx.fillStyle = `rgba(243, 234, 219, ${crema})`; ctx.fillRect(0, 0, w, h); }
};
addEventListener('resize', () => { medir(); dibujar(); });
fotos[0].addEventListener('load', () => dibujar());
lienzo.style.background = 'none';
const bucle = () => { dibujar(); requestAnimationFrame(bucle); };
bucle();

const tlHero = gsap.timeline({ scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom bottom', scrub: reducido ? true : 0.3 } });
tlHero
  .to(estado, { p: 1, ease: 'none', duration: 1 }, 0)
  .to('#heroA', { autoAlpha: 0, y: -40, filter: 'blur(6px)', ease: 'power2.in', duration: 0.12 }, 0.04)
  .to('#heroDatos', { autoAlpha: 0, ease: 'power1.in', duration: 0.08 }, 0.04)
  .fromTo('#heroB', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, ease: 'power2.out', duration: 0.1 }, 0.86);
if (!esMovil()) gsap.set('#heroB', { yPercent: -50, top: '50%' });

/* ---------- 2 · Moliendas: textura de partículas por tamaño ---------- */
const tonos = ['#2a170c', '#3b2315', '#4a2d1a', '#5b3920', '#6e4729', '#7d5532', '#8f6540'];
function textura(r, semilla) {
  const S = 520, c = document.createElement('canvas'); c.width = c.height = S;
  const x = c.getContext('2d');
  let s = semilla * 9301 + 49297;
  const azar = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  x.fillStyle = '#2a170c'; x.fillRect(0, 0, S, S);
  const rp = r * 1.5;
  const n = Math.min(26000, Math.round((S * S * 1.25) / (Math.PI * rp * rp)));
  for (let i = 0; i < n; i++) {
    const px = azar() * S, py = azar() * S, rr = rp * (0.55 + azar() * 0.8);
    x.fillStyle = tonos[Math.floor(azar() * tonos.length)];
    x.beginPath(); x.ellipse(px, py, rr, rr * (0.6 + azar() * 0.4), azar() * Math.PI, 0, Math.PI * 2); x.fill();
    if (rp > 3) { x.fillStyle = 'rgba(255,225,190,.12)'; x.beginPath(); x.ellipse(px - rr * 0.25, py - rr * 0.3, rr * 0.35, rr * 0.22, -0.6, 0, Math.PI * 2); x.fill(); }
  }
  return c.toDataURL('image/jpeg', 0.86);
}
document.querySelectorAll('.molienda').forEach((art, i) => {
  const g = art.querySelector('.grano');
  const formas = ['58% 42% 47% 53% / 52% 46% 54% 48%', '44% 56% 61% 39% / 48% 58% 42% 52%', '63% 37% 52% 48% / 41% 55% 45% 59%', '50% 50% 38% 62% / 60% 44% 56% 40%', '39% 61% 55% 45% / 53% 39% 61% 47%', '57% 43% 41% 59% / 45% 61% 39% 55%', '47% 53% 64% 36% / 58% 47% 53% 42%'];
  const base = formas[i % formas.length];
  g.style.borderRadius = base;
  g.style.backgroundImage = `url(${textura(+art.dataset.r, i + 3)})`;
  const esc = art.querySelector('.escala');
  esc.setAttribute('aria-label', `Molienda ${esc.dataset.n} de 7, de fina a gruesa`);
  esc.setAttribute('role', 'img');
  for (let k = 1; k <= 7; k++) { const p = document.createElement('i'); if (k === +esc.dataset.n) p.className = 'on'; esc.appendChild(p); }
  // táctil: la mancha se deforma hacia el cursor y vuelve con muelle
  if (finoPuntero && !reducido) {
    g.addEventListener('pointermove', (e) => {
      const b = g.getBoundingClientRect();
      const dx = ((e.clientX - b.left) / b.width - 0.5) * 2, dy = ((e.clientY - b.top) / b.height - 0.5) * 2;
      gsap.to(g, { borderRadius: `${58 + dx * 14}% ${42 - dx * 12}% ${47 + dy * 12}% ${53 - dy * 10}% / ${52 + dy * 14}% ${46 - dy * 10}% ${54 + dx * 10}% ${48 - dx * 12}%`, scale: 1.04, x: dx * 6, y: dy * 6, duration: 0.6, ease: 'power3.out', overwrite: 'auto' });
    });
    g.addEventListener('pointerleave', () => gsap.to(g, { borderRadius: base, scale: 1, x: 0, y: 0, duration: 1.3, ease: 'elastic.out(1, .35)', overwrite: 'auto' }));
  }
});
const pista = document.getElementById('pistaH');
const mover = gsap.to(pista, {
  x: () => -(pista.scrollWidth - innerWidth), ease: 'none',
  scrollTrigger: { trigger: '#moliendas', pin: true, start: 'top top', end: () => '+=' + (pista.scrollWidth - innerWidth), scrub: reducido ? true : 0.3, invalidateOnRefresh: true },
});
document.querySelectorAll('.molienda').forEach((art, i) => {
  gsap.fromTo(art.querySelector('.grano'), { rotation: i % 2 ? 14 : -14 }, { rotation: i % 2 ? -10 : 10, ease: 'none', scrollTrigger: { trigger: art, containerAnimation: mover, start: 'left right', end: 'right left', scrub: true } });
});

/* ---------- 3 · Tueste: imagen que se expande (granos generativos) ---------- */
// Mismo café y misma gama que las moliendas, pero en grano entero: un montón visto de cerca.
(function granos() {
  const c = document.getElementById('granos');
  const W = esMovil() ? 1000 : 1920, H = esMovil() ? 1700 : 1200;
  c.width = W; c.height = H;
  const x = c.getContext('2d');
  let s = 7919;
  const azar = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  x.fillStyle = '#1e0f07'; x.fillRect(0, 0, W, H);
  const L = esMovil() ? 92 : 104;
  const n = Math.round((W * H) / (L * L * 0.26));
  for (let i = 0; i < n; i++) {
    const px = azar() * (W + L) - L / 2, py = azar() * (H + L) - L / 2;
    const k = 0.74 + azar() * 0.5, a = L * 0.5 * k, bb = a * (0.7 + azar() * 0.1), rot = azar() * Math.PI;
    const t = tonos[1 + Math.floor(azar() * (tonos.length - 2))];
    x.save(); x.translate(px, py); x.rotate(rot);
    // sombra de contacto
    x.fillStyle = 'rgba(14,6,2,.55)'; x.beginPath(); x.ellipse(a * 0.1, bb * 0.16, a * 1.04, bb * 1.06, 0, 0, Math.PI * 2); x.fill();
    // cuerpo con volumen
    const g = x.createRadialGradient(-a * 0.35, -bb * 0.4, a * 0.1, 0, 0, a * 1.1);
    g.addColorStop(0, t === '#2a170c' ? '#5b3920' : '#8a6040'); g.addColorStop(0.45, t); g.addColorStop(1, '#1e0f07');
    x.fillStyle = g; x.beginPath(); x.ellipse(0, 0, a, bb, 0, 0, Math.PI * 2); x.fill();
    // surco central en S
    x.strokeStyle = 'rgba(18,8,3,.9)'; x.lineWidth = Math.max(2, a * 0.07); x.lineCap = 'round';
    x.beginPath(); x.moveTo(-a * 0.82, bb * 0.02);
    x.bezierCurveTo(-a * 0.3, -bb * 0.22, a * 0.3, bb * 0.22, a * 0.82, -bb * 0.02); x.stroke();
    // brillo de aceite del tueste
    x.fillStyle = 'rgba(255,226,190,.16)'; x.beginPath(); x.ellipse(-a * 0.3, -bb * 0.48, a * 0.34, bb * 0.12, -0.15, 0, Math.PI * 2); x.fill();
    x.restore();
  }
  // grano fino de película
  const img = x.getImageData(0, 0, W, H), d = img.data;
  for (let i = 0; i < d.length; i += 4) { const r = (azar() - 0.5) * 14; d[i] += r; d[i + 1] += r; d[i + 2] += r; }
  x.putImageData(img, 0, 0);
})();

gsap.timeline({ scrollTrigger: { trigger: '#tueste', start: 'top top', end: 'bottom bottom', scrub: reducido ? true : 0.3 } })
  .to('#tuestePrevio', { y: -60, autoAlpha: 0, ease: 'power1.in', duration: 0.25 }, 0.05)
  .fromTo('#marco', { clipPath: () => esMovil() ? 'inset(30% 18% 30% 18% round 120px 120px 120px 120px)' : 'inset(28% 36% 20% 36% round 180px 180px 180px 180px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px 0px 0px 0px)', ease: 'power2.inOut', duration: 0.7, immediateRender: true }, 0)
  .to('#marco canvas', { scale: 1, ease: 'power2.out', duration: 0.7 }, 0)
  .to('#tueste .tueste-texto h2 i', { y: 0, stagger: 0.08, duration: 0.2, ease: 'power3.out' }, 0.62)
  .to('#tuesteP', { autoAlpha: 1, duration: 0.15 }, 0.8)
  .to({}, { duration: 0.1 });

/* ---------- 4 · Semana: el día se enciende al leerlo ---------- */
document.querySelectorAll('.dia').forEach((d) => ScrollTrigger.create({ trigger: d, start: 'top 68%', end: 'bottom 32%', toggleClass: 'activo' }));

/* ---------- 5 · Reserva ---------- */
const form = document.getElementById('formReserva');
const zona = document.getElementById('zonaReserva');
const fsCafetera = document.getElementById('fsCafetera');
const totalEl = document.getElementById('total');
const euros = (n) => n.toFixed(2).replace('.', ',') + ' €';
const datos = () => {
  const f = new FormData(form);
  const cafe = form.querySelector('input[name="cafe"]:checked');
  const peso = +f.get('peso');
  const precio = +cafe.dataset.p * (peso === 500 ? 1.9 : 1);
  return { cafetera: f.get('cafetera'), cafe: f.get('cafe'), peso, dia: f.get('dia'), precio: Math.round(precio * 10) / 10 };
};
const actualizar = () => { totalEl.textContent = euros(datos().precio); };
form.addEventListener('change', (e) => {
  actualizar();
  if (e.target.name === 'cafetera') fsCafetera.classList.remove('con-error');
  if (!reducido) gsap.fromTo(e.target.nextElementSibling, { scale: 0.95 }, { scale: 1, duration: 0.5, ease: 'expo.out' });
});
const mostrarHecho = (d) => {
  const nombre = d.cafe === 'la mezcla de la casa' ? 'La mezcla de la casa' : d.cafe;
  document.getElementById('hechoTexto').textContent = `${nombre} molido para ${d.cafetera}, ${d.peso} g. Te esperamos el ${d.dia} a partir de las ${d.dia === 'sábado' ? '9:00' : '8:00'} en la calle Curia. Pagas al recogerla: ${euros(d.precio)}.`;
  zona.classList.add('reservada');
  if (!reducido) gsap.from('#hecho', { scale: 0.97, y: 16, autoAlpha: 0, duration: 0.8, ease: 'expo.out' });
};
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const d = datos();
  if (!d.cafetera) {
    fsCafetera.classList.add('con-error');
    if (!reducido) gsap.fromTo('#fsCafetera .chips', { x: -8 }, { x: 0, duration: 0.6, ease: 'power3.out' });
    fsCafetera.querySelector('input').focus({ preventScroll: true });
    return;
  }
  const btn = document.getElementById('btnReservar');
  btn.disabled = true; btn.firstChild.textContent = 'Reservando… ';
  setTimeout(() => { btn.disabled = false; btn.firstChild.textContent = 'Reservar mi bolsa '; mostrarHecho(d); }, 700);
});
document.getElementById('otra').addEventListener('click', () => zona.classList.remove('reservada'));
const qs = new URLSearchParams(location.search);
if (qs.get('estado') === 'reservada') { form.querySelector('input[value="moka"]').checked = true; actualizar(); mostrarHecho(datos()); }
if (qs.get('estado') === 'error') fsCafetera.classList.add('con-error');

/* ---------- 6 · Botones magnéticos y barra móvil ---------- */
if (finoPuntero && !reducido) {
  document.querySelectorAll('.magnetico').forEach((b) => {
    const xTo = gsap.quickTo(b, 'x', { duration: 0.6, ease: 'expo.out' });
    const yTo = gsap.quickTo(b, 'y', { duration: 0.6, ease: 'expo.out' });
    b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); xTo(gsap.utils.clamp(-8, 8, (e.clientX - r.left - r.width / 2) * 0.2)); yTo(gsap.utils.clamp(-8, 8, (e.clientY - r.top - r.height / 2) * 0.3)); });
    b.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
  });
}
const barra = document.getElementById('barraMovil');
ScrollTrigger.create({ trigger: '#reservar', start: 'top 85%', end: 'max', onToggle: (s) => barra.classList.toggle('fuera', s.isActive) });

addEventListener('load', () => ScrollTrigger.refresh());
