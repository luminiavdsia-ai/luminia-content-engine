// Clarea · comportamiento de la página. GSAP + ScrollTrigger + SplitText, Lenis y three.js (lente.js).
const { gsap, ScrollTrigger, SplitText } = window;
gsap.registerPlugin(ScrollTrigger, SplitText);
ScrollTrigger.config({ ignoreMobileResize: true });

const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
const params = new URLSearchParams(location.search);
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// Lenis con el reloj de GSAP. En grabación (navigator.webdriver) el script ya suaviza el scroll.
if (!navigator.webdriver && !reducido) {
  const lenis = new window.Lenis({ lerp: 0.08, wheelMultiplier: 1.2 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const destino = a.getAttribute('href');
    if (destino.length < 2) return;
    e.preventDefault(); lenis.scrollTo(destino, { offset: destino === '#revision' ? -40 : 0, duration: 1.4 });
  }));
}

// Cabecera: baja con el aviso de concepto y se vuelve sólida al salir de la prueba
const cabecera = $('#cabecera');
const aviso = $('.aviso-concepto');
const actualizarCabecera = () => {
  const h = aviso.offsetHeight;
  cabecera.style.transform = `translateY(${Math.max(0, h - scrollY)}px)`;
  // sólida en cuanto termina la escena fijada, antes de que el titular suba hacia la navegación
  const fin = window.__finPrueba ?? ($('#carta').getBoundingClientRect().top + scrollY - innerHeight);
  cabecera.classList.toggle('solida', scrollY > fin);
};
addEventListener('scroll', actualizarCabecera, { passive: true });
// Menú en móvil: botón que abre los cuatro enlaces
const botonMenu = $('#menu-boton');
const cerrarMenu = () => { cabecera.classList.remove('abierta'); botonMenu.setAttribute('aria-expanded', 'false'); botonMenu.setAttribute('aria-label', 'Abrir menú'); };
botonMenu.addEventListener('click', () => {
  const abrir = !cabecera.classList.contains('abierta');
  cabecera.classList.toggle('abierta', abrir);
  botonMenu.setAttribute('aria-expanded', String(abrir));
  botonMenu.setAttribute('aria-label', abrir ? 'Cerrar menú' : 'Abrir menú');
});
$$('#menu a').forEach((a) => a.addEventListener('click', cerrarMenu));
addEventListener('keydown', (ev) => { if (ev.key === 'Escape') cerrarMenu(); });
addEventListener('resize', actualizarCabecera);
actualizarCabecera();

// Palabras del titular en spans (para medir y dibujar la textura)
const esMovil = () => innerWidth < 861;
function enPalabras(el) {
  const texto = el.textContent.replace(/\s+/g, ' ').trim();
  el.textContent = '';
  const clave = esMovil() && el.dataset.corteMovil != null ? el.dataset.corteMovil : el.dataset.corte;
  const corte = clave != null ? +clave : -1;
  texto.split(' ').forEach((w, i) => {
    if (i) el.append(i === corte + 1 ? document.createElement('br') : ' ');
    const s = document.createElement('span'); s.className = 'palabra'; s.textContent = w; el.append(s);
  });
}
const titularA = $('#titular');
const titularB = $('#titular-b');
enPalabras(titularA); enPalabras(titularB);

// Lectura de la graduación que cambia con el scroll
const fmt = (n) => (n < 0 ? '−' : '+') + Math.abs(n).toFixed(2).replace('.', ',');
const lectura = { esf: -0.5, cil: -0.25, eje: 90 };
const pintarLectura = () => {
  $('#esf').textContent = fmt(Math.round(lectura.esf * 4) / 4);
  $('#cil').textContent = fmt(Math.round(lectura.cil * 4) / 4);
  $('#eje').textContent = `${Math.round(lectura.eje / 5) * 5}°`;
};

