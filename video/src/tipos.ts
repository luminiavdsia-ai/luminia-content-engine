// Plan de una pieza de vídeo: lo escribe el script de montaje a partir del storyboard,
// el guion, la voz y las grabaciones de la web.
export type Paleta = {
  fondo: string;      // color base del fondo del vídeo
  fondo2: string;     // segundo tono para el degradado
  acento: string;     // color de acento (sale de la web)
  texto: string;      // color del texto sobre el fondo
};

export type Palabra = { texto: string; inicio: number; fin: number }; // segundos

export type Movimiento = 'entrar' | 'acercar' | 'deriva' | 'quieto' | 'girar';

export type Escena =
  | { tipo: 'gancho'; inicio: number; fin: number; texto: string; clip?: string; aspecto?: number }
  | { tipo: 'dispositivo'; inicio: number; fin: number; clip: string; aspecto?: number; marco: 'portatil' | 'movil'; movimiento: Movimiento; enfoque?: { x: number; y: number; escala: number }; rotulo?: string }
  | { tipo: 'pantalla'; inicio: number; fin: number; clip: string; aspecto?: number; movimiento: Movimiento; enfoque?: { x: number; y: number; escala: number }; rotulo?: string }
  | { tipo: 'texto'; inicio: number; fin: number; texto: string; subtexto?: string }
  | { tipo: 'cierre'; inicio: number; fin: number; voz: string; pantalla: string; url: string };

export type Plan = {
  fps: number;
  duracion: number; // segundos
  paleta: Paleta;
  voz?: { src: string; volumen?: number };
  musica?: { src: string; volumen?: number };
  palabras: Palabra[];
  escenas: Escena[];
  etiqueta?: boolean; // «Concepto de diseño» mientras se ve la web
};
