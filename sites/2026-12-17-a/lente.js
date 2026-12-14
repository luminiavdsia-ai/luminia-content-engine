// Clarea · efecto protagonista «lente»: gafas de cristal en 3D que refractan el titular.
// El titular se dibuja en una textura a partir de la maqueta HTML (mismas palabras, mismo sitio).
// Las lentes llevan un sombreado de refracción propio (aumento, desvío por la normal y desenfoque
// independiente del fondo); la montura es acetato cristal con MeshPhysicalMaterial y transmisión.
// Todo se dibuja a partir del estado (scroll) y del reloj (?t= o window.__t), así que se puede
// capturar fotograma a fotograma.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export function reloj() {
  const p = new URLSearchParams(location.search);
  if (p.has('t')) window.__t = parseFloat(p.get('t'));
  const inicio = performance.now();
  return () => (typeof window.__t === 'number' ? window.__t : (performance.now() - inicio) / 1000);
}

const FONDO_GLSL = /* glsl */ `
uniform sampler2D uA;
uniform sampler2D uB;
uniform vec2 uRes;
uniform float uMezcla;
uniform float uTransA;
uniform float uTransB;
vec3 muestra(sampler2D t, vec2 uv, float r) {
  if (r < 0.35) return texture2D(t, uv).rgb;
  vec3 acc = vec3(0.0);
  for (int i = 0; i < 28; i++) {
    float fi = float(i);
    float rad = sqrt((fi + 0.5) / 28.0) * r;
    float a = fi * 2.39996323;
    acc += texture2D(t, uv + vec2(cos(a), sin(a)) * rad / uRes).rgb;
  }
  return acc / 28.0;
}
vec3 fondo(vec2 uv, float rA, float rB) {
  if (uMezcla < 0.002) return muestra(uA, uv, rA);
  if (uMezcla > 0.998) return muestra(uB, uv, rB);
  return mix(muestra(uA, uv, rA), muestra(uB, uv, rB), uMezcla);
}
`;

// Contorno de una lente según la forma (radio por ángulo), normalizado a ancho 1.
function contorno(forma) {
  return (ang) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    const n = forma.n;
    const r = Math.pow(Math.pow(Math.abs(c) / forma.a, n) + Math.pow(Math.abs(s) / forma.b, n), -1 / n);
    // la parte de arriba algo más ancha (panto) y la de abajo algo más estrecha hacia la nariz
    return r * (1 + forma.arriba * Math.max(0, s)) * (1 - forma.nariz * Math.max(0, -c) * Math.max(0, -s));
  };
}