// ---------- 1 · La prueba ----------
async function iniciarPrueba() {
  await Promise.all([
    document.fonts.load('400 120px "Funnel Display"'),
    document.fonts.load('400 16px "Funnel Sans"'),
  ]).catch(() => {});
  await document.fonts.ready;

  let lente = null;
  try {
    const { crearLente } = await import('./lente.js');
    lente = crearLente({ lienzo: $('#lienzo'), escenario: $('#escenario'), titulares: [titularA, titularB] });
    document.body.classList.add('con-gl');
    $('#escenario').dataset.listo = 'true';
    window.__lente = lente;
  } catch (err) {
    console.warn('Sin WebGL: se muestra el titular en HTML', err);
  }

  if (reducido) { lente?.dibujar(); return; }

  const e = lente ? lente.estado : {};
  let a = { fx: 0.6, fy: 0.6 }, b = { fx: 0.5, fy: 0.5 }, reposo = a, final = { z: 9, fx: 0.4, fy: 0.5 };
  let movil = esMovil();
  const colocar = () => {
    if (!lente) return;
    if (movil !== esMovil()) { movil = esMovil(); enPalabras(titularA); enPalabras(titularB); }
    lente.medir();
    a = lente.centroDe(titularA); b = lente.centroDe(titularB);
    // en móvil, en reposo las gafas esperan bajo el titular para que se lea entero
    reposo = esMovil() ? { fx: 0.5, fy: (lente.bloque(titularA).abajo + 36 + lente.altoGafasPx() / 2) / $('#escenario').clientHeight } : a;
    // escritorio: lente centrada en pantalla; móvil: centrada sobre el bloque del titular (la limita el ancho)
    final = lente.encuadreFinal(0.5, esMovil() ? lente.bloque(titularB).y : 0.53);
  };
  colocar();
  Object.assign(e, { fx: reposo.fx, fy: reposo.fy });

  const tl = gsap.timeline({
    defaults: { ease: 'power2.inOut' },
    // fijada con GSAP (no sticky) y desde 1 px para que en reposo la sección sea una pantalla normal
    scrollTrigger: { trigger: '#prueba', start: 'top top-=1', end: () => `+=${innerHeight * (esMovil() ? 2.4 : 3.2)}`, pin: true, refreshPriority: 10, scrub: 0.6, invalidateOnRefresh: true, onRefreshInit: colocar },
  });

  // Prueba uno y dos: la lente se desenfoca y vuelve a enfocar mientras gira
  tl.fromTo(e, { fx: () => reposo.fx, fy: () => reposo.fy, rotY: 0, rotZ: 0, blurLente: 0, fondo: 0 },
    { rotY: -0.46, rotZ: 0.035, blurLente: 10, fondo: 1.5, fx: () => a.fx - 0.035, fy: () => a.fy, duration: 1.4 }, 0.5)
    .to(e, { rotY: 0.34, rotZ: -0.02, blurLente: 0, fondo: 6, fx: () => a.fx + 0.035, duration: 1.5 }, 2.1)
    .to(e, { rotY: 0, rotZ: 0, duration: 0.9 }, 3.6)
    .to(lectura, { esf: -1, cil: -0.5, eje: 80, duration: 1.4, onUpdate: pintarLectura }, 0.5)
    .to(lectura, { esf: -1.25, cil: -0.5, eje: 90, duration: 1.5, onUpdate: pintarLectura }, 2.1)
    .fromTo('.pregunta-1', { autoAlpha: 0, filter: 'blur(10px)', y: 12 }, { autoAlpha: 1, filter: 'blur(0px)', y: 0, duration: 0.6, ease: 'expo.out' }, 0.6)
    .to('.pregunta-1', { autoAlpha: 0, filter: 'blur(10px)', duration: 0.4 }, 2.0)
    .fromTo('.pregunta-2', { autoAlpha: 0, filter: 'blur(10px)', y: 12 }, { autoAlpha: 1, filter: 'blur(0px)', y: 0, duration: 0.6, ease: 'expo.out' }, 2.3)
    .to('.pregunta-2', { autoAlpha: 0, filter: 'blur(10px)', duration: 0.4 }, 3.5)
    .fromTo('.pregunta-3', { autoAlpha: 0, filter: 'blur(10px)', y: 12 }, { autoAlpha: 1, filter: 'blur(0px)', y: 0, duration: 0.6, ease: 'expo.out' }, 3.8)
    .to('.pregunta-3', { autoAlpha: 0, filter: 'blur(10px)', duration: 0.4 }, 4.8)
    .to('.hero-texto-a', { autoAlpha: 0, y: -16, duration: 0.6 }, 4.2);

  // Cambio de enfoque al segundo titular
  if (lente) {
    tl.to(e, { transA: 22, duration: 1.4, ease: 'power2.in' }, 4.4)
      .to(e, { mezcla: 1, duration: 0.9, ease: 'none' }, 5.2)
      .fromTo(e, { transB: 22 }, { transB: 0, duration: 1.4, ease: 'power2.out', immediateRender: false }, 5.5)
      .to(e, { fx: () => b.fx, fy: () => b.fy, rotX: -0.12, duration: 2.4 }, 4.4)
      .to(e, { fondo: 0, duration: 1.4 }, 5.8);
  } else {
    tl.to('.titular-a', { autoAlpha: 0, filter: 'blur(14px)', duration: 1.2 }, 4.4)
      .fromTo('.titular-b', { autoAlpha: 0, filter: 'blur(14px)' }, { autoAlpha: 1, filter: 'blur(0px)', duration: 1.2 }, 5.4);
  }
  tl.fromTo('.hero-texto-b', { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: 'expo.out' }, 5.9)
    .to('.hero-texto-b', { autoAlpha: 0, duration: 0.5 }, 8.0)
    .to('.lectura', { autoAlpha: 0, duration: 0.5 }, 8.0);

  // Te las pones: las gafas vienen hacia la cámara hasta que la lente ocupa la pantalla
  if (lente) {
    // la lente derecha enmarca el titular entero, con el aro a la vista y el borde algo desenfocado;
    // es una lente negativa (miopía, como la graduación de la lectura), así que reduce un poco la imagen
    tl.to(e, { z: () => final.z, fx: () => final.fx, fy: () => final.fy, rotX: 0, rotY: 0, deriva: 0, aumento: 0.72, borde: 6, fondo: 16, duration: 1.4, ease: 'power3.inOut' }, 8.0)
      .to(e, { z: () => lente.zDetras(), aumento: 1, fondo: 0, duration: 0.8, ease: 'power2.in' }, 9.9);
  }
  tl.to({}, { duration: 0.4 }, 10.6);

  if (lente) {
    // se dibuja solo mientras la escena se ve (hasta que termina la fijación y sale de pantalla)
    window.__finPrueba = tl.scrollTrigger.end - 2;
    ScrollTrigger.addEventListener('refresh', () => { window.__finPrueba = tl.scrollTrigger.end - 2; actualizarCabecera(); });
    const visible = () => (scrollY < tl.scrollTrigger.end + innerHeight ? lente.arrancar() : lente.parar());
    addEventListener('scroll', visible, { passive: true });
    lente.arrancar();
    let espera;
    addEventListener('resize', () => { clearTimeout(espera); espera = setTimeout(() => ScrollTrigger.refresh(), 200); });
  }
}

