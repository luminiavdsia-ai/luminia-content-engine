// El mundo 3D: un planeta de hexágonos (esfera de Goldberg), casitas temáticas y monitos animados.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { ACTORES, PASOS, PASOS_A_ACTOR } from './datos.js';

// ?quieto salta sin viaje de cámara (capturas de revisión y movimiento reducido)
const SIN_VIAJE = new URLSearchParams(location.search).has('quieto') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const R = 14;            // radio del planeta
const FREC = 7;          // subdivisiones: 10·7²+2 = 492 casillas
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const Y = V3(0, 1, 0);

// ——— Ruido barato y determinista para los biomas ———
function ruido(p) {
  return Math.sin(p.x * 2.1 + 1.3) * Math.cos(p.y * 1.7 - 0.4) + Math.sin(p.z * 2.6 + p.x * 0.8 + 2.1) * 0.7
    + Math.sin(p.y * 3.9 + p.z * 3.1) * 0.35 + Math.cos(p.x * 5.3 - p.z * 4.1 + 0.7) * 0.18;
}
const ruido2 = (p) => Math.sin(p.x * 4.7 - p.y * 2.3 + 0.5) * Math.cos(p.z * 3.9 + 1.1) + Math.sin(p.y * 6.1 + p.x * 1.4) * 0.4;
let semilla = 7;
const azar = () => { semilla = (semilla * 16807) % 2147483647; return (semilla - 1) / 2147483646; };

// ——— Esfera de hexágonos (dual de un icosaedro subdividido) ———
function hexasfera(n) {
  const t = (1 + Math.sqrt(5)) / 2;
  const V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map((v) => V3(...v).normalize());
  const F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  const pts = []; const mapa = new Map();
  const idx = (v) => {
    const k = `${Math.round(v.x * 1e4)},${Math.round(v.y * 1e4)},${Math.round(v.z * 1e4)}`;
    let i = mapa.get(k);
    if (i === undefined) { i = pts.length; pts.push(v.clone()); mapa.set(k, i); }
    return i;
  };
  const tris = [];
  for (const [a, b, c] of F) {
    const A = V[a], AB = V3().subVectors(V[b], A), AC = V3().subVectors(V[c], A);
    const g = (i, j) => idx(A.clone().addScaledVector(AB, i / n).addScaledVector(AC, j / n).normalize());
    for (let i = 0; i < n; i++) for (let j = 0; j < n - i; j++) {
      tris.push([g(i, j), g(i + 1, j), g(i, j + 1)]);
      if (i + j < n - 1) tris.push([g(i + 1, j), g(i + 1, j + 1), g(i, j + 1)]);
    }
  }
  const cent = tris.map(([a, b, c]) => V3().add(pts[a]).add(pts[b]).add(pts[c]).normalize());
  const alrededor = pts.map(() => []);
  tris.forEach((tr, k) => tr.forEach((v) => alrededor[v].push(k)));
  const vecinos = pts.map(() => new Set());
  for (const [a, b, c] of tris) { vecinos[a].add(b).add(c); vecinos[b].add(a).add(c); vecinos[c].add(a).add(b); }
  return pts.map((p, i) => {
    const b1 = V3().subVectors(cent[alrededor[i][0]], p);
    b1.addScaledVector(p, -b1.dot(p)).normalize();
    const b2 = V3().crossVectors(p, b1);
    const ang = (u) => { const d = V3().subVectors(u, p); return Math.atan2(d.dot(b2), d.dot(b1)); };
    const esquinas = alrededor[i].map((k) => cent[k]).sort((u, v) => ang(u) - ang(v));
    return { i, centro: p, esquinas, vecinos: [...vecinos[i]] };
  });
}

// ——— Paleta ———
const C = (h) => new THREE.Color(h);
const BIOMA = {
  agua: { c: ['#3fb8e6', '#38afe0'], h: -0.04 },
  arena: { c: ['#f6dd98', '#f2d488'], h: 0.12 },
  hierba: { c: ['#7bd05a', '#86d865', '#72c653', '#93dd70'], h: 0.26 },
  bosque: { c: ['#5cb848', '#55ae42'], h: 0.32 },
  campos: { c: ['#a6dd6c', '#9cd766'], h: 0.28 },
  roca: { c: ['#d9bd90', '#cdb083'], h: 0.62 },
  nieve: { c: ['#f6f9ff', '#ebf2fb'], h: 0.46 },
  plaza: { c: ['#ead6ac'], h: 0.34 },
};
const TIERRA = C('#b07a52');
const TEJA = '#c8553d';

// Materiales suaves de juguete: luz cálida, sin tonos planos ni contornos.
function toon(p = {}) {
  const q = { roughness: 0.82, metalness: 0, ...p };
  delete q.gradientMap;
  return new THREE.MeshStandardMaterial(q);
}
const cache = new Map();
function mat(color, extra = {}) {
  const k = color + JSON.stringify(extra);
  if (!cache.has(k)) cache.set(k, toon({ color, ...extra }));
  return cache.get(k);
}
const matVentana = toon({ color: '#ffe6a6', emissive: '#ffc95e', emissiveIntensity: 0.2 });

function entintar() { /* sin contornos: el estilo animado no los lleva */ }

function malla(geo, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, typeof material === 'string' ? mat(material) : material);
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
const caja = (w, h, d, c, x, y, z) => malla(new RoundedBoxGeometry(w, h, d, 3, Math.min(w, h, d) * 0.22), c, x, y, z);
const cil = (rt, rb, h, s, c, x, y, z) => malla(new THREE.CylinderGeometry(rt, rb, h, s), c, x, y, z);
const cono = (r, h, s, c, x, y, z) => malla(new THREE.ConeGeometry(r, h, Math.max(s, 4)), c, x, y, z);
const esfera = (r, c, x, y, z, w = 14, hh = 10) => malla(new THREE.SphereGeometry(r, w, hh), c, x, y, z);
const cupula = (r, c, x, y, z) => malla(new THREE.SphereGeometry(r, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), c, x, y, z);
function ventana(w, h, x, y, z, ry = 0) { const v = malla(new THREE.BoxGeometry(w, h, 0.03), matVentana, x, y, z); v.rotation.y = ry; v.castShadow = false; return v; }