export function crearLente({ lienzo, escenario, titulares, foco }) {
  const t = reloj();
  const render = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: false, powerPreference: 'high-performance' });
  render.setClearColor(0x0c0d0f, 1);
  render.toneMapping = THREE.NoToneMapping;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  render.setPixelRatio(dpr);

  const escena = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(render);
  escena.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;

  const camara = new THREE.PerspectiveCamera(26, 1, 0.1, 100);
  camara.position.set(0, 0, 12);

  // Texturas del titular
  const lienzoA = document.createElement('canvas');
  const lienzoB = document.createElement('canvas');
  const texA = new THREE.CanvasTexture(lienzoA);
  const texB = new THREE.CanvasTexture(lienzoB);
  for (const tx of [texA, texB]) { tx.minFilter = THREE.LinearFilter; tx.generateMipmaps = false; }

  const comunes = {
    uA: { value: texA }, uB: { value: texB }, uRes: { value: new THREE.Vector2(1, 1) },
    uMezcla: { value: 0 }, uTransA: { value: 0 }, uTransB: { value: 0 },
  };

  // Fondo a pantalla completa (se dibuja primero y entra en la transmisión de la montura)
  const fondoMat = new THREE.ShaderMaterial({
    uniforms: { ...comunes, uFondo: { value: 0 } },
    vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0.9999, 1.0); }',
    fragmentShader: FONDO_GLSL + `
      uniform float uFondo;
      void main(){
        vec2 uv = gl_FragCoord.xy / uRes;
        vec3 c = fondo(uv, uFondo + uTransA, uFondo + uTransB);
        float v = smoothstep(1.25, 0.35, length((uv - 0.5) * vec2(1.0, 1.15)));
        gl_FragColor = vec4(c * mix(0.82, 1.0, v), 1.0);
      }`,
    depthWrite: false, depthTest: false,
  });
  const fondoMalla = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), fondoMat);
  fondoMalla.frustumCulled = false;
  fondoMalla.renderOrder = -10;
  escena.add(fondoMalla);

  // Gafas
  const gafas = new THREE.Group();
  const pivote = new THREE.Group();
  pivote.add(gafas);
  escena.add(pivote);

  const forma = { a: 1, b: 0.8, n: 2.7, arriba: 0.05, nariz: 0.1 };
  const radio = contorno(forma);
  const SEP = 1.2; // media distancia entre centros de lente

  // Lente biconvexa: esfera deformada al contorno y aplastada
  function geometriaLente(espejo) {
    const g = new THREE.SphereGeometry(1, 96, 48);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const rho = Math.hypot(x, y);
      const ang = Math.atan2(y, espejo * x);
      const r = radio(ang);
      p.setXYZ(i, espejo * Math.cos(ang) * rho * r, Math.sin(ang) * rho * r, z * 0.16);
    }
    g.computeVertexNormals();
    return g;
  }

  const lentes = [];
  for (const lado of [-1, 1]) {
    const mat = new THREE.ShaderMaterial({
      uniforms: { ...comunes, uCentro: { value: new THREE.Vector2(0.5, 0.5) }, uAumento: { value: 1.28 }, uFuerza: { value: 0.05 }, uBlurLente: { value: 0 }, uBorde: { value: 0 } },
      vertexShader: `
        varying vec3 vN; varying vec3 vV;
        void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = mv.xyz; vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: FONDO_GLSL + `
        uniform vec2 uCentro; uniform float uAumento; uniform float uFuerza; uniform float uBlurLente; uniform float uBorde;
        varying vec3 vN; varying vec3 vV;
        void main(){
          vec2 uv = gl_FragCoord.xy / uRes;
          vec3 n = normalize(vN); vec3 v = normalize(-vV);
          float ndv = clamp(dot(n, v), 0.0, 1.0);
          vec2 base = uCentro + (uv - uCentro) / uAumento;
          vec3 rf = refract(-v, n, 1.0 / 1.52);
          vec2 off = rf.xy * uFuerza; off.x *= uRes.y / uRes.x;
          vec3 r = reflect(-v, n);
          float fr = pow(1.0 - ndv, 3.0);
          // hacia el aro, el cristal desenfoca un poco y separa los canales (como el borde de una lente real)
          float borde = smoothstep(0.08, 0.6, fr);
          float rA = uBlurLente + uTransA + uBorde * borde, rB = uBlurLente + uTransB + uBorde * borde;
          vec3 col = fondo(base + off, rA, rB);
          if (uBlurLente < 1.0) {
            float ca = (0.006 + 0.05 * borde) * clamp(1.0 - uBlurLente, 0.0, 1.0);
            col.r = fondo(base + off * (1.0 + ca * 4.0), rA, rB).r;
            col.b = fondo(base + off * (1.0 - ca * 4.0), rA, rB).b;
          }
          float caja1 = smoothstep(0.45, 0.85, r.y) * smoothstep(0.7, 0.15, abs(r.x + 0.35));
          float caja2 = smoothstep(0.62, 0.92, r.x) * smoothstep(0.5, 0.05, abs(r.y - 0.15));
          col *= mix(0.97, 0.72, fr);
          col += vec3(0.95, 0.94, 0.91) * (caja1 * 0.42 + caja2 * 0.22) * (0.18 + 0.82 * fr);
          col += vec3(0.36, 0.73, 0.52) * fr * 0.07;
          gl_FragColor = vec4(col, 1.0);
        }`,
    });
    const m = new THREE.Mesh(geometriaLente(lado), mat);
    m.position.x = lado * SEP;
    gafas.add(m);
    lentes.push(m);
  }

  // Montura de acetato cristal
  const acetato = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, roughness: 0.14, metalness: 0, transmission: 1, thickness: 0.45, ior: 1.5,
    attenuationColor: new THREE.Color('#C79A6A'), attenuationDistance: 0.55,
    clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.25, specularIntensity: 1,
  });
  const aro = (lado) => {
    const pts = [];
    for (let i = 0; i < 96; i++) {
      const ang = (i / 96) * Math.PI * 2;
      const r = radio(lado > 0 ? ang : Math.PI - ang) * 1.06;
      pts.push(new THREE.Vector3(lado * SEP + Math.cos(ang) * r, Math.sin(ang) * r, 0.02));
    }
    const curva = new THREE.CatmullRomCurve3(pts, true);
    const g = new THREE.TubeGeometry(curva, 240, 0.085, 18, true);
    g.scale(1, 1, 1.6);
    return new THREE.Mesh(g, acetato);
  };
  gafas.add(aro(-1), aro(1));
  const puente = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.2, 0.36, 0.02), new THREE.Vector3(-0.08, 0.47, 0.06), new THREE.Vector3(0.08, 0.47, 0.06), new THREE.Vector3(0.2, 0.36, 0.02),
  ]), 40, 0.075, 14), acetato);
  gafas.add(puente);
  for (const lado of [-1, 1]) {
    const x = lado * (SEP + 1.05);
    const charnela = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      new THREE.Vector3(x - lado * 0.04, 0.42, 0.04), new THREE.Vector3(x + lado * 0.08, 0.44, -0.05), new THREE.Vector3(x + lado * 0.12, 0.42, -0.25),
    ]), 20, 0.08, 12), acetato);
    const varilla = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      new THREE.Vector3(x + lado * 0.12, 0.42, -0.25), new THREE.Vector3(x + lado * 0.16, 0.4, -2.0), new THREE.Vector3(x + lado * 0.14, 0.32, -3.7), new THREE.Vector3(x + lado * 0.1, -0.15, -4.4),
    ]), 80, 0.055, 12), acetato);
    gafas.add(charnela, varilla);
  }

  // Estado que mueve el scroll (lo escribe GSAP)
  const estado = { fx: 0.62, fy: 0.5, escala: 1, rotX: 0, rotY: 0, rotZ: 0, z: 0, blurLente: 0, fondo: 0, transA: 0, transB: 0, mezcla: 0, aumento: 1.28, deriva: 1, borde: 1.5 };
  const raton = { x: 0, y: 0, ox: 0, oy: 0 };

  let ancho = 1, alto = 1, mundoAlto = 1, mundoAncho = 1, escalaBase = 1;
  function dibujarTextura(el, cv) {
    const ctx = cv.getContext('2d');
    cv.width = Math.round(ancho * dpr); cv.height = Math.round(alto * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#0C0D0F'; ctx.fillRect(0, 0, ancho, alto);
    const cs = getComputedStyle(el);
    ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    if ('letterSpacing' in ctx) ctx.letterSpacing = cs.letterSpacing;
    ctx.fillStyle = '#EFEDE8';
    ctx.textBaseline = 'alphabetic';
    const base = escenario.getBoundingClientRect();
    el.querySelectorAll('.palabra').forEach((w) => {
      const r = w.getBoundingClientRect();
      const m = ctx.measureText(w.textContent);
      const asc = m.fontBoundingBoxAscent, desc = m.fontBoundingBoxDescent;
      const y = r.top - base.top + (r.height - (asc + desc)) / 2 + asc;
      ctx.fillText(w.textContent, r.left - base.left, y);
    });
  }

  function medir() {
    ancho = escenario.clientWidth; alto = escenario.clientHeight;
    render.setSize(ancho, alto, false);
    camara.aspect = ancho / alto; camara.updateProjectionMatrix();
    comunes.uRes.value.set(ancho * dpr, alto * dpr);
    mundoAlto = 2 * camara.position.z * Math.tan(THREE.MathUtils.degToRad(camara.fov / 2));
    mundoAncho = mundoAlto * camara.aspect;
    // las gafas ocupan el 44 % del ancho en escritorio y el 66 % en móvil
    const objetivo = ancho < 861 ? 0.66 : 0.44;
    escalaBase = (mundoAncho * objetivo) / 4.7;
    dibujarTextura(titulares[0], lienzoA); texA.needsUpdate = true;
    dibujarTextura(titulares[1], lienzoB); texB.needsUpdate = true;
  }

  // Centro (en fracción de pantalla) de una palabra marcada como foco
  function centroDe(el) {
    const w = [...el.querySelectorAll('.palabra')].find((p) => p.textContent.replace(/[^\p{L}\p{N}]/gu, '') === el.dataset.foco) || el;
    const r = w.getBoundingClientRect(), b = escenario.getBoundingClientRect();
    let fx = (r.left - b.left + r.width / 2) / b.width;
    // con data-lente="izquierda" se centra la lente izquierda sobre la palabra, no el puente
    if (el.dataset.lente === 'izquierda') fx += (SEP * escalaBase) / mundoAncho;
    // en móvil, centradas sobre la palabra pero siempre dentro de la pantalla
    if (ancho < 861) { const m = (2.4 * escalaBase) / mundoAncho; fx = Math.min(1 - m, Math.max(m, (r.left - b.left + r.width / 2) / b.width)); }
    return { fx, fy: (r.top - b.top + r.height * 0.55) / b.height };
  }

  const v = new THREE.Vector3();
  function dibujar() {
    const s = t();
    const d = estado.deriva;
    raton.ox += (raton.x - raton.ox) * 0.06; raton.oy += (raton.y - raton.oy) * 0.06;
    pivote.position.set((estado.fx - 0.5) * mundoAncho, (0.5 - estado.fy) * mundoAlto + Math.sin(s * 0.8) * 0.04 * d, estado.z);
    pivote.scale.setScalar(escalaBase * estado.escala);
    gafas.rotation.set(
      estado.rotX + (Math.sin(s * 0.45) * 0.05 + raton.oy * 0.12) * d,
      estado.rotY + (Math.sin(s * 0.6 + 1.2) * 0.08 + raton.ox * 0.18) * d,
      estado.rotZ + Math.sin(s * 0.37) * 0.015 * d,
    );
    fondoMat.uniforms.uFondo.value = estado.fondo * dpr;
    comunes.uMezcla.value = estado.mezcla;
    comunes.uTransA.value = estado.transA * dpr;
    comunes.uTransB.value = estado.transB * dpr;
    escena.updateMatrixWorld();
    for (const l of lentes) {
      l.getWorldPosition(v).project(camara);
      l.material.uniforms.uCentro.value.set(v.x * 0.5 + 0.5, v.y * 0.5 + 0.5);
      l.material.uniforms.uBlurLente.value = estado.blurLente * dpr;
      l.material.uniforms.uAumento.value = estado.aumento;
      l.material.uniforms.uBorde.value = estado.borde * dpr;
    }
    render.render(escena, camara);
  }

  let activo = true, pedido = 0;
  const bucle = () => { pedido = 0; if (!activo) return; dibujar(); pedido = requestAnimationFrame(bucle); };
  const arrancar = () => { activo = true; if (!pedido) pedido = requestAnimationFrame(bucle); };
  const parar = () => { activo = false; if (pedido) cancelAnimationFrame(pedido); pedido = 0; };

  if (matchMedia('(pointer: fine)').matches && !navigator.webdriver) {
    addEventListener('pointermove', (e) => { raton.x = e.clientX / innerWidth - 0.5; raton.y = e.clientY / innerHeight - 0.5; });
  }

  medir();
  render.compile(escena, camara);
  dibujar();
  const fxCentrado = (lado) => 0.5 - (lado * SEP * escalaBase) / mundoAncho;
  // z al que hay que acercar las gafas para que una lente llene la pantalla
  const zLlenar = () => {
    const k = 2 * Math.tan(THREE.MathUtils.degToRad(camara.fov / 2));
    const d = Math.min((1.55 * escalaBase) / (1.08 * k), (1.9 * escalaBase) / (1.08 * k * camara.aspect));
    return camara.position.z - d;
  };
  const zDetras = () => camara.position.z + 5 * escalaBase + 0.5;
  // Encuadre final: la lente derecha grande, entera en pantalla y centrada en (sx, sy), con el aro a la vista
  const encuadreFinal = (sx, sy) => {
    const k = 2 * Math.tan(THREE.MathUtils.degToRad(camara.fov / 2));
    const dAlto = (1.72 * escalaBase) / (0.8 * k);
    const dAncho = (2.2 * escalaBase) / (0.94 * k * camara.aspect);
    const d = Math.max(dAlto, dAncho);
    const f = d / camara.position.z;
    return { z: camara.position.z - d, fx: 0.5 + ((sx - 0.5) * mundoAncho * f - SEP * escalaBase) / mundoAncho, fy: 0.5 - (0.5 - sy) * f };
  };
  // Alto aproximado de las gafas en píxeles (a escala de reposo)
  const altoGafasPx = () => (1.8 * escalaBase * alto) / mundoAlto;
  const bloque = (el) => { const r = el.getBoundingClientRect(), b = escenario.getBoundingClientRect(); return { x: (r.left - b.left + r.width / 2) / b.width, y: (r.top - b.top + r.height / 2) / b.height, abajo: r.bottom - b.top }; };
  return { estado, medir, dibujar, arrancar, parar, centroDe, fxCentrado, zLlenar, zDetras, encuadreFinal, altoGafasPx, bloque };
}
