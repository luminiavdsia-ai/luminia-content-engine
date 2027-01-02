// Ecosonda: dibuja agua, fondo, superficie y piezas en una rejilla de celdas.
// El lienzo mide una celda por píxel y el navegador lo amplía sin suavizar: es nítido a cualquier escala.
import * as THREE from 'three';
import { PIEZAS, RAMPAS, ponTiempo } from './mariscos.js';
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const vec = (h) => new THREE.Vector3(...hex(h));
const POST = `precision highp float; uniform sampler2D escena, tintas; uniform vec2 tam; uniform float t, grueso, haz, prof, fondo, sup, solo, corte;
uniform vec3 agua[5]; uniform vec3 aire;
float h2(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float ruido(float x){ float i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(h2(vec2(i,7.)),h2(vec2(i+1.,7.)),f); }
float b2(vec2 a){ a=floor(a); return fract(a.x/2.+a.y*a.y*.75); }
float bayer(vec2 a){ return b2(a*.25)*.0625+b2(a*.5)*.25+b2(a); }
void main(){
 vec2 c=floor(gl_FragCoord.xy); float y=tam.y-1.-c.y; vec2 p=vec2(c.x,y);
 float col=c.x+floor(t*9.);
 // superficie
 float ola=4.+floor(2.5*sin(col*.045)+1.6*sin(col*.11+1.)+2.*ruido(col*.3));
 float ds=y-(sup+ola);
 vec3 k;
 if(ds<0.){ k=aire; gl_FragColor=vec4(k,1.); if(solo>.5) gl_FragColor=vec4(0.); return; }
 // agua: cinco tintas planas con tramado solo en el cambio
 float d=prof-(y/tam.y-.5)*-.55; d=clamp(d,0.,3.999); float i0=floor(d), f=fract(d); float m=smoothstep(.62,1.,f);
 int ia=int(i0)+(m>bayer(floor(p/2.))+.01?1:0);
 k=ia<=0?agua[0]:ia==1?agua[1]:ia==2?agua[2]:ia==3?agua[3]:agua[4];
 vec3 claro=ia<=0?agua[1]:ia==1?agua[2]:ia==2?agua[3]:agua[4]; if(ia>=3) claro=mix(agua[4],vec3(1.),.35);
 // plancton y capas de eco débil
 vec2 g=vec2(floor(col/2.),floor((y+prof*tam.y*1.2)/2.));
 float capa=smoothstep(.72,.95,ruido(g.y*.055))*ruido(g.x*.05+g.y*.02);
 if(h2(g)>.9975-capa*.16) k=claro;
 // eco de la superficie
 if(ds<26.){ float r=ds+5.*ruido(col*.6); if(r<5.) k=vec3(1.,.97,.86); else if(r<9.) k=vec3(1.,.54,.16); else if(r<15.) k=vec3(.89,.15,.06); else if(r<24.&&bayer(p)>.45) k=vec3(.64,.07,.1); }
 // fondo
 float rel=9.*ruido(col*.02)+5.*ruido(col*.07)+2.*ruido(col*.4); float df=y-(fondo-rel);
 if(df>=0.){ float q=df+7.*h2(vec2(col,floor(y/3.)))+6.*ruido(col*.13);
  if(df<2.) k=vec3(1.,.94,.75); else if(q<11.) k=vec3(1.,.82,.17); else if(q<20.) k=vec3(1.,.5,.13); else if(q<38.) k=vec3(.89,.15,.06);
  else { float z=clamp((q-38.)/50.,0.,1.); k=bayer(p)>z*1.05?vec3(.6,.06,.11):vec3(.3,.03,.16); } }
 // piezas
 float G=(c.x<haz||y>corte)?1.:grueso; vec2 o=floor(c/G)*G; vec4 s=vec4(0.); float n=0.; float ra=0.;
 if(G<1.5){ s=texture2D(escena,(c+.5)/tam); n=s.a>.5?1.:0.; ra=s.g; }
 else { float L=0.,mx=-1.; for(int i=0;i<4;i++)for(int j=0;j<4;j++){ vec4 e=texture2D(escena,(o+(vec2(float(i),float(j))+.5)*G/4.)/tam); if(e.a>.5){ L+=e.r; n+=1.; if(e.r>mx){mx=e.r; ra=e.g;} } } s.r=L/max(n,1.); n=n>=5.?1.:0.; }
 if(n>.5){ float b=bayer(G<1.5?c:floor(c/G)); float q=clamp(floor(pow(s.r,.92)*7.6+b*.98-.15),0.,7.); k=texture2D(tintas,vec2((q+.5)/8.,(floor(ra*8.+.5)+.5)/8.)).rgb; }
 // línea del haz
 if(abs(c.x-haz)<.6) k=vec3(1.,.82,.17);
 if(solo>.5) { gl_FragColor=n>.5?vec4(k,1.):vec4(0.); return; }
 gl_FragColor=vec4(k,1.); }`;

