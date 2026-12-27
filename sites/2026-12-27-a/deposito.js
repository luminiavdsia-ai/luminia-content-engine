// Interior de un depósito de hormigón visto de frente. Todo se resuelve por píxel:
// el rayo cruza el corte frontal, atraviesa el vino o el aire y da en pared, suelo o superficie.
const VS = 'attribute vec2 a;varying vec2 p;void main(){p=a;gl_Position=vec4(a,0.,1.);}';
const FS = `precision highp float;
varying vec2 p;
uniform sampler2D uPared,uHorm;
uniform vec2 uOjo;uniform vec3 uSig,uDif,uPlano;
uniform float uA,uTex,uL,uL0,uT,uAg,uDen,uCub,uMoja,uPx;
const float C=2.5,D=.72;
vec3 pared(vec2 q){return texture2D(uPared,vec2(.5+q.x/(2.*uTex),.5+q.y*.5)).rgb;}
float onda(float x,float z){return (.006+.012*uAg)*(sin(x*2.3+uT*.9+z*3.)*.6+sin(x*5.9-uT*1.25+z*5.)*.28+sin(x*11.+uT*1.9)*.12);}
vec3 manchar(vec3 c,vec2 q){
  if(q.y<uL||uMoja<.01)return c;
  float r=texture2D(uHorm,vec2(q.x*.42,.31)).g*.6+texture2D(uHorm,vec2(q.x*2.1,.77)).g*.4;
  float borde=uL0*.79+(r-.62)*.09;
  float d=q.y-uL,m=smoothstep(borde+.012,borde-.012,q.y);
  float h=exp(-d*2.6)*smoothstep(.0,.02,d+.02);
  float chor=smoothstep(.60,.74,r)*exp(-d*1.1);
  vec3 seco=mix(vec3(1.),vec3(.90,.70,.70),.55+.25*smoothstep(borde-.05,borde,q.y));
  vec3 moj=mix(seco,vec3(.56,.20,.25),clamp(h*.92+chor*.35,0.,1.));
  return c*mix(vec3(1.),moj,m*uMoja);
}
// caja: devuelve color de la cara y la distancia recorrida
vec3 caja(vec2 o,vec2 s,out float z,out vec2 q){
  float zx=s.x>0.?(uA-o.x)/s.x:(s.x<0.?(-uA-o.x)/s.x:9.);
  float zy=s.y>0.?(1.-o.y)/s.y:(s.y<0.?(-1.-o.y)/s.y:9.);
  z=min(D,min(zx,zy));q=o+s*z;vec3 c;
  float cx=smoothstep(.0,.34,uA-abs(q.x)),cz=smoothstep(0.,.30,D-z);
  if(z>=D-1e-4){
    c=pared(q);
    float foco=exp(-pow(q.x/(uA*.8),2.)*1.1)*(.72+.28*smoothstep(-1.2,1.,q.y));
    c*=(.60+.66*foco)*(.66+.34*cx)*(.72+.28*smoothstep(0.,.24,1.+q.y));
    c=manchar(c,q);
  }else if(zx<zy){
    c=texture2D(uHorm,vec2(z*.9+.1,q.y*.5+.5)).rgb*(s.x>0.?.74:.46);
    c*=(.62+.38*cz)*(.70+.30*smoothstep(-1.,.9,q.y));c=manchar(c,q);
  }else if(s.y<0.){
    c=texture2D(uHorm,vec2(q.x*.5,z*.9)).rgb*.80*(.6+.4*cz)*(.6+.4*cx);
    vec3 r=pared(vec2(q.x,-1.+(D-z)*.5))*.5;
    c=mix(c,c*vec3(.44,.13,.17)+r*vec3(.42,.20,.22)*.55,uMoja);
  }else{
    c=texture2D(uHorm,vec2(q.x*.5,z*.9+.3)).rgb*.30;
    vec2 b=abs(vec2(q.x,z-D*.5))-vec2(min(.30,uA*.27),.15);float d=max(b.x,b.y);
    c=mix(vec3(1.,.985,.95),c+vec3(.30,.29,.27)*exp(-max(d,0.)*7.),smoothstep(-.004,.006,d));
  }
  return c;
}
void main(){
  vec2 o=vec2(p.x*uA,p.y),s=(o-uOjo)/C;float z;vec2 q;vec3 c;
  float n=uL+onda(o.x,0.);
  if(o.y<n){
    s/=1.33;float ref=1.;
    if(s.y>0.){float zs=(uL-o.y)/s.y;if(zs<D){ref=.55;s.y=-s.y;vec2 oo=vec2(o.x,2.*uL-o.y);c=caja(oo,s,z,q);z=min(z,D);}else c=caja(o,s,z,q);}
    else c=caja(o,s,z,q);
    float len=z*length(vec3(s,1.)),hondo=clamp(uL-q.y,0.,2.);
    vec3 T=exp(-uSig*len*uDen);
    vec3 luz=vec3(exp(-hondo*.55));
    c=c*T*(.45+.85*luz)*ref+uDif*(1.-exp(-len*2.2*uDen))*(.42+.72*exp(-hondo*.8));
    c=mix(c,uPlano,uCub);
    float f=(n-o.y)/uPx;
    c=mix(c,uDif*2.1+vec3(.16,.07,.07),(1.-smoothstep(1.,3.2,f))*(1.-uCub*.6)*.85);
  }else{
    float zs=s.y<0.?(uL-o.y)/s.y:9.;
    c=caja(o,s,z,q);
    if(zs<z&&uL>-.995){
      vec2 h=o+s*zs;float a=(1.6+3.*uAg);
      float nx=a*.012*(sin(h.x*9.+uT*1.1+zs*21.)+sin(h.x*17.-uT*1.5+zs*37.)*.6),ny=a*.02*(sin(zs*46.+uT*1.3+h.x*4.)+.6*sin(zs*83.-uT*1.7+h.x*7.));
      vec2 r=vec2(h.x+s.x*(D-zs)+nx,uL+(-s.y)*(D-zs)+abs(ny)*1.4+.01);
      vec3 e=manchar(pared(r),r)*.8;
      float F=.10+.62*pow(1.-clamp(-s.y*1.5+ny,0.,1.),4.);
      c=mix(uDif*.62*(.6+.6*zs/D),e,F);
      c=mix(c,uPlano,uCub);
    }else{
      float k=q.y-uL;
      if(z>=D-1e-4&&uL>-.99)c+=vec3(.10,.085,.07)*exp(-k*7.)*pow(.5+.5*sin(q.x*13.+uT*1.2+sin(q.x*5.-uT*.8+k*20.)*2.),3.);
    }
    float f=(o.y-n)/uPx;c*=1.-.35*(1.-smoothstep(0.,5.,f))*step(-1.01,uL);
  }
  c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.008;
  gl_FragColor=vec4(c,1.);
}`;

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
export const VINOS = {
  garnacha: { sig: [1.45, 6.2, 3.3], dif: [0.25, 0.022, 0.105], plano: rgb('#560A20') },
  rosado: { sig: [0.8, 3.0, 2.3], dif: [0.76, 0.28, 0.345], plano: rgb('#E4596C') },
};

