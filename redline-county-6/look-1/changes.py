# LOOK PASS 1: THE DUNES. Each entry: (exact text in Redline County 6, what replaces it).
CHANGES=[]
def ch(a,b): CHANGES.append((a,b))

# ---- 1. the sand photograph's fine grain alone, for the white sand ---------------------------------------------
STUB="vec3 photoGrainG(vec3 alb,int L,vec2 wp,float k){return alb;}\nvec3 photoWall(vec3 tint,int L,vec2 uv,float k){return tint;}\n#else"
ch(STUB,"vec3 photoGrainG(vec3 alb,int L,vec2 wp,float k){return alb;}\nvec3 photoFineG(vec3 alb,int L,vec2 wp,float k){return alb;}\nvec3 photoWall(vec3 tint,int L,vec2 uv,float k){return tint;}\n#else")
REAL="/* a wall's picture as grain in the building's own tint (u along the wall, v up it) */"
ch(REAL,"""/* (look pass 1) only a picture's fine grain: the picture over a blurred copy of itself (each blurred dot about 6 cm of
   ground), so whatever the picture has painted bigger than that drops out. The sand's picture has ripples painted in
   it, a third of a metre apart and always running the same way; the white sand's ripples are worked out instead
   (the sand, below), and the two sets crossed each other in a weave. The blurred copy is looked up at a level given
   outright, so it is safe inside a branch (see mlTx) */
vec3 photoFineG(vec3 alb,int L,vec2 wp,float k){if(L<0||uTexOn<=0.||k<=0.)return alb;vec4 I=TEXINFO[L];vec3 P=vec3(wp/I.w,float(L));
  float lb=log2(float(textureSize(uTex,0).x))-6.;vec3 t=mlTx(P,mlDx/I.w,mlDy/I.w).rgb,b=textureLod(uTex,P,lb).rgb;
  return alb*mix(vec3(1.),clamp(t/max(b,vec3(.02)),.55,1.6),uTexOn*k);}
"""+REAL)
STUB2="vec3 photoGrainG(vec3 alb,int L,vec2 wp,float k){return alb;}\nvec3 photoWall(vec3 tint,int L,vec2 uv,float k){return tint;}\n`);"
ch(STUB2,"vec3 photoGrainG(vec3 alb,int L,vec2 wp,float k){return alb;}\nvec3 photoFineG(vec3 alb,int L,vec2 wp,float k){return alb;}\nvec3 photoWall(vec3 tint,int L,vec2 uv,float k){return tint;}\n`);")

# ---- 2. the sand's ripples -------------------------------------------------------------------------------------
OLD="""      if(dw>.004){vec3 sd=sd0*(.9+.12*vn(wp*.012)+.05*vn(wp*.37));
        float ph=dot(wp,vec2(.93,.37))*26.+vn(wp*.35)*5.;gG=mix(gG,vec2(.93,.37)*cos(ph)*.32*near(.09),dw);
        /* (the red sand's photograph gives the white sand its grain only, not its colour) */
        sd=sd0.b>.3?photoGrainG(sd,T_SAND,wp,.8):photoG(sd,T_SAND,wp);alb=mix(alb,sd,dw);gw*=1.-dw;rw*=1.-dw;}"""
NEW="""      if(dw>.004){vec3 sd=sd0*(.9+.12*vn(wp*.012)+.05*vn(wp*.37));
        /* (look pass 1) THE WIND'S RIPPLES, WORKED OUT. They were one ruled sine, every crest the same 24 cm from the
           next, laid across the ripples painted in the sand's photograph: a weave. Now one set, the white sand's own:
           the wind is from the west (12_world: it made the dunes), so the crests run north and south, about 16 cm
           apart. Where each crest stands wanders (slowly over ten metres, quickly over one), so crests lean, close up,
           open out and fork. Each ripple is lopsided the way the wind leaves it: a long gentle rise on its west side,
           a short steep drop on its east. Stronger in some patches than others, and none on a slip face, which is sand
           that has just slid. Crests a little paler, hollows a little darker (the heavier grains settle there), and
           long faint streaks down the wind. All of it fades out before a ripple is two pixels wide.
           The red sand inside the high country keeps its photograph's ripples, and loses the ruled ones. */
        bool white=sd0.b>.3;vec2 rg=vec2(0.);
#ifndef LEAN_D
        if(white){float f1=near(.075);
          sd*=1.+.07*(vn(wp*vec2(.06,.43)+vec2(1.7,4.4))-.5)*near(2.5);
          if(f1>0.){
            vec3 w1=vnd(wp*vec2(.085,.11)+vec2(3.7,9.2)),w2=vnd(wp*vec2(.7,1.6)+vec2(41.,7.));
            float ph=40.*(wp.x+1.5*w1.x+.12*w2.x),sk=ph+.45*sin(ph),hr=-sin(sk);
            vec2 dph=vec2(1.+1.5*.085*w1.y+.12*.7*w2.y,1.5*.11*w1.z+.12*1.6*w2.z);
            float str=(.3+1.*vn(wp*.19+vec2(7.3,2.1)))*smoothstep(.83,.9,N.y)*f1;
            rg=-cos(sk)*(1.+.45*cos(ph))*dph*.11*str;
            sd*=1.+.035*hr*str;}}
#endif
#ifdef LEAN_D
        /* (the lean ground works no ripples out: it keeps the photograph's, turned to run north and south) */
        sd=white?photoGrainG(sd,T_SAND,wp.yx,.8):photoG(sd,T_SAND,wp);
#else
        /* (the red sand's photograph gives the white sand its grain only, not its colour, nor now its ripples) */
        sd=white?photoFineG(sd,T_SAND,wp,.8*near(.14)):photoG(sd,T_SAND,wp);
#endif
        gG=mix(gG,rg,dw);alb=mix(alb,sd,dw);gw*=1.-dw;rw*=1.-dw;}"""
ch(OLD,NEW)

# ---- 3. what grows on the sand -----------------------------------------------------------------------------------
import os
LIFE=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'life.js'),encoding='utf-8').read()
ch("function mlVergePrepare(cam){",LIFE+"function mlVergePrepare(cam){")
ch("  prepare(R,S){mlVergePrepare(this.c);","  prepare(R,S){mlVergePrepare(this.c);rcLifePrepare(this.c);")
ch("  if(!probe){tris+=mlVergeDraw(u,false);tris+=hcWaterDraw(u);}","  if(!probe){tris+=mlVergeDraw(u,false);tris+=rcLifeDraw(u,false,0);tris+=hcWaterDraw(u);}")
ch("    if(!hl&&k===0)mlVergeDraw(u,true);worldShadow(","    if(!hl&&k===0)mlVergeDraw(u,true);if(!hl)rcLifeDraw(u,true,k);worldShadow(")

VSW="    /* the trees sway in the wind, more the higher up (leaves 48, trunks 46) */"
ch(VSW,"""    /* (look pass 1) what grows on the sand (39.25): the verges' wind, without the soil square's ruts and heights */
    if(aMat>39.1&&aMat<39.5){float phase=dot(iA.xz,vec2(.52,.27)),gust=.5+.35*sin(uTime*1.86+phase)+.15*sin(uTime*3.9+phase*1.84),bend=max(0.,q.y)*min(1.,max(0.,q.y)*2.);
      w.xz+=vec2(.123,-.051)*gust*bend*.8;}
"""+VSW)

# ---- 4. the build's name in the corner, so the two files can be told apart ------------------------------------
ch("const ML_BUILD='Redline County · One Map 6 · The Great Dune';","const ML_BUILD='Redline County · One Map 6 · The Great Dune · Look 1';")
