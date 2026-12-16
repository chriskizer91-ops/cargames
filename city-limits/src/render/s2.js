/* =====================================================================================
   THE STUDIO CARS — every car at its most detailed, as Salt & Sand makes them.
   The page carries no model of them: it carries the kit that builds them (s2/, Salt Mini Plus's models/src) and
   Salt & Sand's own s2Make, as text. The first time a car is wanted, a background worker builds it from that text
   (4 to 10 seconds; the game's own car stands in meanwhile), packs each piece the way the car renderer keeps a mesh
   (position, normal, colour + glow, material: 44 bytes a corner) and hands it over; the pieces then go up to the
   graphics card one a frame. The last two built are kept (one on a phone), so switching back is at once.
   - Studio 2 (590,000 to 890,000 triangles: the body, a finished cabin, the whole underside, the engine bay, the
     wheels and brakes) for the nine builds that have one.
   - Studio (520,000 to 620,000) for the electric sedan and the two hypercars, which have no Studio 2 yet.
   - The Electric Race has neither: it stays the game's own.
   A garage rig is drawn as the Studio car of the build it was laid over (its kit): the paint is yours (the shader
   lays it on) and the tyres' size is yours (the wheels are scaled to it); the wheels' style and the arch flares are
   the build's own, as modelled.
   ===================================================================================== */
import {S2KIT_SRC,S2MAKE_SRC} from '../../build/s2kit.gen.js';

export const STUDIO_KIND={stock:'Studio 2',sleeper:'Studio 2',crawler:'Studio 2',coupe:'Studio 2',coupeGT:'Studio 2',hatch:'Studio 2',hatchB:'Studio 2',
  wedge:'Studio 2',wedgeNR:'Studio 2',ev:'Studio',hyper:'Studio',hyperTrack:'Studio'};
const PIECES=['body','bodyG','hood','hoodG','liner','engine','wheel','wheelR','brake','brakeR'];
/* (in the worker, after s2Make: each piece's four arrays woven into the one the renderer keeps, so the page has no
   loop over two million corners to do; then the arrays go across without being copied) */
const WRAP=`
function s2Weave(k){const r=s2Make(self.KIT,k),P=r.msg.pieces,out={},tr=[];
  for(const nm in P){const d=P[nm],n=d.pos.length/3,f=new Float32Array(n*11);
    for(let i=0;i<n;i++){const o=i*11,a=i*3,c=i*4;f[o]=d.pos[a];f[o+1]=d.pos[a+1];f[o+2]=d.pos[a+2];f[o+3]=d.nrm[a];f[o+4]=d.nrm[a+1];f[o+5]=d.nrm[a+2];
      f[o+6]=d.col[c];f[o+7]=d.col[c+1];f[o+8]=d.col[c+2];f[o+9]=d.col[c+3];f[o+10]=d.mat[i];}
    P[nm]=null;out[nm]=f;tr.push(f.buffer);}
  return {msg:{ok:true,info:r.msg.info,pieces:out},tr};}`;

