/* Leuna · concepto de diseño de Luminia */
gsap.registerPlugin(ScrollTrigger);
const reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;
const params = new URLSearchParams(location.search);

// Lenis con el reloj de GSAP; nunca en modo grabación (navigator.webdriver)
if (!navigator.webdriver && !reducido && window.Lenis) {
  const lenis = new Lenis({ lerp: 0.08, wheelMultiplier: 1.4 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
    const destino = document.querySelector(a.getAttribute("href"));
    if (destino) { e.preventDefault(); lenis.scrollTo(destino, { offset: a.getAttribute("href") === "#inicio" ? 0 : -72 }); }
  }));
}

/* ---------- Guía de colores en abanico ---------- */
const TONOS = [
  ["A1", "#EDE3CC"], ["A2", "#E4D3B1"], ["A3", "#DBC69E"], ["A3,5", "#D2BA8D"], ["A4", "#C5A878"],
  ["B1", "#EFE7D2"], ["B2", "#E6DABA"], ["B3", "#D8C298"], ["B4", "#CDB584"],
  ["C1", "#DCD5C1"], ["C2", "#CEC5AA"], ["C3", "#C1B697"], ["C4", "#AD9E7F"],
  ["D2", "#DDD3BD"], ["D3", "#D0C5A7"], ["D4", "#C8BB9B"],
];
const ELEGIDO = 1; // A2
const abanico = document.getElementById("abanico");
const tabs = TONOS.map(([cod, c], i) => {
  const t = document.createElement("div");
  t.className = "tab";
  t.style.setProperty("--c", c);
  t.innerHTML = `<span class="mango"></span><span class="diente"></span><b>${cod}</b>`;
  abanico.insertBefore(t, abanico.lastElementChild);
  return t;
});
document.getElementById("piezaTono").style.setProperty("--tono", TONOS[ELEGIDO][1]);
const N = tabs.length, APERTURA = 60;
const anguloAbierto = (i) => -APERTURA + (2 * APERTURA * i) / (N - 1);
const anguloCerrado = (i) => -6 + i * 0.8;
tabs.forEach((t, i) => gsap.set(t, { rotation: anguloCerrado(i), z: i * 0.6 }));

const elegido = tabs[ELEGIDO];
function medidas() {
  const r = abanico.getBoundingClientRect();
  const cs = getComputedStyle(elegido);
  const h = parseFloat(cs.height), w = parseFloat(cs.width), gap = parseFloat(cs.bottom);
  const altoDiente = h * 0.42;
  const d = gap + h - altoDiente / 2; // del pivote al centro del diente
  return { px: r.left, py: r.top, d, w, altoDiente };
}
let M = medidas();
const vw = () => innerWidth, vh = () => innerHeight;

const tituloLineas = document.querySelectorAll("#titular .l > span");

if (reducido) {
  tabs.forEach((t, i) => gsap.set(t, { rotation: anguloAbierto(i) }));
  gsap.set(["#dial", "#leyenda"], { autoAlpha: 0 });
} else {
  // Entrada: las muestras suben en cascada y el titular se revela por líneas
  gsap.from(tabs, { y: 160, autoAlpha: 0, duration: 1.1, ease: "power3.out", stagger: { each: 0.035, from: "end" }, delay: 0.15 });
  gsap.from(tituloLineas, { yPercent: 105, duration: 1, ease: "power3.out", stagger: 0.09, delay: 0.1 });
  gsap.from(["#heroTexto p", ".hero-acciones", ".hero-dato"], { autoAlpha: 0, y: 12, duration: 0.8, ease: "power2.out", stagger: 0.08, delay: 0.55 });

  gsap.set("#dial", { autoAlpha: 0 });
  gsap.set("#leyenda > *", { autoAlpha: 0, y: 24 });

  const clipInicial = () => {
    const tw = M.w, th = M.altoDiente;
    const top = (vh() - th) / 2 - 24, left = (vw() - tw) / 2; // la muestra ya subió 24 px
    return `inset(${top}px ${left}px ${vh() - top - th}px ${left}px round ${tw / 2}px)`;
  };

  const tl = gsap.timeline({
    defaults: { ease: "power2.inOut" },
    scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom bottom", scrub: 0.5, invalidateOnRefresh: true, onRefreshInit: () => { gsap.set(abanico, { clearProps: "transform" }); M = medidas(); } },
  });
  // 1 · el abanico se abre
  tabs.forEach((t, i) => tl.to(t, { rotation: anguloAbierto(i), duration: 3, ease: "power3.inOut" }, Math.abs(i - N / 2) * 0.05));
  // 2 · el texto se va, el abanico viaja al centro y gira como un dial hasta dejar la A2 vertical
  tl.to("#heroTexto, .hero-dato", { autoAlpha: 0, x: -48, duration: 1.4, ease: "power2.in" }, 2.6)
    .to(abanico, { x: () => vw() / 2 - M.px, y: () => vh() / 2 + M.d - M.py, rotation: -anguloAbierto(ELEGIDO), duration: 1.8 }, 2.8)
    .to(tabs.filter((_, i) => i !== ELEGIDO), { autoAlpha: 0.22, duration: 1.4 }, 3.2)
    .fromTo("#dial", { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: "power2.out" }, 4.0)
  // 3 · la A2 sale del abanico
    .to(elegido, { y: -24, z: 120, duration: 0.9, ease: "power3.out" }, 4.6)
    .to(tabs.filter((_, i) => i !== ELEGIDO), { autoAlpha: 0, y: 40, duration: 0.9, ease: "power2.in" }, 5.2)
    .to("#dial", { autoAlpha: 0, duration: 0.6 }, 5.3)
  // 4 · la muestra se convierte en las carillas a pantalla completa
    .set("#pieza", { visibility: "visible" }, 5.5)
    .fromTo("#pieza", { clipPath: clipInicial }, { clipPath: "inset(0px 0px 0px 0px round 0px)", duration: 2.2, ease: "power3.inOut", immediateRender: false }, 5.5)
    .fromTo("#pieza img", { scale: 1.35 }, { scale: 1, duration: 2.6, ease: "power2.out", immediateRender: false }, 5.5)
    .to("#piezaTono", { autoAlpha: 0, duration: 1.2, ease: "power1.inOut" }, 6.3)
    .to("#leyenda > *", { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.25 }, 7.8)
    .to({}, { duration: 1.2 }, 9);
}

