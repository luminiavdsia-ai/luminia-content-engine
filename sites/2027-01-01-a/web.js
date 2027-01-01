import { crearFruta, crearAro, crearRender, estudio, QUEDA, THREE } from './fruta.js';
const { gsap, ScrollTrigger, Lenis } = window; gsap.registerPlugin(ScrollTrigger);
const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)];
const raiz = document.documentElement, movil = () => innerWidth <= 820;
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), tramo = (p, a, b) => lim((p - a) / (b - a)), mez = (a, b, t) => a + (b - a) * t;
const sua = (t) => t * t * (3 - 2 * t), inout = gsap.parseEase('power3.inOut'), salir = gsap.parseEase('power3.out'), entrar = gsap.parseEase('power2.in');
const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ZONAS = { medias: ['Medias piernas', 60], axilas: ['Axilas', 35], ingles: ['Ingles', 45], labio: ['Labio superior', 25], espalda: ['Espalda', 80], enteras: ['Piernas enteras', 95], brazos: ['Brazos', 50], cara: ['Cara completa', 55] };
const euros = (b) => QUEDA.slice(0, 6).map((q) => Math.round(b * q));

let webgl = true; try { webgl = !!document.createElement('canvas').getContext('webgl2'); } catch { webgl = false; }
const quieto = reducido || !webgl; if (quieto) raiz.classList.add('quieto');

const SCRUB = navigator.webdriver ? true : 0.3; // en grabación, un dibujo por fotograma
let lenis = null;
if (!navigator.webdriver && !reducido) { // en grabación, el script ya suaviza el scroll
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 1.2 }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
}
const irA = (el) => (lenis ? lenis.scrollTo(el, { duration: 1.6, lock: true }) : window.scrollTo({ top: el.getBoundingClientRect().top + scrollY, behavior: 'instant' }));
$$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => { const d = $(a.getAttribute('href')); if (!d) return; e.preventDefault(); if (a.dataset.zona) elegirZona(a.dataset.zona); irA(d); if (a.classList.contains('salto')) $('#zonas-chips input:checked').focus(); }));

const ver = (el, v, extra = {}) => gsap.set(el, { autoAlpha: v, ...extra });
const tareas = [];
const seguir = (sel, cb, suavizado = SCRUB) => { const o = { p: 0 }; gsap.to(o, { p: 1, ease: 'none', onUpdate: () => cb(o.p), scrollTrigger: { trigger: sel, start: 'top top', end: 'bottom bottom', scrub: suavizado } }); cb(0); ScrollTrigger.addEventListener('refresh', () => cb(o.p)); };

