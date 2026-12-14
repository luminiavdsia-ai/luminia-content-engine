// Efecto protagonista: distorsión líquida con curvas de nivel.
// Adaptado de lab/efectos/liquido.html. Se dibuja a partir del tiempo:
// ?t=segundos o window.__t fijan el instante para capturar fotograma a fotograma.

export function reloj() {
  const p = new URLSearchParams(location.search);
  if (p.has('t')) window.__t = parseFloat(p.get('t'));
  const inicio = performance.now();
  return () => (typeof window.__t === 'number' ? window.__t : (performance.now() - inicio) / 1000);
}

const TAM = (innerWidth * Math.min(devicePixelRatio || 1, 2)) > 1400 ? 1280 : 960;
const FOTOS = [
  { src: `img/pixabay-1811636-${TAM}.webp`, fase: 0 }, // la ciudad sobre el Tajo
  { src: `img/pixabay-5096708-${TAM}.webp`, fase: 1 }, // la puerta de la casa: piedra, ladrillo y vigas
  { src: `img/pixabay-595831-${TAM}.webp`, fase: 2 },  // el patio
];
const DURACION = 7;          // segundos por foto
const INICIO_PASO = 0.6;     // la transición ocupa el último 40 % de cada foto

const VERT = `attribute vec2 p; varying vec2 vUv; void main(){ vUv = p*.5+.5; gl_Position = vec4(p,0.,1.); }`;
const FRAG = `
precision highp float; varying vec2 vUv;
uniform sampler2D t0, t1; uniform float uP, uT, uMS, uZ; uniform vec2 uRes, uI0, uI1, uM; uniform vec3 uPapel;
vec2 cover(vec2 uv, vec2 img){ float rs = uRes.x/uRes.y, ri = img.x/img.y;
  vec2 s = rs > ri ? vec2(1., ri/rs) : vec2(rs/ri, 1.); return (uv-.5)*s/uZ+.5; }
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 w=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),w.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),w.x), w.y); }
float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<5;i++){ v+=a*noise(p); p*=2.03; a*=.5; } return v; }
vec3 tono(vec3 c){ float l = dot(c, vec3(.299,.587,.114));
  vec3 sepia = mix(vec3(.165,.13,.098), vec3(.95,.91,.84), l); return mix(c, sepia, .2); }
void main(){
  vec2 uv = vUv; vec2 asp = vec2(uRes.x/uRes.y, 1.);
  float dm = distance(uv*asp, uM*asp);
  uv += normalize(uv-uM+1e-4) * sin(dm*34. - uT*4.) * .007 * exp(-dm*6.) * uMS;
  vec2 deriva = vec2(fbm(uv*1.8 + uT*.035), fbm(uv*1.8 + 5.2 - uT*.03)) - .5;
  uv += deriva * .008;
  float n = fbm(uv*vec2(2.1,2.7) + vec2(uT*.03, -uT*.02));
  float v = uP*1.8 - n*.6 - (1.-uv.y)*.2;
  float borde = smoothstep(.35, .65, v);
  vec2 off = vec2(n-.5, fbm(uv*3.1+7.)-.5) * .14;
  vec3 a = tono(texture2D(t0, cover(uv + off*borde*.5, uI0)).rgb);
  vec3 b = tono(texture2D(t1, cover(uv - off*(1.-borde)*.5, uI1)).rgb);
  vec3 col = mix(a, b, borde);
  float zona = exp(-pow((v-.5)/.32, 2.)) * step(.001, uP);
  float d = abs(fract(v*7.) - .5);
  float curva = smoothstep(.455, .49, d);
  col = mix(col, uPapel, curva * zona * .75);
  gl_FragColor = vec4(col, 1.);
}`;

export async function iniciarLiquido({ lienzo, alCambiarFase, alDibujar }) {
  const reducir = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gl = lienzo.getContext('webgl', { preserveDrawingBuffer: true, antialias: false });
  if (!gl) return false;
  const t = reloj();

  const prog = gl.createProgram();
  for (const [tipo, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return false; }
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog); gl.useProgram(prog);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const ap = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
  const U = (n) => gl.getUniformLocation(prog, n);
  const u = { t0: U('t0'), t1: U('t1'), uP: U('uP'), uT: U('uT'), uMS: U('uMS'), uZ: U('uZ'), uRes: U('uRes'), uI0: U('uI0'), uI1: U('uI1'), uM: U('uM'), uPapel: U('uPapel') };

  const imgs = await Promise.all(FOTOS.map((f) => new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = f.src; })));
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  const tex = imgs.map((img) => {
    const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return x;
  });
  gl.uniform1i(u.t0, 0); gl.uniform1i(u.t1, 1);
  gl.uniform3f(u.uPapel, 226 / 255, 219 / 255, 202 / 255);

  let ancho = 1, alto = 1;
  const medir = () => {
    const r = lienzo.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    ancho = Math.max(1, Math.round(r.width * dpr)); alto = Math.max(1, Math.round(r.height * dpr));
    lienzo.width = ancho; lienzo.height = alto; gl.viewport(0, 0, ancho, alto);
  };
  medir(); new ResizeObserver(() => { medir(); if (reducir) dibujar(); }).observe(lienzo);

  let mx = 0.5, my = 0.5, tx = 0.5, ty = 0.5, ms = 0;
  lienzo.parentElement.addEventListener('pointermove', (e) => {
    const r = lienzo.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width; ty = 1 - (e.clientY - r.top) / r.height; ms = 1;
  });

  let faseAnterior = -1;
  function dibujar() {
    const s = reducir ? 0 : t();
    const i = reducir ? 2 : Math.floor(s / DURACION) % FOTOS.length;
    const k = reducir ? 0 : (s % DURACION) / DURACION;
    const j = (i + 1) % FOTOS.length;
    const q = Math.min(1, Math.max(0, (k - INICIO_PASO) / (1 - INICIO_PASO)));
    const p = q * q * (3 - 2 * q);
    const respira = 0.5 - 0.5 * Math.cos((s / DURACION) * Math.PI * 2);
    const z = 1.03 + 0.025 * respira;
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[i]);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex[j]);
    gl.uniform2f(u.uI0, imgs[i].width, imgs[i].height); gl.uniform2f(u.uI1, imgs[j].width, imgs[j].height);
    gl.uniform1f(u.uP, p); gl.uniform1f(u.uT, s); gl.uniform1f(u.uZ, z);
    gl.uniform2f(u.uRes, ancho, alto);
    mx += (tx - mx) * 0.08; my += (ty - my) * 0.08; ms *= 0.97;
    gl.uniform2f(u.uM, mx, my); gl.uniform1f(u.uMS, ms);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    const fase = p > 0.5 ? j : i;
    if (fase !== faseAnterior) { faseAnterior = fase; alCambiarFase?.(fase); }
    alDibujar?.({ fase: i, k, p, z, img: imgs[i], ancho: lienzo.clientWidth, alto: lienzo.clientHeight, reducir });
  }
  if (reducir) { dibujar(); } else { const bucle = () => { dibujar(); requestAnimationFrame(bucle); }; bucle(); }
  lienzo.classList.add('listo');
  return true;
}