/* ---------- Cabecera y barra móvil ---------- */
const cabecera = document.getElementById("cabecera");
const barra = document.getElementById("barraMovil");
ScrollTrigger.create({ trigger: "#hero", start: "bottom 98%", onEnter: () => { cabecera.classList.add("solida"); barra.classList.add("visible"); }, onLeaveBack: () => { cabecera.classList.remove("solida"); barra.classList.remove("visible"); } });

/* ---------- Galería horizontal fijada (escritorio) y tarjetas apiladas ---------- */
const mm = gsap.matchMedia();
mm.add({ escritorio: "(min-width: 861px)", movil: "(max-width: 860px)", reducido: "(prefers-reduced-motion: reduce)" }, (ctx) => {
  const { escritorio, reducido: red } = ctx.conditions;
  if (red) return;
  if (escritorio) {
    const pista = document.getElementById("pista");
    const mover = gsap.to(pista, {
      x: () => -(pista.scrollWidth - innerWidth), ease: "none",
      scrollTrigger: { trigger: "#taller", pin: true, start: "top top", end: () => "+=" + (pista.scrollWidth - innerWidth), scrub: 0.4, invalidateOnRefresh: true,
        onUpdate: (s) => gsap.set("#barraTaller", { scaleX: s.progress }) },
    });
    gsap.utils.toArray(".obra").forEach((f) => {
      gsap.fromTo(f.querySelector("img"), { xPercent: -7 }, { xPercent: 7, ease: "none", scrollTrigger: { trigger: f, containerAnimation: mover, start: "left right", end: "right left", scrub: true } });
      gsap.from(f.querySelector("figcaption"), { autoAlpha: 0, x: 40, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: f, containerAnimation: mover, start: "left 75%" } });
    });
  }
  const tarjetas = gsap.utils.toArray(".tarjeta");
  tarjetas.forEach((t, i) => t.style.setProperty("--i", i));
  tarjetas.forEach((t, i) => {
    if (i === tarjetas.length - 1) return;
    gsap.to(t, { scale: 0.94, filter: "brightness(0.45)", ease: "none",
      scrollTrigger: { trigger: tarjetas[i + 1], start: "top bottom", end: () => `top ${parseFloat(getComputedStyle(tarjetas[i + 1]).top)}px`, scrub: 0.3, invalidateOnRefresh: true } });
  });
  // la tabla de precios se escribe fila a fila
  gsap.from(".tabla tr", { autoAlpha: 0, x: -16, duration: 0.6, ease: "power2.out", stagger: 0.05, scrollTrigger: { trigger: ".tabla", start: "top 78%" } });
});

/* ---------- Reserva ---------- */
const DIAS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
const DIAS_LARGOS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const HORAS = ["9:00", "9:30", "10:30", "11:00", "12:30", "13:00", "16:00", "16:30", "17:30", "18:00", "19:00", "19:30"];
const estado = { motivo: "Primera visita", dia: null, hora: null };
const cajaDias = document.getElementById("dias"), cajaHoras = document.getElementById("horas"), resumen = document.getElementById("resumen");
const hoy = new Date(); hoy.setHours(12, 0, 0, 0);
const fechas = Array.from({ length: 7 }, (_, i) => { const d = new Date(hoy); d.setDate(hoy.getDate() + i + 1); return d; });
const ocupado = (dia, h) => ((dia.getDate() * 7 + h * 13) % 5) === 0 || ((dia.getDate() + h) % 7) === 3;

