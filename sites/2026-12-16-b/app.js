// Oskarbi · movimiento y estados
import { crearVaho } from './vaho.js';

const { gsap, ScrollTrigger, SplitText } = window;
gsap.registerPlugin(ScrollTrigger, SplitText);
const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
const params = new URLSearchParams(location.search);

// Scroll suave, salvo en modo grabación (el script de vídeo ya suaviza) o con movimiento reducido.
if (!navigator.webdriver && !reducido && window.Lenis) {
  const lenis = new window.Lenis({ lerp: 0.08, wheelMultiplier: 1.4 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href'); if (id.length < 2) return;
    e.preventDefault(); lenis.scrollTo(id, { offset: id === '#reservar' ? 0 : -40, duration: 1.4 });
  }));
}

// 1 · Hero: el cristal se desempaña con el scroll (escena fija con scrub)
const estado = { p: reducido ? 1 : 0 };
crearVaho(document.getElementById('vaho'), { foto: 'img/pixabay-3130988.jpg', estado }).catch(() => {
  document.querySelector('.hero-respaldo').style.cssText = 'filter:none;opacity:1;transform:none;z-index:0';
});

const titular2 = document.getElementById('titular2');
const cabecera = document.getElementById('cabecera');
const barra = document.getElementById('barraMovil');

if (!reducido) {
  const letras = SplitText.create(titular2, { type: 'words,chars' });
  gsap.set(titular2, { visibility: 'visible' });
  gsap.set(letras.chars, { autoAlpha: 0, filter: 'blur(14px)' });
  gsap.set('#panel', { autoAlpha: 0, y: 40 });

  // Entrada: el titular empañado se enfoca al cargar.
  const t1 = SplitText.create('#titular1', { type: 'words' });
  gsap.from(t1.words, { autoAlpha: 0, filter: 'blur(10px)', duration: 1.1, ease: 'power2.out', stagger: { each: 0.06, from: 'start' }, delay: 0.25 });
  gsap.from('.hero-lugar, .hero-pista', { autoAlpha: 0, duration: 1, delay: 0.9, stagger: 0.2 });

  const tl = gsap.timeline({ scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom bottom', scrub: 0.4 } });
  tl.to(estado, { p: 1, ease: 'none', duration: 0.6 }, 0.1)
    .to('#antes', { autoAlpha: 0, filter: 'blur(12px)', y: -40, ease: 'power2.in', duration: 0.18 }, 0.2)
    .to(letras.chars, { autoAlpha: 1, filter: 'blur(0px)', ease: 'power2.out', duration: 0.2, stagger: { each: 0.006, from: 'random' } }, 0.44)
    .to('#panel', { autoAlpha: 1, y: 0, ease: 'power3.out', duration: 0.14 }, 0.7)
    .to('#piefoto', { opacity: 1, duration: 0.1 }, 0.74)
    .to({}, { duration: 0.12 });
  ScrollTrigger.create({ trigger: '#hero', start: 'top top', end: 'bottom bottom', onUpdate: (s) => cabecera.classList.toggle('solida', s.progress > 0.32) });
} else {
  cabecera.classList.add('solida');
}
ScrollTrigger.create({ trigger: '#hablar', start: 'top 80%', onEnter: () => cabecera.classList.add('solida') });
ScrollTrigger.create({ trigger: '#hero', start: '30% top', endTrigger: '#reservar', end: 'top 70%',
  onToggle: (s) => barra.classList.toggle('visible', s.isActive) });

// 2 · Imagen que se expande + líneas con máscara
if (!reducido) {
  gsap.timeline({ scrollTrigger: { trigger: '#caminar', start: 'top top', end: 'bottom bottom', scrub: 0.4 } })
    .to('#marco', { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'power2.inOut', duration: 1 })
    .to('#marco img', { scale: 1, ease: 'power2.out', duration: 1 }, 0)
    .to('#frase i', { y: 0, stagger: 0.14, duration: 0.42, ease: 'power3.out' }, 0.6)
    .to({}, { duration: 0.3 });

  // 3 · Tramos: galería horizontal fijada con parallax dentro de cada foto
  const pista = document.getElementById('pistaTramos');
  const mover = gsap.to(pista, { x: () => -(pista.scrollWidth - pista.parentElement.clientWidth + parseFloat(getComputedStyle(pista.parentElement).paddingLeft) * 2), ease: 'none',
    scrollTrigger: { trigger: '#tramos', pin: true, start: 'top top', end: () => '+=' + (pista.scrollWidth - innerWidth) * 1.1 + 200, scrub: 0.4, invalidateOnRefresh: true } });
  pista.querySelectorAll('.tramo-foto img').forEach((img) => {
    gsap.fromTo(img, { xPercent: -6 }, { xPercent: 6, ease: 'none', scrollTrigger: { trigger: img.closest('.tramo'), containerAnimation: mover, start: 'left right', end: 'right left', scrub: true } });
  });

  // Temas: cada fila se dibuja de izquierda a derecha al entrar
  gsap.utils.toArray('.lista-temas li').forEach((li) => {
    gsap.from(li, { clipPath: 'inset(0 100% 0 0)', duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: li, start: 'top 88%' } });
  });
  // Pasos: el texto se enfoca palabra a palabra
  gsap.utils.toArray('.pasos li').forEach((li, i) => {
    gsap.from(li, { autoAlpha: 0, filter: 'blur(8px)', duration: 0.9, delay: i * 0.12, ease: 'power2.out', scrollTrigger: { trigger: '.pasos', start: 'top 80%' } });
  });
  // La caja de cristal se aclara al llegar (el fondo pasa de borroso a nítido)
  gsap.fromTo('.reservar-fondo', { scale: 1.15, filter: 'blur(14px) saturate(.55)' }, { scale: 1, filter: 'blur(0px) saturate(.55)', ease: 'none', scrollTrigger: { trigger: '#reservar', start: 'top bottom', end: 'top top', scrub: 0.4 } });
}

// Luz que sigue al cursor sobre el cristal
document.querySelectorAll('.cristal').forEach((el) => {
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--lx', `${e.clientX - r.left}px`); el.style.setProperty('--ly', `${e.clientY - r.top}px`); el.style.setProperty('--lo', 1);
  });
  el.addEventListener('pointerleave', () => el.style.setProperty('--lo', 0.6));
});

