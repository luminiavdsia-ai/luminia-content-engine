// node taller/ver.mjs <salida> <ancho> <alto> <consulta...>
import { chromium } from 'playwright'; import { servir } from '../../../scripts/servir.mjs';
const [out,w,h,...qs]=process.argv.slice(2); const s=await servir(4901);
const b=await chromium.launch({args:['--use-gl=angle','--ignore-gpu-blocklist']}); let i=0;
for(const q of qs){const p=await b.newPage({viewport:{width:+w,height:+h},deviceScaleFactor:+(process.env.DPR||1)});p.on('console',m=>['error','warning'].includes(m.type())&&console.log(m.text().slice(0,900)));p.on('pageerror',e=>console.log(e.message));
 await p.goto(`http://127.0.0.1:4901/sites/2027-01-01-a/taller/frutas.html?${q}`);await p.waitForFunction('window.listo',null,{timeout:60000}).catch(()=>{});console.log(q,await p.evaluate('window.listo'));await p.screenshot({path:`${out}-${i++}.png`,omitBackground:true});await p.close();}
await b.close();s.close();
