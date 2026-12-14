// Entrada del hero, apariciones discretas y cita online.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
const reducir = matchMedia('(prefers-reduced-motion: reduce)').matches;
const captura = new URLSearchParams(location.search).has('t');

if (!reducir && !captura) {
  gsap.from('[data-entrada]', { y: 16, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.08, delay: 0.5 });
  gsap.utils.toArray('[data-aparece]').forEach((el) => {
    gsap.from(el, { y: 14, opacity: 0, duration: 0.8, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });
}

// Barra de llamada en móvil: aparece cuando el botón del hero sale de la pantalla
const barra = document.querySelector('[data-barra-movil]');
const ctaHero = document.querySelector('[data-cta-hero]');
const botonCabecera = document.querySelector('[data-accion="urgencias-cabecera"]');
new IntersectionObserver(([en]) => {
  const pasado = !en.isIntersecting && en.boundingClientRect.top < 0;
  barra.dataset.visible = String(pasado);
  botonCabecera.dataset.solido = String(pasado);
  botonCabecera.dataset.oculto = String(pasado);
}).observe(ctaHero);
addEventListener('load', () => ScrollTrigger.refresh());

// Cita online: el botón resume la elección y el envío muestra la confirmación
const form = document.getElementById('form-cita');
const texto = form.querySelector('[data-texto-boton]');
const pasoForm = form.querySelector('[data-paso="formulario"]');
const pasoHecho = form.querySelector('[data-paso="hecho"]');
const motivos = { consulta: 'consulta', vacuna: 'vacuna', revision: 'revisión anual', cachorro: 'primera revisión del Plan Cachorro' };
const animales = { perro: 'tu perro', gato: 'tu gato', otro: 'tu animal' };

function eleccion() {
  const d = new FormData(form);
  return { animal: d.get('animal'), motivo: d.get('motivo'), dia: d.get('dia'), hora: d.get('hora') };
}
function actualizar() {
  const e = eleccion();
  texto.textContent = e.dia && e.hora ? `Reservar ${e.dia}, ${e.hora}` : 'Elige día y hora';
}
form.addEventListener('change', actualizar);
form.addEventListener('submit', (ev) => {
  ev.preventDefault();
  const e = eleccion();
  if (!e.dia || !e.hora) return;
  const dia = e.dia.charAt(0).toUpperCase() + e.dia.slice(1);
  form.querySelector('[data-resumen]').textContent = `${dia} a las ${e.hora}, ${motivos[e.motivo]} para ${animales[e.animal]}.`;
  pasoForm.classList.add('hidden');
  pasoHecho.classList.remove('hidden');
  if (!reducir) gsap.from(pasoHecho, { y: 12, opacity: 0, duration: 0.6, ease: 'expo.out' });
});
form.querySelector('[data-accion="otra-cita"]').addEventListener('click', () => {
  pasoHecho.classList.add('hidden');
  pasoForm.classList.remove('hidden');
});
actualizar();
