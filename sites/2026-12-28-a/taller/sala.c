// Trazador de caminos de la sala de Pisalba. gcc -Ofast -march=native -fopenmp sala.c -lm -o sala
// Uso: ./sala <plano> <ancho> <alto> <muestras> > crudo.bin, y después revelar.c   (obra propia)
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
typedef struct{float x,y,z;}v; 
static inline v V(float a,float b,float c){v r={a,b,c};return r;}
static inline v add(v a,v b){return V(a.x+b.x,a.y+b.y,a.z+b.z);} static inline v sub(v a,v b){return V(a.x-b.x,a.y-b.y,a.z-b.z);}
static inline v mul(v a,float k){return V(a.x*k,a.y*k,a.z*k);} static inline v mm(v a,v b){return V(a.x*b.x,a.y*b.y,a.z*b.z);}
static inline float dot(v a,v b){return a.x*b.x+a.y*b.y+a.z*b.z;} static inline v nor(v a){return mul(a,1/sqrtf(dot(a,a)));}
static inline v cross(v a,v b){return V(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}
static inline float mx(float a,float b){return a>b?a:b;} static inline float mn(float a,float b){return a<b?a:b;}
static inline float cl(float a,float l,float h){return a<l?l:a>h?h:a;}
static inline float smin(float a,float b,float k){float h=mx(k-fabsf(a-b),0)/k;return mn(a,b)-h*h*k*.25f;}
static inline float rnd(unsigned*s){*s^=*s<<13;*s^=*s>>17;*s^=*s<<5;return (*s>>8)*(1.f/16777216.f);}
static float hs(int a,int b,int c){unsigned h=a*374761393u+b*668265263u+c*2147483647u;h=(h^(h>>13))*1274126177u;return ((h^(h>>16))&0xffffff)/16777215.f;}
static float ns(v p){int i=floorf(p.x),j=floorf(p.y),k=floorf(p.z);float a=p.x-i,b=p.y-j,c=p.z-k;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);
#define L(q,w,t) ((q)+((w)-(q))*(t))
 return L(L(L(hs(i,j,k),hs(i+1,j,k),a),L(hs(i,j+1,k),hs(i+1,j+1,k),a),b),L(L(hs(i,j,k+1),hs(i+1,j,k+1),a),L(hs(i,j+1,k+1),hs(i+1,j+1,k+1),a),b),c);}
#define LARGO 12.5f
#define ARR 2.9f
static const float WZ[3]={2.75f,6.25f,9.75f};
static float arco(float u,float y,float sill,float hw,float top){ // interior negativo
  float a=mx(fabsf(u)-hw,mx(sill-y,y-top)); float b=mx(sqrtf(u*u+(y-top)*(y-top))-hw,top-y-.01f); return mn(a,b);}
static float duna(float x,float z){ float w=.02f*sinf(z*.7f+x*.4f); float t=(x+w)/.085f; float c=.5f+.5f*cosf(6.28318f*t); return .017f*(c-.5f);}
static float pesa(v p,float s){ p=mul(p,1/s); float r=sqrtf(p.x*p.x+(p.y-.098f)*(p.y-.098f)+p.z*p.z)-.1f; r=mx(r,.012f-p.y);
  float qy=mx(fabsf(p.y-.2f)-.022f,0)*(p.y>.2f?1:-1), qx=p.x*(p.y<.2f?.9f:1.f); float a=sqrtf(qx*qx+qy*qy)-.056f; float h=sqrtf(a*a+p.z*p.z)-.0165f; return smin(r,h,.028f)*s*.85f;}