/* ======================= hero ======================= */
function hero() {
  const lienzo = $('#lienzo-hero'), r = crearRender(lienzo), esc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(20, 1, 0.05, 60); estudio(r, esc);
  const f = crearFruta('melocoton', { modo: 0, densidad: movil() ? 0.62 : 1 }), aro = crearAro(1.5); esc.add(f.grupo, aro);
  const INC = 0.34, eje = new THREE.Vector3(0, Math.cos(INC), Math.sin(INC)); f.U.uEje.value.copy(eje); aro.rotation.x = INC;
  let p = 0, sucio = true, alto = 1, ancho = 1; const intro = { c: 0 }; const spans = $$('#titular span');
  const medir = () => { ancho = lienzo.clientWidth; alto = lienzo.clientHeight; r.setSize(ancho, alto, false); cam.aspect = ancho / alto; cam.updateProjectionMatrix(); gsap.set('#palabron', { clearProps: 'transform' }); const q = $('#hueco').getBoundingClientRect(), b = $('#hero .fijo').getBoundingClientRect(), em = parseFloat(getComputedStyle($('#palabron')).fontSize); hueco.x = q.left + q.width / 2 - b.left; hueco.d = em * 0.62; hueco.y = q.bottom - b.top - hueco.d * 0.46; sucio = true; };
  const hueco = { x: 0, y: 0, d: 1 }; medir(); addEventListener('resize', medir); document.fonts.ready.then(medir);
  const eur = [...euros(60), 0]; let txt = '';
  const pintar = () => {
    const m = movil(), VH = 2 * 9 * Math.tan(Math.PI / 18), VW = VH * cam.aspect;
    const centro = inout(tramo(p, 0.01, 0.12)), paso = tramo(p, 0.11, 0.80) * 6.75, fin = tramo(p, 0.79, 0.90), zoom = sua(tramo(p, 0.915, 0.985));
    const esc0 = m ? 0.56 : 1.02, esc1 = m ? 0.43 : 0.82, esc2 = hueco.d / 2 * (VH / alto);
    const u = VH / alto, f2 = inout(fin), cz = sua(tramo(p, 0.905, 0.95));
    const s = mez(mez(esc0, esc1, centro), esc2, f2);
    f.grupo.scale.setScalar(s); aro.scale.setScalar(s);
    f.grupo.position.set(mez(mez(m ? 0.06 : VW * 0.245, 0, centro), (hueco.x - ancho / 2) * u * (1 - cz), f2), mez(mez(m ? -0.16 : 0.0, m ? 0.06 : 0.02, centro), (alto / 2 - hueco.y) * u * (1 - cz), f2), 0);
    f.giro.rotation.set(mez(INC, 0.1, inout(tramo(p, 0.80, 0.92))), mez(-0.75, 0.15, centro) + tramo(p, 0.11, 0.80) * 1.0 + salir(tramo(p, 0.79, 0.92)) * 5.0, 0);
    // aro: baja, sube, baja… una pasada por sesión
    const k = Math.min(5, Math.floor(paso)), q = lim((paso - k - 0.14) / 0.72), dir = k % 2 ? -1 : 1; let pos = dir * mez(1.3, -1.3, q);
    const llega = salir(tramo(paso, -0.02, 0.14)), sale = entrar(tramo(paso, 5.87, 6.5)); pos += (1 - llega) * 2.4 + sale * 3;
    aro.position.copy(eje).multiplyScalar(pos * s).add(f.grupo.position); aro.visible = paso > 0.001 && paso < 6.55;
    f.U.uPaso.value = paso; f.U.uAro.value = pos; f.U.uLuz.value = Math.sin(Math.PI * q) ** 0.5 || 0; f.U.uCrece.value = intro.c;
    f.pelo.visible = paso < 6.72; f.pelo.geometry.instanceCount = Math.ceil(f.n * QUEDA[lim(Math.floor(paso - 0.7), 0, 5)]); // los pelos van ordenados: los que ya cayeron no se dibujan
    cam.position.set(0, 0, s * 1.02 + (9 - s * 1.02) * Math.pow(0.012, zoom)); cam.lookAt(0, 0, 0);
    f.sincronizar(cam, alto * r.getPixelRatio()); r.render(esc, cam);
    // textos
    spans.forEach((el, i) => gsap.set(el, { xPercent: -(125 + i * 12) * entrar(tramo(p, 0.005 + i * 0.012, 0.085 + i * 0.012)) }));
    ver('#entrada', 1 - tramo(p, 0.005, 0.045)); const mar = Math.min(tramo(p, 0.10, 0.125), 1 - tramo(p, 0.80, 0.825)); ver('#marcador', mar);
    const pr = Math.round(mez(eur[k], eur[k + 1], sua(q))), qu = Math.round(mez(QUEDA[k], QUEDA[k + 1], sua(q)) * 100), ses = k + 1, nuevo = `${ses}|${pr}|${qu}`;
    if (nuevo !== txt) { txt = nuevo; $('#m-ses').textContent = `Sesión ${ses}`; $('#m-eur').textContent = pr; $('#m-queda').textContent = qu ? `Te queda el ${qu} % del pelo` : 'Ya no te queda pelo'; }
    const pa = tramo(p, 0.82, 0.90), zk = (9 - s) / (cam.position.z - s); ver('#palabron', pa > 0 && zk < 6 ? 1 : 0, { transformOrigin: `${hueco.x}px ${hueco.y - $('#palabron').offsetTop}px`, x: (ancho / 2 - hueco.x) * cz, y: (alto / 2 - hueco.y) * cz, scale: zk }); $$('#palabron i').forEach((el, i) => gsap.set(el, { yPercent: 130 * (1 - salir(tramo(pa, i * 0.1, 0.6 + i * 0.1))) }));
    ver('#definicion', Math.min(tramo(p, 0.85, 0.885), 1 - tramo(p, 0.92, 0.94)));
    lienzo.style.opacity = 1 - tramo(p, 0.985, 0.999); $('#hero .fijo').style.backgroundColor = p > 0.97 ? '#F0895F' : '';
  };
  // el cursor peina el pelo
  const rayo = new THREE.Raycaster(), v2 = new THREE.Vector2(), bola = new THREE.Sphere(), toque = new THREE.Vector3(); const dedo = { f: 0 };
  const fx = gsap.quickTo(dedo, 'f', { duration: 0.5, ease: 'power2.out', onUpdate: () => { f.U.uFuerza.value = dedo.f; sucio = true; } });
  const obj = new THREE.Vector3(0, 0, 9);
  $('#hero .fijo').addEventListener('pointermove', (e) => { if (e.pointerType === 'touch' || p > 0.8) return; v2.set((e.clientX / ancho) * 2 - 1, 1 - (e.clientY / alto) * 2); rayo.setFromCamera(v2, cam); bola.set(f.grupo.position, f.grupo.scale.x * 1.02);
    if (rayo.ray.intersectSphere(bola, toque)) { obj.copy(toque).sub(f.grupo.position).divideScalar(f.grupo.scale.x); if (dedo.f < 0.05) f.U.uDedo.value.copy(obj); fx(1); } else fx(0); });
  $('#hero .fijo').addEventListener('pointerleave', () => fx(0));
  seguir('#hero', (x) => { p = x; sucio = true; });
  gsap.to(intro, { c: 1, duration: 2.2, ease: 'power2.out', delay: 0.15, onUpdate: () => { sucio = true; } });
  gsap.from(spans, { yPercent: 24, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.09 });
  tareas.push(() => { const d = f.U.uDedo.value; if (dedo.f > 0.01 && d.distanceToSquared(obj) > 1e-5) { d.lerp(obj, 0.16); sucio = true; } if (!sucio || $('#hero').getBoundingClientRect().bottom < -50) return; sucio = false; pintar(); });
}

