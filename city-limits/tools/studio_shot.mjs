/* The Studio cars in the page, beside the game's own: node tools/studio_shot.mjs outdir [ids] [yaws] [w h]
   For each build: the car on the title's spot as the game's own, then (once its worker has built it and its pieces are
   up) as its Studio model, from each yaw. Prints what was drawn (triangles, how long the build took) and any errors. */
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('playwright');
import {resolve} from 'node:path';import {writeFileSync,mkdirSync} from 'node:fs';
const [dir='/tmp/studio',ids='stock',yaws='.75',w='1280',h='720',extra='']=process.argv.slice(2);mkdirSync(dir,{recursive:true});
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const page=await browser.newPage({viewport:{width:+w,height:+h}});
const logs=[];page.on('console',m=>{if(m.type()==='error'||/Studio/.test(m.text()))logs.push(m.type()+': '+m.text().slice(0,300));});page.on('pageerror',e=>logs.push('pageerror: '+e.message));
await page.goto('file://'+resolve('dist/city-limits.html')+'?manual=1&quality=low&studio=1'+extra);
await page.waitForFunction(()=>window.__game,null,{timeout:240000,polling:500});
await page.evaluate(()=>{window.__game.hold(true);});
const frames=async n=>{for(let i=0;i<n;i++){await page.evaluate(()=>window.__game.frame(1/30));await page.waitForTimeout(60);}};
const shot=async name=>{const url=await page.evaluate(()=>window.__game.shot());writeFileSync(`${dir}/${name}.png`,Buffer.from(url.split(',')[1],'base64'));};
for(const id of ids.split(',')){
  const ok=await page.evaluate(id=>{const G=window.__game,i=G.HD.BUILDS.findIndex(b=>b.id===id);if(i<0)return false;G.studio.setOn(false);G.spawn(i);return true;},id);
  if(!ok){console.log('no build',id);continue;}
  const view=async yaw=>{await page.evaluate(yaw=>{const G=window.__game;G.cam.orbit={yaw:+yaw,pitch:.13,dist:6.4,fov:.6,y:.1};G.cam.cut=true;},yaw);await frames(+(process.env.FRAMES||8));};
  for(const yaw of yaws.split(',')){await view(yaw);await shot(`${id}_${yaw}_game`);}
  const tGame=await page.evaluate(()=>window.__game.CR.tris);
  await page.evaluate(()=>window.__game.studio.setOn(true));
  const t0=Date.now();let st=null;
  for(;;){await frames(2);st=await page.evaluate(()=>{const G=window.__game;return G.studio.status(G.car.build);});
    if(!st||st.state!=='building'||Date.now()-t0>240000)break;await page.waitForTimeout(400);}
  if(!st||st.state!=='ready'){console.log(id.padEnd(11),'the game\'s own only:',st?st.state:'no Studio model',`(${Math.round(tGame).toLocaleString()} triangles)`);continue;}
  for(const yaw of yaws.split(',')){await view(yaw);await shot(`${id}_${yaw}_studio`);}
  const tS=await page.evaluate(()=>window.__game.CR.tris);
  console.log(id.padEnd(11),st.kind.padEnd(9),`${Math.round(tS).toLocaleString()} triangles drawn (the game's own: ${Math.round(tGame).toLocaleString()}), ready after ${((Date.now()-t0)/1000).toFixed(0)} s here`);
}
console.log([...new Set(logs)].slice(0,12).join('\n'));await browser.close();
