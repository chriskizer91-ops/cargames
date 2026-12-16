/* The ground the physics drives on, held to what it was: node tools/groundcheck.mjs [another src/ folder] [points]
   1. hyp2 and hyp3 (src/world/hyp.js) against Math.hypot, over numbers of every size: the same bits.
   2. The roads' tight hash (RoadIndex.on) against the wide one (near): for every road a point is on, the same record.
   3. With another src/ folder (an older checkout's): that world's groundAt against this one's at the same points
      (scattered over the town, the desert and the flats, and packed along every road, the jumps, the bog, the wash
      and the rock mounds): height, normal and surface, the same bits. */
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
globalThis.performance=globalThis.performance||{now:()=>Date.now()};
const other=process.argv[2]&&!/^\d+$/.test(process.argv[2])?process.argv[2]:null,N=+(process.argv[3]||(other?0:process.argv[2])||400000);
let seed=12345;const R=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
let bad=0;const fail=(...a)=>{if(bad++<12)console.log('  DIFFERS',...a);};

/* 1 */
const {hyp2,hyp3}=await import('../src/world/hyp.js');
{const num=()=>{const k=R();return k<.02?0:k<.03?-0:k<.035?Infinity:k<.04?NaN:k<.06?5e-324*Math.floor(R()*1e6):(R()-.5)*Math.pow(10,Math.floor(R()*80-40));};
  let n=0;for(let k=0;k<2e6;k++){const a=num(),b=num(),c=num();n++;
    if(!Object.is(hyp2(a,b),Math.hypot(a,b)))fail('hyp2',a,b);if(!Object.is(hyp3(a,b,c),Math.hypot(a,b,c)))fail('hyp3',a,b,c);}
  console.log(`hyp2, hyp3 against Math.hypot: ${n.toLocaleString()} sets of numbers, ${bad?bad+' differ':'the same bits'}`);}

const {buildWorld}=await import('../src/world/clworld.js');
const W=buildWorld(),D=W.D;
/* the points: everywhere, and packed where the ground is busy */
const pts=[];
for(let k=0;k<N;k++){const m=R();
  if(m<.25)pts.push([(R()-.5)*4400,(R()-.5)*4400]);
  else if(m<.4)pts.push([(R()-.5)*900,(R()-.5)*900]);
  else if(m<.85){const r=D.roads[Math.floor(R()*D.roads.length)],i=Math.floor(R()*r.N),w=(r.hw+2)*2;pts.push([r.x[i]+(R()-.5)*w,r.y[i]+(R()-.5)*w]);}
  else if(m<.9&&D.jumps.length){const J=D.jumps[Math.floor(R()*D.jumps.length)];pts.push([J.ox+(R()-.2)*J.L*1.3,J.oy+(R()-.5)*J.L]);}
  else if(m<.95)pts.push([590+(R()-.5)*200,470+(R()-.5)*200]);
  else pts.push([-150+(R()-.5)*120,-590+(R()-.5)*120]);}

/* 2 */
{const b0=bad,a=[],b=[];let on=0;
  for(const [x,y] of pts){D.index.near(x,y,a);D.index.on(x,y,b);
    for(const q of a){if(!(Math.abs(q.d)<q.road.hw+.4))continue;on++;const p=b.find(z=>z.ri===q.ri);
      if(!p||p.i!==q.i||p.j!==q.j||!Object.is(p.t,q.t)||!Object.is(p.d,q.d)||!Object.is(p.h,q.h)||!Object.is(p.s,q.s))fail('on()',x,y,q.road.id);}
    for(const p of b)if(Math.abs(p.d)<p.road.hw+.4&&!a.some(q=>q.ri===p.ri))fail('on() finds a road near() does not',x,y,p.road.id);}
  console.log(`the tight hash against the wide one: ${pts.length.toLocaleString()} points, ${on.toLocaleString()} of them on a road, ${bad>b0?(bad-b0)+' differ':'the same records'}`);}

/* 3 */
if(other){const b0=bad;
  const O=(await import(pathToFileURL(resolve(other,'world/clworld.js')).href)).buildWorld();
  const g1={y:0,n:[0,0,0],surf:''},g2={y:0,n:[0,0,0],surf:''};const surfs={};
  for(const [x,y] of pts){W.groundAt(x,-y,g1);O.groundAt(x,-y,g2);surfs[g1.surf]=(surfs[g1.surf]||0)+1;
    if(!Object.is(g1.y,g2.y)||!Object.is(g1.n[0],g2.n[0])||!Object.is(g1.n[1],g2.n[1])||!Object.is(g1.n[2],g2.n[2])||g1.surf!==g2.surf)fail('groundAt',x,y,g1.y,g2.y,g1.surf,g2.surf);}
  console.log(`groundAt against ${other}: ${pts.length.toLocaleString()} points (${Object.entries(surfs).map(([k,v])=>k+' '+v.toLocaleString()).join(', ')}), ${bad>b0?(bad-b0)+' differ':'the same bits'}`);}
console.log(bad?`${bad} differences`:'all the same');process.exit(bad?1:0);
