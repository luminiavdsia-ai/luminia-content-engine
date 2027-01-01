// node taller/mira.mjs <salida> <ancho> <alto> <y|sel:fraccion ...>  → capturas en puntos del scroll
import { chromium } from 'playwright'; import { servir } from '../../../scripts/servir.mjs';
const [out,w,h,...ys]=process.argv.slice(2); const s=await servir(4902);
const b=await chromium.launch({args:['--use-gl=angle','--ignore-gpu-blocklist']}); const p=await b.newPage({viewport:{width:+w,height:+h}});
p.on('console',m=>m.type()==='error'&&console.log(m.text().slice(0,1500)));p.on('pageerror',e=>console.log(e.stack));
await p.goto('http://127.0.0.1:4902/sites/2027-01-01-a/',{waitUntil:'networkidle'});await p.waitForTimeout(3000);
let i=0;for(const y of ys){await p.evaluate((y)=>{let t=+y;if(y.includes(':')){const[a,f]=y.split(':');const e=document.querySelector(a),r=e.getBoundingClientRect();t=r.top+scrollY+(+f)*Math.max(r.height-innerHeight,0);}scrollTo(0,t);},y);await p.waitForTimeout(1100);await p.screenshot({path:`${out}-${String(i++).padStart(2,'0')}.png`});}
console.log('desborde',await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),'alto',await p.evaluate(()=>document.body.scrollHeight));await b.close();s.close();
