import { masa } from "./masa.js";
gsap.registerPlugin(ScrollTrigger);
const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
const movil = matchMedia("(max-width: 760px)").matches;
const lim = gsap.utils.clamp(0, 1), tramo = (x, a, b) => lim((x - a) / (b - a));
const suave = gsap.parseEase("power2.inOut");
const euros = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ".") + " €";
const cifras = (el, n) => {
  const t = euros(n); if (el.dataset.t === t) return; el.dataset.t = t;
  el.innerHTML = [...t].map((c) => /\d|€/.test(c) ? `<span>${c}</span>` : `<span class="p">${c}</span>`).join("");
};

let lenis;
if (!navigator.webdriver && !quieto && !movil) {
  lenis = new Lenis({ lerp: 0.08, wheelMultiplier: 1.4 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
const ir = (y) => lenis ? lenis.scrollTo(y) : window.scrollTo({ top: y, behavior: quieto ? "auto" : "smooth" });
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const d = $(a.getAttribute("href")); if (!d) return;
  e.preventDefault(); if (a.dataset.casa) elegir(a.dataset.casa);
  ir(d.getBoundingClientRect().top + scrollY);
});

/* ---------- las cuatro casas ---------- */
const CASAS = [
  { id: "casa", corto: "Varea", nombre: "Casa en Varea", c: "var(--rubor)", que: "Adosada de 118 m², tres dormitorios y jardín de 40 m²", malo: [["Gotera sobre el pasillo", 640], ["Una ventana que no cierra", 310], ["Grieta quieta desde 2011", 90], ["Humedad en el zócalo", 1150]], bueno: "Sol en el salón desde las nueve y el Ebro a diez minutos andando.", precio: 186000, resto: 14670, alt: "Maqueta de arcilla de una casa roja de dos plantas con tejado verde" },
  { id: "bloque", corto: "Avenida de la Paz", nombre: "Tercero en Avenida de la Paz", c: "var(--cielo)", que: "Piso de 92 m², tres dormitorios y balcón corrido", malo: [["Baño de 1994", 3900], ["Ascensor de tres personas", null], ["Un dormitorio da a patio y tiene poca luz", null]], bueno: "Cocina reformada, vecinos tranquilos y el autobús en la puerta.", precio: 158000, resto: 12610, alt: "Maqueta de un bloque de seis plantas con la tercera pintada de rojo" },
  { id: "atico", corto: "Ruavieja", nombre: "Ático en Ruavieja", c: "var(--crema)", que: "76 m² bajo cubierta, dos dormitorios, casco antiguo", malo: [["62 peldaños y sin ascensor", null], ["Carcoma en una viga", 1280], ["Dos radiadores que no calientan", 420]], bueno: "Vigas a la vista, techos de tres metros y las torres de la Redonda desde la cama.", precio: 212000, resto: 16590, alt: "Maqueta de un edificio estrecho amarillo con el ático azul y el tejado rojo" },
  { id: "bajo", corto: "Cascajos", nombre: "Bajo con patio en Cascajos", c: "var(--mostaza)", que: "88 m², dos dormitorios y patio de 35 m²", malo: [["Se oye la puerta del portal", 980], ["Patio sin desagüe", 1340], ["Al salón no le da el sol en invierno", null]], bueno: "Un arce que da sombra a la mesa y entrada directa desde la calle.", precio: 171000, resto: 13570, alt: "Maqueta de un edificio bajo rosa y verde con patio, árbol y mesa" },
];
const total = (c) => c.precio + c.resto + c.malo.reduce((s, m) => s + (m[1] ?? 0), 0);
$("#fichas").innerHTML = CASAS.map((c) => `
<article class="casa" id="${c.id}" style="--c:${c.c}">
  <button class="maqueta" type="button" aria-label="Apretar la maqueta: ${c.nombre}"><img src="img/${c.id}.webp" width="900" height="900" alt="${c.alt}"></button>
  <div class="ficha">
    <h3>${c.nombre}</h3><p class="que">${c.que}</p>
    <h4>Lo malo</h4>
    <ul class="lista">${c.malo.map(([t, n]) => `<li>${t}<b>${n ? euros(n) : "No tiene arreglo"}</b></li>`).join("")}</ul>
    <h4>Lo bueno</h4><p>${c.bueno}</p>
    <div class="cuenta"><p><strong>${euros(total(c))}</strong>Todo incluido. Precio de venta: ${euros(c.precio)}</p><a class="boton" href="#reserva" data-casa="${c.id}">Pedir visita</a></div>
  </div>
</article>`).join("");
$$(".maqueta").forEach((b) => b.addEventListener("click", () => {
  gsap.timeline().to(b.firstChild, { scaleY: .82, scaleX: 1.1, duration: .12, ease: "power2.out" }).to(b.firstChild, { scaleY: 1, scaleX: 1, duration: 1.1, ease: "elastic.out(1,.42)" });
}));

/* ---------- reserva ---------- */
const estado = { casa: "casa", dia: 0, hora: "11:00" };
const FIESTAS = ["1/1", "6/1", "1/5", "9/6", "11/6", "15/8", "21/9", "12/10", "8/12", "25/12"];
const dias = []; for (let d = new Date(), i = 1; dias.length < 6; i++) { const x = new Date(d); x.setDate(d.getDate() + i); if (x.getDay() && !FIESTAS.includes(`${x.getDate()}/${x.getMonth() + 1}`)) dias.push(x); }
const fd = (d, o) => new Intl.DateTimeFormat("es-ES", o).format(d);
const op = (n, v, html, ok) => `<label class="op"><input type="radio" name="${n}" value="${v}" ${ok ? "checked" : ""}><span>${html}</span></label>`;
$("#op-casa").innerHTML = CASAS.map((c, i) => op("casa", c.id, `<img src="img/${c.id}.webp" width="150" height="150" alt="">${c.corto}`, !i)).join("");
$("#op-dia").innerHTML = dias.map((d, i) => op("dia", i, `${fd(d, { weekday: "long" })}<br>${fd(d, { day: "numeric", month: "short" })}`, !i)).join("");
$("#op-hora").innerHTML = ["10:00", "11:00", "12:30", "17:00", "18:30"].map((h) => op("hora", h, h, h === "11:00")).join("");
const frase = () => { const c = CASAS.find((x) => x.id === estado.casa); return `${c.nombre}, el ${fd(dias[estado.dia], { weekday: "long", day: "numeric", month: "long" }).replace(",", "")} a las ${estado.hora}`; };
const pintar = () => { $("#resumen").textContent = frase() + "."; };
function elegir(id) { estado.casa = id; $(`#op-casa [value="${id}"]`).checked = true; pintar(); }
$("#formulario").addEventListener("change", (e) => { if (e.target.name in estado) { estado[e.target.name] = e.target.value; pintar(); } });
$("#formulario").addEventListener("submit", (e) => {
  e.preventDefault();
  const n = $("#nombre"), t = $("#telefono"), mn = n.value.trim().length < 2, mt = t.value.replace(/\D/g, "").length < 9;
  n.setAttribute("aria-invalid", mn); t.setAttribute("aria-invalid", mt);
  $("#aviso").textContent = mn ? "Escribe tu nombre para saber a quién esperamos." : mt ? "Al teléfono le faltan cifras. Son nueve." : "";
  if (mn || mt) return (mn ? n : t).focus();
  $("#hecho-t").textContent = `${n.value.trim()}, te esperamos en la puerta. ${frase()}. Llevamos la lista impresa.`;
  $("#formulario").style.display = "none"; $("#hecho").hidden = false; $("#hecho").focus({ preventScroll: true });
  if (!quieto) gsap.fromTo("#hecho img", { rotation: -24, y: -80 }, { rotation: 0, y: 0, duration: 1.4, ease: "elastic.out(1,.5)" });
  ScrollTrigger.refresh();
  const arriba = $("#reserva").getBoundingClientRect().top + scrollY + 1;
  if (lenis) { lenis.resize(); lenis.scrollTo(arriba, { immediate: true }); } else window.scrollTo({ top: arriba, behavior: "instant" });
});
$$(".datos input").forEach((i) => i.addEventListener("input", () => { i.removeAttribute("aria-invalid"); $("#aviso").textContent = ""; }));
$("#cambiar").addEventListener("click", () => { $("#hecho").hidden = true; $("#formulario").style.display = ""; ScrollTrigger.refresh(); });
pintar();

/* ---------- hero: secuencia de arcilla ---------- */
const carpeta = movil ? "img/hero-movil/" : "img/hero/";
const lienzo = $("#arcilla");
const { n: N, puntos } = await (await fetch(carpeta + "puntos.json")).json();
const barro = masa(lienzo, { ancho: movil ? 660 : 1440, alto: movil ? 1320 : 900, radio: movil ? .17 : .1 });
const cuadros = Array(N).fill(null);
let objetivo = 0, actual = 0, puesto = -1, sucio = true;
const cargar = (i) => new Promise((ok) => { const im = new Image(); im.onload = () => { cuadros[i] = im; sucio = true; ok(); }; im.onerror = ok; im.src = `${carpeta}${String(i).padStart(3, "0")}.webp`; });
(async () => {
  await cargar(0); if (quieto) return;
  const orden = [8, 4, 2, 1].flatMap((p) => Array.from({ length: Math.ceil(N / p) }, (_, k) => k * p)).filter((x, i, a) => a.indexOf(x) === i);
  for (let i = 0; i < orden.length; i += 12) await Promise.all(orden.slice(i, i + 12).map(cargar));
})();
const cercano = (i) => { for (let d = 0; d < N; d++) { if (cuadros[i - d]) return i - d; if (cuadros[i + d]) return i + d; } return -1; };

const DEF = [
  { k: "gotera", t: "Gotera sobre el pasillo", s: "Cambiar seis tejas, 640 €", n: 640, de: .165, a: .245, izq: true },
  { k: "ventana", t: "No cierra del todo", s: "Ajustar el marco, 310 €", n: 310, de: .275, a: .355, izq: false },
  { k: "humedad", t: "Humedad en el zócalo", s: "Picar y drenar, 1.150 €", n: 1150, de: .385, a: .455, izq: true },
  { k: "grieta", t: "Grieta quieta desde 2011", s: "Masilla y pintura, 90 €", n: 90, de: .475, a: .535, izq: false },
];
$("#marcas").innerHTML = DEF.map((d) => `<div class="marcaje ${d.izq ? "izq" : ""}"><i></i><div><strong>${d.t}</strong><span>${d.s}</span></div></div>`).join("");
const marcas = $$(".marcaje");
if (movil) marcas.forEach((m) => { const c = m.lastElementChild; $("#marcas").append(c); c.className = "nota-movil"; m._c = c; });
const titular = $("#titular"), suma = $("#suma"), bueno = $("#bueno"), velo = $("#velo");
cifras($("#suma-n"), 0);

function escena(p) { // p: 0..1 del recorrido; los fotogramas acaban en .88, antes de que suba la sección de casas
  const q = lim(p / .88), f = q * (N - 1);
  const a = 1 - tramo(q, .03, .1);
  gsap.set(titular, { autoAlpha: a, y: -(1 - a) * 60 });
  let s = 0;
  DEF.forEach((d, i) => {
    const v = suave(Math.min(tramo(q, d.de - .02, d.de), 1 - tramo(q, d.a, d.a + .02)));
    s += d.n * suave(tramo(q, d.de - .02, d.de + .015));
    const c = puntos[d.k], j = Math.min(N - 2, Math.floor(f)), r = f - j;
    const x = c[j][0] + (c[j + 1][0] - c[j][0]) * r, y = c[j][1] + (c[j + 1][1] - c[j][1]) * r;
    const [px, py] = barro.aPantalla(x, y);
    gsap.set(marcas[i], { x: px, y: py, autoAlpha: v }); gsap.set(marcas[i].firstElementChild, { scale: 1.7 - .7 * v });
    const caja = marcas[i]._c ?? marcas[i].lastElementChild;
    gsap.set(caja, { scaleX: .7 + .3 * v, scaleY: 1.25 - .25 * v, autoAlpha: v });
  });
  cifras($("#suma-n"), s);
  gsap.set(suma, { autoAlpha: Math.min(tramo(q, .145, .17), 1 - tramo(q, .555, .585)) });
  const b = Math.min(suave(tramo(q, .63, .7)), 1 - tramo(q, .79, .83));
  gsap.set(bueno, { autoAlpha: b, scaleY: 1.3 - .3 * b, transformOrigin: "0 0" });
  gsap.set(velo, { opacity: tramo(p, .826, .85) });
  objetivo = f;
}
if (!quieto) ScrollTrigger.create({ trigger: "#inicio", start: "top top", end: "bottom bottom", onUpdate: (s) => escena(s.progress), onRefresh: (s) => { barro.medir(); sucio = true; escena(s.progress); } });
else barro.medir();

/* ---------- pie: rótulo ---------- */
const rot = masa($("#rotulo"), { ancho: 2000, alto: 760, radio: .075, alfa: true });
{ const im = new Image(); im.onload = () => { rot.imagen(im); rot.medir(); rot.pintar(0, true); }; im.src = "img/rotulo.webp"; }
addEventListener("resize", () => { barro.medir(); rot.medir(); sucio = true; rot.pintar(0, true); });

gsap.ticker.add((t, dt) => {
  actual += (objetivo - actual) * (navigator.webdriver ? .5 : .3); if (Math.abs(objetivo - actual) < .02) actual = objetivo;
  const i = cercano(Math.round(actual));
  if (i >= 0 && (i !== puesto || sucio)) { if (cuadros[i]) barro.imagen(cuadros[i]); puesto = i; barro.pintar(dt, true); sucio = false; }
  else barro.pintar(dt);
  rot.pintar(dt);
});

if (!quieto) {
  /* ---------- casas que se aplastan bajo la siguiente ---------- */
  const casas = $$(".casa");
  casas.forEach((c, i) => {
    const m = $(".maqueta", c);
    gsap.timeline({ scrollTrigger: { trigger: c, start: i ? "top 85%" : "top 60%", end: i ? "top 5%" : "top top", scrub: .3 } })
      .fromTo(m, { y: movil ? -60 : -150, scaleY: 1.12, scaleX: .94 }, { y: 0, ease: "power2.in", duration: .6 })
      .to(m, { scaleY: .88, scaleX: 1.07, duration: .16, ease: "power2.out" }).to(m, { scaleY: 1, scaleX: 1, duration: .24, ease: "power1.inOut" });
    if (casas[i + 1] && !movil) gsap.to(c.children, { scaleY: .8, y: 60, autoAlpha: 0, transformOrigin: "50% 100%", ease: "none", scrollTrigger: { trigger: casas[i + 1], start: "top 70%", end: "top top", scrub: .3 }, immediateRender: false });
  });

  /* ---------- bolas del precio ---------- */
  const PASOS = [186000, 13020, 2190, 1650], cuenta = { n: 0 }, nTotal = $("#total-n"); cifras(nTotal, 0);
  const tl = gsap.timeline({ scrollTrigger: { trigger: "#precio", start: "top 70%", end: "bottom bottom", scrub: .3 }, onUpdate: () => cifras(nTotal, cuenta.n) });
  let ac = 0;
  $$(".bola").forEach((b, i) => {
    const im = $("img", b), t0 = i ? .75 + i * .62 : 0; ac += PASOS[i];
    tl.fromTo(im, { y: () => -innerHeight * 1.15, rotation: i % 2 ? 30 : -30 }, { y: 0, rotation: 0, ease: "power2.in", duration: .5 }, t0)
      .fromTo($("i", b), { opacity: 0, scale: .4 }, { opacity: 1, scale: 1, duration: .5, ease: "power2.in" }, t0)
      .to(im, { scaleY: .82, scaleX: 1.1, duration: .1, ease: "power2.out" }, t0 + .5).to(im, { scaleY: 1.03, scaleX: .985, duration: .14, ease: "power1.inOut" }).to(im, { scaleY: 1, scaleX: 1, duration: .1 })
      .to(cuenta, { n: ac, duration: .3, ease: "power1.out" }, t0 + .48)
      .fromTo($("figcaption", b), { autoAlpha: 0 }, { autoAlpha: 1, duration: .16 }, t0 + .6);
  });
  tl.to({}, { duration: .5 });

  /* ---------- la canica rueda por el suelo ---------- */
  const pista = $("#pista"), svg = $("#suelo"), camino = $("path", svg), canica = $("#canica"), dibujo = $("b", canica), pasos = $$(".paso");
  let A, V, H, D, base;
  const suelo = (x) => {
    const u = x / V, hoyo = (A - V * (movil ? .3 : .3)); const g = Math.exp(-(((x - hoyo) / (D * 1.25)) ** 2));
    return base + H * (.05 * Math.sin(u * 3.1 + .6) + .028 * Math.sin(u * 6.7) + .03 * Math.sin(u * 1.3)) + g * D * .5;
  };
  const montar = () => {
    V = innerWidth; H = $("#revision .fijo").clientHeight; D = canica.offsetWidth; base = H * (movil ? .7 : .8);
    const pos = movil ? [.05, 1.0, 1.95, 2.9, 3.85, 4.8, 5.75] : [.05, .78, 1.3, 1.92, 2.54, 3.16, 3.84]; A = V * (movil ? 6.75 : 4.84);
    pista.style.width = A + "px"; svg.setAttribute("width", A); svg.setAttribute("height", H);
    pasos.forEach((p, i) => { p.style.left = pos[i] * V + (movil ? 0 : 0) + "px"; p.style.setProperty("--w", movil ? V * .88 + "px" : V * (i === 0 ? .5 : i === 6 ? .56 : .34) + "px"); });
    let d = `M0 ${H + 4}`; for (let x = 0; x <= A + 12; x += 12) d += `L${x} ${suelo(x).toFixed(1)}`; camino.setAttribute("d", d + `L${A + 12} ${H + 4}Z`);
  };
  const rodar = (p) => {
    const off = p * (A - V), sx = V * (.12 + (.7 - .12) * p), x = off + sx - 0, y = suelo(x), m = (suelo(x + 4) - suelo(x - 4)) / 8, h = Math.hypot(1, m), R = D / 2;
    gsap.set(pista, { x: -off }); gsap.set(canica, { x: sx + m / h * R - R, y: y - R / h - R });
    const ang = x / (Math.PI * D) * 36, k = ((Math.round(ang) % 36) + 36) % 36;
    dibujo.style.backgroundPosition = `${(k % 6) * 20}% ${Math.floor(k / 6) * 20}%`;
  };
  montar(); rodar(0);
  ScrollTrigger.create({ trigger: "#revision", start: "top top", end: () => "+=" + (A - V) * (movil ? .8 : 1), pin: "#revision .fijo", scrub: true, onRefreshInit: montar, onRefresh: (s) => rodar(s.progress), onUpdate: (s) => rodar(s.progress) });
} else {
  $("#velo").remove(); $("#marcas").remove(); cifras($("#total-n"), 202860);
  document.documentElement.classList.add("quieto");
}

/* ---------- cabecera y barra ---------- */
const cab = $("#cabecera"), barra = $("#barra-movil"); let ant = 0;
const sitio = () => {
  const y = scrollY, v = innerHeight; if (Math.abs(y - ant) > 4) { cab.classList.toggle("fuera", y > ant && y > v * .5); ant = y; }
  const en = (s) => { const r = $(s).getBoundingClientRect(); return r.top < 60 && r.bottom > 60; };
  cab.classList.toggle("oscura", en("#revision"));
  const rr = $("#reserva").getBoundingClientRect(); barra.classList.toggle("dentro", $("#casas").getBoundingClientRect().top < v * .3 && rr.top > v * .75);
};
addEventListener("scroll", sitio, { passive: true }); sitio();
document.fonts.ready.then(() => ScrollTrigger.refresh());