typedef struct{v p;float s,g;}K; static K ks[16]; static int nk;
static _Thread_local int mat; // 0 cal,1 arena,2 piedra,3 hierro,4 cuerda,5 marco,6 madera
static float mapa(v p,int det){
  float ax=fabsf(p.x); float d= p.y<ARR?3-ax:3-sqrtf(p.x*p.x+(p.y-ARR)*(p.y-ARR));
  float zz=fmodf(p.z-1.f+35.f,3.5f)-0.0f; zz=mn(zz,3.5f-zz); float rib=mx(d-.16f,fabsf(zz)-.24f); d=smin(d,rib,.03f);
  d=mn(d,mn(p.z+2.5f,LARGO-p.z));
  if(p.x<-2.5f) for(int i=0;i<3;i++){ float a=arco(p.z-WZ[i],p.y,.3f,.85f,2.0f); a=mx(a,p.x+2.6f); a=mx(a,-3.7f-p.x); d=mx(d,-a);} 
  if(p.z>LARGO-.6f){ float a=arco(p.x,p.y,.0f,.85f,2.6f); a=mx(a,LARGO-.5f-p.z); d=mx(d,-a);} 
  mat=0; if(det) d-=.004f*ns(mul(p,5))+.0012f*ns(mul(p,31));
  if(p.y<.12f||det){ float s=(p.y-duna(p.x,p.z)-(det?.0035f*ns(mul(p,70))+.012f*ns(mul(p,2.2f)):.006f))*.72f; if(s<d){d=s;mat=1;} } else { float s=(p.y-.05f); if(s<d){d=s;mat=1;} }
  // banco de piedra
  if(p.x-2.3f>-d&&p.y-.5f<d){ v q=V(fabsf(p.x-2.66f)-.27f,fabsf(p.y-.2f)-.24f,fabsf(p.z-6.6f)-3.7f); float b=sqrtf(mx(q.x,0)*mx(q.x,0)+mx(q.y,0)*mx(q.y,0)+mx(q.z,0)*mx(q.z,0))+mn(mx(q.x,mx(q.y,q.z)),0)-.02f; if(det&&b<.05f){float n=ns(mul(p,26)),m=ns(mul(p,60)); b+=.016f*mx(0,n-.55f)*2+.007f*m;} if(b<d){d=b*.9f;mat=2;} }
  if(p.y<.95f+d) for(int i=0;i<nk;i++){ if(fabsf(p.z-ks[i].p.z)-.6f>d||fabsf(p.x-ks[i].p.x)-.6f>d) continue; v q=sub(p,ks[i].p); float r=sqrtf(dot(q,q))-.36f*ks[i].s; if(r>.1f){ if(r<d){d=r;} continue;} float c=cosf(ks[i].g),n=sinf(ks[i].g); q=V(c*q.x+n*q.z,q.y,-n*q.x+c*q.z); float k=pesa(q,ks[i].s); if(k<d){d=k;mat=3;} }
  if(fabsf(p.x-.95f)-.06f<d&&fabsf(p.z-7.6f)-.06f<d){ float X=p.x-.95f,Z=p.z-7.6f; float r=sqrtf(X*X+Z*Z); float c=r-.05f; if(r<.12f){ float t=atan2f(Z,X)+p.y*42; c=r-.0235f-.0035f*fabsf(cosf(t*1.5f)); } c=mx(c,.42f-p.y); c*=.7f; if(c<d){d=c;mat=4;} float n=sqrtf(r*r+(p.y-.44f)*(p.y-.44f)*.5f)-.045f; if(n<d){d=n*.8f;mat=4;} }
  return d;}
static v norm(v p,float e){ float d=mapa(p,1);(void)d; return nor(V(mapa(V(p.x+e,p.y,p.z),1)-mapa(V(p.x-e,p.y,p.z),1),mapa(V(p.x,p.y+e,p.z),1)-mapa(V(p.x,p.y-e,p.z),1),mapa(V(p.x,p.y,p.z+e),1)-mapa(V(p.x,p.y,p.z-e),1)));}
static int fuera(v p){return p.x<-3.55f||p.z>LARGO+.42f;}
static int marco(v a,v p){ // barrotes finos del ventanal
  return 0;}
