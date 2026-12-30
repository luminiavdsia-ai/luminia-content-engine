import { crear } from "./escena.js";
gsap.registerPlugin(ScrollTrigger, SplitText);
const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches, movil = matchMedia("(max-width: 760px)").matches;
const { clamp, interpolate } = gsap.utils; const tr = (a, b, x) => { x = clamp(0, 1, (x - a) / (b - a)); return x * x * (3 - 2 * x); };

// Lenis con el reloj de GSAP; en grabación (navigator.webdriver) no arranca.
let lenis;
if (!navigator.webdriver && !quieto && !movil) {
  lenis = new Lenis({ lerp: .08, wheelMultiplier: 1.3 });
  lenis.on("scroll", ScrollTrigger.update); gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
}
$$('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => { const d = $(a.getAttribute("href")); if (!d) return; e.preventDefault(); lenis ? lenis.scrollTo(d, { duration: 1.6 }) : d.scrollIntoView({ behavior: "instant" }); }));

// ---------- fotogramas clave: curva cúbica monótona por componente ----------
function pista(claves) {
  const ts = claves.map((k) => k.t), campos = Object.keys(claves[0]).filter((k) => k !== "t"), n = ts.length;
  const curva = (v) => { const d = [], m = []; for (let i = 0; i < n - 1; i++) d[i] = (v[i + 1] - v[i]) / (ts[i + 1] - ts[i]); m[0] = 0; m[n - 1] = 0;
    for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]);
    return (p) => { let i = 0; while (i < n - 2 && p > ts[i + 1]) i++; const h = ts[i + 1] - ts[i], x = clamp(0, 1, (p - ts[i]) / h), x2 = x * x, x3 = x2 * x; return (2 * x3 - 3 * x2 + 1) * v[i] + (x3 - 2 * x2 + x) * h * m[i] + (3 * x2 - 2 * x3) * v[i + 1] + (x3 - x2) * h * m[i + 1]; }; };
  const f = {}; for (const c of campos) f[c] = Array.isArray(claves[0][c]) ? claves[0][c].map((_, k) => curva(claves.map((q) => q[c][k]))) : curva(claves.map((q) => q[c]));
  return (p) => { const e = {}; for (const c of campos) e[c] = Array.isArray(f[c]) ? f[c].map((g) => g(p)) : f[c](p); return e; };
}
const HERO = pista(movil ? [
  { t: 0, luz: [-.04, .535, .10], cam: [.12, 2.62, 4.6], mira: [.12, 2.62, -1.9], fuerza: 2.7, radio: .02, fov: 29.5, relleno: 0 },
  { t: .10, luz: [-.04, .535, .10], cam: [.12, 2.62, 4.6], mira: [.12, 2.62, -1.9], fuerza: 2.7, radio: .02, fov: 29.5, relleno: 0 },
  { t: .32, luz: [-.01, .60, .14], cam: [.05, 1.7, 5.4], mira: [.05, 1.6, -1.9], fuerza: 3.6, radio: .02, fov: 47, relleno: 0 },
  { t: .60, luz: [.35, 2.75, 1.4], cam: [0, 1.5, 4.7], mira: [0, 1.5, -1.9], fuerza: 7, radio: .03, fov: 42, relleno: 0 },
  { t: .84, luz: [.5, 2.9, 1.7], cam: [0, 1.45, 4.3], mira: [0, 1.45, -1.9], fuerza: 11, radio: .03, fov: 42, relleno: 0 },
  { t: 1, luz: [.5, 3.6, 1.7], cam: [0, 1.45, 1.6], mira: [0, 1.45, -1.9], fuerza: 14, radio: .03, fov: 42, relleno: 1 },
] : [
  { t: 0, luz: [-.03, .585, .09], cam: [.1, 2.14, 3.7], mira: [.1, 2.36, -1.9], fuerza: 2.7, radio: .02, fov: 36, relleno: 0 },
  { t: .10, luz: [-.03, .585, .09], cam: [.1, 2.14, 3.7], mira: [.1, 2.36, -1.9], fuerza: 2.7, radio: .02, fov: 36, relleno: 0 },
  { t: .32, luz: [-.01, .60, .14], cam: [.05, 1.45, 5.5], mira: [.05, 1.45, -1.9], fuerza: 3.6, radio: .02, fov: 36, relleno: 0 },
  { t: .60, luz: [.55, 1.75, 1.05], cam: [-.55, 1.1, 4.0], mira: [-.55, 1.05, -1.9], fuerza: 7, radio: .03, fov: 36, relleno: 0 },
  { t: .84, luz: [.95, 2.5, 1.5], cam: [-.75, 1.0, 3.3], mira: [-.75, .97, -1.9], fuerza: 11, radio: .03, fov: 36, relleno: 0 },
  { t: 1, luz: [.95, 3.2, 1.5], cam: [-.75, 1.1, .9], mira: [-.75, 1.1, -1.9], fuerza: 14, radio: .03, fov: 36, relleno: 1 },
]);
// la cómoda: en cada objeto la bombilla llega pegada (sombra enorme) y luego se aparta (tamaño real)
const X = [0, 1.05, 2.1, 3.15];
const CERCA = movil ? [[-.09, .045, .085], [-.055, .032, .075], [-.062, .042, .085], [-.045, .02, .066]] : [[-.13, .05, .085], [-.105, .035, .075], [-.105, .045, .085], [-.05, .02, .066]];
const claveR = [{ t: 0, luz: [-.75, .5, .4], cam: movil ? [.09, .30, 1.5] : [.13, .25, 1.12], mira: movil ? [.09, .27, -.4] : [.13, .2, -.4], fuerza: 0, fov: 36 }];
X.forEach((x, i) => {
  const c = CERCA[i], t0 = .035 + i * .225, dx = movil ? .09 : .15, cy = movil ? .30 : .235, my = movil ? .27 : .2, z = movil ? 1.5 : 1.12;
  const cam = (d = 0) => ({ cam: [x + dx + d, cy, z], mira: [x + dx + d, my, -.4], fov: 36 });
  claveR.push({ t: t0 + .03, luz: [x + c[0], c[1], c[2]], fuerza: 2.3, ...cam() }, { t: t0 + .095, luz: [x + c[0] + .012, c[1], c[2]], fuerza: 2.3, ...cam(.008) }, { t: t0 + .15, luz: [x - .16, .52, .40], fuerza: 5, ...cam(.02) }, { t: t0 + .18, luz: [x - .10, .52, .40], fuerza: 5, ...cam(.03) });
});
const u = claveR.at(-1); claveR.push({ ...u, t: .96, fuerza: .5, luz: [3.1, 1.1, .3] }, { ...u, t: 1, fuerza: 0, luz: [3.1, 1.2, .3] });
const REPISA = pista(claveR);

