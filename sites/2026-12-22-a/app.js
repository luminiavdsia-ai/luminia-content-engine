import * as THREE from '/node_modules/three/build/three.module.js';

const { gsap, ScrollTrigger, SplitText } = window;
gsap.registerPlugin(ScrollTrigger, SplitText);

const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
const movil = () => innerWidth <= 820;
let lenis = null;

// Lenis con el reloj de GSAP. En grabación (navigator.webdriver) el script ya suaviza el scroll.
if (!navigator.webdriver && !reducido) {
  lenis = new window.Lenis({ lerp: 0.08, wheelMultiplier: 1.4 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

const cabecera = document.getElementById('cabecera');
const barra = document.getElementById('barra-movil');

/* ───────── 1 · Túnel de cartelas ───────── */
const PARADAS = [
  { img: '7214160', min: 0, lugar: 'Pla de la Seu. La fachada todavía con los focos.' },
  { img: '5301517', min: 9, lugar: 'El Call. Una farola y nadie más en la calle.' },
  { img: '6997864', min: 18, lugar: 'Carrer del Bisbe. La bóveda, con luz de farol.' },
  { img: '964546', min: 26, lugar: 'El puente del Bisbe, sin un solo móvil delante.' },
  { img: '2757026', min: 35, lugar: 'Una gárgola de la Seu, a contraluz.' },
  { img: '1898093', min: 47, lugar: 'El Born, con el suelo recién regado.' },
  { img: '2148790', min: 59, lugar: 'El Raval. Ropa tendida y persianas bajadas.' },
  { img: '4939997', min: 71, lugar: 'La calle entera para seis personas.' },
  { img: '1284438', min: 105, lugar: 'Desayuno en el forn. Café y cruasán, ya pagados.' },
];
const hora = document.getElementById('hora');
const lugarTxt = document.getElementById('lugar-txt');
const intro = document.getElementById('intro');
const relojEl = document.getElementById('reloj');

const cifras = hora.querySelectorAll('i');
const ponerHora = (m) => {
  const total = 7 * 60 + 15 + Math.round(m);
  const txt = `${String(Math.floor(total / 60)).padStart(2, '0')}${String(total % 60).padStart(2, '0')}`;
  [0, 1, 3, 4].forEach((c, i) => { if (cifras[c].textContent !== txt[i]) cifras[c].textContent = txt[i]; });
};

if (!reducido) {
  const lienzo = document.getElementById('lienzo');
  const render = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' });
  render.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  render.outputColorSpace = THREE.SRGBColorSpace;
  const escena = new THREE.Scene();
  const NOCHE = new THREE.Color('#121A26');
  const ALBA = new THREE.Color('#8A5A3E');
  const DIA = new THREE.Color('#DCD6C8');
  const fondo = NOCHE.clone();
  escena.fog = new THREE.Fog(fondo, 4, 22);
  const camara = new THREE.PerspectiveCamera(50, 1, 0.1, 80);
  const cargador = new THREE.TextureLoader();
  const ESP = 3.2; // distancia entre paradas; cada lado del callejón tiene un cuadro cada ESP
  const Z0 = -0.8;
  const piezas = [];
  const rellenos = [];
  let sucio = true;

  const geo = new THREE.PlaneGeometry(1, 1);
  function crearCuadro(img, lado, z, extra) {
    const grupo = new THREE.Group();
    const marco = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#DCD6C8' }));
    const foto = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#2a2a2a' }));
    foto.position.z = 0.002;
    grupo.add(marco, foto);
    escena.add(grupo);
    const pieza = { grupo, marco, foto, lado, z, aspecto: 0.75, ...extra };
    const tex = cargador.load(`img/web/t-${img}.jpg`, (t) => {
      pieza.aspecto = t.image.width / t.image.height;
      foto.material.map = t; foto.material.color.set('#ffffff'); foto.material.needsUpdate = true;
      colocar(); sucio = true;
    });
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return pieza;
  }
  const VAR = [0.04, -0.14, 0.16, -0.06, 0.12, -0.16, 0.05, -0.1];
  PARADAS.forEach((p, i) => {
    const ultimo = i === PARADAS.length - 1;
    piezas.push(crearCuadro(p.img, i % 2 === 0 ? -1 : 1, Z0 - i * ESP, { ultimo, primero: i === 0, var: VAR[i] ?? 0 }));
  });
  // cuadros de relleno en la pared de enfrente, para que el callejón se lea desde el primer fotograma
  const RELLENO = ['6997864', '811126', '1130953', '427997', '964546', '5301517', '7214160'];
  RELLENO.forEach((img, i) => {
    rellenos.push(crearCuadro(img, i % 2 === 0 ? 1 : -1, Z0 - i * ESP - (i === 0 ? 1.8 : 0.35), { var: -VAR[i + 1] }));
  });

  // suelo del callejón con charcos de luz de farola
  const pool = document.createElement('canvas');
  pool.width = pool.height = 256;
  const pc = pool.getContext('2d');
  const gr = pc.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(210,122,34,0.55)'); gr.addColorStop(0.45, 'rgba(210,122,34,0.18)'); gr.addColorStop(1, 'rgba(210,122,34,0)');
  pc.fillStyle = gr; pc.fillRect(0, 0, 256, 256);
  const texLuz = new THREE.CanvasTexture(pool);
  texLuz.colorSpace = THREE.SRGBColorSpace;
  const SUELO_NOCHE = new THREE.Color('#1E2734');
  const sueloMat = new THREE.MeshBasicMaterial({ color: SUELO_NOCHE.clone() });
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(14, 80), sueloMat);
  suelo.rotation.x = -Math.PI / 2;
  escena.add(suelo);
  const luzMat = new THREE.MeshBasicMaterial({ map: texLuz, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const charcos = [];
  for (let i = 0; i < PARADAS.length - 1; i++) {
    const c = new THREE.Mesh(geo, luzMat);
    c.rotation.x = -Math.PI / 2;
    escena.add(c);
    charcos.push({ c, lado: i % 2 === 0 ? -1 : 1, z: Z0 - i * ESP });
  }

  let finZ = 0;
  function colocar() {
    const m = movil();
    camara.fov = m ? 64 : 50;
    const w = lienzo.clientWidth, h = lienzo.clientHeight;
    camara.aspect = w / h;
    camara.updateProjectionMatrix();
    render.setSize(w, h, false);
    const t = Math.tan(THREE.MathUtils.degToRad(camara.fov / 2));
    const sueloY = m ? -1.25 : -1.75;
    suelo.position.set(0, sueloY, -30);
    charcos.forEach((ch) => { const r = m ? 2.4 : 3.4; ch.c.scale.set(r * 1.3, r, 1); ch.c.position.set(ch.lado * (m ? 0.7 : 1.3), sueloY + 0.01, ch.z + 0.6); });
    const lateral = (p, alto) => {
      const ancho = alto * p.aspecto;
      p.foto.scale.set(ancho, alto, 1);
      p.marco.scale.set(ancho + 0.1, alto + 0.1, 1);
      if (p.primero) {
        // la primera foto, casi de frente y grande: es el fotograma inicial
        p.grupo.position.set(-((m ? 0.08 : 0.15) + ancho / 2), m ? 0.05 : 0.34, p.z);
        p.grupo.rotation.y = 0.12;
        return;
      }
      const x = p.lado * ((m ? 0.5 : 1.05) + ancho * (m ? 0.4 : 0.45));
      p.grupo.position.set(x, p.var * 1.2 + (m ? -0.05 : 0.05), p.z);
      p.grupo.rotation.y = -p.lado * (m ? 0.3 : 0.4);
    };
    piezas.forEach((p) => {
      if (p.ultimo) {
        // el desayuno queda centrado y la cámara llega de frente hasta que llena la pantalla
        const alto = m ? 3.2 : 2.6;
        const ancho = alto * p.aspecto;
        p.foto.scale.set(ancho, alto, 1);
        p.marco.scale.set(ancho + 0.12, alto + 0.12, 1);
        p.grupo.position.set(0, 0, p.z - ESP);
        p.grupo.rotation.y = 0;
        const dAlto = alto / (2 * t);
        const dAncho = ancho / (2 * t * camara.aspect);
        finZ = p.z - ESP + Math.min(dAlto, dAncho) * 0.97;
        return;
      }
      lateral(p, p.primero ? (m ? 1.6 : 2.7) : (m ? 1.4 : 2.3));
    });
    rellenos.forEach((p) => lateral(p, m ? 1.3 : 2.1));
    sucio = true;
  }

  const estado = { p: 0 };
  const raton = { x: 0, y: 0, ax: 0, ay: 0 };
  const suave = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  let ultimoLugar = -1;
  let relojVisible = false;

  function dibuja() {
    const p = estado.p;
    const m = movil();
    // en móvil el titular se queda quieto y entero durante el primer 15 % del túnel
    const viaje = suave(m ? 0.12 : 0.06, 1, p);
    const z = THREE.MathUtils.lerp(4, finZ, viaje);
    camara.position.set(raton.ax * 0.22 * (1 - viaje), raton.ay * 0.12 * (1 - viaje), z);
    camara.lookAt(camara.position.x * 0.4, camara.position.y * 0.4, z - 10);

    const luz = suave(0.3, 0.96, p);
    const a1 = suave(0.28, 0.62, p), a2 = suave(0.6, 0.95, p);
    fondo.copy(NOCHE).lerp(ALBA, a1).lerp(DIA, a2);
    escena.fog.color.copy(fondo);
    escena.fog.far = 22 + luz * 6;
    sueloMat.color.copy(SUELO_NOCHE).lerp(fondo, 0.35 + a2 * 0.4);
    luzMat.opacity = 1 - luz;
    render.setClearColor(fondo, 1);
    render.render(escena, camara);

    // reloj: interpola la hora entre la parada que acabas de pasar y la siguiente
    let i = 0;
    while (i < piezas.length - 1 && z < piezas[i].z + 1.2) i++;
    const prev = i > 0 ? piezas[i - 1].z + 1.2 : 4;
    const sig = piezas[i].z + (piezas[i].ultimo ? finZ - piezas[i].z : 1.2);
    const k = Math.min(1, Math.max(0, (prev - z) / (prev - sig)));
    const m0 = i > 0 ? PARADAS[i - 1].min : 0;
    ponerHora(m0 + (PARADAS[i].min - m0) * k);
    if (i !== ultimoLugar) {
      ultimoLugar = i;
      lugarTxt.textContent = PARADAS[i].lugar;
      gsap.fromTo(lugarTxt, { yPercent: 100 }, { yPercent: 0, duration: 0.5, ease: 'power3.out' });
    }
    // capas de texto
    const fuera = m ? suave(0.15, 0.22, p) : suave(0.0, 0.07, p);
    gsap.set(intro, { autoAlpha: 1 - fuera, y: -fuera * 40 });
    // el reloj aparece entero de una vez: nunca a media opacidad
    const verReloj = p > (m ? 0.22 : 0.07);
    if (verReloj !== relojVisible) { relojVisible = verReloj; gsap.to(relojEl, { autoAlpha: verReloj ? 1 : 0, duration: 0.35, ease: 'power2.out', overwrite: true }); }
    cabecera.classList.toggle('clara', p > 0.6);
  }

  colocar();
  render.compile(escena, camara);
  addEventListener('resize', () => { colocar(); });

  gsap.to(estado, {
    p: 1, ease: 'none',
    scrollTrigger: { trigger: '#tunel', start: 'top top', end: 'bottom bottom', scrub: 0.4, onLeave: () => cabecera.classList.add('clara') },
    onUpdate: () => { sucio = true; },
  });
  if (matchMedia('(pointer: fine)').matches) {
    addEventListener('pointermove', (e) => { raton.x = e.clientX / innerWidth * 2 - 1; raton.y = -(e.clientY / innerHeight * 2 - 1); });
  }
  gsap.ticker.add(() => {
    const dx = raton.x - raton.ax, dy = raton.y - raton.ay;
    if (Math.abs(dx) + Math.abs(dy) > 0.0005) { raton.ax += dx * 0.06; raton.ay += dy * 0.06; sucio = true; }
    if (sucio) { sucio = false; dibuja(); }
  });

  // titular: las palabras se enfocan al cargar
  // (el titular se ve entero desde el primer fotograma; en grabación no se anima)
  if (!navigator.webdriver) {
    document.fonts.ready.then(() => {
      const st = SplitText.create('#titular', { type: 'words' });
      gsap.from(st.words, { filter: 'blur(6px)', y: 6, duration: 0.7, ease: 'power2.out', stagger: { each: 0.04, from: 'random' }, clearProps: 'filter' });
    });
  }
} else {
  cabecera.classList.add('clara');
}

/* ───────── 3 · Rutas en horizontal ───────── */
if (!reducido) {
  const pista = document.getElementById('pista');
  if (movil()) document.getElementById('rutas').insertBefore(pista.querySelector('.rutas-intro'), pista);
  const mover = gsap.to(pista, {
    x: () => -(pista.scrollWidth - innerWidth), ease: 'none',
    scrollTrigger: { trigger: '#rutas', pin: true, start: 'top top', end: () => '+=' + (pista.scrollWidth - innerWidth), scrub: 0.4, invalidateOnRefresh: true },
  });
  document.querySelectorAll('.ruta-foto img').forEach((img) => {
    gsap.fromTo(img, { xPercent: -7 }, { xPercent: 7, ease: 'none', scrollTrigger: { trigger: img.closest('.ruta'), containerAnimation: mover, start: 'left right', end: 'right left', scrub: true } });
  });

  /* ───────── 4 · Tarjetas apiladas ───────── */
  const tarjetas = gsap.utils.toArray('.tarjeta');
  tarjetas.forEach((t, i) => {
    if (i === tarjetas.length - 1) return;
    // la tarjeta se hunde y, antes del 60 % del solape, su contenido ya no se ve:
    // nunca se leen dos horas ni dos titulares a la vez
    const tl = gsap.timeline({ scrollTrigger: { trigger: tarjetas[i + 1], start: 'top bottom', end: () => `top ${movil() ? 76 : innerHeight * 0.13}px`, scrub: 0.3 } });
    tl.to(t, { scale: movil() ? 0.86 : 0.76, rotationX: movil() ? 18 : 34, ease: 'none', duration: 1 }, 0)
      .to(t.children, { autoAlpha: 0, ease: 'none', duration: 0.3 }, 0.08);
  });
}

/* ───────── Botón magnético ───────── */
if (matchMedia('(pointer: fine)').matches && !reducido) {
  document.querySelectorAll('.magnetico').forEach((b) => {
    const xTo = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3.out' });
    const yTo = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3.out' });
    b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); xTo(gsap.utils.clamp(-8, 8, (e.clientX - r.left - r.width / 2) * 0.2)); yTo(gsap.utils.clamp(-8, 8, (e.clientY - r.top - r.height / 2) * 0.3)); });
    b.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
  });
}

/* ───────── 5 · Reserva ───────── */
const RUTAS = {
  call: { nombre: 'El Call y la Seu', precio: 38, encuentro: 'Plaça de Sant Felip Neri, junto a la fuente', base: 0, img: '5301517', alt: 'Callejón del Call de noche, con una farola', recorrido: '1 h 45 · 1,8 km' },
  born: { nombre: 'El Born de los gremios', precio: 38, encuentro: 'Passeig del Born, delante del antiguo mercado', base: 3, img: '1898093', alt: 'Calle empedrada del Born mojada tras el riego', recorrido: '1 h 45 · 2,1 km' },
  raval: { nombre: 'El Raval que se despierta', precio: 36, encuentro: 'Jardins de Rubió i Lluch, puerta de la calle del Carme', base: 5, img: '2148790', alt: 'Calle estrecha del Raval con ropa tendida', recorrido: '1 h 30 · 1,6 km' },
  eixample: { nombre: 'Eixample con las farolas', precio: 42, encuentro: 'Passeig de Gràcia, esquina con la calle de Aragó', base: 2, img: '1130953', alt: 'Fachada modernista iluminada de noche', recorrido: '1 h 45 · 2,4 km' },
};
const LIBRES = [4, 2, 6, 0, 3, 1, 5, 2, 6, 3];
const DIAS_SEM = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DIAS_LARGOS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

const form = document.getElementById('reserva');
const diasEl = document.getElementById('dias');
const personasEl = document.getElementById('personas');
const menos = document.getElementById('menos');
const mas = document.getElementById('mas');
const aviso = document.getElementById('aviso');
const enviar = document.getElementById('enviar');
const conf = document.getElementById('confirmacion');
let personas = 2;
let dias = [];

const hoy = new Date();
hoy.setHours(12, 0, 0, 0);

function pintarDias() {
  const ruta = RUTAS[form.ruta.value];
  const previo = form.querySelector('input[name="dia"]:checked')?.value;
  dias = Array.from({ length: 8 }, (_, i) => {
    const d = new Date(hoy); d.setDate(hoy.getDate() + i + 1);
    return { fecha: d, libres: LIBRES[(i + ruta.base) % LIBRES.length] };
  });
  diasEl.innerHTML = dias.map((d, i) => {
    const etiqueta = d.libres === 0 ? 'Completo' : d.libres === 6 ? '6 plazas libres' : d.libres === 1 ? 'Queda 1 plaza' : `Quedan ${d.libres}`;
    return `<label><input type="radio" name="dia" value="${i}" ${d.libres === 0 ? 'disabled' : ''}><span><b>${DIAS_SEM[d.fecha.getDay()]} ${d.fecha.getDate()}</b><small>${etiqueta}</small></span></label>`;
  }).join('');
  const elegible = dias.findIndex((d, i) => (previo != null && String(i) === previo && d.libres >= personas)) ;
  const primero = elegible >= 0 ? elegible : dias.findIndex((d) => d.libres >= personas);
  const idx = primero >= 0 ? primero : dias.findIndex((d) => d.libres > 0);
  diasEl.querySelectorAll('input')[idx].checked = true;
}

function actualizar() {
  const ruta = RUTAS[form.ruta.value];
  const d = dias[+form.querySelector('input[name="dia"]:checked').value];
  const max = Math.min(6, d.libres);
  if (personas > max) personas = max;
  personasEl.textContent = personas;
  menos.disabled = personas <= 1;
  mas.disabled = personas >= max;
  aviso.textContent = personas >= max && max < 6 ? `Ese día quedan ${max} ${max === 1 ? 'plaza' : 'plazas'}. Prueba otro día si sois más.` : '';
  const total = personas * ruta.precio;
  document.getElementById('desglose').textContent = `${personas} × ${ruta.precio} €`;
  document.getElementById('total').textContent = `${total} €`;
  document.getElementById('encuentro').textContent = ruta.encuentro;
  const fImg = document.getElementById('ficha-img');
  if (!fImg.src.endsWith(`${ruta.img}.jpg`)) { fImg.src = `img/web/${ruta.img}.jpg`; fImg.alt = ruta.alt; }
  document.getElementById('ficha-nombre').textContent = ruta.nombre;
  document.getElementById('ficha-encuentro').textContent = ruta.encuentro;
  document.getElementById('ficha-recorrido').textContent = ruta.recorrido;
  document.getElementById('fecha-txt').textContent = `${DIAS_LARGOS[d.fecha.getDay()]} ${d.fecha.getDate()} de ${MESES[d.fecha.getMonth()]}`;
  enviar.textContent = `Reservar ${personas} ${personas === 1 ? 'plaza' : 'plazas'} · ${total} €`;
  conf.hidden = true;
  enviar.disabled = false;
}

form.addEventListener('change', (e) => { if (e.target.name === 'ruta') pintarDias(); actualizar(); });
menos.addEventListener('click', () => { personas = Math.max(1, personas - 1); actualizar(); });
mas.addEventListener('click', () => { personas += 1; actualizar(); });
form.addEventListener('submit', (e) => {
  e.preventDefault();
  enviar.disabled = true;
  enviar.textContent = 'Guardando tus plazas…';
  setTimeout(() => confirmar(), 900);
});
function confirmar() {
  const ruta = RUTAS[form.ruta.value];
  const d = dias[+form.querySelector('input[name="dia"]:checked').value];
  enviar.textContent = 'Plazas guardadas';
  document.getElementById('conf-txt').textContent = `${ruta.nombre}, ${DIAS_LARGOS[d.fecha.getDay()]} ${d.fecha.getDate()} a las 7:15. Te hemos enviado el enlace de pago y la foto del punto de encuentro.`;
  conf.hidden = false;
}

document.querySelectorAll('[data-ruta]').forEach((b) => b.addEventListener('click', () => {
  form.querySelector(`input[name="ruta"][value="${b.dataset.ruta}"]`).checked = true;
  pintarDias(); actualizar();
  if (lenis) lenis.scrollTo('#reservar', { duration: 1.4 }); else document.getElementById('reservar').scrollIntoView({ behavior: 'smooth' });
}));

pintarDias();
actualizar();
const q = new URLSearchParams(location.search);
if (q.get('ruta') && RUTAS[q.get('ruta')]) { form.querySelector(`input[name="ruta"][value="${q.get('ruta')}"]`).checked = true; pintarDias(); actualizar(); }
if (q.get('estado') === 'enviada') confirmar();

/* Barra de reserva en móvil: aparece al dejar el titular y se esconde en la reserva */
let enReserva = false;
new IntersectionObserver(([e]) => { enReserva = e.isIntersecting; barraVisible(); }, { threshold: 0.05 }).observe(document.getElementById('reservar'));
const tunelEl = document.getElementById('tunel');
function barraVisible() { barra.classList.toggle('visible', scrollY > tunelEl.offsetTop + tunelEl.offsetHeight - innerHeight * 0.6 && !enReserva); }
addEventListener('scroll', barraVisible, { passive: true });
