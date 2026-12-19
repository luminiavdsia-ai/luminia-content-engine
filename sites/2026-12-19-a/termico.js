// Garbí · cámara térmica del hero (WebGL2, sin librerías).
// El salón se ve como en una termografía: lo que más luz recibe es lo que más calor guarda.
// Con el scroll (progreso p) un frente de aire frío baja desde el techo y, al final, aparece la foto real.
// Todo se dibuja a partir del tiempo t (reloj() acepta ?t= y window.__t) para poder grabarlo fotograma a fotograma.

const VERT = `#version 300 es
in vec2 a; out vec2 vUv;
void main(){ vUv = a * .5 + .5; gl_Position = vec4(a, 0., 1.); }`;

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uImg;
uniform vec2 uRes, uImgRes, uSonda;
uniform float uT, uP, uFoco;
in vec2 vUv; out vec4 o;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ruido(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 4; i++){ v += a * ruido(p); p *= 2.03; a *= .5; } return v; }

vec2 cubrir(vec2 uv){
  float rs = uRes.x / uRes.y, ri = uImgRes.x / uImgRes.y;
  vec2 s = rs > ri ? vec2(1., ri / rs) : vec2(rs / ri, 1.);
  return uv * s + (1. - s) * vec2(uFoco, .5);
}
float lum(vec2 uv){ return dot(texture(uImg, uv).rgb, vec3(.299, .587, .114)); }

// Rampa de la marca: tinta → salitre → coral → luz. Sin morados.
vec3 rampa(float t){
  vec3 c0 = vec3(.043, .078, .086);  // #0B1416
  vec3 c1 = vec3(.071, .204, .227);  // #12343A
  vec3 c2 = vec3(.122, .369, .388);  // #1F5E63
  vec3 c3 = vec3(.494, .604, .573);  // #7E9A92
  vec3 c4 = vec3(.851, .282, .122);  // #D9481F
  vec3 c5 = vec3(.941, .541, .235);  // #F08A3C
  vec3 c6 = vec3(1., .835, .541);    // #FFD58A
  vec3 c7 = vec3(1., .957, .863);    // #FFF4DC
  if (t < .18) return mix(c0, c1, t / .18);
  if (t < .34) return mix(c1, c2, (t - .18) / .16);
  if (t < .48) return mix(c2, c3, (t - .34) / .14);
  if (t < .62) return mix(c3, c4, (t - .48) / .14);
  if (t < .76) return mix(c4, c5, (t - .62) / .14);
  if (t < .9) return mix(c5, c6, (t - .76) / .14);
  return mix(c6, c7, (t - .9) / .1);
}

