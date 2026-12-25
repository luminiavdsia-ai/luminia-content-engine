gsap.registerPlugin(ScrollTrigger);
const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
const grabando = navigator.webdriver;
const movil = () => innerWidth <= 760;

let lenis;
if (!grabando && !quieto) {
  lenis = new Lenis({ lerp: 0.08, wheelMultiplier: 1.4 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
const irA = (sel) => { const el = $(sel); if (!el) return; if (lenis) lenis.scrollTo(el, { duration: 1.4 }); else scrollTo({ top: el.getBoundingClientRect().top + scrollY, behavior: "instant" }); };
$$('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); irA(a.getAttribute("href")); }));

// ---------- hero ----------
const e = { az: 47, el: 15, d: 16.5, tx: 2.15, ty: 0, dx: 0, dy: 0, sep: [0.5, 1.4, 2.25, 2.9, 3.25], giro: [0, 0.35, -0.3, 0.5, -0.45], cierre: 3.6, ent: 1, z: 0, px: 0, py: 0 };
let pintar = () => {};
const vista = () => {
  const m = movil();
  e.d = m ? 26 : 13.4; e.dx = m ? -0.04 : -0.17; e.dy = m ? -0.17 : 0.13;
  return { frente: m ? 19.5 : 9 };
};
const V = vista();
const S = [...e.sep], G = [...e.giro];
const p = [0, 0, 0, 0, 0];

async function escena() {
  await document.fonts.load("20px Boldonse", "Perpalo 1,25").catch(() => {});
  const { THREE, crearBarra, entorno, DISCOS, FIN_DISCOS } = await import("./barra.js");
  const lienzo = $("#lienzo");
  const r = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true });
  r.setPixelRatio(Math.min(devicePixelRatio, 2));
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  const s = new THREE.Scene(); s.environment = entorno(r); s.environmentIntensity = 0.62;
  const luz = new THREE.DirectionalLight(0xfff4e6, 2); luz.position.set(6, 8, 7); luz.castShadow = true;
  luz.shadow.mapSize.set(2048, 2048); luz.shadow.radius = 5; luz.shadow.normalBias = 0.02;
  Object.assign(luz.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 0.1, far: 30 });
  s.add(luz, luz.target); luz.target.position.x = 1.5;
  const B = crearBarra({ lado: 1536, aniso: r.capabilities.getMaxAnisotropy() }); s.add(B.grupo);
  // pared del cielo: solo recoge la sombra
  const pared = new THREE.Mesh(new THREE.PlaneGeometry(80, 60), new THREE.ShadowMaterial({ color: 0x23152a, opacity: 0 })); s.add(pared);
  const cam = new THREE.PerspectiveCamera(28, 1, 0.02, 120);
  let w = 0, h = 0;
  const medir = () => { w = lienzo.clientWidth; h = lienzo.clientHeight; r.setSize(w, h, false); cam.aspect = w / h; pintar(); };
  r.shadowMap.autoUpdate = false;
  let sucio = false, huella = "";
  pintar = () => { sucio = true; };
  // como mucho un dibujo por fotograma, y ninguno cuando el rojo ya tapa la escena
  gsap.ticker.add(() => { if (sucio && e.z < 0.84) { sucio = false; dibujar(); } });
  const dibujar = () => {
    // las sombras solo cambian cuando se mueve un disco
    const h2 = p.join() + e.ent + e.cierre; if (h2 !== huella) { huella = h2; r.shadowMap.needsUpdate = true; }
    const d = e.d * Math.pow(0.15 / e.d, e.z);
    const az = (e.az + e.px) * Math.PI / 180, el = (e.el + e.py) * Math.PI / 180;
    cam.position.set(e.tx + Math.cos(el) * Math.cos(az) * d, e.ty + Math.sin(el) * d, Math.cos(el) * Math.sin(az) * d);
    cam.lookAt(e.tx, e.ty, 0);
    cam.setViewOffset(w, h, e.dx * w, e.dy * h, w, h);
    B.discos.forEach((g, i) => { const q = 1 - p[i]; g.position.x = DISCOS[i].x + S[i] * q * (1 + e.ent * 0.55); g.rotation.x = G[i] * q * (1 + e.ent * 5); });
    B.cierre.position.x = FIN_DISCOS + 0.02 + e.cierre; B.cierre.visible = e.cierre < 3.5;
    r.render(s, cam);
  };
  addEventListener("resize", medir); medir();
  if (quieto) { e.ent = 0; p.fill(1); e.cierre = 0; e.tx = 0.6; dibujar(); return; }
  gsap.to(e, { ent: 0, duration: 1.9, ease: "expo.out", onUpdate: pintar });
  if (!grabando && matchMedia("(pointer:fine)").matches) {
    const fx = gsap.quickTo(e, "px", { duration: 0.9, ease: "power3", onUpdate: () => pintar() }), fy = gsap.quickTo(e, "py", { duration: 0.9, ease: "power3" });
    addEventListener("pointermove", (ev) => { if (scrollY > innerHeight * 5) return; const k = e.az / 47; fx((ev.clientX / innerWidth - 0.5) * -9 * k); fy((ev.clientY / innerHeight - 0.5) * 6 * k); });
  }
}
escena().catch(() => { $("#lienzo").hidden = true; $(".respaldo").hidden = false; });

if (!quieto) {
  gsap.from("h1 i", { yPercent: 140, duration: 1.2, ease: "expo.out", stagger: 0.09 });

  const tl = gsap.timeline({ defaults: { ease: "none" }, onUpdate: () => pintar(), scrollTrigger: { trigger: "#inicio", start: "top top", end: "bottom bottom", scrub: 0.3 } });
  // sale el titular y entra la cuenta
  tl.to(".titular .linea", { yPercent: -30, autoAlpha: 0, duration: 5, stagger: 0.7, ease: "power2.in" }, 2)
    .to(".entrada", { autoAlpha: 0, duration: 3 }, 2)
    .fromTo(".cuenta", { autoAlpha: 0 }, { autoAlpha: 1, duration: 2.5 }, 9)
    .from(".cuenta .visor", { yPercent: 18, duration: 4, ease: "power3.out" }, 9);
  // cinco discos: cada uno encaja y la cifra cambia al tocar
  const t0 = 12, paso = 6.4;
  for (let i = 0; i < 5; i++) {
    const t = t0 + i * paso;
    tl.to(p, { [i]: 1, duration: 5.6, ease: "power3.in" }, t)
      .to(".rollo", { yPercent: -(i + 1) * (100 / 6), duration: 2, ease: "power3.inOut" }, t + 4.6);
  }
  const fin = t0 + 5 * paso;
  tl.to(e, { tx: 0.9, d: movil() ? 23 : 12.6, duration: 5 * paso, ease: "sine.inOut" }, t0)
    .to(".p1", { opacity: 0, duration: 1.2 }, t0 + 4 * paso + 2)
    .to(".p2", { opacity: 1, duration: 1.8 }, t0 + 4 * paso + 3.5)
    .to(e, { cierre: 0, duration: 4, ease: "power3.out" }, fin)
    // giro hasta mirarla de frente
    .to(".cuenta", { autoAlpha: 0, duration: 2.5 }, fin + 7)
    .to(e, { az: 0, el: 0, tx: 2.75, dx: 0, dy: 0, d: V.frente, duration: 15, ease: "power2.inOut" }, fin + 7)
    // recto por el centro
    .to(e, { z: 1, duration: 13, ease: "power2.inOut" }, fin + 21)
    .to(".rojo", { autoAlpha: 1, duration: 0.4 }, fin + 29.4)
    .from(".lema i", { yPercent: 140, duration: 5, stagger: 1.2, ease: "power3.out" }, fin + 29.4)
    .from(".nota-lema", { autoAlpha: 0, y: 24, duration: 4, ease: "power2.out" }, fin + 32.5)
    .to({}, { duration: 3 }, fin + 36.5);

  // ---------- galería: los discos corren por la barra ----------
  const pista = $(".pista"), rec = () => pista.scrollWidth - innerWidth;
  const mover = gsap.to(pista, { x: () => -rec(), ease: "none", scrollTrigger: { trigger: "#pesa", pin: true, start: "top top", end: () => "+=" + rec() * (movil() ? 1 : 0.9), scrub: 0.3, invalidateOnRefresh: true } });
  $$(".pieza").forEach((f) => {
    gsap.fromTo($("img", f), { xPercent: 8 }, { xPercent: -8, ease: "none", scrollTrigger: { trigger: f, containerAnimation: mover, start: "left right", end: "right left", scrub: true } });
    $$(".canto", f).reverse().forEach((c, i) => gsap.fromTo(c, { x: () => -innerWidth * (0.105 + i * 0.0) }, { x: 0, ease: "power2.in", scrollTrigger: { trigger: f, containerAnimation: mover, start: `left ${88 - i * 14}%`, end: `left ${52 - i * 14}%`, scrub: true } }));
    gsap.from($("figcaption b", f), { yPercent: 45, ease: "power2.out", scrollTrigger: { trigger: f, containerAnimation: mover, start: "left 90%", end: "left 45%", scrub: true } });
  });

  // ---------- tarjetas ----------
  const cartas = $$(".carta");
  cartas.slice(0, -1).forEach((c, i) => gsap.to(c, { scale: 0.86, rotationX: -12, transformPerspective: 1400, ease: "none", scrollTrigger: { trigger: cartas[i + 1], start: "top bottom", end: "top top", scrub: 0.3 } }));
  // tapada del todo, la carta anterior se esconde para no asomar al salir de la sección
  cartas.slice(0, -1).forEach((c, i) => ScrollTrigger.create({ trigger: cartas[i + 1], start: "top 13px", end: "max", toggleClass: { targets: c, className: "tapada" } }));
  gsap.from(".tira li", { [movil() ? "scaleX" : "scaleY"]: 0.12, transformOrigin: movil() ? "0 50%" : "50% 100%", stagger: 0.12, ease: "power2.out", scrollTrigger: { trigger: ".minutos", start: "top 70%", end: "top top", scrub: 0.3 } });
  gsap.fromTo(".sube>img", { rotation: -100, x: () => innerWidth * 0.55 }, { rotation: 0, x: 0, ease: "power2.out", scrollTrigger: { trigger: ".sube", start: "top 80%", end: "top top", scrub: 0.3 } });

  // ---------- pie: el disco rueda y va dejando el nombre ----------
  const caja = $(".rodada"), disco = $(".rodada img"), nombre = $(".gigante");
  const ancho = () => caja.offsetWidth - disco.offsetWidth;
  ScrollTrigger.create({ trigger: "#pie", start: "top 75%", end: "bottom bottom", scrub: 0.6, animation: gsap.fromTo({ v: 0 }, { v: 0 }, { v: 1, ease: "power1.inOut", onUpdate() {
    const v = this.targets()[0].v, x = -disco.offsetWidth * 1.3 + v * (caja.offsetWidth + disco.offsetWidth * 1.8), R = disco.offsetWidth / 2;
    gsap.set(disco, { x, rotation: (x / R) * 57.3 });
    nombre.style.clipPath = `inset(-20% ${Math.max(0, 100 - ((x + R) / caja.offsetWidth) * 100)}% -20% -5%)`;
  } }) });
} else { $(".rodada img").hidden = true; }

// ---------- cabecera y barra del móvil ----------
let antes = 0;
const cab = $("#cabecera"), bm = $("#barra-movil");
const alMover = () => {
  const y = scrollY, baja = y > antes + 2, sube = y < antes - 6;
  if (y < 60) cab.classList.remove("fuera", "placa");
  else if (baja) cab.classList.add("fuera"); else if (sube) { cab.classList.remove("fuera"); cab.classList.toggle("placa", y > 200); }
  antes = y;
  const q = $("#reserva").getBoundingClientRect(); bm.classList.toggle("fuera", q.top < innerHeight * 0.75);
};
addEventListener("scroll", alMover, { passive: true });

// ---------- horario ----------
const DIAS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"], CORTO = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const HORAS = { "7:00": [3, 5, 2, 4, 6], "8:15": [5, 6, 4, 5, 7], "9:30": [6, 4, 6, 3, 5, 2], "10:30": [7, 6, 7, 6, 7, 4], "14:15": [2, 0, 3, 1, 4], "18:15": [1, 2, 0, 3, 5], "19:30": [0, 3, 1, 2, 4], "20:30": [4, 2, 5, 3, 6] };
const tabla = $(".tabla");
tabla.insertAdjacentHTML("beforeend", `<span></span>${CORTO.map((d) => `<span class="dia">${d}</span>`).join("")}`);
for (const [h, n] of Object.entries(HORAS)) {
  tabla.insertAdjacentHTML("beforeend", `<span class="h">${h}</span>${DIAS.map((d, i) => n[i] === undefined ? "<span></span>" : `<button type="button" data-d="${i}" data-h="${h}" ${n[i] ? "" : "disabled"} class="${n[i] && n[i] < 3 ? "pocas" : ""}" aria-pressed="false" aria-label="${d} a las ${h}, ${n[i] ? n[i] + (n[i] > 1 ? " barras libres" : " barra libre") : "completa"}">${n[i] || (movil() ? "–" : "Completa")}${n[i] ? `<em style="font-style:normal">${n[i] > 1 ? "libres" : "libre"}</em>` : ""}</button>`).join("")}`);
}

// ---------- reserva ----------
const form = $("form"), est = { dia: null, hora: null };
const opsD = $("#f-dia .ops"), opsH = $("#f-hora .ops");
opsD.innerHTML = CORTO.map((d, i) => `<label><input type="radio" name="dia" value="${i}" aria-label="${DIAS[i]}"><span>${d}</span></label>`).join("");
const pintarHoras = () => {
  const d = est.dia ?? 0;
  opsH.innerHTML = Object.entries(HORAS).filter(([, n]) => n[d] !== undefined).map(([h, n]) => `<label><input type="radio" name="hora" value="${h}" ${n[d] ? "" : "disabled"} ${est.hora === h && n[d] ? "checked" : ""}><span>${h}</span></label>`).join("");
  if (!$("#f-hora input:checked")) est.hora = null;
};
pintarHoras();
const poner = (c, on) => $$(`.lado .${c}`).forEach((i) => i.classList.toggle("on", !!on));
const nombreI = $("#nombre"), telI = $("#telefono");
const telOk = () => telI.value.replace(/\D/g, "").length >= 9;
const revisar = () => {
  poner("t", est.dia !== null); poner("u", est.hora); poner("v", $("[name=nivel]:checked")); poner("w", nombreI.value.trim().length > 1); poner("z", telOk());
  $(".tiza").textContent = nombreI.value.trim() || "Tu nombre";
  $$(".tabla button").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.d === est.dia && b.dataset.h === est.hora)));
};
form.addEventListener("change", (ev) => {
  if (ev.target.name === "dia") { est.dia = +ev.target.value; pintarHoras(); }
  if (ev.target.name === "hora") est.hora = ev.target.value;
  revisar();
});
form.addEventListener("input", (ev) => { if (ev.target.id) { ev.target.removeAttribute("aria-invalid"); $(`#e-${ev.target.id}`).textContent = ""; } revisar(); });
tabla.addEventListener("click", (ev) => {
  const b = ev.target.closest("button"); if (!b) return;
  est.dia = +b.dataset.d; est.hora = b.dataset.h; $(`[name=dia][value="${est.dia}"]`).checked = true; pintarHoras(); revisar(); irA("#reserva");
});
form.addEventListener("submit", (ev) => {
  ev.preventDefault();
  const falla = (el, t) => { el.toggleAttribute("aria-invalid", !!t); if (t) el.setAttribute("aria-invalid", "true"); $(`#e-${el.id}`).textContent = t; return !!t; };
  const a = falla(nombreI, nombreI.value.trim().length > 1 ? "" : "Escribe tu nombre para la tiza"), b = falla(telI, telOk() ? "" : "Faltan cifras en el teléfono");
  const s = $("#estado"); s.classList.remove("ok");
  if (est.dia === null || !est.hora) { s.textContent = "Elige día y hora para guardarte la barra."; return; }
  if (a || b) { s.textContent = "Revisa los datos marcados."; (a ? nombreI : telI).focus({ preventScroll: true }); return; }
  poner("cierre", true); s.classList.add("ok");
  s.textContent = `Barra guardada, ${nombreI.value.trim()}. ${DIAS[est.dia]} a las ${est.hora}, plataforma 4.`;
  $("#enviar").textContent = "Reservada"; $("#enviar").disabled = true;
});
document.fonts.ready.then(() => ScrollTrigger.refresh());
