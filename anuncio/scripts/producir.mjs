import { availableParallelism } from "node:os";
// Produce un vídeo de Luminia a partir de su plan (anuncio/planes/<id>.json; tipos en src/formato/tipos.ts).
//   node scripts/producir.mjs planes/<id>.json [--fotos 0.5,3,8] [--render] [--4k] [--telegram "texto"]
// 1. Graba las tomas que falten (scripts/grabar-web.mjs, 60 fps).
// 2. Genera la voz frase a frase (voz-lineas.mjs); las preguntas se repiten hasta que suben al final (subida.py).
// 3. Coloca cada plano en el compás de la música y cada frase al inicio de su plano.
// 4. Mezcla música, voz y efectos (mezcla.mjs) → public/audio-<id>.wav.
// 5. Fotogramas de prueba y/o render a 4K60 (out/<id>.mp4) y envío a Telegram.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = join(dirname(fileURLToPath(import.meta.url)), "..");
const RAIZ = join(AQUI, "..");
const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i < 0 ? undefined : args[i + 1] ?? true; };
const plan = JSON.parse(readFileSync(join(AQUI, args[0]), "utf8"));
const run = (cmd, a, cwd = AQUI) => execFileSync(cmd, a, { cwd, stdio: ["ignore", "pipe", "inherit"] }).toString();
const NODE = process.execPath;
const TMP = join(process.env.TMPDIR ?? "/tmp", `luminia-${plan.id}`);
mkdirSync(TMP, { recursive: true });

// 1 · tomas
for (const tm of plan.tomas ?? []) {
  const destino = join(AQUI, "public", tm.archivo);
  if (existsSync(destino)) continue;
  mkdirSync(dirname(destino), { recursive: true });
  const cfg = join(TMP, `toma-${tm.archivo.replace(/\W/g, "_")}.json`);
  writeFileSync(cfg, JSON.stringify(tm.toma));
  process.stdout.write(run(NODE, ["scripts/grabar-web.mjs", cfg, destino], RAIZ));
}

// 2 · voz
const frases = [];
for (const pl of plan.planos) for (const f of [pl.frase, pl.pregunta, pl.cta]) if (f) frases.push(f);
const VO = join(AQUI, "scripts", "vo");
const voFile = (f) => `${plan.id}-${f.id}`;
const vigente = (f) => {
  const j = join(VO, `${voFile(f)}.json`);
  // hace falta el audio, no solo sus tiempos (los .wav no van a git: en GitHub se regeneran)
  if (!existsSync(j) || !existsSync(join(VO, `${voFile(f)}.wav`))) return false;
  const d = JSON.parse(readFileSync(j, "utf8"));
  return d.texto === f.texto && d.voz === plan.voz.id;
};
for (const f of frases) {
  if (vigente(f)) continue;
  const pregunta = f.tono === "pregunta";
  let mejor = -1;
  for (let intento = 1; intento <= (pregunta ? 4 : 1); intento++) {
    const guion = join(TMP, `guion-${f.id}.json`);
    writeFileSync(guion, JSON.stringify({ modelo: plan.voz.modelo, voz: plan.voz.id, ajustes: plan.voz.ajustes, etiqueta: plan.voz.etiqueta, lineas: [{ id: voFile(f), texto: f.texto, tono: f.tono, etiqueta: f.etiqueta ?? (pregunta ? "curious" : undefined) }] }));
    process.stdout.write(run(NODE, ["scripts/voz-lineas.mjs", guion]));
    if (!pregunta) break;
    const r = Number(run("python3", ["scripts/subida.py", join(VO, `${voFile(f)}.wav`)]).trim());
    console.log(`  ${f.id}: la pregunta sube ×${r}`);
    if (r > mejor) { mejor = r; for (const e of ["wav", "json", "mp3"]) run("cp", [join(VO, `${voFile(f)}.${e}`), join(TMP, `mejor-${f.id}.${e}`)]); }
    if (r >= 1.3) break;
  }
  if (pregunta) for (const e of ["wav", "json", "mp3"]) run("cp", [join(TMP, `mejor-${f.id}.${e}`), join(VO, `${voFile(f)}.${e}`)]);
  // marca la voz usada para saber si hay que regenerar
  const j = join(VO, `${voFile(f)}.json`);
  writeFileSync(j, JSON.stringify({ ...JSON.parse(readFileSync(j, "utf8")), voz: plan.voz.id }));
}
const palabras = (f) => JSON.parse(readFileSync(join(VO, `${voFile(f)}.json`), "utf8")).words;
const dur = (f) => { const w = palabras(f); return w[w.length - 1][1] + w[w.length - 1][2]; };

