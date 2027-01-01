// Escena del hero: la cinta métrica sale de las gafas. 1 unidad = 1 cm real de la cinta impresa.
// El gancho está en el cero. Lo que marca la cinta al entrar en la lente es la distancia de lectura.
import * as THREE from 'three';
import { crearGafas, estudio, FORMAS } from './gafas.js';

export const LARGO = 100, ANCHO = 4;
const AMARILLO = '#FFCB05', NEGRO = '#111212', TROZOS = 4, NL = 420, NW = 12;
// palabra impresa: [texto, desde, hasta]
const IMPRESO = [['dospams', 1.1, 15.6], ['aguja', 17.1, 24.7], ['móvil', 27, 32.7], ['carta', 33.9, 39.7], ['dos palmos', 41.6, 48.6], ['pantalla', 50.2, 61.7], ['partitura', 66, 79.7]];
const FUENTE = (w, px) => `${w} ${px}px "Pathway Extreme"`;

function imprimir(px) {
  return [...Array(TROZOS)].map((_, k) => {
    const cm = LARGO / TROZOS, x0 = k * cm, c = document.createElement('canvas'); c.width = Math.round(cm * px); c.height = Math.round(ANCHO * px);
    const g = c.getContext('2d'); g.scale(px, px); g.translate(-x0, 0);
    g.fillStyle = AMARILLO; g.fillRect(x0, 0, cm, ANCHO); g.fillStyle = NEGRO;
    for (let m = Math.floor(x0 * 10) - 5; m <= (x0 + cm) * 10 + 5; m++) {
      const diez = m % 10 === 0, cinco = m % 5 === 0;
      g.fillRect(m / 10 - (diez ? .02 : .012), 0, diez ? .04 : .024, diez ? .8 : cinco ? .46 : .3);
    }
    g.textBaseline = 'alphabetic'; g.textAlign = 'right';
    const num = (t, x, y, w, s) => { g.save(); g.translate(x, y); g.scale(s / 100, s / 100); g.font = FUENTE(w, 100); g.fillText(t, 0, 0); g.restore(); };
    for (let n = Math.floor(x0) - 1; n <= x0 + cm + 1; n++) {
      if (n < 1) continue;
      if (n % 10 === 0) { g.fillRect(n - .86, .3, .86, .6); g.fillStyle = AMARILLO; num(String(n), n - .09, .78, 800, .5); g.fillStyle = NEGRO; } else num(String(n), n - .08, .76, 600, .42);
    }
    // escala inferior: dioptrías que pide esa distancia (100 / cm)
    for (const d of [10, 8, 7, 6, 5, 4.5, 4, 3.5, 3.25, 3, 2.75, 2.5, 2.25, 2, 1.75, 1.5, 1.25, 1.1]) {
      const x = 100 / d; g.fillRect(x - .02, ANCHO - .5, .04, .5); num(d.toFixed(2).replace('.', ',').replace(/0$/, '') + ' D', x - .09, ANCHO - .13, 600, .32);
    }
    g.textAlign = 'left';
    for (const [t, a, b] of IMPRESO) {
      if (b < x0 - 1 || a > x0 + cm + 1) continue;
      g.save(); g.font = FUENTE(800, 100); g.fontStretch = 'normal'; g.letterSpacing = '-3px';
      const m = g.measureText(t), w = m.actualBoundingBoxRight + m.actualBoundingBoxLeft, alto = /dos p/.test(t) ? 1.15 : t === 'móvil' ? 1.62 : 1.86;
      // el cuerpo llena la franja central; el ancho lo mandan los centímetros
      const sy = alto / 74, sx = (b - a) / w; g.translate(a + m.actualBoundingBoxLeft * sx, 3.04 - (/[pjg]/.test(t) ? .16 : 0) - (alto < 2 ? .3 : 0)); g.scale(sx, Math.min(sy, sx * 1.35)); g.fillText(t, 0, 0); g.restore();
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
  });
}

export function crearCinta(lienzo, est, movil) {
  const r = new THREE.WebGLRenderer({ canvas: lienzo, alpha: true, antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio, 1.5)); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.06;
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  const esc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, 1, 300);
  esc.environment = estudio(r);

  const grupo = new THREE.Group(); esc.add(grupo);
  const acetato = new THREE.MeshPhysicalMaterial({ color: 0x0d0e0e, roughness: .2, clearcoat: 1, clearcoatRoughness: .06, envMapIntensity: .75 });
  const lente = new THREE.MeshPhysicalMaterial({ color: 0xf2f4f4, roughness: .12, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: .55 });
  const gaf = crearGafas({ acetato, lente }); const med = gaf.forma(FORMAS.redonda);
  const portagafas = new THREE.Group(); portagafas.add(gaf.grupo); grupo.add(portagafas);
  gaf.grupo.rotation.y = -Math.PI / 2; // miran hacia -x, donde está el gancho

  // ranura de la lente por la que entra la cinta
  const gr = new THREE.Shape(); for (let j = 0; j <= 40; j++) { const k = j <= 20 ? j / 10 - 1 : 1 - (j - 21) / 9.5, t = k * (ANCHO / 2 + .09), e = .42 * (k * k - .33) + (j <= 20 ? -.11 : .11); j ? gr.lineTo(t, e) : gr.moveTo(t, e); }
  const ranura = new THREE.Mesh(new THREE.ShapeGeometry(gr), new THREE.MeshBasicMaterial({ color: 0x050505, side: THREE.DoubleSide })); grupo.add(ranura);

  // cinta
  const geo = new THREE.BufferGeometry(), N = (NL + 1) * (NW + 1);
  const pos = new Float32Array(N * 3), nor = new Float32Array(N * 3), uv = new Float32Array(N * 2);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  const idx = []; for (let i = 0; i < NL; i++) for (let j = 0; j < NW; j++) { const a = i * (NW + 1) + j, b = a + NW + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  geo.setIndex(idx);
  const texs = imprimir(Math.min(movil ? 110 : 150, r.capabilities.maxTextureSize / (LARGO / TROZOS)));
  const mat = new THREE.MeshPhysicalMaterial({ roughness: .42, clearcoat: .55, clearcoatRoughness: .22, envMapIntensity: .55, side: THREE.DoubleSide });
  // un solo material que lee de cuatro texturas, para que la cinta sea una malla continua
  mat.onBeforeCompile = (s) => {
    texs.forEach((t, i) => { s.uniforms['imp' + i] = { value: t }; });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vImp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvImp = uv;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vImp;\n${texs.map((_, i) => `uniform sampler2D imp${i};`).join('\n')}`)
      .replace('#include <map_fragment>', `float q = vImp.x * 4.; vec2 dx = dFdx(vec2(q, vImp.y)), dy = dFdy(vec2(q, vImp.y)); vec2 w = vec2(fract(q), vImp.y); vec4 im;
      if (q < 1.) im = textureGrad(imp0, w, dx, dy); else if (q < 2.) im = textureGrad(imp1, w, dx, dy); else if (q < 3.) im = textureGrad(imp2, w, dx, dy); else im = textureGrad(imp3, w, dx, dy);
      if (!gl_FrontFacing) im.rgb = vec3(.62, .46, .02); diffuseColor *= im;`);
  };
  const cinta = new THREE.Mesh(geo, mat); cinta.castShadow = cinta.receiveShadow = true; cinta.frustumCulled = false; grupo.add(cinta);

  // gancho de acero
  const acero = new THREE.MeshStandardMaterial({ color: 0xe6e9ea, metalness: .55, roughness: .36 });
  const gancho = new THREE.Group(); grupo.add(gancho);
  const placa = new THREE.Shape(); { const a = 1.5, b = .95, q = .2; placa.moveTo(0, -a); placa.lineTo(b - q, -a * .8); placa.quadraticCurveTo(b, -a * .78, b, -a * .55); placa.lineTo(b, a * .55); placa.quadraticCurveTo(b, a * .78, b - q, a * .8); placa.lineTo(0, a); placa.closePath(); }
  const ho = new THREE.Mesh(new THREE.ExtrudeGeometry(placa, { depth: .06, bevelSize: .02, bevelThickness: .02, bevelSegments: 2 }), acero);
  const una = new THREE.Mesh(new THREE.BoxGeometry(.1, 3.3, .95), acero); una.position.set(-.05, 0, -.36);
  ho.castShadow = una.castShadow = true; gancho.add(ho, una);
  for (const y of [-.62, .62]) for (const x of [.5]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.17, 20, 12), acero); e.scale.z = .45; e.position.set(x, y, .09); gancho.add(e); }

  // pared que solo recibe sombra
  const pared = new THREE.Mesh(new THREE.PlaneGeometry(200, 120), new THREE.ShadowMaterial({ opacity: .2, depthWrite: false })); pared.position.z = -7.5; pared.receiveShadow = true; pared.renderOrder = -1; esc.add(pared);
  const sol = new THREE.DirectionalLight(0xffffff, 1.9); sol.position.set(-9, 22, 26); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.radius = 7; sol.shadow.bias = -.0006; sol.shadow.normalBias = .03;
  Object.assign(sol.shadow.camera, { left: -26, right: 26, top: 18, bottom: -18, near: 1, far: 80 }); esc.add(sol, new THREE.AmbientLight(0xffffff, .35));

  const X = new THREE.Vector3(), W = new THREE.Vector3(), B = new THREE.Vector3(), M = new THREE.Matrix4(), F = new THREE.Vector3();
  let an = 0, al = 0;
  function dibujar() {
    const w = lienzo.clientWidth, h = lienzo.clientHeight; if (!w || !h) return;
    if (w !== an || h !== al) { an = w; al = h; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    const L = est.L * est.intro, { G, roll, comba, ola, fase, foco, dist, yaw, pitch, ox, oy, gira } = est;
    portagafas.position.set(G, 0, 0); portagafas.rotation.y = gira;
    // la cinta sale de la lente del fondo; la otra queda entera a la vista
    const z0 = -med.cx; W.set(0, Math.cos(roll), -Math.sin(roll)); B.set(0, Math.sin(roll), Math.cos(roll));
    ranura.position.set(G - .3, 0, z0); M.makeBasis(W, B, F.set(1, 0, 0)); ranura.quaternion.setFromRotationMatrix(M); ranura.visible = cinta.visible = gancho.visible = L > .25;
    // de la lente al gancho, integrando la curvatura
    let x = G - .1, b = 0, ang = 0; const ds = Math.max(L, .01) / NL;
    for (let i = 0; i <= NL; i++) {
      const s = L - i * ds, d = i * ds, u = i / NL; // s: centímetro impreso · d: distancia a la lente
      const curva = comba * Math.sin(Math.PI * u) + ola * u * u * Math.sin(d * .42 - fase);
      const c = Math.cos(ang), n = Math.sin(ang), hueco = .42 / (1 + Math.abs(curva) * 14);
      for (let j = 0; j <= NW; j++) {
        const v = j / NW * 2 - 1, k = i * (NW + 1) + j, t = v * ANCHO / 2, e = hueco * (v * v - .33), nv = -hueco * 2 * v / (ANCHO / 2);
        // dirección de la cara impresa en este punto
        const nx = -n, nb = c;
        pos[k * 3] = x + nx * e; pos[k * 3 + 1] = W.y * t + B.y * (b + nb * e); pos[k * 3 + 2] = z0 + W.z * t + B.z * (b + nb * e);
        const q = 1 / Math.hypot(1, nv); nor[k * 3] = nx * q; nor[k * 3 + 1] = (B.y * nb + W.y * nv) * q; nor[k * 3 + 2] = (B.z * nb + W.z * nv) * q;
        uv[k * 2] = Math.min(.9999, Math.max(.00001, s / LARGO)); uv[k * 2 + 1] = .5 + v / 2;
      }
      if (i < NL) { ang += curva * ds; x -= Math.cos(ang) * ds; b -= Math.sin(ang) * ds; }
    }
    for (const a of Object.values(geo.attributes)) a.needsUpdate = true;
    // gancho en el extremo libre
    const cx = Math.cos(ang), sn = Math.sin(ang);
    X.set(cx, B.y * sn, B.z * sn); F.set(-sn, B.y * cx, B.z * cx);
    M.makeBasis(X, W, F); gancho.quaternion.setFromRotationMatrix(M); gancho.position.set(x - sn * .0, B.y * b, z0 + B.z * b).addScaledVector(F, .02);

    grupo.rotation.set(pitch, yaw, 0, 'XYZ'); grupo.position.set(0, 0, 0); grupo.updateMatrixWorld();
    const f = new THREE.Vector3(foco, 0, z0 * (1 - est.centro)).applyMatrix4(grupo.matrixWorld);
    // en vertical el ancho manda: dist es lo que cabe a lo ancho, en centímetros
    const D = dist / (2 * Math.tan(cam.fov * Math.PI / 360) * cam.aspect), alto = dist / cam.aspect;
    grupo.position.set(-f.x + ox * dist / 2, -f.y + oy * alto / 2, -f.z); cam.position.set(0, 0, D);
    r.render(esc, cam);
  }
  return { dibujar, r };
}