// ---------- escena activa ----------
const est = { zona: "hero", hero: 0, repisa: 0, alba: 0, enc: 0, px: 0, py: 0 }; let G, sucio = true, visible = true;
const lienzo = $("#lienzo"), titular = $("#titular"), paredes = $$(".pared");
const pxm = (e, z) => innerHeight / (2 * Math.tan(e.fov * Math.PI / 360) * (e.cam[2] - z));
const ANCLA = movil ? { h: [.14, 2.2], tam: .255 } : { h: [.27, 1.86], tam: .40 };
const TEXTO = movil ? [[.17, .25, .066, .048], [.195, .36, .055, .048], [.21, .27, .053, .047], [.195, .235, .050, .048]] : [[.33, .235, .088, .062], [.505, .37, .080, .062], [.48, .27, .076, .062], [.345, .22, .070, .062]];

function hero() {
  const p = est.hero, e = HERO(p); e.fuerza *= est.enc; const f = 1 - tr(.08, .3, p);
  e.luz[0] += est.px * .05 * f; e.luz[1] += est.py * -.03 * f; e.miraS = [0, .55, -.25]; G.pinta(e);
  const [x, y] = G.donde([ANCLA.h[0], ANCLA.h[1], -1.9]), s = pxm(e, -1.9) * ANCLA.tam / 88, o = 1 - tr(.27, .36, p);
  titular.style.transform = `translate(${x}px,${y}px) scale(${s}) translate(-50%,-50%)`; titular.style.opacity = o; titular.style.visibility = o < .01 ? "hidden" : "visible";
}
function repisa() {
  const p = est.repisa, e = REPISA(p); e.repisa = 1; e.radio = p > .69 ? .005 : .008; e.fuerza = Math.max(e.fuerza, 0); e.miraS = [e.luz[0] + .1, .06, -.4]; e.relleno = Math.max(1 - tr(0, .02, p), tr(.95, .985, p)); e.fondo = [19 / 255, 17 / 255, 13 / 255]; G.pinta(e); const k = pxm(e, -.4);
  paredes.forEach((d, i) => {
    const t0 = .035 + i * .225, a = tr(t0 + .012, t0 + .04, p) * (1 - tr(t0 + .098, t0 + .118, p)), b = tr(t0 + .132, t0 + .152, p) * (1 - (i < 3 ? tr(t0 + .20, t0 + .225, p) : tr(t0 + .19, t0 + .205, p)));
    const on = a > .005 || b > .005; d.style.visibility = on ? "visible" : "hidden"; if (!on) return;
    const [x, y] = G.donde([X[i] + TEXTO[i][0], TEXTO[i][1], -.4]); d.style.transform = `translate(${x}px,${y}px)`;
    const [ia, co] = d.children; ia.style.fontSize = Math.min(k * TEXTO[i][2], movil ? 58 : 130) + "px"; co.style.fontSize = Math.min(k * TEXTO[i][3], movil ? 38 : 84) + "px"; ia.style.opacity = a; co.style.opacity = b;
  });
  const c = tr(.945, .97, p), ci = $("#cierre-repisa"); ci.style.visibility = c > .01 ? "visible" : "hidden"; ci.style.opacity = c;
}
function alba() {
  const p = est.alba; const a = tr(0, .75, p);
  G.pinta({ luz: [0, 5, 0], fuerza: 0, noche: .02 + .012 * a, alba: .12 + 1.0 * a, sol: [-.30, .52 - .24 * a, 1], relleno: 1 - tr(.02, .3, p), fondo: [19 / 255, 17 / 255, 13 / 255], cam: movil ? [.02, .85, 5.4] : [-.75, 1.12, 4.5], mira: movil ? [.02, .78, -1.9] : [-.75, 1.08, -1.9], fov: movil ? 42 : 34 });
}
const pintores = { hero, repisa, alba };
let lentos = 0, dpr = navigator.webdriver ? 1.5 : Math.min(devicePixelRatio, movil ? 1.75 : 1.5);
gsap.ticker.add((_, dt) => {
  if (!G || !visible) return;
  if (sucio) { sucio = false; pintores[est.zona](); if (!navigator.webdriver) { lentos = dt > 30 ? lentos + 1 : Math.max(0, lentos - 1); if (lentos > 24 && dpr > .75) { dpr *= .8; lentos = 0; G.calidad(dpr); } } }
});
const marca = () => (sucio = true);

