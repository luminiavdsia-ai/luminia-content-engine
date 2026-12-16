// Oskarbi · cristal empañado que se desempaña con el scroll y con el dedo.
// Se dibuja a partir del reloj (window.__t o ?t=) para que la grabación sea exacta.
import * as THREE from 'three';

export async function crearVaho(lienzo, { foto, estado }) {
  const params = new URLSearchParams(location.search);
  const inicio = performance.now();
  const reloj = () => (params.has('t') ? parseFloat(params.get('t')) : typeof window.__t === 'number' ? window.__t : (performance.now() - inicio) / 1000);

  const img = await new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = foto; });

  // Versión desenfocada de la foto: lo que se ve a través del vaho.
  const cb = document.createElement('canvas');
  cb.width = 640; cb.height = Math.round(640 * img.height / img.width);
  const xb = cb.getContext('2d');
  xb.filter = 'blur(14px) saturate(0.75)';
  xb.drawImage(img, -30, -30, cb.width + 60, cb.height + 60);

  // Rastro del dedo: un lienzo pequeño donde se pinta lo que se limpia; se vuelve a empañar despacio.
  const cw = document.createElement('canvas');
  cw.width = 320; cw.height = 200;
  const xw = cw.getContext('2d');
  xw.fillStyle = '#000'; xw.fillRect(0, 0, cw.width, cw.height);

  const renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: false, alpha: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  const escena = new THREE.Scene();
  const camara = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const tex = new THREE.Texture(img); tex.colorSpace = THREE.SRGBColorSpace; tex.needsUpdate = true; tex.minFilter = THREE.LinearFilter;
  const texB = new THREE.CanvasTexture(cb); texB.colorSpace = THREE.SRGBColorSpace; texB.minFilter = THREE.LinearFilter;
  const texW = new THREE.CanvasTexture(cw); texW.minFilter = THREE.LinearFilter;

  const u = {
    uFoto: { value: tex }, uDesenfoque: { value: texB }, uRastro: { value: texW },
    uP: { value: 0 }, uT: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) }, uImg: { value: new THREE.Vector2(img.width, img.height) },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms: u,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: /* glsl */`
      precision highp float; varying vec2 vUv;
      uniform sampler2D uFoto, uDesenfoque, uRastro; uniform float uP, uT; uniform vec2 uRes, uImg;
      vec2 cubre(vec2 uv){ float rs = uRes.x/uRes.y, ri = uImg.x/uImg.y;
        vec2 s = rs > ri ? vec2(1., ri/rs) : vec2(rs/ri, 1.); return (uv-.5)*s+.5; }
      float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      vec2 h2(vec2 p){ return fract(sin(vec2(dot(p,vec2(127.1,311.7)), dot(p,vec2(269.5,183.3))))*43758.5453); }
      float ruido(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 w=f*f*(3.-2.*f);
        return mix(mix(h1(i),h1(i+vec2(1,0)),w.x), mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),w.x), w.y); }
      float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<5;i++){ v+=a*ruido(p); p*=2.03; a*=.5; } return v; }
      // Gotas de condensación: celdas de Voronoi; devuelve la normal aproximada (xy) y la máscara (z).
      vec3 gotas(vec2 p, float tam, float umbral){
        vec2 i = floor(p), f = fract(p); float md = 9.; vec2 mv = vec2(0.); float r = 0.;
        for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){
          vec2 n = vec2(float(x), float(y)); vec2 o = h2(i+n)*.8+.1; vec2 d = n + o - f; float dd = length(d);
          if(dd < md){ md = dd; mv = d; r = h1(i+n+3.1); }
        }
        float rad = mix(.12, .28, (r-umbral)/(1.-umbral)) * tam;
        float m = smoothstep(rad, rad*.55, md) * step(umbral, r);
        return vec3(mv/max(rad,1e-3), m);
      }
      // Tratamiento de color: menos saturación y un velo verde grisáceo, para que la foto entre en la paleta niebla y musgo.
      vec3 tono(vec3 c){ float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, .4);
        c *= vec3(.9, 1.0, .97); return mix(c, vec3(.56,.63,.59), .24); }
      void main(){
        vec2 uv = vUv; vec2 asp = vec2(uRes.x/uRes.y, 1.);
        vec2 fu = cubre(uv);
        vec3 nitida = tono(texture2D(uFoto, fu).rgb);
        vec3 borrosa = tono(texture2D(uDesenfoque, fu).rgb);

        // Vaho: la foto borrosa bajo una capa lechosa que se mueve muy despacio.
        float niebla = fbm(uv*asp*1.6 + vec2(uT*.012, -uT*.008));
        vec3 leche = vec3(.905,.925,.905);
        vec3 empanado = mix(borrosa, leche, .66 + niebla*.14);

        // Zona limpia: crece de forma continua desde el centro con un borde irregular, más lo que limpia el dedo.
        // Distancia medida con el lado corto, para que en móvil también se abra poco a poco.
        vec2 esc = asp / min(asp.x, 1.);
        vec2 c = (uv - vec2(.5,.5)) * esc;
        float borde = fbm(uv*asp*2.2 + 4.);
        float R = mix(-.05, length(esc * .5) + .55, uP);
        float limpio = 1. - smoothstep(R - .30, R, length(c) + (borde - .5) * .36);
        float rastro = texture2D(uRastro, vec2(uv.x, 1.-uv.y)).r;
        limpio = clamp(max(limpio, smoothstep(.05, .7, rastro)), 0., 1.);
        float orilla = limpio * (1. - limpio) * 4.;

        // Condensación plana: gotas pequeñas (casi todas bajo 6 px) que solo desplazan un poco la foto.
        float px = uRes.y;
        vec3 g1 = gotas(uv*asp*(px/18.), 1., .78);
        vec3 g2 = gotas(uv*asp*(px/11.) + 11., .9 + orilla*.25, .55);
        // Sin gotas en la franja del menú (los 96 px de arriba).
        float franja = smoothstep(96., 150., (1. - uv.y) * px);
        float m1 = g1.z * (1. - limpio) * .7 * franja;
        float m2 = g2.z * (1. - limpio*.9) * .8 * franja;
        vec2 n = g2.xy * m2 + g1.xy * m1;
        vec3 dentro = mix(tono(texture2D(uDesenfoque, fu + n * .012).rgb), leche, .48) + .025;

        vec3 col = mix(empanado, nitida, limpio);
        float mg = max(m1, m2);
        col = mix(col, dentro, mg * .85);
        col *= 1. - smoothstep(.65, 1.25, length(uv-.5)) * .22 * limpio;
        gl_FragColor = vec4(col, 1.);
      }`,
  });
  escena.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));

  const tamano = () => {
    const w = lienzo.clientWidth, h = lienzo.clientHeight;
    renderer.setSize(w, h, false); u.uRes.value.set(w, h);
  };
  tamano(); addEventListener('resize', tamano);

  // El dedo o el cursor limpian el cristal.
  let ultimo = null, sucio = false;
  const limpiar = (e) => {
    const r = lienzo.getBoundingClientRect();
    if (e.clientY < r.top || e.clientY > r.bottom) return;
    const x = (e.clientX - r.left) / r.width * cw.width, y = (e.clientY - r.top) / r.height * cw.height;
    const rad = cw.height * (e.pointerType === 'touch' ? 0.11 : 0.085);
    const pasos = ultimo ? Math.ceil(Math.hypot(x - ultimo.x, y - ultimo.y) / (rad * 0.3)) : 1;
    for (let i = 1; i <= pasos; i++) {
      const px = ultimo ? ultimo.x + (x - ultimo.x) * i / pasos : x, py = ultimo ? ultimo.y + (y - ultimo.y) * i / pasos : y;
      const g = xw.createRadialGradient(px, py, 0, px, py, rad);
      g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      xw.fillStyle = g; xw.beginPath(); xw.arc(px, py, rad, 0, Math.PI * 2); xw.fill();
    }
    ultimo = { x, y }; sucio = true;
  };
  addEventListener('pointermove', limpiar, { passive: true });
  addEventListener('pointerleave', () => (ultimo = null));
  addEventListener('pointerup', () => (ultimo = null));

  let previo = reloj();
  const estatico = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function cuadro() {
    const t = reloj(), dt = Math.min(0.1, Math.max(0, t - previo)); previo = t;
    if (sucio) { // se vuelve a empañar en unos cuatro segundos
      xw.fillStyle = `rgba(0,0,0,${Math.min(1, dt * 0.45)})`; xw.fillRect(0, 0, cw.width, cw.height);
      texW.needsUpdate = true;
    }
    u.uT.value = estatico ? 0 : t;
    u.uP.value = estatico ? 1 : estado.p;
    renderer.render(escena, camara);
    requestAnimationFrame(cuadro);
  }
  renderer.compile(escena, camara);
  cuadro();
  lienzo.classList.add('listo');
}
