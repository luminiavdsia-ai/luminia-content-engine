// Efecto protagonista de Vereda: el baño antiguo se deshace en polvo de obra
// y deja ver la reformada. Basado en lab/efectos/disolucion.html.
// Se dibuja a partir del tiempo: acepta ?t=segundos y window.__t para capturarlo.
import * as THREE from 'three';

function reloj() {
  const q = new URLSearchParams(location.search);
  if (q.has('t')) window.__t = parseFloat(q.get('t'));
  const inicio = performance.now();
  return () => (typeof window.__t === 'number' ? window.__t : (performance.now() - inicio) / 1000);
}
const cargar = (src) => new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = src; });
const suave = (x) => x * x * (3 - 2 * x);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// Ciclo: antes (1,4 s) · derribo (3,6 s) · después (3,8 s) · vuelta al antes (1,2 s)
export const CICLO = 10;
export function estado(s) {
  const k = ((s % CICLO) + CICLO) % CICLO;
  if (k < 1.4) return { p: 0, fundido: 0 };
  if (k < 5.0) return { p: suave((k - 1.4) / 3.6), fundido: 0 };
  if (k < 8.8) return { p: 1, fundido: 0 };
  return { p: 1, fundido: suave((k - 8.8) / 1.2) };
}

const RUIDO = `
  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);
    return mix(mix(hash(i), hash(i+vec2(1.,0.)), u.x), mix(hash(i+vec2(0.,1.)), hash(i+vec2(1.,1.)), u.x), u.y); }
  float umbral(vec2 uv){
    float n = vnoise(uv*vec2(9.0, 7.0))*0.6 + vnoise(uv*vec2(34.0, 26.0))*0.4;
    return uv.x*0.62 + (1.0-uv.y)*0.08 + n*0.30;
  }
  float avance(float p, vec2 uv){ return clamp((p*1.35 - umbral(uv))*4.0, 0.0, 1.0); }
  vec3 envejecer(vec3 c){ float l = dot(c, vec3(0.299, 0.587, 0.114)); return mix(vec3(l), c, 0.28) * vec3(1.05, 0.97, 0.84); }
`;

// Recorte tipo object-fit: cover, con punto focal horizontal
function recorte(img, W, H, fx = 0.5) {
  const ri = img.width / img.height, rc = W / H;
  if (ri > rc) { const s = rc / ri; return new THREE.Vector4(s, 1, (1 - s) * fx, 0); }
  const s = ri / rc; return new THREE.Vector4(1, s, 0, (1 - s) * 0.5);
}