export function crearSonda(lienzo, { celda = 3 } = {}) {
  const r = new THREE.WebGLRenderer({ canvas: lienzo, antialias: false, alpha: true, premultipliedAlpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  r.outputColorSpace = THREE.LinearSRGBColorSpace; r.setPixelRatio(1); r.setClearColor(0, 0);
  const escena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, 0.1, 100); cam.position.z = 16;
  const piezas = {}; for (const k of Object.keys(PIEZAS)) { const p = PIEZAS[k](); p.visible = false; escena.add(p); piezas[k] = p; }
  const datos = new Uint8Array(8 * 8 * 4); RAMPAS.forEach((f, i) => f.forEach((h, j) => { const c = hex(h); datos.set([c[0] * 255, c[1] * 255, c[2] * 255, 255], (i * 8 + j) * 4); }));
  const tintas = new THREE.DataTexture(datos, 8, 8); tintas.needsUpdate = true;
  const rt = new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const u = { escena: { value: rt.texture }, tintas: { value: tintas }, tam: { value: new THREE.Vector2() }, t: { value: 0 }, grueso: { value: 1 }, haz: { value: 9999 }, prof: { value: 0 }, fondo: { value: 9999 }, sup: { value: -999 }, solo: { value: 0 }, corte: { value: 9999 },
    agua: { value: ['#080F5C', '#0B1A8C', '#0F2CBE', '#1446DC', '#1E6BE0'].map(vec) }, aire: { value: vec('#FFD02B') } };
  const e2 = new THREE.Scene(), c2 = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  e2.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: POST, depthTest: false })));
  const s = { piezas, u, cam, celda, ancho: 0, alto: 0,
    medida(w, h) { s.w = w; s.h = h; const a = Math.ceil(w / celda), b = Math.ceil(h / celda); s.ancho = a; s.alto = b; r.setSize(a, b, false); rt.setSize(a, b); lienzo.style.width = `${a * celda}px`; lienzo.style.height = `${b * celda}px`; u.tam.value.set(a, b); cam.aspect = a / b; cam.updateProjectionMatrix(); s.unidad = h / (2 * 16 * Math.tan(12 * Math.PI / 180)); },
    // coloca una pieza en píxeles de pantalla desde el centro
    pon(k, x, y, largo, rx, ry, rz) { const p = piezas[k]; p.visible = Math.abs(y) < s.h * 1.25; if (!p.visible) return; p.position.set(x / s.unidad, -y / s.unidad, 0); p.scale.setScalar(largo / s.unidad / 4.3); p.rotation.set(rx, ry, rz); },
    pinta(t) { ponTiempo(t); u.t.value = t; r.setRenderTarget(rt); r.clear(); r.render(escena, cam); r.setRenderTarget(null); r.render(e2, c2); } };
  return s;
}
