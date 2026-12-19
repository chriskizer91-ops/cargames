/* =====================================================================================
   LOOK PASS 1: WHAT GROWS ON THE SAND (Dec 19, 2026).
   Until now only the high country's soil square had anything standing on it (the living verges, above). The white
   sands were bare ground. This is the same idea carried outward, the way Thariea's mountain does it: every square of
   land is asked what belongs on it, and the answer is grown there, the same every time you come back.
   - The land is cut into plots 16 m square. A plot is worked out once, when its ground has arrived, from its own
     seed: 49 spots, each asked what the ground is (sand only: never the road, its shoulders or the salt), how steep
     (nothing on a slip face), whether it lies in a hollow between dunes (the ground 30 m west and east is higher:
     that is where the water is nearest, so most things grow there), and whether it falls in a patch (plants come in
     drifts, with bare sand between).
     Up the Great Dune they thin out from 40 m above the flats and are gone by 200: nothing roots in sand that moves
     that much, or in the snow.
   - Six things, each one mesh drawn many times: bunch grass, a grey-green shrub, soaptree yucca with and without
     its flower stalk, bleached dead wood, a low mat with purple flowers, and a scatter of pebbles.
   - Everything fades in by growing from nothing as it comes into reach, by kind (grass from 85 m, a yucca from as
     far as the tier lets). Nothing here is solid: the truck drives through it.
   - The sun's first two shadow maps draw them (the first only on Low, none on Mobile).
   - Leaves and blades are material 39.25: shaded as the verges' plants are (39), swaying in the same wind, but left
     out of the soil's ruts and heights (13_lit's vertex shader), which belong to the soil square alone.
   LOOK PASS 2, THE SALT'S EDGE. Nothing grows on open salt. Where the salt meets other ground (the high country's
   edge, the sand across the highway) there is a band of the few things that stand salt: low red-green mounds of
   pickleweed (the shrub, small and dark), tufts of salt grass (the grass, short and pale), a pebble scatter. A plot
   on the salt asks how near that other ground is (eight looks, 25 and 60 m out north, south, east and west) and
   grows more the nearer it is; a plot with salt all round it grows nothing.
   The ring of bare dirt round the high country's square, between it and the salt or the sand, grows as open sand
   does.
   LOOK PASS 3, ROCK THROUGH THE GREAT DUNE. The Dune is sand all the way up, and stays so. Here and there the rock
   it buried shows: low ledges of tilted, bedded stone no taller than a wheel's hub on level ground (a little more on
   the downhill side of a slope), and spreads of broken stone
   round them. They come in fields a few hundred metres apart with clean sand between, on any slope short of a slip
   face, never within 16 m of the Pass or the Leap. Above the snow line they wear snow on top. Low on purpose:
   nothing here is solid, and a boulder the truck drove through would look wrong.
   Switched off with the trees (Dev: off.trees). window.__rcLife has the counts.
   ===================================================================================== */
