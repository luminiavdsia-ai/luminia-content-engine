// Ticket de papel térmico: una tira que no se estira, doblada por su curvatura y dibujada con WebGL.
// Todo depende de `estado` (que mueve el scroll); no hay movimiento por tiempo.
import * as THREE from 'three';

export const CAMBIOS = [
  ['GALLETAS TOSTADAS', '1,85', 'PAN + TOMATE', '2,10'],
  ['YOGUR SABOR FRESA X8', '2,40', 'YOGUR NATURAL X8', '1,70'],
  ['PIZZA CONGELADA X2', '5,90', 'LENTEJAS BOTE X2', '1,96'],
  ['NUGGETS POLLO 1 KG', '6,25', 'BOCARTES 1/2 KG', '4,50'],
  ['REFRESCO COLA 2 L', '1,95', 'SIFON + LIMONES', '1,60'],
];
const C = CAMBIOS.map((c) => c.slice(0, 2));
const RENGLONES = [
  ['LECHE ENTERA X6', '5,70'], ['HUEVOS CAMPERAS 12', '3,95'], ['CAFE MOLIDO', '3,60'], C[0], ['ARROZ REDONDO 1 KG', '1,45'],
  ['TOMATE FRITO X3', '2,25'], ['MANZANA REINETA', '2,87'], C[1], ['SOBAOS PASIEGOS X6', '3,10'], ['ATUN CLARO X6', '5,49'],
  ['PATATAS 3 KG', '3,30'], ['CEBOLLA', '1,12'], C[2], ['PLATANO', '2,04'], ['MACARRONES X2', '1,90'],
  ['ACEITE OLIVA VIRGEN', '7,85'], C[3], ['QUESO DE NATA', '6,40'], ['ZANAHORIA', '0,95'], ['PIMIENTO VERDE', '1,38'],
  ['CHOCOLATE NEGRO', '1,75'], C[4], ['GARBANZOS 1 KG', '2,15'], ['PAN DE MOLDE', '1,60'], ['MANTEQUILLA', '2,95'],
];
const AN = 2048, AL = 8192, PASO = 150, LARGO = AL / AN;
const Y0 = 1500; // primer renglón
const yDe = (i) => Y0 + i * PASO;
const filas = C.map((c) => yDe(RENGLONES.indexOf(c)));
export const sDe = (y) => y / AN;
export const FOCOS = filas.map(sDe);
const yFin = yDe(RENGLONES.length);
export const RESUMEN = sDe(yFin + 420);
export const BLANCO = sDe(AL - 620);

function lienzos(k) {
  const a = document.createElement('canvas'); a.width = AN * k; a.height = AL * k;
  const c = a.getContext('2d'); c.scale(k, k);
  c.fillStyle = '#fff'; c.fillRect(0, 0, AN, AL); c.fillStyle = '#000'; c.textBaseline = 'middle';
  const mono = (x, px, py, al = 'left', t = 106) => { c.font = `600 ${t}px "Sometype Mono"`; c.textAlign = al; c.fillText(x, px, py); };
  const raya = (y) => mono('-'.repeat(28), AN / 2, y, 'center');
  c.textAlign = 'center'; c.font = '560px "Special Gothic Condensed One"'; c.fillText('Renglo', AN / 2, 510);
  mono('DIETISTAS-NUTRICIONISTAS', AN / 2, 900, 'center'); mono('SANTANDER', AN / 2, 1050, 'center');
  mono('TU COMPRA', 130, 1320); mono('ABRIL', AN - 130, 1320, 'right'); raya(1200); raya(1420);
  RENGLONES.forEach(([n, p], i) => { mono(n, 130, yDe(i) + 20); mono(p, AN - 130, yDe(i) + 20, 'right'); });
  raya(yFin + 20);
  mono('RENGLONES', 130, yFin + 170); mono(String(RENGLONES.length), AN - 130, yFin + 170, 'right');
  mono('SE QUEDAN', 130, yFin + 320); mono(String(RENGLONES.length - 5), AN - 130, yFin + 320, 'right');
  c.font = '400px "Special Gothic Condensed One"'; c.textAlign = 'left'; c.fillText('Cambian', 120, yFin + 620); c.textAlign = 'right'; c.fillText('5', AN - 130, yFin + 620);
  // el cabezal térmico deja calles algo más claras
  for (const [x, w, o] of [[388, 5, .5], [1213, 3, .6], [1604, 7, .35]]) { c.fillStyle = `rgba(255,255,255,${o})`; c.fillRect(x, 0, w, AL); }
  const b = document.createElement('canvas'); b.width = AN * k; b.height = PASO * 5 * k;
  const d = b.getContext('2d'); d.scale(k, k); d.fillStyle = '#fff'; d.fillRect(0, 0, AN, PASO * 5); d.fillStyle = '#000'; d.textBaseline = 'middle'; d.font = '700 106px "Sometype Mono"';
  CAMBIOS.forEach(([, , n, p], i) => { const y = (i + .5) * PASO; d.textAlign = 'left'; d.fillText(n, 130, y); d.textAlign = 'right'; d.fillText(p, AN - 130, y); });
  return [a, b];
}

