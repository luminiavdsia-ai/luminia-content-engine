// Gafas paramétricas (1 unidad = 1 cm). Toda la montura se genera con la misma topología,
// así que una forma se puede transformar en otra sin cambiar de malla.
// Ejes locales: x = de lente a lente, y = arriba, z = hacia delante. Las patillas van hacia -z.
import * as THREE from 'three';

// a/b: medio ancho y medio alto de la lente · n: exponente (2 = círculo, 4 = casi rectángulo)
// gota: estrecha la parte baja · techo: aplasta la parte alta · ceja: levanta la esquina exterior
export const FORMAS = {
  redonda: { a: 2.6, b: 2.55, n: 2, gota: 0, techo: 1, ceja: 0, puente: 2.3, sube: .55, g: .34 },
  cuadrada: { a: 2.7, b: 1.95, n: 4.2, gota: .05, techo: 1, ceja: .08, puente: 1.9, sube: 1.0, g: .46 },
  panto: { a: 2.45, b: 2.25, n: 2.5, gota: .17, techo: .9, ceja: .12, puente: 2.0, sube: .9, g: .4 },
  media: { a: 2.5, b: 1.75, n: 2.5, gota: .1, techo: .36, ceja: 0, puente: 2.1, sube: .25, g: .3 },
};
export const mezclar = (A, B, t) => Object.fromEntries(Object.keys(A).map((k) => [k, A[k] + (B[k] - A[k]) * t]));

const NC = 96, NS = 20, NP = 40;
const pot = (v, e) => Math.sign(v) * Math.abs(v) ** e;
// contorno de una lente; lado = ±1 (la parte exterior queda hacia lado)
function contorno(f, t, lado) {
  const c = Math.cos(t), s = Math.sin(t);
  let x = f.a * pot(c, 2 / f.n), y = f.b * pot(s, 2 / f.n);
  const v = y / f.b;
  x *= 1 - f.gota * Math.max(0, -v) ** 1.4;
  if (v > 0) y *= f.techo;
  y += f.ceja * (x / f.a + .2) * Math.max(0, v) * 1.6;
  return [lado * x, y];
}
// sección: rectángulo de cantos redondos (superelipse)
const SEC = [...Array(NS)].map((_, i) => { const t = i / NS * Math.PI * 2; return [pot(Math.cos(t), .56), pot(Math.sin(t), .56)]; });

function malla(filas, cols, cierraF) {
  const g = new THREE.BufferGeometry(), idx = [];
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(filas * cols * 3), 3));
  for (let i = 0; i < (cierraF ? filas : filas - 1); i++) for (let j = 0; j < cols; j++) {
    const a = i * cols + j, b = ((i + 1) % filas) * cols + j, c = i * cols + (j + 1) % cols, d = ((i + 1) % filas) * cols + (j + 1) % cols;
    idx.push(a, b, c, b, d, c);
  }
  g.setIndex(idx); return g;
}