const RCLIFE={plots:new Map(),hol:new Map(),mar:new Map(),forms:null,tris:0,n:0,ms:0,made:0,g:{y:0,n:[0,1,0],surf:''},active:false};
function rcLifeForms(){
  const rng=mulberry(0x51a7e3),r=(a,b)=>a+(b-a)*rng(),co=Math.cos,si=Math.sin,forms=[];
  function form(name,limit,reach,build){
    const p=[],n=[],c=[],uv=[],m=[],idx=[];
    const B={
      v(x,y,z,nx,ny,nz,col,k,mat){const i=p.length/3,l=Math.hypot(nx,ny,nz)||1;p.push(x,y,z);n.push(nx/l,ny/l,nz/l);c.push(col[0]*k,col[1]*k,col[2]*k,col[3]||0);uv.push(0,0);m.push(mat);return i;},
      tri(a,b,d){idx.push(a,b,d);},quad(a,b,d,e){idx.push(a,b,d,a,d,e);}};
    build(B);
    const mesh=makeMesh({pos:new Float32Array(p),nrm:new Float32Array(n),col:new Float32Array(c),mat:new Float32Array(m),uv:new Float32Array(uv),idx:new Uint16Array(idx)});
    forms.push({name,mesh,n:0,tris:idx.length/3,limit,reach,data:new Float32Array(12*limit)});}
  /* a leaf or a blade: from P along D for L metres, sagging, widest at the foot, to a point. Its shading normal leans
     toward O (outward from the plant), so a clump shades as one rounded thing and not as a pile of flat cards */
  function blade(B,P,D,L,w,sag,col,k0,k1,steps,mat,O){
    let sx=-D[2],sz=D[0];const sl=Math.hypot(sx,sz);if(sl<.05){const a=r(0,TAU);sx=co(a);sz=si(a);}else{sx/=sl;sz/=sl;}
    let pa=-1,pb=-1;
    for(let j=0;j<=steps;j++){
      const t=j/steps,W=w*.5*(1-.93*t*t),x=P[0]+D[0]*L*t,y=P[1]+D[1]*L*t-sag*L*t*t,z=P[2]+D[2]*L*t;
      const ty=D[1]-2*sag*t;let nx=-sz*ty,ny=sz*D[0]-sx*D[2],nz=sx*ty;if(ny<0){nx=-nx;ny=-ny;nz=-nz;}
      nx+=O[0]*.8;ny+=O[1]*.8+.15;nz+=O[2]*.8;const k=k0+(k1-k0)*t;
      if(j<steps){const a=B.v(x-sx*W,y,z-sz*W,nx-sx*.3,ny,nz-sz*.3,col,k,mat),b=B.v(x+sx*W,y,z+sz*W,nx+sx*.3,ny,nz+sz*.3,col,k*1.08,mat);
        if(j)B.quad(pa,pb,b,a);pa=a;pb=b;}
      else{const a=B.v(x,y,z,nx,ny,nz,col,k,mat);B.tri(pa,pb,a);}}}
  /* a round stick through a row of points, thinning: its own colour, lighter along its top */
  function stick(B,pts,r0,r1,sides,col,mat){
    let prev=null;
    for(let i=0;i<pts.length;i++){
      const t=i/(pts.length-1),a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];
      let dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];const dl=Math.hypot(dx,dy,dz)||1;dx/=dl;dy/=dl;dz/=dl;
      let ux=-dz,uy=0,uz=dx;const ul=Math.hypot(ux,uz);if(ul<.05){ux=1;uz=0;}else{ux/=ul;uz/=ul;}
      const vx=dy*uz-dz*uy,vy=dz*ux-dx*uz,vz=dx*uy-dy*ux,rad=r0+(r1-r0)*t,row=[];
      for(let s=0;s<sides;s++){const an=s/sides*TAU,cx=co(an)*ux+si(an)*vx,cy=co(an)*uy+si(an)*vy,cz=co(an)*uz+si(an)*vz;
        row.push(B.v(pts[i][0]+cx*rad,pts[i][1]+cy*rad,pts[i][2]+cz*rad,cx,cy,cz,col,(.72+.3*Math.max(0,cy))*(.9+.2*rng()),mat));}
      if(prev)for(let s=0;s<sides;s++){const s1=(s+1)%sides;B.quad(prev[s],prev[s1],row[s1],row[s]);}
      prev=row;}}
  const UP=[0,1,0];
  /* BUNCH GRASS: a tussock of dry blades arching out, and a few seed stalks standing over it */
  form('grass',2600,85,B=>{
    for(let j=0;j<60;j++){
      const a=j*2.39996+r(-.4,.4),rad=r(0,.15),tilt=j<16?r(.03,.3):r(.2,.85),D=[co(a)*si(tilt),co(tilt),si(a)*si(tilt)];
      blade(B,[co(a)*rad,-.04,si(a)*rad],D,r(.34,.78),r(.05,.085),r(.15,.6),j%4===1?[1.12,1.,.8]:j%4===3?[.82,.98,.95]:[1,1,1],.36,1.15,3,39.25,[co(a)*.55,.6,si(a)*.55]);}
    for(let j=0;j<5;j++){
      const a=j*1.3+r(-.3,.3),t=r(.05,.3),D=[co(a)*si(t),co(t),si(a)*si(t)],L=r(.6,.86),P=[co(a)*.04,-.03,si(a)*.04];
      blade(B,P,D,L,.011,.1,[.5,.4,.2,2],.6,1.,2,39.25,UP);
      const T=[P[0]+D[0]*L,P[1]+D[1]*L-.1*L,P[2]+D[2]*L];
      blade(B,T,[D[0]+.25*co(a),D[1]*.7,D[2]+.25*si(a)],r(.09,.15),.024,.5,[.62,.5,.27,2],.85,1.15,2,39.25,UP);}});
  /* A SHRUB: a low grey-green dome of small leaves on a few woody stems (saltbush, rosemary mint, sumac at a distance) */
  form('shrub',900,1e9,B=>{
    for(let j=0;j<8;j++){
      const a=j*.785+r(-.3,.3),t=r(.25,1.),e=[co(a)*si(t)*.52,co(t)*.56+.04,si(a)*si(t)*.52];
      stick(B,[[co(a)*.03,-.06,si(a)*.03],[e[0]*.45+r(-.03,.03),e[1]*.5,e[2]*.45+r(-.03,.03)],e],.016,.005,3,[.2,.165,.125,2],0);}
    for(let j=0;j<230;j++){
      const a=r(0,TAU),uy=r(-.12,1.),h=Math.sqrt(Math.max(0,1-uy*uy)),u=[co(a)*h,uy,si(a)*h],f=r(.62,1.);
      const Q=[u[0]*.62*f,.07+Math.max(0,u[1])*.66*f,u[2]*.62*f],D=[u[0]+r(-.6,.6),u[1]+.45+r(-.4,.4),u[2]+r(-.6,.6)],dl=Math.hypot(...D);
      blade(B,Q,[D[0]/dl,D[1]/dl,D[2]/dl],r(.15,.26),r(.09,.14),.15,j%5===0?[1.3,1.25,1.05]:[1,1,1],.34+.3*f,.8+.5*f,2,39.25,u);}});
  /* SOAPTREE YUCCA: a short shaggy trunk, a skirt of dead leaves hanging from it, a ball of stiff blue-green swords.
     The second one carries its flower stalk, a tall stem of cream bells. Rigid: these do not sway */
  const yucca=stalk=>B=>{
    const th=stalk?.8:.42;
    stick(B,[[0,-.06,0],[.015,th*.5,.01],[0,th,0]],.115,.095,6,[.21,.17,.12,2],0);
    for(let j=0;j<22;j++){const a=j*2.4+r(-.3,.3),t=r(1.9,2.75),h=r(.08,th);
      blade(B,[co(a)*.09,h,si(a)*.09],[co(a)*si(t),co(t),si(a)*si(t)],r(.3,.48),.055,-.12,[.44,.37,.24,2],.55,1.05,2,0,[co(a),.2,si(a)]);}
    for(let j=0;j<68;j++){const a=j*2.39996+r(-.2,.2),uy=1-1.22*(j+.5)/68,h=Math.sqrt(Math.max(0,1-uy*uy)),u=[co(a)*h,uy,si(a)*h];
      blade(B,[u[0]*.05,th+.02+u[1]*.04,u[2]*.05],u,r(.5,.82),r(.05,.07),.06,j%7===0?[.5,.52,.36]:[.27,.36,.27],.5,1.22,2,0,u);}
    if(stalk){
      stick(B,[[0,th,0],[.02,th+.9,.015],[.01,th+1.95,-.01]],.026,.011,4,[.42,.38,.25,2],0);
      for(let j=0;j<34;j++){const a=j*2.4,h=th+1.02+.94*j/34+r(-.02,.02),rad=r(.04,.17)*(1.15-.6*j/34),x=co(a)*rad,z=si(a)*rad,s=r(.036,.054);
        const t=B.v(x,h+s*1.3,z,co(a),.8,si(a),[.9,.87,.74,2],1.,0);let p0=-1,pp=-1;
        for(let q=0;q<4;q++){const b=a+q*1.5708,i=B.v(x+co(b)*s,h-s*1.1,z+si(b)*s,co(b),-.2,si(b),[.93,.9,.78,2],r(.8,1.05),0);
          if(q)B.tri(t,pp,i);else p0=i;pp=i;}
        B.tri(t,pp,p0);}}};
  form('yucca',260,1e9,yucca(false));
  form('yuccaStalk',200,1e9,yucca(true));
  /* DEAD WOOD: one bleached limb lying half in the sand, forked twice */
  form('wood',260,110,B=>{
    const L=1.9,pts=[];for(let i=0;i<=6;i++){const t=i/6;pts.push([(t-.5)*L,-.05+.2*Math.sin(t*2.6)+.05*t,.16*Math.sin(t*4.1)*t]);}
    const col=[.5,.47,.42,2];stick(B,pts,.062,.02,5,col,0);
    for(const [i,a,e,len] of [[3,1.1,.75,.62],[4,-1.25,.5,.5],[2,-.6,1.05,.36]]){const P=pts[i],D=[co(a)*co(e),si(e),si(a)*co(e)];
      stick(B,[P,[P[0]+D[0]*len*.5,P[1]+D[1]*len*.5+.03,P[2]+D[2]*len*.5],[P[0]+D[0]*len,P[1]+D[1]*len,P[2]+D[2]*len+.04]],.03,.007,4,col,0);}});
  /* A LOW MAT IN FLOWER (sand verbena): leaves flat on the sand, heads of purple or white on short stems */
  form('mat',500,55,B=>{
    for(let j=0;j<26;j++){const a=j*2.4+r(-.3,.3),rad=r(.03,.34),e=r(.05,.4);
      blade(B,[co(a)*rad,.005,si(a)*rad],[co(a)*co(e),si(e),si(a)*co(e)],r(.09,.15),r(.045,.07),.5,[.17,.25,.11,2],.6,1.15,2,39.25,UP);}
    for(let j=0;j<7;j++){const a=j*.9+r(-.2,.2),rad=r(.05,.3),x=co(a)*rad,z=si(a)*rad,h=r(.07,.13),s=r(.028,.04),col=j%3===2?[.9,.86,.8,2]:[.55,.27,.66,2];
      const c0=B.v(x,h+s*.5,z,0,1,0,col,1.25,39.25);let p0=-1,pp=-1;
      for(let q=0;q<6;q++){const b=q*1.0472,i=B.v(x+co(b)*s,h,z+si(b)*s,co(b)*.7,.7,si(b)*.7,col,r(.75,1.),39.25);if(q)B.tri(c0,pp,i);else p0=i;pp=i;}
      B.tri(c0,pp,p0);}});
  /* PEBBLES: a handful of flat stones, pale gypsum crust and a few dark ones, where the wind has cleared the sand off them */
  form('pebbles',500,45,B=>{
    for(let j=0;j<11;j++){const a=r(0,TAU),rad=r(.05,.55),x=co(a)*rad,z=si(a)*rad,rx=r(.03,.085),ry=rx*r(.3,.55),rz=rx*r(.6,1.),col=j%4===0?[.3,.27,.25,2]:[.62,.59,.53,2],k=r(.8,1.1);
      const V=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].map(q=>B.v(x+q[0]*rx,ry*.35+q[1]*ry,z+q[2]*rz,q[0],q[1]+.25,q[2],col,k*(.8+.25*q[1]),0));
      for(const [i,jj,kk] of [[0,2,4],[4,2,1],[1,2,5],[5,2,0],[0,4,3],[4,1,3],[1,5,3],[5,0,3]])B.tri(V[i],V[jj],V[kk]);}});
  /* A LEDGE OF BEDDED ROCK: four slabs, each a rough many-sided plate, stacked and stepping back, all dipping the same
     way: strata the sand has left showing. With snow, each slab's top is white */
  const ledge=snowy=>B=>{
    let y=-.2;
    for(let s=0;s<3;s++){
      const R0=.9-.2*s,cx=.13*s+r(-.06,.06),cz=r(-.14,.14)*s,th=r(.08,.14),n=8,bot=[],top=[],k=.78+.3*rng(),dip=.11;
      for(let i=0;i<n;i++){const a=i/n*TAU+r(-.2,.2),rad=R0*r(.72,1.08),x=cx+co(a)*rad,z=cz+si(a)*rad*.8,nx=co(a),nz=si(a);
        bot.push(B.v(x*1.03,y-.05+dip*x,z*1.03,nx,-.1,nz,[.24,.195,.16],k*.62,0));
        top.push(B.v(x,y+th+dip*x,z,nx,.55,nz,[.28,.23,.185],k*(.85+.25*rng()),0));}
      for(let i=0;i<n;i++){const j=(i+1)%n;B.quad(bot[i],bot[j],top[j],top[i]);}
      const tc=snowy?[.82,.85,.9,2]:[.32,.265,.215],cap=[],c0=B.v(cx,y+th+dip*cx+.012,cz,-dip,1,0,tc,snowy?1:k*1.08,0);
      for(let i=0;i<n;i++){const a=i/n*TAU,nx=co(a)*.25-dip,nz=si(a)*.25;
        /* (the cap's own ring, so the top is lit as a top and the sides as sides) */
        const P=[cx+(co(a)*R0*.9),0,cz+si(a)*R0*.72];cap.push(B.v(P[0],y+th+dip*P[0]+.004,P[2],nx,1,nz,tc,snowy?r(.93,1.02):k*r(.92,1.12),0));}
      for(let i=0;i<n;i++)B.tri(c0,cap[i],cap[(i+1)%n]);
      y+=th*r(.75,.95);}};
  form('ledge',300,1e9,ledge(false));
  /* BROKEN STONE: a spread of angular pieces, each face flat and lit on its own */
  const scree=snowy=>B=>{
    for(let j=0;j<15;j++){
      const a=r(0,TAU),rad=r(.1,1.35),x=co(a)*rad,z=si(a)*rad,sx=r(.06,.19),sy=sx*r(.4,.75),sz=sx*r(.6,1.1),yaw=r(0,TAU),k=r(.75,1.15);
      const Q=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].map(q=>{const jx=q[0]*sx*r(.75,1.2),jy=q[1]*sy*r(.75,1.2),jz=q[2]*sz*r(.75,1.2);
        return [x+co(yaw)*jx+si(yaw)*jz,sy*.3+jy,z-si(yaw)*jx+co(yaw)*jz];});
      for(const [i0,i1,i2] of [[0,2,4],[4,2,1],[1,2,5],[5,2,0],[0,4,3],[4,1,3],[1,5,3],[5,0,3]]){
        const P0=Q[i0],P1=Q[i1],P2=Q[i2],ux=P1[0]-P0[0],uy=P1[1]-P0[1],uz=P1[2]-P0[2],vx=P2[0]-P0[0],vy=P2[1]-P0[1],vz=P2[2]-P0[2];
        let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const cxm=(P0[0]+P1[0]+P2[0])/3-x,czm=(P0[2]+P1[2]+P2[2])/3-z,cym=(P0[1]+P1[1]+P2[1])/3-sy*.3;
        if(nx*cxm+ny*cym+nz*czm<0){nx=-nx;ny=-ny;nz=-nz;}
        const nl=Math.hypot(nx,ny,nz)||1,up=ny/nl,col=snowy&&up>.45?[.82,.85,.9,2]:[.28,.23,.19],kk=snowy&&up>.45?1:k*(.7+.4*Math.max(0,up));
        B.tri(B.v(P0[0],P0[1],P0[2],nx,ny,nz,col,kk,0),B.v(P1[0],P1[1],P1[2],nx,ny,nz,col,kk,0),B.v(P2[0],P2[1],P2[2],nx,ny,nz,col,kk,0));}}};
  form('scree',520,75,scree(false));
  form('ledgeSnow',300,1e9,ledge(true));
  form('screeSnow',520,75,scree(true));
  return forms;}
