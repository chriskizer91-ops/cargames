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
ch("const ML_BUILD='Redline County · One Map 6 · The Great Dune';","const ML_BUILD='Redline County · One Map 6 · The Great Dune · Look 7';")

# =================================================================================================================
# LOOK PASS 2: THE SALT FLATS
# =================================================================================================================
# ---- 5. a cell pattern's edge, with which way it lies and which cell this is --------------------------------------
CE="/* mud: caked and wet low down, dry and splattered higher up; returns 0..1 coverage */"
ch(CE,"""/* (look pass 2) the same cells as cellEdge, saying more: x how far the nearest edge is, yz the way to it (a unit
   vector), w a number of this cell's own (0 to 1). The salt's ridges are built on it */
vec4 cellEdgeD(vec2 p){vec2 n=floor(p),f=fract(p),mg=vec2(0.),mr=vec2(0.),to=vec2(1.,0.);float md=8.;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),c=n+g,r=g+vec2(h12(c),h12(c+19.7))-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;}}
  float id=h12(n+mg+7.3);
  md=8.;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 g=mg+vec2(i,j),c=n+g,r=g+vec2(h12(c),h12(c+19.7))-f;
    if(dot(mr-r,mr-r)>1e-5){vec2 dn=normalize(r-mr);float d=dot(.5*(mr+r),dn);if(d<md){md=d;to=dn;}}}
  return vec4(md,to,id);}
"""+CE)

# ---- 6. the salt: ridges that stand up, a pitted skin -----------------------------------------------------------
OLD="""        float crack=smoothstep(.3,.62,fbmS(wp*.012+4.1))*near(.25);
        if(crack>0.&&DET>.3){float e=cellEdge(wp*.52);sc*=1.-(1.-smoothstep(.0,.05,e))*.26*crack;}
#endif
        sc=photoG(sc,T_SALT,wp);
        alb=mix(alb,sc,sw);gG*=1.-sw*.85;gw*=1.-sw;rw*=1.-sw;}"""
NEW="""        /* (look pass 2) THE SALT'S RIDGES. The crust was flat, with dark hairlines drawn where it had cracked, in
           places. A salt flat is the other way up: as the crust dries it grows, runs out of room and buckles, and the
           cracks are where it is pushed UP into low white ridges that join into many-sided pans a metre or two across.
           So: the same cells, their edges bent a little so no pan has ruled sides. Each edge is a ridge about 15 cm
           wide and up to two centimetres tall, rising and falling along its length, taller where the crust
           has buckled hard (the old cracks' places) and low elsewhere, but there everywhere. Its crest is new white
           salt; a darker damp line lies along its foot; each pan is a shade of its own, and some
           are stained tan where the mud shows through. Over all of it the crust's
           skin: lumps the size of a hand, pits the size of a pea. The ridges catch the sun as real relief (the
           bump), and all of it fades out before it is smaller than a pixel */
        vec2 sg=vec2(0.);float fp=near(.75);
        if(fp>0.&&DET>.3){
          float fr=near(.17),reg=.42+.58*smoothstep(.3,.62,fbmS(wp*.012+4.1)),along=.5+.7*vn(wp*1.3+vec2(5.,17.));
          vec4 ce=cellEdgeD(wp*.68+.24*vec2(vn(wp*.83+vec2(2.,9.)),vn(wp*.83+vec2(31.,4.))));
          float em=ce.x/.68,w=.075*(.75+.5*along),t=sat(em/w),rdg=1.-t*t*(3.-2.*t),hk=reg*along;
          sg=ce.yz*(6.*t*(1.-t)/w)*.022*hk*fr;
          sc*=.93+.14*ce.w*fp;sc=mix(sc,sc*vec3(.93,.88,.8),smoothstep(.62,.9,ce.w)*smoothstep(.1,.5,em)*.5*fp);
          sc*=1.-.1*smoothstep(w,w*2.4,em)*(1.-smoothstep(w*2.4,w*6.,em))*hk*fp;
          sc=mix(sc,vec3(.8,.8,.78),rdg*min(1.,hk*1.2)*.85*fp);
          vec3 lump=vnd(wp*2.3+vec2(7.,3.));sg+=lump.yz*2.3*.011*near(.32);
          float fs=near(.034);if(fs>0.){vec3 pk=vnd(wp*31.);sg+=pk.yz*31.*.0011*fs;sc*=1.+.06*(pk.x-.5)*fs;}}
#endif
        sc=photoG(sc,T_SALT,wp);
        alb=mix(alb,sc,sw);gG*=1.-sw*.85;gw*=1.-sw;rw*=1.-sw;
#ifndef LEAN_D
        gG+=sg*sw;
#endif
        }"""