/* ======================= recuento ======================= */
function cuenta() {
  const c = $('#lienzo-piel'), x = c.getContext('2d'); let p = 0, W, H, sucio = true, pelos = [], dentro = [], Q; const num = $('#c-num');
  let s = 7; const az = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const preparar = () => {
    const d = Math.min(devicePixelRatio || 1, 2); W = c.clientWidth; H = c.clientHeight; c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); s = 7; const m = movil();
    const L = m ? Math.min(W - 72, H * 0.36) : Math.min(W * 0.44, H * 0.74); Q = m ? { x: (W - L) / 2, y: H * 0.43, l: L } : { x: W - L - W * 0.07, y: (H - L) / 2 + H * 0.02, l: L };
    dentro = []; pelos = []; const cols = [9, 8, 9, 8, 8, 8, 8, 9, 8]; // 75 pelos
    cols.forEach((n, j) => { for (let i = 0; i < n; i++) dentro.push({ x: Q.x + Q.l * (0.055 + ((i + 0.3 + az() * 0.35 + (j % 2) * 0.15) / n) * 0.9), y: Q.y + Q.l * ((j + 0.62 + az() * 0.25) / 9.3) }); });
    const orden = dentro.map((_, i) => i).sort((a, b) => ((a * 7919 + 13) % 75) - ((b * 7919 + 13) % 75)); orden.forEach((i, k) => { dentro[i].cae = k < 21 ? k / 21 : -1; });
    let n = 0; dentro.forEach((h, i) => { h.n1 = i + 1; if (h.cae < 0) h.n2 = ++n; });
    const sep = Q.l / 8.6; const cajas = ['#t-cuenta', '#c-uno', '#c-dos', '.c-cifra'].map((q) => { const r = $(q).getBoundingClientRect(), b = c.getBoundingClientRect(), g = m ? 6 : 22; return [r.left - b.left - sep - g, r.top - b.top - g, r.right - b.left + g, r.bottom - b.top + g * 1.6]; }); cajas.push([0, 0, W, m ? 66 : 92]);
    for (let yy = -sep; yy < H + sep * 2; yy += sep) for (let xx = -sep; xx < W + sep; xx += sep) { const h = { x: xx + az() * sep * 0.8, y: yy + az() * sep * 0.8 }; const g = 6; if (h.x > Q.x - g && h.x < Q.x + Q.l + g && h.y > Q.y - g && h.y < Q.y + Q.l + 46) continue; if (cajas.some((q) => h.x > q[0] && h.x < q[2] && h.y > q[1] && h.y < q[3])) continue; h.cae = az() < 0.28 ? az() : -1; pelos.push(h); }
    [...dentro, ...pelos].forEach((h) => { h.a = -0.75 + (az() - 0.5) * 0.5 + Math.sin(h.x * 0.004 + h.y * 0.006) * 0.3; h.l = Q.l * (0.085 + az() * 0.045); h.r = az(); }); sucio = true;
  };
  const pelo = (h, cre, cae, alfa) => { // tira que se afina, con su sombra en la piel
    if (cre <= 0) return; const l = h.l * cre, g = (movil() ? 3 : 4.4); x.save(); x.globalAlpha = alfa * (1 - tramo(cae, 0.7, 1)); x.translate(h.x + cae * 30 * (h.r - 0.5), h.y + cae * cae * Q.l * 0.55); x.rotate(h.a + cae * (h.r - 0.5) * 5);
    const tira = () => { x.beginPath(); x.moveTo(0, -g / 2); x.quadraticCurveTo(l * 0.55, -g * 0.5, l, l * 0.34); x.quadraticCurveTo(l * 0.5, g * 1.1, 0, g / 2); x.arc(0, 0, g / 2, Math.PI / 2, -Math.PI / 2); x.fill(); };
    if (cae < 0.02) { x.save(); x.rotate(0.28); x.fillStyle = 'rgba(122,36,20,.26)'; tira(); x.restore(); } x.fillStyle = '#2E0B26'; tira(); x.restore();
  };
  const pintar = () => {
    x.fillStyle = '#F0895F'; x.fillRect(0, 0, W, H); const m = movil(), brote = tramo(p, -0.01, 0.10), marco = inout(tramo(p, 0.05, 0.17)), c1 = tramo(p, 0.17, 0.46), cae = tramo(p, 0.52, 0.66), c2 = tramo(p, 0.68, 0.90);
    const cre = (h) => salir(lim(brote * 1.7 - h.r * 0.7)), cd = (h) => (h.cae < 0 ? 0 : lim(cae * 1.6 - h.cae * 0.6));
    pelos.forEach((h) => pelo(h, cre(h), cd(h), mez(1, 0.5, marco)));
    if (marco > 0) { const l = Q.l * marco, ox = Q.x + (Q.l - l) / 2, oy = Q.y + (Q.l - l) / 2; x.fillStyle = '#FFC9AC'; x.beginPath(); x.roundRect(ox, oy, l, l, 14); x.fill(); x.lineWidth = m ? 5 : 8; x.strokeStyle = '#fff'; x.stroke(); }
    const n1 = Math.round(c1 * 75), n2 = Math.round(c2 * 54), seg = cae > 0.02; x.font = `600 ${m ? 11 : 15}px "Anek Latin"`; x.textAlign = 'right';
    dentro.forEach((h) => { const ok = seg ? h.n2 && h.n2 <= n2 : h.n1 <= n1; pelo(h, cre(h), cd(h), marco < 1 || ok ? 1 : mez(1, 0.42, marco)); if (ok && !(seg && h.cae >= 0)) { if (m) { x.fillStyle = '#9E1420'; x.beginPath(); x.arc(h.x, h.y, 4, 0, 7); x.fill(); } else { x.fillStyle = '#9E1420'; x.fillText(seg ? h.n2 : h.n1, h.x - 5, h.y + 13); } } });
    num.textContent = seg ? Math.round(75 - 21 * cae) : n1; ver('.c-cifra', tramo(p, 0.14, 0.18)); ver('#c-uno', 1 - tramo(p, 0.52, 0.57)); ver('#c-dos', tramo(p, 0.58, 0.64));
  };
  preparar(); addEventListener('resize', preparar); document.fonts.ready.then(preparar); seguir('#cuenta', (v) => { p = v; sucio = true; });
  tareas.push(() => { const b = $('#cuenta').getBoundingClientRect(); if (!sucio || b.top > innerHeight || b.bottom < 0) return; sucio = false; pintar(); });
}