// ---------- 2 · Carta optométrica ----------
function iniciarCarta() {
  $$('.fila').forEach((fila) => {
    const texto = $('.fila-texto', fila);
    const partes = SplitText.create(texto, { type: 'words,chars', wordsClass: 'grupo', charsClass: 'letra', tag: 'span' });
    if (reducido) return;
    gsap.timeline({ scrollTrigger: { trigger: fila, start: 'top 94%', end: 'top 50%', scrub: 0.4 } })
      .fromTo(partes.chars, { filter: 'blur(14px)', autoAlpha: 0.12 }, { filter: 'blur(0px)', autoAlpha: 1, ease: 'power2.out', duration: 1, stagger: { each: 0.05, from: 'random' } }, 0);
    // la nota y la agudeza siempre legibles (5,5:1 de partida); solo ganan brillo al enfocarse la línea
    gsap.timeline({ scrollTrigger: { trigger: fila, start: 'top 94%', end: 'top 70%', scrub: 0.4 } })
      .fromTo([$('.fila-nota', fila), $('.agudeza', fila)], { color: '#8C8981' }, { color: '#A8A59E', duration: 1, ease: 'none' }, 0);
  });
}

// ---------- 3 · Monturas (dibujo técnico en SVG) ----------
const NS = 'http://www.w3.org/2000/svg';
const FORMAS = {
  panto: { b: 0.82, n: 2.6, arriba: 0.06, nariz: 0.12 },
  redonda: { b: 0.97, n: 2.02, arriba: 0, nariz: 0.02 },
  rectangular: { b: 0.6, n: 4.6, arriba: 0.02, nariz: 0.06 },
  octogonal: { b: 0.86, octo: true },
  mariposa: { b: 0.7, n: 2.9, arriba: 0, nariz: 0.1, ala: 0.22 },
};
function radioForma(f, ang) {
  const c = Math.cos(ang), s = Math.sin(ang);
  let r;
  if (f.octo) {
    // octógono regular (lados planos arriba, abajo y a los lados) estirado en vertical por f.b
    const phi = Math.atan2(s / f.b, c);
    const sec = Math.PI / 4;
    const a = (((phi + sec / 2) % sec) + sec) % sec - sec / 2;
    return (1 / Math.cos(a)) / Math.hypot(c, s / f.b);
  }
  r = Math.pow(Math.pow(Math.abs(c), f.n) + Math.pow(Math.abs(s) / f.b, f.n), -1 / f.n);
  r *= 1 + f.arriba * Math.max(0, s);
  r *= 1 - f.nariz * Math.max(0, -c) * Math.max(0, -s);
  if (f.ala) r *= 1 + f.ala * Math.pow(Math.max(0, c), 2) * Math.max(0, s);
  return r;
}
function rutaLente(f, cx, cy, semi, lado) {
  let d = '';
  for (let i = 0; i <= 120; i++) {
    const ang = (i / 120) * Math.PI * 2;
    const r = radioForma(f, ang) * semi;
    const x = cx + lado * Math.cos(ang) * r, y = cy - Math.sin(ang) * r;
    d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return `${d}Z`;
}
function el(tag, attrs, padre) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  padre?.append(n);
  return n;
}
function dibujarMontura(svg) {
  const f = FORMAS[svg.dataset.forma];
  const material = svg.dataset.material;
  const color = svg.dataset.color;
  const calibre = +svg.dataset.calibre, puente = +svg.dataset.puente;
  const k = 2.55; // px por milímetro
  const semi = (calibre * k) / 2, medio = (puente * k) / 2, cy = 104;
  const cxI = 210 - medio - semi, cxD = 210 + medio + semi;
  const grosor = material === 'metal' ? 2.6 : 11;
  const trazo = material === 'cristal' ? 'rgba(220,214,203,0.32)' : color;
  const g = el('g', { class: 'montura' }, svg);
  const alto = semi * radioForma(f, Math.PI / 2);
  // lentes y aros
  for (const [cx, lado] of [[cxI, -1], [cxD, 1]]) {
    const d = rutaLente(f, cx, cy, semi, lado);
    el('path', { d, fill: 'rgba(239,237,232,0.035)', stroke: trazo, 'stroke-width': grosor, 'stroke-linejoin': 'round' }, g);
    if (material !== 'metal') el('path', { d, fill: 'none', stroke: material === 'cristal' ? 'rgba(239,237,232,0.7)' : 'rgba(255,255,255,0.2)', 'stroke-width': 1 }, g);
    // reflejo en la lente
    el('path', { d: `M${cx + lado * -semi * 0.45} ${cy - alto * 0.35} q ${lado * semi * 0.25} ${-alto * 0.25} ${lado * semi * 0.55} ${-alto * 0.3}`, fill: 'none', stroke: 'rgba(239,237,232,0.16)', 'stroke-width': 2, 'stroke-linecap': 'round' }, g);
    // charnela y arranque de varilla
    const xh = cx + lado * semi * radioForma(f, 0.35) * Math.cos(0.35), yh = cy - semi * radioForma(f, 0.35) * Math.sin(0.35);
    el('path', { d: `M${xh} ${yh} l ${lado * 16} -2 l ${lado * 10} 2`, fill: 'none', stroke: trazo, 'stroke-width': material === 'metal' ? 3 : 9, 'stroke-linecap': 'round' }, g);
    if (material === 'cristal') el('path', { d: `M${xh + lado * 4} ${yh - 1} l ${lado * 22} 0`, stroke: 'rgba(239,237,232,0.75)', 'stroke-width': 1.2 }, g);
  }
  // puente
  const yp = cy - alto * 0.5;
  const xi = 210 - medio - 2, xd = 210 + medio + 2;
  el('path', { d: `M${xi} ${yp + 8} C ${xi + 8} ${yp - 10}, ${xd - 8} ${yp - 10}, ${xd} ${yp + 8}`, fill: 'none', stroke: trazo, 'stroke-width': material === 'metal' ? 2.6 : 10, 'stroke-linecap': 'round' }, g);
  if (material === 'metal') {
    for (const lado of [-1, 1]) el('ellipse', { cx: 210 + lado * (medio + 6), cy: cy + alto * 0.05, rx: 4, ry: 8, fill: 'rgba(239,237,232,0.08)', stroke: 'rgba(239,237,232,0.4)', 'stroke-width': 1 }, g);
  }
  // cotas: calibre bajo la lente derecha y puente encima
  const yc = cy + alto + 34;
  const cota = el('g', { class: 'cotas' }, svg);
  const xa = cxD - semi, xb = cxD + semi * radioForma(f, 0);
  el('path', { class: 'cota', d: `M${xa} ${yc} H ${xb} M${xa} ${yc - 5} v 10 M${xb} ${yc - 5} v 10` }, cota);
  el('path', { class: 'cota', d: `M${xa} ${cy} V ${yc - 8} M${xb} ${cy} V ${yc - 8}`, 'stroke-dasharray': '2 4' }, cota);
  const t1 = el('text', { class: 'cota-texto', x: (xa + xb) / 2, y: yc + 20, 'text-anchor': 'middle' }, cota); t1.textContent = `calibre ${calibre}`;
  const ypc = 22;
  el('path', { class: 'cota', d: `M${210 - medio} ${ypc} H ${210 + medio} M${210 - medio} ${ypc - 5} v 10 M${210 + medio} ${ypc - 5} v 10` }, cota);
  const t2 = el('text', { class: 'cota-texto', x: 210 + medio + 10, y: ypc + 4 }, cota); t2.textContent = `puente ${puente}`;
}
function iniciarMonturas() {
  $$('.dibujo').forEach(dibujarMontura);
  if (reducido) return;
  const mm = gsap.matchMedia();
  mm.add('(min-width: 861px)', () => {
    const pista = $('#pista');
    const mover = gsap.to(pista, {
      x: () => -(pista.scrollWidth - innerWidth), ease: 'none',
      scrollTrigger: { trigger: '#monturas', pin: true, start: 'top top-=1', end: () => `+=${pista.scrollWidth - innerWidth}`, scrub: 0.5, invalidateOnRefresh: true },
    });
    $$('.ficha').forEach((f) => {
      gsap.fromTo($('.dibujo', f), { x: 40 }, { x: -40, ease: 'none', scrollTrigger: { trigger: f, containerAnimation: mover, start: 'left right', end: 'right left', scrub: true } });
    });
  });
}