/* (small, even noise for the drifts: 0 to 1, the same for the same place) */
const rcLh=(i,j)=>{let n=Math.imul(i,374761393)^Math.imul(j,668265263);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296;};
function rcLn(x,z){const i=Math.floor(x),j=Math.floor(z),fx=x-i,fz=z-j,u=fx*fx*(3-2*fx),w=fz*fz*(3-2*fz);
  return lerp(lerp(rcLh(i,j),rcLh(i+1,j),u),lerp(rcLh(i,j+1),rcLh(i+1,j+1),u),w);}
/* how much of a hollow this corner of a plot lies in (0 a crest or an open slope, 1 the flat between two dunes) */
function rcLifeHollow(i,j){const k=(i+20000)*40000+(j+20000),H=RCLIFE.hol;let h=H.get(k);
  if(h===undefined){const x=i*16,z=j*16,G=RCLIFE.g;groundInto(x,z,G);const y=G.y;groundInto(x-30,z,G);const a=G.y;groundInto(x+30,z,G);
    h=sst(.25,2.8,(a+G.y)*.5-y);if(H.size>6000)H.clear();H.set(k,h);}
  return h;}
/* how near this corner of a plot is to ground that is not salt (0 salt all round, 1 at the salt's very edge): of eight
   looks, 25 and 60 m out each way, how many fall on sand, dirt or grass (a road is not an edge) */