/* ======================= zonas: galería que pasa por el aro y caja ======================= */
const gal = { x: 0, W: 1, salaOsc: 1e9, caja: 0 };
function zonas() {
  const lienzo = $('#lienzo-zonas'), r = crearRender(lienzo), esc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(20, 1, 0.05, 60); estudio(r, esc, '#E6D8F0');
  const aro = crearAro(1.5), YAW = 0.5, eje = new THREE.Vector3(Math.cos(YAW), 0, -Math.sin(YAW)).normalize(); aro.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), eje); esc.add(aro);
  const sec = $('#zonas'), pista = $('#pista'), salas = $$('[data-sala]'), titulos = salas.map((a) => $('.gigante', a)), fichas = salas.map((a) => $('.ficha', a)), rej = $('#rejilla'), celda = $('.c-mem');
  const base = [[0.1, 0.2, 0.25], [0.25, -0.4, 0.1], [0.3, 0, 0.1], [0.28, 0.2, 0.06]];
  const frutas = ['kiwi', 'coco', 'rambutan', 'membrillo'].map((t, i) => { const f = crearFruta(t, { densidad: movil() ? 0.6 : 1, detalle: 0.8 }); f.giro.rotation.set(...base[i]); f.q0 = f.giro.quaternion.clone(); f.U.uEje.value.copy(eje); esc.add(f.grupo); return f; });
  const capa = document.createElement('div'); capa.className = 'fichas'; $('.fijo', sec).append(capa); fichas.forEach((f, i) => { if (salas[i].classList.contains('osc')) f.classList.add('osc'); f.style.setProperty('--f', getComputedStyle(salas[i]).getPropertyValue('--f')); capa.append(f); }); // por encima del lienzo
  let W, H, T, tr, tot, p = 0, sucio = true, G = {};
  const medir = () => {
    W = lienzo.clientWidth; H = innerHeight; r.setSize(W, lienzo.clientHeight, false); H = lienzo.clientHeight; cam.aspect = W / H; cam.updateProjectionMatrix();
    T = pista.scrollWidth - W; const k = movil() ? 2.1 : 1.05; tr = { pista: T * k, aro: H * 0.7, caja: H * 1.5, queda: H * 0.5 }; tot = tr.pista + tr.aro + tr.caja + tr.queda; sec.style.height = `${tot + H}px`;
    salas.forEach((a, i) => { fichas[i].style.left = `calc(${a.offsetLeft}px + ${movil() ? '20px' : 'var(--m)'})`; }); gsap.set(rej, { clearProps: 'transform' }); const c = celda.getBoundingClientRect(), g = rej.getBoundingClientRect(), a = $('#zonas .fijo').getBoundingClientRect();
    G = { gx: g.left - a.left, gy: g.top - a.top, cx: c.left - g.left, cy: c.top - g.top, w: c.width, h: c.height }; sucio = true;
  };
  medir(); ScrollTrigger.addEventListener('refreshInit', medir); ScrollTrigger.addEventListener('refresh', () => { sucio = true; }); gal.medir = medir;
  const giro = new THREE.Quaternion();
  const pintar = () => {
    const m = movil(), y = p * tot, x = Math.min(y / tr.pista, 1) * T, fa = tramo(y, tr.pista, tr.pista + tr.aro), fc = tramo(y, tr.pista + tr.aro, tr.pista + tr.aro + tr.caja), z = inout(fc);
    gal.x = x; gal.W = W; gal.caja = fc; gsap.set([pista, capa], { x: -x });
    const VH = 2 * 9 * Math.tan(Math.PI / 18), u = VH / H, S = m ? 0.45 : 0.75, cy = m ? 0.02 : 0.12;
    // la caja: la celda del membrillo llena la pantalla y se aleja hasta verse la caja entera
    const esc0 = Math.max(W / G.w, H / G.h) * 1.06, e = Math.exp(mez(Math.log(esc0), 0, z)), c0x = W / 2, c0y = H / 2, c1x = G.gx + G.cx + G.w / 2, c1y = G.gy + G.cy + G.h / 2; const t = esc0 > 1.001 ? (esc0 - e) / (esc0 - 1) : 1;
    const ccx = mez(c0x, c1x, t), ccy = mez(c0y, c1y, t); gsap.set(rej, { x: ccx - G.gx - (G.cx + G.w / 2) * e, y: ccy - G.gy - (G.cy + G.h / 2) * e, scale: e });
    ver('#caja', fc > 0 ? 1 : 0); gsap.set('#rejilla b,#rejilla i,.tit', { opacity: tramo(fc, 0.55, 0.9) });
    $('#rejilla').style.pointerEvents = fc > 0.95 ? '' : 'none'; celda.style.backgroundColor = gsap.utils.interpolate('#2E0B26', '#451638', tramo(fc, 0.05, 0.6));
    const aroX = m ? 0 : 0, arx = aroX + entrar(fa) * (W * u * 0.5 + 2.4) * 1.0, arE = S * 1.0;
    const sal0 = pista.firstElementChild.offsetWidth; gal.salaOsc = sal0 + 3 * W - x;
    frutas.forEach((f, i) => {
      const px = sal0 + i * W + W / 2 - x - W / 2; let X = px * u, Y = cy, s = S; f.grupo.visible = Math.abs(px) < W * 1.0 + 200; if (!f.grupo.visible) return;
      if (i === 3 && fc > 0) { s = S * mez(1, (G.h * (m ? 1.02 : 0.98)) / H * (m ? 1.9 : 1), t); X = (ccx - W / 2) * u + (m ? 0.16 * t : 0); Y = -(ccy - H / 2) * u + mez(cy, -G.h * u * (m ? 0.03 : 0.05), t); }
      f.grupo.position.set(X, Y, 0); f.grupo.scale.setScalar(s); giro.setFromAxisAngle(eje, lim(px / W, -1, 1) * 0.9 + (i === 3 ? fa * 0.35 : 0)); f.giro.quaternion.copy(giro).multiply(f.q0);
      const corte = ((arx - X) * eje.x) / s; f.U.uCorte.value = i === 3 && fc > 0 ? 50 : corte; f.U.uAro.value = corte; f.U.uLuz.value = 1 - tramo(Math.abs(corte), 1.2, 1.6); f.pelo.visible = f.U.uCorte.value < 4;
      f.sincronizar(cam, H * r.getPixelRatio());
      gsap.set(titulos[i], { x: px * (m ? 0.5 : 0.28), yPercent: -50, y: 0 }); ver(fichas[i], i === 3 ? 1 - tramo(fa, 0.6, 1) : 1); if (i === 3) ver(titulos[3], 1 - tramo(fa, 0.7, 1));
    });
    aro.position.set(arx, cy, 0); aro.scale.setScalar(arE); const ent = tramo(x, sal0 - W * 0.98, sal0 - W * 0.42); aro.position.y = cy + (1 - salir(ent)) * 3.6; aro.visible = ent > 0 && fa < 1;
    cam.position.set(0, 0, 9); r.render(esc, cam);
  };
  return () => { seguir('#zonas', (v) => { p = v; sucio = true; }); tareas.push(() => { const b = sec.getBoundingClientRect(); if (!sucio || b.top > innerHeight * 1.2 || b.bottom < 0) return; sucio = false; pintar(); }); };
}

