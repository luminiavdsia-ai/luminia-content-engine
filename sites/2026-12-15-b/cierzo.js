// «Cierzo»: retrato de partículas que trae el viento del noroeste.
// Adaptado de lab/efectos/particulas.html. Todo se dibuja a partir del tiempo:
// ?t=segundos o window.__t fijan el instante para capturar fotograma a fotograma.
import * as THREE from 'three';

function reloj() {
  const p = new URLSearchParams(location.search);
  if (p.has('t')) window.__t = parseFloat(p.get('t'));
  const inicio = performance.now();
  return () => (typeof window.__t === 'number' ? window.__t : (performance.now() - inicio) / 1000);
}
const cargar = (src) => new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = src; });

const lienzo = document.getElementById('cierzo');
const hero = document.getElementById('inicio');
const reducir = matchMedia('(prefers-reduced-motion: reduce)').matches;
const t = reloj();

// Recorte de la foto donde está el gato (normalizado)
const RECORTE = { x0: 0.2, x1: 0.77, y0: 0.0, y1: 0.86 };
const HUESO = [0.925, 0.906, 0.863];
const AZAFRAN = [0.914, 0.659, 0.227];
const FOV = 35, DIST = 6;
const DURACION_ENTRADA = 4.6;

async function iniciar() {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: false, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  } catch (e) {
    document.documentElement.classList.add('sin-webgl');
    return;
  }
  const img = await cargar('img/pixabay-778315-1280.webp');
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
  camera.position.set(0, 0, DIST);

  let gato = null, viento = null, medidas = null;
  const raton = { x: 0, y: 0, fuerza: 0, objetivo: 0 };

  const matGato = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, premultipliedAlpha: true,
    uniforms: { uP: { value: 0 }, uT: { value: 0 }, uCelda: { value: 4 }, uPR: { value: 1 }, uRacha: { value: 100 }, uScroll: { value: 0 }, uRaton: { value: new THREE.Vector2(99, 99) }, uFuerza: { value: 0 }, uLimite: { value: -2 } },
    vertexShader: /* glsl */`
      attribute vec3 aInicio; attribute vec3 aColor; attribute float aAzar; attribute float aAlfa; attribute float aRetraso;
      uniform float uP, uT, uCelda, uPR, uRacha, uScroll, uFuerza, uLimite; uniform vec2 uRaton;
      varying vec3 vC; varying float vA; varying float vE;
      void main(){
        float d = clamp((uP - aRetraso) / 0.42, 0., 1.);
        float e = 1. - pow(1. - d, 3.);
        float vel = 3. * (1. - d) * (1. - d) * step(0.0001, d);
        vec3 p = mix(aInicio, position, e);
        p.y += sin(aAzar * 40. + d * 5.) * 0.32 * (1. - e);
        p.z += sin(uT * 1.2 + position.x * 2.4 + position.y * 1.7) * 0.03 * e;
        // racha de cierzo que cruza de izquierda a derecha
        float g = exp(-pow((position.x - uRacha) * 1.5, 2.)) * e;
        p.x += g * 0.26 * (0.4 + aAzar);
        p.y += g * 0.05 * sin(aAzar * 31. + uT * 3.);
        // al hacer scroll, el viento se lo lleva
        float s = clamp(uScroll * 1.7 - aAzar * 0.7, 0., 1.); s *= s;
        p.x += s * (3.5 + aAzar * 6.); p.y += s * (aAzar - 0.55) * 1.4; p.z += s * aAzar * 1.5;
        // el ratón aparta los puntos
        vec2 dm = p.xy - uRaton; float md = dot(dm, dm);
        p.xy += normalize(dm + 1e-4) * uFuerza * 0.22 * exp(-md * 7.);
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * mv;
        float est = clamp(1. + vel * 2.2 + g * 2.6 + s * 4., 1., 4.5);
        vE = est;
        gl_PointSize = uCelda * uPR * 1.75 * (${DIST.toFixed(1)} / -mv.z) * est;
        // en escritorio, los puntos en vuelo se apagan al cruzar la columna del titular
        float ndcX = gl_Position.x / gl_Position.w;
        float sobreTexto = 1. - smoothstep(uLimite - 0.12, uLimite + 0.1, ndcX);
        vC = aColor; vA = aAlfa * (0.2 + 0.8 * e) * (1. - s * 0.8) * (1. - sobreTexto * 0.88);
      }`,
    fragmentShader: /* glsl */`
      varying vec3 vC; varying float vA; varying float vE;
      void main(){
        vec2 q = gl_PointCoord - .5; q.y *= vE;
        float r = dot(q, q) * 4.; if (r > 1.) discard;
        float a = vA * (1. - r);
        gl_FragColor = vec4(vC * a, a);
      }`,
  });

  const matViento = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, premultipliedAlpha: true,
    uniforms: { uT: { value: 0 }, uAncho: { value: 10 }, uPR: { value: 1 }, uEntrada: { value: 0 }, uMover: { value: 1 } },
    vertexShader: /* glsl */`
      attribute float aVel; attribute float aAzar;
      uniform float uT, uAncho, uPR, uEntrada, uMover; varying float vA;
      void main(){
        vec3 p = position;
        float span = uAncho * 1.4;
        p.x = mod(p.x + uT * aVel * uMover + span * 0.5, span) - span * 0.5;
        p.y += sin(uT * 0.6 + aAzar * 20.) * 0.05;
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = (14. + aAzar * 22.) * uPR * (${DIST.toFixed(1)} / -mv.z);
        float borde = smoothstep(span * 0.5, span * 0.32, abs(p.x));
        vA = (0.07 + aAzar * 0.13) * uEntrada * borde;
      }`,
    fragmentShader: /* glsl */`
      varying float vA;
      void main(){
        vec2 q = gl_PointCoord - .5; q.y *= 14.;
        float r = dot(q, q) * 4.; if (r > 1.) discard;
        float a = vA * (1. - r);
        gl_FragColor = vec4(vec3(0.925, 0.906, 0.863) * a, a);
      }`,
  });

  function construir() {
    const w = lienzo.clientWidth, h = lienzo.clientHeight;
    if (!w || !h) return;
    const movil = innerWidth < 768;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    const VH = 2 * Math.tan((FOV / 2) * Math.PI / 180) * DIST, VW = VH * camera.aspect;

    // muestreo de la foto
    const sw = img.width * (RECORTE.x1 - RECORTE.x0), sh = img.height * (RECORTE.y1 - RECORTE.y0);
    const proporcion = sw / sh;
    const COL = movil ? 150 : 230, FIL = Math.round(COL / proporcion);
    const c = document.createElement('canvas'); c.width = COL; c.height = FIL;
    const cx = c.getContext('2d', { willReadFrequently: true });
    cx.drawImage(img, img.width * RECORTE.x0, img.height * RECORTE.y0, sw, sh, 0, 0, COL, FIL);
    const px = cx.getImageData(0, 0, COL, FIL).data;

    // tamaño y posición del gato en el mundo
    let alto = movil ? Math.min(VH * 0.98, (VW * 1.04) / proporcion) : VH * 0.84;
    const ancho = alto * proporcion;
    const centroX = movil ? VW * 0.02 : Math.min(VW * 0.2, VW * 0.5 - ancho * 0.42);
    const centroY = movil ? -VH * 0.01 : -VH * 0.035;

    const vis = [];
    for (let i = 0; i < COL * FIL; i++) {
      const l = (0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2]) / 255;
      if (l > 0.06) vis.push(i);
    }
    const n = vis.length;
    const destino = new Float32Array(n * 3), inicio = new Float32Array(n * 3), color = new Float32Array(n * 3);
    const azar = new Float32Array(n), alfa = new Float32Array(n), retraso = new Float32Array(n);
    let semilla = 7; const aleatorio = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647);
    for (let k = 0; k < n; k++) {
      const i = vis[k], x = i % COL, y = Math.floor(i / COL);
      const r = px[i * 4] / 255, g = px[i * 4 + 1] / 255, b = px[i * 4 + 2] / 255;
      const l = 0.299 * r + 0.587 * g + 0.114 * b;
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b), sat = mx > 0 ? (mx - mn) / mx : 0;
      const tx = centroX + (x / COL - 0.5) * ancho, ty = centroY + (0.5 - y / FIL) * alto;
      destino.set([tx, ty, 0], k * 3);
      const ra = aleatorio(), rb = aleatorio(), rc = aleatorio();
      // pequeño desorden dentro de la celda para que no se lea la rejilla
      destino[k * 3] += (aleatorio() - 0.5) * 0.7 * ancho / COL; destino[k * 3 + 1] += (aleatorio() - 0.5) * 0.7 * alto / FIL;
      inicio.set([tx - VW * 0.55 - 3 - ra * 8, ty + 0.5 + rb * 1.8, (rc - 0.5) * 3], k * 3);
      const brillo = Math.min(1, Math.max(0.22, Math.pow(l, 0.85) * 2.3));
      const calido = Math.min(1, Math.max(0, (sat - 0.32) / 0.25)) * (l > 0.14 ? 1 : 0);
      color.set([0, 1, 2].map((j) => HUESO[j] * brillo * (1 - calido) + AZAFRAN[j] * Math.min(1, 0.55 + l) * calido), k * 3);
      azar[k] = aleatorio();
      alfa[k] = Math.min(1, Math.max(0, (l - 0.05) / 0.22));
      retraso[k] = (x / COL) * 0.36 + aleatorio() * 0.22;
    }
    if (gato) { scene.remove(gato); gato.geometry.dispose(); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(destino, 3));
    geo.setAttribute('aInicio', new THREE.BufferAttribute(inicio, 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(color, 3));
    geo.setAttribute('aAzar', new THREE.BufferAttribute(azar, 1));
    geo.setAttribute('aAlfa', new THREE.BufferAttribute(alfa, 1));
    geo.setAttribute('aRetraso', new THREE.BufferAttribute(retraso, 1));
    gato = new THREE.Points(geo, matGato); gato.frustumCulled = false; scene.add(gato);

    // estelas de viento sueltas
    const m = movil ? 70 : 150;
    const vp = new Float32Array(m * 3), vv = new Float32Array(m), va = new Float32Array(m);
    for (let k = 0; k < m; k++) {
      vp.set([(aleatorio() - 0.5) * VW * 1.4, (aleatorio() - 0.5) * VH * 0.95, -2.5 + aleatorio() * 3], k * 3);
      vv[k] = 0.8 + aleatorio() * 2.2; va[k] = aleatorio();
    }
    if (viento) { scene.remove(viento); viento.geometry.dispose(); }
    const gv = new THREE.BufferGeometry();
    gv.setAttribute('position', new THREE.BufferAttribute(vp, 3));
    gv.setAttribute('aVel', new THREE.BufferAttribute(vv, 1));
    gv.setAttribute('aAzar', new THREE.BufferAttribute(va, 1));
    viento = new THREE.Points(gv, matViento); viento.frustumCulled = false; scene.add(viento);

    matGato.uniforms.uCelda.value = (alto / FIL) * (h / VH);
    const columna = document.querySelector('#titulo-hero')?.parentElement;
    matGato.uniforms.uLimite.value = movil || !columna ? -2 : ((columna.getBoundingClientRect().right - lienzo.getBoundingClientRect().left) / w) * 2 - 1;
    matGato.uniforms.uPR.value = renderer.getPixelRatio();
    matViento.uniforms.uPR.value = renderer.getPixelRatio();
    matViento.uniforms.uAncho.value = VW;
    medidas = { w, h, VW, VH };
  }

  construir();
  let espera;
  addEventListener('resize', () => { clearTimeout(espera); espera = setTimeout(construir, 150); });

  hero.addEventListener('pointermove', (ev) => {
    if (!medidas) return;
    const r = lienzo.getBoundingClientRect();
    raton.x = ((ev.clientX - r.left) / r.width - 0.5) * medidas.VW;
    raton.y = (0.5 - (ev.clientY - r.top) / r.height) * medidas.VH;
    raton.objetivo = 1;
  });
  hero.addEventListener('pointerleave', () => { raton.objetivo = 0; });

  let visible = true;
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(hero);

  function pintar(s) {
    const u = matGato.uniforms;
    u.uP.value = reducir ? 1 : Math.min(1, s / DURACION_ENTRADA);
    u.uT.value = reducir ? 0 : s;
    // una racha cada 8 s cuando el gato ya está formado
    const k = s - (DURACION_ENTRADA + 1.2);
    if (!reducir && k > 0 && medidas) {
      const fase = k % 8;
      u.uRacha.value = fase < 2.4 ? -medidas.VW * 0.5 + (fase / 2.4) * medidas.VW * 1.2 : 100;
    } else u.uRacha.value = 100;
    u.uScroll.value = reducir ? 0 : Math.min(1, Math.max(0, scrollY / (hero.offsetHeight * 0.9)));
    raton.fuerza += (raton.objetivo - raton.fuerza) * 0.08;
    u.uRaton.value.set(raton.x, raton.y);
    u.uFuerza.value = reducir ? 0 : raton.fuerza;
    matViento.uniforms.uT.value = s;
    matViento.uniforms.uMover.value = reducir ? 0 : 1;
    matViento.uniforms.uEntrada.value = reducir ? 0.6 : Math.min(1, s / 1.5);
    if (gato) {
      gato.rotation.y = reducir ? 0 : Math.sin(s * 0.3) * 0.1;
      gato.rotation.x = reducir ? 0 : Math.sin(s * 0.22) * 0.04;
    }
    renderer.render(scene, camera);
  }

  if (reducir && typeof window.__t !== 'number') {
    pintar(30);
    addEventListener('resize', () => setTimeout(() => pintar(30), 200));
    return;
  }
  const bucle = () => { if (visible || typeof window.__t === 'number') pintar(t()); requestAnimationFrame(bucle); };
  bucle();
  window.__cierzo = { pintar };
}

iniciar().catch(() => document.documentElement.classList.add('sin-webgl'));
