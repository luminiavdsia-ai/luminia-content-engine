// Monturas que se transforman unas en otras: misma malla, distinta forma.
import * as THREE from 'three';
import { crearGafas, estudio, FORMAS, mezclar } from './gafas.js';
const ORDEN = ['redonda', 'cuadrada', 'panto', 'media'];
export function crearMonturas(lienzo, est) {
  const r = new THREE.WebGLRenderer({ canvas: lienzo, alpha: true, antialias: true });
  r.setPixelRatio(Math.min(devicePixelRatio, 1.5)); r.toneMapping = THREE.NeutralToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  const esc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(20, 1, 1, 200); esc.environment = estudio(r, 0x9a9e9f);
  const acetato = new THREE.MeshPhysicalMaterial({ color: 0x0d0e0e, roughness: .2, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: .8 });
  const lente = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .1, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: .6, transparent: true, opacity: .55 });
  const g = crearGafas({ acetato, lente }); esc.add(g.grupo);
  const pared = new THREE.Mesh(new THREE.PlaneGeometry(200, 120), new THREE.ShadowMaterial({ opacity: .17, depthWrite: false })); pared.position.z = -11; pared.receiveShadow = true; esc.add(pared);
  const sol = new THREE.DirectionalLight(0xffffff, 1.7); sol.position.set(-10, 20, 30); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.radius = 9; sol.shadow.bias = -.0006;
  Object.assign(sol.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 80 }); esc.add(sol, new THREE.AmbientLight(0xffffff, .3));
  let an = 0, al = 0, medida;
  return {
    medida: () => medida,
    dibujar() {
      const w = lienzo.clientWidth, h = lienzo.clientHeight; if (!w || !h) return;
      if (w !== an || h !== al) { an = w; al = h; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
      const i = Math.min(2, Math.floor(est.f)), f = mezclar(FORMAS[ORDEN[i]], FORMAS[ORDEN[i + 1]], est.f - i);
      g.forma(f); medida = { calibre: f.a * 20, puente: f.puente * 10, varilla: 145 };
      g.grupo.rotation.set(est.rx, est.ry, 0); g.grupo.position.y = est.y;
      cam.position.z = est.ancho / (2 * Math.tan(cam.fov * Math.PI / 360) * cam.aspect); r.render(esc, cam);
    },
  };
}