/* ======================= separadores de pelo ======================= */
$$('.lista li').forEach((li, i) => {
  li.insertAdjacentHTML('afterbegin', `<svg class="pelo" viewBox="0 0 800 40" preserveAspectRatio="none" aria-hidden="true"><path/></svg>`); const path = $('path', li), o = { k: quieto ? 1 : 0 }, sg = i % 2 ? -1 : 1;
  const dib = () => { const l = 800 * (0.02 + 0.98 * o.k), c = (1 - o.k) * 46 * sg, n = 26; const a = [], b = []; for (let j = 0; j <= n; j++) { const t = j / n, yy = 20 + Math.sin(t * 5.2 + i) * (5 + c) * t, w = 2.3 * Math.pow(1 - t, 0.5); a.push(`${(t * l).toFixed(1)} ${(yy - w).toFixed(2)}`); b.unshift(`${(t * l).toFixed(1)} ${(yy + w).toFixed(2)}`); } path.setAttribute('d', `M${a.join('L')}L${b.join('L')}Z`); };
  dib(); if (!quieto) gsap.to(o, { k: 1, ease: 'power2.out', onUpdate: dib, scrollTrigger: { trigger: li, start: 'top 96%', end: 'top 48%', scrub: SCRUB } });
});

/* ======================= reserva ======================= */
const estado = { zona: 'medias', dia: null, hora: null };
const chip = (n, v, t, on, al) => `<label><input type="radio" name="${n}" value="${v}" ${on ? 'checked' : ''} ${al ? `aria-label="${al}"` : ''}><span>${t}</span></label>`;
$('#zonas-chips').innerHTML = Object.entries(ZONAS).map(([k, [n]]) => chip('zona', k, n, k === 'medias')).join('');
const FEST = ['1-1', '6-1', '1-5', '7-7', '15-8', '12-10', '1-11', '3-12', '6-12', '8-12', '25-12'], dias = []; for (let d = new Date(), i = 1; dias.length < 5; i++) { const q = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i); if (q.getDay() && !FEST.includes(`${q.getDate()}-${q.getMonth() + 1}`)) dias.push(q); }
const corto = (d) => { const t = d.toLocaleDateString('es-ES', { weekday: 'short' }).replace('.', ''); return `${t[0].toUpperCase()}${t.slice(1)} ${d.getDate()} ${d.toLocaleDateString('es-ES', { month: 'short' }).replace('.', '')}`; }, largo = (d) => d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '');
$('#dias').innerHTML = dias.map((d, i) => chip('dia', i, corto(d), 0, largo(d))).join('');
const horas = () => { const sab = estado.dia !== null && dias[estado.dia].getDay() === 6, h = sab ? ['10:00', '11:15', '12:30'] : ['9:30', '11:00', '13:15', '17:00', '18:45', '20:00']; if (!h.includes(estado.hora)) estado.hora = null; $('#horas').innerHTML = h.map((t) => chip('hora', t, t, t === estado.hora)).join(''); }; horas();
let sm = 5; const rz = () => { sm = (sm * 16807) % 2147483647; return sm / 2147483647; };
const mechon = Array.from({ length: 50 }, (_, i) => { const a = 4 + (i * 37 % 50) * 1.84, b = 40 + rz() * 72, t = (rz() - 0.35) * 26; return `M${a.toFixed(1)} 160q${(t * 0.1).toFixed(1)} ${(-b * 0.55).toFixed(1)} ${t.toFixed(1)} ${(-b).toFixed(1)}`; });
$('#matas').innerHTML = QUEDA.slice(0, 6).map((q, i) => `<div class="mata"><svg viewBox="0 0 100 160" preserveAspectRatio="none" aria-hidden="true">${mechon.map((d, j) => `<path d="${d}" vector-effect="non-scaling-stroke" class="no" data-v="${j < Math.round(q * 50) ? 1 : 0}" style="transition-delay:${(i * 60 + (j % 10) * 14)}ms"/>`).join('')}</svg><b></b><small>${i + 1}.ª</small></div>`).join('');
function crecer() { $$('#matas path').forEach((q) => q.classList.toggle('no', q.dataset.v === '0')); }
function prevision() { const [n, b] = ZONAS[estado.zona], e = euros(b); $('#p-zona').textContent = n; $$('#matas b').forEach((x, i) => { x.textContent = `${e[i]} €`; }); $('#p-total').textContent = `${e.reduce((a, c) => a + c)} €`; boton(); }
function boton() { $('#enviar').textContent = `Reservar ${ZONAS[estado.zona][0].toLowerCase()}${estado.dia !== null ? `, ${largo(dias[estado.dia]).replace(/ de .*/, '')}` : ''}${estado.hora ? ` a las ${estado.hora}` : ''}`; }
function rebrota() { $$('#matas path').forEach((q) => q.classList.add('no')); setTimeout(crecer, 120); }
function volver() { $('#hecho').hidden = true; $('#prev').hidden = false; $('#enviar').hidden = false; }
function elegirZona(z) { estado.zona = z; $(`input[name=zona][value=${z}]`).checked = true; volver(); prevision(); rebrota(); }
const fallo = (id, mal) => { const el = $(id); el.classList.toggle('mal', mal); $('.error', el).hidden = !mal; return mal ? el : null; };
$('#formulario').addEventListener('change', (e) => { const t = e.target; if (t.name === 'zona') return elegirZona(t.value); volver(); if (t.name === 'dia') { estado.dia = +t.value; horas(); fallo('#f-dia', false); } if (t.name === 'hora') { estado.hora = t.value; fallo('#f-hora', false); } boton(); });
const telOk = () => /^(\+34)?[6-9]\d{8}$/.test($('#telefono').value.replace(/[\s.-]/g, ''));
$('#nombre').addEventListener('input', () => $('#nombre').value.trim() && fallo('#f-nombre', false)); $('#telefono').addEventListener('input', () => telOk() && fallo('#f-tel', false));
$('#formulario').addEventListener('submit', (e) => {
  e.preventDefault(); const n = $('#nombre').value.trim(); const mal = [fallo('#f-dia', estado.dia === null), fallo('#f-hora', !estado.hora), fallo('#f-nombre', !n), fallo('#f-tel', !telOk())].filter(Boolean)[0];
  if (mal) { mal.scrollIntoView({ block: 'center' }); $('input', mal).focus({ preventScroll: true }); return; }
  $('#h-tit').textContent = `Te esperamos, ${n.split(' ')[0]}`; $('#h-texto').textContent = `${ZONAS[estado.zona][0]}, el ${largo(dias[estado.dia])} a las ${estado.hora}. Contamos gratis y, si empiezas ese día, pagas ${ZONAS[estado.zona][1]} €.`;
  $('#prev').hidden = true; $('#hecho').hidden = false; $('#enviar').hidden = true; $('#h-tit').focus({ preventScroll: true }); if (movil()) $('.prevision').scrollIntoView({ block: 'center' });
});
$('#cambiar').addEventListener('click', () => { volver(); $('#f-zona').scrollIntoView({ block: 'center' }); $('#zonas-chips input:checked').focus({ preventScroll: true }); });
prevision(); ScrollTrigger.create({ trigger: '.prevision', start: 'top 80%', once: true, onEnter: crecer }); if (quieto) crecer();

