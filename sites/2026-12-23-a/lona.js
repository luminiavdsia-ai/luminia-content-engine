// La lona de Aterune: tela encerada con gotas, estampada con el lema.
// Todo se calcula en función de «subida» (0 extendida, 1 recogida) y del reloj, así se puede grabar fotograma a fotograma.
import * as THREE from '/node_modules/three/build/three.module.js';

const VERT = `
uniform float uSubida, uT, uCuerdas, uPresion;
uniform vec2 uTela, uMano;
uniform vec4 uGolpes[5];
varying vec2 vUv; varying vec3 vN, vP; varying float vHueco;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
float sp(float x, float w){ return w*log(1.+exp(clamp(x/w,-40.,40.))); }
vec3 tela(vec2 q, out float hueco){
  float u=q.x, v=q.y, H=uTela.y;
  float f=fract(u*uCuerdas), cat=1.-pow(2.*f-1.,2.);
  float celda=floor(u*uCuerdas);
  float s=clamp(uSubida*1.16-.16*h(vec2(celda,3.)),0.,1.); s=s*s*(3.-2.*s);
  s=mix(clamp(uSubida*1.08-.04,0.,1.), s, .35);
  float c=mix(1., mix(.10,.27,cat), s);
  float r=.07, w=.035, v0=(c-r)/(1.-r);
  float g=v-(1.-r)*(sp(v-v0,w)-sp(-v0,w));
  float rec=smoothstep(v0-.05,v0+.12,v)*smoothstep(0.,.12,s);
  float ond=v*56.+n(vec2(u*7.,v*3.))*2.6+cat*1.2;
  float pl=sin(ond);
  float x=(u-.5)*uTela.x, y=uTela.y*.5-g*H;
  float z=rec*pl*H*.036*(.45+.55*cat);
  y+=rec*cos(ond)*H*.012*cat;
  // arrugas anchas y aire
  float b1=n(vec2(u*2.6+v*1.4,v*2.2-u*.8)+4.), b2=n(vec2(u*6.+v*5.,v*3.-u*4.)+9.);
  float A=min(H,uTela.x*1.15); z+=(b1-.5)*A*.15*(1.-rec*.6)+(b2-.5)*A*.035;
  z+=sin(v*4.2-uT*.55+u*2.4)*H*.016*(.3+v);
  z+=sin(3.14159*clamp(uSubida*1.3,0.,1.))*v*v*H*.12;
  // pliegues que salen de cada cuerda
  float dc=min(f,1.-f);
  z+=exp(-dc*9.)*sin(dc*60.)*H*.010*s*(1.-rec*.5);
  hueco=rec*(.5-.5*pl);
  // la mano
  vec2 d=vec2(x,y)-uMano; float D=length(d)/H;
  z-=uPresion*H*.13*exp(-D*D*22.);
  z+=uPresion*H*.010*sin(atan(d.y,d.x)*7.+b1*5.)*smoothstep(.05,.2,D)*exp(-D*5.);
  hueco+=uPresion*.35*exp(-D*D*40.);
  for(int i=0;i<5;i++){ vec4 k=uGolpes[i]; float a=k.z; float e=length(vec2(x,y)-k.xy)/H; if(abs(e-a*.55)>.16) continue;
    z+=H*.003*sin((e-a*.55)*70.)*exp(-pow((e-a*.55)*16.,2.))*exp(-a*3.)*k.w; }
  return vec3(x,y,z);
}
void main(){
  vec2 q=vec2(uv.x,1.-uv.y); float a,b,c2; float e=.0035;
  vec3 p=tela(q,a), px=tela(q+vec2(e,0.),b), py=tela(q+vec2(0.,e),c2);
  vN=normalize(cross(py-p,px-p)); vP=p; vUv=q; vHueco=a;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;

const FRAG = `
precision highp float;
uniform sampler2D uTinta, uGotas; uniform vec2 uTela; uniform vec4 uCalma; uniform float uEsc, uSubida;
varying vec2 vUv; varying vec3 vN, vP; varying float vHueco;
void main(){
  vec3 N=normalize(vN); bool rev=!gl_FrontFacing; if(rev) N=-N;
  vec2 px=vUv*uTela/uEsc; // píxeles de pantalla
  vec4 gt=texture2D(uGotas,vec2(vUv.x,1.-vUv.y)); float hay=rev?0.:step(.5,gt.b), som=gt.a;
  vec3 g=vec3((gt.rg*2.-1.)*hay,hay);
  float cup=sqrt(max(0.,1.-dot(g.xy,g.xy)));
  vec2 uvT=vUv-(hay>.5? g.xy*(1.-cup)*10./(uTela/uEsc):vec2(0.));
  float tinta=texture2D(uTinta,uvT).a*(rev?.0:1.);
  vec3 lona=rev?vec3(.80,.52,.10):vec3(.905,.475,.017);
  vec3 col=mix(lona,vec3(.070,.0055,.018),tinta*.97);
  col*=1.+.022*sin(px.x*2.1)*sin(px.y*2.1);
  vec3 L=normalize(vec3(-.5,.62,.62)), V=normalize(vec3(0.,0.,uTela.y*1.6)-vP), Hh=normalize(L+V);
  float dif=clamp(dot(N,L)*.62+.42,0.,1.3); float cielo=.5+.5*N.y;
  float luz=dif*dif*1.05+.14+cielo*.14;
  luz*=mix(1.,.34,smoothstep(.25,1.,vHueco));
  // detrás del texto (uCalma) los pliegues se aclaran: contraste AA con el burdeos
  vec2 dc=abs((vUv-uCalma.xy)/uCalma.zw); float calma=1.-smoothstep(1.,1.5,max(dc.x,dc.y));
  luz=mix(luz,.66+.5*max(luz-.5,0.),calma*(1.-smoothstep(.75,1.1,luz)));
  vec3 calido=mix(vec3(1.10,.74,.50),vec3(1.),smoothstep(.15,.95,luz));
  col*=luz*calido;
  float esp=pow(max(dot(N,Hh),0.),26.); col+=vec3(1.,.93,.78)*esp*.13*(1.-.8*tinta);
  // costura del bajo
  float bajo=(1.-vUv.y)*uTela.y/uEsc; float cos1=smoothstep(1.4,.6,abs(bajo-15.))*step(.35,fract(px.x/11.));
  col=mix(col,col*.55,smoothstep(21.,19.,bajo)*.25); col=mix(col,vec3(.98,.80,.42)*luz,cos1*.8);
  // agua
  col*=1.-som*.40*(1.-hay);
  if(hay>.5){
    vec3 G=normalize(vec3(g.x,-g.y,cup*1.1+.12));
    float borde=smoothstep(.62,1.,length(g.xy));
    float abaj=clamp(dot(normalize(g.xy+1e-4),vec2(.62,.78)),0.,1.);
    float arr=clamp(-dot(normalize(g.xy+1e-4),vec2(.62,.78)),0.,1.);
    col*=1.-borde*(.18+.50*arr); col+=lona*luz*abaj*smoothstep(.25,.9,length(g.xy))*.55*(1.-.55*tinta);
    float br=pow(max(dot(G,normalize(vec3(-.42,.52,.74))),0.),120.); col+=vec3(1.)*br*1.15;
  }
  col=pow(clamp(col,0.,1.),vec3(1./2.2));
  float al=smoothstep(0.,1.6,(1.-vUv.y)/max(fwidth(vUv.y),1e-6)); gl_FragColor=vec4(col*al,al);
}`;

// Las gotas no cambian: se pintan una vez en una textura (rg = curvatura, b = agua, a = sombra)
const GOTAS = `
precision highp float;
uniform vec2 uTela; uniform vec4 uCalma; uniform float uEsc; varying vec2 vUv;
float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
float enCalma(vec2 p){ vec2 c=(p*uEsc/uTela-uCalma.xy)/uCalma.zw; return max(abs(c.x),abs(c.y)); }
vec3 gotas(vec2 p, float cel, float dens, float sem, out float som){
  vec2 g=p/cel, i0=floor(g-.5); vec3 o=vec3(0.); som=0.;
  for(int y=0;y<2;y++)for(int x=0;x<2;x++){
    vec2 i=i0+vec2(x,y); float a=h(i+sem); if(a>dens) continue;
    vec2 c=i+.5+(vec2(h(i+sem+3.1),h(i+sem+7.7))-.5)*.62;
    if(enCalma(c*cel)<1.) continue;
    float r=mix(.10,.36,pow(h(i+sem+5.3),2.2));
    vec2 d=g-c; if(dot(d,d)>r*r*2.2) continue; // lejos de la gota: nada que calcular
    float an=atan(d.y,d.x);
    float rr=r*(1.+.09*sin(an*2.+a*40.)+.05*sin(an*3.+a*90.));
    float k=length(d)/rr;
    if(k<1.) o=vec3(d/rr, 1.);
    float ks=length(d-vec2(.16,.24)*r)/rr; som=max(som,1.-smoothstep(.72,1.12,ks));
  } return o; }