fechas.forEach((d, i) => {
  const b = document.createElement("button");
  b.type = "button"; b.className = "dia"; b.setAttribute("aria-pressed", "false");
  b.innerHTML = `<small>${DIAS[d.getDay()]}</small><b class="num">${d.getDate()}</b>`;
  b.setAttribute("aria-label", `${DIAS_LARGOS[d.getDay()]} ${d.getDate()}`);
  if (d.getDay() === 0) { b.disabled = true; b.title = "Cerrado"; }
  b.addEventListener("click", () => elegirDia(i));
  cajaDias.appendChild(b);
});
function elegirDia(i) {
  estado.dia = i; estado.hora = null;
  [...cajaDias.children].forEach((b, j) => b.setAttribute("aria-pressed", String(j === i)));
  pintarHoras(); pintarResumen();
}
function pintarHoras() {
  cajaHoras.innerHTML = "";
  const d = fechas[estado.dia];
  HORAS.forEach((h, k) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "hora"; b.textContent = h; b.setAttribute("aria-pressed", "false");
    const hh = parseFloat(h);
    const cerrada = (d.getDay() === 5 && hh >= 15) || (d.getDay() === 6 && (hh < 10 || hh >= 13));
    if (cerrada || ocupado(d, k)) { b.disabled = true; b.setAttribute("aria-label", `${h}, no disponible`); }
    b.addEventListener("click", () => { estado.hora = h; [...cajaHoras.children].forEach((x) => x.setAttribute("aria-pressed", String(x === b))); pintarResumen(); });
    cajaHoras.appendChild(b);
  });
}
function textoCita() { const d = fechas[estado.dia]; return `${DIAS_LARGOS[d.getDay()]} ${d.getDate()}${estado.hora ? ` a las ${estado.hora}` : ""}`; }
function pintarResumen() {
  resumen.textContent = estado.dia === null ? "Elige día y hora" : `${estado.motivo} · ${textoCita()}${estado.hora ? "" : " · falta la hora"}`;
}
document.querySelectorAll("#motivos .chip").forEach((c, _, todos) => c.addEventListener("click", () => {
  todos.forEach((x) => x.setAttribute("aria-pressed", String(x === c))); estado.motivo = c.textContent; pintarResumen();
}));
// día por defecto: el primero abierto
elegirDia(fechas.findIndex((d) => d.getDay() !== 0));
const primeraLibre = [...cajaHoras.children].find((b) => !b.disabled && parseFloat(b.textContent) >= 16) || [...cajaHoras.children].find((b) => !b.disabled);

const form = document.getElementById("formulario"), reserva = document.getElementById("reserva");
const nombre = document.getElementById("nombre"), tel = document.getElementById("tel"), enviar = document.getElementById("enviar");
function validar() {
  const okN = nombre.value.trim().length > 1, okT = /^[6-9]\d{8}$/.test(tel.value.replace(/\s/g, ""));
  nombre.setAttribute("aria-invalid", String(!okN)); tel.setAttribute("aria-invalid", String(!okT));
  if (!estado.hora) resumen.textContent = "Elige una hora para reservar";
  return okN && okT && estado.hora;
}
[nombre, tel].forEach((el) => el.addEventListener("input", () => el.removeAttribute("aria-invalid")));
function confirmar() {
  document.getElementById("confirmTexto").textContent = `${estado.motivo}, el ${textoCita()}. Te esperamos en la calle de la Cuchillería; te llegará un SMS con la hora y cómo llegar.`;
  reserva.classList.add("hecha");
  document.getElementById("confirmada").focus({ preventScroll: true });
}
form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!validar()) return;
  enviar.setAttribute("aria-busy", "true"); enviar.firstChild.textContent = "Reservando…";
  setTimeout(() => { enviar.removeAttribute("aria-busy"); enviar.firstChild.textContent = "Reservar este hueco"; confirmar(); }, 900);
});
document.getElementById("otra").addEventListener("click", () => reserva.classList.remove("hecha"));

// estados para el vídeo: ?estado=elegido | error | enviada
const est = params.get("estado");
if (est && primeraLibre) {
  primeraLibre.click();
  if (est === "elegido" || est === "enviada") { nombre.value = "Ane"; tel.value = "600 000 000"; }
  if (est === "error") { tel.value = "600 00"; validar(); }
  if (est === "enviada") confirmar();
}

/* recalcular tras cargar fuentes e imágenes */
document.fonts?.ready.then(() => ScrollTrigger.refresh());
addEventListener("load", () => ScrollTrigger.refresh());
