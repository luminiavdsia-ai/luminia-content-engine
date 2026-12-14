// Elige, sin IA, lo que toca producir un día: una web (sector, ciudad, estilo) y sus dos vídeos de formatos distintos
// (franja A y B), cada uno con su gancho, voz, intensidad, fondo y música, sin repetir lo reciente.
//   node scripts/elegir-dia.mjs <AAAA-MM-DD>   → data/produccion/<dia>/eleccion.json
// Determinista por fecha: si se repite la ejecución, sale lo mismo.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { RAIZ } from './lib/env.mjs';

const dia = process.argv[2];
if (!/^\d{4}-\d{2}-\d{2}$/.test(dia ?? '')) { console.error('Uso: node scripts/elegir-dia.mjs <AAAA-MM-DD>'); process.exit(1); }
const leer = (r, def) => (existsSync(join(RAIZ, r)) ? JSON.parse(readFileSync(join(RAIZ, r), 'utf8')) : def);

// azar estable por fecha
let s = [...dia].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0;
const azar = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 2 ** 32);
const elegir = (xs) => xs[Math.floor(azar() * xs.length)];
const ponderado = (xs, peso) => { const t = xs.reduce((a, x) => a + peso(x), 0); let r = azar() * t; for (const x of xs) if ((r -= peso(x)) <= 0) return x; return xs.at(-1); };

const sectores = leer('data/sectores.json').sectores;
const disenos = leer('data/registro-diseños.json', []);
const briefs = (() => { // briefs de webs anteriores (incluidas las que no llegaron al registro)
  const dir = join(RAIZ, 'sites');
  return existsSync(dir) ? leer('data/produccion/historial.json', []) : [];
})();
const exper = leer('data/experimentos-video.json', { videos: [] }).videos;
const recientes = [...disenos].sort((a, b) => (a.id < b.id ? 1 : -1));

// —— web ——
const hace14 = new Date(Date.parse(dia) - 14 * 864e5).toISOString().slice(0, 10);
const usados = new Set([...recientes.filter((d) => d.id >= hace14).map((d) => d.sector), ...briefs.filter((b) => b.dia >= hace14).map((b) => b.sector)]);
const gruposRecientes = [...briefs.slice(-2).map((b) => b.grupo)];
const candidatos = sectores.filter((x) => !usados.has(x.id) && !usados.has(x.nombre) && !gruposRecientes.includes(x.grupo));
const sector = ponderado(candidatos.length ? candidatos : sectores, (x) => x.peso);

const CIUDADES = ['Madrid', 'Barcelona', 'Valencia', 'Sevilla', 'Zaragoza', 'Málaga', 'Murcia', 'Palma', 'Bilbao', 'Alicante', 'Córdoba', 'Valladolid', 'Vigo', 'Gijón', 'Granada', 'A Coruña', 'Vitoria', 'Pamplona', 'Santander', 'Salamanca', 'Zamora', 'Burgos', 'León', 'Cádiz', 'Toledo', 'Logroño', 'Oviedo', 'Castellón', 'Almería', 'Huelva'];
const ciudadesRecientes = [...recientes.slice(0, 4).map((d) => d.ciudad), ...briefs.slice(-4).map((b) => b.ciudad)];
const ciudad = elegir(CIUDADES.filter((c) => !ciudadesRecientes.includes(c)));

const ESTILOS = ['Editorial cinético', 'Inmersivo 3D', 'Lujo silencioso', 'Galería cinética', 'Cristal y luz', 'Retrofuturo técnico', 'Orgánico táctil', 'Brutalismo pulido'];
const estilosRecientes = briefs.slice(-2).map((b) => b.estilo);
const estilo = elegir(ESTILOS.filter((e) => !estilosRecientes.includes(e)));