// ---------- 4 · Taller ----------
function iniciarTaller() {
  if (reducido) return;
  gsap.timeline({ scrollTrigger: { trigger: '#taller', start: 'top 90%', end: 'top 20%', scrub: 0.5 } })
    .fromTo('#marco-foto', { clipPath: 'inset(14% 12% 14% 12% round 20px)' }, { clipPath: 'inset(0% 0% 0% 0% round 20px)', ease: 'power2.out', duration: 1 }, 0)
    .fromTo('#marco-foto img', { scale: 1.22 }, { scale: 1, ease: 'power2.out', duration: 1 }, 0);
}

// ---------- 5 · Reserva ----------
function iniciarReserva() {
  const DIAS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  const DIAS_LARGO = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const hoy = new Date();
  const dias = [];
  const cursor = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  if (hoy.getHours() >= 19) cursor.setDate(cursor.getDate() + 1);
  while (dias.length < 6) { if (cursor.getDay() !== 0) dias.push(new Date(cursor)); cursor.setDate(cursor.getDate() + 1); }
  const franjas = (d) => {
    const lista = [];
    const tramos = d.getDay() === 6 ? [[10, 14]] : [[10, 14], [17, 20.5]];
    for (const [a, b] of tramos) for (let h = a; h < b; h += 0.5) lista.push(`${String(Math.floor(h)).padStart(2, '0')}:${h % 1 ? '30' : '00'}`);
    return lista;
  };
  const ocupada = (di, i, hora, d) => {
    if (d.toDateString() === hoy.toDateString()) { const [h, m] = hora.split(':').map(Number); if (h * 60 + m <= hoy.getHours() * 60 + hoy.getMinutes() + 30) return true; }
    return (di * 5 + i * 7 + (di % 3)) % 4 === 0;
  };
  const elDias = $('#dias'), elHoras = $('#horas'), boton = $('#reservar');
  let dia = Math.min(+(params.get('dia') ?? 1) || 0, 5), hora = params.get('hora');

  const pintarDias = () => {
    elDias.innerHTML = '';
    dias.forEach((d, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'dia'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(i === dia));
      b.setAttribute('aria-label', `${DIAS_LARGO[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`);
      b.innerHTML = `<span>${DIAS[d.getDay()]}</span><b>${d.getDate()}</b>`;
      b.addEventListener('click', () => { dia = i; hora = null; pintarDias(); pintarHoras(); });
      elDias.append(b);
    });
  };
  const pintarHoras = () => {
    elHoras.innerHTML = '';
    const d = dias[dia];
    franjas(d).forEach((h, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'hora'; b.textContent = h; b.setAttribute('role', 'radio');
      const llena = ocupada(dia, i, h, d);
      b.disabled = llena; b.setAttribute('aria-checked', String(h === hora && !llena));
      if (llena) b.setAttribute('aria-label', `${h}, ocupada`);
      b.addEventListener('click', () => { hora = h; pintarHoras(); });
      elHoras.append(b);
    });
    boton.disabled = !hora;
    boton.textContent = hora ? `Reservar el ${DIAS_LARGO[d.getDay()]} ${d.getDate()} a las ${hora}` : 'Elige una hora';
  };
  pintarDias(); pintarHoras();

  const confirmar = () => {
    const d = dias[dia];
    $('#confirmacion-texto').textContent = `Te esperamos el ${DIAS_LARGO[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]} a las ${hora ?? '11:30'}.`;
    $('#confirmacion').hidden = false;
    if (!reducido) gsap.fromTo('#confirmacion > *', { autoAlpha: 0, y: 14, filter: 'blur(6px)' }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 0.8, ease: 'expo.out', stagger: 0.07 });
  };
  $('#reserva').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const f = ev.currentTarget;
    const error = $('#error');
    let msg = '';
    if (!hora) msg = 'Elige una hora libre para tu revisión.';
    else if (!f.nombre.value.trim()) msg = 'Falta tu nombre para apuntar la cita.';
    else if (f.telefono.value.replace(/\D/g, '').length < 9) msg = 'Revisa el teléfono: necesitamos nueve cifras para avisarte si hay un cambio.';
    else if (!f.acepto.checked) msg = 'Marca la casilla para que podamos guardar tus datos de la cita.';
    error.hidden = !msg; error.textContent = msg;
    if (msg) return;
    boton.classList.add('enviando'); boton.textContent = 'Reservando…';
    setTimeout(() => { boton.classList.remove('enviando'); confirmar(); $('#confirmacion').focus({ preventScroll: true }); }, 900);
  });
  if (params.get('estado') === 'enviada') { if (!hora) hora = '11:30'; confirmar(); }
}

iniciarCarta();
iniciarMonturas();
iniciarTaller();
iniciarReserva();
pintarLectura();
iniciarPrueba().then(() => { ScrollTrigger.sort(); ScrollTrigger.refresh(); actualizarCabecera(); });
