// Falla si una skill propia (de Luminia o de la carpeta propias/<agente>) rompe el formato.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(fileURLToPath(import.meta.url), '..', '..');
const SKILLS = join(RAIZ, '.claude', 'skills');
const AGENTES = ['estratega', 'disenador-web', 'critico-diseno', 'director-video', 'guionista', 'revisor-final'];
const PROPIAS_LUMINIA = ['luminia-marca', 'formatos-y-ganchos', 'cta-luminia', 'registro-variedad', 'sistema-movimiento-luminia', 'voz-elevenlabs', 'copy-es', 'checklist-publicacion'];

export function leerFrontmatter(texto) {
  const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(texto.replace(/\r\n/g, '\n'));
  if (!m) return null;
  const campos = {};
  let clave = null;
  for (const linea of m[1].split('\n')) {
    const kv = /^([a-zA-Z0-9_-]+):\s*(.*)$/.exec(linea);
    if (kv) { clave = kv[1]; campos[clave] = kv[2].replace(/^["']|["']$/g, ''); }
    else if (clave && /^\s+\S/.test(linea)) campos[clave] = `${campos[clave]} ${linea.trim()}`.trim();
  }
  return { campos, cuerpo: m[2] };
}

function comprobarSkill(dir, nombre) {
  const archivo = join(dir, 'SKILL.md');
  assert.ok(existsSync(archivo), `${nombre}: falta SKILL.md`);
  const fm = leerFrontmatter(readFileSync(archivo, 'utf8'));
  assert.ok(fm, `${nombre}: SKILL.md debe empezar con un bloque --- name/description ---`);
  assert.match(fm.campos.name ?? '', /^[a-z0-9]+(-[a-z0-9]+)*$/, `${nombre}: name en minúsculas y guiones`);
  assert.equal(fm.campos.name, nombre, `${nombre}: name debe coincidir con el nombre de la carpeta`);
  const desc = (fm.campos.description ?? '').replace(/^>-?\s*/, '');
  assert.ok(desc.length >= 20, `${nombre}: description demasiado corta`);
  assert.ok(desc.length <= 1024, `${nombre}: description de más de 1024 caracteres`);
  assert.ok(fm.cuerpo.trim().length > 50, `${nombre}: el cuerpo de la skill está vacío`);
}

test('skills propias de Luminia', () => {
  for (const s of PROPIAS_LUMINIA) comprobarSkill(join(SKILLS, s), s);
});

for (const agente of AGENTES) {
  test(`carpeta propias/${agente}`, () => {
    const dir = join(SKILLS, 'propias', agente);
    assert.ok(existsSync(join(dir, 'README.md')), `falta README.md en propias/${agente}`);
    for (const entrada of readdirSync(dir)) {
      const ruta = join(dir, entrada);
      if (statSync(ruta).isDirectory()) comprobarSkill(ruta, entrada);
    }
  });
}

test('cada agente carga sus skills propias y su carpeta propias/', () => {
  for (const agente of AGENTES) {
    const archivo = join(RAIZ, '.claude', 'agents', `${agente}.md`);
    assert.ok(existsSync(archivo), `falta .claude/agents/${agente}.md`);
    const texto = readFileSync(archivo, 'utf8');
    const fm = leerFrontmatter(texto);
    assert.equal(fm?.campos.name, agente, `${agente}: name del agente`);
    assert.ok(texto.includes(`.claude/skills/propias/${agente}/`), `${agente}: el prompt debe cargar .claude/skills/propias/${agente}/`);
  }
});