// 3 · tiempos en el compás
const BAR = 240 / plan.musica.bpm;
const clips = [];
const coloca = (f, at) => { f.t = palabras(f).map(([, o]) => Math.round((at + o) * 1000) / 1000); clips.push({ id: f.id, file: voFile(f), at, from: 0, to: 99 }); return at + dur(f); };
let t = 0;
plan.planos.forEach((pl, i) => {
  pl.inicio = Math.round(t * 1000) / 1000;
  if (pl.tipo === "cierre") {
    const finPregunta = coloca(pl.pregunta, t + 0.25);
    const finCta = coloca(pl.cta, finPregunta + 0.45);
    pl.fin = Math.round((finCta + 1.9) * 1000) / 1000;
  } else {
    const fin = pl.frase ? coloca(pl.frase, t + (i === 0 ? 0.15 : 0.12)) : t;
    const necesita = fin - t + 0.35;
    const compases = Math.max(pl.compases, Math.ceil(necesita / BAR));
    pl.fin = Math.round((t + compases * BAR) * 1000) / 1000;
  }
  t = pl.fin;
});
plan.total = Math.round(t * 1000) / 1000;
plan.audio = `audio-${plan.id}.wav`;
writeFileSync(join(AQUI, "src", "timeline", `${plan.id}.json`), JSON.stringify({ total: plan.total, bpm: plan.musica.bpm, music: plan.musica.archivo, musicFrom: plan.musica.desde, clips }, null, 1));
console.log(`· ${plan.planos.length} planos, ${plan.total} s, compás ${BAR.toFixed(2)} s`);
for (const pl of plan.planos) console.log(`  ${pl.tipo.padEnd(13)} ${pl.inicio.toFixed(2)} → ${pl.fin.toFixed(2)}  ${(pl.frase ?? pl.pregunta)?.texto ?? ""}`);

// 4 · mezcla
const cierre = plan.planos.find((x) => x.tipo === "cierre");
const efectos = {
  cortes: plan.planos.slice(1).map((x) => x.inicio),
  toques: plan.planos.filter((x) => x.tipo === "macro" && x.toque !== undefined).map((x) => x.frase.t[x.toque] + 0.05),
  fichas: plan.planos.flatMap((x) => (x.fichas ?? []).map((f) => x.inicio + f.en)),
  subida: cierre ? [cierre.inicio - 0.9, cierre.inicio] : undefined,
  golpe: cierre ? cierre.inicio + 0.05 : undefined,
  final: plan.total - 1.4,
};
writeFileSync(join(TMP, "efectos.json"), JSON.stringify(efectos));
process.stdout.write(run(NODE, ["scripts/mezcla.mjs", plan.id, join(TMP, "efectos.json")]));

// 5 · props, fotos, render y envío
mkdirSync(join(AQUI, "out"), { recursive: true });
const props = join(AQUI, "out", `${plan.id}.props.json`);
writeFileSync(props, JSON.stringify({ plan }));
const NPX = join(dirname(NODE), "npx");
const bundle = join(process.env.TMPDIR ?? "/tmp", "luminia-anuncio-bundle");
const necesitaBundle = opt("--fotos") || opt("--render");
if (necesitaBundle) run(NPX, ["remotion", "bundle", "src/index.ts", `--out-dir=${bundle}`, "--log=error"]);
if (opt("--fotos")) {
  const dir = join(AQUI, "out", `${plan.id}-fotos`);
  mkdirSync(dir, { recursive: true });
  for (const s of String(opt("--fotos")).split(",")) {
    const f = Math.round(Number(s) * 60);
    run(NPX, ["remotion", "still", bundle, "Video", join(dir, `${String(f).padStart(5, "0")}.jpg`), `--frame=${f}`, `--props=${props}`, "--scale=0.3", "--image-format=jpeg", "--timeout=180000", "--log=error"]);
  }
  console.log(`· fotos en ${dir}`);
}
if (opt("--render")) {
  const salida = join(AQUI, "out", `${plan.id}.mp4`);
  // Redes: Instagram, Facebook y TikTok reproducen como máximo 1080×1920, así que el render por defecto es 1080p60
  // con calidad alta (4 veces más rápido que 4K). --4k solo para YouTube o anuncios.
  const escala = opt("--4k") ? "2" : "1";
  run(NPX, ["remotion", "render", bundle, "Video", salida, `--props=${props}`, `--scale=${escala}`, "--crf=15", "--color-space=bt709", "--audio-bitrate=320k", `--concurrency=${Math.max(1, Math.min(4, availableParallelism()))}`, "--timeout=180000", "--log=error"]);
  console.log(`· vídeo: ${salida}`);
  informe(salida);
  if (opt("--telegram")) process.stdout.write(run(NODE, ["scripts/telegram-video.mjs", salida, String(opt("--telegram"))], RAIZ));
}