ch(OLD,NEW)

# =================================================================================================================
# LOOK PASS 3: THE GREAT DUNE'S SNOW
# =================================================================================================================
OLD="""        float sn=smoothstep(2130.,2440.,W+170.*(nb-.5)+40.*(vn(wa*.031)-.5))*smoothstep(.84,.93,N.y)*mt;
        alb=mix(alb,vec3(.8,.83,.9),sn*.95);spec=mix(spec,.12,sn);gG*=1.-.8*sn;"""
NEW="""        /* (look pass 3) THE SNOW, AS THE WIND LEAVES IT. It was one smooth white sheet with a soft edge, the sand's
           ripples showing faintly through it. Now:
           - where it lies: the same band of height (7,000 to 8,000 ft), but drifted. The band was a fade, sand
             turning slowly whiter over 300 m of climb. Now it is snow or sand: streaks and tongues lying down the
             wind's way, a few metres to a hundred long, more of them the higher you go, and more on the lee
             (east-facing) side of every rise
           - its surface: sastrugi, the ridges a west wind carves in packed snow, long down the wind and narrow across
             it, a hand tall, with a finer set over them. Real relief (the bump), in place of the sand's ripples
           - packed slab a little greyer than fresh drift, in patches
           - and it glitters: a crystal face in a few hundred catches the sun, each tilted its own way, so they come
             and go as you move */
        /* (how far up the snow's own band this is, 0 at 7,000 ft to 1 at 8,000, leaning to the lee; and the drift
           pattern it is weighed against, long down the wind at three sizes: where the first passes the second there is
           snow, whole, and where it does not there is sand. So the band fills in from scattered streaks at its foot
           to a few bare windows near its top) */
        float sa=(W+170.*(nb-.5)+40.*(vn(wa*.031)-.5)-2130.)/310.+.22*N.x;
        float sp=.5*vn(wa*vec2(.012,.06)+11.)+.3*vn(wa*vec2(.05,.24)+3.)+.2*(.5+(vn(wa*vec2(.2,.9)+8.)-.5)*sat(1.-gFP/6.));
        float sn=smoothstep(-.06,.06,sa-(.1+.8*sp))*smoothstep(.84,.93,N.y)*mt;
        vec3 snc=vec3(.8,.83,.9)*(.955+.08*vn(wa*.021+5.));vec2 sng=vec2(0.);
#ifndef LEAN_D
        if(sn>.01){float f1=near(.55),f2=near(.03);
          if(f1>0.){vec3 sv=vnd(wa*vec2(.33,1.7)+vec2(2.,7.)),sb=vnd(wa*vec2(.9,4.3)+vec2(13.,5.));
            float ra=1.-abs(2.*sv.x-1.),rb=1.-abs(2.*sb.x-1.);
            sng=(-2.*sign(2.*sv.x-1.)*sv.yz*vec2(.33,1.7)*.12-2.*sign(2.*sb.x-1.)*sb.yz*vec2(.9,4.3)*.022*near(.2))*f1;
            snc*=1.+(.07*(ra-.5)+.03*(rb-.5))*f1;snc=mix(snc,snc*vec3(.84,.9,.98),(1.-ra)*(1.-ra)*.55*f1);}
          if(f2>0.){vec2 gc=floor(wa*120.);float gl=step(.992,h12(gc))*f2*sn;
            sng+=(vec2(h12(gc+3.1),h12(gc+7.7))-.5)*1.7*gl;spec=mix(spec,1.,gl);shin=mix(shin,260.,gl);}}
#endif
        alb=mix(alb,snc,sn*.95);spec=mix(spec,.12,sn);gG=mix(gG,sng,sn);"""
ch(OLD,NEW)

