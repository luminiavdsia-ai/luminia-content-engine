// Frutas con pelo de verdad: cada pelo es una tira de geometría instanciada.
// Un plano de corte (el aro de luz) las recorre y los pelos que le tocan se sueltan y caen.
import * as THREE from 'three';
import { RoundedBoxGeometry } from '/node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js';

const TAU = Math.PI * 2;
function azar(semilla) { let s = semilla >>> 0; return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const gauss = (x, a) => Math.exp(-(x / a) * (x / a));
const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/* ---------- forma de cada fruta: radio en función de la dirección ---------- */
const formas = {
  melocoton(d) {
    const a = Math.acos(d.y), b = Math.PI - a, f = Math.atan2(d.x, d.z) - 0.55;
    const ff = Math.atan2(Math.sin(f), Math.cos(f));
    const surco = gauss(ff, 0.15) * (0.05 + 0.07 * gauss(a, 0.9)) * suave(0, 0.35, a) * (1 - suave(2.1, 2.9, a));
    const mofletes = gauss(Math.abs(ff) - 0.42, 0.34) * 0.028 * Math.sin(a);
    const r = 1 - 0.3 * gauss(a, 0.36) - surco + mofletes + 0.05 * gauss(b, 0.2) - 0.035 * gauss(b, 0.6);
    return [d.x * r * 1.03, d.y * r * 0.95, d.z * r * 1.0];
  },
  kiwi(d) {
    const a = Math.acos(d.y), b = Math.PI - a;
    const r = 1 - 0.07 * gauss(a, 0.2) + 0.03 * gauss(b, 0.14);
    const s = 1 + 0.02 * Math.sin(3 * Math.atan2(d.x, d.z));
    return [d.x * r * 0.82 * s, d.y * r * 1.06, d.z * r * 0.82 * s];
  },
  coco(d) {
    const f = Math.atan2(d.x, d.z), a = Math.acos(d.y);
    const r = 1 + 0.03 * Math.cos(3 * f) * Math.sin(a) + 0.05 * gauss(Math.PI - a, 0.5);
    return [d.x * r, d.y * r * 0.98, d.z * r];
  },
  rambutan(d) { const a = Math.acos(d.y); const r = 1 - 0.05 * gauss(a, 0.2); return [d.x * r * 0.9, d.y * r * 1.02, d.z * r * 0.9]; },
  membrillo(d) {
    const a = Math.acos(d.y), b = Math.PI - a, f = Math.atan2(d.x, d.z);
    const costillas = (0.035 * Math.cos(5 * f + 0.4) + 0.02 * Math.cos(3 * f)) * (gauss(b, 1.1) + 0.7 * gauss(a, 0.8));
    const r = 1 + 0.17 * gauss(a, 0.5) - 0.2 * gauss(a, 0.16) - 0.16 * gauss(b, 0.28) + costillas * Math.sin(a) - 0.07 * gauss(a - 0.95, 0.3);
    return [d.x * r * 0.98, d.y * r * 1.02, d.z * r * 0.98];
  },
};

/* ---------- piel (GLSL): color, rugosidad y relieve según la posición ---------- */
const RUIDO = `
  float h3(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
  float ru(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
    return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
               mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
  float fb(vec3 p){ return ru(p)*.55+ru(p*2.1+3.)*.28+ru(p*4.3+7.)*.17; }
  float motas(vec3 p, float e, float tam){ vec3 i=floor(p*e), f=fract(p*e); float r=h3(i+2.3); if(r<.45) return 0.; // una mota por celda, lejos de sus bordes
    vec3 s=.27+.46*vec3(h3(i),h3(i+5.1),h3(i+9.7)); return 1.-smoothstep(tam*.5,tam*(.6+r*.6),length(s-f)); }`;
const pieles = {
  melocoton: `
    float n=fb(p*1.5+vec3(4.,1.,2.)); float est=ru(vec3(atan(p.x,p.z)*9.,p.y*1.6,2.));
    float rojo=smoothstep(.26,.60,n+.13*p.x+.08*p.y+.10*(est-.5));
    c=mix(vec3(1.,.40,.05),vec3(.84,.06,.03),rojo);
    c=mix(c,vec3(.50,.015,.03),smoothstep(.56,.86,n+.14*p.y+.1*(est-.5)+.1*p.x)*.8);
    c=mix(c,vec3(1.,.66,.25),motas(p,15.,.17)*mix(.25,.75,rojo));
    c=mix(c,vec3(.95,.62,.16),exp(-pow(length(p.xz)/.2,2.))*step(0.,p.y)*.8);
    rug=mix(.30,.21,rojo);`,
  kiwi: `
    float n=fb(p*3.); c=mix(vec3(.36,.47,.075),vec3(.53,.60,.13),n);
    c=mix(c,vec3(.24,.33,.05),motas(p,17.,.14)*.55);
    c=mix(c,vec3(.24,.13,.05),exp(-pow(length(p.xz)/.17,2.))); rug=.3;`,
  coco: `
    float v=fb(vec3(p.x*3.,p.y*.9,p.z*3.)); float fino=ru(vec3(atan(p.x,p.z)*26.,p.y*2.5,1.));
    c=mix(vec3(.20,.075,.03),vec3(.44,.20,.085),v*.8+fino*.3);
    for(int k=0;k<3;k++){ float a=float(k)*2.0944+.3; vec3 o=normalize(vec3(sin(a)*.36,-.16+cos(a)*.34,1.)); c=mix(c,vec3(.06,.02,.01),1.-smoothstep(.085,.115,length(normalize(p)-o))); }
    rug=.34;`,
  rambutan: `
    float n=fb(p*2.3); c=mix(vec3(.70,.02,.05),vec3(.92,.12,.07),n); c=mix(c,vec3(.96,.36,.12),motas(p,9.,.2)*.45); rug=.3;`,
  membrillo: `
    float n=fb(p*1.7); c=mix(vec3(.95,.62,.02),vec3(.98,.78,.08),n); c=mix(c,vec3(.66,.66,.06),smoothstep(.55,.9,n+.2*p.y)*.4);
    c=mix(c,vec3(.60,.36,.03),motas(p,13.,.09)*.5); rug=.3;`,
};

/* ---------- el mismo ruido en JS, para teñir cada pelo una sola vez ---------- */
const fr = (x) => x - Math.floor(x), mz = (a, b, t) => a + (b - a) * t, m3 = (a, b, t) => a.map((v, i) => mz(v, b[i], t));
const h3 = (x, y, z) => { const p = fr(x * 0.3183099 + 0.1) * 17, q = fr(y * 0.3183099 + 0.1) * 17, r = fr(z * 0.3183099 + 0.1) * 17; return fr(p * q * r * (p + q + r)); };
const ru = (x, y, z) => { const a = Math.floor(x), b = Math.floor(y), c = Math.floor(z), s = (t) => t * t * (3 - 2 * t), u = s(x - a), v = s(y - b), w = s(z - c); const e = (k) => mz(mz(h3(a, b, c + k), h3(a + 1, b, c + k), u), mz(h3(a, b + 1, c + k), h3(a + 1, b + 1, c + k), u), v); return mz(e(0), e(1), w); };
const fb = (x, y, z) => ru(x, y, z) * 0.55 + ru(x * 2.1 + 3, y * 2.1 + 3, z * 2.1 + 3) * 0.28 + ru(x * 4.3 + 7, y * 4.3 + 7, z * 4.3 + 7) * 0.17;
const tintes = {
  melocoton(x, y, z) { const n = fb(x * 1.5 + 4, y * 1.5 + 1, z * 1.5 + 2), e = ru(Math.atan2(x, z) * 9, y * 1.6, 2) - 0.5; return m3(m3([1, 0.4, 0.05], [0.84, 0.06, 0.03], suave(0.26, 0.6, n + 0.13 * x + 0.08 * y + 0.1 * e)), [0.5, 0.015, 0.03], suave(0.56, 0.86, n + 0.14 * y + 0.1 * e + 0.1 * x) * 0.8); },
  membrillo(x, y, z) { const n = fb(x * 1.7, y * 1.7, z * 1.7); return m3(m3([0.95, 0.62, 0.02], [0.98, 0.78, 0.08], n), [0.66, 0.66, 0.06], suave(0.55, 0.9, n + 0.2 * y) * 0.4); },
};

/* ---------- pelo de cada fruta (longitudes en radios) ---------- */
const pelos = {
  melocoton: { n: 62000, largo: [0.13, 0.30], ancho: 0.0062, curva: 0.95, caida: 0.42, raiz: [0.50, 0.17, 0.07], punta: [1.0, 0.66, 0.36], tinte: 0.8, mecha: 2.1 },
  kiwi: { n: 36000, largo: [0.07, 0.17], ancho: 0.0058, curva: 0.7, caida: 0.12, raiz: [0.15, 0.075, 0.03], punta: [0.60, 0.38, 0.17], mecha: 3.2 },
  coco: { n: 30000, largo: [0.22, 0.52], ancho: 0.0075, curva: 1.5, caida: 0.55, raiz: [0.13, 0.055, 0.025], punta: [0.72, 0.45, 0.22], mecha: 1.5 },
  rambutan: { n: 520, largo: [0.30, 0.46], ancho: 0.040, curva: 1.0, caida: 0.1, raiz: [0.70, 0.02, 0.05], punta: [0.72, 0.74, 0.12], mecha: 1.4, grueso: true },
  membrillo: { n: 44000, largo: [0.05, 0.13], ancho: 0.0055, curva: 1.2, caida: 0.1, raiz: [0.56, 0.40, 0.14], punta: [0.95, 0.90, 0.70], mecha: 3.6, tinte: 0.5 },
};

// Corte compartido por piel y pelo. uEje: dirección del avance del aro. uModo 0 = seis pasadas (hero), 1 = una sola pasada.
const CORTE = `
  uniform float uPaso, uModo, uCorte, uAmp; uniform vec3 uEje; uniform float uQueda[7];
  // devuelve cuánto hace que el aro pasó por este punto (negativo: aún no ha llegado)
  float edadEn(vec3 mundo, float k){
    float e = dot(mundo, uEje); if(uModo > .5) return uCorte - e;
    float q = .5 - .5*(mod(k,2.) < .5 ? 1. : -1.)*clamp(e/uAmp,-1.,1.); return uPaso - (k + .14 + .72*q); }
  float edad(vec3 mundo, float azar){
    float k = 5.; for(int i=0;i<6;i++){ if(azar >= uQueda[i+1]){ k = float(i); break; } }
    return edadEn(mundo,k);
  }`;

export const QUEDA = [1, 0.72, 0.48, 0.3, 0.17, 0.09, 0];

function campo(x, y, z) { // remolinos suaves para peinar el pelo por mechones
  return [Math.sin(y * 1.7 + z * 1.1 + 0.6) + 0.6 * Math.sin(z * 3.1 - x * 2.2), Math.sin(z * 1.5 - x * 1.3 + 2.1) + 0.6 * Math.sin(x * 2.9 + y * 2.4), Math.sin(x * 1.9 + y * 1.2 + 4.2) + 0.6 * Math.sin(y * 3.3 - z * 2.1)];
}

export function crearFruta(tipo, { densidad = 1, modo = 1, detalle = 1 } = {}) {
  const forma = formas[tipo], cfg = pelos[tipo];
  const U = {
    uPaso: { value: 0 }, uModo: { value: modo ? 1 : 0 }, uCorte: { value: -99 }, uAmp: { value: 1.3 }, uEje: { value: new THREE.Vector3(0, 1, 0) },
    uQueda: { value: QUEDA }, uCrece: { value: 1 }, uPx: { value: 0.002 }, uTam: { value: 1 }, uLuz: { value: 0 }, uAro: { value: 99 },
    uDedo: { value: new THREE.Vector3(0, 0, 9) }, uFuerza: { value: 0 }, uCentro: { value: new THREE.Vector3() },
  };
  const P = (x, y, z) => { const l = Math.hypot(x, y, z); return forma({ x: x / l, y: Math.max(-1, Math.min(1, y / l)), z: z / l }); };
  const normal = (x, y, z) => { // por diferencias finitas
    const e = 0.006; const up = Math.abs(y) > 0.95 ? [1, 0, 0] : [0, 1, 0];
    let t = [up[1] * z - up[2] * y, up[2] * x - up[0] * z, up[0] * y - up[1] * x]; const l = Math.hypot(...t); t = t.map((v) => v / l);
    const b = [y * t[2] - z * t[1], z * t[0] - x * t[2], x * t[1] - y * t[0]];
    const A = P(x + t[0] * e, y + t[1] * e, z + t[2] * e), B = P(x - t[0] * e, y - t[1] * e, z - t[2] * e), C = P(x + b[0] * e, y + b[1] * e, z + b[2] * e), D = P(x - b[0] * e, y - b[1] * e, z - b[2] * e);
    const u = [A[0] - B[0], A[1] - B[1], A[2] - B[2]], v = [C[0] - D[0], C[1] - D[1], C[2] - D[2]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const m = Math.hypot(...n) || 1;
    const s = n[0] * x + n[1] * y + n[2] * z < 0 ? -1 : 1; return n.map((q) => (q / m) * s);
  };

  /* cuerpo */
  const geo = new THREE.SphereGeometry(1, Math.round(180 * detalle), Math.round(120 * detalle));
  const pos = geo.attributes.position, nor = geo.attributes.normal;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i); const q = P(x, y, z), n = Math.abs(y) > 0.9999 ? [0, Math.sign(y), 0] : normal(x, y, z);
    pos.setXYZ(i, ...q); nor.setXYZ(i, ...n);
  }
  const mat = new THREE.MeshPhysicalMaterial({ roughness: 0.4, clearcoat: tipo === 'rambutan' ? 0.25 : 0.55, clearcoatRoughness: 0.16, envMapIntensity: 1 });
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP; varying vec3 vM;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position; vM=mat3(modelMatrix)*position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vP; varying vec3 vM; uniform float uLuz,uAro,uTam,uCrece; ${RUIDO} ${CORTE}
      void piel(vec3 p, out vec3 c, out float rug){ ${pieles[tipo]} }
      float pelado(vec3 m){ if(uModo>.5) return smoothstep(-.02,.10,edad(m,0.)); if(uPaso>6.5) return 1.; if(uPaso<.1) return 0.; float s=0.; for(int i=0;i<6;i++){ s+=(uQueda[i]-uQueda[i+1])*smoothstep(-.02,.06,edadEn(m,float(i))); } return s; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 cP; float rP; piel(vP,cP,rP); float calvo=pelado(vM/uTam); diffuseColor.rgb=cP*mix(mix(1.,.42,uCrece),1.,pow(calvo,1.6));`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.85,rP,calvo);')
      .replace('#include <clearcoat_normal_fragment_begin>', '#include <clearcoat_normal_fragment_begin>')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat*=calvo;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float da=dot(vM/uTam,uEje)-uAro; totalEmissiveRadiance+=cP*uLuz*(1.5*exp(-da*da*190.)+.35*exp(-da*da*18.));`);
  };
  mat.customProgramCacheKey = () => `piel-${tipo}`; // cada piel compila su propio programa
  const cuerpo = new THREE.Mesh(geo, mat);

  /* pelo */
  const r = azar(tipo.length * 977 + 13);
  const n = Math.round(cfg.n * (cfg.grueso ? 1 : densidad)); const SEG = cfg.grueso ? 7 : 4, LADOS = cfg.grueso ? 5 : 0;
  const base = new THREE.InstancedBufferGeometry();
  const vs = [], idx = [];
  if (LADOS) { for (let j = 0; j <= SEG; j++) for (let k = 0; k <= LADOS; k++) vs.push(Math.cos((k / LADOS) * TAU), Math.sin((k / LADOS) * TAU), j / SEG); for (let j = 0; j < SEG; j++) for (let k = 0; k < LADOS; k++) { const a = j * (LADOS + 1) + k, b = a + LADOS + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); } }
  else { for (let j = 0; j <= SEG; j++) vs.push(-1, 0, j / SEG, 1, 0, j / SEG); for (let j = 0; j < SEG; j++) { const a = j * 2; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } }
  base.setAttribute('position', new THREE.Float32BufferAttribute(vs, 3)); base.setIndex(idx);
  const iP = new Float32Array(n * 3), iN = new Float32Array(n * 3), iT = new Float32Array(n * 3), iR = new Float32Array(n * 4), iC = cfg.tinte ? new Float32Array(n * 3) : null;
  for (let i = 0; i < n; i++) {
    let x, y, z;
    if (cfg.grueso) { const t = (i + 0.5) / n; y = 1 - 2 * t; const f = i * 2.399963 + r() * 0.16, q = Math.sqrt(1 - y * y); x = Math.cos(f) * q; z = Math.sin(f) * q; }
    else { y = 2 * r() - 1; const f = r() * TAU, q = Math.sqrt(1 - y * y); x = Math.cos(f) * q; z = Math.sin(f) * q; }
    if (Math.abs(y) > 0.9995) y = Math.sign(y) * 0.9995;
    const p = P(x, y, z), nn = normal(x, y, z), c = campo(x * cfg.mecha, y * cfg.mecha, z * cfg.mecha);
    const dn = c[0] * nn[0] + c[1] * nn[1] + c[2] * nn[2];
    const t = [c[0] - nn[0] * dn + (r() - 0.5) * 0.7, c[1] - nn[1] * dn + (r() - 0.5) * 0.7, c[2] - nn[2] * dn + (r() - 0.5) * 0.7];
    iP.set(p, i * 3); iN.set(nn, i * 3); iT.set(t, i * 3);
    const mech = 0.5 + 0.5 * Math.sin(x * 7 * cfg.mecha + 1.3 * Math.sin(y * 9) + z * 5 * cfg.mecha);
    if (iC) iC.set(tintes[tipo](...p), i * 3);
    r(); iR.set([QUEDA.findIndex((q, k) => (i + 0.5) / n >= QUEDA[k + 1]), cfg.largo[0] + (cfg.largo[1] - cfg.largo[0]) * (0.25 * mech + 0.75 * r()) * (r() < 0.04 ? 1.35 : 1), r(), r()], i * 4);
  }
  base.setAttribute('iP', new THREE.InstancedBufferAttribute(iP, 3)); base.setAttribute('iN', new THREE.InstancedBufferAttribute(iN, 3));
  base.setAttribute('iT', new THREE.InstancedBufferAttribute(iT, 3)); base.setAttribute('iR', new THREE.InstancedBufferAttribute(iR, 4)); base.instanceCount = n; if (iC) base.setAttribute('iC', new THREE.InstancedBufferAttribute(iC, 3));
  const v3 = (a) => `vec3(${a.map((q) => q.toFixed(3)).join(',')})`;
  const matPelo = new THREE.ShaderMaterial({
    side: THREE.DoubleSide, uniforms: U,
    vertexShader: `
      attribute vec3 iP,iN,iT; attribute vec4 iR; uniform float uCrece,uPx,uTam,uFuerza,uLuz,uAro; uniform vec3 uDedo,uCentro; ${CORTE}
      varying vec3 vC;${cfg.tinte ? ' attribute vec3 iC;' : ''}
      void main(){
        float t=position.z; mat3 R=mat3(modelMatrix)/uTam;
        vec3 o=R*iP, n=normalize(R*iN), tg=R*iT;
        float cre=clamp(uCrece*1.7-iR.z*.7,0.,1.); cre=1.-pow(1.-cre,3.);
        float L=iR.y*cre;
        float ed=edadEn(o,iR.x); float cae=max(ed-iR.z*.07,0.); ${modo ? 'cae*=.9;' : 'cae*=1.5;'}
        // el dedo peina
        vec3 dd=o-uDedo; float pr=uFuerza*exp(-dot(dd,dd)*9.); tg+= (dd-n*dot(dd,n))*pr*9.;
        vec3 dobla=tg*${cfg.curva.toFixed(2)}*.5+vec3(0.,-${cfg.caida.toFixed(2)},0.);
        float al=1.-pr*.6;
        vec3 p=o+n*L*t*al+dobla*L*t*t;
        vec3 d=normalize(n*al+dobla*2.*t+1e-4);
        // caída: el pelo gira sobre su raíz y baja acelerando
        float g=step(.0001,cae);
        if(g>.5){ float a=cae*(3.+7.*iR.z)*(iR.w>.5?1.:-1.); float ca=cos(a), sa=sin(a); vec3 q=p-o-n*L*.5; q=vec3(ca*q.x-sa*q.y,sa*q.x+ca*q.y,q.z); d=vec3(ca*d.x-sa*d.y,sa*d.x+ca*d.y,d.z);
          float ac=cae*cae*(5.+5.*iR.w);
          p=o+n*(L*.5+min(cae*1.1,.34)*(.5+iR.w))+q; p.y-=ac; p.x+=(iR.z-.5)*cae*1.5; p.z+=(iR.w-.3)*cae*.5; }
        vec4 mv=viewMatrix*vec4(uCentro+p*uTam,1.);
        float px=uPx*-mv.z; // ancho de un píxel a esta profundidad
        float fuera=1.-smoothstep(.9,2.9,o.y-p.y);
        float w=${cfg.ancho.toFixed(4)}*uTam*${cfg.grueso ? '(1.-.82*t)*(t>.99?.0:1.)' : 'pow(1.-t,.55)'}*cre*fuera;
        ${cfg.grueso ? `vec3 dv=normalize((viewMatrix*vec4(d,0.)).xyz); vec3 s1=normalize(cross(dv,vec3(0.,0.,1.))), s2=cross(dv,s1); vec3 nv=s1*position.x+s2*position.y; mv.xyz+=nv*w; vec3 N=normalize((vec4(nv,0.)*viewMatrix).xyz);`
    : `w=max(w,px*.55*step(t,.9)*cre*fuera); vec3 dv=(viewMatrix*vec4(d,0.)).xyz; vec2 la=normalize(vec2(-dv.y,dv.x)+1e-5); mv.xy+=la*position.x*w; vec3 N=n;`}
        gl_Position=projectionMatrix*mv;
        // luz: clave arriba a la izquierda, contra detrás, relleno frío
        vec3 K=normalize(vec3(-.55,.85,.75)), B=normalize(vec3(.75,.55,-.75)), V=vec3(0.,0.,1.);
        float tk=dot(d,K), sk=sqrt(max(0.,1.-tk*tk)); vec3 H=normalize(K+V); float th=dot(d,H), sp=pow(sqrt(max(0.,1.-th*th)),42.);
        float som=smoothstep(-.55,.85,dot(${cfg.grueso ? 'mix(n,N,.55)' : 'n'},K)); som=mix(som,1.,g*.7);
        float bor=pow(1.-abs(dot(n,V)),2.)*smoothstep(-.4,.6,dot(n,B));
        float oc=mix(${cfg.grueso ? '.55' : '.24'},1.,smoothstep(0.,.75,t)); oc=mix(oc,1.,g*.6);
        vec3 alb=mix(${v3(cfg.raiz)},${v3(cfg.punta)},${cfg.grueso ? 'smoothstep(.45,1.,t)' : 'pow(t,.8)'})*(.78+.44*iR.w);
        ${cfg.tinte ? `alb=mix(alb,iC*(.78+.44*iR.w)*1.15,${cfg.tinte}*(1.-.72*pow(t,1.3)));` : ''}
        float da=dot(o,uEje)-uAro;
        vC=alb*oc*(.30+${cfg.grueso ? '.95' : '1.02*sk'}*som)+alb*sp*som*.35*t+alb*bor*.9*t+ (1.-g)*alb*uLuz*(1.3*exp(-da*da*150.)+.3*exp(-da*da*16.));
      }`,
    fragmentShader: `varying vec3 vC; void main(){ gl_FragColor=vec4(vC,1.); #include <tonemapping_fragment>\n #include <colorspace_fragment>\n }`.replace('; #include', ';\n#include'),
  });
  const pelo = new THREE.Mesh(base, matPelo); pelo.frustumCulled = false;

  const giro = new THREE.Group(); giro.add(cuerpo, pelo);
  if (tipo === 'melocoton' || tipo === 'membrillo') giro.add(rabito(tipo));
  const grupo = new THREE.Group(); grupo.add(giro);
  // El pelo se coloca con uCentro y uTam para poder caer en vertical aunque la fruta gire.
  const sincronizar = (camara, altoPx) => {
    grupo.updateMatrixWorld(true); U.uTam.value = grupo.scale.x; U.uCentro.value.setFromMatrixPosition(grupo.matrixWorld);
    U.uPx.value = (2 * Math.tan((camara.fov * Math.PI) / 360)) / altoPx;
  };
  return { grupo, giro, cuerpo, pelo, U, sincronizar, tipo, n };
}

