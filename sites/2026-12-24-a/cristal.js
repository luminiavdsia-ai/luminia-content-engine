// Cristal acanalado: refracta lo que tiene detrás y se corre hacia la derecha.
// Detrás hay una secuencia (un día entero) y se mezclan los dos fotogramas más próximos a la hora pedida.
const VS = 'attribute vec2 p; varying vec2 v; void main(){ v=p*.5+.5; gl_Position=vec4(p,0.,1.); }';
const FS = `
precision highp float;
varying vec2 v; uniform sampler2D uA, uB; uniform float uK, uBorde, uCanal, uLuz, uFuerza; uniform vec2 uTam, uCubre; uniform vec2 uAnc, uMano;
vec3 foto(vec2 q){ // q en 0..1 de pantalla, origen abajo
  vec2 u=(q-uAnc)*uCubre+uAnc; u=clamp(u,.001,.999); u.y=1.-u.y;
  return mix(texture2D(uA,u).rgb,texture2D(uB,u).rgb,uK);
}
void main(){
  vec2 px=v*uTam; float b=uBorde*uTam.x; vec3 c;
  float d=px.x-b;
  if(d<0.){
    c=foto(v);
    // sombra suave que deja la hoja de cristal
    c*=1.-.16*exp(d/26.)*step(b,uTam.x-1.);
  } else {
    float i=floor(d/uCanal), l=fract(d/uCanal)*2.-1.; // -1..1 dentro del canal
    float cur=l*abs(l)*.45+l*.55;
    float cen=b+(i+.5)*uCanal;
    vec3 s=vec3(0.); 
    for(int k=0;k<7;k++){ float o=(float(k)-3.)/3.;
      float x=cen+cur*uCanal*3.1*uFuerza+o*uCanal*.30;
      s+=foto(vec2(x/uTam.x, v.y+o*.006)); }
    c=s/7.;
    float br=smoothstep(.80,1.,abs(l));
    c*=1.-.20*br*step(0.,l)-.07*br*step(l,0.);
    c+=vec3(.90,.96,1.)*(.075*exp(-pow((l+.52)*5.,2.))+.03*exp(-pow((l-.66)*8.,2.)))*(.35+uLuz);
    c=mix(c,vec3(.84,.89,.90)*uLuz,.07);
    // la mano mueve un reflejo por los canales
    vec2 m=(px-uMano*uTam)/uTam.y; c+=vec3(1.,.95,.88)*.12*exp(-dot(m,m)*9.)*(.55-.45*l);
    // canto pulido
    c=mix(c,vec3(.93,.98,.97)*(.35+.65*uLuz),smoothstep(5.,0.,d)*.8);
  }
  gl_FragColor=vec4(c,1.);
}`;
export function crearCristal(lienzo, { ancla = [0.5, 0] } = {}) {
  const gl = lienzo.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: true });
  if (!gl) return null;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const U = {}; for (const n of ['uA', 'uB', 'uK', 'uBorde', 'uCanal', 'uLuz', 'uFuerza', 'uTam', 'uCubre', 'uAnc', 'uMano']) U[n] = gl.getUniformLocation(pr, n);
  const ran = [0, 1].map((i) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, x] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, x); return { img: null }; });
  let W = 1, H = 1, dpr = 1;
  const poner = (img, evitar) => {
    let i = ran.findIndex((r) => r.img === img); if (i >= 0) return i;
    i = ran.findIndex((r) => r.img !== evitar); gl.activeTexture(gl.TEXTURE0 + i);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); ran[i].img = img; return i;
  };
  return {
    medir() { dpr = Math.min(devicePixelRatio || 1, innerWidth < 821 ? 2 : 1.5); W = lienzo.clientWidth; H = lienzo.clientHeight; lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr); gl.viewport(0, 0, lienzo.width, lienzo.height); },
    dibujar({ a: A, b: B, k = 0, borde = 0, luz = 1, fuerza = 1, mano = [-9, -9] }) {
      if (!A) return; if (!B) B = A;
      const ia = poner(A, B), ib = poner(B, A), ra = (A.naturalWidth || A.width) / (A.naturalHeight || A.height), rp = W / H;
      gl.uniform1i(U.uA, ia); gl.uniform1i(U.uB, ib); gl.uniform1f(U.uK, k);
      gl.uniform2f(U.uCubre, rp < ra ? rp / ra : 1, rp > ra ? ra / rp : 1); gl.uniform2f(U.uAnc, ...ancla);
      gl.uniform1f(U.uBorde, borde); gl.uniform1f(U.uCanal, (W < 821 ? 30 : 46)); gl.uniform1f(U.uLuz, luz); gl.uniform1f(U.uFuerza, fuerza);
      gl.uniform2f(U.uTam, W, H); gl.uniform2f(U.uMano, ...mano); gl.drawArrays(gl.TRIANGLES, 0, 3); lienzo.style.opacity = 1;
    },
  };
}
