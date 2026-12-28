// Relieve de barrido: un campo de alturas dibujado con renglones, como los sintetizadores de vídeo de los setenta.
// Cada renglón es una cortina opaca (tapa lo que tiene detrás) y una cinta de grosor constante en píxeles.
export const CAMPO = { ancho: 7.2, fondo: 5.2 };
const NX = 720, NZ = 260;

const PUNTOS = 576;
// Paso 1: las alturas de todos los renglones se calculan una sola vez en una textura
const VS0 = `#version 300 es
void main(){ gl_Position = vec4(gl_VertexID==1?3.:-1., gl_VertexID==2?3.:-1., 0., 1.); }`;
const FS0 = `#version 300 es
precision highp float;
uniform sampler2D uA, uB; uniform float uFilas, uT, uR1, uR2, uRuA, uSube; out vec4 o;
float h1(float n){ return fract(sin(n*127.1)*43758.5453); }
float rs(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); float n=i.x+i.y*57.;
  return mix(mix(h1(n),h1(n+1.),f.x),mix(h1(n+57.),h1(n+58.),f.x),f.y); }
const vec2 C = vec2(${CAMPO.ancho}, ${CAMPO.fondo});
void main(){
  float fila = floor(gl_FragCoord.y);
  vec2 p = vec2(floor(gl_FragCoord.x)/${PUNTOS}.-.5, (fila+.5)/uFilas-.5)*C, uv = p/C+.5;
  vec4 A = texture(uA, uv), B = texture(uB, uv);
  float d = length((p-vec2(0.,-.05))*vec2(.82,1.));
  float c1 = 1.-smoothstep(uR1-.7, uR1, d), c2 = 1.-smoothstep(uR2-1.1, uR2, d);
  float env = smoothstep(.46,.9,rs(p*vec2(1.3,1.1)+vec2(uT*.35,-uT*.22)));
  float f = fila*.61;
  float onda = sin(p.x*19.+f*2.+uT*2.1)*.5 + sin(p.x*41.-f*5.-uT*3.)*.32 + sin(p.x*73.+f*9.+uT*2.6)*.18;
  float amp = uRuA*(1.-c1)*(.035+env*.3);
  float anillo = exp(-pow((d-uR1+.2)*4.5,2.))*uRuA*smoothstep(0.,.5,uR1)*(1.-smoothstep(3.2,4.6,uR1));
  float h = A.r*(1.-c1)*uSube + amp*(onda*.75+.35) + anillo*(.16+.14*onda) + B.r*c2;
  float nivel = (1.-c1)*uRuA*clamp(env*1.05 + .1,0.,1.) + anillo*.9;
  o = vec4(h, clamp(nivel,0.,1.), mix(A.g*step(.001,uSube+uR1),B.g,c2), 1.);
}`;
const VS = `#version 300 es
precision highp float;
layout(location=0) in vec2 a; // punto, lado
uniform sampler2D uH; uniform mat4 uVP; uniform vec2 uPx; uniform float uFilas, uGrosor, uCinta;
out vec3 vP; out float vNivel, vRel, vSombra, vBorde;
const vec2 C = vec2(${CAMPO.ancho}, ${CAMPO.fondo});
void main(){
  int i = int(a.x), fila = int(uFilas)-1-gl_InstanceID; // de delante a atrás: lo tapado ni se pinta
  float x = (a.x/${PUNTOS}.-.5)*C.x, z = ((float(fila)+.5)/uFilas-.5)*C.y;
  vec4 H = texelFetch(uH, ivec2(i,fila), 0);
  vec3 P = vec3(x, H.x, z);
  vNivel=H.y; vSombra=H.z; vRel=a.y;
  vec2 e = abs(vec2(x,z)/C*2.); vBorde = (1.-smoothstep(.62,1.,e.x))*(1.-smoothstep(.8,1.,e.y));
  if (uCinta < .5) {
    // el relleno une cada renglón con el de delante: tapa lo que hay detrás casi sin repintar
    if (a.y < 0.) { if (float(fila)+1.5 < uFilas) { P.y = texelFetch(uH, ivec2(i,fila+1), 0).x; P.z += C.y/uFilas; } else P.y = -.35; }
    vP = P; gl_Position = uVP*vec4(P,1.);
  } else {
    float q = C.x/${PUNTOS}.; int i0 = max(i-1,0), i1 = min(i+1,${PUNTOS});
    vec4 c0 = uVP*vec4(x-q, texelFetch(uH, ivec2(i0,fila), 0).x, z, 1.), c1 = uVP*vec4(x+q, texelFetch(uH, ivec2(i1,fila), 0).x, z, 1.), c = uVP*vec4(P,1.);
    vec2 t = (c1.xy/c1.w - c0.xy/c0.w)/uPx; t = t/max(length(t),1e-5);
    c.xy += vec2(-t.y,t.x)*a.y*uGrosor*.5*uPx*c.w;
    c.z -= .0022*c.w;
    vP = P; gl_Position = c;
  }
}`;
const FS = `#version 300 es
precision highp float;
in vec3 vP; in float vNivel, vRel, vSombra, vBorde; out vec4 o;
uniform float uCinta, uLampara, uPlano, uAp; uniform vec4 uL0, uL1;
uniform vec3 uFondo, uCalma, uRuido, uLuz, uFinal;
float foco(vec4 l){ vec3 d = vP-l.xyz; return l.w*(1./(1.+7.*dot(d,d)) - .05); }
void main(){
  float luz = max(foco(uL0),0.)+max(foco(uL1),0.); luz *= uLampara;
  float cuerpo = 0.;
  vec2 q0 = vP.xz-uL0.xz, q1 = vP.xz-uL1.xz;
  if (vP.y>.52) cuerpo = max(uL0.w*step(length(q0),.215), uL1.w*step(length(q1),.215))*uLampara;
  vec3 col;
  if (uCinta < .5) {
    col = uFondo + uCalma*.055*vSombra*smoothstep(-.1,.7,vP.y) + uLuz*luz*.5 + uRuido*vNivel*.09*smoothstep(-.1,.8,vP.y);
    col = mix(col, uLuz*.92, cuerpo*.85);
    col = mix(uFondo, col, vBorde);
    col = mix(col, uFinal, uPlano);
  } else {
    vec3 base = uCalma*(.3+.75*vSombra);
    vec3 fuerte = mix(uLuz, uRuido, smoothstep(.25,.7,vNivel));
    col = mix(base, fuerte, smoothstep(.06,.4,vNivel));
    col = mix(col, uLuz, clamp(luz*1.7,0.,.95));
    col = mix(col, vec3(1.,.95,.82), cuerpo);
    col = mix(uFondo, col, vBorde*uAp);
    col = mix(col, uFinal, uPlano);
  }
  o = vec4(col,1.);
}`;

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const media = (() => { const f = new Float32Array(1), i = new Uint32Array(f.buffer); return (v) => { f[0] = v; const x = i[0], s = (x >> 16) & 0x8000, e = ((x >> 23) & 255) - 112, m = (x >> 13) & 1023; return e <= 0 ? s : s | (e << 10) | m; }; })();

