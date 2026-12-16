/* =====================================================================================
   THE TRAFFIC'S CAR, DRAWN — Salt Mini Plus's traffic Coupe (models/coupe_t5000_s2.js): the game's own Coupe cut
   down to 4,976 triangles with the Studio 2 car's surface baked onto it as three pictures, the car that repo's
   traffic test settled on for anything seen at a distance.
   - The pictures: colour (its alpha says where the paint is, so every car wears a paint of its own), normals in the
     car's own axes (its alpha says where the lamps are: they glow white at the nose and red at the tail when the
     traffic's lamps are on), and occlusion + roughness + metal + clear coat. They are kept at a quarter of their
     size on Mobile (512 x 768, 6 MB for every car together) and half on Low (1024 x 1536, 24 MB).
   - Lit the way the game's own cars are (the sun's or the moon's shadows, the street lights, your headlights, the
     reflection probe, a clear coat), into the same three targets, and into the shadow maps.
   - A car further off than the world is drawn is left out; past 220 m its wheels are (a body's 4,496 triangles).
   The cars themselves (where each is, how fast) are src/game/roadtraffic.js.
   ===================================================================================== */
import {FRAME,NOISE,PACK,LIGHTING,SHADE} from './glsl/common.js';
import {HDCAR_DEPTH_VS,HDCAR_DEPTH_FS} from './glsl/hdcar.js';

const VS=`
layout(location=0) in vec3 aPos;layout(location=1) in vec3 aNrm;layout(location=2) in vec2 aUV;layout(location=3) in float aMat;
uniform mat4 uVP;uniform mat4 uVPnj;uniform mat4 uPrevVP;uniform mat4 uM;uniform mat4 uMPrev;
out vec3 vP;out vec3 vL;out vec3 vN;out vec2 vUV;flat out float vMat;out vec4 vCur;out vec4 vPrev;
void main(){vec4 w=uM*vec4(aPos,1.0),pw=uMPrev*vec4(aPos,1.0);
  vP=w.xyz;vL=aPos;vN=mat3(uM)*aNrm;vUV=aUV;vMat=aMat;
  gl_Position=uVP*w;vCur=uVPnj*w;vPrev=uPrevVP*pw;}`;