function textura(dibujar, w = 128, h = 128) {
  const lienzo = document.createElement('canvas'); lienzo.width = w; lienzo.height = h;
  dibujar(lienzo.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(lienzo); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// Señales dibujadas a trazo (aviso, visto, sueño): formas propias, nunca caracteres de una fuente.
function cartel(forma, { fondo = '#fff', tinta = '#8a5a3c', w = 128, h = 128 } = {}) {
  const tex = textura((g) => {
    g.lineCap = 'round'; g.lineJoin = 'round';
    if (fondo) { g.fillStyle = fondo; g.strokeStyle = '#ffffff'; g.lineWidth = 10; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 8, 0, 7); g.fill(); g.stroke(); }
    g.strokeStyle = tinta; g.fillStyle = tinta;
    if (forma === 'aviso') { g.lineWidth = 17; g.beginPath(); g.moveTo(64, 30); g.lineTo(64, 74); g.stroke(); g.beginPath(); g.arc(64, 96, 9.5, 0, 7); g.fill(); }
    if (forma === 'visto') { g.lineWidth = 15; g.beginPath(); g.moveTo(36, 66); g.lineTo(56, 86); g.lineTo(93, 44); g.stroke(); }
    if (forma === 'sueño') { g.strokeStyle = '#8fb6ff'; g.lineWidth = 20; g.beginPath(); g.moveTo(34, 38); g.lineTo(94, 38); g.lineTo(34, 92); g.lineTo(94, 92); g.stroke(); g.strokeStyle = tinta; g.lineWidth = 11; g.stroke(); }
  }, w, h);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  return s;
}

// ——— Casitas ———
function base(grupo, color = '#f1e2c0') {
  grupo.add(cil(0.68, 0.72, 0.08, 28, color, 0, 0.04, 0));
  grupo.add(caja(0.2, 0.02, 0.4, '#f0d9b5', 0, 0.09, 0.55));
}

const CASAS = {
  observatorio(g, a) {
    base(g);
    g.add(cil(0.34, 0.38, 0.46, 12, '#fffaf2', 0, 0.31, 0));
    const domo = new THREE.Group(); domo.position.y = 0.54; g.add(domo);
    domo.add(cupula(0.37, a.color, 0, 0, 0));
    domo.add(caja(0.1, 0.3, 0.06, '#2D3470', 0, 0.16, 0.31));
    const tubo = cil(0.05, 0.075, 0.6, 10, '#8a5a3c', 0, 0.3, 0.14); tubo.rotation.x = 0.75; domo.add(tubo);
    g.add(ventana(0.12, 0.16, 0.2, 0.3, 0.3, 0.6));
    return { anim: (t, e) => { domo.rotation.y = e === 'trabaja' ? t * 0.9 : Math.sin(t * 0.2) * 0.5; } };
  },
  ruleta(g, a) {
    base(g);
    g.add(caja(0.56, 0.42, 0.46, '#fff1e6', 0, 0.29, -0.05));
    const techo = cono(0.46, 0.26, 4, a.color, 0, 0.63, -0.05); techo.rotation.y = Math.PI / 4; g.add(techo);
    g.add(ventana(0.22, 0.14, 0, 0.32, 0.18));
    const rueda = new THREE.Group(); rueda.position.set(0, 1.02, 0.02); g.add(rueda);
    const tonos = ['#ff6b6b', '#ffd23f', '#3fc1b0', '#4aa3ff', '#ff9f1c', '#ff8fab', '#7bd05a', '#29a3d6'];
    tonos.forEach((c, i) => {
      const cuña = malla(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 3, 1, false, (i * Math.PI) / 4, Math.PI / 4), c);
      cuña.rotation.x = Math.PI / 2; rueda.add(cuña);
    });
    rueda.add(cil(0.05, 0.05, 0.08, 10, '#fff', 0, 0, 0)).children.at(-1).rotation.x = Math.PI / 2;
    g.add(cil(0.025, 0.025, 0.4, 6, '#c9a98a', 0, 0.82, -0.04));
    const flecha = cono(0.05, 0.12, 4, '#8a5a3c', 0, 1.36, 0.06); flecha.rotation.x = Math.PI; g.add(flecha);
    let vel = 0;
    return { anim: (t, e, dt) => { vel += ((e === 'trabaja' ? 9 : 0.25) - vel) * dt * 1.5; rueda.rotation.z -= vel * dt; } };
  },
  musica(g, a) {
    base(g);
    g.add(cil(0.3, 0.34, 0.42, 12, '#fff6ea', 0, 0.3, 0));
    const seta = malla(new THREE.SphereGeometry(0.5, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2.2), a.color, 0, 0.48, 0); seta.scale.y = 0.75; g.add(seta);
    for (let i = 0; i < 6; i++) { const ang = i * 1.05; g.add(esfera(0.05, '#ffffff', Math.cos(ang) * 0.32, 0.68, Math.sin(ang) * 0.32, 8, 6)); }
    g.add(ventana(0.14, 0.18, 0, 0.27, 0.3));
    for (const x of [-0.48, 0.48]) { g.add(caja(0.16, 0.26, 0.16, '#8a5a3c', x, 0.21, 0.2)); g.add(cil(0.05, 0.05, 0.02, 10, '#2f6fd0', x, 0.25, 0.29)).children.at(-1).rotation.x = Math.PI / 2; }
    const disco = new THREE.Group(); disco.position.set(0, 0.86, 0); g.add(disco);
    disco.add(cil(0.2, 0.2, 0.03, 18, '#1f1b33', 0, 0, 0)); disco.add(cil(0.07, 0.07, 0.035, 12, '#ff7b9c', 0, 0, 0));
    return { anim: (t, e) => { disco.rotation.y = t * (e === 'trabaja' ? 6 : 0.6); seta.scale.y = 0.75 + (e === 'trabaja' ? Math.abs(Math.sin(t * 8)) * 0.06 : 0); } };
  },
  estudio(g, a) {
    base(g);
    g.add(caja(0.72, 0.5, 0.55, '#fffaf2', 0, 0.33, -0.04));
    const techo = malla(new THREE.CylinderGeometry(0.42, 0.42, 0.78, 3), a.color, 0, 0.7, -0.04); techo.rotation.z = Math.PI / 2; techo.rotation.y = 0; techo.scale.set(1, 1, 1.3); g.add(techo);
    techo.rotation.x = Math.PI / 6;
    g.add(ventana(0.16, 0.16, -0.22, 0.38, 0.24));
    g.add(caja(0.15, 0.24, 0.03, '#2f6fd0', 0.22, 0.2, 0.24));
    const marco = caja(0.5, 0.34, 0.05, '#8a5a3c', 0, 1.18, 0.05); g.add(marco);
    g.add(cil(0.02, 0.02, 0.28, 6, '#8a5a3c', 0, 0.95, 0.05));
    const tex = textura((c, w, h) => {
      const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#7fd6ff'); gr.addColorStop(0.5, '#ff8fab'); gr.addColorStop(1, '#ffd23f');
      c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(14, 18, 60, 10); c.fillRect(14, 36, 90, 6); c.fillRect(14, 48, 70, 6); c.fillRect(14, 72, 40, 16);
      c.fillStyle = 'rgba(43,37,64,.6)'; c.beginPath(); c.arc(98, 90, 18, 0, 7); c.fill();
    }, 128, 96);
    tex.wrapS = THREE.RepeatWrapping;
    const pantalla = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.28), new THREE.MeshBasicMaterial({ map: tex }));
    pantalla.position.set(0, 1.18, 0.08); g.add(pantalla);
    return { anim: (t, e) => { tex.offset.x = e === 'trabaja' ? t * 0.25 : 0; marco.rotation.z = Math.sin(t * 1.3) * 0.02; pantalla.rotation.z = marco.rotation.z; } };
  },
  torre(g, a) {
    base(g);
    g.add(cil(0.22, 0.3, 0.95, 8, '#fffaf2', 0, 0.55, 0));
    g.add(cil(0.3, 0.3, 0.06, 8, a.color, 0, 1.04, 0));
    g.add(cono(0.32, 0.38, 8, a.color, 0, 1.26, 0));
    g.add(ventana(0.1, 0.14, 0, 0.75, 0.25)); g.add(ventana(0.1, 0.14, 0, 0.42, 0.28));
    const brazo = new THREE.Group(); brazo.position.set(0.28, 0.82, 0.05); g.add(brazo);
    const lupa = new THREE.Group(); lupa.position.set(0.24, -0.12, 0.08); brazo.add(lupa);
    lupa.add(malla(new THREE.TorusGeometry(0.15, 0.03, 8, 20), '#f2c14e'));
    lupa.add(new THREE.Mesh(new THREE.CircleGeometry(0.14, 20), toon({ color: '#cfeaff', transparent: true, opacity: 0.5, emissive: '#bfe3ff', emissiveIntensity: 0.4 })));
    const mango = cil(0.025, 0.03, 0.2, 6, '#8a5a3c', 0, -0.24, 0); lupa.add(mango);
    return { anim: (t, e) => { const v = e === 'trabaja' ? 1 : 0.25; brazo.rotation.z = Math.sin(t * 2.2 * v) * 0.35 * v; lupa.rotation.y = Math.sin(t * 1.4) * 0.5 * v; } };
  },
  cine(g, a) {
    base(g);
    g.add(caja(0.76, 0.46, 0.5, '#fff0f4', 0, 0.31, -0.05));
    g.add(caja(0.82, 0.08, 0.56, a.color, 0, 0.58, -0.05));
    const letrero = caja(0.6, 0.18, 0.06, '#8a5a3c', 0, 0.5, 0.23); g.add(letrero);
    const bombillas = [];
    for (let i = 0; i < 7; i++) { const b = esfera(0.022, toon({ color: '#fff3c4', emissive: '#ffd166', emissiveIntensity: 1 }), -0.27 + i * 0.09, 0.5, 0.27, 6, 4); bombillas.push(b); g.add(b); }
    g.add(caja(0.2, 0.24, 0.03, '#b8323f', 0, 0.2, 0.21));
    const claqueta = new THREE.Group(); claqueta.position.set(0, 0.62, -0.05); g.add(claqueta);
    claqueta.add(caja(0.42, 0.28, 0.05, '#8a5a3c', 0, 0.18, 0));
    const tapa = new THREE.Group(); tapa.position.set(-0.21, 0.34, 0); claqueta.add(tapa);
    for (let i = 0; i < 4; i++) tapa.add(caja(0.105, 0.07, 0.052, i % 2 ? '#ffffff' : '#8a5a3c', 0.0525 + i * 0.105, 0.035, 0));
    return {
      anim: (t, e) => {
        const trabaja = e === 'trabaja';
        tapa.rotation.z = trabaja ? Math.max(0, Math.sin(t * 5)) * 0.5 : 0.05;
        bombillas.forEach((b, i) => { b.material.emissiveIntensity = trabaja ? (Math.floor(t * 6 + i) % 2 ? 1.4 : 0.2) : 0.7; });
      },
    };
  },
  pluma(g, a) {
    base(g);
    g.add(caja(0.56, 0.4, 0.5, '#fff8e4', 0, 0.28, -0.04));
    const techo = cono(0.52, 0.48, 4, a.color, 0, 0.72, -0.04); techo.rotation.y = Math.PI / 4; g.add(techo);
    g.add(ventana(0.13, 0.13, -0.14, 0.32, 0.22)); g.add(ventana(0.13, 0.13, 0.14, 0.32, 0.22));
    g.add(caja(0.14, 0.2, 0.03, '#c99a3a', 0, 0.18, 0.22));
    const pluma = new THREE.Group(); pluma.position.set(0.18, 0.9, -0.1); g.add(pluma);
    const pluma1 = esfera(0.1, '#fffaf2', 0, 0.34, 0, 10, 8); pluma1.scale.set(0.9, 4, 0.25); pluma.add(pluma1);
    pluma.add(cono(0.025, 0.14, 6, '#8a5a3c', 0, -0.06, 0)).children.at(-1).rotation.x = Math.PI;
    pluma.rotation.z = -0.35;
    g.add(cil(0.06, 0.07, 0.1, 8, '#8a5a3c', -0.42, 0.14, 0.3)); g.add(esfera(0.035, '#8a5a3c', -0.42, 0.21, 0.3, 8, 6));
    return { anim: (t, e) => { pluma.rotation.z = -0.35 + (e === 'trabaja' ? Math.sin(t * 9) * 0.12 : Math.sin(t) * 0.03); } };
  },
  aduana(g, a) {
    base(g);
    g.add(caja(0.72, 0.42, 0.5, '#eefae9', 0, 0.29, -0.05));
    g.add(caja(0.8, 0.08, 0.58, a.color, 0, 0.54, -0.05));
    g.add(ventana(0.4, 0.14, 0, 0.36, 0.21));
    g.add(caja(0.48, 0.04, 0.12, '#cfe9c6', 0, 0.27, 0.27));
    const sello = new THREE.Group(); sello.position.set(0, 0.6, -0.05); g.add(sello);
    sello.add(cil(0.2, 0.2, 0.08, 14, '#e2466b', 0, 0.04, 0));
    sello.add(cil(0.05, 0.05, 0.26, 8, '#c7a27a', 0, 0.21, 0));
    sello.add(esfera(0.1, '#e2466b', 0, 0.38, 0, 12, 8));
    const visto = cartel('visto', { fondo: '#3fae5a', tinta: '#fff' }); visto.scale.set(0.3, 0.3, 1); visto.position.set(0.48, 0.8, 0.1); g.add(visto);
    return { anim: (t, e) => { sello.position.y = 0.6 + (e === 'trabaja' ? Math.max(0, Math.sin(t * 4)) * 0.22 : 0); visto.visible = e === 'hecho'; } };
  },
  fabrica(g, a) {
    base(g);
    g.add(caja(0.7, 0.44, 0.52, '#fff0e8', 0, 0.3, -0.04));
    for (const x of [-0.18, 0.18]) { const s = malla(new THREE.CylinderGeometry(0.2, 0.2, 0.52, 3), TEJA, x, 0.6, -0.04); s.rotation.x = Math.PI / 2; s.rotation.z = Math.PI / 2; s.rotation.y = Math.PI / 2; g.add(s); }
    const chimeneas = [[-0.22, 0.95, -0.2], [0.1, 1.05, -0.2]];
    for (const [x, y, z] of chimeneas) g.add(cil(0.07, 0.09, y - 0.5, 8, '#b45f4a', x, (y + 0.5) / 2 + 0.1, z));
    const brasa = toon({ color: '#ffb38a', emissive: '#ff7a3d', emissiveIntensity: 0.5, flatShading: true });
    for (const x of [-0.2, 0, 0.2]) g.add(malla(new THREE.BoxGeometry(0.12, 0.14, 0.03), brasa, x, 0.32, 0.23));
    const humos = [];
    for (let i = 0; i < 8; i++) { const h = esfera(0.08, toon({ color: '#ffd6e6', transparent: true, opacity: 0.85, flatShading: true }), 0, 0, 0, 8, 6); h.castShadow = false; humos.push(h); g.add(h); }
    return {
      anim: (t, e) => {
        const trabaja = e === 'trabaja';
        brasa.emissiveIntensity = trabaja ? 1.4 + Math.sin(t * 9) * 0.3 : 0.45;
        humos.forEach((h, i) => {
          const [x, y, z] = chimeneas[i % 2];
          const f = ((t * (trabaja ? 0.5 : 0.18) + i / humos.length) % 1);
          h.position.set(x + Math.sin(f * 5 + i) * 0.08, y + f * 0.9, z);
          h.scale.setScalar(0.5 + f * 1.6); h.material.opacity = (1 - f) * (trabaja ? 0.9 : 0.35);
        });
      },
    };
  },
  correos(g, a) {
    base(g);
    g.add(caja(0.52, 0.4, 0.46, '#eaf8ff', -0.12, 0.28, -0.05));
    const techo = malla(new THREE.CylinderGeometry(0.26, 0.26, 0.46, 12, 1, false, 0, Math.PI), a.color, -0.12, 0.48, -0.05); techo.rotation.x = Math.PI / 2; techo.rotation.z = Math.PI / 2; g.add(techo);
    g.add(caja(0.22, 0.05, 0.03, '#8a5a3c', -0.12, 0.34, 0.19));
    g.add(ventana(0.12, 0.12, -0.12, 0.2, 0.19));
    g.add(cil(0.16, 0.18, 0.05, 10, '#b8a796', 0.42, 0.11, 0.08));
    const cohete = new THREE.Group(); cohete.position.set(0.42, 0.14, 0.08); g.add(cohete);
    cohete.add(cil(0.07, 0.085, 0.32, 12, '#ffffff', 0, 0.2, 0));
    cohete.add(cono(0.07, 0.14, 12, '#ff7b9c', 0, 0.43, 0));
    cohete.add(cil(0.035, 0.035, 0.02, 10, '#5ec8f2', 0, 0.26, 0.075)).children.at(-1).rotation.x = Math.PI / 2;
    for (let i = 0; i < 3; i++) { const ale = caja(0.02, 0.1, 0.08, '#ff7b9c', Math.cos(i * 2.09) * 0.08, 0.07, Math.sin(i * 2.09) * 0.08); ale.rotation.y = -i * 2.09; cohete.add(ale); }
    const llama = cono(0.05, 0.22, 8, new THREE.MeshBasicMaterial({ color: '#ffb347', transparent: true, opacity: 0.9 }), 0, -0.07, 0); llama.rotation.x = Math.PI; llama.visible = false; cohete.add(llama);
    let vuelo = -1;
    return {
      lanzar: () => { if (vuelo < 0) vuelo = 0; },
      anim: (t, e, dt) => {
        if (vuelo >= 0) {
          vuelo += dt;
          const f = vuelo;
          llama.visible = f < 3.2; llama.scale.y = 1 + Math.sin(t * 40) * 0.3;
          cohete.position.y = f < 0.4 ? 0.14 + Math.sin(f * 60) * 0.01 : 0.14 + (f - 0.4) ** 2 * 4;
          cohete.visible = f < 3.2 || f > 6;
          if (f > 6) { cohete.position.y = 0.14 + Math.max(0, 1 - (f - 6)) * 2; }
          if (f > 7) { vuelo = -1; cohete.position.y = 0.14; llama.visible = false; }
        } else cohete.rotation.y = e === 'trabaja' ? t : 0;
      },
    };
  },
  biblioteca(g, a) {
    base(g);
    g.add(cil(0.4, 0.42, 0.1, 12, '#e6e1d6', 0, 0.12, 0));
    g.add(cil(0.34, 0.34, 0.4, 12, '#fffaf2', 0, 0.37, 0));
    for (let i = 0; i < 6; i++) { const ang = i * 1.047 + 0.5; g.add(cil(0.03, 0.03, 0.4, 6, '#ffffff', Math.cos(ang) * 0.38, 0.37, Math.sin(ang) * 0.38)); }
    g.add(cil(0.42, 0.42, 0.06, 12, a.color, 0, 0.6, 0));
    g.add(ventana(0.12, 0.2, 0, 0.36, 0.33));
    const libros = new THREE.Group(); libros.position.y = 0.63; g.add(libros);
    ['#ff7b9c', '#ffd166', '#7ad7c4', '#2f6fd0'].forEach((c, i) => { const l = caja(0.5 - i * 0.07, 0.08, 0.34 - i * 0.03, c, 0, 0.05 + i * 0.085, 0); l.rotation.y = i * 0.35; libros.add(l); });
    return { anim: (t, e) => { libros.children.forEach((l, i) => { l.position.y = 0.05 + i * 0.085 + (e === 'trabaja' ? Math.max(0, Math.sin(t * 6 - i)) * 0.05 : 0); }); } };
  },
  faro(g, a) {
    base(g);
    const tramos = [[0.3, 0.34, '#ffffff'], [0.26, 0.3, a.color], [0.22, 0.26, '#ffffff'], [0.19, 0.22, a.color]];
    tramos.forEach(([rt, rb, c], i) => g.add(cil(rt, rb, 0.22, 10, c, 0, 0.19 + i * 0.22, 0)));
    g.add(cil(0.26, 0.26, 0.04, 10, '#8a5a3c', 0, 1.0, 0));
    const luz = toon({ color: '#fff5c8', emissive: '#ffd56b', emissiveIntensity: 1.2, transparent: true, opacity: 0.95 });
    g.add(malla(new THREE.CylinderGeometry(0.14, 0.14, 0.18, 10), luz, 0, 1.11, 0));
    g.add(cono(0.2, 0.2, 10, '#8a5a3c', 0, 1.3, 0));
    g.add(ventana(0.08, 0.12, 0, 0.6, 0.27));
    const haz = new THREE.Group(); haz.position.y = 1.11; g.add(haz);
    const cono1 = new THREE.Mesh(new THREE.ConeGeometry(0.3, 1.8, 16, 1, true), new THREE.MeshBasicMaterial({ color: '#fff1b0', transparent: true, opacity: 0.11, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
    cono1.rotation.z = Math.PI / 2; cono1.position.x = 0.9; haz.add(cono1);
    return { anim: (t, e, dt, noche) => { haz.rotation.y = t * (e === 'trabaja' ? 3 : 0.8); haz.visible = noche || e === 'trabaja' || e === 'llama'; luz.emissiveIntensity = e === 'llama' ? (Math.sin(t * 10) > 0 ? 2 : 0.3) : 1.2; } };
  },
  lampara(g) {
    // La sede: la lámpara de Luminia, donde vive el informe del día.
    g.add(cil(0.74, 0.8, 0.12, 6, '#fffaf2', 0, 0.06, 0));
    g.add(cil(0.5, 0.6, 0.18, 6, '#2f6fd0', 0, 0.2, 0));
    g.add(cil(0.1, 0.16, 0.5, 18, '#3fc1b0', 0, 0.54, 0));
    const cristal = malla(new THREE.OctahedronGeometry(0.34, 0), toon({ color: '#fff1b8', emissive: '#f2b134', emissiveIntensity: 0.55 }), 0, 1.25, 0);
    cristal.scale.y = 1.4; g.add(cristal);
    const anillo = malla(new THREE.TorusGeometry(0.55, 0.025, 6, 40), '#e8452c', 0, 1.25, 0); anillo.rotation.x = 1.2; g.add(anillo);
    const luzP = new THREE.PointLight('#ffd27a', 5, 6, 2); luzP.position.y = 1.25; g.add(luzP);
    return { anim: (t) => { cristal.rotation.y = t * 0.8; cristal.position.y = 1.25 + Math.sin(t * 1.5) * 0.06; anillo.rotation.z = t * 0.6; } };
  },
};

// ——— Monitos ———
function gorro(tipo, color) {
  const g = new THREE.Group(); g.position.y = 0.44;
  const oscuro = new THREE.Color(color).multiplyScalar(0.7).getStyle();
  switch (tipo) {
    case 'helice': {
      g.add(cupula(0.09, '#ffd166', 0, -0.03, 0));
      const h = new THREE.Group(); h.position.y = 0.07; g.add(h);
      h.add(cil(0.01, 0.01, 0.06, 6, '#8a5a3c', 0, -0.02, 0));
      h.add(caja(0.26, 0.01, 0.04, '#ff7b9c', 0, 0.01, 0)); h.add(caja(0.04, 0.01, 0.26, '#5ec8f2', 0, 0.012, 0));
      g.userData.gira = h; break;
    }
    case 'cascos': {
      const arco = malla(new THREE.TorusGeometry(0.22, 0.025, 6, 16, Math.PI), '#8a5a3c', 0, -0.12, 0); g.add(arco);
      for (const x of [-0.22, 0.22]) { const o = cil(0.07, 0.07, 0.06, 12, '#ff7b9c', x, -0.13, 0); o.rotation.z = Math.PI / 2; g.add(o); }
      break;
    }
    case 'boina': { const b = esfera(0.17, '#8a5a3c', 0.03, -0.03, -0.02, 12, 8); b.scale.set(1.1, 0.35, 1.1); b.rotation.z = -0.25; g.add(b); g.add(cil(0.012, 0.012, 0.06, 6, '#8a5a3c', 0.05, 0.03, 0)); break; }
    case 'gafas': {
      for (const x of [-0.075, 0.075]) g.add(malla(new THREE.TorusGeometry(0.055, 0.012, 6, 14), '#8a5a3c', x, -0.14, 0.19));
      g.add(caja(0.05, 0.012, 0.012, '#8a5a3c', 0, -0.14, 0.2));
      const pelo = esfera(0.06, '#8a5a3c', 0, 0.0, 0, 8, 6); pelo.scale.set(1.6, 0.6, 1); g.add(pelo); break;
    }
    case 'gorra': { g.add(cupula(0.17, '#8a5a3c', 0, -0.06, 0)); const v = caja(0.18, 0.015, 0.14, '#8a5a3c', 0, -0.06, 0.15); g.add(v); break; }
    case 'lazo': { for (const s of [-1, 1]) { const l = cono(0.06, 0.11, 6, '#ff7b9c', s * 0.06, 0, 0); l.rotation.z = s * Math.PI / 2; g.add(l); } g.add(esfera(0.03, '#ff4f86', 0, 0, 0, 8, 6)); g.position.x = 0.08; break; }
    case 'visera': { const v = malla(new THREE.TorusGeometry(0.16, 0.025, 6, 18), '#4aa35a', 0, -0.07, 0); v.rotation.x = Math.PI / 2; g.add(v); g.add(caja(0.2, 0.015, 0.12, '#4aa35a', 0, -0.07, 0.17)); break; }
    case 'casco': { g.add(cupula(0.18, '#ffd166', 0, -0.07, 0)); g.add(cil(0.22, 0.22, 0.015, 14, '#ffd166', 0, -0.07, 0)); break; }
    case 'cartero': { g.add(cil(0.15, 0.17, 0.09, 12, '#2e6fbf', 0, -0.03, 0)); g.add(caja(0.16, 0.015, 0.1, '#1f4f8f', 0, -0.07, 0.14)); g.add(esfera(0.025, '#ffd166', 0, 0, 0.15, 6, 4)); break; }
    case 'moño': { g.add(esfera(0.08, oscuro, 0, 0, -0.04, 10, 8)); const lapiz = cil(0.012, 0.012, 0.22, 6, '#ffd166', 0, 0.02, -0.04); lapiz.rotation.z = 1.1; g.add(lapiz); break; }
    case 'antena': { g.add(cil(0.01, 0.01, 0.14, 6, '#8a5a3c', 0, 0.04, 0)); const bola = esfera(0.035, toon({ color: '#ff5a7a', emissive: '#ff5a7a', emissiveIntensity: 1 }), 0, 0.12, 0, 8, 6); g.add(bola); g.userData.parpadea = bola; break; }
    case 'estrella': {
      const forma = new THREE.Shape();
      for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.035 : 0.08; const a = (i / 10) * Math.PI * 2 + Math.PI / 2; i ? forma.lineTo(Math.cos(a) * r, Math.sin(a) * r) : forma.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
      g.add(cil(0.01, 0.01, 0.12, 6, '#8a5a3c', 0, 0.03, 0));
      const est = malla(new THREE.ExtrudeGeometry(forma, { depth: 0.02, bevelEnabled: false }), toon({ color: '#ffd166', emissive: '#ffb800', emissiveIntensity: 0.6, flatShading: true }), 0, 0.13, -0.01);
      g.add(est); g.userData.gira = est; break;
    }
  }
  return g;
}

function platano() {
  const g = new THREE.Group();
  const curva = new THREE.QuadraticBezierCurve3(V3(0, -0.16, 0), V3(0.1, 0, 0.02), V3(0, 0.16, 0));
  const geo = new THREE.TubeGeometry(curva, 16, 0.045, 8, false);
  // Afinar las puntas: cada anillo del tubo se encoge según su posición en la curva.
  const pos = geo.attributes.position; const uv = geo.attributes.uv; const p = V3(); const c = V3();
  for (let i = 0; i < pos.count; i++) {
    const u = uv.getX(i); curva.getPoint(u, c); p.fromBufferAttribute(pos, i);
    const k = 0.35 + 0.65 * Math.sin(Math.PI * u) ** 0.6;
    p.sub(c).multiplyScalar(k).add(c); pos.setXYZ(i, p.x, p.y, p.z);
  }
  geo.computeVertexNormals();
  g.add(malla(geo, mat('#ffd84a', { flatShading: false, roughness: 0.55 })));
  g.add(esfera(0.018, '#6b4a2b', 0, -0.165, 0, 6, 4)); g.add(esfera(0.02, '#6b4a2b', 0, 0.165, 0, 6, 4));
  // la pantalla del plátano-teléfono
  const pantalla = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.12), new THREE.MeshBasicMaterial({ color: '#7ff0ff' }));
  pantalla.position.set(0.06, 0, 0.05); pantalla.rotation.y = 0.5; g.add(pantalla);
  g.userData.pantalla = pantalla;
  return g;
}

