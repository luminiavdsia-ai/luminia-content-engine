// Barra y discos de Perpalo en three.js. Todo está dibujado con código, sin modelos externos.
// El eje de la barra es X; el hombro de la manga está en x = 0 y los discos entran desde +X.
import * as THREE from "/node_modules/three/build/three.module.js";

export const DISCOS = [
  { kg: "15", r: 2.25, g: 0.5, color: "#D6361E", letra: "#FFF3EA", banda: 0.4 },
  { kg: "10", r: 1.85, g: 0.45, color: "#F3B63F", letra: "#23152A", banda: 0.43 },
  { kg: "5", r: 1.42, g: 0.36, color: "#1F5B3F", letra: "#EAF3EC", banda: 0.37 },
  { kg: "2,5", r: 1.05, g: 0.28, color: "#23152A", letra: "#BFD9EA", banda: 0.29 },
  { kg: "1,25", r: 0.76, g: 0.22, color: "#F6F8F7", letra: "#23152A", banda: 0.3 },
];
let x0 = 0;
for (const d of DISCOS) { d.x = x0; x0 += d.g + 0.012; }
export const FIN_DISCOS = x0;

function texto(ctx, s, R, tam, desde, paso) {
  ctx.font = `${tam}px Boldonse`; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
  let a = desde;
  for (const c of s) {
    const w = (ctx.measureText(c).width + paso) / R;
    ctx.save(); ctx.rotate(a + w / 2); ctx.translate(0, -R); ctx.fillText(c, 0, 0); ctx.restore();
    a += w;
  }
}
const largo = (ctx, s, R, tam, paso) => { ctx.font = `${tam}px Boldonse`; let t = 0; for (const c of s) t += (ctx.measureText(c).width + paso) / R; return t; };

function cara(d, relieve, lado) {
  const c = document.createElement("canvas"); c.width = c.height = lado;
  const x = c.getContext("2d"); const u = lado / 2 / (d.r * 1.02);
  x.fillStyle = relieve ? "#000" : d.color; x.fillRect(0, 0, lado, lado);
  x.translate(lado / 2, lado / 2);
  if (relieve) x.filter = `blur(${lado / 700}px)`;
  x.fillStyle = x.strokeStyle = relieve ? "#fff" : d.letra;
  // Banda exterior: es la parte que queda a la vista cuando los discos están juntos
  const tam = d.banda * 0.4 * u, R = (d.r - d.banda * 0.72) * u, paso = tam * 0.1;
  const frase = d.r > 1.2 ? ["Perpalo", `${d.kg} kg`, "Almería", `${d.kg} kg`] : ["Perpalo", `${d.kg} kg`];
  frase.forEach((f, i) => { const l = largo(x, f, R, tam, paso); texto(x, f, R, tam, (i / frase.length) * Math.PI * 2 - l / 2, paso); });
  return c;
}

function geoDisco(d) {
  const { r, g } = d, b = Math.min(0.07, g * 0.2), dentro = r - d.banda - 0.02, h = 0.05;
  const p = [];
  const v = (a, z) => p.push(new THREE.Vector2(a, z));
  v(0.27, 0.03); v(0.42, 0.03); v(0.44, h + 0.03); v(dentro - 0.05, h + 0.03); v(dentro, 0.0);
  v(r - b, 0);
  for (let i = 1; i <= 6; i++) { const a = (i / 6) * Math.PI / 2; v(r - b + Math.sin(a) * b, b - Math.cos(a) * b); }
  for (let i = 0; i <= 6; i++) { const a = (i / 6) * Math.PI / 2; v(r - b + Math.cos(a) * b, g - b + Math.sin(a) * b); }
  v(dentro, g); v(dentro - 0.05, g - h - 0.03);
  if (dentro - 0.05 > 0.5) v(0.46, g - h - 0.03);
  v(0.44, g - 0.01); v(0.27, g - 0.01); v(0.27, 0.03);
  const geo = new THREE.LatheGeometry(p, 128).toNonIndexed();
  geo.computeVertexNormals();
  // normales suaves alrededor del eje, aristas vivas en el perfil
  const pos = geo.attributes.position, nor = geo.attributes.normal, uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const X = pos.getX(i), Z = pos.getZ(i), rad = Math.hypot(X, Z) || 1;
    const t = Math.floor(i / 3) * 3;
    let nr = 0, ny = 0;
    for (let k = 0; k < 3; k++) { const a = pos.getX(t + k), c = pos.getZ(t + k), q = Math.hypot(a, c) || 1; nr += (nor.getX(t + k) * a + nor.getZ(t + k) * c) / q / 3; ny += nor.getY(t + k) / 3; }
    const l = Math.hypot(nr, ny) || 1;
    nor.setXYZ(i, (nr / l) * (X / rad), ny / l, (nr / l) * (Z / rad));
    uv.setXY(i, 0.5 + X / (r * 2.04), 0.5 - Z / (r * 2.04));
  }
  return geo;
}

