import { loadFont } from '@remotion/fonts';
import { staticFile } from 'remotion';

// Tipografías de Luminia: Cabinet Grotesk (ITF Free Font License) y Host Grotesk (SIL OFL).
export const TITULOS = 'Cabinet Grotesk';
export const TEXTO = 'Host Grotesk';

export const fuentesListas = Promise.all([
  loadFont({ family: TITULOS, url: staticFile('fuentes/CabinetGrotesk-Variable.woff2'), weight: '100 900' }),
  loadFont({ family: TEXTO, url: staticFile('fuentes/HostGrotesk-Variable.woff2'), weight: '300 800' }),
]);
