// Comprobación de variedad entre webs: una huella nueva no puede coincidir en 3 ejes
// o más con ninguna de las 30 últimas ni con los conceptos de la web de Luminia.
// Uso:
//   node scripts/variedad.mjs comprobar <huella.json>
//   node scripts/variedad.mjs registrar <huella.json>
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(fileURLToPath(import.meta.url), '..', '..');
const REGISTRO = join(RAIZ, 'data', 'registro-diseños.json');
const CONCEPTOS = join(RAIZ, 'data', 'conceptos-web-luminia.json');
export const UMBRAL = 3;
export const VENTANA = 30;
export const VENTANA_EFECTO = 5;

const norm = (s) => String(s ?? '').toLocaleLowerCase('es').normalize('NFD').replace(/\p{Diacritic}/gu, '').trim();

// Formas principales de hero que cuentan como "la misma forma".
const FORMAS_HERO = [
  ['foto', 'imagen', 'a sangre'],
  ['tipograf', 'nombre gigante', 'titular gigante', 'texto grande'],
  ['partid', 'split', 'dos columnas'],
  ['producto', 'cesta', 'precio'],
  ['video'],
  ['3d', 'render', 'modelo'],
  ['formulario', 'selector', 'reserva', 'cita', 'widget'],
  ['collage', 'mosaico', 'bento'],
  ['ilustracion', 'dibujo'],
];

export function formaHero(texto) {
  const t = norm(texto);
  const formas = new Set();
  FORMAS_HERO.forEach((grupo, i) => { if (grupo.some((p) => t.includes(p))) formas.add(i); });
  return formas;
}

// Devuelve los ejes en los que coinciden dos huellas.
export function ejesComunes(a, b) {
  const ejes = [];
  if (a.sector && norm(a.sector) === norm(b.sector)) ejes.push('sector');
  if (a.estructura && norm(a.estructura) === norm(b.estructura)) ejes.push('estructura');
  if (a.paleta && b.paleta && norm(a.paleta.familia) === norm(b.paleta.familia) && norm(a.paleta.modo) === norm(b.paleta.modo)) ejes.push('paleta');
  if (a.tipografias && b.tipografias && norm(a.tipografias.titulos) === norm(b.tipografias.titulos) && norm(a.tipografias.texto) === norm(b.tipografias.texto)) ejes.push('tipografias');
  if (a.imagen && norm(a.imagen) === norm(b.imagen)) ejes.push('imagen');
  if (a.hero && b.hero) {
    const fa = formaHero(a.hero); const fb = formaHero(b.hero);
    if ([...fa].some((f) => fb.has(f))) ejes.push('hero');
  }
  if (a.movimiento && norm(a.movimiento) === norm(b.movimiento)) ejes.push('movimiento');
  if (a.efecto && b.efecto && norm(a.efecto) === norm(b.efecto)) ejes.push('efecto');
  return ejes;
}

export function validarHuella(h) {
  const errores = [];
  for (const campo of ['id', 'sector', 'estructura', 'imagen', 'hero', 'movimiento', 'efecto']) if (!h?.[campo]) errores.push(`falta ${campo}`);
  if (!h?.paleta?.familia || !h?.paleta?.modo) errores.push('falta paleta.familia o paleta.modo');
  if (!h?.tipografias?.titulos || !h?.tipografias?.texto) errores.push('falta tipografias.titulos o tipografias.texto');
  if (h?.paleta?.modo && !['claro', 'oscuro'].includes(norm(h.paleta.modo))) errores.push('paleta.modo debe ser claro u oscuro');
  if (h?.movimiento && !['baja', 'media', 'alta'].includes(norm(h.movimiento))) errores.push('movimiento debe ser baja, media o alta');
  return errores;
}

export function comprobar(huella, registro, conceptos) {
  const errores = validarHuella(huella);
  if (errores.length) return { ok: false, errores, choques: [] };
  const candidatos = [
    ...registro.slice(-VENTANA).map((r) => ({ ...r, origen: 'registro' })),
    ...conceptos.map((c) => ({ ...c, origen: 'concepto-luminia' })),
  ];
  const choques = candidatos
    .filter((c) => c.id !== huella.id)
    .map((c) => ({ id: c.id, origen: c.origen, ejes: ejesComunes(huella, c) }))
    .filter((c) => c.ejes.length >= UMBRAL)
    .sort((x, y) => y.ejes.length - x.ejes.length);
  // El efecto protagonista no se repite en las 5 webs anteriores.
  for (const r of registro.slice(-VENTANA_EFECTO)) {
    if (r.id !== huella.id && r.efecto && norm(r.efecto) === norm(huella.efecto) && !choques.find((c) => c.id === r.id)) {
      choques.push({ id: r.id, origen: 'registro', ejes: ['efecto (repetido en las 5 últimas)'] });
    }
  }
  return { ok: choques.length === 0, errores: [], choques };
}

const leer = (f) => JSON.parse(readFileSync(f, 'utf8'));

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const [accion, archivo] = process.argv.slice(2);
  if (!['comprobar', 'registrar'].includes(accion) || !archivo) {
    console.error('Uso: node scripts/variedad.mjs comprobar|registrar <huella.json>');
    process.exit(2);
  }
  const huella = leer(archivo);
  const registro = leer(REGISTRO);
  const resultado = comprobar(huella, registro, leer(CONCEPTOS).conceptos);
  if (!resultado.ok) {
    if (resultado.errores.length) console.log(`Huella incompleta: ${resultado.errores.join('; ')}`);
    for (const c of resultado.choques) console.log(`Choca con ${c.id} (${c.origen}) en ${c.ejes.length} ejes: ${c.ejes.join(', ')}`);
    process.exit(1);
  }
  if (accion === 'registrar') {
    registro.push({ ...huella, registrada: new Date().toISOString() });
    writeFileSync(REGISTRO, `${JSON.stringify(registro, null, 2)}\n`);
    console.log(`ok: ${huella.id} registrada (${registro.length} webs en el registro)`);
  } else {
    console.log('ok: la huella es distinta de las 30 últimas y de los conceptos de Luminia');
  }
}
