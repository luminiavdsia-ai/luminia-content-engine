// Azulete · portada: una pared de azulejos cordobeses en 3D (Three.js, una sola malla instanciada).
// - Al cargar, los azulejos caen en cascada desde el centro hacia fuera.
// - El cursor inclina los azulejos cercanos como una ola (solo escritorio y nunca en grabación).
// - Al bajar, una onda que nace en el centro voltea cada azulejo: en su reverso está un trozo del patio;
//   al terminar, el patio queda montado y la cámara avanza recta hacia el centro.
// app.js llama a window.muroAzulete.pintar(progreso, entrada, segundos) en cada fotograma, así que la grabación
// fotograma a fotograma (scripts/grabar-web.mjs) ve exactamente lo mismo que un visitante.
import * as THREE from '/node_modules/three/build/three.module.js';

const lienzo = document.getElementById('muro');
const escenario = lienzo.parentElement;
const grabando = navigator.webdriver === true;
const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ——— textura del azulejo: motivo de esquinas que, al girar 90° cada pieza, forma círculos y estrellas ———
function texturaAzulejo() {
  const n = 512, c = document.createElement('canvas');
  c.width = c.height = n;
  const g = c.getContext('2d');
  // vidriado blanco con un poco de cal
  const fondo = g.createRadialGradient(n * 0.35, n * 0.3, n * 0.1, n * 0.5, n * 0.5, n * 0.8);
  fondo.addColorStop(0, '#FBF8F1'); fondo.addColorStop(1, '#ECE6D8');
  g.fillStyle = fondo; g.fillRect(0, 0, n, n);
  const azul = '#1F3E9A', azul2 = '#3C63C4';
  g.lineCap = 'round'; g.lineJoin = 'round';
  // cuartos de círculo en las esquinas (al unirse cuatro piezas forman un círculo)
  for (const [x, y] of [[0, 0], [n, 0], [0, n], [n, n]]) {
    g.fillStyle = azul; g.beginPath(); g.arc(x, y, n * 0.32, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#FBF8F1'; g.beginPath(); g.arc(x, y, n * 0.255, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#D9952B'; g.lineWidth = n * 0.022; g.beginPath(); g.arc(x, y, n * 0.215, 0, Math.PI * 2); g.stroke();
    g.fillStyle = azul2; g.beginPath(); g.arc(x, y, n * 0.15, 0, Math.PI * 2); g.fill();
    g.fillStyle = azul; g.beginPath(); g.arc(x, y, n * 0.07, 0, Math.PI * 2); g.fill();
  }
  // estrella de ocho puntas central con flor
  g.save(); g.translate(n / 2, n / 2);
  g.fillStyle = azul;
  for (let k = 0; k < 2; k++) { g.save(); g.rotate((k * Math.PI) / 4); g.fillRect(-n * 0.2, -n * 0.2, n * 0.4, n * 0.4); g.restore(); }
  g.fillStyle = '#FBF8F1'; g.beginPath(); g.arc(0, 0, n * 0.165, 0, Math.PI * 2); g.fill();
  g.fillStyle = azul2;
  for (let k = 0; k < 8; k++) { g.save(); g.rotate((k * Math.PI) / 4); g.beginPath(); g.ellipse(0, -n * 0.09, n * 0.032, n * 0.072, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
  g.fillStyle = '#D9952B'; g.beginPath(); g.arc(0, 0, n * 0.04, 0, Math.PI * 2); g.fill();
  g.restore();
  // filetes en los bordes medios (al unirse forman una retícula fina)
  g.strokeStyle = azul; g.lineWidth = n * 0.018;
  for (const [x1, y1, x2, y2] of [[n / 2, 0, n / 2, n * 0.09], [n / 2, n, n / 2, n * 0.91], [0, n / 2, n * 0.09, n / 2], [n, n / 2, n * 0.91, n / 2]]) { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
  // craquelado muy leve del vidriado
  g.globalAlpha = 0.07; g.strokeStyle = '#6B6355'; g.lineWidth = 1;
  let s = 7;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let k = 0; k < 40; k++) { g.beginPath(); let x = r() * n, y = r() * n; g.moveTo(x, y); for (let j = 0; j < 4; j++) { x += (r() - 0.5) * 60; y += (r() - 0.5) * 60; g.lineTo(x, y); } g.stroke(); }
  const tx = new THREE.CanvasTexture(c);
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.anisotropy = 8;
  return tx;
}

const render = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: false, powerPreference: 'high-performance' });
render.setPixelRatio(Math.min(devicePixelRatio, 2));
render.setClearColor(0xe9e3d6, 1); // llaga de cal entre azulejos
const escena = new THREE.Scene();
const camara = new THREE.PerspectiveCamera(28, 1, 0.1, 100);

const foto = new THREE.TextureLoader().load(document.getElementById('heroFoto').currentSrc || document.getElementById('heroFoto').src, () => { listo = true; });
foto.colorSpace = THREE.SRGBColorSpace;
let listo = false;

const uniformes = {
  uAzulejo: { value: texturaAzulejo() }, uFoto: { value: foto }, uFotoAspecto: { value: 1.5 },
  uCols: { value: 12 }, uFilas: { value: 8 }, uVolteo: { value: 0 }, uEntrada: { value: 0 }, uTiempo: { value: 0 },
  uPuntero: { value: new THREE.Vector2(-9, -9) }, uOla: { value: 0 }, uLlaga: { value: 0.035 }, uAspecto: { value: 1 },
};

const material = new THREE.ShaderMaterial({
  uniforms: uniformes, side: THREE.DoubleSide,
  vertexShader: /* glsl */ `
    attribute vec2 aCelda; attribute float aGiro; attribute float aAzar;
    uniform float uCols, uFilas, uVolteo, uEntrada, uTiempo, uOla, uLlaga, uAspecto;
    uniform vec2 uPuntero;
    varying vec2 vUv; varying vec2 vCelda; varying float vGiro, vLuz, vAng;
    mat3 rotY(float a){ float c=cos(a), s=sin(a); return mat3(c,0.,-s, 0.,1.,0., s,0.,c); }
    mat3 rotX(float a){ float c=cos(a), s=sin(a); return mat3(1.,0.,0., 0.,c,s, 0.,-s,c); }
    void main(){
      vUv = uv; vCelda = aCelda; vGiro = aGiro;
      vec2 centro = vec2((uCols-1.)*.5, (uFilas-1.)*.5);
      vec2 d = (aCelda - centro) / vec2(uCols*.5, uFilas*.5);
      float dist = length(d * vec2(uAspecto, 1.)) / length(vec2(uAspecto, 1.));
      // entrada: cascada desde el centro, cada pieza cae girada y se asienta con un pequeño rebote
      float e = clamp(uEntrada*1.9 - dist*.9 - aAzar*.12, 0., 1.);
      float caida = 1. - pow(1.-e, 3.) + sin(e*3.14159)*0.06;
      // volteo: onda que nace en el centro
      float v = clamp(uVolteo*1.65 - dist*.65, 0., 1.);
      float ang = smoothstep(0., 1., v) * 3.14159265;
      // ola del cursor
      vec2 p = (aCelda - uPuntero);
      float ola = uOla * exp(-dot(p,p)*.35) * 0.5;
      vec3 pos = position * (1. - uLlaga);
      pos = rotX((1.-caida)*1.1 + ola) * rotY(ang + (1.-caida)*.6) * pos;
      pos.z += sin(v*3.14159)*0.55 + (1.-caida)*3.5 + ola*0.3;
      pos.xy += vec2(aCelda.x - centro.x, -(aCelda.y - centro.y));
      vAng = ang;
      vec3 n = rotX((1.-caida)*1.1 + ola) * rotY(ang) * vec3(0.,0.,1.);
      vLuz = .82 + .18*clamp(dot(normalize(n), normalize(vec3(-.4,.5,1.))), 0., 1.);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.);
    }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D uAzulejo, uFoto; uniform float uCols, uFilas, uTiempo, uFotoAspecto, uAspecto;
    varying vec2 vUv; varying vec2 vCelda; varying float vGiro, vLuz, vAng;
    vec2 giro(vec2 u, float g){ u -= .5; float a = g*1.5707963; float c=cos(a), s=sin(a); return mat2(c,-s,s,c)*u + .5; }
    void main(){
      vec3 col;
      if (gl_FrontFacing) {
        col = texture2D(uAzulejo, giro(vUv, vGiro)).rgb;
        // brillo del vidriado que barre la pared en diagonal
        float barrido = smoothstep(.0, .5, 1. - abs(fract((vCelda.x - vCelda.y*.6)*.06 - uTiempo*.09)*2.-1.)*6.);
        col += barrido * .10;
      } else {
        // reverso: el trozo del patio que corresponde a esta pieza (cubre la pared como object-fit: cover)
        vec2 u = (vCelda + vec2(1.-vUv.x, 1.-vUv.y)) / vec2(uCols, uFilas);
        float a = uAspecto / uFotoAspecto;
        u = a > 1. ? vec2(u.x, (u.y-.5)/a+.5) : vec2((u.x-.5)*a+.5, u.y);
        col = texture2D(uFoto, vec2(u.x, 1.-u.y)).rgb;
      }
      gl_FragColor = vec4(col * vLuz, 1.);
      #include <colorspace_fragment>
    }`,
});

let malla = null;
function construir() {
  const ancho = escenario.clientWidth, alto = escenario.clientHeight;
  render.setSize(ancho, alto, false);
  const cols = ancho < 700 ? 5 : 8;
  const filas = Math.ceil((alto / ancho) * cols) + 1;
  uniformes.uCols.value = cols; uniformes.uFilas.value = filas; uniformes.uAspecto.value = ancho / alto;
  if (foto.image) uniformes.uFotoAspecto.value = foto.image.width / foto.image.height;
  camara.aspect = ancho / alto;
  // la pared ocupa exactamente la pantalla: distancia para que `cols` unidades llenen el ancho
  camara.position.set(0, 0, (cols / 2) / Math.tan(THREE.MathUtils.degToRad(camara.fov / 2)) / camara.aspect);
  camara.updateProjectionMatrix();
  if (malla) { escena.remove(malla); malla.geometry.dispose(); }
  const n = cols * filas;
  const geo = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1, 1, 1, 1));
  const celda = new Float32Array(n * 2), giro = new Float32Array(n), azar = new Float32Array(n);
  let k = 0;
  for (let f = 0; f < filas; f++) for (let c = 0; c < cols; c++) {
    celda[k * 2] = c; celda[k * 2 + 1] = f;
    giro[k] = (c % 2) + (f % 2) * 2; // las esquinas casan: cada pieza gira según su paridad
    azar[k] = Math.abs(Math.sin(k * 12.9898) * 43758.5453) % 1;
    k++;
  }
  geo.setAttribute('aCelda', new THREE.InstancedBufferAttribute(celda, 2));
  geo.setAttribute('aGiro', new THREE.InstancedBufferAttribute(giro, 1));
  geo.setAttribute('aAzar', new THREE.InstancedBufferAttribute(azar, 1));
  geo.instanceCount = n;
  malla = new THREE.Mesh(geo, material);
  malla.frustumCulled = false;
  escena.add(malla);
  base = camara.position.z;
}
let base = 10;
construir();
addEventListener('resize', construir);

