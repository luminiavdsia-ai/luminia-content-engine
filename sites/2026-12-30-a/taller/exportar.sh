#!/bin/sh
# Pasa los renders de Blender (/tmp/bl) a webp para la web.
S=$(dirname "$0")/..; O=/tmp/bl/o
mkdir -p $S/img/hero $S/img/hero-movil
node - "$S" <<'J'
const sharp=require('sharp'),fs=require('fs');const S=process.argv[2];
(async()=>{
 for(const [de,a] of [['e','hero'],['m','hero-movil']]){ const d='/tmp/bl/'+de; if(!fs.existsSync(d))continue;
  for(const f of fs.readdirSync(d)) if(f.endsWith('.png')) await sharp(d+'/'+f).webp({quality:80,effort:5}).toFile(`${S}/img/${a}/${f.replace('png','webp')}`).catch(e=>console.log(f,e.message));
  if(fs.existsSync(d+'/puntos.json'))fs.copyFileSync(d+'/puntos.json',`${S}/img/${a}/puntos.json`);}
 // la sombra se desvanece antes del borde para que no se vea el recuadro
 const limpia=async f=>{const {data:d,info:i}=await sharp(f).ensureAlpha().raw().toBuffer({resolveWithObject:true});const {width:w,height:h}=i;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=(y*w+x)*4;let a=d[k+3];if(a>250)continue;if(d[k]+d[k+1]+d[k+2]<40){a=Math.max(0,a-22)*1.09;const m=Math.min(x,y,w-1-x,h-1-y)/(w*.1);if(m<1)a*=m*m*(3-2*m);}d[k+3]=a;}
  return sharp(d,{raw:{width:w,height:h,channels:4}})};
 for(const f of fs.readdirSync('/tmp/bl/o')) if(f.endsWith('.png')) await (await limpia('/tmp/bl/o/'+f)).webp({quality:84,alphaQuality:90,effort:5}).toFile(`${S}/img/${f.replace('png','webp')}`);
 const c=[];for(let i=0;i<36;i++)c.push({input:`/tmp/bl/o/canica/c${String(i).padStart(2,'0')}.png`,left:(i%6)*320,top:Math.floor(i/6)*320});
 await sharp({create:{width:1920,height:1920,channels:4,background:{r:0,g:0,b:0,alpha:0}}}).composite(c).webp({quality:82}).toFile(`${S}/img/canica.webp`);
})();
J