function rcLifeMargin(i,j){const k=(i+20000)*40000+(j+20000),M=RCLIFE.mar;let m=M.get(k);
  if(m===undefined){const x=i*16,z=j*16,G=RCLIFE.g;let n=0;
    for(const d of [25,60])for(const [ux,uz] of [[1,0],[-1,0],[0,1],[0,-1]]){groundInto(x+ux*d,z+uz*d,G);const s=G.surf;
      if(s==='sand'||s==='dirt'||s==='grass'||s==='trail'||s==='mud')n+=d<40?1.5:1;}
    m=Math.min(1,n/3);if(M.size>6000)M.clear();M.set(k,m);}
  return m;}
/* kinds: 0 grass, 1 shrub, 2 yucca, 3 yucca in flower, 4 dead wood, 5 the flowering mat, 6 pebbles,
   7 a rock ledge, 8 broken stone, 9 and 10 the same two under snow */
function rcLifePlot(pi,pj){
  const rand=mulberry(Math.imul(pi*73856093^pj*19349663,0x9e3779b1)+977),arr=[],G=RCLIFE.g,x0=pi*16,z0=pj*16;
  /* (the hollows at the plot's four corners are only worked out once a spot on it turns out to be sand: most plots of
     the county have none, and cost next to nothing) */
  let h00=-1,h10=0,h01=0,h11=0,m00=-1,m10=0,m01=0,m11=0,road=-1,lo=1e9,hi=-1e9;const A=WG.mlA||{};
  for(let k=0;k<49;k++){
    const fx=((k%7)+.08+.84*rand())/7,fz=(((k/7)|0)+.08+.84*rand())/7,x=x0+fx*16,z=z0+fz*16;
    const pick=rand(),kr=rand(),yaw=rand()*TAU,size=rand(),tint=rand(),keep=rand();
    if(MLS.ready&&x>MLS.x0-8&&z>MLS.z0-8&&x<MLS.x0+MLS.NT*5.12+8&&z<MLS.z0+MLS.NT*5.12+8)continue;
    groundInto(x,z,G);const salt=G.surf==='strip',sq=Math.max(Math.abs(x-A.x-A.cu),Math.abs(z-A.z-A.cv));
    /* (the high country's rim: the ring of bare dirt where its square meets the salt and the sand grows as open sand does) */
    const rim=G.surf==='dirt'&&sq>A.h&&sq<A.h+A.m+24;
    /* (the Great Dune itself, the only dirt outside the high country: rock shows through it in fields) */
    const dune=G.surf==='dirt'&&sq>=A.h+A.m+24;
    if(dune){
      if(G.n[1]<.8)continue;const y0=G.y,field=.6*rcLn(x/143+9.1,z/143-4.2)+.4*rcLn(x/37-1.7,z/37+6.6);
      if(pick>.003+.3*sst(.63,.8,field))continue;
      /* (not beside the Pass or the Leap) */
      if(road<0){road=0;for(const [ux,uz] of [[16,0],[-16,0],[0,16],[0,-16],[0,0]]){groundInto(x0+8+ux,z0+8+uz,G);if(G.surf==='asphalt'||G.surf==='gravel'||G.surf==='concrete')road=1;}}
      if(road)continue;
      const snowy=y0>2300+70*(rcLn(x/31+2.2,z/31+8.8)-.5)?2:0,kind=(kr<.4?7:8)+snowy,sc=kind===7||kind===9?.6+.55*size:.7+.6*size,tn=.85+.32*tint;
      lo=Math.min(lo,y0);hi=Math.max(hi,y0);arr.push(x,y0,z,yaw,sc,kind,keep,tn,tn*(.96+.06*kr),tn*(.92+.1*size));continue;}
    if(!salt&&!rim&&G.surf!=='sand'||G.n[1]<.9||G.y>200)continue;
    const gy=G.y,gn=G.n[1];
    if(salt){
      /* (the salt's edge: never inside the high country's own square, whose strips are its own) */
      if(sq<A.h+2)continue;
      if(m00<0){m00=rcLifeMargin(pi,pj);m10=rcLifeMargin(pi+1,pj);m01=rcLifeMargin(pi,pj+1);m11=rcLifeMargin(pi+1,pj+1);}
      const mg=lerp(lerp(m00,m10,fx),lerp(m01,m11,fx),fz);if(mg<=0)continue;
      const clump=.55*rcLn(x/23+1.3,z/23+6.1)+.45*rcLn(x/7.5-2.7,z/7.5+4.9);
      if(pick>(.08+.8*mg*mg)*sst(.3,.62,clump))continue;
      let kind,sc,R,Gc,Bc;
      if(kr<.6){kind=1;sc=.4+.5*size;R=lerp(.2,.13,tint);Gc=lerp(.13,.17,tint);Bc=lerp(.09,.08,tint);}
      else if(kr<.9){kind=0;sc=.45+.4*size;R=lerp(.42,.3,tint);Gc=lerp(.4,.36,tint);Bc=lerp(.2,.17,tint);}
      else if(kr<.97){kind=6;sc=.7+.9*size;R=Gc=Bc=.95+.2*tint;}
      else{kind=4;sc=.5+.6*size;R=Gc=Bc=.85+.3*tint;}
      lo=Math.min(lo,gy);hi=Math.max(hi,gy);arr.push(x,gy,z,yaw,sc,kind,keep,R,Gc,Bc);continue;}
    if(rim)h00=h10=h01=h11=.3;
    if(h00<0){h00=rcLifeHollow(pi,pj);h10=rcLifeHollow(pi+1,pj);h01=rcLifeHollow(pi,pj+1);h11=rcLifeHollow(pi+1,pj+1);}
    const hollow=lerp(lerp(h00,h10,fx),lerp(h01,h11,fx),fz),drift=.62*rcLn(x/57+3.3,z/57-8.1)+.38*rcLn(x/17-5.7,z/17+2.9);
    const flat=sst(.9,.97,gn)*(1-sst(40,200,gy)),dens=(.02+.42*hollow+.5*sst(.46,.7,drift)*(.4+.6*hollow))*flat;
    if(pick>dens)continue;
    let kind,sc,R,Gc,Bc;const open=hollow<.35;
    if(kr<(open?.7:.46)){kind=0;sc=.8+.8*size;const g=tint*tint;R=lerp(.62,.33,g);Gc=lerp(.5,.36,g);Bc=lerp(.23,.15,g);}
    else if(kr<(open?.78:.72)){kind=1;sc=.8+1.1*size;R=lerp(.13,.22,tint);Gc=lerp(.2,.23,tint);Bc=lerp(.11,.09,tint);}
    else if(kr<(open?.9:.82)){kind=size>.55?3:2;sc=.9+.8*tint;R=.9+.25*kr;Gc=.92+.2*tint;Bc=.9+.2*size;}
    else if(kr<(open?.93:.88)){kind=4;sc=.6+.9*size;R=Gc=Bc=.85+.3*tint;}
    else if(kr<(open?.98:.94)){kind=5;sc=.8+.7*size;R=Gc=Bc=1;}
    else{kind=6;sc=.7+.9*size;R=Gc=Bc=.9+.2*tint;}
    const y=gy-(kind===4?.02:0);lo=Math.min(lo,y);hi=Math.max(hi,y);
    arr.push(x,y,z,yaw,sc,kind,keep,R,Gc,Bc);}
  return {d:new Float32Array(arr),a:[x0-2,lo-1,z0-2],b:[x0+18,hi+3.5,z0+18]};}