# =================================================================================================================
# LOOK PASS 4: THE HIGH COUNTRY'S TREES
# =================================================================================================================
# ---- bark that stands up ---------------------------------------------------------------------------------------
OLD="      float b=smoothstep(.17,.74,g*.52+r*.25+l*.23);"
ch(OLD,OLD+"""
#ifndef PROBE
      /* (look pass 4) THE BARK'S FURROWS, AS RELIEF. The bark was a picture of furrows on a smooth pole: dark and
         pale, lit all alike. The same two patterns that colour it (the deep furrows up the trunk, the fine plates
         between) now tip the surface too, so a ridge has a lit side and a shaded one and the sun rakes it. Their
         slopes are worked out, not measured across pixels: round the trunk (by its own radius here) and up it.
         Within 30 m, fading out with distance */
      if(dist<30.){vec3 gd=vnd(q*vec2(9.,2.1)+r*1.6),ld=vnd(q*vec2(26.,5.)+g*2.6);
        float rad0=max(length(vL.xz),.03),kf=sat(1.-dist/30.);
        vec3 Ta=normalize(cross(N,vec3(0.,1.,0.))+vec3(1e-4,0.,0.)),Ty=cross(Ta,N);
        vec2 dh=(gd.yz*vec2(9.,2.1)*.52+ld.yz*vec2(26.,5.)*.23)*vec2(1.35/rad0,1.);
        N=normalize(N-(Ta*dh.x+Ty*dh.y)*.011*kf);}
#endif""")

# ---- real leaves count as plants in the shading (48.3 becomes 39), and sway as the tree does -----------------------
OLD="int m=int(vMat+.5);"
ch(OLD,OLD+"/* (look pass 4: a close tree's real leaves, 48.3, are shaded as the verges' plants are) */if(vMat>48.2&&vMat<48.45)m=39;")

# ---- each crown card's place is noted as the full tree is built ------------------------------------------------
ch("mk=fn=>{const B=new Ranch.MeshBuilderI();B.U=[];fn(B);","mk=(fn,rec)=>{const B=new Ranch.MeshBuilderI();B.U=[];if(rec)B.TF=rec;fn(B);")
ch("  function tuft(B,p,a,e,w,h,t,r,k=1){","  function tuft(B,p,a,e,w,h,t,r,k=1){if(B.TF)B.TF.push([p[0],p[1],p[2],a,e,w,h,t,r]);")
ch("    });\n  }\n  for(let v=0;v<5;v++)out.push([grove(v,0),grove(v,1),grove(v,2)]);","    },l===0?(RCTW.tufts[v]=[]):null);\n  }\n  for(let v=0;v<5;v++)out.push([grove(v,0),grove(v,1),grove(v,2)]);")

# ---- drawn with the rest -----------------------------------------------------------------------------------------
import re
for i,(a,b) in enumerate(CHANGES):
    if 'rcLifePrepare(this.c);' in b and 'rcTwigPrepare' not in b: CHANGES[i]=(a,b.replace('rcLifePrepare(this.c);','rcLifePrepare(this.c);rcTwigPrepare(this.c);'))
    if 'tris+=rcLifeDraw(u,false,0);' in b and 'rcTwigDraw' not in b: CHANGES[i]=(a,b.replace('tris+=rcLifeDraw(u,false,0);','tris+=rcLifeDraw(u,false,0);tris+=rcTwigDraw(u);'))