// —— vídeos ——
// Reparto de formatos (formatos-y-ganchos): sector 40 %, errores 25 %, antes-despues 20 %, detalle 15 %.
const formatoA = azar() < 40 / 60 ? 'sector' : 'antes-despues';
const formatoB = azar() < 25 / 40 ? 'errores' : 'detalle';
const GANCHOS = { sector: ['llamada-al-publico', 'imagina', 'afirmacion', 'problema-solucion'], 'antes-despues': ['provocacion', 'afirmacion'], errores: ['lista'], detalle: ['afirmacion', 'dato', 'problema-solucion'] };
const ultimos = exper.slice(-2);
const sinRepetir = (opciones, campo) => { const r = opciones.filter((o) => !ultimos.some((v) => v[campo] === o)); return r.length ? r : opciones; };

const VOCES = [{ id: '7ilYbYb99yBZGMUUKSaf', nombre: 'Álex' }, { id: 'Nh2zY9kknu6z4pZy6FhD', nombre: 'David Martín' }];
const vozA = elegir(VOCES);
const vozB = VOCES.find((v) => v.id !== vozA.id);
const intA = elegir(sinRepetir(['intensa', 'media', 'suave'], 'intensidad'));
const intB = elegir(['intensa', 'media', 'suave'].filter((i) => i !== intA));
const temaA = elegir(['claro', 'oscuro']);
const temaB = temaA === 'claro' ? 'oscuro' : 'claro';

// Música con licencia de Mixkit (pelicula/scripts/music-shortlist.json), alegre, nunca melancólica.
const MUSICA = {
  intensa: ['mixkit-better-times-are-coming-173', 'mixkit-beating-break-174', 'mixkit-be-happy-942', 'mixkit-minimal-emotion-160', 'mixkit-before-the-dawn-619'],
  media: ['mixkit-south-waves-555', 'mixkit-deep-urban-623', 'mixkit-pop-track-03-729', 'mixkit-dub-techno-groove-133'],
  suave: ['mixkit-silver-lining-1191', 'mixkit-tauro-596', 'mixkit-pop-track-03-729'],
};
const musicaReciente = exper.slice(-4).map((v) => v.mixkit);
const musica = (int, evitar) => { const pool = MUSICA[int].filter((m) => !musicaReciente.includes(m) && m !== evitar); return elegir(pool.length ? pool : MUSICA[int].filter((m) => m !== evitar)); };
const musA = musica(intA);
const musB = musica(intB, musA);

// Precio dicho en voz en uno de cada tres vídeos: cuenta los últimos vídeos seguidos sin precio.
let sinPrecio = 0;
for (const v of [...exper].reverse()) { if (v.precio_en_voz) break; sinPrecio++; }
const precioEn = sinPrecio >= 2 ? 'A' : sinPrecio === 1 ? 'B' : null;

const id = `${dia}-${'abcdefgh'.split('').find((l) => !existsSync(join(RAIZ, 'sites', `${dia}-${l}`)))}`;
const eleccion = {
  dia,
  web: { id, carpeta: `sites/${id}`, sector: sector.nombre, sector_id: sector.id, grupo: sector.grupo, ciudad, estilo },
  videos: [
    { franja: 'A', id: `${dia}-A`, formato: formatoA, gancho_tipo: elegir(sinRepetir(GANCHOS[formatoA], 'gancho_tipo')), intensidad: intA, tema: temaA, voz: vozA, mixkit: musA, precio_en_voz: precioEn === 'A' },
    { franja: 'B', id: `${dia}-B`, formato: formatoB, gancho_tipo: elegir(sinRepetir(GANCHOS[formatoB], 'gancho_tipo')), intensidad: intB, tema: temaB, voz: vozB, mixkit: musB, precio_en_voz: precioEn === 'B' },
  ],
};
mkdirSync(join(RAIZ, 'data', 'produccion', dia), { recursive: true });
writeFileSync(join(RAIZ, 'data', 'produccion', dia, 'eleccion.json'), JSON.stringify(eleccion, null, 1) + '\n');
console.log(JSON.stringify(eleccion, null, 1));