/* ======================= cabecera, barra y pie ======================= */
const clon = $('#cab').cloneNode(true); clon.removeAttribute('id'); clon.classList.add('izq-clara', 'der-clara'); clon.style.visibility = 'hidden'; clon.style.transition = 'none'; $('#cab').after(clon); let corteAntes = -1, yAntes = 0;
$$('a[href^="#"]', clon).forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); irA($(a.getAttribute('href'))); }));
function cabecera() {
  const c = $('#cab'), rz = $('#zonas').getBoundingClientRect(), v = innerHeight; const en = !quieto && rz.top <= 40 && rz.bottom > 40; const ox = gal.caja > 0 ? -1 : gal.salaOsc;
  const y = scrollY, tras = !quieto ? rz.bottom < v - 1 : rz.bottom <= 40, mueve = Math.abs(y - yAntes) > 4, baja = y > yAntes;
  // al irse la caja de precios, la cabecera clara sube con ella; si se vuelve hacia arriba, entra la otra con fondo
  const corte = !en ? innerWidth : !tras ? lim(ox, 0, innerWidth) : mueve && !baja ? innerWidth : corteAntes < 0 ? 0 : corteAntes;
  clon.style.transform = `translateY(${Math.min(0, rz.bottom - v)}px)`; clon.style.opacity = gal.caja > 0 ? Math.max(1 - tramo(gal.caja, 0, 0.12), tramo(gal.caja, 0.88, 1)) : 1;
  if (corte !== corteAntes) { corteAntes = corte; c.style.clipPath = `inset(0 ${innerWidth - corte}px 0 0)`; clon.style.clipPath = `inset(0 0 0 ${corte}px)`; clon.style.visibility = corte < innerWidth ? 'visible' : 'hidden'; }
  const h = $('#hero').getBoundingClientRect(), b = $('#reserva').getBoundingClientRect();
  $('#barra').classList.toggle('si', h.top < -v * 0.5 && b.top > v * 0.85 && !(en && gal.caja === 0 && movil()));
  // después de la galería la cabecera se aparta al bajar y vuelve, con fondo, al subir
  if (mueve || !tras) { c.classList.toggle('fuera', tras && baja); yAntes = y; }
  c.style.backgroundColor = tras ? getComputedStyle([...$$('#noes,#reserva,#pie')].reverse().find((q) => q.getBoundingClientRect().top <= 40) || $('#noes')).backgroundColor : '';
}

if (!quieto) {
  const z = zonas(); hero(); cuenta(); z();
  gsap.fromTo('#rueda', { xPercent: 42, rotation: 75 }, { xPercent: 0, rotation: 0, ease: 'none', scrollTrigger: { trigger: '#pie', start: 'top bottom', end: 'bottom bottom', scrub: SCRUB } });
  let a = innerWidth; addEventListener('resize', () => { if (innerWidth !== a) { a = innerWidth; gal.medir(); ScrollTrigger.refresh(); } });
}
gsap.ticker.add(() => { tareas.forEach((t) => t()); cabecera(); });
document.fonts.ready.then(() => ScrollTrigger.refresh());
