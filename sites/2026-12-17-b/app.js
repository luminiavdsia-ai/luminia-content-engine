// Azulete · movimiento. Todo lo animado se dibuja a partir del reloj o del progreso del scroll,
// para que scripts/grabar-web.mjs pueda capturarlo fotograma a fotograma.
(() => {
  gsap.registerPlugin(ScrollTrigger, SplitText);
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const grabando = navigator.webdriver === true;
  const params = new URLSearchParams(location.search);
  if (params.has('t')) window.__t = parseFloat(params.get('t'));
  const t0 = performance.now();
  const reloj = () => (typeof window.__t === 'number' ? window.__t : (performance.now() - t0) / 1000);
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const $ = (s) => document.querySelector(s);

  // Scroll suave con el reloj de GSAP (nunca en grabación ni con movimiento reducido).
  let lenis = null;
  if (!grabando && !reducido && window.Lenis) {
    lenis = new Lenis({ lerp: 0.08, wheelMultiplier: 1.4 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const destino = document.querySelector(id);
      if (!destino) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(destino, { offset: -64, duration: 1.4 });
      else destino.scrollIntoView({ behavior: reducido ? 'auto' : 'smooth' });
    });
  });

  // ——— 1 · Hero: «patio» calado que respira y crece desde la i ———
  const palabra = $('#palabra');
  const letras = [...palabra.children];
  const pivote = $('#pivote');
  const calado = $('#calado');
  const foto = $('#heroFoto');
  const heroTexto = $('#heroTexto');
  const heroPie = $('#heroPie');
  const dentro = $('#dentro');
  const lineasDentro = [...dentro.querySelectorAll('.dentro-linea span')];
  const cabecera = $('#cabecera');
  let prog = 0;
  let entrada = reducido ? 1 : 0; // 0→1 al cargar: las letras suben desde la línea base

  const pintarHero = () => {
    const t = reloj();
    // Entrada (16-12-2026, sustituye a la «respiración» que cambiaba el grosor de cada letra y hacía temblar la
    // palabra): cada letra sube desde la línea base revelándose con una máscara, escalonada y con final suave.
    // Después la palabra queda quieta y nítida; lo que vive es la foto del patio dentro de las letras.
    letras.forEach((l, i) => {
      const e = clamp(entrada * 1.45 - i * 0.09);
      const sube = 1 - (1 - e) ** 4;
      l.style.transform = `translateY(${((1 - sube) * 38).toFixed(2)}%)`;
      l.style.clipPath = `inset(${((1 - sube) * 100).toFixed(2)}% 0 -10% 0)`;
      l.style.opacity = clamp(e * 2.2).toFixed(3);
    });

    // Zoom desde la i: el punto del tallo viaja al centro de la pantalla mientras crece.
    const z = clamp((prog - 0.05) / 0.66);
    const s = 1 + z ** 3 * 70;
    const m = 1 - (1 - z) ** 2;
    const px = pivote.offsetLeft + pivote.offsetWidth / 2;
    const py = pivote.offsetTop + pivote.offsetHeight * 0.66;
    const Px = palabra.offsetLeft + px;
    const Py = palabra.offsetTop + py;
    const cx = calado.clientWidth / 2;
    const cy = calado.clientHeight / 2;
    const tx = px + (cx - Px) * m - px * s;
    const ty = py + (cy - Py) * m - py * s;
    palabra.style.transform = `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${s.toFixed(4)})`;

    calado.style.opacity = (1 - clamp((prog - 0.68) / 0.08)).toFixed(3);
    // La foto dentro de las letras se desplaza despacio, como un plano de cámara (solo en reposo, se apaga al bajar).
    const vida = reducido ? 0 : 1 - clamp(prog / 0.1);
    const px2 = Math.sin(t * 0.22) * 1.6 * vida, py2 = Math.cos(t * 0.17) * 1.1 * vida;
    foto.style.transform = `translate(${px2.toFixed(3)}%, ${py2.toFixed(3)}%) scale(${(1.12 - 0.12 * clamp(prog / 0.82)).toFixed(4)})`;
    const fuera = clamp(prog / 0.06);
    heroTexto.style.opacity = heroPie.style.opacity = (1 - fuera).toFixed(3);
    heroTexto.style.transform = `translateY(${(-fuera * 40).toFixed(1)}px)`;
    const d = clamp((prog - 0.78) / 0.14);
    dentro.style.setProperty('--velo', clamp((prog - 0.72) / 0.1).toFixed(3));
    lineasDentro.forEach((l, i) => {
      const k = clamp(d * 1.5 - i * 0.5);
      l.style.transform = `translateY(${((1 - (1 - (1 - k) ** 3)) * 110).toFixed(2)}%)`;
    });
    dentro.parentElement.style.setProperty('--velo-alto', clamp((prog - 0.3) / 0.12).toFixed(3));
    cabecera.classList.toggle('sobre-foto', prog > 0.38 && prog < 1);
  };

  if (reducido) {
    pintarHero();
  } else {
    gsap.to({ v: 0 }, { v: 1, duration: 1.6, delay: 0.15, ease: 'none', onUpdate() { entrada = this.targets()[0].v; } });
    gsap.from('#heroTexto > *', { autoAlpha: 0, y: 16, duration: 1, ease: 'power3.out', stagger: 0.12, delay: 0.5 });
    gsap.from('#heroPie', { autoAlpha: 0, duration: 1, delay: 1 });
    let activo = true;
    ScrollTrigger.create({
      trigger: '#hero', start: 'top top', end: 'bottom bottom', scrub: 0.3,
      onUpdate: (st) => { prog = st.progress; },
      onToggle: (st) => { activo = st.isActive || st.progress < 1; },
      onLeave: () => { prog = 1; pintarHero(); cabecera.classList.remove('sobre-foto'); },
    });
    gsap.ticker.add(() => { if (activo) pintarHero(); });
    addEventListener('resize', pintarHero);
  }

  // Cabecera sólida y barra móvil fuera del hero
  const barra = $('#barraMovil');
  const estadoScroll = () => {
    const hero = $('#hero');
    const finHero = hero.offsetTop + hero.offsetHeight - innerHeight;
    cabecera.classList.toggle('solida', scrollY > finHero + 40);
    barra.classList.toggle('visible', scrollY > innerHeight * 0.4);
  };
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: estadoScroll });
  estadoScroll();

  if (!reducido) {
    // ——— 2 · Manifiesto que se enfoca palabra a palabra ———
    const manifiesto = SplitText.create('#manifiesto', { type: 'words' });
    gsap.fromTo(manifiesto.words, { opacity: 0.22, filter: 'blur(6px)' }, {
      opacity: 1, filter: 'blur(0px)', ease: 'power2.out', stagger: { each: 0.05, from: 'start' },
      scrollTrigger: { trigger: '#manifiesto', start: 'top 90%', end: 'bottom 55%', scrub: 0.4 },
    });
    // La foto grande se abre como una ventana; la pequeña sube a otro ritmo.
    gsap.fromTo('.foto-grande .marco', { clipPath: 'inset(14% 18% 14% 0% round 6px)' }, {
      clipPath: 'inset(0% 0% 0% 0% round 6px)', ease: 'power2.inOut',
      scrollTrigger: { trigger: '.taller-fotos', start: 'top 85%', end: 'top 25%', scrub: 0.3 },
    });
    gsap.fromTo('.foto-grande img', { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.taller-fotos', start: 'top 85%', end: 'bottom 40%', scrub: 0.3 } });
    gsap.fromTo('.foto-peque', { y: () => (innerWidth <= 720 ? 36 : 120) }, { y: 0, ease: 'none', scrollTrigger: { trigger: '.taller-fotos', start: 'top bottom', end: 'bottom 60%', scrub: 0.3 } });

    // ——— 3 · Un día: galería horizontal fijada y reloj que cuenta las horas ———
    const pista = $('#pista');
    const relojEl = $('#reloj');
    const momentos = [...pista.children];
    const horas = momentos.map((m) => parseFloat(m.dataset.hora));
    const recorrido = () => Math.max(0, pista.scrollWidth - innerWidth);
    const formato = (h) => {
      const total = Math.round(h * 12) * 5; // minutos en pasos de 5
      return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
    };
    gsap.to(pista, {
      x: () => -recorrido(), ease: 'none',
      scrollTrigger: {
        trigger: '#dia', pin: true, start: 'top top', end: () => '+=' + recorrido(),
        scrub: 0.3, invalidateOnRefresh: true,
        onUpdate: (st) => {
          const f = st.progress * (horas.length - 1);
          const i = Math.min(horas.length - 2, Math.floor(f));
          const h = horas[i] + (horas[i + 1] - horas[i]) * (f - i);
          relojEl.textContent = formato(h);
        },
      },
    });
    gsap.from('.dia-cabeza h2', { autoAlpha: 0, x: -24, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: '#dia', start: 'top 70%' } });

    // ——— 4 · La plaza: cada fila se dibuja con una línea que crece ligada al scroll ———
    gsap.set(['.servicios', '.servicios > div', '.modalidades', '.modalidades li'], { '--l': '0%' });
    gsap.to('.servicios', { '--l': '100%', ease: 'none', scrollTrigger: { trigger: '.servicios', start: 'top 85%', end: 'top 55%', scrub: 0.3 } });
    document.querySelectorAll('.servicios > div').forEach((fila) => {
      const st = { trigger: fila, start: 'top 88%', end: 'top 58%', scrub: 0.3 };
      gsap.to(fila, { '--l': '100%', ease: 'none', scrollTrigger: st });
      gsap.fromTo(fila.children, { x: -18, opacity: 0.25 }, { x: 0, opacity: 1, ease: 'power2.out', stagger: 0.15, scrollTrigger: { ...st } });
    });
    gsap.to(['.modalidades', '.modalidades li'], { '--l': '100%', ease: 'none', stagger: 0.2, scrollTrigger: { trigger: '.modalidades', start: 'top 88%', end: 'bottom 60%', scrub: 0.3 } });

    // ——— 6 · Reserva: los grupos del formulario entran escalonados desde la izquierda ———
    gsap.fromTo('.formulario fieldset, .formulario .campos', { x: -48, opacity: 0.2 }, { x: 0, opacity: 1, ease: 'power2.out', stagger: 0.12, scrollTrigger: { trigger: '#formulario', start: 'top 90%', end: 'top 50%', scrub: 0.3 } });

    // ——— 5 · La maceta: la capa recortada del geranio se mece despacio con el reloj ———
    const geranio = $('.geranio');
    gsap.ticker.add(() => {
      const a = Math.sin(reloj() * 0.9) * 0.55;
      geranio.setAttribute('transform', `rotate(${a.toFixed(3)} 300 214)`);
    });
  }

  // Nombre pintado en la maceta: se repinta como una pincelada al escribir.
  const entradaNombre = $('#nombreMaceta');
  const texto = $('#nombrePintado');
  const tp = texto.querySelector('textPath');
  const pincelada = () => {
    if (reducido) return;
    gsap.fromTo(texto, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.9, ease: 'power2.out' });
  };
  let espera;
  entradaNombre.addEventListener('input', () => {
    const v = entradaNombre.value.trim() || 'Carmen';
    tp.textContent = v;
    const largo = v.length;
    texto.style.fontSize = largo > 9 ? '30px' : largo > 7 ? '37px' : '46px';
    clearTimeout(espera);
    espera = setTimeout(pincelada, 120);
  });
  if (!reducido) {
    ScrollTrigger.create({ trigger: '.maceta-pared', start: 'top 70%', once: true, onEnter: pincelada });
  }

  // ——— 6 · Indicador azulete que se desliza hasta la ficha elegida ———
  const grupos = [...document.querySelectorAll('.fichas')].map((g) => {
    const ind = document.createElement('span');
    ind.className = 'indicador';
    ind.setAttribute('aria-hidden', 'true');
    g.prepend(ind);
    g.classList.add('con-indicador');
    const mover = (animar) => {
      const marcada = g.querySelector('input:checked');
      if (!marcada) return;
      const ficha = marcada.nextElementSibling;
      const lab = marcada.parentElement;
      const destino = { x: lab.offsetLeft, y: lab.offsetTop, width: ficha.offsetWidth, height: ficha.offsetHeight };
      if (animar && !reducido) gsap.to(ind, { ...destino, duration: 0.55, ease: 'power3.inOut', overwrite: true });
      else gsap.set(ind, destino);
    };
    g.addEventListener('change', () => mover(true));
    mover(false);
    return mover;
  });
  const recolocar = () => grupos.forEach((m) => m(false));
  addEventListener('resize', recolocar);
  document.fonts.ready.then(recolocar);

  // ——— 6 · Formulario de visita ———
  const form = $('#formulario');
  const conf = $('#confirmacion');
  const error = $('#error');
  const enviar = $('#enviar');
  const mostrarConfirmacion = (dia, hora) => {
    $('#confDia').textContent = dia;
    $('#confHora').textContent = hora;
    form.hidden = true;
    conf.hidden = false;
    if (!reducido) gsap.from(conf.children, { autoAlpha: 0, y: 16, stagger: 0.08, duration: 0.6, ease: 'power3.out' });
  };
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const nombre = $('#nombre');
    const tel = $('#telefono');
    const faltan = [nombre, tel].filter((c) => !c.value.trim());
    [nombre, tel].forEach((c) => c.setAttribute('aria-invalid', String(faltan.includes(c))));
    if (faltan.length) { error.hidden = false; faltan[0].focus(); return; }
    error.hidden = true;
    enviar.setAttribute('aria-busy', 'true');
    enviar.textContent = 'Reservando…';
    const datos = new FormData(form);
    setTimeout(() => { mostrarConfirmacion(datos.get('dia'), datos.get('hora')); conf.focus({ preventScroll: true }); }, 900);
  });
  if (params.get('estado') === 'enviada') mostrarConfirmacion('martes 22 de diciembre', '10:00');
  if (params.get('estado') === 'error') { error.hidden = false; $('#nombre').setAttribute('aria-invalid', 'true'); $('#telefono').setAttribute('aria-invalid', 'true'); }

  document.fonts.ready.then(() => { ScrollTrigger.refresh(); if (reducido) pintarHero(); });
})();