function crearMono(a) {
  const g = new THREE.Group();
  const cuerpo = new THREE.Group(); g.add(cuerpo);
  const claro = new THREE.Color(a.color).lerp(C('#ffffff'), 0.55).getStyle();
  const oscuro = new THREE.Color(a.color).multiplyScalar(0.72).getStyle();
  const bola = esfera(0.22, mat(a.color, { flatShading: false, roughness: 0.6 }), 0, 0.25, 0, 20, 16); bola.scale.set(1, 1.04, 0.95); cuerpo.add(bola);
  const barriga = esfera(0.14, mat(claro, { flatShading: false }), 0, 0.2, 0.12, 14, 10); barriga.scale.set(1, 1, 0.5); cuerpo.add(barriga);
  // orejitas redondas
  for (const s of [-1, 1]) { const o = esfera(0.06, mat(a.color, { flatShading: false }), s * 0.2, 0.36, 0, 10, 8); o.scale.set(0.6, 1, 1); cuerpo.add(o); cuerpo.add(esfera(0.035, mat(claro, { flatShading: false }), s * 0.225, 0.36, 0.02, 8, 6)); }
  const ojos = [];
  for (const s of [-1, 1]) {
    const ojo = new THREE.Group(); ojo.position.set(s * 0.075, 0.3, 0.175); cuerpo.add(ojo);
    ojo.add(esfera(0.052, mat('#ffffff', { flatShading: false, roughness: 0.3 }), 0, 0, 0, 12, 10));
    ojo.add(esfera(0.033, mat('#1d1830', { flatShading: false, roughness: 0.2 }), 0, -0.004, 0.03, 10, 8));
    ojo.add(esfera(0.011, mat('#ffffff', { flatShading: false }), 0.012, 0.01, 0.06, 6, 4));
    ojos.push(ojo);
  }
  for (const s of [-1, 1]) { const m = esfera(0.034, mat('#ff9aa2', { flatShading: false }), s * 0.13, 0.235, 0.165, 8, 6); m.scale.set(1, 0.6, 0.4); cuerpo.add(m); }
  const boca = malla(new THREE.TorusGeometry(0.026, 0.008, 6, 12, Math.PI), '#1d1830', 0, 0.245, 0.205); boca.rotation.z = Math.PI; cuerpo.add(boca);
  const pies = [];
  for (const s of [-1, 1]) { const p = esfera(0.065, mat(oscuro, { flatShading: false }), s * 0.09, 0.04, 0.03, 10, 8); p.scale.set(1, 0.6, 1.3); g.add(p); pies.push(p); }
  const brazos = [];
  for (const s of [-1, 1]) {
    const pivote = new THREE.Group(); pivote.position.set(s * 0.19, 0.25, 0); cuerpo.add(pivote);
    const mano = esfera(0.05, mat(a.color, { flatShading: false }), s * 0.05, -0.06, 0.02, 10, 8); pivote.add(mano);
    brazos.push(pivote);
  }
  const ban = platano(); ban.position.set(0.3, 0.42, 0.12); ban.scale.setScalar(1.7); ban.visible = false; cuerpo.add(ban);
  const sombrero = gorro(a.gorro, a.color); cuerpo.add(sombrero);
  const avisa = cartel('aviso', { fondo: '#ffd23f', tinta: '#6b4a12' }); avisa.scale.set(0.24, 0.24, 1); avisa.position.set(0, 0.78, 0); avisa.visible = false; g.add(avisa);
  const zetas = [0, 1, 2].map((i) => { const z = cartel('sueño', { fondo: null, tinta: '#fffaf2' }); z.scale.setScalar(0.18); z.visible = false; g.add(z); return z; });
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });

  let parpadeo = 2 + Math.random() * 3;
  const fase = Math.random() * 10;
  const anim = (t, dt, estado) => {
    const tt = t + fase;
    parpadeo -= dt;
    let ojoY = 1;
    if (parpadeo < 0) { ojoY = 0.1; if (parpadeo < -0.12) parpadeo = 2 + Math.random() * 4; }
    cuerpo.position.set(0, 0, 0); cuerpo.rotation.set(0, 0, 0); cuerpo.scale.set(1, 1, 1);
    g.position.set(0, 0, 0); g.rotation.y = 0;
    brazos[0].rotation.set(0, 0, 0); brazos[1].rotation.set(0, 0, 0);
    ban.visible = false; avisa.visible = false; zetas.forEach((z) => (z.visible = false));
    pies.forEach((p) => (p.position.y = 0.04));
    const respira = Math.sin(tt * 2) * 0.015;
    switch (estado) {
      case 'trabaja': {
        const x = Math.sin(tt * 0.9) * 0.32;
        g.position.x = x; g.rotation.y = Math.cos(tt * 0.9) > 0 ? 0.9 : -0.9;
        cuerpo.position.y = Math.abs(Math.sin(tt * 7)) * 0.07;
        pies[0].position.y = 0.04 + Math.max(0, Math.sin(tt * 7)) * 0.05; pies[1].position.y = 0.04 + Math.max(0, -Math.sin(tt * 7)) * 0.05;
        brazos[0].rotation.x = Math.sin(tt * 7) * 0.8; brazos[1].rotation.x = -Math.sin(tt * 7) * 0.8;
        break;
      }
      case 'llama': {
        ban.visible = true; avisa.visible = true;
        const suena = (tt % 1.6) < 0.9;
        brazos[1].rotation.z = 1.7; brazos[1].rotation.x = -0.4;
        ban.rotation.set(0, -0.35, -0.2 + (suena ? Math.sin(tt * 45) * 0.14 : 0));
        ban.position.y = 0.42 + (suena ? Math.sin(tt * 30) * 0.01 : 0);
        brazos[0].rotation.z = -0.4 + Math.sin(tt * 3) * 0.2;
        cuerpo.rotation.z = suena ? Math.sin(tt * 30) * 0.04 : 0;
        cuerpo.position.y = suena ? Math.abs(Math.sin(tt * 12)) * 0.03 : 0;
        ban.userData.pantalla.material.color.setHSL(0.52, 1, suena ? 0.75 : 0.55);
        avisa.position.y = 0.8 + Math.sin(tt * 5) * 0.04; avisa.scale.setScalar(0.24 + (suena ? Math.sin(tt * 20) * 0.015 : 0));
        break;
      }
      case 'hecho': {
        const salto = (tt % 4) < 0.5 ? Math.sin(((tt % 4) / 0.5) * Math.PI) : 0;
        cuerpo.position.y = salto * 0.12 + respira;
        brazos[0].rotation.z = -salto * 2.2; brazos[1].rotation.z = salto * 2.2;
        g.rotation.y = Math.sin(tt * 0.5) * 0.3;
        break;
      }
      case 'espera': {
        g.rotation.y = Math.sin(tt * 0.7) * 0.7;
        cuerpo.position.y = respira; cuerpo.rotation.z = Math.sin(tt * 1.4) * 0.05;
        brazos[0].rotation.z = -0.2; brazos[1].rotation.z = 0.2;
        break;
      }
      case 'duerme': {
        cuerpo.scale.set(1.06, 0.84 + Math.sin(tt * 1.2) * 0.02, 1.06); cuerpo.rotation.z = 0.12; ojoY = 0.08;
        zetas.forEach((z, i) => { const f = (tt * 0.35 + i / 3) % 1; z.visible = true; z.position.set(0.15 + f * 0.25, 0.55 + f * 0.5, 0); z.material.opacity = 1 - f; z.scale.setScalar(0.1 + f * 0.14); });
        break;
      }
      default: { // libre: pasea en círculo
        const ang = tt * 0.25;
        g.position.set(Math.sin(ang) * 0.12, 0, Math.cos(ang) * 0.06);
        g.rotation.y = Math.sin(tt * 0.3) * 0.8;
        cuerpo.position.y = Math.abs(Math.sin(tt * 3)) * 0.02 + respira;
        brazos[0].rotation.x = Math.sin(tt * 3) * 0.3; brazos[1].rotation.x = -Math.sin(tt * 3) * 0.3;
      }
    }
    ojos.forEach((o) => o.scale.set(1, ojoY, 1));
    if (sombrero.userData.gira) sombrero.userData.gira.rotation.y = tt * (estado === 'trabaja' ? 14 : 2);
    if (sombrero.userData.parpadea) sombrero.userData.parpadea.material.emissiveIntensity = Math.sin(tt * 4) > 0 ? 1.4 : 0.2;
  };
  return { grupo: g, anim };
}

