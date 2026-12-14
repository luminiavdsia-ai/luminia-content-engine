// Hook de Claude Code: cuando lanzas a mano un agente de Luminia (disenador-web, guionista…), el planeta lo ve.
// Lee el JSON del hook por la entrada estándar y apunta un latido. No gasta tokens y nunca bloquea nada.
import { latido } from './lib/planeta.mjs';

const AGENTES = ['estratega', 'disenador-web', 'critico-diseno', 'director-video', 'guionista', 'revisor-final'];
let entrada = '';
process.stdin.on('data', (d) => { entrada += d; });
process.stdin.on('end', () => {
  try {
    const h = JSON.parse(entrada);
    const tipo = h.tool_input?.subagent_type;
    if (!AGENTES.includes(tipo)) return;
    const dia = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(new Date());
    const texto = String(h.tool_input?.description || h.tool_input?.prompt || '').slice(0, 160);
    if (h.hook_event_name === 'PreToolUse') latido({ actor: tipo, tipo: 'empieza', texto: `${texto} (a mano)`, dia });
    else latido({ actor: tipo, tipo: 'termina', texto: `Terminado: ${texto}`, dia });
  } catch { /* nada */ }
});