export function entorno(render) {
  const s = new THREE.Scene(); s.background = new THREE.Color(0x9fb4c2);
  const caja = (x, y, z, w, h, i, c = 0xffffff) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  caja(0, 9, 2, 12, 7, 5.5); caja(9, 3, 6, 4, 9, 4); caja(-9, 2, 5, 3, 10, 2.2, 0xdff0ff); caja(4, -8, 0, 14, 8, 0.35, 0x7a5a4a); caja(10, -1, -5, 3, 8, 2.5); caja(7, -3, 7, 9, 2.5, 0.12, 0x23152a); caja(-6, 5, 7, 5, 2, 0.1, 0x23152a); caja(6, 7, -3, 5, 2, 0.15, 0x23152a);
  const pm = new THREE.PMREMGenerator(render); const t = pm.fromScene(s, 0.035).texture; pm.dispose(); return t;
}

export function crearBarra({ lado = 1024, aniso = 8, doble = false, medio = 6.6 } = {}) {
  const grupo = new THREE.Group();
  const acero = new THREE.MeshStandardMaterial({ color: 0xe6e8ea, metalness: 1, roughness: 0.2 });
  const mate = new THREE.MeshStandardMaterial({ color: 0x8d9296, metalness: 1, roughness: 0.42 });
  const cil = (r, l, x, mat, r2 = r) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, l, 64), mat); m.rotation.z = -Math.PI / 2; m.position.x = x + l / 2; m.castShadow = m.receiveShadow = true; return m; };
  // moleteado del agarre
  const mk = document.createElement("canvas"); mk.width = mk.height = 64; { const x = mk.getContext("2d"); x.fillStyle = "#888"; x.fillRect(0, 0, 64, 64); x.strokeStyle = "#111"; x.lineWidth = 7; for (const s of [1, -1]) for (let i = -64; i <= 128; i += 32) { x.beginPath(); x.moveTo(i, s > 0 ? 0 : 64); x.lineTo(i + 64, s > 0 ? 64 : 0); x.stroke(); } }
  const tk = new THREE.CanvasTexture(mk); tk.wrapS = tk.wrapT = THREE.RepeatWrapping; tk.repeat.set(12, 60); tk.anisotropy = aniso;
  const moleta = new THREE.MeshStandardMaterial({ color: 0xaeb4b8, metalness: 1, roughness: 0.4, bumpMap: tk, bumpScale: 1.5 });

  const extremo = (conTextura) => {
    const g = new THREE.Group();
    g.add(cil(0.4, 0.2, -0.22, acero), cil(0.33, 0.12, -0.34, mate));
    const manga = cil(0.25, 2.72, -0.02, acero); g.add(manga);
    const tapa = cil(0.25, 0.05, 2.7, acero, 0.2); g.add(tapa);
    // ranuras de la manga
    for (let i = 0; i < 14; i++) g.add(cil(0.2525, 0.012, 0.2 + i * 0.17, mate));
    const boton = new THREE.Mesh(new THREE.CircleGeometry(0.17, 64), new THREE.MeshBasicMaterial({ color: "#D6361E" }));
    boton.rotation.y = Math.PI / 2; boton.position.x = 2.7525; g.add(boton);
    const discos = DISCOS.map((d) => {
      const map = new THREE.CanvasTexture(cara(d, false, lado)); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = aniso;
      const bump = new THREE.CanvasTexture(cara(d, true, lado)); bump.anisotropy = aniso;
      const mat = new THREE.MeshStandardMaterial({ map, bumpMap: bump, bumpScale: 5, roughness: 0.46, metalness: 0, envMapIntensity: 0.95 });
      const m = new THREE.Mesh(geoDisco(d), mat); m.castShadow = m.receiveShadow = true;
      const eje = new THREE.Group(); m.rotation.set(0, 0, -Math.PI / 2); // Y del torno → X
      const buje = cil(0.36, 0.02, d.g - 0.022, acero); buje.geometry.dispose(); buje.geometry = new THREE.RingGeometry(0.262, 0.42, 64); buje.rotation.set(0, Math.PI / 2, 0); buje.position.x = d.g + 0.001;
      eje.add(m, buje); eje.position.x = d.x; g.add(eje); return eje;
    });
    // cierre de aluminio
    const cierre = new THREE.Group();
    const col = new THREE.MeshStandardMaterial({ color: "#D6361E", roughness: 0.34, metalness: 0.35 });
    const aro = new THREE.Mesh(new THREE.LatheGeometry([[0.26, 0], [0.4, 0], [0.43, 0.03], [0.43, 0.27], [0.4, 0.3], [0.26, 0.3], [0.26, 0]].map((q) => new THREE.Vector2(...q)), 96), col);
    aro.rotation.z = -Math.PI / 2; aro.castShadow = true; cierre.add(aro);
    const leva = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.5), acero); leva.position.set(0.15, 0.46, 0.05); leva.castShadow = true; cierre.add(leva);
    cierre.position.x = FIN_DISCOS + 0.02; g.add(cierre);
    return { g, discos, cierre };
  };
  const der = extremo(); grupo.add(der.g);
  grupo.add(cil(0.14, medio, -medio - 0.3, moleta));
  if (doble) { const izq = extremo(); izq.g.rotation.y = Math.PI; izq.g.position.x = -medio - 0.6; grupo.add(izq.g); grupo.position.x = 0; }
  return { grupo, discos: der.discos, cierre: der.cierre };
}
export { THREE };