# =================================================================================================================
# LOOK PASS 5: THE TOWN'S SURFACES
# =================================================================================================================
# ---- the walls: where each window is, noted for what follows ---------------------------------------------------
OLD="bu=fract(u/bw)*bw,r1=h12(vec2(bi,fi)+sd*13.71),r2=h12(vec2(fi,bi*1.7)+sd*5.3);"
ch(OLD,OLD+"float wX=9.,wY=0.,wW=1.,wH=1.;")
OLD="            if(wx<ww+.08&&abs(wy)<wh+.08)alb=vec3(.42,.4,.36);if(wx<ww&&abs(wy)<wh)glass=1.;}"
ch(OLD,OLD[:-1]+"wX=wx;wY=wy;wW=ww;wH=wh;}")
OLD="            if(fv>fh*.38&&fv<fh*.9&&abs(bu-bw*.5)<bw*.46)glass=1.;}"
ch(OLD,OLD[:-1]+"wX=abs(bu-bw*.5);wY=fv-fh*.64;wW=bw*.46;wH=fh*.26;}")
OLD="            if(wx<ww+.07&&abs(wy)<wh+.07)alb=vec3(.85,.84,.8);if(wx<ww&&abs(wy)<wh)glass=1.;}"
ch(OLD,OLD[:-1]+"wX=wx;wY=wy;wW=ww;wH=wh;}")
OLD="          /* night: some windows lit, warm or cool; offices light whole floors; now and then a TV's flicker */"
ch(OLD,"""#ifndef PROBE
          /* (look pass 5) THE WALLS, LIVED IN AND RAINED ON. Every window was one black pane in a flat wall, and
             every wall one clean colour. Now, from what the shader already knows (which bay and floor this is, where
             its window sits, the building's own number):
             - a window is divided: a bar down its middle, and on most a sash bar across
             - by day some have a blind part way down (slatted, close to), some a curtain at the sides, each in a
               colour of its own; these panes reflect less
             - its head lies in shadow (the pane sits back from the wall), a paler sill runs under it, and below
               the sill the wall is stained where rain runs off it
             - the wall itself: long vertical streaks under the roofline's drips, soft patches where it has faded
               or been repainted, and a line at each floor
             All of it fades out with distance (the fine parts first). The glass curtain wall keeps its own grid and
             gains only the blinds */
          {float fw=near(.3),ff=near(.07);
            if(fw>0.){
              if(wX<8.&&glass>.9){
                float top=wH-wY,cov=r2<.44?.15+.75*fract(r2*7.3):0.;
                float bar=style==2?0.:max(step(wX,.03),step(abs(wY-wH*.1),.03)*step(.35,fract(r1*5.7)));
                if(bar>0.&&ff>0.){glass=0.;alb=style==0?vec3(.42,.4,.36):style==3?vec3(.85,.84,.8):vec3(.11,.115,.12);}
                else if(top<cov*wH*2.){float sl=1.-.22*step(.55,fract(top*24.))*near(.025);
                  alb=mix(vec3(.5,.47,.41),vec3(.66,.65,.62),h12(vec2(r1*7.,r2*3.)+sd))*sl;glass=.22*fw+1.-fw;if(fw<1.)alb=mix(vec3(.012,.014,.016),alb,fw);}
                else if((style==0||style==3)&&r1>.74&&wX>wW*(.3+.5*fract(r1*13.))){vec3 cu=mix(vec3(.42,.4,.36),.5+.5*cos(6.28*(r2*2.3+vec3(0.,.33,.67))),.3);
                  alb=cu*.4*(.8+.2*step(.5,fract(wX*19.))*near(.03));glass=.25*fw+1.-fw;if(fw<1.)alb=mix(vec3(.012,.014,.016),alb,fw);}}
              else if(glass<.05){
                float below=-wH-wY;
                if(wX<8.&&style!=1){
                  if(wY>wH&&wY<wH+.1&&wX<wW+.1)alb*=1.-.45*ff;
                  if(below>.07&&below<.17&&wX<wW+.16)alb=mix(alb,vec3(.56,.54,.5),ff);
                  else if(below>=.17&&wX<wW+.12)alb*=1.-.3*(1.-smoothstep(.17,1.25,below))*smoothstep(.3,.68,vn(vec2(u*11.,v*.55)+sd))*fw;}
                float drip=smoothstep(.5,.9,vn(vec2(u*2.7,v*.13)+sd*1.7))*smoothstep(.32,.7,vn(vec2(u*.31,v*.05)+sd));
                alb*=(1.-.24*drip*fw)*(.93+.14*vn(vec2(u*.11,v*.09)+sd*3.));
                if(style==0||style==3)alb*=1.-.16*(1.-smoothstep(0.,.07,fv))*fw;}}}
#endif
"""+OLD)