const FS=FRAME+NOISE+PACK+LIGHTING+SHADE+`
in vec3 vP;in vec3 vL;in vec3 vN;in vec2 vUV;flat in float vMat;in vec4 vCur;in vec4 vPrev;
layout(location=0) out vec4 oCol;layout(location=1) out vec4 oNrm;layout(location=2) out vec2 oVel;
uniform samplerCube uProbe;uniform float uProbeLod;uniform mat4 uM;
uniform sampler2D uTa;uniform sampler2D uTn;uniform sampler2D uTo;
uniform vec3 uPaint;uniform float uLamp;uniform float uEmK;uniform float uWheel;
vec3 envBRDF(vec3 F0,float NoV,float r){const vec4 c0=vec4(-1,-.0275,-.572,.022),c1=vec4(1,.0425,1.04,-.04);vec4 rr=r*c0+c1;
  float a=min(rr.x*rr.x,exp2(-9.28*NoV))*rr.x+rr.y;vec2 AB=vec2(-1.04,1.04)*a+rr.zw;return F0*AB.x+AB.y;}
vec3 env(vec3 R,float r){return textureLod(uProbe,R,r*uProbeLod).rgb;}
void main(){
  vec3 N=normalize(vN);vec3 V=normalize(uCam-vP);int m=int(vMat+.5);
  vec3 alb=vec3(.03),emc=vec3(0);float metal=0.,rough=.6,clear=0.,clearR=.03,F0d=.04,ao=1.;
  if(m>=32&&m<=36){
    /* baked: the colour picture (its alpha is where the paint is), the normals in the car's own axes (their alpha
       is where a lamp is), occlusion, roughness, metal and clear coat */
    vec4 c=texture(uTa,vUV),o=texture(uTo,vUV),n=texture(uTn,vUV);
    alb=mix(pow(c.rgb,vec3(2.2)),uPaint,c.a);ao=mix(1.,o.r,.8);rough=clamp(o.g,.05,1.);metal=o.b;clear=o.a;
    vec3 no=n.xyz*2.-1.;if(dot(no,no)>.01)N=normalize(mat3(uM)*no);
    emc=n.a*(uWheel>.5?vec3(0):vL.x>0.?vec3(1.,.95,.87)*2.2:vec3(1.,.06,.03))*uLamp*uEmK;
  }
  else if(m==2||m==3){alb=vec3(.010,.012,.015);rough=.06;F0d=.05;}
  else if(m==16){alb=vec3(.02);rough=.7;metal=.3;}
  if(dot(N,V)<0.)N=-N;
  Surf s;s.P=vP;s.V=V;s.Nc=N;s.N=N;s.ao=ao;s.spec=1.0;s.trans=0.0;
  s.diff=alb*(1.0-metal);s.F0=mix(vec3(F0d),alb,metal);s.rough=rough;s.clear=clear;s.clearR=clearR;
  float NoV=max(dot(N,V),1e-3);
  vec3 col=emc;
  col+=directAll(s,gl_FragCoord.xy,length(uCam-vP));
  vec3 amb=textureLod(uProbe,N,uProbeLod).rgb+mix(uAmbDn,uAmbUp,N.y*.5+.5)*.5;
  float occ=ao*(1.0-.55*saturate(-N.y)-.25*saturate(1.0-(vL.y-.15)*3.)*(1.-uWheel));
  col+=s.diff*amb*occ;
  vec3 base=env(reflect(-V,N),s.rough)*envBRDF(s.F0,NoV,s.rough)*occ;
  if(s.clear>0.){float Fc=F_Sch(vec3(.04),NoV).x*s.clear;col=col*(1.0-Fc)+base*(1.0-Fc)+env(reflect(-V,N),s.clearR)*Fc;}
  else col+=base;
  oCol=vec4(col,1.0);
  oNrm=vec4(octEnc(N),s.rough,0.0);
  oVel=(vCur.xy/vCur.w-vPrev.xy/vPrev.w)*.5;
}`;
const STRIDE=36,LAYOUT=[{loc:0,size:3,type:'f32',offset:0},{loc:1,size:3,type:'f32',offset:12},{loc:2,size:2,type:'f32',offset:24},{loc:3,size:1,type:'f32',offset:32}];
const b64=s=>{const bs=atob(s),u=new Uint8Array(bs.length);for(let i=0;i<bs.length;i++)u[i]=bs.charCodeAt(i);return u.buffer;};
const lin=h=>{const n=parseInt(h.slice(1),16);return [(n>>16&255)/255,(n>>8&255)/255,(n&255)/255].map(c=>Math.pow(c,2.2));};
const MAXDRAW=64;