const RCLIFE_KIND=[0,1,2,3,4,5,6];
function rcLifePrepare(cam){
  const A=RCLIFE;A.tris=0;A.n=0;A.active=false;
  if(!cam||!WORLD.ready||DEVW.off.trees)return;
  const t0=performance.now(),e=cam.eye,F=frustum(cam.VPw),lvl=GFX.level;
  const R=lvl==='mobile'?60:lvl==='low'?85:lvl==='medium'?115:lvl==='ultra'?185:150,thin=lvl==='mobile'?.55:lvl==='low'?.75:1;
  const P=A.forms||(A.forms=rcLifeForms()),L=A.plots;for(const b of P)b.n=0;
  const ci=Math.floor(e[0]/16),cj=Math.floor(e[2]/16),rr=Math.ceil(R/16);let made=0;
  for(let dj=-rr;dj<=rr;dj++)for(let di=-rr;di<=rr;di++){
    const i=ci+di,j=cj+dj,cx=(i+.5)*16-e[0],cz=(j+.5)*16-e[2],dd=cx*cx+cz*cz;
    if(dd>(R+12)*(R+12))continue;
    const key=(i+20000)*40000+(j+20000);let q=L.get(key);
    if(!q){
      /* (a plot is only worked out once its ground has arrived, a few a frame, the near ones first in effect: the
         far ones are waiting on their ground anyway) */
      if(made>=(dd<40*40?12:3))continue;const c=chunkAt((i+.5)*16,(j+.5)*16);if(!c||!c.H)continue;
      q=rcLifePlot(i,j);L.set(key,q);made++;A.made++;if(L.size>1400)L.delete(L.keys().next().value);}
    const p=q.d;if(!p.length||!boxVisible(F,q.a,q.b))continue;
    for(let k=0;k<p.length;k+=10){
      if(p[k+6]>thin)continue;
      const kind=p[k+5]|0,b=P[kind];if(b.n>=b.limit)continue;
      const x=p[k],y=p[k+1],z=p[k+2],dx=x-e[0],dy=y-e[1],dz=z-e[2],d2=dx*dx+dy*dy+dz*dz,reach=Math.min(R,b.reach);
      if(d2>reach*reach)continue;
      const f=1-sst(.72,1,Math.sqrt(d2)/reach);if(f<.04)continue;
      const s=p[k+4]*Math.sqrt(f),o=b.n++*12,Q=b.data;
      Q[o]=x-RO[0];Q[o+1]=y-RO[1];Q[o+2]=z-RO[2];Q[o+3]=p[k+3];Q[o+4]=s;Q[o+5]=s;Q[o+6]=s;Q[o+7]=1;
      Q[o+8]=p[k+7];Q[o+9]=p[k+8];Q[o+10]=p[k+9];Q[o+11]=0;}}
  for(const b of P){if(!b.n)continue;
    if(!b.mesh.inst)setInst(b.mesh,b.data.subarray(0,b.n*12));
    else{gl.bindBuffer(gl.ARRAY_BUFFER,b.mesh.inst);gl.bufferData(gl.ARRAY_BUFFER,b.data,gl.STREAM_DRAW,0,b.n*12);b.mesh.ni=b.n;}
    A.tris+=b.n*b.tris;A.n+=b.n;}
  A.ms=performance.now()-t0;A.active=A.n>0;}
