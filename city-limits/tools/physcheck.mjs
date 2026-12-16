/* Two copies of the car modules, stepped side by side on the same ground with the same hands and feet:
   node tools/physcheck.mjs <another hd/ folder> [build ids] [level]
   Each build drives three scripts (a launch and a stop on tarmac; a slalom on the town's streets; a desert road, flat
   out with the handbrake pulled now and then). After every step the two cars' places, speeds, spins, engine speeds and
   gears are compared as bits. Prints, for each build and script, either "same" or the time of the first difference
   and what the car was doing then. Use it to hold a change to the physics to what it was meant to change. */
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
globalThis.performance=globalThis.performance||{now:()=>Date.now()};
const require=createRequire(import.meta.url);
const refDir=process.argv[2];if(!refDir){console.log('node tools/physcheck.mjs <another hd/ folder> [build ids] [level]');process.exit(1);}
const load=dir=>{const k=require.resolve('./hdload.js');delete require.cache[k];if(dir)process.env.HD_DIR=resolve(dir);else delete process.env.HD_DIR;return require('./hdload.js');};
const A=load(refDir),B=load(null);
const {buildWorld}=await import('../src/world/clworld.js');
const W=buildWorld();
const ids=(process.argv[3]||A.BUILDS.map(b=>b.id).join(',')).split(','),level=process.argv[4]||'real';
const DT=1/240,g={y:0,n:[0,1,0],surf:''};
const flat=X=>new X.GroundWorld((x,z,o)=>{o.y=0;o.n[0]=0;o.n[1]=1;o.n[2]=0;o.surf='asphalt';},null,1e9);
const world=X=>new X.GroundWorld(W.groundAt,W.colliders,1e9);
const road=W.D.roads.find(r=>r.kind==='gravel')||W.D.roads[0];
/* each script: where the car starts, and what the driver does at time t */
const SCRIPTS=[
  {id:'launch',gw:flat,at:()=>[[0,0,0],0],T:22,drive:t=>t<12?{steer:0,thr:1,brk:0,hb:0,nos:false}:{steer:0,thr:0,brk:1,hb:0,nos:false}},
  {id:'slalom',gw:world,at:()=>{W.groundAt(40,-40,g);return [[40,g.y+.05,-40],0];},T:20,
    drive:t=>({steer:Math.sin(t*1.7)*.8,thr:t<14?.7:0,brk:t>16?.8:0,hb:0,nos:false})},
  {id:'desert',gw:world,at:()=>{const x=road.x[0],z=-road.y[0],x1=road.x[3],z1=-road.y[3];W.groundAt(x,z,g);return [[x,g.y+.05,z],Math.atan2(-(z1-z),x1-x)];},T:30,
    drive:t=>({steer:Math.sin(t*.9)*.35+Math.sin(t*2.3)*.2,thr:1,brk:0,hb:(t%7)>6.4?1:0,nos:false})}
];
const state=v=>[v.p[0],v.p[1],v.p[2],v.v[0],v.v[1],v.v[2],v.w[0],v.w[1],v.w[2],v.q[0],v.q[1],v.q[2],v.q[3],v.pt.we,v.pt.gear,...v.wheels.map(w=>w.w)];
const NAMES=['x','y','z','vx','vy','vz','wx','wy','wz','q0','q1','q2','q3','engine','gear','wheel','wheel','wheel','wheel'];
let diffs=0;
for(const id of ids){const ia=A.BUILDS.findIndex(b=>b.id===id),ib=B.BUILDS.findIndex(b=>b.id===id);
  if(ia<0||ib<0){console.log(id.padEnd(11),'not in both');continue;}
  for(const S of SCRIPTS){
    const cars=[[A,ia],[B,ib]].map(([X,i])=>{const v=X.makeCar(i,S.gw(X),level==='sim'?{cg:true,cargo:0}:null);v.setAssists(level);const [p,yaw]=S.at();v.place(p,yaw);v.pt.start();
      for(let k=0;k<480;k++)v.step(DT,{steer:0,thr:0,brk:0,hb:1,nos:false});return v;});
    let first=null,spin=0;
    for(let t=0;t<S.T&&!first;t+=DT){const d=S.drive(t);for(const v of cars)v.step(DT,Object.assign({},d));
      const a=state(cars[0]),b=state(cars[1]);spin=Math.max(spin,Math.hypot(cars[1].w[0],cars[1].w[1],cars[1].w[2]));
      for(let k=0;k<a.length;k++)if(!Object.is(a[k],b[k])){first={t,k,a:a[k],b:b[k]};break;}}
    if(first){diffs++;const v=cars[1];
      console.log(id.padEnd(11),S.id.padEnd(7),`differs at ${first.t.toFixed(3)} s in ${NAMES[first.k]}: ${first.a} against ${first.b}`,
        `(${(v.speed*2.237).toFixed(0)} mph, gear ${v.pt.gear}, ${Math.round(v.pt.rpm)} rpm, wheel slip ${(v.pt.dslip||0).toFixed(2)}, spin ${Math.hypot(v.w[0],v.w[1],v.w[2]).toFixed(1)} rad/s)`);}
    else console.log(id.padEnd(11),S.id.padEnd(7),'same',`(top spin ${spin.toFixed(1)} rad/s)`);
  }
}
console.log(diffs?`${diffs} differ`:'all the same, bit for bit');