export function crearGafas({ acetato, lente }) {
  const grupo = new THREE.Group(), piezas = [];
  const nueva = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = true; o.frustumCulled = false; grupo.add(o); return o; };
  const aros = [-1, 1].map((l) => ({ l, aro: nueva(malla(NC, NS, true), acetato), cristal: nueva(disco(), lente) }));
  const puente = nueva(malla(NP, NS, false), acetato);
  const patas = [-1, 1].map((l) => ({ l, m: nueva(malla(NP, NS, false), acetato) }));
  piezas.push(...aros.map((a) => a.aro), ...aros.map((a) => a.cristal), puente, ...patas.map((p) => p.m));

  function disco() {
    const R = 8, g = new THREE.BufferGeometry(), idx = [];
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((R + 1) * NC * 3), 3));
    for (let r = 0; r < R; r++) for (let i = 0; i < NC; i++) { const a = r * NC + i, b = r * NC + (i + 1) % NC, c = a + NC, d = b + NC; idx.push(a, c, b, b, c, d); }
    g.setIndex(idx); return g;
  }
  // barre la sección a lo largo de una curva de puntos
  function barrer(g, pts, an, al, arriba) {
    const p = g.attributes.position, T = new THREE.Vector3(), N = new THREE.Vector3(), B = new THREE.Vector3();
    pts.forEach((q, i) => {
      T.subVectors(pts[Math.min(i + 1, pts.length - 1)], pts[Math.max(i - 1, 0)]).normalize();
      B.crossVectors(T, arriba).normalize(); N.crossVectors(B, T);
      const k = i / (pts.length - 1), [w, h] = [an(k), al(k)];
      SEC.forEach(([u, v], j) => p.setXYZ(i * NS + j, q.x + N.x * u * h + B.x * v * w, q.y + N.y * u * h + B.y * v * w, q.z + N.z * u * h + B.z * v * w));
    });
    p.needsUpdate = true; g.computeVertexNormals();
  }

  function forma(f) {
    const cx = f.a + f.puente / 2, V = (x, y, z) => new THREE.Vector3(x, y, z);
    for (const { l, aro, cristal } of aros) {
      const p = aro.geometry.attributes.position, q = cristal.geometry.attributes.position;
      for (let i = 0; i < NC; i++) {
        const t = i / NC * Math.PI * 2, d = .01;
        const [x, y] = contorno(f, t, l), [x1, y1] = contorno(f, t + d, l), [x0, y0] = contorno(f, t - d, l);
        let nx = (y1 - y0) * l, ny = -(x1 - x0) * l; const m = Math.hypot(nx, ny) || 1; nx /= m; ny /= m;
        // la montura se curva un poco hacia atrás en los extremos
        const zc = (u) => -.018 * u * u;
        SEC.forEach(([u, v], j) => { const r = f.g * .62 + u * f.g * .62, X = l * cx + x + nx * r; p.setXYZ(i * NS + j, X, y + ny * r, v * .27 + zc(X)); });
        for (let r = 0; r <= 8; r++) { const k = r / 8, X = l * cx + x * k * 1.02; q.setXYZ(r * NC + i, X, y * k * 1.02, .05 + .16 * (1 - k * k) + zc(X)); }
      }
      // normales orientadas hacia delante también en la lente izquierda
      const id = cristal.geometry.index, arr = id.array;
      if (l < 0 && !cristal.userData.v) { for (const g of [cristal.geometry, aro.geometry]) { const a = g.index.array; for (let i = 0; i < a.length; i += 3) [a[i], a[i + 1]] = [a[i + 1], a[i]]; g.index.needsUpdate = true; } cristal.userData.v = 1; }
      p.needsUpdate = q.needsUpdate = true; aro.geometry.computeVertexNormals(); cristal.geometry.computeVertexNormals();
    }
    const mx = f.puente / 2 - .06, yb = f.sube * Math.min(1, f.techo + .25);
    barrer(puente.geometry, [...Array(NP)].map((_, i) => { const u = i / (NP - 1) * 2 - 1; return V(u * mx, yb + .42 * (1 - u * u), .04); }), () => .22, (k) => f.g * (.62 + .25 * Math.abs(k * 2 - 1)), V(0, 1, 0));
    const ex = cx + f.a + f.g * .9, yp = f.b * f.techo * .55 + f.ceja * .6;
    for (const { l, m } of patas) {
      const c = new THREE.CatmullRomCurve3([V(l * (ex - .35), yp, -.45), V(l * (ex + .12), yp, -.75), V(l * (ex + .22), yp, -1.6), V(l * (ex + .18), yp - .05, -5), V(l * (ex + .02), yp - .15, -9), V(l * (ex - .1), yp - 1.1, -11.4), V(l * (ex - .25), yp - 3.1, -13.2)]);
      barrer(m.geometry, c.getPoints(NP - 1), (k) => .17, (k) => f.g * (1.05 - .4 * k) + (k > .96 ? -.08 : 0), V(0, 1, 0));
    }
    return { cx, ex, yp };
  }
  return { grupo, forma, piezas, aros };
}

// Estudio de luz propio: paneles blancos sobre fondo gris, sin imágenes de terceros.
export function estudio(renderer, fondo = 0x7d8182) {
  const s = new THREE.Scene(); s.background = new THREE.Color(fondo);
  const panel = (w, h, x, y, z, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(i, i, i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  panel(9, 2.4, -2, 8, 5, 9); panel(1.6, 9, -9, 1, 4, 6); panel(1, 7, 9, 2, 3, 5); panel(12, 5, 0, -8, 2, .1); panel(5, 1, 3, 3, 10, 5);
  const p = new THREE.PMREMGenerator(renderer), r = p.fromScene(s, .012).texture; p.dispose(); return r;
}
