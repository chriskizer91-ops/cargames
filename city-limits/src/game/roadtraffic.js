/* =====================================================================================
   TRAFFIC ON THE ROADS — the way Salt Mini Plus's Salt Flats settled it, on City Limits' own roads.
   - The roads it drives are loops, each one lane wide: Limits Boulevard round the town, one loop each way in the
     kerb lanes; and the Salt Road east and west, each out along its right-hand lane to the flats, round at the far
     end, back along the other lane, round again just short of town.
   - Each car's speed is the intelligent driver model's (as Salt Flats' and Road Not Found's traffic have it): it
     wants the road's speed, a little over or under by the driver, slows for a bend to what it can corner at (and
     brakes in time for it), keeps a time gap to the car ahead in its lane, and to you when you are in its lane
     ahead of it, and brakes no harder than a car can.
   - It is solid: near you each car is a box the physics' body can't go through (handed to the ground world with its
     own colliders, as a wall). A car you hit, or that hits you, stops; once you're clear of it, it moves on.
   - While a challenge is being run the road is yours: the traffic is taken off it and put back afterwards.
   Drawing is src/render/trafficcar.js (the 4,976-triangle Coupe with the Studio 2 surface baked on).
   Map coordinates in the world's data are x east, y north; here everything is the world's own X, Z (Z = -y).
   ===================================================================================== */
import {RING,CORNER,ROADS} from '../world/clmap.js';

/* how far apart the cars are put along each loop (m); 0 is none */
export const TRAFFIC_LEVELS=[['off','Off',0],['light','Light',400],['medium','Medium',200],['heavy','Heavy',100]];
export const TRAFFIC_PAINTS=['#e9e9e6','#1c1d20','#a2a6aa','#5d6268','#1f3658','#7b1c21','#b42020','#cbb68c','#2e4a3a','#d8d4c6','#3c6fa9','#c46a1c','#f2f2ef','#2b2d31','#8a8f94','#16213a'];
const MAX=160,A=1.4,B=2.2,S0=5,TG=1.5,LAT=3,STEP=2;

/* a closed lane: points every STEP metres, the heading at each, and the most a car should be doing there */
class Loop{
  constructor(pts,limit){
    /* resample evenly round the loop */
    const n0=pts.length,cum=[0];for(let i=1;i<=n0;i++){const a=pts[i-1],b=pts[i%n0];cum.push(cum[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1]));}
    const L=cum[n0],N=Math.max(8,Math.round(L/STEP));this.N=N;this.L=L;this.ds=L/N;this.limit=limit;
    this.x=new Float32Array(N);this.z=new Float32Array(N);this.fx=new Float32Array(N);this.fz=new Float32Array(N);this.vmax=new Float32Array(N);
    let k=0;for(let i=0;i<N;i++){const s=i*this.ds;while(k<n0-1&&cum[k+1]<s)k++;const a=pts[k],b=pts[(k+1)%n0],t=(s-cum[k])/Math.max(1e-6,cum[k+1]-cum[k]);this.x[i]=a[0]+(b[0]-a[0])*t;this.z[i]=a[1]+(b[1]-a[1])*t;}
    for(let i=0;i<N;i++){const p=(i+N-1)%N,q=(i+1)%N,dx=this.x[q]-this.x[p],dz=this.z[q]-this.z[p],l=Math.hypot(dx,dz)||1;this.fx[i]=dx/l;this.fz[i]=dz/l;}
    /* what a bend allows, then braking back from each bend at what a driver is happy to brake at */
    for(let i=0;i<N;i++){const p=(i+N-2)%N,q=(i+2)%N,cr=this.fx[p]*this.fz[q]-this.fz[p]*this.fx[q],kap=Math.abs(Math.asin(Math.max(-1,Math.min(1,cr))))/(4*this.ds);
      this.vmax[i]=Math.min(limit,kap>1e-4?Math.sqrt(LAT/kap):limit);}
    for(let pass=0;pass<2;pass++)for(let i=N-1;i>=0;i--){const q=(i+1)%N;this.vmax[i]=Math.min(this.vmax[i],Math.sqrt(this.vmax[q]*this.vmax[q]+2*B*.8*this.ds));}
  }
  /* the place and heading s metres round the loop, into o ({x, z, fx, fz, vmax}) */
  at(s,o){const N=this.N,u=((s%this.L)+this.L)%this.L/this.ds,i=Math.floor(u)%N,j=(i+1)%N,t=u-Math.floor(u);
    o.x=this.x[i]+(this.x[j]-this.x[i])*t;o.z=this.z[i]+(this.z[j]-this.z[i])*t;
    const fx=this.fx[i]+(this.fx[j]-this.fx[i])*t,fz=this.fz[i]+(this.fz[j]-this.fz[i])*t,l=Math.hypot(fx,fz)||1;o.fx=fx/l;o.fz=fz/l;o.vmax=this.vmax[i];return o;}
  /* where a point is along the loop if it is in the lane (within lat of its middle); else -1 */
  where(x,z,lat){let best=1e18,bi=-1;const N=this.N;for(let i=0;i<N;i+=4){const dx=x-this.x[i],dz=z-this.z[i],d=dx*dx+dz*dz;if(d<best){best=d;bi=i;}}
    if(best>(lat+STEP*4)*(lat+STEP*4))return -1;
    for(let k=-4;k<=4;k++){const i=(bi+k+N)%N,dx=x-this.x[i],dz=z-this.z[i],d=dx*dx+dz*dz;if(d<best){best=d;bi=i;}}
    const dx=x-this.x[bi],dz=z-this.z[bi],side=dx*this.fz[bi]-dz*this.fx[bi];if(Math.abs(side)>lat)return -1;
    return bi*this.ds+dx*this.fx[bi]+dz*this.fz[bi];}
}
/* a square with rounded corners, half-size h, corner radius r, as points round it (anticlockwise seen from above
   with north up when ccw); in the world's X, Z */
