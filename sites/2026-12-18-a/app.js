// Zurrut · concepto de diseño de Luminia (cafetería ficticia).
// Hero: superficie de café en shader que se remueve con el cursor; al hacer scroll cae la leche,
// se dibuja un corazón de latte art y la pantalla se encoge hasta ser una taza.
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

/* ---------- 1 · Hero: café en shader ---------- */
const lienzo = document.getElementById('cafe');
const estado = { p: 0 };
let dibujar = () => {};
try {
  const renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: false, powerPreference: 'high-performance' });
  const dpr = Math.min(devicePixelRatio, 1.5);
  renderer.setPixelRatio(dpr);
  const escena = new THREE.Scene();
  const camara = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const u = {
    uRes: { value: new THREE.Vector2(1, 1) }, uDpr: { value: dpr }, uT: { value: 0 }, uP: { value: 0 },
    uM: { value: new THREE.Vector2(0, 0) }, uMS: { value: 0 }, uMov: { value: 0 },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms: u,
    vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: /* glsl */`
      precision highp float;
      uniform vec2 uRes, uM; uniform float uDpr, uT, uP, uMS, uMov;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 w = f*f*(3.-2.*f);
        return mix(mix(hash(i), hash(i+vec2(1,0)), w.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), w.x), w.y); }
      float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 4; i++){ v += a*noise(p); p = p*2.03 + 1.7; a *= .5; } return v; }
      float dot2(vec2 v){ return dot(v, v); }
      float sdHeart(vec2 p){ p.x = abs(p.x);
        if (p.y + p.x > 1.) return sqrt(dot2(p - vec2(.25, .75))) - sqrt(2.)/4.;
        return sqrt(min(dot2(p - vec2(0., 1.)), dot2(p - .5*max(p.x + p.y, 0.)))) * sign(p.x - p.y); }
      float sdSeg(vec2 p, vec2 a, vec2 b){ vec2 pa = p-a, ba = b-a; float h = clamp(dot(pa,ba)/dot(ba,ba), 0., 1.); return length(pa - ba*h); }
      mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
      void main(){
        vec2 res = uRes;
        vec2 fc = gl_FragCoord.xy / uDpr;
        float a = smoothstep(.10, .30, uP), b = smoothstep(.22, .60, uP), c = smoothstep(.62, .94, uP);
        vec2 C0 = res*.5;
        vec2 C1 = uMov > .5 ? vec2(res.x*.5, res.y*.66) : vec2(res.x*.68, res.y*.46);
        vec2 C = mix(C0, C1, c);
        float R0 = length(res)*.78, R1 = min(res.y*.29, res.x*.36);
        float R = exp(mix(log(R0), log(R1), c));
        float hS = min(.50*res.y, .58*res.x);
        float hpx = mix(hS, R1*1.02, c);
        vec2 q = (fc - C)/hpx;
        // la cucharilla: remolino alrededor del cursor
        vec2 mq = (uM - C)/hpx;
        float dm = length(q - mq);
        q = mq + rot(uMS*2.4*exp(-dm*dm*4.))*(q - mq);
        // remolino mientras cae la leche
        q = rot(a*(1.-b)*2.4*exp(-length(q)*1.1))*q;
        float t = uT;
        // crema
        vec2 w = q*2.3;
        w += .42*vec2(fbm(w*1.2 + vec2(t*.04, 0.)), fbm(w*1.2 + vec2(5.2, -t*.03)));
        float n = fbm(w*2.2 + 3.);
        float spk = noise(q*26.);
        vec3 crema = mix(vec3(.24,.12,.055), vec3(.46,.26,.12), smoothstep(.2, .6, n));
        crema = mix(crema, vec3(.69,.46,.26), smoothstep(.5, .82, n)*.7);
        crema *= .93 + .12*spk;
        // leche: gota que se abre y se asienta en corazón
        vec2 hp = q + vec2(0., .58);
        hp += (vec2(fbm(q*2.6 + t*.12), fbm(q*2.6 + 9. - t*.1)) - .5)*.38*(1. - b*.88);
        float sd = mix(length(q + vec2(0., .05)) - mix(.02, .42, a), sdHeart(hp), b);
        // la cola que deja el corte al final del vertido
        float cola = 1. - smoothstep(.004, max(.008, .006 + .012*(q.y + .86)), sdSeg(q, vec2(0., -.56), vec2(0., -.86)));
        // borde de espuma: difuminado de ~8 px, irregular por la microburbuja
        float px = 1./hpx;
        float borde = sd + (noise(q*48.) - .5)*2.5*px*b;
        float vis = smoothstep(.08, .14, uP);
        float milk = max(1. - smoothstep(-4.*px, 4.*px, borde), cola*b*smoothstep(.5, .7, uP))*vis;
        // microespuma: burbujas finas y algún poro más grande
        float mb = noise(q*150.)*.55 + noise(q*62. + 7.)*.45;
        vec2 cel = floor(q*hpx/3.);
        float poro = step(.965, hash(cel))*(1. - b*.4);
        vec3 milkC = vec3(.955, .918, .852)*(.955 + .07*mb);
        milkC = mix(milkC, vec3(.86, .76, .63), poro*.35);
        // la leche se tiñe de café hacia el borde, como al verterla
        milkC = mix(milkC, vec3(.84, .69, .51), smoothstep(-14.*px, 0., sd)*.42);
        milkC = mix(milkC, vec3(.9, .82, .7), (1. - smoothstep(.0, .35, fbm(q*5. + 2.)))*.18*b);
        // halo de crema marrón claro de ~10 px entre leche y café
        float halo = (1. - smoothstep(0., 11.*px, borde))*smoothstep(-4.*px, 2.*px, borde)*vis;
        crema = mix(crema, vec3(.66, .46, .27)*(.94 + .1*mb), halo*.8);
        vec3 col = mix(crema, milkC, milk);
        // luz de ventana sobre el líquido
        float h = n*.5 + milk*.25;
        vec3 nrm = normalize(vec3(-dFdx(h)*hpx*.09, -dFdy(h)*hpx*.09, 1.));
        vec3 L = normalize(vec3(-.45, .55, 1.));
        col *= .93 + .12*dot(nrm, L);
        col += pow(max(dot(reflect(-L, nrm), vec3(0., 0., 1.)), 0.), 60.)*.10*(1. - milk*.6);
        vec2 wq = (fc - C)/R;
        col += smoothstep(.13, .07, abs(wq.x + .42))*smoothstep(.10, .05, abs(wq.y - .46))*.07*c*(1. - milk);
        // sombra para leer el titular
        vec2 sp = fc/res;
        float zona = uMov > .5 ? smoothstep(.62, .0, sp.y) : smoothstep(.8, .0, length((sp - vec2(.2, .22))*vec2(1., 1.3)));
        float sombra = 1. - smoothstep(.06, .2, uP);
        col *= 1. - sombra*(.22 + .38*zona);
        // taza vista desde arriba
        float d = length(fc - C);
        col *= 1. - .38*smoothstep(R*.78, R, d);
        float liquido = 1. - smoothstep(R - 1., R + 1., d);
        float rimR = R*1.17;
        vec2 hd = fc - C;
        vec2 dirA = normalize(vec2(.82, -.57));
        float asa = sdSeg(hd, dirA*R*1.08, dirA*R*1.52) - R*.1;
        float ceram = max(1. - smoothstep(rimR - 1., rimR + 1., d), 1. - smoothstep(-1., 1., asa));
        vec3 ceramC = vec3(.97, .965, .945)*(.94 + .06*dot(normalize(hd + 1e-3), normalize(vec2(-.6, .8))));
        ceramC *= mix(.84, 1., smoothstep(R, R*1.05, d));
        vec3 fondo = vec3(.827, .839, .710);
        float ds = length(fc - C - vec2(R*.07, -R*.1));
        fondo *= 1. - .2*smoothstep(rimR*1.3, rimR*.95, ds);
        float dsA = sdSeg(hd - vec2(R*.07, -R*.1), dirA*R*1.08, dirA*R*1.52) - R*.1;
        fondo *= 1. - .14*smoothstep(R*.12, 0., dsA);
        col = mix(mix(fondo, ceramC, ceram), col, liquido);
        gl_FragColor = vec4(col, 1.);
      }`,
  });
  escena.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));

  let w = 0, h = 0;
  const medir = () => {
    w = lienzo.clientWidth; h = lienzo.clientHeight;
    renderer.setSize(w, h, false);
    u.uRes.value.set(w, h);
    u.uMov.value = w < h ? 1 : 0;
  };
  medir();
  addEventListener('resize', medir);

  // puntero: posición suavizada y fuerza según la velocidad
  const m = { x: 0, y: 0, tx: 0, ty: 0, f: 0, movido: false };
  addEventListener('pointermove', (e) => {
    const nx = e.clientX, ny = h - e.clientY;
    if (m.movido) m.f = Math.min(1, m.f + Math.hypot(nx - m.tx, ny - m.ty) * 0.006);
    else { m.x = nx; m.y = ny; }
    m.tx = nx; m.ty = ny; m.movido = true;
  });

  const inicio = performance.now();
  let visible = true;
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(lienzo);
  dibujar = () => {
    const t = reducido ? 4 : (performance.now() - inicio) / 1000;
    if (!m.movido) {
      // sin ratón (móvil o grabación): una cucharilla imaginaria da vueltas despacio
      m.x = w * 0.5 + Math.cos(t * 0.5) * w * 0.22;
      m.y = h * 0.5 + Math.sin(t * 0.5) * h * 0.2;
      m.f = reducido ? 0 : 0.2;
    } else {
      m.x += (m.tx - m.x) * 0.12; m.y += (m.ty - m.y) * 0.12;
      m.f *= 0.965;
    }
    u.uT.value = t; u.uP.value = estado.p;
    u.uM.value.set(m.x, m.y); u.uMS.value = m.f;
    renderer.render(escena, camara);
  };
  renderer.compile(escena, camara);
  lienzo.style.background = 'none';
  const bucle = () => { if (visible) dibujar(); requestAnimationFrame(bucle); };
  bucle();
} catch (err) {
  console.warn('WebGL no disponible; se queda la foto de respaldo.', err);
}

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
