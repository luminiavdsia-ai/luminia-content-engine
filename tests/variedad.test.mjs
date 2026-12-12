import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { comprobar, ejesComunes, validarHuella } from '../scripts/variedad.mjs';

const conceptos = JSON.parse(readFileSync(new URL('../data/conceptos-web-luminia.json', import.meta.url))).conceptos;
const base = {
  id: 'prueba', sector: 'taller-mecanico', estructura: 'bento',
  paleta: { familia: 'amarillo-grafito', modo: 'oscuro' },
  tipografias: { titulos: 'Space Grotesk', texto: 'Inter' },
  imagen: 'foto', hero: 'foto del taller a sangre con titular', movimiento: 'baja', efecto: 'vista-explotada',
};

test('una huella distinta pasa', () => {
  assert.equal(comprobar(base, [], conceptos).ok, true);
});

test('rechaza una huella que repite 3 ejes con una web reciente', () => {
  const reciente = { ...base, id: 'w1', sector: 'peluqueria', paleta: { familia: 'rosa', modo: 'claro' }, tipografias: { titulos: 'A', texto: 'B' }, hero: 'titular gigante', efecto: 'ascii' };
  const r = comprobar(base, [reciente], conceptos);
  assert.equal(r.ok, false);
  assert.deepEqual(r.choques[0].ejes, ['estructura', 'imagen', 'movimiento']);
});

test('rechaza una huella parecida a un concepto de Luminia', () => {
  const tipoBrasa = { ...base, id: 'x', estructura: 'tipografica', paleta: { familia: 'brasa-naranja-marron', modo: 'oscuro' }, tipografias: { titulos: 'Big Shoulders', texto: 'Host Grotesk' } };
  const r = comprobar(tipoBrasa, [], conceptos);
  assert.equal(r.ok, false);
  assert.equal(r.choques[0].id, 'brasa');
});

test('solo mira las 30 últimas', () => {
  const vieja = { ...base, id: 'vieja' };
  const relleno = Array.from({ length: 30 }, (_, i) => ({ id: `r${i}`, sector: `s${i}`, estructura: 'otra', paleta: { familia: `p${i}`, modo: 'claro' }, tipografias: { titulos: `t${i}`, texto: 'x' }, imagen: 'ninguna', hero: 'collage', movimiento: 'alta', efecto: `e${i}` }));
  assert.equal(comprobar(base, [vieja, ...relleno], conceptos).ok, true);
});

test('la forma del hero se compara por palabras clave', () => {
  assert.ok(ejesComunes({ hero: 'Foto a sangre del local' }, { hero: 'imagen a pantalla completa' }).includes('hero'));
  assert.ok(!ejesComunes({ hero: 'selector de cita' }, { hero: 'titular gigante' }).includes('hero'));
});

test('valida huellas incompletas', () => {
  assert.ok(validarHuella({ id: 'a' }).length > 0);
  assert.deepEqual(validarHuella(base), []);
});

test('rechaza repetir el efecto protagonista en las 5 últimas webs', () => {
  const otra = { id: 'w9', sector: 'bodega', estructura: 'editorial', paleta: { familia: 'granate', modo: 'oscuro' }, tipografias: { titulos: 'X', texto: 'Y' }, imagen: 'ilustracion', hero: 'collage', movimiento: 'alta', efecto: 'vista-explotada' };
  const r = comprobar(base, [otra], conceptos);
  assert.equal(r.ok, false);
  assert.match(r.choques[0].ejes[0], /efecto/);
});