function ringPts(h,r,ccw){const out=[],c=h-r;
  /* in map coordinates, anticlockwise from the middle of the east side; then turned to X, Z */
  const leg=(x0,y0,x1,y1)=>{const L=Math.hypot(x1-x0,y1-y0),n=Math.max(1,Math.round(L/STEP));for(let k=0;k<n;k++)out.push([x0+(x1-x0)*k/n,y0+(y1-y0)*k/n]);};
  const arc=(cx,cy,a0)=>{const n=Math.max(4,Math.round(r*Math.PI/2/STEP));for(let k=0;k<n;k++){const a=a0+Math.PI/2*k/n;out.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r]);}};
  leg(h,0,h,c);arc(c,c,0);leg(c,h,-c,h);arc(-c,c,Math.PI/2);leg(-h,c,-h,-c);arc(-c,-c,Math.PI);leg(-c,-h,c,-h);arc(c,-c,Math.PI*1.5);leg(h,-c,h,0);
  if(!ccw)out.reverse();return out.map(p=>[p[0],-p[1]]);}
/* a road (points x, y in map coordinates) as one loop: out along the lane d to the right of its middle, round at the
   far end, back along the other side, round at the start */
function outAndBack(rx,ry,i0,i1,d){const out=[],P=i=>[rx[i],-ry[i]];
  const T=i=>{const a=P(Math.max(i0,i-1)),b=P(Math.min(i1,i+1)),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [(b[0]-a[0])/l,(b[1]-a[1])/l];};
  /* in X, Z (Z = -north) the right of a heading (fx, fz) is (-fz, fx) */
  const Rt=t=>[-t[1],t[0]];
  for(let i=i0;i<=i1;i++){const p=P(i),r=Rt(T(i));out.push([p[0]+r[0]*d,p[1]+r[1]*d]);}
  {const p=P(i1),t=T(i1),r=Rt(t);for(let k=1;k<8;k++){const a=Math.PI*k/8;out.push([p[0]+(r[0]*Math.cos(a)+t[0]*Math.sin(a))*d,p[1]+(r[1]*Math.cos(a)+t[1]*Math.sin(a))*d]);}}
  for(let i=i1;i>=i0;i--){const p=P(i),r=Rt(T(i));out.push([p[0]-r[0]*d,p[1]-r[1]*d]);}
  {const p=P(i0),t=T(i0),r=Rt(t);for(let k=1;k<8;k++){const a=Math.PI*k/8;out.push([p[0]-(r[0]*Math.cos(a)+t[0]*Math.sin(a))*d,p[1]-(r[1]*Math.cos(a)+t[1]*Math.sin(a))*d]);}}
  return out;}