export class StudioCars{
  /* CR: the car renderer (it makes and frees the meshes). keep: how many cars stay on the graphics card.
     note(state, key, S): called when a car starts building, is ready, or can't be built */
  constructor(CR,{keep=2,note=()=>{}}={}){
    this.CR=CR;this.keep=keep;this.note=note;this.has=!!(S2KIT_SRC&&S2MAKE_SRC);this.on=true;
    this.sets=new Map();this.order=[];this.want=null;this.busy=null;this.err={};this.w=null;this.inline=null;this.up=[];
  }
  /* the Studio car a build is drawn as: its own, or the build a garage rig was laid over */
  keyOf(b){if(!b||!this.has)return null;const k=b.kit||b.id;return STUDIO_KIND[k]?k:null;}
  /* the Studio car for a build once it's made and on the graphics card; else null, and it's asked for */
  get(b){
    if(!this.on)return null;const k=this.keyOf(b);if(!k)return null;const S=this.sets.get(k);
    if(S){if(this.order[this.order.length-1]!==k){this.order=this.order.filter(q=>q!==k);this.order.push(k);}return S;}
    if(!this.err[k]&&!(this.busy&&this.busy.k===k)&&!this.up.some(u=>u.k===k)&&this.want!==k){this.want=k;this._pump();}
    return null;
  }
  /* what to say about a build's Studio car: {k, kind, state: 'ready' | 'building' | 'failed' | 'off', secs, tris} */
  status(b){const k=this.keyOf(b);if(!k)return null;const S=this.sets.get(k),o={k,kind:STUDIO_KIND[k],state:'off',secs:0,tris:0};
    if(!this.on)return o;
    if(S){o.state='ready';o.tris=S.tris;}else if(this.err[k])o.state='failed';
    else{o.state='building';if(this.busy&&this.busy.k===k)o.secs=(performance.now()-this.busy.t0)/1000;}
    return o;}
  _pump(){
    if(this.busy||!this.want)return;const k=this.want;this.want=null;if(this.sets.has(k)||this.err[k])return;
    this.busy={k,t0:performance.now()};this.note('building',k,null);
    const w=this._worker();
    if(w)w.postMessage({key:k});
    /* (no worker on this browser: made here, the page held for those few seconds) */
    else setTimeout(()=>{let m;try{if(!this.inline)this.inline=new Function('const self=window;'+S2KIT_SRC+'\n;\n'+S2MAKE_SRC+'\n'+WRAP+'\nreturn s2Weave;')();
      m=this.inline(k).msg;}catch(e){m={ok:false,key:k,err:String(e&&e.stack||e)};}this._done(m);},60);
  }
  _worker(){
    if(this.w!==null)return this.w;
    try{const src='self.window=self;\n'+S2KIT_SRC+'\n;\n'+S2MAKE_SRC+'\n'+WRAP+
        '\nonmessage=e=>{const k=e.data.key;try{const r=s2Weave(k);postMessage(r.msg,r.tr);}catch(err){postMessage({ok:false,key:k,err:String(err&&err.stack||err)});}};';
      const w=new Worker(URL.createObjectURL(new Blob([src],{type:'text/javascript'})));
      w.onmessage=e=>this._done(e.data);
      /* (a worker that can't start: the rest are made on the page) */
      w.onerror=e=>{console.warn('Studio cars’ worker:',e.message);try{e.preventDefault();}catch(_){}try{w.terminate();}catch(_){}this.w=false;
        if(this.busy){this.want=this.busy.k;this.busy=null;this._pump();}};
      this.w=w;}catch(e){console.warn('Studio cars’ worker:',e);this.w=false;}
    return this.w;
  }
  /* a car made: its pieces wait to go up to the graphics card, one a frame (tick) */
  _done(m){
    const k=m.key||(m.info&&m.info.key)||(this.busy&&this.busy.k);this.busy=null;
    if(!m.ok){this.err[k]=m.err||'?';console.warn('The Studio '+k+' could not be built:',m.err);this.note('failed',k,null);this._pump();return;}
    this.up.push({k,info:m.info,pieces:m.pieces,names:PIECES.filter(n=>m.pieces[n]),S:{key:k,kind:STUDIO_KIND[k],tris:0,draws:0}});
    this._pump();
  }
  /* once a frame */
  tick(){
    const u=this.up[0];if(!u)return;
    const nm=u.names.shift();
    if(nm){const f=u.pieces[nm];u.pieces[nm]=null;u.S[nm]=this.CR.packed(f);return;}
    this.up.shift();const S=u.S,I=u.info,P=I.tris;
    S.wheelR=S.wheelR||S.wheel;S.brakeR=S.brakeR||S.brake;
    for(const n in P){const x=/^(wheel|brake)$/.test(n)?(P[n+'R']?2:4):/^(wheel|brake)R$/.test(n)?2:1;S.tris+=P[n]*x;S.draws+=x;}
    /* (the Studio SUV's one clear lens for every lamp: the shader tells them apart by where they are) */
    S.lens70=u.k==='stock';
    Object.assign(S,{hinge:I.hinge,hoodOpen:I.hoodOpen,R:I.R,Rr:I.Rr,eye:I.eye||null,ms:I.ms});
    this.sets.set(u.k,S);this.order=this.order.filter(q=>q!==u.k);this.order.push(u.k);
    while(this.order.length>this.keep)this.free(this.order[0]);
    this.note('ready',u.k,S);
  }
  free(k){const S=this.sets.get(k);this.sets.delete(k);this.order=this.order.filter(q=>q!==k);if(!S)return;
    const seen=new Set();for(const nm of PIECES)if(S[nm]&&!seen.has(S[nm])){seen.add(S[nm]);this.CR.freeG(S[nm]);}}
  /* off: every Studio car let go, the game's own drawn */
  setOn(on){this.on=!!on;if(!on){for(const k of [...this.sets.keys()])this.free(k);this.want=null;}}
}