/* ---------- Campos de alturas ---------- */
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const az = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const rv = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const n = i + j * 57, m = (a, b, t) => a + (b - a) * t; return m(m(az(n), az(n + 1), f), m(az(n + 57), az(n + 58), f), g); };
const caja = (x, z, cx, cz, a, b, r) => { const p = Math.abs(x - cx) - a + r, q = Math.abs(z - cz) - b + r; return Math.hypot(Math.max(p, 0), Math.max(q, 0)) + Math.min(Math.max(p, q), 0) - r; };
const bulto = (d, h, r) => (d >= 0 ? 0 : h * Math.sqrt(1 - (1 - cl(-d / r)) ** 2));

export function ciudad(x, z) {
  const eje = 0.34 * Math.sin(z * 0.75 + 0.6);           // una gran vía que serpentea
  const ax = Math.abs(x - eje);
  let h = 0;
  const cx = 0.56, cz = 0.5, X = x - eje + (x > eje ? -0.15 : 0.15), Z = z + 0.12 * Math.sin(x * 0.8);
  const i = Math.floor(X / cx), j = Math.floor(Z / cz), u = X / cx - i, v = Z / cz - j, id = i * 13 + j * 71;
  const calle = 0.07;
  if (ax > 0.15 && u > calle && u < 1 - calle && v > calle && v < 1 - calle) {
    const corte = 0.36 + 0.3 * az(id + 3), corteZ = 0.4 + 0.25 * az(id + 9), a = u < corte ? 0 : 1, b = v < corteZ ? 0 : 1, k = id * 4 + a * 2 + b;
    h = 0.17 + 0.3 * az(k + 1) ** 1.4;
    const uu = a ? (u - corte) / (1 - corte) : u / corte;
    if (az(k + 5) > 0.45) h += 0.075 * (1 - Math.abs(uu * 2 - 1));           // tejado a dos aguas
    else if (uu > 0.3 && uu < 0.55 && v > 0.3 && v < 0.75) h += 0.06;       // casetón de azotea
    if (Math.hypot(u - 0.5, v - 0.5) < 0.12) h = 0.05;                     // patio
  }
  const torre = (tx, tz, a, alto) => { const d = Math.max(Math.abs(x - tx), Math.abs(z - tz) * 1.1); if (d < a) h = Math.max(h, alto * (d < a * 0.42 ? 1 : d < a * 0.72 ? 0.8 : 0.58)); };
  torre(-1.35, -1.15, 0.36, 0.86); torre(1.75, -1.55, 0.27, 0.78); torre(-2.5, -0.4, 0.22, 0.72); torre(2.6, 0.1, 0.24, 0.7);
  { const d = Math.hypot(x - 0.78, z - 0.1), t = Math.max(Math.abs(x - 0.78), Math.abs(z - 0.1)); if (t < 0.27) h = Math.max(h, 0.52); if (d < 0.2) h = 0.6 + 0.24 * Math.sqrt(1 - (d / 0.2) ** 2); if (d < 0.035) h = 1.05; }
  return h * ss(3.6, 2.9, Math.abs(x) * 0.98);
}