function rcLifeDraw(u,shadow,k){
  const A=RCLIFE;if(!A.active)return 0;
  if(shadow){const lvl=GFX.level;if(lvl==='mobile'||k>1||lvl==='low'&&k>0)return 0;}
  gl.uniform1f(u.uInst,1);let t=0;
  for(const b of A.forms){if(!b.n||shadow&&(b.name==='mat'||b.name==='pebbles'))continue;drawMeshI(b.mesh);t+=b.n*b.tris;}
  gl.uniform1f(u.uInst,0);return t;}
window.__rcLife=()=>{const A=RCLIFE,o={n:A.n,tris:A.tris,ms:+A.ms.toFixed(2),plots:A.plots.size,made:A.made,by:{}};if(A.forms)for(const b of A.forms)o.by[b.name]=b.n+'x'+b.tris;
  try{const c=R&&LAND&&LAND.c;if(c){const g={y:0,n:[0,1,0],surf:''};groundInto(c.eye[0],c.eye[2],g);o.at=[Math.round(c.eye[0]),Math.round(g.y),Math.round(c.eye[2])];o.surf=g.surf;}}catch(e){o.err=String(e);}return o;};
/* =====================================================================================
   LOOK PASS 4: A CLOSE TREE'S OWN LEAVES (Dec 19, 2026).
   A tree's crown is cards: flat fans with leaves painted on them (59_trees). From a distance that is the right
   answer. Close to, a card's straight edge and flat face show. Thariea's mountain swaps its painted sprays for real
   ones near the eye; this does the same thing by adding, not swapping:
   - as each full tree is built, where every crown card stands is noted (its foot, its direction, width, height, roll)
   - from those notes one more mesh is made for each of the five trees: real leaves, each a small folded blade, set
     along every card's outer half and tip and a little off its plane to either side, so the card gains an edge that
     is not straight and a depth it did not have; and a twig up the middle of each card. The pines get needle fans
     in place of leaves
   - a tree within reach of the eye (16 m on Medium, 22 on High, 30 on Ultra; none on Mobile or Low) is drawn with
     that mesh over its cards, in the tree's own colour, swaying as the tree sways. It fades in by a dither, not a pop
   The leaves are material 48.3: the vertex shader moves them as it moves the crown (46 to 48.5), the fragment shader
   shades them as plants (39). They cast no shadow of their own: the cards under them already do.
   ===================================================================================== */