// Botón magnético (solo puntero fino)
if (matchMedia('(pointer: fine)').matches) {
  document.querySelectorAll('.boton-ambar').forEach((b) => {
    const xTo = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3.out' }), yTo = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3.out' });
    b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); xTo(gsap.utils.clamp(-8, 8, (e.clientX - r.left - r.width / 2) * 0.15)); yTo(gsap.utils.clamp(-6, 6, (e.clientY - r.top - r.height / 2) * 0.3)); });
    b.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
  });
}

// Selector de sitio
const detalles = {
  consulta: 'Calle Fueros, Vitoria-Gasteiz · 50 min · 60 €',
  caminando: 'Tú eliges el tramo del Anillo Verde · 50 min · 65 €',
  online: 'Videollamada con enlace privado · 50 min · 60 €',
};
const segmento = document.getElementById('segmento');
const luz = segmento.querySelector('.segmento-luz');
const detalle = document.getElementById('detalle');
const marcar = () => {
  const radios = [...segmento.querySelectorAll('input')];
  const i = radios.findIndex((r) => r.checked);
  luz.style.transform = `translateX(${i * 100}%)`;
  detalle.textContent = detalles[radios[i].value];
};
segmento.addEventListener('change', marcar);
if (params.get('sitio') && detalles[params.get('sitio')]) segmento.querySelector(`input[value="${params.get('sitio')}"]`).checked = true;
marcar();

// Formulario
const form = document.getElementById('formulario');
const enviado = document.getElementById('enviado');
const error = document.getElementById('error');
const boton = document.getElementById('enviar');
const mostrarEnviado = () => { form.hidden = true; enviado.hidden = false; requestAnimationFrame(() => enviado.classList.add('visible')); };
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const nombre = form.nombre, tel = form.telefono;
  const malNombre = !nombre.value.trim(), malTel = tel.value.replace(/\D/g, '').length !== 9;
  nombre.setAttribute('aria-invalid', malNombre); tel.setAttribute('aria-invalid', malTel);
  if (malNombre || malTel) { error.hidden = false; (malNombre ? nombre : tel).focus(); return; }
  error.hidden = true;
  boton.disabled = true; boton.querySelector('span').textContent = 'Enviando…';
  setTimeout(() => { mostrarEnviado(); enviado.focus(); }, 900);
});
document.getElementById('otra').addEventListener('click', () => {
  enviado.hidden = true; enviado.classList.remove('visible'); form.hidden = false; form.reset(); marcar();
  boton.disabled = false; boton.querySelector('span').textContent = 'Pedir la llamada';
});
if (params.get('estado') === 'enviada') mostrarEnviado();
if (params.get('estado') === 'error') { error.hidden = false; form.nombre.setAttribute('aria-invalid', true); form.telefono.setAttribute('aria-invalid', true); }

addEventListener('load', () => ScrollTrigger.refresh());
