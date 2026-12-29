// La imagen se comporta como arcilla: cede donde pasa el dedo y se recupera despacio.
const MAX = 10;
const VS = `attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`;
const FS = `precision highp float;varying vec2 v;uniform sampler2D t;uniform vec4 c;uniform float asp,r;uniform vec3 d[${MAX}];
void main(){vec2 g=vec2(0.);float h=0.;
for(int i=0;i<${MAX};i++){vec2 q=(v-d[i].xy)*vec2(asp,1.);float e=d[i].z*exp(-dot(q,q)/(r*r));h+=e;g+=-2.*q/r*e;}
h=min(h,1.2);g/=max(1.,length(g)*.9);
vec2 u=c.xy+(v+g*r*.24/vec2(asp,1.))*c.zw;vec4 k=texture2D(t,clamp(u,.001,.999));
float l=dot(g,normalize(vec2(-.6,-.8)));k.rgb*=1.-l*.26-h*.07;k.rgb+=max(-l,0.)*.05*k.a;gl_FragColor=k;}`;
export function masa(lienzo, { ancho, alto, radio, alfa = false }) {
  const gl = lienzo.getContext("webgl", { alpha: alfa, premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false });
  let W = 1, H = 1, c = [0, 0, 1, 1], hay = false; const d = Array.from({ length: MAX }, () => ({ x: 0, y: 0, a: 0, o: 0 })); let sig = 0, pend = false, ult = null, vivo = false;
  const medir = () => {
    W = lienzo.clientWidth || 1; H = lienzo.clientHeight || 1; const k = Math.min(devicePixelRatio || 1, 1.5);
    const w = Math.round(W * k), h = Math.round(H * k); if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; }
    const e = Math.max(W / ancho, H / alto), cw = W / (ancho * e), ch = H / (alto * e); c = [(1 - cw) / 2, (1 - ch) / 2, cw, ch];
  };
  const aPantalla = (x, y) => [(x - c[0]) / c[2] * W, (y - c[1]) / c[3] * H];
  if (!gl) { lienzo.style.display = "none"; return { medir, aPantalla, imagen() {}, pintar() {} }; }
  const P = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); gl.attachShader(P, o); }
  gl.linkProgram(P); gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(P, 0, "p"); gl.vertexAttribPointer(gl.getAttribLocation(P, "p"), 2, gl.FLOAT, false, 0, 0);
  const U = (n) => gl.getUniformLocation(P, n), u = { c: U("c"), asp: U("asp"), r: U("r"), d: U("d") };
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, alfa);
  const imagen = (im) => { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); hay = true; };
  const tocar = (e) => {
    const r = lienzo.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    if (x < 0 || x > 1 || y < 0 || y > 1) { ult = null; return; }
    if (ult && Math.hypot((x - ult.x) * W, (y - ult.y) * H) < radio * H * .6) { ult.x = x; ult.y = y; ult.o = 1; vivo = true; return; }
    if (ult) ult.o = 0; ult = d[sig++ % MAX]; Object.assign(ult, { x, y, a: 0, o: 1 }); vivo = true;
  };
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    addEventListener("pointermove", tocar, { passive: true }); addEventListener("pointerdown", tocar, { passive: true });
    document.documentElement.addEventListener("pointerleave", () => { if (ult) ult.o = 0; ult = null; });
  }
  const pintar = (dt = 16, ya = false) => {
    if (!hay || (!ya && !vivo && !pend)) return;
    const s = Math.min(dt, 50) / 1000; vivo = false;
    for (const q of d) { q.a += (q.o - q.a) * (1 - Math.exp(-s * (q.o ? 11 : 2.1))); if (Math.abs(q.o - q.a) > .003) vivo = true; else q.a = q.o; }
    const b = lienzo.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) { pend = true; return; }
    pend = false;
    gl.viewport(0, 0, lienzo.width, lienzo.height); gl.uniform4fv(u.c, c); gl.uniform1f(u.asp, W / H); gl.uniform1f(u.r, radio);
    gl.uniform3fv(u.d, d.flatMap((q) => [q.x, q.y, q.a])); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  return { medir, aPantalla, imagen, pintar };
}