void main(){
  vec2 px=vec2(vUv.x,1.-vUv.y)*uTela/uEsc; float s1,s2;
  vec3 a=gotas(px,74.,.50,1.,s1), b=gotas(px,25.,.36,20.,s2); vec3 g=a.z>0.?a:b;
  gl_FragColor=vec4(g.xy*.5+.5,g.z,max(s1,s2*.8));
}`;

export function crearLona({ quieta = false, ligera = false } = {}) {
  const lienzo = document.createElement('canvas');
  lienzo.className = 'lienzo-lona'; lienzo.setAttribute('aria-hidden', 'true');
  let gl;
  try { gl = new THREE.WebGLRenderer({ canvas: lienzo, antialias: !ligera, alpha: true }); } catch { return null; }
  gl.outputColorSpace = THREE.LinearSRGBColorSpace;
  const escena = new THREE.Scene(), camara = new THREE.PerspectiveCamera(34, 1, 10, 9000);
  const u = {
    uSubida: { value: 0 }, uT: { value: 0 }, uCuerdas: { value: 4 }, uPresion: { value: 0 },
    uTela: { value: new THREE.Vector2(1, 1) }, uMano: { value: new THREE.Vector2(0, 0) },
    uGolpes: { value: Array.from({ length: 5 }, () => new THREE.Vector4(0, 0, 9, 0)) },
    uTinta: { value: null }, uGotas: { value: null }, uCalma: { value: new THREE.Vector4(-9, -9, 1, 1) }, uEsc: { value: 1 },
  };
  const material = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: u, side: THREE.DoubleSide, transparent: true, premultipliedAlpha: true });
  const malla = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 200, 170), material); malla.frustumCulled = false; escena.add(malla);
  const capa = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false });
  const escenaG = new THREE.Scene(), camaraG = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: GOTAS, uniforms: u, blending: THREE.NoBlending }));
  quad.frustumCulled = false; escenaG.add(quad);
  const pintarGotas = () => {
    const e = Math.min(ligera ? 1.5 : 2, 4096 / Math.max(u.uTela.value.x, u.uTela.value.y));
    u.uGotas.value = null; capa.setSize(Math.round(u.uTela.value.x * e), Math.round(u.uTela.value.y * e));
    gl.setRenderTarget(capa); gl.render(escenaG, camaraG); gl.setRenderTarget(null); u.uGotas.value = capa.texture;
  };
  const texturas = new Map();
  let W = 0, H = 0, MX = 0, MY = 0;
  const api = {
    lienzo, u,
    medir(w, h) {
      if (w === W && h === H) return; W = w; H = h;
      gl.setPixelRatio(Math.min(devicePixelRatio || 1, w < 700 ? 2 : 1.5)); gl.setSize(w, h, false);
      camara.aspect = w / h; camara.position.z = h / 2 / Math.tan((17 * Math.PI) / 180); camara.updateProjectionMatrix();
      MX = w * 0.09; MY = h * 0.11;
      u.uTela.value.set(w + MX * 2, h + MY * 2); u.uCuerdas.value = w < 700 ? 2 : 4;
      texturas.forEach((t) => t.dispose()); texturas.clear();
    },
    // dibuja(ctx, w, h) pinta en píxeles de pantalla; calma = {x,y,w,h} zona sin gotas para el texto
    estampar(nombre, dibuja, calma) {
      if (!texturas.has(nombre)) {
        const e = W < 700 ? 3 : Math.min(2, 4096 / (W + MX * 2)); const c = document.createElement('canvas');
        c.width = Math.round((W + MX * 2) * e); c.height = Math.round((H + MY * 2) * e);
        const x = c.getContext('2d'); x.scale(e, e); x.translate(MX, MY); dibuja(x, W, H);
        const t = new THREE.CanvasTexture(c); t.flipY = false; t.anisotropy = ligera ? 1 : 8; t.premultiplyAlpha = false; texturas.set(nombre, t);
      }
      u.uTinta.value = texturas.get(nombre);
      const TW = W + MX * 2, TH = H + MY * 2;
      if (calma) u.uCalma.value.set((calma.x + calma.w / 2 + MX) / TW, (calma.y + calma.h / 2 + MY) / TH, calma.w / 2 / TW, calma.h / 2 / TH);
      else u.uCalma.value.set(-9, -9, 1, 1);
      pintarGotas();
    },
    mano(x, y, presion) { u.uMano.value.set(x - W / 2, H / 2 - y); u.uPresion.value = presion; },
    dibujar(t, subida) {
      u.uT.value = quieta ? 0 : t; u.uSubida.value = subida;
      if (!quieta) for (let i = 0; i < 5; i++) {
        const per = 2.6 + i * 0.47, k = Math.floor(t / per + i * 0.21), a = (t / per + i * 0.21 - k) * per;
        const al = (q) => { const s = Math.sin(k * 12.9 + i * 78.2 + q) * 43758.5453; return s - Math.floor(s); };
        u.uGolpes.value[i].set((al(1) - 0.5) * W, (al(2) - 0.5) * H, a, 1);
      }
      gl.render(escena, camara);
    },
  };
  return api;
}
