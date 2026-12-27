// Hornea las paredes de hormigón de Trujaz: mapa de alturas (tablas de encofrado, poros,
// letras fundidas) iluminado con luz rasante y sombra arrojada. Obra propia.
// Uso: node taller/hornear.mjs   → img/pared.webp, pared-movil.webp, hormigon.webp, rotulo.webp
import { chromium } from 'playwright';
import sharp from 'sharp';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const solo = process.argv[2]; // opcional: hornea solo ese archivo
const IMG = join(dirname(fileURLToPath(import.meta.url)), '..', 'img');

const P = new Uint8Array(65536); { let s = 7; for (let i = 0; i < 65536; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; P[i] = (s >> 12) & 255; } }
const h2 = (x, y) => P[((x & 255) + (P[y & 65535] << 8)) & 65535] / 255;
function ruido(x, y) { const xi = Math.floor(x), yi = Math.floor(y); let u = x - xi, v = y - yi; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  const a = h2(xi, yi & 65535), b = h2(xi + 1, yi & 65535), c = h2(xi, (yi + 1) & 65535), d = h2(xi + 1, (yi + 1) & 65535); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
const fbm = (x, y, o = 4) => { let s = 0, a = 0.5; for (let i = 0; i < o; i++) { s += a * ruido(x, y); x = x * 2.03 + 17; y = y * 2.03 + 31; a *= 0.5; } return s; };
const rnd = (() => { let s = 99; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

const nav = await chromium.launch();
async function letras(W, H, html) {
  const p = await nav.newPage({ viewport: { width: W, height: H } });
  await p.setContent(`<link href="https://fonts.googleapis.com/css2?family=Dela+Gothic+One&display=block" rel="stylesheet"><style>body{margin:0;background:#000;color:#fff;font-family:"Dela Gothic One";position:relative;width:${W}px;height:${H}px;overflow:hidden}div{position:absolute;white-space:nowrap;letter-spacing:-.02em}</style>${html}`, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.load('80px "Dela Gothic One"')); await p.waitForTimeout(300);
  const png = await p.screenshot(); await p.close();
  const r = await sharp(png).greyscale().blur(2.6).raw().toBuffer({ resolveWithObject: true });
  const m = new Float32Array(W * H); for (let i = 0; i < m.length; i++) m[i] = r.data[i * r.info.channels] / 255; return m;
}
function desenfocar(src, W, H, r) { // caja separable ×2
  let a = src; for (let k = 0; k < 2; k++) { const b = new Float32Array(W * H), c = new Float32Array(W * H), n = 2 * r + 1;
    for (let y = 0; y < H; y++) { let s = 0; for (let x = -r; x <= r; x++) s += a[y * W + Math.min(W - 1, Math.max(0, x))]; for (let x = 0; x < W; x++) { b[y * W + x] = s / n; s += a[y * W + Math.min(W - 1, x + r + 1)] - a[y * W + Math.max(0, x - r)]; } }
    for (let x = 0; x < W; x++) { let s = 0; for (let y = -r; y <= r; y++) s += b[Math.min(H - 1, Math.max(0, y)) * W + x]; for (let y = 0; y < H; y++) { c[y * W + x] = s / n; s += b[Math.min(H - 1, y + r + 1) * W + x] - b[Math.max(0, y - r) * W + x]; } } a = c; } return a;
}
async function hornear(nombre, W, H, { html, alto = 24, tabla = 156, tirantes = [], calidad = 76 }) {
  if (solo && nombre !== solo) return;
  const m = html ? await letras(W, H, html) : new Float32Array(W * H);
  const h = new Float32Array(W * H), poros = new Float32Array(W * H);
  const nT = Math.ceil(H / tabla) + 1, desv = Array.from({ length: nT }, () => (rnd() - 0.5) * 3.2), tono = Array.from({ length: nT }, () => (rnd() - 0.5) * 0.07);
  const cortes = Array.from({ length: nT }, () => { const c = []; for (let x = -rnd() * 900; x < W; x += 700 + rnd() * 700) c.push(x); return c; });
  const disco = (cx, cy, r, pr, dest) => { for (let y = Math.max(0, cy - r | 0); y <= Math.min(H - 1, cy + r + 1); y++) for (let x = Math.max(0, cx - r | 0); x <= Math.min(W - 1, cx + r + 1); x++) { const d = Math.hypot(x - cx, y - cy) / r; if (d < 1) dest[y * W + x] = Math.max(dest[y * W + x], pr * (1 - d ** 4)); } };
  const nP = W * H / 1500; for (let i = 0; i < nP; i++) { const r = 0.9 + rnd() ** 7 * 7; disco(rnd() * W, rnd() * H, r, 1.4 + r * 0.55, poros); }
  for (const [fx, fy] of tirantes) disco(fx * W, fy * H, 15, 26, poros);
  for (let y = 0; y < H; y++) { const it = Math.floor(y / tabla), yt = y - it * tabla, junta = Math.exp(-(((yt < tabla / 2 ? yt : tabla - yt)) ** 2) / 3.4);
    for (let x = 0; x < W; x++) { const i = y * W + x, l = sm(0.12, 0.9, m[i]);
      let c = 0; for (const q of cortes[it]) { const d = Math.abs(x - q); if (d < 7) c = Math.max(c, Math.exp(-d * d / 3)); }
      const veta = fbm(x * 0.006 + it * 40, y * 0.17 + Math.sin(x * 0.004 + it) * 1.4, 3), base = fbm(x * 0.0035, y * 0.0035, 3) * 9;
      h[i] = base + (desv[it] + junta * 2.6 + c * 1.6 + veta * 1.05) * (1 - l * 0.92) + ruido(x * 0.55, y * 0.55) * 0.5 + l * alto - poros[i] * (1 - l * 0.35); } }
  const b1 = desenfocar(h, W, H, 14), b2 = desenfocar(h, W, H, 46);
  const L = [-0.42, -0.72, 0.56], n = Math.hypot(...L), lx = L[0] / n, ly = L[1] / n, lz = L[2] / n, ld = Math.hypot(lx, ly), px = lx / ld, py = ly / ld, pend = lz / ld;
  const out = Buffer.alloc(W * H * 3), q = (x, y) => h[Math.min(H - 1, Math.max(0, y)) * W + Math.min(W - 1, Math.max(0, x))];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, z = h[i];
    const dx = (q(x + 1, y) - q(x - 1, y)) * 0.5, dy = (q(x, y + 1) - q(x, y - 1)) * 0.5, k = 1 / Math.hypot(dx, dy, 1);
    const lam = Math.max(0, (-dx * lx - dy * ly + lz) * k); let s = 1;
    for (let d = 1.5; d < 46; d *= 1.17) { const e = z + d * pend + 0.4 - q(Math.round(x + px * d), Math.round(y + py * d)); s = Math.min(s, 0.5 + e / (0.13 * d + 0.6)); if (s <= 0) { s = 0; break; } }
    const ao = Math.min(1.08, Math.max(0.5, 1 - (b1[i] - z) * 0.02 - (b2[i] - z) * 0.009));
    const it = Math.floor(y / tabla), man = fbm(x * 0.0024 + 9, y * 0.004 + 4, 5), chor = fbm(x * 0.03, y * 0.0016, 3), l = sm(0.12, 0.9, m[i]);
    const alb = 0.80 + (man - 0.48) * 0.5 + (chor - 0.44) * 0.13 + tono[it] * (1 - l) + (ruido(x * 0.9, y * 0.9) - 0.5) * 0.05 + l * 0.05;
    const v = alb * ao * (0.36 + 1.02 * lam * Math.max(0, s)), f = 0.35 + 0.65 * Math.max(0, s);
    out[i * 3] = Math.min(255, 255 * v * (0.975 + 0.025 * f)); out[i * 3 + 1] = Math.min(255, 255 * v * 0.965); out[i * 3 + 2] = Math.min(255, 255 * v * (0.945 - 0.03 * f)); }
  const r = await sharp(out, { raw: { width: W, height: H, channels: 3 } }).webp({ quality: calidad }).toFile(join(IMG, nombre)); console.log(nombre, W, H, Math.round(r.size / 1024) + ' kB');
}
// Pared del fondo en escritorio: alto = 2 unidades = 1400 px → 700 px por unidad
{ const f = 322, x0 = 1540 - 945, L = ['Se abre.', 'Se bebe.', 'Se acaba.'];
  await hornear('pared.webp', 3080, 1400, { alto: 27, html: L.map((t, i) => `<div style="font-size:${f}px;line-height:1;left:${x0}px;top:${182 + i * 372}px">${t}</div>`).join(''), tirantes: [0.09, 0.135, 0.865, 0.91].flatMap((x) => [0.2, 0.52, 0.84].map((y) => [x, y])) }); }
{ const f = 176, L = ['Se', 'abre.', 'Se', 'bebe.', 'Se', 'acaba.'];
  await hornear('pared-movil.webp', 1600, 2000, { alto: 24, html: L.map((t, i) => `<div style="font-size:${f}px;line-height:1;left:${800 - 415}px;top:${20 + i * 208 + Math.floor(i / 2) * 84}px">${t}</div>`).join(''), tirantes: [0.12, 0.88].flatMap((x) => [0.2, 0.5, 0.8].map((y) => [x, y])) }); }
await hornear('hormigon.webp', 1200, 1200, { tirantes: [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]], calidad: 70 });
await hornear('rotulo.webp', 2600, 1100, { alto: 34, html: '<div style="font-size:610px;line-height:1;left:0;width:2600px;text-align:center;top:190px">Trujaz</div>', tirantes: [[0.03, 0.12], [0.97, 0.12], [0.03, 0.88], [0.97, 0.88]] });
await nav.close();