const RCTW={tufts:[],forms:null,n:0,tris:0,active:false};
function rcTwigForms(){
  const co=Math.cos,si=Math.sin,out=[];
  for(let v=0;v<5;v++){
    const TF=RCTW.tufts[v]||[],rng=mulberry(0x7e11a+v*977),r=(a,b)=>a+(b-a)*rng(),pine=v>=3;
    const p=[],n=[],c=[],uv=[],m=[],idx=[];
    const V=(P,N,col,k,mat)=>{const i=p.length/3,l=Math.hypot(N[0],N[1],N[2])||1;p.push(P[0],P[1],P[2]);n.push(N[0]/l,N[1]/l,N[2]/l);c.push(col[0]*k,col[1]*k,col[2]*k,0);uv.push(0,0);m.push(mat);return i;};
    let area=0;for(const t of TF)area+=t[5]*t[6];
    /* (about 2,300 leaves a tree, or 620 needle fans, shared out by each card's size) */
    const dens=Math.min(pine?3.2:9,(pine?620:2300)/Math.max(1,area));
    for(const t of TF){
      const P0=[t[0],t[1],t[2]],a=t[3],e=t[4],w=t[5],h=t[6],roll=t[8];
      const D=[co(a)*co(e),si(e),si(a)*co(e)],U=[-co(a)*si(e),co(e),-si(a)*si(e)],S=[co(a+PI/2),0,si(a+PI/2)];
      const T=[S[0]*co(roll)+U[0]*si(roll),S[1]*co(roll)+U[1]*si(roll),S[2]*co(roll)+U[2]*si(roll)];
      const Nn=[D[1]*T[2]-D[2]*T[1],D[2]*T[0]-D[0]*T[2],D[0]*T[1]-D[1]*T[0]];
      const at=(f,s,o)=>[P0[0]+D[0]*h*(f-.038)+T[0]*s*w*.5+Nn[0]*o,P0[1]+D[1]*h*(f-.038)+T[1]*s*w*.5+Nn[1]*o,P0[2]+D[2]*h*(f-.038)+T[2]*s*w*.5+Nn[2]*o];
      /* the twig up the card's middle: three sides, bark */
      if(h>.7){let prev=null;for(let j=0;j<3;j++){const f=.02+.34*j,C=at(f,r(-.04,.04),0),rad=.016-.0055*j,row=[];
          for(let q=0;q<3;q++){const an=q*2.094,nx=T[0]*co(an)+Nn[0]*si(an),ny=T[1]*co(an)+Nn[1]*si(an),nz=T[2]*co(an)+Nn[2]*si(an);row.push(V([C[0]+nx*rad,C[1]+ny*rad,C[2]+nz*rad],[nx,ny,nz],[1,1,1],1,46));}
          if(prev)for(let q=0;q<3;q++){const q1=(q+1)%3;idx.push(prev[q],prev[q1],row[q1],prev[q],row[q1],row[q]);}prev=row;}}
      const count=Math.max(3,Math.round(w*h*dens)),thick=Math.min(w,h)*.16;
      for(let j=0;j<count;j++){
        /* toward the card's tip and its edges, and off its plane */
        const f=.22+.8*Math.sqrt(rng()),sm=Math.pow(Math.sin(PI*Math.min(1,.1+.78*f)),.7),sg=rng()<.5?-1:1,s=sg*(1-rng()*rng())*sm*1.04,o=(rng()-.5)*2*thick;
        const Q=at(f,s,o),cn=[Q[0]*.4,(Q[1]-4.5)*.46+.48,Q[2]*.4],cl=Math.hypot(cn[0],cn[1],cn[2])||1;cn[0]/=cl;cn[1]/=cl;cn[2]/=cl;
        let L=[D[0]*.5+T[0]*s*.7+Nn[0]*(o>0?.45:-.45)+r(-.45,.45),D[1]*.5+T[1]*s*.7+Nn[1]*(o>0?.45:-.45)-.38+r(-.3,.3),D[2]*.5+T[2]*s*.7+Nn[2]*(o>0?.45:-.45)+r(-.45,.45)];
        const ll=Math.hypot(L[0],L[1],L[2])||1;L=[L[0]/ll,L[1]/ll,L[2]/ll];
        let Sd=[L[1]*cn[2]-L[2]*cn[1],L[2]*cn[0]-L[0]*cn[2],L[0]*cn[1]-L[1]*cn[0]];const sl=Math.hypot(Sd[0],Sd[1],Sd[2])||1;Sd=[Sd[0]/sl,Sd[1]/sl,Sd[2]/sl];
        const fn=[Sd[1]*L[2]-Sd[2]*L[1],Sd[2]*L[0]-Sd[0]*L[2],Sd[0]*L[1]-Sd[1]*L[0]],k=r(.95,1.75),col=[k*(.9+.2*f),k,k*(1.05-.2*f)];
        const N0=[fn[0]*.55+cn[0],fn[1]*.55+cn[1],fn[2]*.55+cn[2]];
        if(pine){
          /* a fan of five needles off one point */
          const len=r(.11,.19);const b0=V(Q,N0,col,.55,48.3);
          for(let q=0;q<5;q++){const an=(q-2)*.42+r(-.1,.1),dx=L[0]*co(an)+Sd[0]*si(an),dy=L[1]*co(an)+Sd[1]*si(an)-.12,dz=L[2]*co(an)+Sd[2]*si(an),wd=.012;
            const ex=[-dz,0,dx],el=Math.hypot(ex[0],ex[2])||1,E=[Q[0]+dx*len,Q[1]+dy*len,Q[2]+dz*len];
            idx.push(b0,V([E[0]-ex[0]/el*wd,E[1],E[2]-ex[2]/el*wd],N0,col,1.05,48.3),V([E[0]+ex[0]/el*wd,E[1]+wd,E[2]+ex[2]/el*wd],N0,col,1.2,48.3));}
        }else{
          /* a leaf: its stalk end, its two shoulders (lifted a little: it is folded along its midrib), its tip */
          const len=r(.12,.19),wd=len*r(.26,.34),M=[Q[0]+L[0]*len*.45,Q[1]+L[1]*len*.45,Q[2]+L[2]*len*.45];
          const i0=V(Q,N0,col,.62,48.3),i1=V([M[0]-Sd[0]*wd+fn[0]*wd*.3,M[1]-Sd[1]*wd+fn[1]*wd*.3,M[2]-Sd[2]*wd+fn[2]*wd*.3],[N0[0]-Sd[0]*.5,N0[1]-Sd[1]*.5,N0[2]-Sd[2]*.5],col,1,48.3),
            i2=V([M[0]+Sd[0]*wd+fn[0]*wd*.3,M[1]+Sd[1]*wd+fn[1]*wd*.3,M[2]+Sd[2]*wd+fn[2]*wd*.3],[N0[0]+Sd[0]*.5,N0[1]+Sd[1]*.5,N0[2]+Sd[2]*.5],col,1.08,48.3),
            i3=V([Q[0]+L[0]*len,Q[1]+L[1]*len-len*.12,Q[2]+L[2]*len],N0,col,1.2,48.3);
          idx.push(i0,i1,i2,i1,i3,i2);}}}
    const mesh=makeMesh({pos:new Float32Array(p),nrm:new Float32Array(n),col:new Float32Array(c),mat:new Float32Array(m),uv:new Float32Array(uv),idx:new Uint32Array(idx)});
    out.push({mesh,n:0,tris:idx.length/3,limit:40,data:new Float32Array(12*40),cards:TF.length});}
  return out;}
