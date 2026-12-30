// Amengua: una sola bombilla y las sombras que hace.
// Three.js con un sombreador propio: mapa de sombra desde la bombilla y penumbra
// calculada con su tamaño real (cuanto más lejos cae la sombra, más blanda).
import * as THREE from "/node_modules/three/build/three.module.js";

const VERT = /* glsl */`
in vec4 tinte; in float tejido;
out vec3 vP; out vec3 vN; out vec4 vC; out vec2 vU; flat out int vT;
void main(){ vec4 w = modelMatrix*vec4(position,1.); vP=w.xyz; vN=mat3(modelMatrix)*normal; vC=tinte; vU=uv; vT=int(tejido+.5); gl_Position=projectionMatrix*viewMatrix*w; }`;

const FRAG = /* glsl */`
precision highp float; precision highp int;
in vec3 vP; in vec3 vN; in vec4 vC; in vec2 vU; flat in int vT; out vec4 sal;
uniform vec3 uL; uniform float uFza, uR, uNoche, uAlba, uRelleno, uEsc, uTan, uPared;
uniform mat4 uVPs; uniform sampler2D uMapa; uniform int uTipo; uniform vec3 uFondo, uCam; uniform vec3 uSol; uniform vec2 uTinte;
float h2(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*ns(p); p=p*2.03+7.1; a*=.5; } return s; }
float yeso(vec2 p){ return fbm(p*3.)*.5+fbm(p*17.)*.16+ns(p*90.)*.035; }

float sombra(vec3 P, vec3 N){
  vec3 Q = P + N*.004*uEsc;
  vec4 c = uVPs*vec4(Q,1.); if(c.w<=0.) return 1.;
  vec2 u = c.xy/c.w*.5+.5; if(u.x<.004||u.y<.004||u.x>.996||u.y>.996) return 1.;
  float dr=c.w, sesgo=.006*uEsc+.002*dr;
  float g = 6.2831*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  float rb = min(uR*(dr-.1*uEsc)/(dr*.32*uEsc)/(2.*uTan), .07); float sb=0.,nb=0.;
  for(int i=0;i<18;i++){ float r=sqrt((float(i)+.5)/18.)*rb,a=float(i)*2.399963+g; float d=texture(uMapa,u+r*vec2(cos(a),sin(a))).r; if(d<dr-sesgo){ sb+=d; nb+=1.; } }
  if(nb<.5) return 1.;
  float db=sb/nb; float rf=clamp(uR*(dr-db)/(dr*db)/(2.*uTan), .0006, .08); float s=0.;
  for(int i=0;i<40;i++){ float r=sqrt((float(i)+.5)/40.)*rf,a=float(i)*2.399963+g; s+=step(dr-sesgo,texture(uMapa,u+r*vec2(cos(a),sin(a))).r); }
  return s/40.;
}
void main(){
  vec3 N=normalize(vN), P=vP, V=normalize(uCam-P); vec3 alb=vC.rgb; float ao=vC.a, bri=.12, rug=.6;
  if(uTipo==1){ // pared de yeso pintada
    vec2 q=P.xy/uEsc; float e=.004; float a=yeso(q); vec2 g=vec2(yeso(q+vec2(e,0.))-a,yeso(q+vec2(0.,e))-a)/e; N=normalize(vec3(-g*.035,1.)); alb=vec3(.80,.73,.60)*(.93+.14*fbm(q*2.3)); bri=.0;
    ao=mix(.5,1.,smoothstep(0.,.35*uEsc,P.y));
  } else if(uTipo==2){ // tarima
    vec2 q=P.zx/uEsc; float an=.145; float fi=floor(q.y/an); float off=h2(vec2(fi,3.))*1.7; float ta=floor((q.x+off)/1.7);
    float id=h2(vec2(fi,ta)); vec2 b=vec2(q.x*1.6+id*30.,q.y*26.+id*9.); float v=fbm(b+vec2(0.,fbm(b*.5)*2.6)); float w=fbm(vec2(q.x*7.,q.y*210.));
    alb=mix(vec3(.30,.155,.075),vec3(.46,.27,.14),v)*(.72+.42*id)*(.86+.28*w);
    float j=min(fract(q.y/an),1.-fract(q.y/an))*an; float j2=min(fract((q.x+off)/1.7),1.-fract((q.x+off)/1.7))*1.7; float ju=smoothstep(.0006,.0028,min(j,j2)); alb*=mix(.22,1.,ju);
    N=normalize(vec3((v-.5)*.05,1.,(w-.5)*.05)); bri=.55; rug=.36;
    ao=mix(.45,1.,smoothstep(0.,.5*uEsc,P.z-uPared));
  } else if(uTipo==3){ // madera de la cómoda
    vec2 q=vec2(P.x*1.4,(P.z+P.y*1.3)*11.); float v=fbm(q+vec2(0.,fbm(q*.6)*2.2)); float w=fbm(vec2(P.x*9.,(P.z+P.y)*240.)); alb=mix(vec3(.23,.10,.045),vec3(.40,.20,.095),v)*(.85+.3*w); bri=.5; rug=.32; N=normalize(N+vec3(0.,0.,(w-.5)*.05));
    ao=mix(.4,1.,smoothstep(0.,.1,P.z-uPared));
  } else {
    float t=0.; vec2 u=vU;
    if(vT==1){ float k=sin(u.x*1400.)*.5+.5; float f=sin(u.y*1100.+abs(sin(u.x*700.))*2.4)*.5+.5; t=k*.6+f*.4; alb*=.72+.36*t; bri=.03; rug=.9; }
    if(vT==2){ float k=sin((u.x+u.y)*2600.)*.5+.5; alb*=.82+.3*k; alb*=.85+.3*fbm(u*60.); bri=.04; rug=.8; }
    if(vT==3){ float f=sin(u.y*210.+abs(sin(u.x*201.06))*3.)*.5+.5; alb*=.62+.5*f; bri=.02; rug=.9; }
    if(vT==4){ alb*=.7+.5*ns(P.xy*420.+P.z*300.); bri=.02; rug=.95; }
    if(vT==0){ alb*=.88+.24*fbm(vec2(P.x*60.+P.z*60.,P.y*9.)); bri=.35; rug=.4; }
    if(vT==5){ alb*=.95+.07*fbm(P.xy*300.); bri=.05; }
    if(vT==6){ bri=.8; rug=.22; }
    if(vT==7){ bri=1.6; rug=.12; }
    if(!gl_FrontFacing) N=-N;
  }
  vec3 L=uL-P; float d=length(L); L/=d; float dn=d/uEsc;
  float nl=max(dot(N,L),0.); if(uTipo==0&&(vT==1||vT==2||vT==3||vT==4)) nl=max((dot(N,L)+.18)/1.18,0.);
  float at=uFza/(dn*dn+uTinte.x);
  float so=nl>0.&&uFza>.001?sombra(P,normalize(vN)):0.;
  vec3 H=normalize(L+V); float a2=rug*rug*rug*rug; float nh=max(dot(N,H),0.); float dd=nh*nh*(a2-1.)+1.; float sp=bri*a2/(dd*dd*3.14)*.08*(1.+4.*pow(1.-max(dot(V,H),0.),5.));
  vec3 calida=vec3(1.,.63,.20);
  vec3 c=calida*at*so*(alb*nl+sp*nl);
  // rebote de la pared y luz fría que entra de la calle
  c+=calida*alb*ao*uFza*.009*vec3(1.,.72,.6)*uTinte.y;
  c+=vec3(.42,.56,.80)*alb*ao*uNoche*(.55+.45*N.y);
  if(uAlba>.001){ // amanece: el sol entra por las rendijas de la persiana
    vec3 S=normalize(uSol); vec2 v=P.xy-S.xy/S.z*(P.z-3.2); float l=fract(v.y*8.5); float re=smoothstep(.0,.16,l)*smoothstep(.62,.46,l)*smoothstep(-1.15,-1.1,v.x+1.0)*smoothstep(1.15,1.1,v.x+1.0)*smoothstep(1.02,1.06,v.y)*smoothstep(3.0,2.96,v.y);
    re*=smoothstep(.03,.045,abs(v.x+1.));
    float ns_=max(dot(N,S),0.); float ss=ns_>0.?sombra(P,normalize(vN)):0.;
    c+=uAlba*alb*(vec3(1.,.70,.42)*1.9*re*ns_*ss+vec3(.40,.55,.78)*.17*ao*(.6+.4*N.z));
  }
  c*=1.05; c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14); c=pow(clamp(c,0.,1.),vec3(1./2.2));
  float lu=dot(c,vec3(.3,.59,.11)); c=clamp(mix(vec3(lu),c,1.18),0.,1.); c=mix(c,uFondo,uRelleno);
  c+=(h2(gl_FragCoord.xy+.5)-.5)*(.022*(1.-uRelleno)+.0);
  sal=vec4(c,1.);
}`;
const VS = `out float vW; void main(){ gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.); vW=gl_Position.w; }`;
const FS = `precision highp float; in float vW; out vec4 s; void main(){ s=vec4(vW,0.,0.,1.); }`;