// ——— El mundo ———
export function crearMundo(lienzo) {
  const renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.05;
  const escena = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(34, 1, 0.1, 2000);
  const VISTA = V3(0, 0, 62);
  camara.position.copy(VISTA);

  const hemi = new THREE.HemisphereLight('#cfeeff', '#8fcf6a', 1.5); escena.add(hemi);
  const sol = new THREE.DirectionalLight('#fff0d4', 2.6); sol.position.set(-28, 34, 40); escena.add(sol);
  sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -19, right: 19, top: 19, bottom: -19, near: 10, far: 110 }); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.02;
  const contra = new THREE.DirectionalLight('#ffe2c2', 0.7); contra.position.set(30, -10, -30); escena.add(contra);


  const planeta = new THREE.Group(); escena.add(planeta);
  planeta.quaternion.setFromEuler(new THREE.Euler(0.35, -0.4, 0));

  // casillas
  const casillas = hexasfera(FREC);
  semilla = 11;
  for (const c of casillas) {
    const p = c.centro; const n1 = ruido(p.clone().multiplyScalar(1.3)); const n2 = ruido2(p);
    let b = 'hierba';
    if (Math.abs(p.y) > 0.9) b = 'nieve';
    else if (n1 < -0.72) b = 'agua';
    else if (n1 < -0.5) b = 'arena';
    else if (n1 > 1.05) b = 'roca';
    else if (n2 > 0.3) b = 'bosque';
    else if (n2 < -0.45) b = 'campos';
    c.bioma = b;
  }
  // casas: puntos repartidos por la esfera (Fibonacci), en casillas hexagonales lejos entre sí
  const habitantes = [...ACTORES, { id: 'sede', nombre: 'La Lámpara', rol: 'Informe del día', casa: 'lampara' }];
  const ocupadas = new Set();
  const casaDe = {};
  // Las diez paradas de la ruta siguen una espiral para que cada parada quede cerca de la siguiente;
  // la sede corona el polo y Faro y Estrella viven fuera de la ruta.
  const destino = (id) => {
    const i = PASOS.findIndex((p) => PASOS_A_ACTOR[p] === id);
    let y, lon;
    if (i >= 0) { y = 0.5 - i * 0.105; lon = -0.3 + i * 0.62; }
    else if (id === 'sede') { y = 0.78; lon = -1.1; }
    else if (id === 'vigia') { y = -0.86; lon = 2.6; }
    else { y = 0.42; lon = 3.9; }
    const r = Math.sqrt(1 - y * y);
    return V3(Math.cos(lon) * r, y, Math.sin(lon) * r);
  };
  habitantes.forEach((hab, hi) => {
    const objetivo = destino(hab.id);
    let mejor = null; let md = 9;
    for (const c of casillas) {
      if (c.esquinas.length !== 6 || ocupadas.has(c.i)) continue;
      const d = c.centro.distanceTo(objetivo); if (d < md) { md = d; mejor = c; }
    }
    ocupadas.add(mejor.i); mejor.vecinos.forEach((v) => ocupadas.add(v));
    mejor.bioma = 'plaza'; mejor.casa = hab.id;
    for (const v of mejor.vecinos) if (['agua', 'roca', 'nieve'].includes(casillas[v].bioma)) casillas[v].bioma = 'hierba';
    casaDe[hab.id] = mejor;
  });

  // geometría del suelo: una sola malla con colores por vértice
  const pos = []; const col = []; const nor = []; const caraCasilla = [];
  const tmp = V3();
  // cada vértice lleva su normal: el centro mira hacia fuera y los bordes se curvan, como un cojín
  const tri = (a, b, c, color, ref, id, na, nb, nc) => {
    tmp.subVectors(b, a).cross(V3().subVectors(c, a));
    if (tmp.dot(ref) < 0) { [b, c] = [c, b]; [nb, nc] = [nc, nb]; }
    const nf = na ? null : tmp.clone().normalize().multiplyScalar(tmp.dot(ref) < 0 ? -1 : 1);
    [[a, na], [b, nb], [c, nc]].forEach(([v, n]) => { const m = n ?? nf; pos.push(v.x, v.y, v.z); col.push(color.r, color.g, color.b); nor.push(m.x, m.y, m.z); });
    caraCasilla.push(id);
  };
  for (const c of casillas) {
    const bio = BIOMA[c.bioma];
    let h = bio.h;
    if (c.bioma === 'hierba' || c.bioma === 'bosque') h += Math.round((ruido2(c.centro.clone().multiplyScalar(2.3)) + 1) * 0.8) * 0.08;
    if (c.bioma === 'roca') h += Math.round(azar() * 2) * 0.14;
    c.alto = R + h;
    const top = C(bio.c[Math.floor(azar() * bio.c.length)]);
    if (c.bioma !== 'plaza') top.offsetHSL(0, 0, (azar() - 0.5) * 0.035);
    const lado = top.clone().multiplyScalar(0.92).lerp(TIERRA, 0.45);
    const esq = c.esquinas.map((e) => { const d = c.centro.clone().lerp(e, 0.955); return d.multiplyScalar(c.alto / d.dot(c.centro)); });
    const fondo = c.esquinas.map((e) => c.centro.clone().lerp(e, 0.955).normalize().multiplyScalar(R - 1.4));
    const cPlano = c.centro.clone().multiplyScalar(c.alto);
    const bombeo = c.bioma === 'agua' ? 0.015 : 0.07;
    const cTop = cPlano.clone().addScaledVector(c.centro, bombeo);
    const medio = esq.map((e) => cPlano.clone().lerp(e, 0.62).addScaledVector(c.centro, bombeo * 0.72));
    const nCentro = c.centro.clone();
    const nMedio = medio.map((m) => c.centro.clone().add(V3().subVectors(m, cPlano).normalize().multiplyScalar(0.3)).normalize());
    const nEsq = esq.map((e) => c.centro.clone().add(V3().subVectors(e, cPlano).normalize().multiplyScalar(0.9)).normalize());
    c.top = cTop; c.esq = esq;
    for (let k = 0; k < esq.length; k++) {
      const k2 = (k + 1) % esq.length;
      tri(cTop, medio[k], medio[k2], top, c.centro, c.i, nCentro, nMedio[k], nMedio[k2]);
      tri(medio[k], esq[k], esq[k2], top, c.centro, c.i, nMedio[k], nEsq[k], nEsq[k2]);
      tri(medio[k], esq[k2], medio[k2], top, c.centro, c.i, nMedio[k], nEsq[k2], nMedio[k2]);
      const mid = V3().addVectors(esq[k], esq[k2]).multiplyScalar(0.5).sub(cPlano);
      tri(esq[k], fondo[k], fondo[k2], lado, mid, c.i);
      tri(esq[k], fondo[k2], esq[k2], lado, mid, c.i);
    }
  }
  const geoSuelo = new THREE.BufferGeometry();
  geoSuelo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geoSuelo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geoSuelo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  const suelo = new THREE.Mesh(geoSuelo, toon({ vertexColors: true, roughness: 0.9 }));
  suelo.receiveShadow = true; suelo.castShadow = true;
  planeta.add(suelo);
  planeta.add(new THREE.Mesh(new THREE.SphereGeometry(R - 1.2, 48, 32), new THREE.MeshBasicMaterial({ color: '#9a6a45' })));
  // brillo del agua: una lámina clara que respira sobre las casillas de agua
  const aguaMat = new THREE.MeshStandardMaterial({ color: '#bff0ff', transparent: true, opacity: 0.18, roughness: 0.15, metalness: 0 });
  const aguaGeo = []; for (const c of casillas) if (c.bioma === 'agua') { const s = c.esq.map((e) => e.clone().multiplyScalar(1.004)); for (let k = 0; k < s.length; k++) { const t2 = c.top.clone().multiplyScalar(1.004); aguaGeo.push(t2.x, t2.y, t2.z, s[k].x, s[k].y, s[k].z, s[(k + 1) % s.length].x, s[(k + 1) % s.length].y, s[(k + 1) % s.length].z); } }
  const gAgua = new THREE.BufferGeometry(); gAgua.setAttribute('position', new THREE.Float32BufferAttribute(aguaGeo, 3)); gAgua.computeVertexNormals();
  const agua = new THREE.Mesh(gAgua, aguaMat); agua.raycast = () => {}; planeta.add(agua);

  // marco de orientación de cada casilla
  function marco(c, giro = 0) {
    const n = c.centro.clone();
    const ref = Math.abs(n.y) > 0.95 ? V3(1, 0, 0) : Y;
    let f = ref.clone().sub(n.clone().multiplyScalar(ref.dot(n))).normalize().negate(); // «delante» mira hacia el ecuador/sur
    f.applyAxisAngle(n, giro);
    const x = V3().crossVectors(n, f);
    const m = new THREE.Matrix4().makeBasis(x, n, f);
    return { n, f, x, q: new THREE.Quaternion().setFromRotationMatrix(m) };
  }

  // decoración (instanciada)
  const decor = { pino: [], arbol: [], fruta: [], tronco: [], roca: [], flor: [], seta: [], setaGrande: [], nievePino: [] };
  const colocar = (tipo, c, off, escala, giro = 0, color) => {
    const { q } = marco(c);
    const p = c.top.clone().add(off.clone().applyQuaternion(q));
    const qq = q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(Y, giro));
    decor[tipo].push({ m: new THREE.Matrix4().compose(p, qq, V3(escala, escala, escala)), color });
  };
  // árbol redondo con tres frutas
  const arbol = (c, o, s, verde, fruta) => {
    colocar('arbol', c, o, s, azar() * 6, C(verde)); colocar('tronco', c, o, s);
    if (fruta) for (const [fx, fy, fz] of [[0.17, 0.44, 0.12], [-0.15, 0.5, 0.15], [0.02, 0.4, -0.2]]) colocar('fruta', c, o.clone().add(V3(fx, fy, fz).multiplyScalar(s)), s, 0, C(fruta));
  };
  const VERDES = ['#4fb548', '#5cc24f', '#45a843'];
  const FRUTAS = ['#ff9f1c', '#ff6b6b', '#ffd23f', null];
  for (const c of casillas) {
    if (c.casa) continue;
    const cerca = Object.values(casaDe).some((cc) => cc.vecinos.includes(c.i));
    const puntos = (k) => Array.from({ length: k }, () => { const a = azar() * 6.28; const r = 0.15 + azar() * 0.5; return V3(Math.cos(a) * r, 0, Math.sin(a) * r); });
    if (c.bioma === 'bosque') {
      for (const o of puntos(1 + Math.floor(azar() * 2))) { const s = 0.85 + azar() * 0.45; if (azar() < 0.2) { colocar('pino', c, o, s, azar() * 6); colocar('tronco', c, o, s); } else arbol(c, o, s, VERDES[Math.floor(azar() * 3)], FRUTAS[Math.floor(azar() * 4)]); }
    } else if (c.bioma === 'hierba') {
      const r = azar();
      if (!cerca && r < 0.1) arbol(c, puntos(1)[0], 0.85 + azar() * 0.35, VERDES[Math.floor(azar() * 3)], FRUTAS[Math.floor(azar() * 4)]);
      else if (r < 0.42) for (const o of puntos(4)) colocar('flor', c, o, 0.8 + azar() * 0.6, 0, C(['#ffffff', '#ff8fab', '#ffd23f', '#ff6b6b', '#7fd6ff'][Math.floor(azar() * 5)]));
      else if (!cerca && r < 0.47) colocar('setaGrande', c, puntos(1)[0].multiplyScalar(0.4), 1.6 + azar() * 0.9, azar() * 6, C(['#ff6b6b', '#3fc1b0', '#ffb347'][Math.floor(azar() * 3)]));
      else if (r < 0.55) colocar('seta', c, puntos(1)[0], 0.9 + azar() * 0.5);
    } else if (c.bioma === 'campos') {
      for (const o of puntos(6)) colocar('flor', c, o, 0.9 + azar() * 0.7, 0, C(['#ffffff', '#ff8fab', '#ffd23f', '#ffb347'][Math.floor(azar() * 4)]));
      if (!cerca && azar() < 0.18) colocar('setaGrande', c, V3(), 2 + azar(), azar() * 6, C(['#ff6b6b', '#3fc1b0'][Math.floor(azar() * 2)]));
    } else if (c.bioma === 'roca' && azar() < 0.6) colocar('roca', c, puntos(1)[0], 0.8 + azar() * 0.7, azar() * 6);
    else if (c.bioma === 'nieve' && azar() < 0.45) { const o = puntos(1)[0]; colocar('nievePino', c, o, 0.9, azar() * 6); colocar('tronco', c, o, 0.9); }
    else if (c.bioma === 'arena' && azar() < 0.25) colocar('roca', c, puntos(1)[0], 0.5, azar() * 6);
  }
  const alisar = (g) => { g.computeVertexNormals(); return g; };
  const geosDecor = {
    pino: (() => { const g = new THREE.ConeGeometry(0.24, 0.62, 12); g.translate(0, 0.46, 0); return [g, mat('#3f9d4a')]; })(),
    nievePino: (() => { const g = new THREE.ConeGeometry(0.24, 0.62, 12); g.translate(0, 0.46, 0); return [g, mat('#f2f7ff')]; })(),
    arbol: (() => { const g = new THREE.SphereGeometry(0.27, 16, 12); g.scale(1, 0.92, 1); g.translate(0, 0.47, 0); return [g, toon({ roughness: 0.9 })]; })(),
    fruta: (() => { const g = new THREE.SphereGeometry(0.055, 10, 8); return [g, toon({ roughness: 0.5 })]; })(),
    tronco: (() => { const g = new THREE.CylinderGeometry(0.045, 0.06, 0.26, 10); g.translate(0, 0.13, 0); return [g, mat('#9a6b47')]; })(),
    roca: (() => { const g = alisar(new THREE.IcosahedronGeometry(0.2, 1)); g.scale(1, 0.65, 1); g.translate(0, 0.07, 0); return [g, mat('#c7b9a6')]; })(),
    flor: (() => { const g = new THREE.SphereGeometry(0.04, 8, 6); g.translate(0, 0.05, 0); return [g, toon({ roughness: 0.6 })]; })(),
    seta: (() => { const g = new THREE.SphereGeometry(0.1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2); g.translate(0, 0.12, 0); const t = new THREE.CylinderGeometry(0.035, 0.04, 0.12, 10); t.translate(0, 0.06, 0); return [g, mat('#ff6b6b'), t]; })(),
    setaGrande: (() => { const g = new THREE.SphereGeometry(0.2, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(1, 0.75, 1); g.translate(0, 0.34, 0); const t = new THREE.CylinderGeometry(0.06, 0.08, 0.36, 14); t.translate(0, 0.18, 0); return [g, toon({ roughness: 0.6 }), t]; })(),
  };
  const cristales = [];
  for (const [tipo, lista] of Object.entries(decor)) {
    if (!lista.length) continue;
    const [geo, material, extra] = geosDecor[tipo];
    const im = new THREE.InstancedMesh(geo, material, lista.length);
    lista.forEach((d, i) => { im.setMatrixAt(i, d.m); if (d.color) im.setColorAt(i, d.color); });
    im.castShadow = tipo !== 'flor'; im.receiveShadow = true; im.raycast = () => {}; planeta.add(im);
    if (extra) { const im2 = new THREE.InstancedMesh(extra, mat('#fff3dc'), lista.length); lista.forEach((d, i) => im2.setMatrixAt(i, d.m)); im2.castShadow = true; im2.raycast = () => {}; planeta.add(im2); }
  }
  // puntitos blancos de las setas grandes
  if (decor.setaGrande.length) {
    const lunares = []; const m4 = new THREE.Matrix4(); const p = V3(); const qd = new THREE.Quaternion(); const sc = V3();
    for (const d of decor.setaGrande) {
      d.m.decompose(p, qd, sc);
      for (let k = 0; k < 5; k++) { const a = k * 1.26; const local = V3(Math.cos(a) * 0.12, 0.44, Math.sin(a) * 0.12).multiply(sc).applyQuaternion(qd).add(p); lunares.push(new THREE.Matrix4().compose(local, qd, V3(sc.x, sc.y * 0.5, sc.z))); }
    }
    const im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.03, 8, 6), mat('#ffffff'), lunares.length);
    lunares.forEach((m, i) => im.setMatrixAt(i, m)); im.raycast = () => {}; planeta.add(im);
  }

  // casas y monitos
  const casas = {};
  for (const h of habitantes) {
    const c = casaDe[h.id];
    const { n, f, q } = marco(c);
    const g = new THREE.Group(); g.position.copy(c.top); g.quaternion.copy(q);
    const casa = new THREE.Group(); casa.position.z = -0.18; g.add(casa);
    const ctrl = CASAS[h.casa](casa, h) ?? {};
    // farolas
    for (const s of [-1, 1]) {
      const farola = new THREE.Group(); farola.position.set(s * 0.62, 0, 0.42); g.add(farola);
      farola.add(cil(0.018, 0.022, 0.42, 6, '#8a5a3c', 0, 0.21, 0));
      farola.add(malla(new THREE.SphereGeometry(0.05, 10, 8), matVentana, 0, 0.45, 0));
    }
    let mono = null;
    if (h.id !== 'sede') { mono = crearMono(h); mono.grupo.position.set(0, 0, 0); const sitio = new THREE.Group(); sitio.position.set(0.05, 0.02, 0.5); sitio.add(mono.grupo); g.add(sitio); }
    entintar(g, 0.013);
    g.traverse((o) => { o.userData.habitante = h.id; });
    planeta.add(g);
    casas[h.id] = { grupo: g, casilla: c, n, f, q, ctrl, mono, estado: 'libre', escala: 1 };
  }

  // ——— La ruta del día: de casa en casa, en el orden de los pasos ———
  // Tramo hecho: tinta llena. Tramo de ahora: bermellón con puntos que avanzan. Pendiente: puntos blancos.
  const ruta = new THREE.Group(); planeta.add(ruta);
  const geoPunto = new THREE.SphereGeometry(0.09, 10, 8);
  const matTinta = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.35, roughness: 0.6 });
  const matAhora = new THREE.MeshStandardMaterial({ color: '#ff6b4a', emissive: '#ff6b4a', emissiveIntensity: 0.55, roughness: 0.5 });
  const matPend = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.75 });
  const matTenue = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.32, depthWrite: false });
  const matTenueMal = new THREE.MeshBasicMaterial({ color: '#ff6b4a', transparent: true, opacity: 0.45, depthWrite: false });
  const tramos = [];
  for (let i = 0; i < PASOS.length - 1; i++) {
    const a = casas[PASOS_A_ACTOR[PASOS[i]]].casilla, b = casas[PASOS_A_ACTOR[PASOS[i + 1]]].casilla;
    const ang = a.centro.angleTo(b.centro);
    const pts = [];
    // sale del borde de la casilla de una casa y llega al borde de la siguiente, sin cruzar ninguna casa
    const f0 = Math.min(0.3, 1.05 / (ang * R));
    for (let k = 0; k <= 60; k++) {
      const t = f0 + (1 - 2 * f0) * (k / 60);
      const dir = a.centro.clone().multiplyScalar(Math.sin((1 - t) * ang)).add(b.centro.clone().multiplyScalar(Math.sin(t * ang))).normalize();
      const alto = THREE.MathUtils.lerp(a.alto, b.alto, t) + 0.2 + Math.sin(Math.PI * k / 60) * (0.45 + ang * 0.9);
      pts.push(dir.multiplyScalar(alto));
    }
    const curva = new THREE.CatmullRomCurve3(pts);
    const largo = curva.getLength();
    const tinta = new THREE.Mesh(new THREE.TubeGeometry(curva, 80, 0.15, 8), matTinta);
    const tenue = new THREE.Mesh(new THREE.TubeGeometry(curva, 80, 0.07, 6), matTenue);
    const ahora = new THREE.Mesh(new THREE.TubeGeometry(curva, 80, 0.13, 6), matAhora);
    const n = Math.max(6, Math.floor(largo / 0.6));
    const puntos = new THREE.InstancedMesh(geoPunto, matPend, n);
    const m4 = new THREE.Matrix4();
    for (let k = 0; k < n; k++) { m4.makeTranslation(curva.getPointAt((k + 0.5) / n)); puntos.setMatrixAt(k, m4); }
    const viajeros = new THREE.InstancedMesh(geoPunto, matAhora, 4);
    for (const o of [tinta, tenue, ahora, puntos, viajeros]) { o.visible = false; o.raycast = () => {}; ruta.add(o); }
    tramos.push({ curva, tinta, tenue, ahora, puntos, viajeros, estado: 'pendiente' });
  }
  function ponerRuta(estados) {
    tramos.forEach((tr, i) => {
      const e = estados[i + 1] ?? 'pendiente';
      tr.estado = e;
      tr.tinta.visible = e === 'hecho';
      tr.ahora.visible = e === 'ahora';
      tr.viajeros.visible = e === 'ahora';
      tr.puntos.visible = e === 'pendiente' || e === 'mal';
      tr.puntos.material = e === 'mal' ? matAhora : matPend;
      tr.tenue.visible = e === 'pendiente' || e === 'mal'; tr.tenue.material = e === 'mal' ? matTenueMal : matTenue;
    });
  }
  ponerRuta({});

  // nubes
  const nubes = new THREE.Group(); planeta.add(nubes);
  const matNube = toon({ color: '#ffffff', roughness: 1, emissive: '#eaf6ff', emissiveIntensity: 0.25 });
  for (let i = 0; i < 11; i++) {
    const nube = new THREE.Group();
    for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.5 + azar() * 0.45, 18, 14), matNube); b.position.set(k * 0.6 - 0.9, (k === 1 || k === 2 ? 0.25 : 0) + azar() * 0.15, azar() * 0.3); b.castShadow = true; nube.add(b); }
    const dir = V3(azar() * 2 - 1, (azar() * 2 - 1) * 0.7, azar() * 2 - 1).normalize();
    nube.position.copy(dir.multiplyScalar(R + 3.6)); nube.lookAt(0, 0, 0); nube.scale.setScalar(0.7 + azar() * 0.5);
    entintar(nube, 0.07);
    nubes.add(nube);
  }
  // ——— Lo ficticio: un anillo de rocas flotantes y tres islitas en órbita ———
  const anilloRocas = new THREE.Group(); anilloRocas.rotation.set(0.42, 0, -0.28); escena.add(anilloRocas);
  {
    const N = 46; const geo = alisar(new THREE.IcosahedronGeometry(0.5, 1)); geo.scale(1, 0.7, 1);
    const tapa = new THREE.SphereGeometry(0.46, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2.3); tapa.scale(1, 0.45, 1); tapa.translate(0, 0.22, 0);
    const im = new THREE.InstancedMesh(geo, toon({ roughness: 0.9 }), N);
    const imTapa = new THREE.InstancedMesh(tapa, mat('#7bd05a'), N);
    const tonosAnillo = ['#d9b98c', '#e8c99a', '#cfa877'];
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2 + azar() * 0.06; const r = 19 + azar() * 2.4;
      const m = new THREE.Matrix4().compose(V3(Math.cos(a) * r, (azar() - 0.5) * 0.6, Math.sin(a) * r), new THREE.Quaternion().setFromEuler(new THREE.Euler((azar() - 0.5) * 0.3, azar() * 6, (azar() - 0.5) * 0.3)), V3(1, 1, 1).multiplyScalar(0.6 + azar() * 0.9));
      im.setMatrixAt(i, m); im.setColorAt(i, C(tonosAnillo[Math.floor(azar() * tonosAnillo.length)])); imTapa.setMatrixAt(i, m);
    }
    for (const x of [im, imTapa]) { x.raycast = () => {}; anilloRocas.add(x); }
  }
  const islas = [];
  for (let i = 0; i < 3; i++) {
    const orb = new THREE.Group(); orb.rotation.set(0, [0.35, -0.5, 0.15][i], [1.35, -1.25, 1.5][i]); escena.add(orb);
    const isla = new THREE.Group(); isla.position.set(0, 0, 19.5 + i * 1.6); orb.add(isla);
    const roca = new THREE.Mesh(alisar(new THREE.ConeGeometry(1.1, 1.6, 14)), mat('#c49a6c')); roca.rotation.x = Math.PI; roca.position.y = -0.8; isla.add(roca);
    isla.add(cil(1.15, 1.1, 0.28, 18, '#7bd05a', 0, 0.1, 0));
    const t = new THREE.Mesh(new THREE.SphereGeometry(0.45, 14, 12), mat(['#4fb548', '#ff8fab', '#5cc24f'][i])); t.position.set(0.2, 0.85, 0); isla.add(t);
    isla.add(cil(0.07, 0.09, 0.5, 10, '#9a6b47', 0.2, 0.45, 0));
    if (i === 1) { const cascada = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.25, 1.6, 12, 1, true), new THREE.MeshStandardMaterial({ color: '#9fe3ff', transparent: true, opacity: 0.75 })); cascada.position.set(-0.7, -0.7, 0.2); isla.add(cascada); }
    isla.scale.setScalar(0.75 - i * 0.12);
    orb.rotation.order = 'ZYX'; islas.push({ orb, isla, vel: 0.05 + i * 0.025, giro: azar() * 6, r: 19.5 + i * 1.6 });
  }

  // lunita y satélite
  const orbita = new THREE.Group(); escena.add(orbita); orbita.rotation.set(0.5, 0, 0.3);
  const luna = esfera(1.3, mat('#eceae4'), 26, 0, 0, 16, 12); orbita.add(luna);
  for (let i = 0; i < 4; i++) luna.add(esfera(0.28, mat('#d9d4c8'), Math.cos(i * 1.7) * 0.9, Math.sin(i * 2.3) * 0.8, 0.95, 8, 6));
  entintar(luna, 0.04);
  const orbita2 = new THREE.Group(); escena.add(orbita2); orbita2.rotation.set(-0.4, 0, -0.5);
  const sat = new THREE.Group(); sat.position.set(0, 0, 19.5); orbita2.add(sat);
  sat.add(caja(0.5, 0.5, 0.7, '#fffaf2', 0, 0, 0)); sat.add(caja(1.6, 0.03, 0.4, '#8a5a3c', 0, 0, 0));
  const lucecita = esfera(0.09, new THREE.MeshBasicMaterial({ color: '#ff5a7a' }), 0, 0.33, 0, 8, 6); sat.add(lucecita);
  entintar(sat, 0.02);

  // anillos de casilla (pasar y enfocar)
  function anillo(c, dentro, fuera, color, alto = 0.03) {
    const pts = []; const cen = c.top.clone().add(c.centro.clone().multiplyScalar(alto));
    for (let k = 0; k < c.esq.length; k++) {
      const a = c.esq[k].clone().add(c.centro.clone().multiplyScalar(alto)); const b = c.esq[(k + 1) % c.esq.length].clone().add(c.centro.clone().multiplyScalar(alto));
      const ai = cen.clone().lerp(a, dentro), ao = cen.clone().lerp(a, fuera), bi = cen.clone().lerp(b, dentro), bo = cen.clone().lerp(b, fuera);
      pts.push(ai.x, ai.y, ai.z, ao.x, ao.y, ao.z, bo.x, bo.y, bo.z, ai.x, ai.y, ai.z, bo.x, bo.y, bo.z, bi.x, bi.y, bi.z);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false }));
  }
  let anilloPasar = null; let anilloFoco = null;

  // efectos: chispas, confeti, estrellas fugaces
  const efectos = [];
  function chispas(id, colores = ['#ffd23f', '#ffffff', '#7fd6ff'], cantidad = 26, fuerza = 1) {
    const c = casas[id]; if (!c) return;
    const g = new THREE.Group(); c.grupo.add(g); g.position.y = 0.9;
    const piezas = Array.from({ length: cantidad }, (_, i) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.1), new THREE.MeshBasicMaterial({ color: colores[i % colores.length], side: THREE.DoubleSide, transparent: true }));
      g.add(m); return { m, v: V3((Math.random() - 0.5) * 2.4, 1.5 + Math.random() * 2, (Math.random() - 0.5) * 2.4).multiplyScalar(fuerza), r: V3(Math.random() * 9, Math.random() * 9, 0) };
    });
    efectos.push({ vida: 0, max: 2.2, tick(dt) { for (const p of piezas) { p.v.y -= 3.2 * dt; p.m.position.addScaledVector(p.v, dt); p.m.rotation.x += p.r.x * dt; p.m.rotation.y += p.r.y * dt; p.m.material.opacity = 1 - this.vida / this.max; } }, fin() { c.grupo.remove(g); } });
  }
  function estrellaFugaz() {
    const g = new THREE.Mesh(new THREE.CylinderGeometry(0.0, 0.12, 9, 6), new THREE.MeshBasicMaterial({ color: '#fff6d8', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    const desde = V3(-60 + Math.random() * 40, 30 + Math.random() * 15, -40); const dir = V3(1, -0.45, 0.15).normalize();
    g.position.copy(desde); g.quaternion.setFromUnitVectors(Y, dir.clone().negate()); escena.add(g);
    efectos.push({ vida: 0, max: 1.4, tick(dt) { g.position.addScaledVector(dir, 70 * dt); g.material.opacity = Math.sin((this.vida / this.max) * Math.PI); }, fin() { escena.remove(g); } });
  }

  // ——— Control de cámara tipo globo (sin juego: solo mirar) ———
  const estado = { foco: null, transicion: null, distancia: 62, arrastre: null, inercia: V3(), ultimoMov: 0, hueco: { x: 0, y: 0 }, off: { x: 0, y: 0 }, margenDerecho: 0 };
  const qObjetivo = new THREE.Quaternion();
  const alfa = 0.62; // inclinación con la que se mira una casa enfocada
  function qParaCasa(id) {
    const c = casas[id];
    const d = V3(0, Math.sin(alfa), Math.cos(alfa));
    const fp = V3(0, -Math.cos(alfa), Math.sin(alfa));
    const xp = V3().crossVectors(d, fp);
    const destino = new THREE.Matrix4().makeBasis(xp, d, fp);
    const origen = new THREE.Matrix4().makeBasis(V3().crossVectors(c.n, c.f), c.n, c.f);
    return new THREE.Quaternion().setFromRotationMatrix(destino.multiply(origen.invert()));
  }
  const suave = (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
  function irA(id) {
    const c = casas[id]; if (!c) return;
    const qFin = qParaCasa(id);
    const d = V3(0, Math.sin(alfa), Math.cos(alfa));
    const fp = V3(0, -Math.cos(alfa), Math.sin(alfa));
    const punto = d.clone().multiplyScalar(c.casilla.alto).add(d.clone().multiplyScalar(0.7));
    // mirar la casa de frente y un poco desde arriba (52° desde la vertical), como en una maqueta
    const beta = 1.2;
    const posFin = punto.clone().add(d.clone().multiplyScalar(Math.cos(beta)).add(fp.clone().multiplyScalar(Math.sin(beta))).multiplyScalar(7.2 * Math.max(1, 0.8 / camara.aspect)));
    estado.transicion = { t: 0, dur: SIN_VIAJE ? 0.01 : 1.4, q0: planeta.quaternion.clone(), q1: qFin, p0: camara.position.clone(), p1: posFin, m0: estado.mira?.clone() ?? V3(), m1: punto };
    estado.foco = id;
    if (anilloFoco) planeta.remove(anilloFoco);
    anilloFoco = anillo(c.casilla, 0.86, 1.02, '#ffffff', 0.04); planeta.add(anilloFoco);
  }
  function orientar(id) {
    const c = casas[id]; if (!c || estado.foco) return;
    // la parada mira a la cámara, un poco por debajo del centro para que la ruta siguiente quede a la vista
    const d = V3(0, 0.12, 1).normalize(); const fp = V3(0, -1, 0.12).normalize(); const xp = V3().crossVectors(d, fp);
    const destino = new THREE.Matrix4().makeBasis(xp, d, fp);
    const origen = new THREE.Matrix4().makeBasis(V3().crossVectors(c.n, c.f), c.n, c.f);
    const q1 = new THREE.Quaternion().setFromRotationMatrix(destino.multiply(origen.invert()));
    estado.transicion = { t: 0, dur: SIN_VIAJE ? 0.01 : 1.6, q0: planeta.quaternion.clone(), q1, p0: camara.position.clone(), p1: V3(0, 0, estado.distancia), m0: estado.mira.clone(), m1: V3() };
  }
  function volver() {
    if (!estado.foco) return;
    estado.transicion = { t: 0, dur: 1.2, q0: planeta.quaternion.clone(), q1: planeta.quaternion.clone(), p0: camara.position.clone(), p1: V3(0, 0, estado.distancia), m0: estado.mira.clone(), m1: V3() };
    estado.foco = null;
    if (anilloFoco) { planeta.remove(anilloFoco); anilloFoco = null; }
  }
  estado.mira = V3();

  const ray = new THREE.Raycaster(); const ptr = new THREE.Vector2();
  function quien(ev) {
    const r = lienzo.getBoundingClientRect();
    ptr.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camara);
    const objetos = [suelo, ...Object.values(casas).map((c) => c.grupo)];
    const hit = ray.intersectObjects(objetos, true)[0];
    if (!hit) return { habitante: null, casilla: null };
    if (hit.object.userData.habitante) return { habitante: hit.object.userData.habitante, casilla: casas[hit.object.userData.habitante].casilla };
    const casilla = casillas[caraCasilla[hit.faceIndex]];
    return { habitante: casilla?.casa ?? null, casilla };
  }
  let alClicar = () => {}; let alVolver = () => {};
  lienzo.addEventListener('pointerdown', (ev) => { estado.arrastre = { x: ev.clientX, y: ev.clientY, x0: ev.clientX, y0: ev.clientY, t: performance.now() }; lienzo.setPointerCapture(ev.pointerId); });
  lienzo.addEventListener('pointermove', (ev) => {
    if (estado.arrastre) {
      const dx = ev.clientX - estado.arrastre.x, dy = ev.clientY - estado.arrastre.y;
      estado.arrastre.x = ev.clientX; estado.arrastre.y = ev.clientY;
      if (!estado.foco && Math.hypot(ev.clientX - estado.arrastre.x0, ev.clientY - estado.arrastre.y0) > 4) {
        const k = 0.0055 * (estado.distancia / 62);
        girar(dx * k, dy * k); estado.inercia.set(dx * k, dy * k, 0); estado.ultimoMov = performance.now();
      }
      return;
    }
    const { habitante, casilla } = quien(ev);
    lienzo.style.cursor = habitante ? 'pointer' : 'grab';
    if (anilloPasar?.userData.casilla !== casilla?.i) {
      if (anilloPasar) planeta.remove(anilloPasar); anilloPasar = null;
      if (casilla && !estado.foco) { anilloPasar = anillo(casilla, 0.9, 1.0, habitante ? '#ffffff' : '#e8ecff', 0.025); anilloPasar.material.opacity = habitante ? 0.95 : 0.45; anilloPasar.userData.casilla = casilla.i; planeta.add(anilloPasar); }
    }
  });
  lienzo.addEventListener('pointerup', (ev) => {
    const a = estado.arrastre; estado.arrastre = null;
    if (!a) return;
    if (Math.hypot(ev.clientX - a.x0, ev.clientY - a.y0) < 6) {
      const { habitante } = quien(ev);
      if (habitante) alClicar(habitante); else if (estado.foco) alVolver();
    } else if (performance.now() - estado.ultimoMov > 80) estado.inercia.set(0, 0, 0);
  });
  lienzo.addEventListener('wheel', (ev) => {
    ev.preventDefault();
    if (estado.foco) { if (ev.deltaY > 30) alVolver(); return; }
    estado.distancia = Math.min(140, Math.max(32, estado.distancia * (1 + ev.deltaY * 0.001)));
  }, { passive: false });
  function girar(ax, ay) {
    const q = new THREE.Quaternion().setFromAxisAngle(Y, ax).multiply(new THREE.Quaternion().setFromAxisAngle(V3(1, 0, 0), ay));
    planeta.quaternion.premultiply(q);
  }

  function tamaño() {
    const w = lienzo.clientWidth, h = lienzo.clientHeight;
    renderer.setSize(w, h, false); camara.aspect = w / h; camara.updateProjectionMatrix();
    // en vertical (móvil) se aleja lo justo para que el planeta quepa de lado a lado
    const t17 = Math.tan(THREE.MathUtils.degToRad(17));
    if (camara.aspect < 1) estado.distancia = Math.min(130, 33 / (2 * t17 * camara.aspect));
    else {
      // radio en píxeles que cabe entre el centro y la columna derecha (y con aire arriba y abajo)
      const r = Math.max(180, Math.min(w / 2 - estado.margenDerecho - 12, h / 2 - 48));
      estado.distancia = Math.min(140, Math.max(48, (15 * (h / 2)) / (r * t17)));
    }
  }
  addEventListener('resize', tamaño); tamaño();

  // ——— Bucle ———
  let noche = false; let ultimo = performance.now(); let t = 0;
  const pw = V3(); const nw = V3(); const hacia = V3();
  let alEtiquetas = () => {};
  function bucle(ahora) {
    const dt = Math.min(0.05, (ahora - ultimo) / 1000); ultimo = ahora; t += dt;
    // giro lento cuando nadie mira nada
    if (!estado.foco && !estado.transicion && !estado.arrastre) {
      if (estado.inercia.lengthSq() > 1e-7) { girar(estado.inercia.x, estado.inercia.y); estado.inercia.multiplyScalar(0.94); }
      camara.position.lerp(V3(0, 0, estado.distancia), 0.08);
    }
    if (estado.transicion) {
      const tr = estado.transicion; tr.t += dt / tr.dur; const k = suave(Math.min(1, tr.t));
      planeta.quaternion.slerpQuaternions(tr.q0, tr.q1, k);
      camara.position.lerpVectors(tr.p0, tr.p1, k);
      estado.mira.lerpVectors(tr.m0, tr.m1, k);
      if (tr.t >= 1) estado.transicion = null;
    }
    if (estado.foco && !estado.transicion) {
      // respiración suave de la cámara al mirar una casa
      const c = casas[estado.foco];
      camara.position.x += (Math.sin(t * 0.4) * 0.35 - (camara.position.x)) * 0.02;
    }
    camara.lookAt(estado.mira);
    // la casa enfocada se ve en el hueco libre que deja la interfaz (lo marca app.js)
    const objetivoHueco = estado.foco ? estado.hueco : { x: estado.hueco.xLibre ?? 0, y: estado.hueco.y * 0.35 };
    const kOff = SIN_VIAJE ? 1 : 0.08;
    estado.off.x += (objetivoHueco.x - estado.off.x) * kOff; estado.off.y += (objetivoHueco.y - estado.off.y) * kOff;
    if (Math.abs(estado.off.x) + Math.abs(estado.off.y) > 0.5) camara.setViewOffset(lienzo.clientWidth, lienzo.clientHeight, estado.off.x, estado.off.y, lienzo.clientWidth, lienzo.clientHeight);
    else if (camara.view?.enabled) camara.clearViewOffset();

    nubes.rotation.y += dt * 0.012; nubes.rotation.x += dt * 0.004;
    const cerca = !!estado.foco || !!estado.transicion;
    anilloRocas.visible = orbita.visible = orbita2.visible = !estado.foco;
    for (const is of islas) is.orb.visible = !estado.foco;
    for (const nube of nubes.children) { nube.getWorldPosition(pw); nube.visible = !cerca || pw.distanceTo(camara.position) > 7; }
    orbita.rotation.y += dt * 0.05; luna.rotation.y += dt * 0.2;
    anilloRocas.rotation.y += dt * 0.025;
    for (const is of islas) { is.giro += dt * is.vel; is.isla.position.set(Math.sin(is.giro) * is.r, 0, Math.cos(is.giro) * is.r); is.isla.position.y = Math.sin(t * 0.8 + is.vel * 40) * 0.25; is.isla.rotation.y += dt * 0.2; }
    orbita2.rotation.y -= dt * 0.11; sat.rotation.x += dt * 0.5; lucecita.visible = Math.sin(t * 5) > 0;
    aguaMat.opacity = 0.14 + Math.sin(t * 1.2) * 0.08;
    if (anilloFoco) { anilloFoco.material.opacity = 0.6 + Math.sin(t * 4) * 0.35; }

    for (const [id, c] of Object.entries(casas)) {
      c.ctrl.anim?.(t, c.estado, dt, noche);
      c.mono?.anim(t, dt, c.estado);
      // la casa se hincha un poquito al enfocarla
      const objetivo = estado.foco === id ? 1.3 : 1.22;
      c.escala += (objetivo - c.escala) * 0.1; c.grupo.scale.setScalar(c.escala);
    }
    const m4 = new THREE.Matrix4();
    for (const tr of tramos) if (tr.estado === 'ahora') for (let k = 0; k < 4; k++) { m4.makeTranslation(tr.curva.getPointAt(((t * 0.18) + k / 4) % 1)); m4.scale(V3(1.5, 1.5, 1.5)); tr.viajeros.setMatrixAt(k, m4); tr.viajeros.instanceMatrix.needsUpdate = true; }
    for (let i = efectos.length - 1; i >= 0; i--) { const e = efectos[i]; e.vida += dt; e.tick(dt); if (e.vida > e.max) { e.fin(); efectos.splice(i, 1); } }

    renderer.render(escena, camara);

    // etiquetas en pantalla
    const w = lienzo.clientWidth, h = lienzo.clientHeight;
    const lista = [];
    for (const [id, c] of Object.entries(casas)) {
      c.grupo.getWorldPosition(pw);
      nw.copy(c.n).applyQuaternion(planeta.quaternion);
      hacia.subVectors(camara.position, pw).normalize();
      const visible = nw.dot(hacia);
      const arriba = pw.clone().add(nw.clone().multiplyScalar(id === 'sede' ? 2.1 : 1.75));
      arriba.project(camara);
      lista.push({ id, x: (arriba.x * 0.5 + 0.5) * w, y: (-arriba.y * 0.5 + 0.5) * h, visible, distancia: camara.position.distanceTo(pw) });
    }
    alEtiquetas(lista);
    requestAnimationFrame(bucle);
  }
  requestAnimationFrame(bucle);

  return {
    casas,
    al: (f) => { alClicar = f.clicar ?? alClicar; alVolver = f.volver ?? alVolver; alEtiquetas = f.etiquetas ?? alEtiquetas; },
    irA, volver, orientar,
    get foco() { return estado.foco; },
    ponerRuta,
    ponerHueco(x, y, xLibre = 0) { estado.hueco = { x, y, xLibre }; },
    ponerMargen(px) { if (estado.margenDerecho !== px) { estado.margenDerecho = px; tamaño(); } },
    ponerEstados(estados) { for (const [id, e] of Object.entries(estados)) if (casas[id]) casas[id].estado = e.estado === 'parado' ? 'espera' : e.estado; },
    ponerHora(hora) {
      // de día pastel, de noche las ventanas y farolas se encienden
      noche = hora >= 20.5 || hora < 7.5;
      const atardecer = (hora >= 18 && hora < 20.5) || (hora >= 7.5 && hora < 9);
      matVentana.emissiveIntensity = noche ? 1.6 : atardecer ? 0.7 : 0.12;
      hemi.intensity = noche ? 1.05 : 1.5; hemi.color.set(noche ? '#9fb6ff' : '#cfeeff');
      sol.intensity = noche ? 1.4 : 2.6; sol.color.set(noche ? '#c2ceff' : atardecer ? '#ffcfa0' : '#fff0d4');
      contra.intensity = noche ? 0.9 : 0.7;
    },
    lanzarCohete() { casas.cartero?.ctrl.lanzar?.(); chispas('cartero', ['#ffb347', '#ffffff', '#ff7b9c'], 18, 0.7); },
    chispas, estrellaFugaz,
    confeti() { chispas('sede', ['#ff6b6b', '#ffd23f', '#7bd05a', '#4aa3ff', '#ff8fab', '#ffffff'], 80, 1.3); },
  };
}