void main(){
  float yd = 1. - vUv.y;                       // 0 arriba, 1 abajo
  vec2 iu = cubrir(vec2(vUv.x, yd));
  vec2 px = 7. / uImgRes;
  float L = 0.;
  L += lum(iu) * .2;
  L += (lum(iu + vec2(px.x, 0.)) + lum(iu - vec2(px.x, 0.)) + lum(iu + vec2(0., px.y)) + lum(iu - vec2(0., px.y))) * .12;
  L += (lum(iu + px) + lum(iu - px) + lum(iu + vec2(px.x, -px.y)) + lum(iu + vec2(-px.x, px.y))) * .08;

  float turb = fbm(iu * 3. + vec2(uT * .035, -uT * .05));
  float calor = .1 + pow(L, 1.7) * .82 + yd * .06 + (turb - .5) * .12;

  // frente de aire frío que baja pegado al techo y cae en cortinas
  float frente = uP * 1.55 - .2;
  float borde = (fbm(vec2(vUv.x * 3.2, yd * 2. - uT * .22)) - .5) * .32;
  float frio = 1. - smoothstep(-.03, .24, yd - frente + borde);
  float caidas = fbm(vec2(vUv.x * 7., yd * 1.4 - uT * .3));
  float enfriado = calor * .4 + .08 + (caidas - .5) * .09;
  float T = mix(calor, enfriado, frio);

  vec3 c = rampa(clamp(T, 0., 1.));
  // isotermas muy finas, como en el visor de la cámara
  float iso = abs(fract(T * 11.) - .5);
  c = mix(c, c * 1.18 + .02, smoothstep(.06, 0., iso) * .35);
  // detalle de la estancia (paso alto) para que se lea la forma
  c += (lum(iu) - L) * .45;

  // la foto real aparece al final
  float r = clamp((uP - .7) / .27, 0., 1.);
  float umbral = fbm(iu * 3.5) * .45 + yd * .55;
  float m = r * 1.25 - .12;
  float rev = smoothstep(umbral - .05, umbral + .05, m);
  float costura = smoothstep(.05, 0., abs(m - umbral)) * (1. - step(.999, r)) * step(.001, r);
  vec3 foto = texture(uImg, iu).rgb;
  foto = mix(foto, foto * vec3(.95, 1., 1.02), .6);
  c = mix(c, foto, rev);
  c = mix(c, vec3(1., .957, .863), costura * .55);

  // grano y viñeta
  c += (hash(vUv * uRes + fract(uT * 7.) * 91.) - .5) * .035 * (1. - rev * .6);
  float v = length((vUv - .5) * vec2(1., .8));
  c *= 1. - smoothstep(.45, 1.05, v) * .45;
  o = vec4(c, 1.);
}`;

export function crearTermico(canvas, img, { foco = 0.5 } = {}) {
  const gl = canvas.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true });
  if (!gl) return null;
  const sh = (tipo, src) => { const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const u = (n) => gl.getUniformLocation(prog, n);
  const U = { res: u('uRes'), img: u('uImgRes'), t: u('uT'), p: u('uP'), foco: u('uFoco') };
  gl.uniform2f(U.img, img.naturalWidth, img.naturalHeight);

  // copia pequeña en CPU para que la sonda lea «grados» coherentes con lo que se ve
  const cw = 160, ch = Math.round(cw * img.naturalHeight / img.naturalWidth);
  const cpu = document.createElement('canvas'); cpu.width = cw; cpu.height = ch;
  const cx = cpu.getContext('2d', { willReadFrequently: true });
  cx.filter = 'blur(2px)';
  cx.drawImage(img, 0, 0, cw, ch);
  const datos = cx.getImageData(0, 0, cw, ch).data;

  const estado = { foco };
  const ajustar = () => {
    const dpr = Math.min(devicePixelRatio || 1, 1.25);
    const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
  };
  const cubrir = (x, y) => {
    const rs = canvas.clientWidth / canvas.clientHeight, ri = img.naturalWidth / img.naturalHeight;
    const s = rs > ri ? [1, ri / rs] : [rs / ri, 1];
    return [x * s[0] + (1 - s[0]) * estado.foco, y * s[1] + (1 - s[1]) * 0.5];
  };
  return {
    dibujar(t, p) {
      ajustar();
      gl.uniform2f(U.res, canvas.width, canvas.height);
      gl.uniform1f(U.t, t);
      gl.uniform1f(U.p, p);
      gl.uniform1f(U.foco, estado.foco);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    // grados en un punto de la pantalla (x, y de 0 a 1, y hacia abajo)
    grados(x, y, p) {
      const [ix, iy] = cubrir(x, y);
      const i = (Math.min(ch - 1, Math.max(0, Math.round(iy * ch))) * cw + Math.min(cw - 1, Math.max(0, Math.round(ix * cw)))) * 4;
      const L = (datos[i] * 0.299 + datos[i + 1] * 0.587 + datos[i + 2] * 0.114) / 255;
      const calor = 0.1 + Math.pow(L, 1.7) * 0.82 + y * 0.06;
      const frente = p * 1.55 - 0.2;
      const k = Math.min(1, Math.max(0, (y - frente + 0.03) / 0.27));
      const frio = 1 - k * k * (3 - 2 * k);
      const T = calor + (calor * 0.4 + 0.08 - calor) * frio;
      return 17.5 + T * 17;
    },
    set foco(v) { estado.foco = v; },
  };
}