export function crearDeposito(lienzo) {
  const gl = lienzo.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  if (!gl) return null;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
  const u = new Proxy({}, { get: (c, k) => (k in c ? c[k] : (c[k] = gl.getUniformLocation(pr, k))) });
  const tex = {}; let actual = '';
  const cargar = (n, src, w, h) => new Promise((ok, mal) => { const i = new Image(); i.onerror = mal; i.onload = () => {
    // WebGL1 necesita potencias de dos para repetir y tener niveles de detalle
    const max = Math.min(4096, gl.getParameter(gl.MAX_TEXTURE_SIZE)), c = document.createElement('canvas'); c.width = Math.min(w, max); c.height = h; c.getContext('2d').drawImage(i, 0, 0, c.width, h);
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, c);
    gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
    const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameteri(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    tex[n] = t; ok(); }; i.src = src; });
  const vertical = () => innerWidth / innerHeight < 1.15;
  async function preparar() {
    const v = vertical() ? 'movil' : 'escritorio';
    await Promise.all([!tex[v] && (v === 'movil' ? cargar(v, 'img/pared-movil.webp', 1024, 2048) : cargar(v, 'img/pared.webp', 4096, 2048)), !tex.horm && cargar('horm', 'img/hormigon.webp', 1024, 1024)]);
    actual = v;
  }
  function medir() { const d = Math.min(devicePixelRatio || 1, vertical() ? 2 : 1.5); lienzo.width = Math.round(lienzo.clientWidth * d); lienzo.height = Math.round(lienzo.clientHeight * d); gl.viewport(0, 0, lienzo.width, lienzo.height); }
  const mez = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
  function dibujar(e) {
    if (!actual) return;
    const A = lienzo.width / lienzo.height, v = VINOS[e.vino];
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[actual]); gl.uniform1i(u.uPared, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex.horm); gl.uniform1i(u.uHorm, 1);
    gl.uniform1f(u.uTex, actual === 'movil' ? 0.8 : 2.2); gl.uniform1f(u.uA, A); gl.uniform1f(u.uPx, 2 / lienzo.clientHeight);
    gl.uniform2f(u.uOjo, e.ox, e.oy); gl.uniform3fv(u.uSig, v.sig); gl.uniform3fv(u.uDif, v.dif); gl.uniform3fv(u.uPlano, v.plano);
    gl.uniform1f(u.uL, e.nivel); gl.uniform1f(u.uL0, e.nivel0); gl.uniform1f(u.uT, e.t); gl.uniform1f(u.uAg, e.agita); gl.uniform1f(u.uDen, e.densidad); gl.uniform1f(u.uCub, e.cubre); gl.uniform1f(u.uMoja, e.moja);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  return { preparar, medir, dibujar };
}
