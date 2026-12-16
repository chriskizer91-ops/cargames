/* Every Studio car built here in Node, from the same text the page gives its worker:
   node tools/s2_check.mjs [build ids]
   Prints each car's model (Studio 2 or Studio), its triangles, how long it took, and its pieces. */
import vm from 'node:vm';
import {s2Source} from './build.mjs';
const S=s2Source(),ctx={console,performance:{now:()=>Number(process.hrtime.bigint())/1e6},Math,JSON};ctx.self=ctx;ctx.window=ctx;vm.createContext(ctx);
vm.runInContext(S.kit+'\n;\n'+S.make,ctx);
const K=ctx.window.KIT,keys=(process.argv[2]||'stock,sleeper,crawler,coupe,coupeGT,hatch,hatchB,wedge,wedgeNR,ev,hyper,hyperTrack').split(',');
console.log(`the kit: ${S.files} files, ${(S.kit.length/1024).toFixed(0)} KB`);
let bad=0;
for(const k of keys){const t0=Date.now();let r;try{r=ctx.s2Make(K,k);}catch(e){bad++;console.log(k.padEnd(11),'FAILED',String(e.stack||e).slice(0,300));continue;}
  const I=r.msg.info,P=r.msg.pieces;let tot=0;
  for(const [nm,n] of Object.entries(I.tris)){const x=/^(wheel|brake)$/.test(nm)?(P[nm+'R']?2:4):/^(wheel|brake)R$/.test(nm)?2:1;tot+=n*x;}
  console.log(k.padEnd(11),(K.HD_CARS[k+'2']?'Studio 2':K.HD_CARS[k]?'Studio  ':'no model').padEnd(9),tot.toLocaleString().padStart(8),'triangles',((Date.now()-t0)/1000).toFixed(1).padStart(5)+' s  ',Object.entries(I.tris).map(([n,v])=>n+' '+v.toLocaleString()).join(', '));}
process.exit(bad?1:0);