function rabito(tipo) {
  const g = new THREE.Group(); const y0 = tipo === 'melocoton' ? 0.66 : 0.95;
  const curva = new THREE.CatmullRomCurve3([new THREE.Vector3(0, y0 - 0.06, 0), new THREE.Vector3(0.015, y0 + 0.14, 0.01), new THREE.Vector3(0.07, y0 + 0.34, 0.03)]);
  const palo = new THREE.Mesh(new THREE.TubeGeometry(curva, 16, 0.032, 10), new THREE.MeshStandardMaterial({ color: 0x5a3a1c, roughness: 0.8 }));
  g.add(palo);
  const fin = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 8), palo.material); fin.position.set(0.07, y0 + 0.34, 0.03); g.add(fin);
  // hoja alargada con nervio, doblada a lo largo
  const L = tipo === 'melocoton' ? 1.05 : 0.62, W = tipo === 'melocoton' ? 0.17 : 0.2; const nu = 40, nv = 12, p = [], ix = [], uv = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
    const u = i / nu, v = (j / nv) * 2 - 1; const a = W * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.8)), 0.85) * (1 + 0.03 * Math.sin(u * 90));
    p.push(u * L, 0.36 * Math.sin(u * 2.3) * L * 0.55 - 0.32 * u * u * L + Math.abs(v) * a * 0.55 + 0.018 * Math.sin(u * 17 + v * 2) * Math.abs(v), v * a + 0.10 * Math.sin(u * 2.6)); uv.push(u, v);
  }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
  const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); hg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); hg.setIndex(ix); hg.computeVertexNormals();
  const hm = new THREE.MeshPhysicalMaterial({ color: 0x3f7a22, roughness: 0.42, side: THREE.DoubleSide, clearcoat: 0.3, clearcoatRoughness: 0.35 });
  hm.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vH;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvH=uv;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vH;').replace('#include <color_fragment>', `#include <color_fragment>
      float ne=exp(-pow(vH.y/.045,2.)); float la=pow(abs(sin((vH.x*16.-abs(vH.y)*2.6)*3.14159)),18.)*(1.-abs(vH.y)*.6); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.58,.16),max(ne*.8,la*.28));`);
  };
  const hoja = new THREE.Mesh(hg, hm); hoja.position.set(0.02, y0 + 0.16, 0.01); hoja.rotation.set(0.15, -0.35, 0.18); g.add(hoja);
  return g;
}

/* ---------- aro de luz: porcelana por fuera, tira de luz por dentro ---------- */
export function crearAro(radio = 1.5) {
  const g = new THREE.Group(); const perfil = []; const w = 0.085, h = 0.14, q = 0.04;
  const esquinas = [[w - q, h - q, 0], [-w + q, h - q, 1], [-w + q, -h + q, 2], [w - q, -h + q, 3]];
  for (const [cx, cy, k] of esquinas) for (let i = 0; i <= 6; i++) { const a = (k + i / 6) * (Math.PI / 2); perfil.push(new THREE.Vector2(radio + cx + Math.cos(a) * q, cy + Math.sin(a) * q)); }
  perfil.push(perfil[0].clone());
  const fuera = new THREE.Mesh(new THREE.LatheGeometry(perfil, 160), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08, side: THREE.DoubleSide }));
  const tira = new THREE.Mesh(new THREE.CylinderGeometry(radio - w - 0.003, radio - w - 0.003, 0.085, 160, 1, true), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, toneMapped: false }));
  g.add(fuera, tira); g.userData.tira = tira; return g;
}

/* ---------- estudio: ventanas de luz para los reflejos ---------- */
export function estudio(render, escena, tinte = '#C9B5EA') {
  const e = new THREE.Scene(); e.background = new THREE.Color(tinte).multiplyScalar(0.34);
  const caja = (w, h, x, y, z, i, c = 0xffffff) => { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, 0.1, 3, 0.05), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i) })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
  caja(3.2, 4.4, -5, 4.2, 4.2, 11); caja(1.1, 5, 6, 1.2, 1.5, 6, 0xfff0dc); caja(5, 1.6, 0, 7, -2, 5); caja(6, 3, 0, -6, 2, 0.9, 0xffc0a0);
  const pm = new THREE.PMREMGenerator(render); escena.environment = pm.fromScene(e, 0.02).texture; pm.dispose();
  const k = new THREE.DirectionalLight(0xfff4e6, 2.1); k.position.set(-4, 6, 5.5); const b = new THREE.DirectionalLight(0xffe2d0, 1.6); b.position.set(5, 4, -5); escena.add(k, b);
  escena.environmentIntensity = 0.55;
}

export function crearRender(lienzo, limite = 1.5) {
  const r = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, limite)); r.toneMapping = THREE.NoToneMapping; r.setClearColor(0, 0); return r;
}
export { THREE };