async function malla(url, mat) {
  const b = await (await fetch(url)).arrayBuffer(); const [nv, ni] = new Uint32Array(b, 0, 2);
  const ib = new THREE.InterleavedBuffer(new Float32Array(b, 8, nv * 8), 8);
  const n8 = new THREE.InterleavedBuffer(new Int8Array(b, 8, nv * 32), 32), u8 = new THREE.InterleavedBuffer(new Uint8Array(b, 8, nv * 32), 32);
  const g = new THREE.BufferGeometry(); const A = THREE.InterleavedBufferAttribute;
  g.setAttribute("position", new A(ib, 3, 0)); g.setAttribute("uv", new A(ib, 2, 3)); g.setAttribute("normal", new A(n8, 3, 20, true)); g.setAttribute("tinte", new A(u8, 4, 24, true)); g.setAttribute("tejido", new A(ib, 1, 7));
  g.setIndex(new THREE.BufferAttribute(new Uint32Array(b, 8 + nv * 32, ni), 1));
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; return m;
}

export async function crear(lienzo, { base = "modelos/", dpr = 1.5, mapa = 2048 } = {}) {
  const r = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: "high-performance" });
  r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = false;
  const uni = { uL: { value: new THREE.Vector3() }, uFza: { value: 1 }, uR: { value: .03 }, uNoche: { value: 0 }, uAlba: { value: 0 }, uRelleno: { value: 0 }, uEsc: { value: 1 }, uTan: { value: 1 }, uPared: { value: -2 }, uVPs: { value: new THREE.Matrix4() }, uMapa: { value: null }, uFondo: { value: new THREE.Color().setRGB(243 / 255, 195 / 255, 78 / 255, THREE.LinearSRGBColorSpace) }, uCam: { value: new THREE.Vector3() }, uSol: { value: new THREE.Vector3(-.30, .28, 1) }, uTinte: { value: new THREE.Vector2(.5, 1) } };
  const mat = (tipo) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...uni, uTipo: { value: tipo } }, side: THREE.DoubleSide });
  const M = mat(0), pared = mat(1), suelo = mat(2), comoda = mat(3);
  const mSombra = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VS, fragmentShader: FS, side: THREE.DoubleSide });
  const rt = new THREE.WebGLRenderTarget(mapa, mapa, { type: THREE.FloatType, format: THREE.RedFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  uni.uMapa.value = rt.texture;
  const plano = (w, h, m) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
  // bombilla con casquillo y cable
  const emi = (c) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { c: { value: new THREE.Color(...c) }, k: { value: 1 }, f: uni.uRelleno, fo: uni.uFondo }, vertexShader: "out vec3 n; void main(){ n=normalize(normalMatrix*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: "precision highp float; in vec3 n; out vec4 s; uniform vec3 c,fo; uniform float k,f; void main(){ s=vec4(mix(c*(.62+.38*max(n.z,0.))*k,fo,f),1.); }" });
  const lampara = new THREE.Group(); const vidrio = emi([1, .97, .84]); const latin = emi([.16, .12, .07]); const cable = emi([.10, .085, .065]);
  const bul = new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve([[.0001, -.045], [.016, -.042], [.031, -.031], [.041, -.013], [.043, .003], [.038, .022], [.027, .041], [.019, .054], [.017, .064]].map((p) => new THREE.Vector2(...p))).getPoints(48), 64), vidrio); bul.geometry.computeVertexNormals();
  const cas = new THREE.Mesh(new THREE.LatheGeometry([[.0, .058], [.021, .058], [.0225, .064], [.0225, .098], [.017, .112], [.006, .118], [0, .118]].map((p) => new THREE.Vector2(...p)), 40), latin); const ca = new THREE.Mesh(new THREE.CylinderGeometry(.0032, .0032, 9, 10), cable); ca.position.y = 4.6; lampara.add(bul, cas, ca);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 1 } }, vertexShader: "varying vec2 u; void main(){ u=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: "varying vec2 u; uniform float k; void main(){ float d=length(u); float a=pow(max(0.,1.-d),3.)*.5*k; gl_FragColor=vec4(vec3(1.,.74,.34)*a,1.); }" })); halo.scale.setScalar(.62); lampara.add(halo);

  // escena 1: el dormitorio
  const E1 = new THREE.Scene(), solo1 = new THREE.Scene();
  const silla = await malla(base + "silla.bin", M); silla.rotation.y = -.16; E1.add(silla);
  const p1 = plano(24, 12, pared); p1.position.set(0, 6, -1.9); E1.add(p1);
  const s1 = plano(24, 16, suelo); s1.rotation.x = -Math.PI / 2; s1.position.set(0, 0, 6.1); E1.add(s1);
  const zo = new THREE.Mesh(new THREE.BoxGeometry(24, .09, .016), mat(0)); zo.position.set(0, .045, -1.892);
  { const n = zo.geometry.attributes.position.count; zo.geometry.setAttribute("tinte", new THREE.BufferAttribute(new Float32Array(n * 4).map((_, i) => [.74, .68, .56, .8][i % 4]), 4)); zo.geometry.setAttribute("tejido", new THREE.BufferAttribute(new Float32Array(n).fill(9), 1)); } E1.add(zo);
  // escena 2: la cómoda con los cuatro objetos
  const E2 = new THREE.Scene(); const objs = {};
  const X = [0, 1.05, 2.1, 3.15];
  for (const [i, n] of ["sobre", "movil", "vaso", "chupete"].entries()) { const m = await malla(base + n + ".bin", M); m.position.x = X[i]; m.rotation.y = [.22, -.28, -.35, .55][i]; if (n === "chupete") m.scale.setScalar(1.45); objs[n] = m; E2.add(m); }
  const p2 = plano(12, 4, pared); p2.position.set(1.6, 1.5, -.4); E2.add(p2);
  const co = new THREE.Mesh(new THREE.BoxGeometry(12, .03, .58), comoda); co.position.set(1.6, -.015, -.11);
  const fr = new THREE.Mesh(new THREE.BoxGeometry(12, .6, .54), comoda); fr.position.set(1.6, -.337, -.13);
  for (const b of [co, fr]) { const n = b.geometry.attributes.position.count; b.geometry.setAttribute("tinte", new THREE.BufferAttribute(new Float32Array(n * 4).fill(1), 4)); b.geometry.setAttribute("tejido", new THREE.BufferAttribute(new Float32Array(n).fill(9), 1)); E2.add(b); }

  const cam = new THREE.PerspectiveCamera(30, 1, .02, 40), cs = new THREE.PerspectiveCamera(125, 1, .03, 14);
  const lejos = new THREE.Color(60, 60, 60);
  let an = 0, al = 0;
  const tam = () => { const w = lienzo.clientWidth, h = lienzo.clientHeight, d = Math.min(devicePixelRatio, dpr); if (w !== an || h !== al) { an = w; al = h; r.setPixelRatio(d); r.setSize(w, h, false); cam.aspect = w / h; } };
  const v = new THREE.Vector3();
  function pinta(e) {
    tam(); const E = e.repisa ? E2 : E1, esc = e.repisa ? .3 : 1;
    E.add(lampara); lampara.position.set(...e.luz); lampara.scale.setScalar(e.repisa ? .5 : 1); lampara.visible = !e.alba && e.fuerza > .001;
    uni.uL.value.set(...e.luz); uni.uFza.value = e.fuerza ?? 1; uni.uR.value = e.radio ?? (e.repisa ? .009 : .03); uni.uNoche.value = e.noche ?? .012; uni.uAlba.value = e.alba ?? 0; uni.uRelleno.value = e.relleno ?? 0; uni.uFondo.value.setRGB(...(e.fondo ?? [243 / 255, 195 / 255, 78 / 255]), THREE.LinearSRGBColorSpace); uni.uEsc.value = esc; uni.uPared.value = e.repisa ? -.4 : -1.9; uni.uTinte.value.set(e.suav ?? .5, e.rebote ?? 1);
    vidrio.uniforms.k.value = 1; halo.material.uniforms.k.value = Math.min(1, e.fuerza ?? 1) * (1 - (e.relleno ?? 0));
    cam.fov = e.fov ?? 34; cam.position.set(...e.cam); cam.lookAt(v.set(...e.mira)); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); uni.uCam.value.copy(cam.position); halo.quaternion.copy(cam.quaternion);
    // mapa de sombra: solo los objetos
    if (e.sol) uni.uSol.value.set(...e.sol);
    if (e.alba) { const s = uni.uSol.value.clone().normalize(); cs.position.copy(s.multiplyScalar(9)).add(v.set(0, .5, -.2)); cs.fov = 16; cs.lookAt(0, .5, -.2); uni.uR.value = .06; }
    else { cs.position.set(...e.luz); cs.fov = e.fovS ?? 128; cs.lookAt(v.set(...(e.miraS ?? (e.repisa ? [e.luz[0], .05, -.4] : [0, .55, -.2])))); }
    cs.updateProjectionMatrix(); cs.updateMatrixWorld(); uni.uTan.value = Math.tan(cs.fov * Math.PI / 360); uni.uVPs.value.multiplyMatrices(cs.projectionMatrix, cs.matrixWorldInverse);
    const oc = E.children.filter((o) => (o === silla || Object.values(objs).includes(o)) === false && o.visible); oc.forEach((o) => (o.visible = false));
    E.overrideMaterial = mSombra; r.setRenderTarget(rt); r.setClearColor(lejos, 1); r.clear(); r.render(E, cs); E.overrideMaterial = null; oc.forEach((o) => (o.visible = true)); r.setRenderTarget(null);
    r.setClearColor(0x13110d, 1); r.clear(); r.render(E, cam);
  }
  // posición de un punto 3D en la pantalla, para colgar textos
  const donde = (p) => { v.set(...p).project(cam); return [(v.x * .5 + .5) * an, (-v.y * .5 + .5) * al]; };
  return { pinta, donde, X, medida: () => (an = 0), calidad: (d) => { dpr = d; an = 0; } };
}