function cama(x, z, cx, medio, abierta) {
  // colchón, almohadas, cabecero y edredón retirado por una esquina
  const X = x - cx; let h = 0;
  h = Math.max(h, bulto(caja(X, z, 0, 0, medio, 1.05, 0.1), 0.5, 0.1));
  if (z < -1.06 && z > -1.2 && Math.abs(X) < medio + 0.12) h = Math.max(h, 1.12 + 0.02 * Math.cos(X * 34));
  const n = medio > 0.7 ? 2 : 1;
  for (let k = 0; k < n; k++) {
    const px = n === 1 ? 0 : (k ? 1 : -1) * medio * 0.5, a = n === 1 ? medio * 0.78 : medio * 0.46, b = 0.25;
    const u = Math.abs((X - px) / a), v = Math.abs((z + 0.76 + 0.03 * (k ? 1 : -1)) / b), r = u ** 3 + v ** 2.6;
    if (r < 1) h = Math.max(h, 0.5 + (0.25 - 0.09 * Math.exp(-((X - px) ** 2 / 0.02 + (z + 0.74) ** 2 / 0.012)) * (k ? 1 : 0.2)) * Math.sqrt(1 - r) + 0.012 * Math.sin((X - px) * 38 + z * 20) * (1 - r));
  }
  const borde = -0.42 + abierta * 0.85 * ss(-0.15 * medio, medio, X), dz = z - borde;
  const pliegue = 0.045 * Math.sin(z * 9 + 1) + 0.03 * Math.sin(z * 21 + X);
  const lado = Math.abs(X) - (medio + 0.15 + pliegue), pie = z - (1.2 + 0.014 * Math.sin(X * 11) + 0.008 * Math.sin(X * 27));
  if (dz > 0 && lado < 0 && pie < 0) {
    const caida = Math.min(cl(-lado / 0.2), cl(-pie / 0.2));
    const ond = 0.07 * rv(X * 3.2 + 7, z * 2.4 + 3) + 0.085 * Math.abs(Math.sin(X * 5.2 + z * 3.1 + 2.4 * rv(X * 1.7, z * 1.9 + 4))) * rv(X * 2.1 + 31, z * 1.8);
    let e = 0.54 + 0.09 * ss(0, 0.22, dz) + ond;
    e += 0.1 * Math.sqrt(Math.max(0, 1 - ((dz - 0.13) / 0.14) ** 2));  // embozo doblado
    h = Math.max(h, 0.05 + (e - 0.05) * Math.sqrt(1 - (1 - caida) ** 2.4));
  }
  return h;
}
const mesilla = (x, z, cx) => { let h = bulto(caja(x, z, cx, -0.9, 0.25, 0.22, 0.03), 0.5, 0.015); if (Math.hypot(x - cx, z + 0.9) < 0.17) h = 0.98; return h; };
const butaca = (x, z, cx, cz) => { const X = x - cx, Z = z - cz; let h = bulto(caja(X, Z, 0, 0, 0.42, 0.4, 0.14), 0.4, 0.1); if (Math.abs(X) > 0.29) h = Math.max(h, bulto(caja(Math.abs(X), Z, 0.36, 0.02, 0.08, 0.36, 0.07), 0.58, 0.07)); h = Math.max(h, bulto(caja(X, Z, 0, -0.33, 0.44, 0.11, 0.1), 0.86, 0.09)); return h; };
const alfombra = (x, z, a, b, cz = 0.35) => { const d = caja(x, z, 0, cz, a, b, 0.05); return d < 0 ? 0.035 + 0.008 * Math.sin(z * 60) : 0; };
const banera = (x, z, cx, cz) => { const X = (x - cx) / 0.42, Z = (z - cz) / 0.86, r = Math.sqrt(X * X + Z * Z); if (r > 1) return 0; return r > 0.84 ? 0.6 + 0.08 * Z * Z : 0.36 + 0.24 * ((r / 0.84) ** 6); };
const zapatilla = (x, z, cx, cz) => { const r = ((x - cx) / 0.055) ** 2 + ((z - cz) / 0.14) ** 2; return r < 1 ? 0.04 + (z < cz ? 0.06 * Math.sqrt(1 - r) : 0) : 0; };