export class RoadTraffic{
  /* W: the world (its roads, its ground). len, hw: the traffic car's length and half its width over the mirrors */
  constructor(W,{len=4.6,hw=1.05}={}){
    this.W=W;this.len=len;this.hw=hw;this.loops=[];
    const ring=ROADS.ring,d=ring.med/2+ring.lw*1.5;
    /* (anticlockwise with north up, the right of the way you're going is the outside of the ring) */
    this.loops.push(new Loop(ringPts(RING+d,CORNER+d,true),17),new Loop(ringPts(RING-d,CORNER-d,false),17));
    /* (the Salt Road as far as it is paved: its last stretch runs out onto the salt) */
    const g=this._g={y:0,n:[0,1,0],surf:''};
    for(const id of ['saltE','saltW']){const r=W.D.roads.find(q=>q.id===id);if(!r)continue;
      let i1=r.N-1;while(i1>40&&W.groundAt(r.x[i1],-r.y[i1],g).surf!=='asphalt')i1--;
      this.loops.push(new Loop(outAndBack(r.x,r.y,12,i1-12,3),26.8));}
    this.n=0;this.loop=new Uint8Array(MAX);this.s=new Float64Array(MAX);this.v=new Float32Array(MAX);this.k=new Float32Array(MAX);this.hit=new Float32Array(MAX);this.paint=new Uint8Array(MAX);
    this.x=new Float32Array(MAX);this.z=new Float32Array(MAX);this.fx=new Float32Array(MAX);this.fz=new Float32Array(MAX);
    this._p={x:0,z:0,fx:1,fz:0,vmax:0};this._ord=[];this._ps=new Float64Array(this.loops.length);
    this.spacing=0;this.away=false;
    this.BOX=[];for(let i=0;i<24;i++)this.BOX.push({x0:0,x1:0,z0:0,z1:0,top:1.3,i:-1});this.nBox=0;this._near=[];
  }
  /* cars put every spacing metres round each loop, none within 70 m of (px, pz) */
  fill(spacing,px=1e9,pz=1e9){
    this.spacing=spacing;let seed=1906,n=0;const rnd=()=>(seed^=seed<<13,seed^=seed>>>17,seed^=seed<<5,(seed>>>0)/4294967296),P=this._p;
    if(spacing>0)this.loops.forEach((L,li)=>{const m=Math.floor(L.L/spacing);
      for(let i=0;i<m&&n<MAX;i++){let s=(i+.6*rnd())*L.L/m;L.at(s,P);if(Math.hypot(P.x-px,P.z-pz)<70){s+=140;L.at(s,P);}
        this.loop[n]=li;this.s[n]=s;this.k[n]=.88+.2*rnd();this.v[n]=Math.min(P.vmax,L.limit*this.k[n])*.9;this.hit[n]=0;this.paint[n]=(rnd()*TRAFFIC_PAINTS.length)|0;
        this.x[n]=P.x;this.z[n]=P.z;this.fx[n]=P.fx;this.fz[n]=P.fz;n++;}});
    this.n=n;this.nBox=0;
  }
  /* off the road (a challenge is being run) and back on it */
  setAway(away,px,pz){if(away===this.away)return;this.away=away;if(away){this._keep=this.spacing;this.n=0;this.nBox=0;}else this.fill(this._keep||0,px,pz);}
  /* a step: each car's speed from the one ahead (and you: pl = {x, z, vx, vz}), then along its loop */
  step(dt,pl){
    const n=this.n;if(!n){this.nBox=0;return;}
    const P=this._p,LEN=this.len,ord=this._ord;
    /* where you are along each loop, if you're in its lane */
    if(pl)for(let li=0;li<this.loops.length;li++)this._ps[li]=this.loops[li].where(pl.x,pl.z,2.3);
    for(let li=0;li<this.loops.length;li++){const L=this.loops[li];ord.length=0;for(let i=0;i<n;i++)if(this.loop[i]===li)ord.push(i);
      const m=ord.length;if(!m)continue;ord.sort((p,q)=>this.s[p]-this.s[q]);
      for(let q=0;q<m;q++){const i=ord[q],j=ord[(q+1)%m];let gap=m>1?(this.s[j]-this.s[i]+L.L)%L.L-LEN:1e9,vl=m>1?this.v[j]:0;
        if(pl&&this._ps[li]>=0){const g=(this._ps[li]-this.s[i]+L.L)%L.L-LEN;if(g<gap&&g<300){gap=g;vl=Math.max(0,pl.vx*this.fx[i]+pl.vz*this.fz[i]);}}
        L.at(this.s[i],P);const v0=Math.min(L.limit*this.k[i],P.vmax),v=this.v[i];let acc;
        if(this.hit[i]>0){this.hit[i]-=dt;acc=-9;if(this.hit[i]<=0&&pl&&Math.hypot(pl.x-this.x[i],pl.z-this.z[i])<7)this.hit[i]=.5;}
        else{const ss=S0+Math.max(0,v*TG+v*(v-vl)/(2*Math.sqrt(A*B)));acc=A*(1-Math.pow(v/Math.max(v0,.1),4)-Math.pow(ss/Math.max(gap,.5),2));if(acc<-9)acc=-9;}
        this.v[i]=Math.max(0,v+acc*dt);}}
    for(let i=0;i<n;i++){const L=this.loops[this.loop[i]];this.s[i]=(this.s[i]+this.v[i]*dt)%L.L;L.at(this.s[i],P);this.x[i]=P.x;this.z[i]=P.z;this.fx[i]=P.fx;this.fz[i]=P.fz;}
    if(pl){this._boxes(pl.x,pl.z);
      /* touching you: it stops (and stays stopped until you're clear of it) */
      /* (touching: your middle no further along the car than two cars nose to tail, no further to its side than two
         side by side) */
      for(let q=0;q<this.nBox;q++){const i=this.BOX[q].i,dx=pl.x-this.x[i],dz=pl.z-this.z[i],al=Math.abs(dx*this.fx[i]+dz*this.fz[i]),sd=Math.abs(dx*this.fz[i]-dz*this.fx[i]);
        if(al<LEN+.7&&sd<this.hw+1.35)this.hit[i]=Math.max(this.hit[i],4);}}
  }
  /* the boxes the physics can't drive through: the cars within 40 m of you */
  _boxes(px,pz){let nb=0;const HL=this.len/2+.05,HW=this.hw;
    for(let i=0;i<this.n&&nb<this.BOX.length;i++){const dx=this.x[i]-px,dz=this.z[i]-pz;if(dx*dx+dz*dz>1600)continue;
      const c=Math.abs(this.fx[i]),s=Math.abs(this.fz[i]),ex=HL*c+HW*s,ez=HL*s+HW*c,b=this.BOX[nb++];b.x0=this.x[i]-ex;b.x1=this.x[i]+ex;b.z0=this.z[i]-ez;b.z1=this.z[i]+ez;b.i=i;
      /* (as high as the car's roof, over the road it stands on) */
      b.top=this.W.groundAt(this.x[i],this.z[i],this._g).y+1.3;}
    this.nBox=nb;}
  /* the cars' boxes near a point, for the ground world (a list that is only good until the next call) */
  near(x,z){const out=this._near;out.length=0;for(let q=0;q<this.nBox;q++){const b=this.BOX[q];if(x>b.x0-6&&x<b.x1+6&&z>b.z0-6&&z<b.z1+6)out.push(b);}return out;}
  /* the world's own colliders with the traffic's boxes added where there are any (what the ground world is given) */
  colliders(stat){const T=this,both=[];return {near(x,z){const a=stat.near(x,z);if(!T.nBox)return a;const b=T.near(x,z);if(!b.length)return a;
    both.length=0;for(let i=0;i<a.length;i++)both.push(a[i]);for(let i=0;i<b.length;i++)both.push(b[i]);return both;}};}
}