static float traza(v o,v d,float mxt){ float t=.002f; for(int i=0;i<120;i++){ v p=add(o,mul(d,t)); if(p.x<-3.5f||p.z>LARGO+.4f) return 1e9f; float h=mapa(p,0); if(h<.0006f+.0002f*t) return t; t+=h; if(t>mxt) return 1e8f; } return t; }
static int libre(v o,v d,float mxt){ return traza(o,d,mxt)>=1e8f; }
static v SOL; static v SI={21,17.6f,12.6f}; static v CI={4.6f,5.3f,6.1f};
static v cos_h(v n,unsigned*s){ float a=6.28318f*rnd(s),r=rnd(s),q=sqrtf(r); v u=nor(fabsf(n.x)>.5f?cross(n,V(0,1,0)):cross(n,V(1,0,0))),w=cross(n,u); return nor(add(add(mul(u,q*cosf(a)),mul(w,q*sinf(a))),mul(n,sqrtf(1-r))));}
static v albedo(int m,v p){ float a=ns(mul(p,1.4f)),b=ns(mul(p,9)); switch(m){case 0:{float k=.80f-.05f*a-.02f*b; if(p.y<.5f)k-=.07f*(1-p.y*2)*ns(mul(p,4)); return V(k,k*.985f,k*.95f);}
 case 1:{float k=.92f+.12f*a+.14f*(ns(mul(p,150))-.5f);return V(.56f*k,.415f*k,.262f*k);} case 2:{float k=.8f+.4f*ns(mul(p,30));return V(.50f*k,.42f*k,.31f*k);} case 3:return V(.026f,.027f,.028f); case 4:{float k=.7f+.5f*b;return V(.42f*k,.30f*k,.17f*k);} }return V(.2f,.2f,.2f);}
typedef struct{v di,in,al,n,p;}S5;
static S5 camino(v o,v d,unsigned*s){ S5 R={{0,0,0},{0,0,0},{0,0,0},{0,0,0},{0,0,0}}; v T={1,1,1}; int esp=1,sep=0;
#define L (*(sep?&R.in:&R.di))
 for(int b=0;b<5;b++){ float t=traza(o,d,60); if(t>=1e8f){ if(esp&&t>5e8f) L=add(L,mm(T,b==0?V(3.4f,3.7f,3.9f):CI)); return R;} v p=add(o,mul(d,t)); v n=norm(p,mx(.0006f,.0004f*t)); mapa(p,1); int m=mat; if(dot(n,d)>0) n=mul(n,-1); p=add(p,mul(n,.0015f+.0004f*t)); esp=0;
   if(m==3){ float f=.05f+.95f*powf(1-mx(0,-dot(n,d)),5); if(rnd(s)<.25f+.5f*f){ float pr=.25f+.5f*f; T=mul(T,f/pr*1.0f); v r=sub(d,mul(n,2*dot(n,d))); v j=cos_h(n,s); d=nor(add(r,mul(j,.32f))); if(dot(d,n)<0) return R; if(libre(p,SOL,60)){ float c=mx(0,dot(d,SOL)); L=add(L,mul(mm(T,SI),powf(c,24)*.5f)); } o=p; esp=1; continue;} else T=mul(T,1/(.75f-.5f*f)); }
   if(b==0){R.n=n;R.p=p;} int prim=(b==0&&m!=3); if(prim) R.al=albedo(m,p); else T=mm(T,albedo(m,p)); v Tg=T; if(prim) T=mm(T,R.al);
   v sd=nor(add(SOL,V((rnd(s)-.5f)*.014f,(rnd(s)-.5f)*.014f,(rnd(s)-.5f)*.014f))); float c=dot(n,sd); if(c>0&&libre(p,sd,60)) L=add(L,mul(mm(T,SI),c*.3183f));
   if(prim){sep=1;T=Tg;}
   { int w=(int)(rnd(s)*4); v q; float A; v wn; if(w<3){ float u=(rnd(s)-.5f)*1.7f,y=.3f+rnd(s)*2.55f; if(arco(u,y,.3f,.85f,2.0f)>0) goto no; q=V(-3.52f,y,WZ[w]+u);A=1.7f*2.55f;wn=V(1,0,0);} else { float u=(rnd(s)-.5f)*1.7f,y=rnd(s)*3.45f; if(arco(u,y,0,.85f,2.6f)>0) goto no; q=V(u,y,LARGO+.42f);A=1.7f*3.45f;wn=V(0,0,-1);} v e=sub(q,p); float r2=dot(e,e); e=mul(e,1/sqrtf(r2)); float c1=dot(n,e),c2=-dot(e,wn); if(c1>0&&c2>0&&libre(p,e,60)) L=add(L,mul(mm(T,CI),c1*c2/r2*A*4*.3183f)); } no:;
   if(b>2){ float q=mx(T.x,mx(T.y,T.z)); q=cl(q*1.3f,.1f,1); if(rnd(s)>q) return R; T=mul(T,1/q);} d=cos_h(n,s); o=p; } return R; }