export function crearTicket(lienzo, estado, movil) {
  const r = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true });
  r.setClearColor(0, 0); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  const escena = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, 1, .05, 40);
  const tex = lienzos(movil ? .5 : 1).map((c) => { const t = new THREE.CanvasTexture(c); t.anisotropy = Math.min(8, r.capabilities.getMaxAnisotropy()); return t; });

  const N = 420, M = 10, geo = new THREE.BufferGeometry();
  const pos = new Float32Array((N + 1) * (M + 1) * 3), nor = new Float32Array(pos.length), uv = new Float32Array((N + 1) * (M + 1) * 2), ind = [];
  for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) {
    const k = i * (M + 1) + j; uv[k * 2] = j / M; uv[k * 2 + 1] = 1 - i / N;
    if (i < N && j < M) ind.push(k, k + M + 1, k + 1, k + 1, k + M + 1, k + M + 2);
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(ind);

  const u = {
    uB: { value: tex[1] }, uM: { value: [0, 0, 0, 0, 0] }, uV: { value: filas.map((y) => 1 - (y + 20) / AL) }, uH: { value: PASO / AL },
    uPlano: { value: 0 }, uPapel: { value: new THREE.Color('#F5F6F8') }, uTinta: { value: new THREE.Color('#17151D') }, uRosa: { value: new THREE.Color('#FF5588') },
  };
  const mat = new THREE.MeshStandardMaterial({ map: tex[0], roughness: 1, side: THREE.DoubleSide, shadowSide: THREE.DoubleSide });
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D uB; uniform float uM[5]; uniform float uV[5]; uniform float uH, uPlano; uniform vec3 uPapel, uTinta, uRosa;
      float az(float n){return fract(sin(n*91.7)*4375.5);} float ru(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(az(i),az(i+1.),f);}`)
      .replace('#include <map_fragment>', `
      float tinta = 1. - texture2D(map, vMapUv).r; float marca = 0.;
      for (int i = 0; i < 5; i++) {
        float y = (vMapUv.y - uV[i]) / uH;
        float x = vMapUv.x;
        float nueva = 1. - texture2D(uB, vec2(x, 1. - (float(i) + .5 - clamp(y, -.49, .49)) / 5.)).r;
        float dentro = step(abs(y), .49);
        float av = clamp(uM[i] / .5, 0., 1.) * .94 + .02, ca = clamp((uM[i] - .5) / .5, 0., 1.);
        float pasa = smoothstep(av, av - .006, x + .012 * ru(y * 9. + float(i) * 7.)) * step(.035, x + .012 * ru(y * 11.)) * step(.0001, uM[i]);
        marca = max(marca, pasa * smoothstep(.47, .44, abs(y + .05 * (ru(x * 5. + float(i) * 3.) - .5))) * (.93 + .07 * ru(x * 60.)));
        tinta = mix(tinta, nueva, dentro * step(x, ca) * step(.0001, ca));
      }
      if (!gl_FrontFacing) { tinta = 0.; marca *= .25; }
      vec3 base = uPapel * mix(vec3(1.), uRosa / uPapel, marca);
      diffuseColor.rgb = mix(base, uTinta, tinta);`)
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>
      gl_FragColor.rgb = mix(gl_FragColor.rgb, sRGBTransferOETF(vec4(uPapel, 1.)).rgb, uPlano);`);
  };
  const papel = new THREE.Mesh(geo, mat); papel.castShadow = papel.receiveShadow = true; papel.frustumCulled = false;
  const grupo = new THREE.Group(); grupo.add(papel); escena.add(grupo);

  const muro = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ color: '#8E0F3C', opacity: .5 }));
  muro.position.z = -.75; muro.receiveShadow = true; escena.add(muro);

  const sol = new THREE.DirectionalLight('#fff', 2.5); sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -2.4, right: 2.4, top: 2.6, bottom: -2.6, near: .1, far: 14 });
  sol.shadow.bias = -.0006; sol.shadow.normalBias = .02; sol.shadow.radius = 5;
  escena.add(sol, sol.target, new THREE.HemisphereLight('#ffffff', '#ff9dbb', 1.35));

  const ang = new Float32Array(N + 1), py = new Float32Array(N + 1), pz = new Float32Array(N + 1);
  function doblar() {
    const F = estado.foco, a = .42, ds = LARGO / N, onda = .23 * (1 - estado.plano) * estado.onda;
    for (let i = 0; i <= N; i++) { const s = i * ds; ang[i] = estado.rizo * Math.exp(-Math.pow(s / a, 1.35)) + onda * Math.sin(2.3 * (s - F) + F * 1.4); }
    py[N] = pz[N] = 0;
    for (let i = N - 1; i >= 0; i--) { const m = (ang[i] + ang[i + 1]) / 2; py[i] = py[i + 1] + Math.cos(m) * ds; pz[i] = pz[i + 1] - Math.sin(m) * ds; }
    const f = Math.min(N - 1, F / ds), f0 = Math.floor(f), t = f - f0, oy = py[f0] + (py[f0 + 1] - py[f0]) * t, oz = pz[f0] + (pz[f0 + 1] - pz[f0]) * t;
    for (let i = 0, k = 0; i <= N; i++) for (let j = 0; j <= M; j++, k += 3) {
      const x = j / M - .5, comba = -.09 * x * x, sn = Math.sin(ang[i]), cs = Math.cos(ang[i]);
      pos[k] = x; pos[k + 1] = py[i] - oy + comba * sn; pos[k + 2] = pz[i] - oz + comba * cs;
      const nx = .18 * x; nor[k] = nx; nor[k + 1] = sn; nor[k + 2] = cs;
    }
    geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = true;
  }
  let W = 0, H = 0, dpr = 0;
  function dibujar() {
    const w = lienzo.clientWidth, h = lienzo.clientHeight; if (!w || !h) return;
    const q = Math.min(devicePixelRatio || 1, 2);
    if (w !== W || h !== H || q !== dpr) { W = w; H = h; dpr = q; r.setPixelRatio(q); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    doblar();
    const hh = estado.d * Math.tan(Math.PI / 12), hw = hh * cam.aspect;
    cam.position.set(-estado.cx * hw, -estado.cy * hh, estado.d);
    grupo.rotation.set(estado.rx, estado.ry, estado.rz);
    sol.target.position.set(0, 0, 0); sol.position.set(-2.6, 3.4, 5.2);
    estado.m.forEach((v, i) => { u.uM.value[i] = v; }); u.uPlano.value = estado.plano;
    muro.visible = estado.plano < 1;
    r.render(escena, cam);
  }
  return { dibujar };
}