export async function montar(contenedor, { antes, despues, reducido = false, alCambiar = () => {} }) {
  const t = reloj();
  const [imA, imD] = await Promise.all([cargar(antes), cargar(despues)]);
  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, alpha: false });
  renderer.setClearColor(0xf3eee3, 1);
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // todo en sRGB tal cual, sin conversión
  const lienzo = renderer.domElement;
  lienzo.setAttribute('aria-hidden', 'true');
  contenedor.appendChild(lienzo);

  const texA = new THREE.Texture(imA), texD = new THREE.Texture(imD);
  for (const tx of [texA, texD]) { tx.colorSpace = THREE.NoColorSpace; tx.minFilter = THREE.LinearFilter; tx.generateMipmaps = false; tx.needsUpdate = true; }

  const escena = new THREE.Scene();
  const camara = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10);
  const uni = {
    uP: { value: 0 }, uFundido: { value: 0 }, uT: { value: 0 },
    uAntes: { value: texA }, uDespues: { value: texD },
    uCropA: { value: new THREE.Vector4() }, uCropD: { value: new THREE.Vector4() },
    uCelda: { value: 4 }, uH: { value: 600 }, uDpr: { value: 1 },
  };

  const plano = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    uniforms: uni,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `
      uniform sampler2D uAntes, uDespues; uniform vec4 uCropA, uCropD; uniform float uP, uFundido;
      varying vec2 vUv;
      ${RUIDO}
      void main(){
        vec2 uvA = vUv*uCropA.xy + uCropA.zw, uvD = vUv*uCropD.xy + uCropD.zw;
        vec3 a = envejecer(texture2D(uAntes, uvA).rgb);
        vec3 d = texture2D(uDespues, uvD).rgb * vec3(1.025, 1.0, 0.955);
        float k = avance(uP, vUv);
        // Neblina de polvo que se asienta sobre lo nuevo
        float neblina = step(0.0001, k) * (1.0 - smoothstep(0.0, 0.85, k)) * 0.45;
        d = mix(d, vec3(0.93, 0.88, 0.79), neblina);
        vec3 c = mix(a, d, step(0.0001, k));
        c = mix(c, a, uFundido);
        gl_FragColor = vec4(c, 1.0);
      }`,
  }));
  escena.add(plano);

  let puntos = null;
  function construirPolvo(W, H) {
    if (puntos) { escena.remove(puntos); puntos.geometry.dispose(); }
    if (reducido) return;
    const COL = W < 640 ? 150 : 230, celda = W / COL, FIL = Math.ceil(H / celda);
    // Colores del antes, con el mismo recorte que el plano
    const c = document.createElement('canvas'); c.width = COL; c.height = FIL;
    const cx = c.getContext('2d', { willReadFrequently: true });
    const r = uni.uCropA.value;
    cx.drawImage(imA, r.z * imA.width, (1 - r.w - r.y) * imA.height, r.x * imA.width, r.y * imA.height, 0, 0, COL, FIL);
    const px = cx.getImageData(0, 0, COL, FIL).data, n = COL * FIL;
    const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), uv = new Float32Array(n * 2), rnd = new Float32Array(n * 3);
    let semilla = 7;
    const azar = () => { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; };
    for (let i = 0; i < n; i++) {
      const x = i % COL, y = Math.floor(i / COL);
      pos[i * 3] = (x + 0.5) * celda - W / 2; pos[i * 3 + 1] = H / 2 - (y + 0.5) * celda; pos[i * 3 + 2] = 0;
      col[i * 3] = px[i * 4] / 255; col[i * 3 + 1] = px[i * 4 + 1] / 255; col[i * 3 + 2] = px[i * 4 + 2] / 255;
      uv[i * 2] = (x + 0.5) / COL; uv[i * 2 + 1] = 1 - (y + 0.5) / FIL;
      rnd[i * 3] = azar(); rnd[i * 3 + 1] = azar(); rnd[i * 3 + 2] = azar();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aC', new THREE.BufferAttribute(col, 3));
    geo.setAttribute('aUv', new THREE.BufferAttribute(uv, 2));
    geo.setAttribute('aR', new THREE.BufferAttribute(rnd, 3));
    uni.uCelda.value = celda;
    puntos = new THREE.Points(geo, new THREE.ShaderMaterial({
      uniforms: uni, transparent: true, depthWrite: false, depthTest: false,
      vertexShader: `
        attribute vec3 aC; attribute vec2 aUv; attribute vec3 aR;
        uniform float uP, uT, uCelda, uH, uDpr, uFundido;
        varying vec3 vC; varying float vA; varying float vK;
        ${RUIDO}
        void main(){
          float k = avance(uP, aUv);
          vK = k;
          vec3 p = position;
          float g = k*k;
          // Se levanta un poco, se abre hacia la derecha y cae con gravedad
          p.y += sin(k*3.14159) * (0.04 + aR.z*0.10) * uH;
          p.x += (aR.x - 0.25) * uH * 0.32 * k + sin(k*6.0 + aR.y*30.0 + uT*0.6) * 9.0 * k;
          p.y -= g * uH * (0.55 + aR.y*0.75);
          gl_Position = projectionMatrix*modelViewMatrix*vec4(p, 1.0);
          gl_PointSize = uCelda * uDpr * (1.45 - k*0.75);
          vec3 base = envejecer(aC);
          vec3 polvo = vec3(0.88, 0.83, 0.74);
          vC = mix(base, polvo, smoothstep(0.02, 0.4, k) * 0.85);
          float borde = smoothstep(0.0, 0.04, k) * (1.0 - smoothstep(0.04, 0.22, k));
          vC = mix(vC, vec3(0.74, 0.58, 0.32), borde * 0.5);
          vA = (k <= 0.0001 ? 0.0 : 1.0) * (1.0 - smoothstep(0.35, 0.95, k)) * (1.0 - uFundido);
        }`,
      fragmentShader: `
        varying vec3 vC; varying float vA; varying float vK;
        void main(){
          if (vA < 0.01) discard;
          vec2 q = gl_PointCoord - 0.5;
          if (vK > 0.12 && dot(q, q) > 0.25) discard;
          gl_FragColor = vec4(vC, vA);
          }`,
    }));
    escena.add(puntos);
  }

  function medir() {
    const W = Math.max(1, contenedor.clientWidth), H = Math.max(1, contenedor.clientHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr); renderer.setSize(W, H, false);
    lienzo.style.width = '100%'; lienzo.style.height = '100%';
    camara.left = -W / 2; camara.right = W / 2; camara.top = H / 2; camara.bottom = -H / 2; camara.updateProjectionMatrix();
    plano.scale.set(W, H, 1);
    uni.uCropA.value.copy(recorte(imA, W, H, 0.42));
    uni.uCropD.value.copy(recorte(imD, W, H, 0.55));
    uni.uH.value = H; uni.uDpr.value = dpr;
    construirPolvo(W, H);
  }
  medir();
  let espera; new ResizeObserver(() => { clearTimeout(espera); espera = setTimeout(medir, 150); }).observe(contenedor);

  // Control manual: arrastrar entre antes y después
  let manual = reducido ? 1 : null;
  let pausado = false, tPausa = 0;
  const api = {
    fijar(p) { manual = clamp(p); },
    reanudar() { manual = null; pausado = false; },
    pausar() { pausado = true; tPausa = t(); },
    get pausado() { return pausado || manual !== null; },
  };

  let ultimo = -1;
  function cuadro() {
    const s = pausado ? tPausa : t();
    const e = manual !== null ? { p: manual, fundido: 0 } : estado(s);
    uni.uP.value = e.p; uni.uFundido.value = e.fundido; uni.uT.value = s;
    renderer.render(escena, camara);
    const visible = e.fundido > 0 ? 1 - e.fundido : e.p;
    if (Math.abs(visible - ultimo) > 0.004) { ultimo = visible; alCambiar(visible); }
    requestAnimationFrame(cuadro);
  }
  cuadro();
  contenedor.dataset.listo = 'true';
  window.__derribo = api;
  return api;
}