// ola del cursor: posición en coordenadas de celda
let ola = 0, objetivoOla = 0;
if (!grabando && !reducido && matchMedia('(pointer: fine)').matches) {
  escenario.addEventListener('pointermove', (e) => {
    const r = escenario.getBoundingClientRect();
    uniformes.uPuntero.value.set(((e.clientX - r.left) / r.width) * uniformes.uCols.value - 0.5, ((e.clientY - r.top) / r.height) * uniformes.uFilas.value - 0.5);
    objetivoOla = 1;
  });
  escenario.addEventListener('pointerleave', () => { objetivoOla = 0; });
}

window.muroAzulete = {
  pintar(prog, entrada, t) {
    // 0–0.06 la placa se va · 0.06–0.6 volteo desde el centro · 0.6–0.85 la cámara avanza recta al centro
    uniformes.uEntrada.value = entrada;
    uniformes.uTiempo.value = t;
    uniformes.uVolteo.value = Math.min(1, Math.max(0, (prog - 0.06) / 0.54));
    const avance = Math.min(1, Math.max(0, (prog - 0.6) / 0.25));
    uniformes.uLlaga.value = 0.035 * (1 - avance); // al final la llaga desaparece y el patio queda continuo
    ola += (objetivoOla * (1 - Math.min(1, prog * 8)) - ola) * 0.12;
    uniformes.uOla.value = ola;
    camara.position.z = base * (1 - 0.18 * (1 - (1 - avance) ** 3));
    if (listo || !foto.image) render.render(escena, camara);
  },
};
