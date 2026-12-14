// Plan de vídeo: lo escribe el agente director-video (o a mano) y lo completa scripts/producir.mjs con los tiempos.
// Un vídeo es una lista de planos; cada plano dura un número entero de compases de la música y lleva una frase de voz.

export type Intensidad = "intensa" | "media" | "suave";
export type Tema = "claro" | "oscuro";

export type Frase = {
  id: string; // archivo de voz (scripts/vo/<id>.wav)
  texto: string; // lo que dice la voz
  pantalla?: string; // lo que se lee (con " \n " para saltar de línea); por defecto, el texto
  grad?: number[]; // índices de palabras (en pantalla) con degradado lila
  tono?: "gancho" | "cuerpo" | "pregunta" | "cierre";
  etiqueta?: string; // emoción para ElevenLabs v3: excited, confident, warmly, curious…
  tam?: number; // tamaño del titular (px a 1080 de ancho)
  // rellenado por producir.mjs
  t?: number[]; // inicio de cada palabra (s, absoluto)
};

export type Ficha = { src: string; w: number; h: number; radio: number; a: [number, number]; desde?: [number, number]; en: number; giro?: number };

export type Plano = {
  tipo: "movil" | "navegador" | "macro" | "texto" | "antes-despues" | "cierre";
  compases: number; // duración mínima en compases (se alarga si la voz no cabe)
  frase?: Frase;
  clip?: string; // public/clips/... (60 fps)
  recorte?: number; // segundos a saltar del principio del clip
  antes?: string; // antes-despues: clip o imagen del «antes»
  cambio?: number; // antes-despues: segundos desde el inicio del plano en que se pasa al «después»
  pieza?: { src?: string; w: number; h: number; x: number; y: number }; // macro: zona a enfocar (tamaño en px de la toma a escala 2 y centro 0-1 en la pantalla)
  toque?: number; // macro: índice de la palabra en la que se pulsa la pieza
  fichas?: Ficha[]; // movil: fichas reales que salen de la pantalla (en = segundos desde el inicio del plano)
  numero?: string; // texto/errores: cifra grande («1», «2», «3»)
  // cierre
  pregunta?: Frase;
  cta?: Frase;
  // rellenado por producir.mjs
  inicio?: number;
  fin?: number;
};

export type PlanVideo = {
  id: string;
  formato: "sector" | "antes-despues" | "detalle" | "errores";
  negocio: string; // «Veterinaria Cierzo»
  url: string; // dirección que se ve en el navegador
  webOscura?: boolean; // la web tiene fondo oscuro (cambia el fondo del plano macro)
  intensidad: Intensidad;
  tema: Tema;
  voz: { id: string; nombre: string; modelo: string; ajustes?: Record<string, number>; etiqueta?: string };
  musica: { archivo: string; desde: number; bpm: number; titulo: string; licencia: string };
  etiquetas: string[]; // chips del cierre
  planos: Plano[];
  // rellenado por producir.mjs
  total?: number;
  audio?: string;
};