function rcTwigPrepare(cam){
  const A=RCTW;A.n=0;A.tris=0;A.active=false;
  const lvl=GFX.level,R=lvl==='medium'?16:lvl==='high'?22:lvl==='ultra'?30:0;
  if(!R||!cam||!WORLD.ready||DEVW.off.trees||!TREES.shapes)return;
  const P=A.forms||(A.forms=rcTwigForms()),e=cam.eye,CL=chunkList();for(const b of P)b.n=0;
  for(let i=0;i<CL.length;i++){const c=CL[i],T=c.st&&c.st.trees;if(!T||!T.length)continue;
    const bx=bx0(c.x0,e[0]),bz=bx0(c.z0,e[2]);if(bx*bx+bz*bz>(R+6)*(R+6))continue;
    for(let o=0;o<T.length;o+=12){const v=T[o+7]|0;if(v>4)continue;const dx=T[o]-e[0],dz=T[o+2]-e[2],d=Math.sqrt(dx*dx+dz*dz);if(d>R)continue;
      const f=1-sst(.66,1,d/R),b=P[v];if(f<.03||b.n>=b.limit)continue;const k=b.n++*12,Q=b.data;
      Q[k]=T[o]-RO[0];Q[k+1]=T[o+1]-RO[1];Q[k+2]=T[o+2]-RO[2];for(let q=3;q<11;q++)Q[k+q]=T[o+q];Q[k+11]=f>=1?0:-f;}}
  for(const b of P){if(!b.n)continue;
    if(!b.mesh.inst)setInst(b.mesh,b.data.subarray(0,b.n*12));
    else{gl.bindBuffer(gl.ARRAY_BUFFER,b.mesh.inst);gl.bufferData(gl.ARRAY_BUFFER,b.data,gl.STREAM_DRAW,0,b.n*12);b.mesh.ni=b.n;}
    A.n+=b.n;A.tris+=b.n*b.tris;}
  A.active=A.n>0;}
function rcTwigDraw(u){
  const A=RCTW;if(!A.active)return 0;
  gl.uniform1f(u.uInst,1);for(const b of A.forms)if(b.n)drawMeshI(b.mesh);gl.uniform1f(u.uInst,0);return A.tris;}
window.__rcTwig=()=>({n:RCTW.n,tris:RCTW.tris,forms:RCTW.forms?RCTW.forms.map(b=>b.cards+' cards, '+b.tris+' tris, '+b.n+' drawn'):null});
