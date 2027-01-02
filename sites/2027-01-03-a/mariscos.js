// Mariscos de Pujamar: geometría propia generada por código (sin modelos de terceros).
// Cada vértice lleva `tono` (claridad propia), `mov` (cuánto se mece) y `fase`.
import * as THREE from 'three';

const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const mezcla = (a, b, t) => a + (b - a) * t;
const acota = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const suave = (a, b, x) => { const t = acota((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// Superficie de nu × nv puntos; f(u, v) devuelve [x, y, z, tono, mov, fase]
function malla(nu, nv, f) {
  const pos = [], tono = [], mov = [], idx = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
    const p = f(i / nu, j / nv); pos.push(p[0], p[1], p[2]); tono.push(p[3] ?? 0.8); mov.push(p[4] ?? 0, p[5] ?? 0);
  }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('tono', new THREE.Float32BufferAttribute(tono, 1));
  g.setAttribute('mov', new THREE.Float32BufferAttribute(mov, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}

// Tubo afilado que sigue unos puntos
function tubo(puntos, r0, r1, { n = 24, k = 7, tono = 0.8, mov = 0, fase = 0, aplasta = 1, perfil = null, curva = true } = {}) {
  const c = curva ? new THREE.CatmullRomCurve3(puntos) : new THREE.CatmullRomCurve3(puntos, false, 'catmullrom', 0.05);
  const marcos = c.computeFrenetFrames(n, false), P = [];
  for (let i = 0; i <= n; i++) P.push(c.getPointAt(i / n));
  return malla(n, k, (u, v) => {
    const i = Math.round(u * n), a = v * Math.PI * 2, r = perfil ? perfil(u) : mezcla(r0, r1, u);
    const N = marcos.normals[i], B = marcos.binormals[i], p = P[i], x = Math.cos(a) * r, y = Math.sin(a) * r * aplasta;
    return [p.x + N.x * x + B.x * y, p.y + N.y * x + B.y * y, p.z + N.z * x + B.z * y, typeof tono === 'function' ? tono(u) : tono, mov * u * u, fase + u * 2];
  });
}
function bola(c, r, tono, sx = 1, sy = 1, sz = 1) {
  return malla(14, 18, (u, v) => { const a = u * Math.PI, b = v * Math.PI * 2; return [c.x + Math.sin(a) * Math.cos(b) * r * sx, c.y + Math.cos(a) * r * sy, c.z + Math.sin(a) * Math.sin(b) * r * sz, tono]; });
}

const VERT = `attribute float tono; attribute vec2 mov; uniform float t; varying float vT; varying vec3 vN; varying vec3 vP;
void main(){ vT=tono; vec3 p=position; float s=t*1.1+mov.y; p+=mov.x*vec3(sin(s)*.6,cos(s*.8),sin(s*.7+1.)*.7);
 vec4 m=modelViewMatrix*vec4(p,1.); vP=m.xyz; vN=normalMatrix*normal; gl_Position=projectionMatrix*m; }`;
const FRAG = `uniform float rampa; uniform float brillo; varying float vT; varying vec3 vN; varying vec3 vP;
void main(){ vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; vec3 v=normalize(-vP);
 vec3 l=normalize(vec3(-.45,.85,.55)); float d=dot(n,l); float luz=.2+.72*smoothstep(-.35,1.,d);
 float e=pow(max(dot(n,normalize(l+v)),0.),38.)*brillo; float borde=pow(1.-max(dot(n,v),0.),3.)*max(n.y*.5+.35,0.);
 float q=vT*luz+e+borde*.3*vT; gl_FragColor=vec4(clamp(q,0.,1.),rampa/8.,0.,1.); }`;
const tiempo = { value: 0 };
export const ponTiempo = (t) => { tiempo.value = t; };
const material = (rampa, brillo = 0.5) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, uniforms: { t: tiempo, rampa: { value: rampa }, brillo: { value: brillo } } });

// Crustáceo: caparazón, seis anillos que se solapan, abanico de cola, patas y antenas
function crustaceo(o) {
  const g = new THREE.Group(), cuerpo = material(o.rampa, 0.42), mate = material(o.rampa, 0.15), ojo = material(o.rampaOjo ?? 7, 1);
  const pon = (geo, m = cuerpo) => { const x = new THREE.Mesh(geo, m); g.add(x); return x; };
  const L = 4.3, sc = o.caparazon, N = 200, eje = [];
  let x = 0, y = 0;
  for (let i = 0; i <= N; i++) {
    const s = i / N, q = acota((s - sc * 0.9) / (1 - sc * 0.9));
    const th = mezcla(o.cabeza, 0, suave(0, sc, s)) - o.curva * Math.pow(q, 1.25);
    eje.push({ x, y, th }); x += Math.cos(th) * L / N; y += Math.sin(th) * L / N;
  }
  const A = (s) => eje[Math.round(acota(s) * N)];
  const enEje = (s, up, lado) => { const a = A(s); return V(a.x - Math.sin(a.th) * up, a.y + Math.cos(a.th) * up, lado); };
  const R = o.grosor;
  // caparazón
  const rc = (v) => R * (0.3 + 0.74 * Math.pow(Math.sin(Math.PI * (0.06 + 0.56 * v)), 0.85)) * (v > 0.94 ? 1.03 : 1);
  pon(malla(54, 44, (v, w) => {
    const f = (w - 0.5) * 2 * 2.55, r = rc(v), p = enEje(v * sc * 1.02, Math.cos(f) * r * (Math.cos(f) < 0 ? 0.92 : 1), Math.sin(f) * r * 0.74);
    const surco = Math.exp(-Math.pow((v - 0.42 - 0.1 * Math.cos(f)) / 0.022, 2)) * 0.32, canto = v > 0.95 ? 0.25 : 0;
    return [p.x, p.y, p.z, o.pinta(v * sc, f) - surco - canto];
  }));
  // rostro con dientes
  const rl = o.rostro, pr = enEje(0.015, R * 0.42, 0), dientes = 7;
  pon(malla(90, 3, (u, w) => {
    const s = u * (rl + 0.9), alto = mezcla(0.13, 0.008, Math.pow(u, 0.8)), d = Math.abs(((u * dientes) % 1) - 0.25) * 0.07 * (1 - u);
    const X = pr.x + 0.75 - s, Y = pr.y + 0.3 * R * (1 - u) + o.alza * u * u + (w === 0 || w === 1 ? 0 : 0);
    return [X, Y + (w < 0.5 ? alto * 0.7 + (u > 0.25 ? d * 1.3 : 0) : -alto * 0.45), (w === 0 || w === 1 ? 0 : (w < 0.5 ? 1 : -1)) * 0.03, 0.86];
  }), mate);
  // anillos
  const anillos = [0.17, 0.185, 0.19, 0.16, 0.14, 0.155]; let s0 = sc * 0.97; const tot = anillos.reduce((a, b) => a + b), esc = (0.965 - s0) / tot;
  anillos.forEach((a, i) => {
    const s1 = s0 + a * esc, r0 = R * mezcla(0.93, 0.44, Math.pow(i / 6, 1.15)), r1 = R * mezcla(0.96, 0.44, Math.pow((i + 1) / 6, 1.15));
    const ini = s0, abre = i < 5 ? 2.25 : 2.9;
    pon(malla(16, 40, (v, w) => {
      const ww = (w - 0.5) * 2, punta = 1 - 0.22 * Math.pow(Math.abs(v - 0.45) * 2, 2.2), f = ww * abre * (Math.abs(ww) > 0.7 ? mezcla(1, punta, (Math.abs(ww) - 0.7) / 0.3) : 1);
      const r = mezcla(r0 * 0.965, r1 * 1.05, v) * (1 + 0.03 * Math.sin(v * Math.PI));
      const p = enEje(ini + (s1 - ini) * (v * 1.13), Math.cos(f) * r, Math.sin(f) * r * 0.78);
      const canto = v > 0.9 ? 0.22 : v < 0.08 ? 0.3 : 0;
      return [p.x, p.y, p.z, o.pinta(ini + (s1 - ini) * v, f, v) - canto];
    }));
    // nadaderas
    if (i < 5) for (const l of [-1, 1]) {
      const b = enEje((ini + s1) / 2, -r0 * 0.72, l * r0 * 0.42), a2 = A((ini + s1) / 2).th, dx = Math.sin(a2), dy = -Math.cos(a2);
      const lar = R * 1.0 * mezcla(1, 0.7, i / 5);
      pon(tubo([b, V(b.x + dx * lar * 0.5 - 0.1, b.y + dy * lar * 0.5, b.z + l * 0.05), V(b.x + dx * lar - 0.3, b.y + dy * lar, b.z + l * 0.1)], 0, 0, { n: 12, k: 8, aplasta: 0.45, tono: (u) => o.pata - 0.12 + u * 0.15, mov: 0.13, fase: -i * 0.8, perfil: (u) => 0.15 * Math.pow(Math.sin(Math.PI * (0.16 + u * 0.8)), 0.7) }), mate);
    }
    s0 = s1;
  });
  // abanico
  const fin = enEje(0.955, 0, 0), tf = A(0.97).th;
  const hoja = (ang, lado, lar, an, tono) => pon(malla(18, 8, (u, w) => {
    const q = (w - 0.5) * 2, a = Math.pow(Math.sin(Math.PI * Math.min(0.97, 0.09 + u * 0.8)), 0.65) * an, lx = u * lar, lz = q * a;
    const X = lx * Math.cos(ang) - lz * Math.sin(ang), Z = lx * Math.sin(ang) + lz * Math.cos(ang), Y = -0.05 * q * q + 0.06 * Math.sin(u * 2.4) - Math.abs(ang) * 0.06;
    return [fin.x + X * Math.cos(tf) - Y * Math.sin(tf), fin.y + X * Math.sin(tf) + Y * Math.cos(tf), fin.z + Z + lado * 0.05, tono - 0.2 * Math.exp(-Math.pow(q / 0.16, 2)) + 0.1 * u];
  }), mate);
  hoja(0, 0, 0.74 * o.cola, 0.12, o.fan); for (const l of [-1, 1]) { hoja(l * 0.34, l, 0.95 * o.cola, 0.23, o.fan); hoja(l * 0.72, l, 0.92 * o.cola, 0.25, o.fan - 0.06); }
  // ojos
  for (const l of [-1, 1]) {
    const b = enEje(0.045, R * 0.24, l * R * 0.2), e = V(b.x - 0.13, b.y + 0.06, l * R * 0.52);
    pon(tubo([b, e], 0.05, 0.06, { n: 4, tono: 0.7 })); pon(bola(e, o.ojo, 0.35), ojo);
  }
  // patas
  for (let i = 0; i < 5; i++) for (const l of [-1, 1]) {
    if (o.pinzas && i === 0) continue;
    const s = sc * (0.36 + i * 0.13), b = enEje(s, -R * 0.68, l * R * 0.34), d = -0.55 + i * 0.3, z = l * (0.26 + i * 0.03), k = o.largoPata;
    pon(tubo([b, V(b.x + d * 0.35 * k - 0.12, b.y - 0.3 * k, b.z + z), V(b.x + d * 0.75 * k - 0.05, b.y - 0.5 * k, b.z + z * 1.5), V(b.x + d * k + 0.12, b.y - 1.0 * k, b.z + z * 1.5)], 0.055, 0.016, { n: 20, tono: (u) => o.pata + (Math.abs(u - 0.33) < 0.04 || Math.abs(u - 0.66) < 0.04 ? 0.18 : 0), mov: 0.035, fase: i }), mate);
  }
  // pinzas largas de cigala
  if (o.pinzas) for (const l of [-1, 1]) {
    const b = enEje(sc * 0.3, -R * 0.6, l * R * 0.4), c = V(b.x - 0.75, b.y - 0.28, l * 0.95), m = V(b.x - 1.25, b.y + 0.02, l * 1.0), p = V(b.x - 2.35, b.y + 0.2 + l * 0.08, l * 0.72), f = V(b.x - 3.1, b.y + 0.22 + l * 0.1, l * 0.5);
    const esp = (u) => 0.02 * Math.max(0, Math.sin(u * 70));
    pon(tubo([b, V((b.x + c.x) / 2, b.y - 0.28, (b.z + c.z) / 2), c], 0, 0, { n: 30, k: 10, tono: 0.78, perfil: (u) => mezcla(0.075, 0.13, u) + esp(u) }));
    pon(tubo([c, m], 0, 0, { n: 14, k: 10, tono: 0.7, perfil: (u) => 0.1 + 0.07 * Math.sin(u * Math.PI) }));
    pon(tubo([m, V((m.x + p.x) / 2, (m.y + p.y) / 2 + 0.05, (m.z + p.z) / 2), p], 0, 0, { n: 60, k: 10, aplasta: 0.72, tono: (u) => 0.84 - 0.22 * Math.max(0, Math.sin(u * 42)) * 0.6, perfil: (u) => 0.1 + 0.1 * Math.sin(Math.PI * Math.pow(u, 0.7) * 0.9) + esp(u) }));
    for (const s of [-1, 1]) pon(tubo([V(p.x + 0.04, p.y + s * 0.07, p.z), V((p.x + f.x) / 2, (p.y + f.y) / 2 + s * 0.15, (p.z + f.z) / 2), V(f.x, f.y + s * 0.02, f.z)], 0.085, 0.012, { n: 24, tono: (u) => (u > 0.75 ? 1 : 0.8) }));
  }
  // antenas: dos muy largas y cuatro cortas
  for (const l of [-1, 1]) {
    const b = enEje(0.02, -R * 0.02, l * R * 0.24), q = o.antena.map(([ax, ay, az]) => V(b.x + ax, b.y + ay, b.z + l * az));
    pon(tubo([b, ...q], 0.05, 0.013, { n: 90, k: 6, tono: (u) => o.ton + 0.1 * Math.sin(u * 160), mov: 0.3, fase: l }), mate);
    for (const h of [0, 1]) pon(tubo([b, V(b.x - 0.5, b.y + 0.12 + h * 0.1, l * (0.2 + h * 0.1)), V(b.x - 1.1, b.y + 0.05 + h * 0.5, l * (0.3 + h * 0.3))], 0.03, 0.01, { n: 26, k: 5, tono: 0.85, mov: 0.07, fase: h + l }), mate);
    // escama antenal
    pon(malla(10, 4, (u, w) => [b.x + 0.1 - u * 0.72, b.y - 0.03 + 0.05 * u, b.z + l * 0.08 + (w - 0.5) * 0.24 * Math.sin(Math.PI * (0.15 + 0.8 * u)), 0.74]), mate);
    // maxilípedos
    pon(tubo([enEje(sc * 0.28, -R * 0.62, l * 0.12), V(b.x - 0.05, b.y - 0.42, l * 0.18), V(b.x - 0.5, b.y - 0.34, l * 0.14)], 0.055, 0.02, { n: 14, tono: o.pata }), mate);
  }
  const caja = new THREE.Box3(); for (let i = 0; i <= N; i += 10) caja.expandByPoint(V(eje[i].x, eje[i].y)); const c = caja.getCenter(V(0, 0));
  for (const m of g.children) m.geometry.translate(-c.x, -c.y, 0);
  return g;
}

const gamba = () => crustaceo({ rampa: 0, caparazon: 0.37, curva: 2.35, cabeza: 0.1, grosor: 0.56, rostro: 0.75, alza: 0.34, cola: 1, fan: 0.74, pata: 0.74, ojo: 0.135, largoPata: 1, ton: 0.84,
  antena: [[-0.95, 0.15, 0.2], [-1.5, 1.05, 0.5], [-0.6, 1.95, 0.8], [1.4, 2.15, 1.0], [3.6, 1.55, 1.1], [5.2, 0.2, 1.0]],
  pinta: (s, f) => 0.82 - 0.1 * Math.max(0, -Math.cos(f)) + 0.05 * Math.sin(s * 40 + f * 3) });
const cigala = () => crustaceo({ rampa: 1, caparazon: 0.4, curva: 1.05, cabeza: -0.02, grosor: 0.47, rostro: 0.5, alza: 0.18, cola: 1.05, fan: 0.78, pata: 0.8, ojo: 0.15, largoPata: 1.05, pinzas: true, ton: 0.8,
  antena: [[-0.9, 0.5, 0.3], [-1.3, 1.5, 0.8], [0.2, 2.2, 1.2], [2.4, 2.1, 1.5], [4.4, 1.4, 1.5]],
  pinta: (s, f, v) => 0.9 - 0.12 * Math.max(0, -Math.cos(f)) - (v !== undefined && Math.abs(v - 0.5) < 0.09 ? 0.16 : 0) });
const langostino = () => crustaceo({ rampa: 2, caparazon: 0.34, curva: 2.9, cabeza: 0.16, grosor: 0.5, rostro: 0.5, alza: 0.12, cola: 1.05, fan: 0.5, pata: 0.72, ojo: 0.12, largoPata: 0.85, ton: 0.8,
  antena: [[-0.8, 0.1, 0.2], [-1.5, -0.5, 0.5], [-1.2, -1.5, 0.8], [0.4, -2.2, 1.0], [2.6, -2.3, 1.1]],
  pinta: (s, f, v) => { const b = v === undefined ? Math.sin(s * 62 + Math.cos(f) * 1.4) : Math.sin(v * 9 + 0.5); return 0.86 - 0.34 * suave(0.1, 0.75, b) * suave(-0.5, 0.3, Math.cos(f)); } });

function clochina() {
  const g = new THREE.Group(), L = 3.5;
  const ancho = (u) => 0.98 * Math.pow(u, 0.5) * Math.pow(Math.max(0, 1 - Math.pow(u, 3.2)), 0.5);
  const valva = (dir, dentro) => malla(70, 46, (u0, w) => {
    const u = 0.002 + u0 * 0.998, q = (w - 0.5) * 2, a = ancho(u), k = dentro ? 0.965 : 1;
    const X = u * L * k, Y = q * a * k + 0.22 * Math.sin(u * 2.2), Z = dir * 0.62 * Math.sqrt(Math.max(0, 1 - q * q)) * Math.pow(u, 0.42) * Math.sqrt(Math.max(0, 1 - Math.pow(u, 2.6))) * k;
    const r = Math.max(u, Math.abs(q) * 0.75 + u * 0.25), linea = 0.5 + 0.5 * Math.sin(r * 74);
    return dentro ? [X, Y, Z, 0.97 - 0.35 * suave(0.86, 0.99, r)] : [X, Y, Z, 0.72 - 0.25 * linea * linea + 0.16 * Math.sin(r * 15)];
  });
  const caraA = new THREE.Group(), caraB = new THREE.Group(), ext = material(3, 0.5), int = material(4, 0.35), carne = material(5, 0.55);
  caraA.add(new THREE.Mesh(valva(1, false), ext), new THREE.Mesh(valva(1, true), int)); caraB.add(new THREE.Mesh(valva(-1, false), ext), new THREE.Mesh(valva(-1, true), int));
  // carne: dos lóbulos con borde rizado
  for (const s of [0, 1]) caraB.add(new THREE.Mesh(malla(60, 40, (u, w) => {
    const a = w * Math.PI * 2, r = Math.sin(Math.PI * (0.02 + u * 0.96)), on = 1 + 0.09 * Math.sin(u * 46) * Math.abs(Math.cos(a));
    return [0.95 + u * 1.85, 0.06 + (s ? -0.24 : 0.24) + Math.cos(a) * r * 0.3 * on + 0.16 * Math.sin(u * 2.4), -0.2 + Math.sin(a) * r * 0.2 + s * 0.05, 0.84 - 0.25 * Math.pow(Math.abs(Math.cos(a)), 8)];
  }), carne));
  caraA.rotation.y = -0.62; caraB.rotation.y = 0.5; g.add(caraA, caraB);
  for (const c of [caraA, caraB]) c.position.x = 0;
  const raiz = new THREE.Group(); g.position.set(-1.65, -0.15, 0); raiz.add(g); raiz.userData = { caraA, caraB }; return raiz;
}
export const PIEZAS = { gamba, cigala, langostino, clochina };

// Tintas de la sonda, de eco débil a eco fuerte. Ocho por pieza.
export const RAMPAS = [
  ['#2A0526', '#5E0A22', '#A3121A', '#DB2410', '#F4501C', '#FF8A2A', '#FFC04A', '#FFF0C0'], // gamba roja
  ['#3A0B22', '#8C2315', '#CC4416', '#F26A22', '#FF9140', '#FFB46E', '#FFD7A6', '#FFF6E2'], // cigala
  ['#2A0F2C', '#5A2A34', '#8F4E36', '#C17F45', '#E0AC66', '#F0CB8C', '#FAE5BA', '#FFFBEA'], // langostino
  ['#04061C', '#080B36', '#101553', '#1C2476', '#32409C', '#5E74C6', '#A5B9EA', '#F1F5FF'], // clóchina, fuera
  ['#1B2160', '#4A56A0', '#8492C8', '#B5C0E0', '#D5DCEC', '#E9ECF2', '#F7F6F2', '#FFFFFF'], // clóchina, nácar
  ['#4A1016', '#983012', '#D4560F', '#F47F16', '#FFA02E', '#FFBE58', '#FFD98E', '#FFF3D2'], // clóchina, carne
  ['#000000', '#222222', '#444444', '#666666', '#888888', '#AAAAAA', '#CCCCCC', '#FFFFFF'],
  ['#050414', '#0A0820', '#130E2C', '#1E1638', '#3A2A4C', '#8C7C9C', '#E4DCEC', '#FFFFFF'], // ojos
];