int main(int c,char**a){ int pl=atoi(a[1]),W=atoi(a[2]),H=atoi(a[3]),S=atoi(a[4]); SOL=nor(V(-.80f,.62f,-.18f));
  v o,ta; float fov,ap=0,foc=1;
  float zs[]={3.5f,4.15f,4.8f,5.45f,6.1f,6.75f,7.4f,8.05f,8.7f,9.35f}; float ss[]={1.35f,1.3f,1.22f,1.15f,1.08f,1.f,.95f,.9f,.85f,.8f}; for(int i=0;i<10;i++){ks[nk++]=(K){V(2.62f,.452f,zs[i]),ss[i]*1.15f,1.4f+.12f*sinf(i*2.3f)};}
  if(pl==0){o=V(-.25f,1.5f,-1.6f);ta=V(.12f,1.72f,12);fov=.72f; ks[nk++]=(K){V(-.75f,-.012f,2.9f),1.35f,.5f};}
  else if(pl==1){o=V(.0f,1.5f,-2.2f);ta=V(.0f,1.95f,12);fov=.86f; ks[nk++]=(K){V(-.55f,-.012f,3.2f),1.35f,.5f};}
  else {nk=0; ks[nk++]=(K){V(-.42f,-.014f,6.35f),1.25f,.55f}; ks[nk++]=(K){V(.18f,-.014f,6.95f),1.05f,-.4f}; ks[nk++]=(K){V(-.98f,-.014f,7.2f),1.45f,.9f}; o=V(-.12f,.36f,5.0f);ta=V(-.40f,.17f,6.4f);fov=.40f;ap=.011f;foc=1.33f;}
  v f=nor(sub(ta,o)),r=nor(cross(V(0,1,0),f)),u=cross(f,r); float*im=calloc((size_t)15*W*H,sizeof(float));
#pragma omp parallel for schedule(dynamic,4)
  for(int j=0;j<H;j++) for(int i=0;i<W;i++){ unsigned s=(j*W+i)*2654435761u+12345u; s^=s>>15; if(!s)s=1; for(int k=0;k<4;k++)rnd(&s); for(int k=0;k<S;k++){ float X=((i+rnd(&s))-.5f*W)/(.5f*H)*fov,Y=-((j+rnd(&s))-.5f*H)/(.5f*H)*fov; v d=add(f,add(mul(r,X),mul(u,Y))); v oo=o; if(ap>0){ v pf=add(o,mul(d,foc)); float q=sqrtf(rnd(&s))*ap,t=6.283f*rnd(&s); oo=add(o,add(mul(r,q*cosf(t)),mul(u,q*sinf(t)))); d=sub(pf,oo);} S5 q=camino(oo,nor(d),&s); v*z=(v*)&q; float*D=im+(size_t)(j*W+i)*15; for(int k=0;k<5;k++){ v e=z[k]; if(k<2){float m=mx(e.x,mx(e.y,e.z)); if(m>(k?12:9)) e=mul(e,(k?12:9)/m);} if(e.x!=e.x) continue; D[k*3]+=e.x/S;D[k*3+1]+=e.y/S;D[k*3+2]+=e.z/S; } } }
  fwrite(&W,4,1,stdout);fwrite(&H,4,1,stdout);fwrite(im,60,(size_t)W*H,stdout); return 0;}
