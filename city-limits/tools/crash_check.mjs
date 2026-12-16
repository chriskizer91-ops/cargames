/* Crashes, on flat tarmac, with nobody at the wheel: node tools/crash_check.mjs [build ids] [another hd/ folder]
   What a rollover and a big hit do, measured (with another hd/ folder, that copy of the modules is measured instead,
   to set two versions side by side):
   - roll:   the car thrown sideways at 60 mph, already going over (most of a turn a second), so it rolls along the
             road. The highest its centre got, the fastest it tumbled, and how long until it lay still.
   - side:   set down on its side, at rest. How far it jumped and whether it lay still.
   - tumble: let go 400 m up, tumbling at 20 rad/s about no axis of its own, with nothing to speed it up or slow it
             down for the nine seconds it falls. How fast it was tumbling when it came down (it should still be 20),
             the fastest it ever tumbled, and whether the numbers stayed numbers. */
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
const require=createRequire(import.meta.url);
if(process.argv[3])process.env.HD_DIR=resolve(process.argv[3]);
const X=require('./hdload.js');
const ids=(process.argv[2]&&process.argv[2]!=='all'?process.argv[2]:'stock,crawler,coupe,hatchB,ev,wedge,hyper').split(',');
const DT=1/240,IDLE={steer:0,thr:0,brk:0,hb:0,nos:false};
const flat=()=>new X.GroundWorld((x,z,o)=>{o.y=0;o.n[0]=0;o.n[1]=1;o.n[2]=0;o.surf='asphalt';},null,1e9);
const spin=v=>Math.hypot(v.w[0],v.w[1],v.w[2]);
const car=id=>{const i=X.BUILDS.findIndex(b=>b.id===id);if(i<0)return null;const v=X.makeCar(i,flat(),null);v.setAssists('real');v.place([0,0,0],0);v.pt.start();
  for(let k=0;k<480;k++)v.step(DT,Object.assign({},IDLE,{hb:1}));return v;};
/* turn the car about its own long axis by a (radians), keeping where it is */
const roll=(v,a)=>{const s=Math.sin(a/2),c=Math.cos(a/2),q=v.q,x=q[0],y=q[1],z=q[2],w=q[3];
  /* q * (s,0,0,c): a turn about the body's x */
  q[0]=w*s+x*c;q[1]=y*c+z*s;q[2]=z*c-y*s;q[3]=w*c-x*s;};
function run(v,secs){let top=0,maxSpin=0,rest=-1,still=0,nan=false,t=0;
  for(;t<secs;t+=DT){v.step(DT,IDLE);
    if(!isFinite(v.p[0])||!isFinite(v.p[1])||!isFinite(v.w[0])){nan=true;break;}
    top=Math.max(top,v.p[1]);maxSpin=Math.max(maxSpin,spin(v));
    if(v.speed<.3&&spin(v)<.2){still+=DT;if(still>1&&rest<0)rest=t-1;}else{still=0;rest=-1;}}
  return {top,maxSpin,rest,nan,up:v.M[4]};}
console.log((process.env.HD_DIR?'modules: '+process.env.HD_DIR:'modules: hd/'));
for(const id of ids){
  let v=car(id);if(!v){console.log('no build',id);continue;}
  const h0=v.p[1];
  /* roll: 60 mph straight sideways, turning over about its length the way it is going */
  v.v[0]=0;v.v[1]=0;v.v[2]=60/2.237;v.w[0]=5;const a=run(v,25);
  /* side: on its side, lifted so the lower wheels' rims are just clear of the ground */
  v=car(id);roll(v,Math.PI/2);v.p[1]=v.c.trackF/2+.35;v.v.fill(0);v.w.fill(0);const y0=v.p[1];const b=run(v,12);
  /* tumble: a long fall, spinning about a skewed axis */
  v=car(id);v.p[1]=h0+400;v.v.fill(0);v.w[0]=9;v.w[1]=6;v.w[2]=16.8;
  let land=0,nanT=false;for(let t=0;t<8.6;t+=DT){v.step(DT,IDLE);if(!isFinite(v.w[0])){nanT=true;break;}land=spin(v);}
  const c=run(v,25);c.land=land;c.nan=c.nan||nanT;
  const f=(r,d=2)=>!(Math.abs(r)<1e4)?'ran away':r.toFixed(d);
  console.log(id.padEnd(11),
    `roll: up to ${f(a.top)} m, ${f(a.maxSpin,1)} rad/s, ${a.rest<0?'never still':'still at '+f(a.rest,1)+' s'}${a.nan?' NaN!':''}`.padEnd(56),
    `side: up to ${f(b.top-y0)} m over where it was set, ${b.rest<0?'never still':'still at '+f(b.rest,1)+' s'}${b.nan?' NaN!':''}`.padEnd(64),
    `tumble: ${f(c.land,1)} rad/s coming down, ${f(Math.max(c.land,c.maxSpin),1)} at most${c.nan?' NaN!':''}`);
}