// ---------- 1 · hero ----------
gsap.to(est, { hero: 1, ease: "none", scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom bottom", scrub: .3 }, onUpdate: () => marca() });
gsap.timeline({ scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom bottom", scrub: .3 } })
  .to("#pie-hero", { autoAlpha: 0, y: 24, duration: .07 }, .1)
  .set("#revelado", { visibility: "visible" }, .5)
  .from(SplitText.create("#revelado h2", { type: "lines", mask: "lines" }).lines, { yPercent: 140, stagger: .035, duration: .12, ease: "power3.out" }, .5)
  .from("#revelado p", { autoAlpha: 0, duration: .08 }, .62)
  .to("#revelado", { autoAlpha: 0, duration: .06 }, .885).set({}, {}, 1);

// ---------- 2 · una noche, de las nueve a las tres ----------
const HORAS = [["21:00", "A las nueve se enciende el portal. Es la hora en que casi todo lo demás cierra."], ["22:30", "Llega quien sale tarde de trabajar y nunca puede ir a nada entre semana."], ["0:00", "Los niños duermen. Hay quien se conecta desde la cocina, en voz baja."], ["1:00", "La hora de guardia. Está sin dar hasta las diez, para quien la necesite esa misma noche."], ["3:00", "Cerramos. Te llevas una hoja con lo que hoy hemos puesto a su tamaño."]];
$$(".capa").forEach((c) => { $(".reloj", c).innerHTML = "<b></b><b></b><i>:</i><b></b><b></b>"; $(".horas", c).innerHTML = HORAS.map((h) => `<p>${h[1]}</p>`).join(""); });
const digitos = $$(".reloj").map((r) => $$("b", r)), frases = $$(".horas").map((h) => $$("p", h)), oscura = $(".capa.oscura"); const MIN = [0, 90, 180, 240, 360]; const nocheE = { p: 0 };
function noche() {
  const p = nocheE.p, q = clamp(0, 4, (p - .04) / .92 * 5 - .5), i = Math.min(3, Math.floor(q)), f = q - i;
  const m = Math.round((MIN[i] + (MIN[i + 1] - MIN[i]) * tr(.28, .72, f)) / 5) * 5; const h = (21 + Math.floor(m / 60)) % 24, mm = m % 60; const s = [h > 9 ? String(h)[0] : "", String(h % 10), String(Math.floor(mm / 10)), String(mm % 10)];
  digitos.forEach((d) => d.forEach((b, k) => { if (b.textContent !== s[k]) { b.textContent = s[k]; if (!k) b.style.display = s[0] ? "" : "none"; } }));
  frases.forEach((l) => l.forEach((el, k) => { el.style.opacity = 1 - tr(.24, .42, Math.abs(q - k)); }));
  // la sombra sube en diagonal, como la de una lámpara que baja
  const y = 112 - 126 * tr(.06, .95, p) , inc = 14 * Math.sin(Math.PI * p); oscura.style.clipPath = `polygon(0 ${y + inc}%,100% ${y - inc}%,100% 101%,0 101%)`;
}
noche(); gsap.to(nocheE, { p: 1, ease: "none", onUpdate: noche, scrollTrigger: { trigger: "#noche", start: "top top", end: "bottom bottom", scrub: .3 } });

// ---------- 3 · la cómoda ----------
gsap.to(est, { repisa: 1, ease: "none", scrollTrigger: { trigger: "#repisa", start: "top top", end: "bottom bottom", scrub: .3 }, onUpdate: () => marca() });

// ---------- 4 · precio: las cifras suben a su línea ----------
$$(".tarifas > div").forEach((d) => gsap.from($("dd", d), { x: movil ? 16 : 60, opacity: .15, ease: "none", scrollTrigger: { trigger: d, start: "top 96%", end: "top 66%", scrub: .3 } }));

// ---------- 5 · reserva: el edificio ----------
const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"], noches = []; { const d = new Date(); while (noches.length < 5) { if (d.getDay()) noches.push(new Date(d)); d.setDate(d.getDate() + 1); } }
const TURNOS = ["21:00", "22:00", "23:00", "0:00", "1:00", "2:00"], LIBRES = ["00011", "01001", "10101", "01110", "11111", "01011"]; // la 1:00 se guarda siempre
const fachada = $("#fachada"); fachada.innerHTML = noches.map((d, i) => `<div class="noche">${i ? DIAS[d.getDay()].slice(0, 3) : "Hoy"}<small>${d.getDate()}</small></div>`).join("") + TURNOS.map((h, f) => noches.map((d, c) => LIBRES[f][c] === "1" ? `<button type="button" class="v libre" data-c="${c}" data-h="${h}" aria-pressed="false" aria-label="${c ? DIAS[d.getDay()] : "Hoy"} ${d.getDate()} a las ${h}, libre"><i class="p"></i><span>${h}</span></button>` : `<div class="v"><span aria-label="${h}, ocupada">${h}</span></div>`).join("")).join("");
let eleccion = null; const seccion = $("#reserva"), frase = () => `${eleccion.c ? "El " + DIAS[noches[eleccion.c].getDay()] + " " + noches[eleccion.c].getDate() : "Hoy"} a ${eleccion.h === "1:00" || eleccion.h === "0:00" ? "la" : "las"}${eleccion.h === "0:00" ? "s" : ""} ${eleccion.h}`;
fachada.addEventListener("click", (e) => { const b = e.target.closest(".libre"); if (!b) return; $$(".libre", fachada).forEach((x) => x.setAttribute("aria-pressed", x === b)); eleccion = { c: +b.dataset.c, h: b.dataset.h }; $("#elegida").textContent = frase(); $("#enviar").textContent = `Reservar ${frase().toLowerCase()}`; $("#aviso").textContent = ""; });
const nom = $("#nombre"), tel = $("#telefono");
$("#formulario").addEventListener("submit", (e) => {
  e.preventDefault(); const t = tel.value.replace(/\D/g, ""), malN = !nom.value.trim(), malT = t.length < 9; nom.setAttribute("aria-invalid", malN); tel.setAttribute("aria-invalid", malT);
  const falta = !eleccion ? "Falta la hora: toca una ventana encendida." : malN ? "Dinos cómo te llamas para saber por quién preguntar." : malT ? "Al móvil le faltan números: son nueve." : ""; $("#aviso").textContent = falta; if (falta) { (eleccion ? (malN ? nom : tel) : $(".libre", fachada)).focus({ preventScroll: true }); return; }
  const modo = $("input[name=modo]:checked").value; $("#hecho-titulo").textContent = `${frase()}, ${nom.value.trim()}`; $("#hecho-texto").textContent = `Sesión de 50 minutos ${modo}, 64 €. ${modo.includes("video") ? "Te mandamos el enlace por mensaje una hora antes." : "El portal estará encendido y no hace falta llamar al timbre."} Hasta entonces, apagamos el resto.`;
  $("#paso-hecho").hidden = false; $("#paso-elegir").hidden = true; seccion.classList.add("hecho"); $("#paso-hecho").focus({ preventScroll: true }); ScrollTrigger.refresh(); if (movil) seccion.scrollIntoView();
});
$("#cambiar").addEventListener("click", () => { $("#paso-hecho").hidden = true; $("#paso-elegir").hidden = false; seccion.classList.remove("hecho"); ScrollTrigger.refresh(); });
// las ventanas se encienden piso a piso al llegar
if (!quieto) gsap.from(".v.libre", { backgroundColor: "#121a21", color: "#8494a0", duration: .5, ease: "power2.out", stagger: { each: .07, from: "random" }, clearProps: "backgroundColor,color", scrollTrigger: { trigger: ".edificio", start: "top 62%" } });

// ---------- 6 · amanece ----------
gsap.to(est, { alba: 1, ease: "none", scrollTrigger: { trigger: "#alba", start: "top bottom", end: "bottom bottom", scrub: .3 }, onUpdate: () => marca() });

// ---------- cabecera, barra y visibilidad del lienzo ----------
const cab = $("#cabecera"), barra = $("#barra"), sec = Object.fromEntries(["hero", "noche", "repisa", "precio", "reserva", "alba"].map((i) => [i, $("#" + i)]));
function tono() {
  const y = scrollY + 40, dentro = (k) => y >= sec[k].offsetTop && y < sec[k].offsetTop + sec[k].offsetHeight, pr = (k) => (y - sec[k].offsetTop) / (sec[k].offsetHeight - innerHeight);
  cab.classList.toggle("tinta", (dentro("hero") && pr("hero") > .5) || (dentro("noche") && pr("noche") < .8) || (dentro("repisa") && [0, 1, 2, 3].some((i) => pr("repisa") > .16 + i * .225 && pr("repisa") < .235 + i * .225)));
  const v = (k) => scrollY < sec[k].offsetTop + sec[k].offsetHeight && scrollY + innerHeight > sec[k].offsetTop; const zona = v("alba") ? "alba" : v("repisa") ? "repisa" : v("hero") ? "hero" : ""; visible = !!zona; if (zona && zona !== est.zona) { est.zona = zona; $(".fijo", sec[zona]).prepend(lienzo); sucio = true; } 
  cab.classList.toggle("fuera", y > sec.precio.offsetTop + 60 && y < sec.alba.offsetTop);
  barra.classList.toggle("ver", scrollY > innerHeight * .9 && !v("reserva") && !v("alba"));
}
addEventListener("scroll", tono, { passive: true }); tono();
addEventListener("resize", () => { G?.medida(); sucio = true; });
if (!movil && !quieto) addEventListener("pointermove", (e) => { if (est.zona !== "hero" || est.hero > .32) return; gsap.to(est, { px: e.clientX / innerWidth * 2 - 1, py: e.clientY / innerHeight * 2 - 1, duration: 1.1, ease: "power3.out", overwrite: "auto", onUpdate: () => (sucio = true) }); });

// ---------- encender ----------
// el lienzo es uno solo: viaja dentro de la sección que se está viendo
$(".fijo", sec[est.zona]).prepend(lienzo);
document.fonts.ready.then(() => ScrollTrigger.refresh());
try {
  G = await crear(lienzo, { dpr }); window.__e = { G, est, marca };
  if (quieto) { est.enc = 1; sucio = true; } else gsap.to(est, { enc: 1, duration: 1.5, ease: "power2.out", delay: .15, onUpdate: () => (sucio = true) });
} catch (x) { console.warn(x); document.documentElement.classList.add("sin3d"); titular.style.cssText = "left:50%;top:40%;transform:translate(-50%,-50%);font-size:min(88px,13vw)"; }