export const PLANTAS = {
  grande: { h: (x, z) => Math.max(alfombra(x, z, 1.75, 1.25), cama(x, z, 0, 0.92, 1), mesilla(x, z, -1.42), mesilla(x, z, 1.42), butaca(x, z, -2.35, 0.55), zapatilla(x, z, 1.32, 0.35), zapatilla(x, z, 1.47, 0.38)), l: [[-1.42, 0.8, -0.9, 1], [1.42, 0.8, -0.9, 1]] },
  doble: { h: (x, z) => Math.max(alfombra(x, z, 2.2, 1.25), cama(x, z, -0.86, 0.54, 0), cama(x, z, 0.86, 0.54, 0.8), mesilla(x, z, 0) * 1, butaca(x, z, 2.5, 0.5)), l: [[0, 0.8, -0.9, 1.25], [0, 0.8, -0.9, 0]] },
  banera: { h: (x, z) => Math.max(alfombra(x, z, 1.1, 1.25), cama(x, z, -0.55, 0.82, 1), mesilla(x, z, -1.85), mesilla(x, z, 0.72), banera(x, z, 1.75, 0.15)), l: [[-1.85, 0.8, -0.9, 1], [0.72, 0.8, -0.9, 1]] },
  ciudad: { h: ciudad, l: [[0, 0, 0, 0], [0, 0, 0, 0]] },
  llano: { h: () => 0, l: [[0, 0, 0, 0], [0, 0, 0, 0]] },
};
const guardados = {};
function campo(nombre) {
  if (guardados[nombre]) return guardados[nombre];
  const f = PLANTAS[nombre].h, H = new Float32Array(NX * NZ), D = new Uint16Array(NX * NZ * 4);
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) H[j * NX + i] = f(((i + 0.5) / NX - 0.5) * CAMPO.ancho, ((j + 0.5) / NZ - 0.5) * CAMPO.fondo);
  const en = (i, j) => H[cl(j, 0, NZ - 1) * NX + cl(i, 0, NX - 1)];
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const h = en(i, j), dx = (en(i + 2, j) - en(i - 2, j)) / 0.04, dz = (en(i, j + 1) - en(i, j - 1)) / 0.04, n = Math.hypot(dx, dz, 1);
    let s = cl((-dx * -0.45 + 0.75 - dz * 0.35) / n) * 0.75 + 0.18 + 0.3 * cl(h);
    if (h < 0.02) s = 0.16;
    const k = (j * NX + i) * 4; D[k] = media(h); D[k + 1] = media(cl(s)); D[k + 3] = media(1);
  }
  return (guardados[nombre] = D);
}

/* ---------- Matrices ---------- */
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
function vista(ojo, mira, fov, asp, dx, dy) {
  const n = (v) => { const l = Math.hypot(...v); return v.map((c) => c / l); }, cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const f = n(ojo.map((c, i) => c - mira[i])), s = n(cr([0, 1, -0.0001], f)), u = cr(f, s);
  const V = [s[0], u[0], f[0], 0, s[1], u[1], f[1], 0, s[2], u[2], f[2], 0, -dt(s, ojo), -dt(u, ojo), -dt(f, ojo), 1];
  const t = 1 / Math.tan((fov * Math.PI) / 360), a = 0.1, b = 40;
  return mul([t / asp, 0, 0, 0, 0, t, 0, 0, -dx, -dy, (b + a) / (a - b), -1, 0, 0, (2 * a * b) / (a - b), 0], V);
}