// Informe técnico del vídeo renderizado y 8 fotogramas repartidos por los planos (el último, en el cierre).
// Es lo que mira el revisor final: out/<id>-informe.json y out/<id>-fotos/*.jpg.
function informe(video) {
  const ff = existsSync("/opt/homebrew/bin/ffmpeg") ? "/opt/homebrew/bin/ffmpeg" : "ffmpeg";
  const fp = existsSync("/opt/homebrew/bin/ffprobe") ? "/opt/homebrew/bin/ffprobe" : "ffprobe";
  const sonda = JSON.parse(execFileSync(fp, ["-v", "error", "-show_entries", "stream=codec_type,width,height,r_frame_rate:format=duration,size", "-of", "json", video]).toString());
  const v = sonda.streams.find((x) => x.codec_type === "video");
  const err = (args) => { const r = spawnSync(ff, args, { encoding: "utf8", maxBuffer: 64 << 20 }); return r.stderr || ""; };
  const negros = (err(["-hide_banner", "-i", video, "-vf", "blackdetect=d=0.3:pic_th=0.97", "-an", "-f", "null", "-"]).match(/black_start/g) || []).length;
  const congelados = (err(["-hide_banner", "-i", video, "-vf", "freezedetect=n=0.001:d=2", "-an", "-f", "null", "-"]).match(/freeze_start/g) || []).length;
  const lufsSalida = err(["-hide_banner", "-i", video, "-af", "ebur128", "-f", "null", "-"]);
  // ebur128 imprime líneas de progreso (I: -70.0) antes del resumen: vale el bloque «Integrated loudness»
  const lufs = /Integrated loudness:\s*I:\s+(-?[\d.]+) LUFS/.exec(lufsSalida)?.[1];
  const cierre = plan.planos.find((x) => x.tipo === "cierre");
  const duracion = Number(sonda.format.duration);
  const voz = plan.planos.flatMap((x) => [x.frase, x.pregunta, x.cta]).filter(Boolean).map((f) => f.texto).join(" ");
  const inf = {
    video: plan.id, duracion: Math.round(duracion * 10) / 10, resolucion: `${v.width}x${v.height}`, fps: v.r_frame_rate, peso_mb: Math.round(Number(sonda.format.size) / 1e5) / 10,
    tramos_negros: negros, tramos_congelados_2s: congelados, volumen_lufs: lufs ? Number(lufs) : null,
    cierre: cierre ? { desde: cierre.inicio, pregunta: cierre.pregunta?.texto, llamada: cierre.cta?.texto, url_en_pantalla: "luminiadesign.com (botón del cierre)", etiquetas: plan.etiquetas } : null,
    etiqueta_concepto: `«Concepto de diseño · ${plan.negocio}» en todos los planos de la web`,
    voz_completa: voz,
    controles: {
      duracion_ok: duracion >= 12 && duracion <= 40,
      formato_ok: v.width * 16 === v.height * 9,
      sin_negros: negros === 0,
      volumen_ok: lufs ? Math.abs(Number(lufs) + 14) <= 1.5 : false,
      cierre_con_llamada: !!cierre && /web/i.test(cierre.cta?.texto ?? ""),
    },
  };
  inf.aprobado_tecnico = Object.values(inf.controles).every(Boolean);
  writeFileSync(join(AQUI, "out", `${plan.id}-informe.json`), JSON.stringify(inf, null, 1));
  // fotogramas: inicio de cada plano + medio segundo antes del final
  const dir = join(AQUI, "out", `${plan.id}-fotos`);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  let tiempos = plan.planos.map((x) => Math.min(x.inicio + 1.4, (x.inicio + x.fin) / 2));
  if (cierre) tiempos.push(duracion - 0.5);
  while (tiempos.length < 8) tiempos.push((tiempos.at(-2) + tiempos.at(-1)) / 2);
  tiempos = [...new Set(tiempos.map((x) => Math.round(Math.min(x, duracion - 0.2) * 10) / 10))].sort((a, b) => a - b).slice(-8);
  for (const tt of tiempos) execFileSync(ff, ["-loglevel", "error", "-y", "-ss", String(tt), "-i", video, "-frames:v", "1", "-vf", "scale=540:-2", join(dir, `${String(Math.round(tt * 60)).padStart(5, "0")}.jpg`)]);
  console.log(`· informe técnico: ${inf.aprobado_tecnico ? "correcto" : "con avisos"} (${JSON.stringify(inf.controles)})`);
}
