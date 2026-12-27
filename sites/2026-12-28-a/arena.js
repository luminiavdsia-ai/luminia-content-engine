// Arena rastrillada: campo de alturas en WebGL2 con luz rasante. Todo está en metros.
// Pasada 1: alturas (surcos, pisadas, rastrillo). Pasada 2: luz, sombras y grano.
const MAXP = 14, MAXC = 4;

const VERT = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }`;

const COMUN = `#version 300 es
precision highp float; precision highp sampler2D;
uniform vec2 res; uniform vec2 cam; uniform float alto; uniform float giro;
uniform vec4 pis[${MAXP}]; uniform float pres[${MAXP}]; uniform int nPis;
uniform vec4 cajas[${MAXC}]; uniform int nCajas; uniform float radio; uniform float anillos;
uniform float rastrillo; uniform sampler2D huella;
const float L = .262;
float h21(vec2 p){ uvec2 q = uvec2(ivec2(floor(p)))*uvec2(1597334677u,3812015801u); uint n=(q.x^q.y)*1597334677u; return float(n>>8)*(1./16777215.); }
float ruido(vec2 p){ vec2 i=floor(p), f=p-i; f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
vec2 mundo(vec2 frag){ return cam + (frag-.5*res)/res.y*alto; }
vec2 uv_(vec2 p){ return giro>.5 ? vec2(p.y,-p.x) : p; }
vec4 pisada(vec2 q, vec4 P){ vec2 d=(q-P.xy)/L; float c=cos(P.z), s=sin(P.z); d=vec2(c*d.x+s*d.y,-s*d.x+c*d.y); d.y*=P.w;
  vec2 t=vec2(d.y/.8+.5, d.x/1.5+.5); if(t.x<0.||t.y<0.||t.x>1.||t.y>1.) return vec4(0); return texture(huella,t); }
`;

const ALTURA = COMUN + `
out vec4 o;
const float S=.046, A=.0082;
float surco(float phi){ float c=.5+.5*cos(6.28318*phi/S); return (pow(c,.85)-.5)*A; }
float caja(vec2 p, vec4 b){ vec2 d=abs(p-b.xy)-b.zw+radio; return length(max(d,0.))+min(max(d.x,d.y),0.)-radio; }
void main(){
  vec2 q=uv_(mundo(gl_FragCoord.xy));
  float mano=(ruido(q*vec2(1.3,2.1))-.5)*.012+(ruido(q*vec2(14.,9.))-.5)*.0026;
  float h=surco(q.y+mano);
  float limpio=0.;
  float pasado = 1.-smoothstep(rastrillo-.02,rastrillo+.02,q.x);
  if(pasado<.999){
    float w=S*anillos;
    for(int i=0;i<nCajas;i++){ float d=caja(q,cajas[i]);
      if(d<w+.008){ float g=mix(surco(d+mano*.6-S*.5),h,smoothstep(w-.012,w+.008,d)); float dentro=1.-smoothstep(-.012,.008,d); h=mix(g,-.0015,dentro); limpio=max(limpio,dentro);} }
    float amasa=0.;
    for(int i=0;i<nPis;i++){ if(pres[i]<=0.) continue; vec4 t=pisada(q,pis[i]); float k=pres[i];
      h=mix(h,-.001,t.b*k); h+=(-t.r*.027+t.g*.0095)*k; amasa=max(amasa,(t.g*.8+t.r*.12)*k); }
    h+=(ruido(q*170.)-.5)*.0034*amasa+(ruido(q*320.)-.5)*.0016*amasa;
    float m=(q.x-rastrillo-.055)/.05; h+=exp(-m*m)*(.018+.012*ruido(q*vec2(20.,34.))+.004*ruido(q*120.));
    if(pasado>0.) h=mix(h,surco(q.y+mano),pasado);
  }
  h+=(ruido(q*62.)-.5)*.0012+(ruido(q*130.)-.5)*.0009+(ruido(q*5.)-.5)*.003;
  o=vec4(h,limpio,0.,1.);
}`;

const LUZ = COMUN + `
uniform sampler2D alt; uniform float mangoV; uniform float iso; uniform float isoI; uniform float claro; out vec4 o;
float H(vec2 f){ return texelFetch(alt, ivec2(clamp(f,vec2(0),res-1.)),0).r; }
float barra(vec2 q){ if(rastrillo<-50.) return 1e3; vec2 d=abs(q-vec2(rastrillo,0.))-vec2(.034,1.62); return max(d.x,d.y); }
float mango(vec2 q){ if(rastrillo<-50.) return 1e3; vec2 a=vec2(rastrillo+.02,mangoV), d=q-a; float t=max(d.x,0.); return length(d-vec2(t,0.))-.0165; }
void main(){
  vec2 f=gl_FragCoord.xy; vec2 p=mundo(f), q=uv_(p); float px=alto/res.y;
  float h=H(f);
  vec2 g=vec2(H(f+vec2(1,0))-H(f-vec2(1,0)),H(f+vec2(0,1))-H(f-vec2(0,1)))/(2.*px);
  // grano: cada escala se apaga cuando ya no cabe en un píxel, para que no parpadee al moverse
  float g1=smoothstep(1.2,3.,.0016/px), g2=smoothstep(1.2,3.,.0036/px), g3=smoothstep(1.2,3.,.009/px);
  vec2 k1=vec2(ruido(p*620.),ruido(p*620.+71.))-.5, k2=vec2(ruido(p*280.),ruido(p*280.+37.))-.5, k3=vec2(ruido(p*111.),ruido(p*111.+19.))-.5;
  vec2 gg=g+k1*g1*.5+k2*g2*.34+k3*g3*.16;
  vec3 n=normalize(vec3(-gg,1.));
  vec2 dir=normalize(vec2(-.62,.79)); float tanE=.6;
  vec3 l=normalize(vec3(dir,tanE));
  float sh=1.; float jit=.5+(h21(f)-.5)*.35; float maxD=.085;
  for(int i=0;i<22;i++){ float t=(float(i)+.35+jit)/22.; t*=t; t=t*maxD+px; float occ=(H(f+dir*t/px)-h-t*tanE)/(t*.34+.0011); sh=min(sh,1.-clamp(occ,0.,1.)); }
  float av=0.; for(int i=0;i<8;i++){ float a=float(i)*.785+jit; av+=H(f+vec2(cos(a),sin(a))*(.010+.014*fract(float(i)*.618))/px); }
  float ao=clamp(1.-(av/8.-h)*52.,.3,1.15);
  float mo=ruido(q*2.3)*.6+ruido(q*7.)*.4;
  vec3 alb=mix(vec3(.50,.352,.212),vec3(.585,.43,.275),mo);
  float mota=ruido(p*900.+5.); alb*=1.+(ruido(p*620.+9.)-.5)*.5*g1+(ruido(p*280.+3.)-.5)*.22*g2+(ruido(p*111.)-.5)*.09;
  alb=mix(alb,vec3(.20,.13,.08),smoothstep(.86,.95,mota)*.5*g1); alb=mix(alb,vec3(.95,.9,.8),smoothstep(.9,.97,ruido(p*760.+31.))*.45*g1);
  float nl=max(dot(n,l),0.);
  // sol que entra por la ventana: una banda ancha y suave
  float banda=smoothstep(-1.5,.5,dot(p-cam*.0,vec2(-.35,.6))+.7+claro);
  float sol=mix(.86,1.,banda);
  float sb=1.;
  { vec2 du=uv_(dir*.075/ tanE*.62); float s=barra(q+du); float s2=mango(q+uv_(dir*.12)); sb=min(smoothstep(-.012,.016,s),smoothstep(-.008,.014,s2)); }
  vec3 c=alb*(vec3(1.72,1.56,1.32)*nl*sh*sb*sol+vec3(.30,.31,.325)*ao*(.75+.25*n.z)*mix(.8,1.,sb));
  // rastrillo de madera
  float b=barra(q), m=mango(q);
  float dientes=1e3; { vec2 z=q-vec2(rastrillo-.044,0.); z.y=mod(z.y+.023,.046)-.023; dientes=max(length(z*vec2(.55,1.))-.0068,abs(q.y)-1.6); }
  float aa=px*1.1;
  if(min(min(b,m),dientes)<aa){
    float barN=(q.x-rastrillo)/.034; bool esM=m<b;
    vec2 w=esM?vec2(q.x*3.,q.y*160.):vec2(q.y*3.,q.x*130.);
    float veta=ruido(w)*.55+ruido(w*vec2(2.7,3.1))*.45;
    vec3 mad=mix(vec3(.15,.082,.042),vec3(.27,.155,.082),veta);
    vec2 nn = esM? vec2(0.,clamp((q.y-mangoV)/.0165,-1.,1.)) : vec2(sign(barN)*pow(abs(clamp(barN,-1.,1.)),5.),0.);
    vec2 nw=giro>.5?vec2(-nn.y,nn.x):nn; vec3 N=normalize(vec3(nw,.75));
    float som=esM?1.:mix(.35,1.,smoothstep(-.004,.012,mango(q+uv_(dir*.02))));
    vec3 cm=mad*(vec3(2.1,1.95,1.7)*max(dot(N,l),0.)*som+vec3(.36,.42,.5));
    float dd=min(b,m); if(dd<aa) c=mix(cm,c,smoothstep(-aa,aa,dd)); else c=mix(vec3(.05,.03,.018),c,smoothstep(-aa,aa,dientes));
  }
  // curvas de apoyo sobre la pisada elegida
  if(iso>0.){ int k=int(isoI); vec4 t=pisada(q,pis[k]); float v=t.a*7.6; float fw=max(fwidth(v),1e-4);
    float a=abs(fract(v-.5)-.5)/fw; float linea=1.-smoothstep(.55,1.45,a); float niv=floor(v+.5);
    float ver=smoothstep(0.,1.,iso*8.5-(7.-niv)); linea*=ver*step(.6,v)*smoothstep(.0,.02,t.a);
    c=mix(c,vec3(.93,.96,.94),linea*.95); }
  c=c/(1.+c*.16); c=pow(max(c,0.),vec3(1./2.2));
  c+=(h21(f+3.)-.5)/255.;
  o=vec4(c,1.);
}`;

// Pie derecho visto desde arriba, dedos hacia +x. Se calcula una vez: profundidad, reborde, zona aplastada y apoyo.
function hornearHuella() {
  const W = 256, Hh = 480, g = new Float32Array(W * Hh * 4);
  // contorno de la planta (x a lo largo, y hacia fuera) y dedos [x, y, radio largo, radio ancho, giro, profundidad]
  const C = [[-0.5, 0.0], [-0.468, 0.072], [-0.37, 0.108], [-0.2, 0.116], [-0.02, 0.134], [0.12, 0.17], [0.215, 0.186], [0.285, 0.166], [0.325, 0.09], [0.345, 0.0], [0.338, -0.09], [0.295, -0.165], [0.205, -0.19], [0.11, -0.166], [0.03, -0.1], [-0.07, -0.034], [-0.18, -0.03], [-0.28, -0.068], [-0.38, -0.1], [-0.468, -0.07]];
  const D = [[0.43, -0.118, 0.07, 0.058, 0.12, 0.92], [0.452, -0.014, 0.046, 0.034, 0, 0.66], [0.428, 0.054, 0.041, 0.032, -0.15, 0.6], [0.389, 0.114, 0.038, 0.031, -0.3, 0.56], [0.336, 0.166, 0.037, 0.032, -0.45, 0.54]];
  // apoyos: [x, y, radio, peso]
  const A = [[-0.36, 0.004, 0.15, 1.0], [0.225, -0.1, 0.12, 0.92], [0.22, 0.09, 0.13, 0.76], [0.25, 0.0, 0.11, 0.74], [-0.12, 0.068, 0.14, 0.58], [0.05, 0.08, 0.13, 0.6], [0.06, -0.06, 0.09, 0.42], [-0.17, -0.01, 0.08, 0.42]];
  const pts = []; const n = C.length;
  for (let i = 0; i < n; i++) { const p0 = C[(i + n - 1) % n], p1 = C[i], p2 = C[(i + 1) % n], p3 = C[(i + 2) % n]; for (let k = 0; k < 6; k++) { const t = k / 6, t2 = t * t, t3 = t2 * t; pts.push([0, 1].map((m) => 0.5 * (2 * p1[m] + (p2[m] - p0[m]) * t + (2 * p0[m] - 5 * p1[m] + 4 * p2[m] - p3[m]) * t2 + (3 * p1[m] - p0[m] - 3 * p2[m] + p3[m]) * t3))); } }
  const plantaSd = (x, y) => { let m = 9, dentro = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [ax, ay] = pts[j], [bx, by] = pts[i]; const ex = bx - ax, ey = by - ay, wx = x - ax, wy = y - ay; const t = Math.max(0, Math.min(1, (wx * ex + wy * ey) / (ex * ex + ey * ey))); m = Math.min(m, Math.hypot(wx - ex * t, wy - ey * t)); if ((ay > y) !== (by > y) && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) dentro = !dentro; } return dentro ? -m : m; };
  const sd = (x, y, e) => { const c = Math.cos(e[4]), s = Math.sin(e[4]), dx = x - e[0], dy = y - e[1]; const a = (c * dx + s * dy) / e[2], b = (-s * dx + c * dy) / e[3]; const k = Math.hypot(a, b); return (k - 1) * Math.min(e[2], e[3]); };
  const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  for (let j = 0; j < Hh; j++) for (let i = 0; i < W; i++) {
    const y = ((i + 0.5) / W - 0.5) * 0.8, x = ((j + 0.5) / Hh - 0.5) * 1.5;
    const d1 = plantaSd(x, y); let sp = 0, sw = 0; for (const [ax, ay, r, p] of A) { const w = Math.exp(-((x - ax) ** 2 + (y - ay) ** 2) / (r * r * 0.7)); sp += w * p; sw += w; }
    const p1 = sp / (sw + 1e-9);
    let d2 = 9, p2 = 0; for (const e of D) { const q = sd(x, y, e); if (q < d2) { d2 = q; p2 = e[5]; } }
    const d = Math.min(d1, d2);
    // la pared es más tendida en el arco, donde el pie apenas llega
    const arco = ss(0.0, -0.09, y) * ss(-0.32, -0.14, x) * ss(0.16, 0.02, x);
    const planta = ss(0.012, -0.034 - 0.05 * arco, d1) * p1, dedos = ss(0.01, -0.026, d2) * p2;
    const puente = d > 0 ? 0.3 * Math.exp(-Math.max(0, d1) / 0.028) * Math.exp(-Math.max(0, d2) / 0.028) * ss(0.24, 0.32, x) : 0;
    const fuera = Math.max(0, d), empuje = 1 + 0.5 * ss(-0.1, -0.5, x) - 0.2 * ss(0.1, 0.45, x), o = (j * W + i) * 4;
    g[o] = Math.max(planta, dedos, puente); g[o + 1] = ss(-0.004, 0.024, d) * Math.exp(-((fuera / 0.055) ** 2)) * empuje; g[o + 2] = ss(0.09, 0.02, d);
    g[o + 3] = Math.max(ss(0, -0.075, d1) * p1 * (0.55 + 0.45 * Math.min(1, sw)), ss(0, -0.05, d2) * p2);
  }
  // se suaviza el mapa de apoyo para que las curvas salgan redondas
  const paso = (dx, dy) => { const c = new Float32Array(W * Hh); for (let j = 0; j < Hh; j++) for (let i = 0; i < W; i++) { let v = 0, q = 0; for (let k = -7; k <= 7; k++) { const a = i + k * dx, b = j + k * dy; if (a < 0 || b < 0 || a >= W || b >= Hh) continue; const w = Math.exp(-k * k / 22); v += w * g[(b * W + a) * 4 + 3]; q += w; } c[j * W + i] = v / q; } for (let i = 0; i < c.length; i++) g[i * 4 + 3] = c[i]; };
  paso(1, 0); paso(0, 1); paso(1, 0); paso(0, 1);
  return { W, H: Hh, g };
}

export function crearArena(lienzo, { dpr = 1, conservar = false } = {}) {
  const gl = lienzo.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: conservar, powerPreference: 'high-performance' });
  if (!gl) return null;
  const f32 = gl.getExtension('EXT_color_buffer_float'); gl.getExtension('OES_texture_float_linear');
  if (!f32 && !gl.getExtension('EXT_color_buffer_half_float')) return null;
  const comp = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const prog = (f) => { const p = gl.createProgram(); gl.attachShader(p, comp(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, comp(gl.FRAGMENT_SHADER, f)); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const k = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[k] = gl.getUniformLocation(p, k); } return { p, u }; };
  const P1 = prog(ALTURA), P2 = prog(LUZ);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const par = (fil) => { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, fil); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, fil); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); };
  const H = hornearHuella(); const tH = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tH);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, H.W, H.H, 0, gl.RGBA, gl.FLOAT, H.g); par(gl.LINEAR);
  const tA = gl.createTexture(), fb = gl.createFramebuffer(); let w = 0, h = 0;
  const e = { cam: [0, 0], alto: 2, giro: 0, pisadas: [], cajas: [], radio: 0.16, anillos: 5, rastrillo: -99, mangoV: 0, iso: 0, isoI: 0, claro: 0 };
  const medir = () => {
    const W = Math.round(lienzo.clientWidth * dpr), Hh = Math.round(lienzo.clientHeight * dpr); if (!W || (W === w && Hh === h)) return; w = lienzo.width = W; h = lienzo.height = Hh;
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tA); gl.texImage2D(gl.TEXTURE_2D, 0, f32 ? gl.RGBA32F : gl.RGBA16F, w, h, 0, gl.RGBA, f32 ? gl.FLOAT : gl.HALF_FLOAT, null); par(gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tA, 0);
  };
  const pasar = ({ p, u }) => {
    gl.useProgram(p); gl.uniform2f(u.res, w, h); gl.uniform2f(u.cam, ...e.cam); gl.uniform1f(u.alto, e.alto); gl.uniform1f(u.giro, e.giro); gl.uniform1f(u.rastrillo, e.rastrillo); gl.uniform1i(u.huella, 0);
    const a = new Float32Array(MAXP * 4), k = new Float32Array(MAXP); e.pisadas.forEach((s, i) => { a.set([s.u, s.v, s.a ?? 0, s.lado], i * 4); k[i] = s.k; });
    gl.uniform4fv(u.pis, a); if (u.pres) gl.uniform1fv(u.pres, k); if (u.nPis) gl.uniform1i(u.nPis, e.pisadas.length);
    if (u.cajas) { const c = new Float32Array(MAXC * 4); e.cajas.forEach((x, i) => c.set(x, i * 4)); gl.uniform4fv(u.cajas, c); gl.uniform1i(u.nCajas, e.cajas.length); gl.uniform1f(u.radio, e.radio); gl.uniform1f(u.anillos, e.anillos); }
    if (u.alt) gl.uniform1i(u.alt, 1); if (u.mangoV) gl.uniform1f(u.mangoV, e.mangoV); if (u.iso) gl.uniform1f(u.iso, e.iso); if (u.isoI) gl.uniform1f(u.isoI, e.isoI); if (u.claro) gl.uniform1f(u.claro, e.claro);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const dibujar = () => { medir(); if (!w) return; gl.viewport(0, 0, w, h); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, null); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); pasar(P1); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, tA); pasar(P2); };
  return { e, dibujar, gl };
}