export function crearRelieve(lienzo, op = {}) {
  const gl = lienzo.getContext('webgl2', { antialias: true, alpha: true, preserveDrawingBuffer: true });
  if (!gl) throw new Error('sin WebGL2');
  if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) throw new Error('sin texturas flotantes');
  const programa = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const k = gl.createShader(t); gl.shaderSource(k, s); gl.compileShader(k); if (!gl.getShaderParameter(k, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(k)); gl.attachShader(p, k); } gl.linkProgram(p); return { p, U: new Proxy({}, { get: (o, n) => (n in o ? o[n] : (o[n] = gl.getUniformLocation(p, n))) }) }; };
  const P0 = programa(VS0, FS0), P1 = programa(VS, FS), FMAX = 180;
  const V = new Float32Array((PUNTOS + 1) * 4);
  for (let i = 0; i <= PUNTOS; i++) V.set([i, 1, i, -1], i * 4);
  const vao = gl.createVertexArray(), vacio = gl.createVertexArray(); gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, V, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const tH = gl.createTexture(), fb = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, tH); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, PUNTOS + 1, FMAX);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tH, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  const tex = {};
  const textura = (n) => { if (tex[n]) return tex[n]; const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, NX, NZ, 0, gl.RGBA, gl.HALF_FLOAT, campo(n)); for (const [p, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, p, v); return (tex[n] = t); };
  gl.depthFunc(gl.LEQUAL);
  const e = { a: 'ciudad', b: 'grande', r1: 0, r2: 0, ruido: 1, sube: 1, t: 0, ojo: [0, 2.6, 4.6], mira: [0, 0.2, 0], fov: 36, dx: 0, dy: 0, filas: 168, grosor: 1.5, lampara: 0, plano: 0, aparece: 1, fondo: '#0B1A1A', calma: '#C5DDD2', final: '#C5DDD2' };
  const c = { uRuido: hex('#FF6A3A'), uLuz: hex('#FFCB6B') };
  return {
    e, precargar: (...n) => n.forEach(textura),
    dibujar() {
      const d = Math.min(devicePixelRatio, op.dpr ?? 1.5), w = Math.round(lienzo.clientWidth * d), h = Math.round(lienzo.clientHeight * d);
      if (!w || !h) return;
      if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; }
      const f1 = (U, o) => { for (const k in o) gl.uniform1f(U[k], o[k]); }, une = (n, t, u) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, n); };
      const TA = textura(e.a), TB = textura(e.b);
      let U = P0.U; gl.useProgram(P0.p); gl.bindVertexArray(vacio); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, PUNTOS + 1, e.filas); gl.disable(gl.DEPTH_TEST);
      une(0, TA, U.uA); une(1, TB, U.uB); f1(U, { uFilas: e.filas, uT: e.t, uR1: e.r1, uR2: e.r2, uRuA: e.ruido, uSube: e.sube });
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      U = P1.U; gl.useProgram(P1.p); gl.bindVertexArray(vao); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.enable(gl.DEPTH_TEST); une(0, tH, U.uH);
      const F = hex(e.fondo), Z = hex(e.final), fo = F.map((v, i) => v + (Z[i] - v) * e.plano);
      gl.clearColor(...fo, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix4fv(U.uVP, false, vista(e.ojo, e.mira, e.fov, w / h, e.dx, e.dy)); gl.uniform2f(U.uPx, 2 / w, 2 / h);
      f1(U, { uFilas: e.filas, uGrosor: e.grosor * d, uLampara: e.lampara, uPlano: e.plano, uAp: e.aparece });
      gl.uniform3fv(U.uFondo, F); gl.uniform3fv(U.uCalma, hex(e.calma)); gl.uniform3fv(U.uFinal, Z); gl.uniform3fv(U.uRuido, c.uRuido); gl.uniform3fv(U.uLuz, c.uLuz);
      const L = e.luces ?? PLANTAS[e.b].l; gl.uniform4fv(U.uL0, L[0]); gl.uniform4fv(U.uL1, L[1]);
      const n = (PUNTOS + 1) * 2;
      gl.uniform1f(U.uCinta, 0); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, n, e.filas);
      gl.uniform1f(U.uCinta, 1); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, n, e.filas);
      if (op.medir) { gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); }
    },
  };
}