# ---- the pavements -----------------------------------------------------------------------------------------------
OLD="      vec3 b=vnd(wp*24.);gG+=b.yz*24.*.0007*near(.03);alb*=1.-.18*smoothstep(.6,.85,fbmS(wp*.35))*DET*(pad?1.3:1.);\n#endif"
ch(OLD,OLD+"""
#ifndef LEAN_D
      /* (look pass 5) THE PAVEMENT, WALKED ON. It was one slab 4 m square after another, all one grey. A pavement is
         poured in flags about a stride and a half across: so each 4 m bay is scored into nine, every flag a shade
         of its own; here and there one has cracked across; and it is dotted with old gum, darker than the concrete */
      if(!pad&&abs(N.y)>.7){vec2 sq=wp/1.33333,sf=fract(sq);float j2=max(step(sf.x,.011),step(sf.y,.011));
        alb*=(1.-.2*j2*near(.05))*(.93+.14*h12(floor(sq)+3.)*near(.7));
        float ck=abs(vn(wp*.55+vec2(3.,8.))-.5);alb*=1.-.42*(1.-smoothstep(0.,.006,ck))*step(.62,h12(floor(wp/4.)+5.))*near(.03);
        vec4 gm=cell(wp*2.6);alb*=1.-.45*(1.-smoothstep(.03,.06,gm.x))*step(.72,gm.w)*near(.04);}
#endif""")

# ---- the roads ---------------------------------------------------------------------------------------------------
OLD="        ac*=1.-.12*exp(-pow((q-lane*.28)/.45,2.))-.12*exp(-pow((q-lane*.72)/.45,2.));"
ch(OLD,OLD+"""
#ifndef LEAN_D
        /* (look pass 5) THE ROAD, USED. Between the tyres' tracks, the dark line of oil that drips from the middle
           of every car, heavier in some stretches; here and there a patch where it was dug up and filled, newer and
           darker or older and paler than the road round it, with a tarred edge; black lines of tar poured along its
           cracks; in town, an iron cover every forty metres or so. And the paint (below) is worn through in places */
        {float fo=near(.3);if(fo>0.){
          float oil=exp(-pow((q-lane*.5)/.26,2.))*smoothstep(.4,.8,vn(vec2(sx*.9,d*3.)+3.))*(.45+.55*vn(vec2(sx*.07,7.)));
          ac*=1.-.3*oil*fo;
          vec2 pq=vec2(sx/9.,d/2.6),pf=fract(pq);float ph=h12(floor(pq)+11.);
          if(ph>.87&&ad<el-.4){vec2 pd=abs(pf-.5)-vec2(.16+.3*fract(ph*7.),.24+.24*fract(ph*13.));float pm=max(pd.x*9.,pd.y*2.6);
            ac=mix(ac,ac*(fract(ph*31.)>.5?1.24:.72),step(pm,0.)*fo);ac*=1.-.5*(1.-smoothstep(0.,.05,abs(pm)))*near(.05);}
          float tk=abs(vn(vec2(sx*.22,d*.5)+vec2(5.,1.))-.5);ac*=1.-.6*(1.-smoothstep(0.,.012,tk))*step(.55,vn(vec2(sx*.03,2.)))*near(.05);
          if(cls>6.5){float mi=floor(sx/37.),mh=h12(vec2(mi,cls)+2.);
            if(mh>.35){float md=length(vec2(sx-(mi+.5)*37.,ad-med-lane*.5));
              if(md<.37)ac=md<.33?vec3(.046,.045,.047)*(.75+.5*step(.5,fract(md*13.)))*(.8+.4*n3):vec3(.03);}}}}
#endif""")
OLD="if(wht>0.)ac=mix(ac,roadPaint(vec3(.6,.6,.58),wp),wht*(.75+.25*n3));if(yel>0.)ac=mix(ac,roadPaint(vec3(.58,.42,.07),wp),yel*(.75+.25*n3));"
ch(OLD,"float pw=(.75+.25*n3)*(.5+.5*smoothstep(.2,.6,vn(wp*.6+vec2(9.,4.))));if(wht>0.)ac=mix(ac,roadPaint(vec3(.6,.6,.58),wp),wht*pw);if(yel>0.)ac=mix(ac,roadPaint(vec3(.58,.42,.07),wp),yel*pw);")

# =================================================================================================================
# LOOK PASS 7: A SWITCH FOR ALL OF IT, IN SETTINGS
# =================================================================================================================
OLD='<section><h2>Graphics</h2><div class="seg" id="mGfx" role="group" aria-label="Graphics"></div><p class="hint" id="mGfxHint"></p></section>'
ch(OLD,OLD+"""
      <section><h2>Added detail</h2><div class="seg" id="sLook" role="group" aria-label="Added detail"></div><p class="hint" id="sLookHint"></p></section>""")
OLD="v=>{DEVW.hud=v;saveDev();rcHudMark();});rcHudMark();"
ch(OLD,OLD+"rcLookUI();")