export class TrafficCars{
  /* R: the renderer. data: the car (BAKED_CARS[...]); T: the traffic (roadtraffic.js); paints: its colours (hex);
     car: where the wheels are {fx, rx, tw, R} (the front and back axles along the car, half the track, the tyre's
     radius); ground(x, z, out): the world's ground; pic: the pictures' size against the file's (.25, .5) */
  constructor(R,data,T,{paints,car,ground,pic=.25}){
    this.R=R;const G=R.G;this.G=G;this.T=T;this.car=car;this.ground=ground;this.ready=false;this.tex=null;this.lamp=1;this.tris=0;this.drawn=0;
    this.P={car:G.program('traffic',VS,FS),depth:G.program('trafficDepth',HDCAR_DEPTH_VS,HDCAR_DEPTH_FS)};
    this.paints=paints.map(lin);
    this.body=this._mesh(data.parts.body);this.wheel=this._mesh(data.parts.wheel);
    /* each car's matrices, kept (nothing made a frame): the body's, its four wheels', and last frame's of each */
    const n=T.x.length;this.M=new Float32Array(n*16);this.MP=new Float32Array(n*16);this.WM=new Float32Array(n*64);this.WP=new Float32Array(n*64);
    this.seen=new Int32Array(n).fill(-9);this.ang=new Float32Array(n);this.list=new Int32Array(MAXDRAW);this.far=new Uint8Array(MAXDRAW);this.nList=0;this.frame=0;
    this._g={y:0,n:[0,1,0],surf:''};this._m=new Float32Array(16);
    this._textures(data.atlas,pic);
    R.extra.push(this);
  }
  /* a part as the file packs it (positions as 16-bit steps across its box, normals as bytes, the picture's
     coordinates as 16-bit, a material a corner, a list of triangles) to a vertex array */
  _mesh(p){
    if(!p||!p.v)return null;const n=p.v,bx=p.box,qp=new Uint16Array(b64(p.P)),qn=new Int8Array(b64(p.N)),qu=new Uint16Array(b64(p.U)),qm=new Uint8Array(b64(p.M));
    const I=p.i32?new Uint32Array(b64(p.I)):new Uint16Array(b64(p.I)),f=new Float32Array(n*9);
    for(let i=0;i<n;i++){const o=i*9;for(let k=0;k<3;k++){f[o+k]=bx[k]+qp[i*3+k]/65535*bx[3+k];f[o+3+k]=qn[i*3+k]/127;}f[o+6]=qu[i*2]/65535;f[o+7]=qu[i*2+1]/65535;f[o+8]=qm[i];}
    const g=this.G.mesh(LAYOUT,STRIDE,f,I);g.tris=I.length/3;return g;
  }
  async _textures(A,pic){
    const gl=this.R.gl,w=Math.round(A.w*pic),h=Math.round(A.h*pic),an=gl.getExtension('EXT_texture_filter_anisotropic');
    const one=async src=>{const bm=await createImageBitmap(new Blob([b64(src.slice(src.indexOf(',')+1))],{type:'image/webp'}),
        {premultiplyAlpha:'none',colorSpaceConversion:'none',resizeWidth:w,resizeHeight:h,resizeQuality:'high'});
      const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,bm);gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,4);gl.bindTexture(gl.TEXTURE_2D,null);if(bm.close)bm.close();return t;};
    try{const [a,n,o]=await Promise.all([one(A.col),one(A.nrm),one(A.orm)]);this.tex={uTa:a,uTn:n,uTo:o};this.px=[w,h];this.ready=true;}
    catch(e){console.warn('The traffic car\'s pictures could not be made:',e);}
  }
  /* before the frame: which cars are near enough to draw (the nearest MAXDRAW of them), each one's matrices set
     from where it is: on the ground under its two axles, its wheels turned by how far it has gone */
  prepare(R,S){
    const T=this.T,cam=S.cam.pos,far=(R.Q.drawDist||1500),far2=far*far,C=this.car,g=this._g,dt=S.dt||0;this.nList=0;this.frame++;
    if(!this.ready||!T.n)return;
    for(let i=0;i<T.n&&this.nList<MAXDRAW;i++){const dx=T.x[i]-cam[0],dz=T.z[i]-cam[2],d2=dx*dx+dz*dz;if(d2>far2)continue;
      const fx=T.fx[i],fz=T.fz[i],x=T.x[i],z=T.z[i];
      this.ground(x+fx*C.fx,z+fz*C.fx,g);const yf=g.y;this.ground(x+fx*C.rx,z+fz*C.rx,g);const yr=g.y;
      const pitch=Math.atan2(yf-yr,C.fx-C.rx),cp=Math.cos(pitch),sp=Math.sin(pitch),y=yr-(yf-yr)*C.rx/(C.fx-C.rx);
      /* the car's axes in the world: forward (tipped by the road), up, right (X, Z: right of (fx, fz) is (-fz, fx)) */
      const o=i*16,M=this.M,fresh=this.seen[i]!==this.frame-1;
      if(!fresh)this.MP.set(M.subarray(o,o+16),o);
      M[o]=fx*cp;M[o+1]=sp;M[o+2]=fz*cp;M[o+3]=0;M[o+4]=-fx*sp;M[o+5]=cp;M[o+6]=-fz*sp;M[o+7]=0;M[o+8]=-fz;M[o+9]=0;M[o+10]=fx;M[o+11]=0;M[o+12]=x;M[o+13]=y;M[o+14]=z;M[o+15]=1;
      if(fresh)this.MP.set(M.subarray(o,o+16),o);
      const isFar=d2>220*220;this.far[this.nList]=isFar?1:0;
      if(!isFar){this.ang[i]=(this.ang[i]+T.v[i]*dt/C.R)%(Math.PI*2);const ca=Math.cos(-this.ang[i]),sa=Math.sin(-this.ang[i]),WM=this.WM,wo=i*64;
        if(!fresh)this.WP.set(WM.subarray(wo,wo+64),wo);
        for(let k=0;k<4;k++){const lx=k<2?C.fx:C.rx,sd=k&1?-1:1,lz=sd*C.tw,q=wo+k*16;
          /* the hub, then the wheel's own axes: turned about its axle, mirrored on the left */
          const hx=M[o]*lx+M[o+4]*C.R+M[o+8]*lz+x,hy=M[o+1]*lx+M[o+5]*C.R+M[o+9]*lz+y,hz=M[o+2]*lx+M[o+6]*C.R+M[o+10]*lz+z;
          for(let c=0;c<3;c++){WM[q+c]=M[o+c]*ca+M[o+4+c]*sa;WM[q+4+c]=-M[o+c]*sa+M[o+4+c]*ca;WM[q+8+c]=M[o+8+c]*sd;}
          WM[q+3]=WM[q+7]=WM[q+11]=0;WM[q+12]=hx;WM[q+13]=hy;WM[q+14]=hz;WM[q+15]=1;}
        if(fresh)this.WP.set(WM.subarray(wo,wo+64),wo);}
      this.seen[i]=this.frame;this.list[this.nList++]=i;}
  }
  opaque(R,U,texs){
    this.tris=0;this.drawn=this.nList;if(!this.nList)return;
    const G=R.G,gl=R.gl,P=G.use(this.P.car),T=this.T;G.set(P,U);G.tex(P,texs);G.tex(P,this.tex);
    gl.disable(gl.CULL_FACE);G.set(P,{uLamp:this.lamp,uEmK:3,uProbeLod:U.uProbeLod});
    for(let q=0;q<this.nList;q++){const i=this.list[q],o=i*16;
      G.uni(P,'uPaint',this.paints[T.paint[i]%this.paints.length]);G.uni(P,'uWheel',0);
      G.uni(P,'uM',this.M.subarray(o,o+16));G.uni(P,'uMPrev',this.MP.subarray(o,o+16));G.draw(this.body);this.tris+=this.body.tris;
      if(!this.far[q]&&this.wheel){G.uni(P,'uWheel',1);for(let k=0;k<4;k++){const w=i*64+k*16;G.uni(P,'uM',this.WM.subarray(w,w+16));G.uni(P,'uMPrev',this.WP.subarray(w,w+16));G.draw(this.wheel);this.tris+=this.wheel.tris;}}}
  }
  /* the sun's or the moon's shadows, and your headlights': the bodies only */
  shadow(R,P,VP){
    if(!this.nList)return;const G=R.G,Pd=G.use(this.P.depth);G.uni(Pd,'uVP',VP);
    for(let q=0;q<this.nList;q++){if(this.far[q])continue;const o=this.list[q]*16;G.uni(Pd,'uM',this.M.subarray(o,o+16));G.draw(this.body);}
    G.use(P);
  }
}
