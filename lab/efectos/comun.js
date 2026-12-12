// Utilidades del laboratorio.
// reloj(): segundos desde el inicio. Para capturar vídeo fotograma a fotograma,
// el script de captura fija window.__t (o ?t=segundos) y el efecto se dibuja en ese instante.
export function reloj() {
  const p = new URLSearchParams(location.search);
  if (p.has('t')) window.__t = parseFloat(p.get('t'));
  const inicio = performance.now();
  return () => (typeof window.__t === 'number' ? window.__t : (performance.now() - inicio) / 1000);
}
export const suave = (x) => x * x * (3 - 2 * x);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export function cargarImagen(src) {
  return new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = src; });
}
// Muestrea una imagen en una rejilla y devuelve posiciones normalizadas, colores y brillo.
export function muestrear(img, columnas) {
  const filas = Math.round(columnas * img.height / img.width);
  const c = document.createElement('canvas'); c.width = columnas; c.height = filas;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, columnas, filas);
  const d = x.getImageData(0, 0, columnas, filas).data;
  return { columnas, filas, datos: d };
}
