// Limpia la luz indirecta guiándose por la geometría y revela la imagen. ./revelar <exposicion> < crudo.bin > salida.ppm
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
int main(int c,char**a){int W,H;float ex=atof(a[1]);if(fread(&W,4,1,stdin)<1||fread(&H,4,1,stdin)<1)return 1;size_t N=(size_t)W*H;float*b=malloc(N*60);if(fread(b,60,N,stdin)<N)return 1;
 float*x=malloc(N*12),*y=malloc(N*12);for(size_t i=0;i<N;i++)memcpy(x+i*3,b+i*15+3,12);
 for(int p=0;p<5;p++){int st=1<<p;
#pragma omp parallel for
  for(int j=0;j<H;j++)for(int i=0;i<W;i++){float*g=b+((size_t)j*W+i)*15,*n=g+9,*q=g+12;float s[3]={0,0,0},w=0;
   float gr=0; {int i2=i+1<W?i+1:i-1,j2=j+1<H?j+1:j-1;float*e=b+((size_t)j*W+i2)*15+12,*f=b+((size_t)j2*W+i)*15+12;for(int k=0;k<3;k++)gr+=fabsf(e[k]-q[k])+fabsf(f[k]-q[k]);gr=fminf(gr,.08f);}
   for(int dj=-2;dj<=2;dj++)for(int di=-2;di<=2;di++){int I=i+di*st,J=j+dj*st;if(I<0||J<0||I>=W||J>=H)continue;size_t o=(size_t)J*W+I;float*g2=b+o*15,*n2=g2+9,*q2=g2+12;
    float dn=0,dp=0;for(int k=0;k<3;k++){dn+=(n[k]-n2[k])*(n[k]-n2[k]);dp+=(q[k]-q2[k])*n[k];}
    float ke=expf(-.35f*(di*di+dj*dj))*expf(-dn/(.055f))*expf(-dp*dp/(1e-4f+gr*gr*st*st*.5f));
    for(int k=0;k<3;k++)s[k]+=ke*x[o*3+k];w+=ke;}
   for(int k=0;k<3;k++)y[((size_t)j*W+i)*3+k]=s[k]/w;} float*t=x;x=y;y=t;}
 printf("P6\n%d %d\n65535\n",W,H);for(size_t i=0;i<N;i++)for(int k=0;k<3;k++){float v=(b[i*15+k]+x[i*3+k]*b[i*15+6+k])*ex;v=v*(2.51f*v+.03f)/(v*(2.43f*v+.59f)+.14f);v=v<0?0:v>1?1:v;int q=powf(v,1/2.2f)*65535;putchar(q>>8);putchar(q&255);}return 0;}
