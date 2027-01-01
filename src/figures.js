// Créatures en 3D, sculptées par le calcul (aucun modèle à charger). Un programme par créature, compilé à la demande.
// Chaque élément .fig de la page réserve une place ; la créature est dessinée dedans à chaque image.
const FIG = { crane: 0, masque: 1, capuche: 2, scorpion: 3, goule: 4, scarabee: 5, coeur: 6, chevre: 7, settra: 8 }
const FIG_LIB = `
precision highp float;
uniform vec4 V; uniform float T,H,X,VR; uniform vec3 C;
float D,M,E;
float hh(vec3 p){ p=fract(p*.3183+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float ns(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f);
 return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fb(vec3 p){ return ns(p)*.55+ns(p*2.1+3.)*.28+ns(p*4.3+7.)*.17; }
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float smax(float a,float b,float k){ return -smin(-a,-b,k); }
float ell(vec3 p,vec3 r){ float k=length(p/r); return k*(k-1.)/max(length(p/(r*r)),.0001); }
float cap(vec3 p,vec3 a,vec3 b,float r){ vec3 q=p-a,e=b-a; return length(q-e*clamp(dot(q,e)/dot(e,e),0.,1.))-r; }
float cone(vec3 p,vec3 a,vec3 b,float r,float s){ vec3 q=p-a,e=b-a; float h=clamp(dot(q,e)/dot(e,e),0.,1.); return length(q-e*h)-mix(r,s,h); }
float box(vec3 p,vec3 b,float r){ vec3 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r; }
void U(float d,float m){ if(d<D){D=d;M=m;} }
void EM(float d){ E=min(E,d); U(d,9.); }
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
`
// Matières : 1 os · 2 or · 3 lapis · 4 tissu sombre · 5 chair · 6 noir · 7 poil · 8 rouge · 9 lumière
const FIG_MAP = [
  // crâne (1 : casque de bronze, 2 : os noirci)
  `void map(vec3 p){ if(VR>.5&&VR<1.5) p*=1.14; p.y-=.1; vec3 q=vec3(abs(p.x),p.yz); float j=.05+.04*sin(T*2.3)+H*.16;
  float c=ell(p-vec3(0,.32,-.08),vec3(.62,.6,.7)); c=smin(c,ell(p-vec3(0,-.1,.22),vec3(.4,.38,.4)),.18);
  c=smin(c,ell(q-vec3(.36,-.05,.3),vec3(.17,.1,.2)),.1); c=smin(c,cap(q,vec3(.08,.25,.57),vec3(.42,.27,.4),.06),.09);
  c=smax(c,-ell(q-vec3(.23,.07,.62),vec3(.165,.15,.32)),.05); c=smax(c,-ell(q-vec3(.05,-.17,.66),vec3(.06,.12,.24)),.03);
  c=smax(c,-ell(q-vec3(.52,-.32,.2),vec3(.15,.2,.4)),.08);
  float a=atan(p.x,p.z-.2); float arc=abs(length((p.xz-vec2(0,.2))*vec2(1.05,1.))-.31)-.045; float gr=.022*pow(abs(cos(a*8.)),6.);
  c=min(c,max(max(arc+gr,abs(p.y+.42)-.075),-p.z+.2));
  c+=.012*fb(p*9.)+.02*smoothstep(.03,.0,abs(p.x-.2+.12*sin(p.y*9.)+.05*sin(p.y*23.)))*step(.3,p.y);
  U(c*.8,VR>1.5?6.:1.);
  vec3 w=q; w.y+=j; float m=cap(w,vec3(.43,-.12,-.02),vec3(.38,-.52,.1),.07); m=smin(m,cap(w,vec3(.38,-.52,.1),vec3(.1,-.68,.48),.085),.08); m=smin(m,cap(w,vec3(.1,-.68,.48),vec3(0,-.68,.5),.09),.06);
  m=min(m,max(max(arc+gr,abs(w.y+.555)-.07),-p.z+.2)); U((m+.01*fb(p*9.))*.8,VR>1.5?6.:1.);
  if(VR>.5&&VR<1.5){ float h=abs(ell(p-vec3(0,.36,-.1),vec3(.72,.68,.8)))-.03; h=max(h,-(p.y-.32+.25*p.z*p.z)); h=smin(h,max(length(vec2(length(p.xz-vec2(0,-.1))-.72,p.y-.3))-.05,-9.),.05);
   U(h*.8,2.); U(max(box(p-vec3(0,1.02,-.15),vec3(.035,.22,.62),.03),-(length(p-vec3(0,.36,-.1))-.72))+.02*sin(p.z*50.),8.); }
  EM(length(q-vec3(.225,.07,.4))-.055); }`,
  // masque funéraire (0 : Settra, 1 : momie, 2 : reine)
  `void map(vec3 p){ if(VR<.5) p*=1.3; p.y-=VR<.5?-.22:.12; vec3 q=vec3(abs(p.x),p.yz);
  float f=ell(p-vec3(0,0,.1),vec3(.42,.58,.42)); f=smin(f,ell(p-vec3(0,-.34,.3),vec3(.2,.2,.2)),.15); f=smin(f,ell(q-vec3(.2,-.08,.4),vec3(.14,.14,.1)),.1);
  f=smax(f,-ell(q-vec3(.17,.1,.6),vec3(.13,.07,.14)),.06); f=smin(f,cone(p,vec3(0,.16,.5),vec3(0,-.07,.6),.03,.055),.05); f=smin(f,ell(q-vec3(.05,-.09,.55),vec3(.045,.035,.05)),.04);
  f=smin(f,min(ell(p-vec3(0,-.215,.51),vec3(.12,.026,.05)),ell(p-vec3(0,-.262,.5),vec3(.095,.028,.05))),.03);
  if(VR>.5&&VR<1.5) f+=.025*sin(p.y*34.+p.x*7.+3.*fb(p*3.))*smoothstep(.2,-.2,sin(p.y*3.+1.));
  U(f*.85,2.);
  U(ell(q-vec3(.17,.1,.465),vec3(.105,.045,.05)),6.); U(cap(q,vec3(.06,.215,.51),vec3(.29,.2,.38),.018),3.); U(cap(q,vec3(.25,.09,.42),vec3(.38,.06,.3),.014),3.);
  float n=ell(p-vec3(0,.16,-.12),vec3(.63,.62,.52)); vec3 l=q; l.x-=.5+.16*(-p.y); l.y+=.42; l.z+=.02; n=smin(n,box(l,vec3(.17,.62,.1),.07),.12);
  n=max(n,-(ell(p-vec3(0,-.06,.35),vec3(.44,.52,.5)))); float st=sin(p.y*38.+q.x*9.); n+=.008*st; U(n*.8,st>0.?2.:3.);
  U(max(abs(length((p.xz+vec2(0,.08))*vec2(1.,1.12))-.585)-.03,abs(p.y-.43+.1*q.x)-.05),2.);
  U(cone(p,vec3(0,-.56,.36),vec3(0,-1.02,.46),.075,.1)+.012*sin(p.y*60.),3.);
  U(cone(p,vec3(0,.45,.46),vec3(0,.76+.02*sin(T*1.5),.52),.06,.035),2.); if(VR<1.5) U(ell(p-vec3(0,.78,.53),vec3(.085,.12,.05)),2.); else { vec3 c=p-vec3(0,.45,.46); float cb=ell(c-vec3(0,.16,.06),vec3(.1+.02*sin(c.y*9.),.15,.028))+.006*sin(c.y*95.); cb=smin(cb,cap(c,vec3(0,.2,.07),vec3(0,.3,.09),.03),.05); cb=smin(cb,ell(c-vec3(0,.315,.135),vec3(.038,.026,.066)),.03); U(cb*.8,2.); }
  if(VR<.5){ float k=ell(p-vec3(0,1.,-.12),vec3(.3,.55,.3)); U(max(k,-(p.y-.62)),2.); U(ell(q-vec3(.36,.98,-.12),vec3(.12,.44,.05)),3.); EM(ell(p-vec3(0,1.12,.2),vec3(.09,.09,.04))); }
  U(max(ell(p-vec3(0,-1.02,-.05),vec3(.85,.42,.42)),-9.)+.012*sin(length(p-vec3(0,-.5,.2))*55.),sin(length(p-vec3(0,-.5,.2))*27.5)>0.?2.:3.);
  EM(ell(q-vec3(.17,.1,.5),VR>1.5?vec3(.021,.02,.03):vec3(.03,.026,.03))); if(VR>1.5) U(ell(q-vec3(.17,.143,.475),vec3(.125,.04,.06)),2.); }`,
  // silhouette encapuchonnée (0 : Krohl, 1 : Yasmina)
  `void map(vec3 p){ vec3 q=vec3(abs(p.x),p.yz); float a=atan(p.x,p.z); float fo=.03*sin(a*11.+p.y*3.+sin(p.y*5.))*smoothstep(.5,-.9,p.y)+.03*fb(p*3.+vec3(0,T*.15,0));
  float o=ell(p-vec3(0,.38,-.08),vec3(.5,.62,.56)); o=smin(o,cone(p,vec3(0,.8,-.1),vec3(0,1.05,-.32),.2,.04),.3); o=smin(o,ell(p-vec3(0,-.95,-.1),vec3(1.05,.85,.55)),.35);
  o=smax(o,-ell(p-vec3(0,.28,.52),vec3(.31,.47,.52)),.09); U((o+fo)*.7,4.);
  U(max(abs(length((p.xy-vec2(0,.28))*vec2(1.45,1.))-.49)-.018,abs(p.z-.36+.2*p.y*p.y)-.09)*.7,2.);
  float f=ell(p-vec3(0,.2,.05),vec3(.25,.36,.26)); f=smax(f,-ell(q-vec3(.105,.26,.31),vec3(.085,.07,.12)),.03); f=smax(f,-ell(p-vec3(0,.0,.33),vec3(.11,.02+.03*H,.1)),.02); U(f,VR<.5?1.:5.);
  EM(length(q-vec3(.1,.255,.22))-.03);
  if(VR<.5){ vec3 b=p-vec3(0,-.78+.03*sin(T*1.3),.72); float w=length(b)-.13-.07*fb(b*7.+vec3(0,-T*2.6,0)); EM(w);
   float g=cone(q,vec3(.6,-1.05,.25),vec3(.3,-.92,.6),.13,.07); for(int i=0;i<4;i++){ float k=float(i); g=min(g,cone(q,vec3(.3,-.92,.6),vec3(.13+k*.045,-.94+k*.075,.82-k*.02),.035,.012)); } U(g,1.); } }`,
  // scorpion des tombes
  `void map(vec3 p){ p.y+=.05; p.yz=rot(-.28)*p.yz; p*=1.12; vec3 q=vec3(abs(p.x),p.yz);
  float sg=.02*sin(p.z*26.); float b=ell(p-vec3(0,-.35,-.05),vec3(.4,.22,.62))+sg; b=smin(b,ell(p-vec3(0,-.33,.45),vec3(.27,.16,.24)),.08); U(b*.8,2.);
  U(ell(p-vec3(0,-.19,-.05),vec3(.13,.1,.5))+sg,3.);
  float t=9.; float sw=.12*sin(T*1.1); for(int i=0;i<8;i++){ float k=float(i),a=k*.5; vec3 c=vec3(sw*k*.25,.32-cos(a)*.62,-.5-sin(a)*.5+H*.05*k); t=min(t,ell(p-c,vec3(.17-k*.009,.13,.13))); } U(t,2.);
  vec3 s=vec3(sw*2.,.95,-.28+H*.4); U(cone(p,s,s+vec3(0,-.12,.42),.12,.05),3.); EM(cone(p,s+vec3(0,-.13,.44),s+vec3(0,-.34,.6),.05,.006));
  float op=.09+.07*sin(T*1.9); U(cone(q,vec3(.24,-.35,.42),vec3(.72,-.28,.62),.08,.09),2.); U(cone(q,vec3(.72,-.28,.62),vec3(.8,-.2,.95),.09,.1),2.);
  U(ell(q-vec3(.8,-.14,1.08),vec3(.16,.12,.2)),3.); U(cone(q,vec3(.86,-.13,1.15),vec3(.78+op,-.08,1.5),.09,.012),2.); U(cone(q,vec3(.72,-.13,1.15),vec3(.7-op,-.08,1.45),.07,.012),2.);
  float g=9.; for(int i=0;i<4;i++){ float k=float(i),z=.25-k*.22,st=.05*sin(T*5.+k*2.+step(0.,p.x)*3.); vec3 a=vec3(.3,-.38,z),m=vec3(.78,-.02+st,z*1.7),e=vec3(1.05,-.72+st,z*2.3); g=min(g,min(cone(q,a,m,.055,.045),cone(q,m,e,.045,.01))); } U(g,2.);
  EM(length(q-vec3(.1,-.25,.64))-.04); }`,
  // goule
  `void map(vec3 p){ p.y-=.05; vec3 q=vec3(abs(p.x),p.yz); float op=.1+.05*sin(T*3.)+H*.1;
  float h=ell(p-vec3(0,.22,-.05),vec3(.46,.56,.5)); h=smin(h,ell(p-vec3(0,-.22,.2),vec3(.33,.36,.34)),.2); h=smin(h,cap(q,vec3(.08,.2,.45),vec3(.36,.3,.3),.05),.08); h=smin(h,ell(q-vec3(.29,-.02,.32),vec3(.12,.08,.12)),.09);
  h=smax(h,-ell(q-vec3(.19,.09,.52),vec3(.135,.1,.2)),.05); h=smax(h,-ell(q-vec3(.04,-.08,.56),vec3(.035,.05,.1)),.03); h=smax(h,-ell(p-vec3(0,-.33,.5),vec3(.25,op,.32)),.05);
  h=smin(h,max(cone(q,vec3(.38,.16,-.08),vec3(1.,.5+.03*sin(T*2.),-.25),.17,.015),ell(q-vec3(.65,.3,-.1),vec3(.7,.4,.09))),.08); h=smin(h,cone(p,vec3(0,-.45,-.1),vec3(0,-1.3,-.2),.2,.45),.2);
  h+=.022*fb(p*7.)+.01*sin(p.y*42.+q.x*14.)*smoothstep(.35,.6,p.y); U(h*.75,5.);
  U(ell(p-vec3(0,-.33,.2),vec3(.24,op,.2)),8.);
  float a=q.x; float k=floor(clamp(a/.075,0.,2.)); float x=a-(k+.5)*.075; vec3 t=vec3(x,p.y,p.z-.47+a*a*1.4); float len=.13-.02*k;
  U(cone(t,vec3(0,-.33+op*.85,0),vec3(0,-.33+op*.85-len,.02),.03,.004),1.); U(cone(t,vec3(0,-.33-op*.9,-.02),vec3(0,-.33-op*.9+len*.8,0),.028,.004),1.);
  EM(length(q-vec3(.18,.09,.38))-.05); }`,
  // scarabée
  `void map(vec3 p){ p.yz=rot(-.95)*p.yz; p.z+=.15; vec3 q=vec3(abs(p.x),p.yz); float ou=.05+.05*sin(T*9.)*H;
  float s=ell(q-vec3(ou,0,-.15),vec3(.5,.34,.68)); s=smax(s,-(length(vec2(q.x,p.y-.36))-.03),.03)+.008*sin(q.x*50.)*step(0.,p.y); U(s*.85,3.);
  U(ell(p-vec3(0,.0,.52),vec3(.4,.24,.2)),2.); U(ell(p-vec3(0,-.02,.74),vec3(.22,.14,.16)),3.); U(cone(q,vec3(.08,0,.84),vec3(.16,.05,1.05),.05,.012),2.);
  float g=9.; for(int i=0;i<3;i++){ float k=float(i)-1.,st=.05*sin(T*6.+k*2.+step(0.,p.x)*3.); vec3 a=vec3(.36,-.08,.2-k*-.28),m=vec3(.8,.12+st,.2+k*.5),e=vec3(.98,-.2,.3+k*.85); g=min(g,min(cone(q,a,m,.055,.045),cone(q,m,e,.045,.012))); } U(g,2.);
  EM(length(p-vec3(0,.05,1.24))-.17); }`,
  // cœur (0 : or, 1 : pris dans le feu vert)
  `void map(vec3 p){ float b=pow(max(sin(T*3.4),0.),9.)+.6*pow(max(sin(T*3.4-.7),0.),9.); p/=1.+.075*b; p.y+=.12;
  float h=ell(p-vec3(.06,-.12,0),vec3(.5,.62,.44)); h=smin(h,ell(p-vec3(.3,.22,.02),vec3(.32,.3,.3)),.2); h=smin(h,ell(p-vec3(-.28,.2,.04),vec3(.34,.33,.3)),.2); h=smin(h,cone(p,vec3(.1,-.4,.05),vec3(.2,-.74,.08),.25,.05),.2);
  h=smin(h,cap(p,vec3(.02,.35,0),vec3(-.02,.72,-.05),.13),.1); h=smin(h,cap(p,vec3(-.02,.72,-.05),vec3(.32,.82,-.1),.11),.08); h=smin(h,cap(p,vec3(-.3,.4,0),vec3(-.36,.76,.0),.085),.07);
  float v=abs(fb(p*2.1+4.)-.5); float vf=abs(fb(p*4.7+9.)-.5); h-=.026*smoothstep(.045,.0,v)+.01*smoothstep(.03,.0,vf); U(h*.75,v<.0045?9.:8.); E=min(E,max(h,.0)+.1);
  if(VR>.5) E=min(E,abs(length(p.xz)-.62-.12*sin(p.y*4.-T*3.))+.13*fb(p*4.-vec3(0,T*2.,0))+abs(p.y)*.12+.03); }`,
  // Volkmar, la chèvre (1 : anneau royal au cou)
  `void map(vec3 p){ p.y-=.02; vec3 q=vec3(abs(p.x),p.yz); float mj=.03*sin(T*3.)*step(0.,sin(T*.6));
  float h=ell(p-vec3(0,.22,-.02),vec3(.34,.36,.4)); h=smin(h,cone(p,vec3(0,.12,.15),vec3(0,-.3,.55),.26,.17),.12); h=smin(h,ell(p-vec3(0,-.36,.6),vec3(.17,.13,.14)),.08);
  h=smin(h,cap(p,vec3(mj,-.34,.3),vec3(mj*2.,-.47,.55),.1),.06); h=smax(h,-ell(p-vec3(mj,-.43,.72),vec3(.13,.012,.12)),.02); h=smin(h,cone(p,vec3(0,.05,-.25),vec3(0,-1.3,-.35),.32,.55),.2);
  h+=.03*fb(vec3(p.x*16.,p.y*5.,p.z*9.)); U(h*.75,7.);
  U(max(cone(q,vec3(.28,.24,-.08),vec3(.8,.08+.04*sin(T*2.2),-.02),.13,.04),ell(q-vec3(.52,.16,-.05),vec3(.4,.16,.06))),7.);
  float r=9.; vec3 a=vec3(.13,.48,-.02); for(int i=0;i<7;i++){ float k=float(i); vec3 n=vec3(.13+.045*k,.48+.52*sin(k*.27+.27),-.02-.62*(1.-cos(k*.27+.27))); r=min(r,cone(q,a,n,.095-.011*k,.085-.011*k)); a=n; } U(r+.008*sin(p.y*70.+p.z*40.),6.);
  U(cone(p,vec3(mj,-.5,.5),vec3(mj,-.92,.44),.09,.01)+.02*fb(p*18.),1.); U(ell(q-vec3(.06,-.32,.735),vec3(.035,.022,.03)),6.);
  float e=length(q-vec3(.255,.17,.2))-.085; U(e,2.); U(max(e-.006,max(abs(p.y-.17)-.018,-(q.z-.2))),6.);
  if(VR>.5){ U(length(vec2(length((p-vec3(0,-.78,-.32)).xz)-.56,p.y+.78))-.045,2.); EM(ell(p-vec3(0,-.92,.3),vec3(.11,.11,.05))); } }`,
  // Settra : masque d'or brisé, crâne dessous, disque solaire entre deux cornes
  `void map(vec3 p){ p*=1.34; p.y+=.3; vec3 q=vec3(abs(p.x),p.yz); float nz=fb(p*5.);
  float s=ell(p-vec3(0,.1,-.02),vec3(.4,.5,.46)); s=smin(s,ell(q-vec3(.25,-.06,.27),vec3(.1,.07,.1)),.07); s=smin(s,cap(q,vec3(.27,-.15,.12),vec3(.09,-.44,.36),.07),.08);
  s=smax(s,-ell(q-vec3(.165,.08,.47),vec3(.105,.085,.17)),.04); s=smax(s,-ell(p-vec3(0,-.08,.5),vec3(.045,.08,.12)),.02); s=smax(s,-ell(q-vec3(.3,-.25,.3),vec3(.08,.13,.2)),.05);
  float tt=max(abs(p.y+.27)-.075,abs(p.x)-.17); s=min(s,max(length(vec2(p.x*.8,p.z-.16))-.245+.014*abs(sin(p.x*48.)),tt)); U((s+.018*nz)*.75,1.);
  float f=ell(p-vec3(0,0,.1),vec3(.405,.6,.43)); f=smin(f,ell(p-vec3(0,-.4,.34),vec3(.14,.15,.15)),.13); f=smin(f,ell(q-vec3(.25,-.03,.37),vec3(.11,.055,.11)),.07);
  f=smax(f,-ell(q-vec3(.27,-.24,.52),vec3(.1,.17,.13)),.1); f=smin(f,cap(q,vec3(.05,.17,.545),vec3(.3,.255,.37),.034),.045);
  f=smin(f,cone(p,vec3(0,.17,.53),vec3(0,-.08,.6),.02,.036),.045); f=smin(f,ell(q-vec3(.043,-.1,.565),vec3(.036,.028,.045)),.03);
  f=smin(f,cap(q,vec3(0,-.235,.535),vec3(.115,-.262,.475),.02),.025); f=smin(f,cap(q,vec3(0,-.285,.53),vec3(.08,-.29,.495),.022),.025); f=smax(f,-cap(q,vec3(0,-.259,.57),vec3(.13,-.28,.49),.009),.012);
  vec3 o=q-vec3(.17,.085,.5); o.y-=.16*o.x; float eh=ell(o,vec3(.125,.05,.24));
  float cr=abs(ns(p*4.2+2.)-.5); f+=.012*smoothstep(.035,.0,cr);
  float br=dot(p-vec3(.13,-.02,0),normalize(vec3(-.95,-.42,.0)))+.16*(ns(p*6.)-.5)+.07*(ns(p*15.)-.5); f=max(max(abs(f)-.022,-br),-eh); f=min(f,max(max(abs(eh)-.014,abs(ell(p-vec3(0,0,.1),vec3(.405,.6,.43)))-.05),-br)); U(f*.7,2.);
  float n=ell(p-vec3(0,.16,-.12),vec3(.6,.6,.5)); vec3 l=q; l.x-=.47+.2*(-p.y); l.y+=.5; n=smin(n,box(l,vec3(.15,.72,.09),.06),.13);
  n=max(n,-(ell(p-vec3(0,-.06,.35),vec3(.425,.53,.5)))); float st=sin(p.y*66.+q.x*16.); n+=.007*st+.02*nz; U(n*.7,st>-.2?10.:2.);
  float bd=length((p.xz+vec2(0,.08))*vec2(1.,1.12)); U(max(abs(bd-.575)-.03,abs(p.y-.43+.1*q.x)-.055+.008*sin(atan(p.x,p.z)*44.)),2.);
  U(cone(p,vec3(0,-.55,.4),vec3(0,-1.,.5),.055,.075)+.012*sin(p.y*70.+p.x*30.),2.);
  vec3 c=p-vec3(0,.45,.46); float cb=ell(c-vec3(0,.15,.04),vec3(.105+.02*sin(c.y*9.),.15,.026)); cb+=.006*sin(c.y*95.); cb=smin(cb,cap(c,vec3(0,.2,.05),vec3(0,.3,.07),.03),.05); cb=smin(cb,ell(c-vec3(0,.315,.115),vec3(.038,.026,.066)),.03); U(cb*.8,2.); U(length(vec3(abs(c.x)-.03,c.yz-vec2(.325,.125)))-.009,9.);
  vec3 d=p-vec3(0,1.13,.0); float dr=length(d.xy); U(max(dr-.3,abs(d.z)-.035)+.008*sin(dr*80.),2.); U(max(abs(dr-.3)-.028,abs(d.z)-.055),2.); 
  float an=atan(d.y,d.x); U(max(abs(dr-.17)-.05,abs(d.z)-.045)+.016*sin(an*12.),2.); EM(length(d*vec3(1,1,.7))-.075);
  vec3 h=q-vec3(0,1.16,-.01); float ha=atan(h.y,h.x); float hr=length(h.xy*vec2(1.,.92))-.44; float ht=.085*smoothstep(1.35,-.9,ha)+.008; U(max((length(vec2(hr,h.z))-ht)*.7,ha-1.32),1.);
  U(ell(p-vec3(0,.68,-.04),vec3(.3,.16,.28))+.01*sin(atan(p.x,p.z)*26.),2.);
  float w=length(p-vec3(0,-.45,.1)); float cl=ell(p-vec3(0,-1.06,-.05),vec3(.98,.46,.44)); cl+=.014*sin(w*62.)+.008*sin(atan(p.x,-p.y)*60.); U(cl*.75,sin(w*31.)>.35?10.:2.);
  EM(length(q-vec3(.165,.08,.4))-.03); }`,
]
const FIG_MAIN = `
float df(vec3 p){ D=9.;M=0.;E=9.; map(p); return D; }
vec3 env(vec3 r){ float h=r.y*.5+.5; vec3 c=mix(vec3(.05,.03,.04),vec3(.5,.38,.28),smoothstep(.35,.9,h)); c+=vec3(1.5,1.15,.7)*smoothstep(.12,.0,abs(r.y-.32+.12*r.x))*.8; c+=C*.9*smoothstep(.55,1.,-r.x*sign(r.z+.3)); return c; }
void main(){
 vec2 u=(gl_FragCoord.xy-V.xy-.5*V.zw)/V.w; vec3 ro=vec3(0,.05,4.3),rd=normalize(vec3(u*1.02,-1.85)); ro.z-=H*.7;
 float a=.42*sin(T*.55)+H*.3*sin(T*40.),b=.06*sin(T*.8); mat2 ma=rot(a),mb=rot(b); ro.yz=mb*ro.yz; rd.yz=mb*rd.yz; ro.xz=ma*ro.xz; rd.xz=ma*rd.xz;
 float t=2.2,gl=0.; bool hit=false; for(int i=0;i<76;i++){ float d=df(ro+rd*t); gl+=.0022/(E*E+.006)*min(max(d,.012),.12); if(d<.0025){hit=true;break;} t+=d*.86; if(t>6.6)break; }
 vec3 col=vec3(0); float al=0.;
 if(hit){ vec3 p=ro+rd*t; df(p); float m=M; vec2 e=vec2(1,-1)*.0022; vec3 n=normalize(e.xyy*df(p+e.xyy)+e.yyx*df(p+e.yyx)+e.yxy*df(p+e.yxy)+e.xxx*df(p+e.xxx));
  float ao=0.; for(int i=1;i<4;i++){ float k=float(i)*.09; ao+=(k-df(p+n*k))/k; } ao=clamp(1.-ao*.3,0.,1.);
  vec3 L=normalize(vec3(-.55,.75,.75)); L.xz=ma*L.xz; float sh=1.; float s=.05; for(int i=0;i<12;i++){ float d=df(p+n*.01+L*s); sh=min(sh,9.*d/s); s+=clamp(d,.03,.2); } sh=clamp(sh,0.,1.);
  float gr=fb(p*6.); vec3 al0=m<1.5?vec3(.78,.68,.5)*(.55+.65*gr):m<2.5?vec3(1.,.66,.24):m<3.5?vec3(.04,.13,.42):m<4.5?vec3(.075,.05,.085):m<5.5?vec3(.36,.38,.27)*(.55+.8*gr):m<6.5?vec3(.055,.05,.06):m<7.5?vec3(.62,.56,.48)*(.45+.9*fb(vec3(p.x*20.,p.y*6.,p.z*12.))):mix(vec3(.3,.012,.02),vec3(.5,.09,.07),gr)*(.5+.8*gr);
  if(VR>.5&&VR<1.5&&m>1.5&&m<2.5) al0=mix(al0,vec3(.2,.34,.27),smoothstep(.4,.75,gr)*.6);
  float us=0.; if(VR>1.5){ us=smoothstep(.3,.75,fb(p*4.+9.)); n=normalize(n+.3*(vec3(ns(p*26.),ns(p*26.+5.),ns(p*26.+9.))-.5)); if(m>1.5&&m<2.5) al0=mix(vec3(.82,.46,.12),vec3(.2,.1,.045),clamp(us*.8+(1.-ao)*.9,0.,1.)); if(m>9.5) al0=vec3(.035,.1,.15)*(.5+gr); if(m>2.5&&m<3.5) al0=vec3(.02,.06,.17)*(.5+gr); if(m<1.5&&VR>2.5) al0*=vec3(.62,.55,.45); }
  float df0=max(dot(n,L),0.)*sh; vec3 r=reflect(rd,n); float sp=pow(max(dot(r,L),0.),m>1.5&&m<3.5?38.:m>7.5?46.:14.)*sh; float fr=pow(1.-max(dot(n,-rd),0.),3.);
  col=al0*(vec3(1.35,1.08,.8)*df0*1.5+vec3(.17,.15,.22)*ao+C*.28*ao*max(-n.y*.5+.5,0.)); 
  if(m>1.5&&m<3.5) col=col*.55+al0*env(r)*1.35*ao*(1.-.6*us)+vec3(1.,.85,.6)*sp*(1.1-.9*us); else col+=vec3(1.,.85,.65)*sp*(m>7.5?.8:m>5.5&&m<6.5?.5:.14);
  col+=C*fr*1.15*(.35+.65*ao); if(m>8.5&&m<9.5) col=C*1.5+vec3(.6); 
  col+=C*.05/(E*E+.05)*ao*.35; al=1.; col=mix(col,vec3(2.2,1.9,1.5),H*H*.55);
  float q=fb(p*3.6)+.18*(p.y*.4); float cut=X*1.12-.06; if(X>0.){ if(q<cut){ al=0.; col=vec3(0); } else col+=vec3(2.6,1.05,.25)*smoothstep(.07,.0,q-cut); } }
 float fade=1.-smoothstep(.0,.85,X); vec3 g=C*gl*fade*smoothstep(.5,.36,length(u)); col=col/(1.+col*.32)*1.12; col=pow(max(col,0.),vec3(.82))*al; col+=g; 
 float bas=smoothstep(-.5,-.36,u.y); al=max(al,min(max(g.r,max(g.g,g.b)),1.)*.55); gl_FragColor=vec4(col,al)*bas; }`

const Figures = (() => {
  let gl, cv, buf, scale = 1, slow = 0, last = 0; const progs = {}
  const GLOW = { crane: ['1,.22,.08', '1,.45,.1', '.25,1,.4'], masque: ['1,.62,.2', '.3,1,.45', '.45,.75,1'], capuche: ['.25,1,.4', '1,.62,.25'], scorpion: ['1,.4,.1'], goule: ['1,.85,.2'], scarabee: ['1,.68,.2'], coeur: ['1,.5,.16', '.25,1,.4'], chevre: ['1,.65,.3', '1,.7,.25'], settra: ['.1,.95,.8'] }
  const build = k => {
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(k, gl.getShaderInfoLog(o)); return o }
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FIG_LIB + FIG_MAP[FIG[k]] + FIG_MAIN))
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); const u = {}; ['V', 'T', 'H', 'X', 'VR', 'C'].forEach(n => { u[n] = gl.getUniformLocation(p, n) }); return { p, u }
  }
  const init = c => {
    cv = c; gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) return
    buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    gl.enable(gl.SCISSOR_TEST); addEventListener('resize', size); size(); requestAnimationFrame(loop)
    // On prépare les programmes un par un pendant le menu, pour ne rien figer en pleine scène
    Object.keys(FIG).forEach((k, i) => setTimeout(() => { progs[k] ||= build(k) }, 900 + i * 260))
  }
  const size = () => { cv.width = innerWidth * scale; cv.height = innerHeight * scale }
  const ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x) }
  const loop = () => {
    const t = performance.now() / 1000, dt = t - last; last = t; requestAnimationFrame(loop)
    const els = document.querySelectorAll(document.body.classList.contains('lance') ? '#jet .fig' : document.body.classList.contains('sansfig') ? '#scene .fig:not(.portrait)' : '#scene .fig')
    slow = els.length && dt > .034 ? slow + 1 : Math.max(0, slow - .5); if (slow > 45 && scale > .4) { scale *= .8; slow = 0; size() }
    gl.scissor(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT)
    const now = Date.now()
    els.forEach((el, i) => {
      const k = el.dataset.k, v = +el.dataset.v || 0, r = el.getBoundingClientRect(), hit = +el.dataset.hit || 0, since = (now - hit) / 1000
      const X = el.dataset.mort ? ease((since - .15) / 1.7) : 1 - ease((now - (+el.dataset.ne || 0)) / 1500 - .35)
      if (X >= 1 || !r.width) return
      const pr = progs[k] ||= build(k); gl.useProgram(pr.p)
      const b = [r.left * scale, (innerHeight - r.bottom) * scale, r.width * scale, r.height * scale]
      gl.viewport(...b); gl.scissor(...b); gl.uniform4f(pr.u.V, ...b); gl.uniform1f(pr.u.T, t + i * 1.7); gl.uniform1f(pr.u.H, Math.max(0, 1 - since / .55)); gl.uniform1f(pr.u.X, X); gl.uniform1f(pr.u.VR, v)
      gl.uniform3f(pr.u.C, ...(GLOW[k][v] || GLOW[k][0]).split(',').map(Number)); gl.drawArrays(gl.TRIANGLES, 0, 3)
    })
  }
  return { init }
})()

// Impacts : estafilade et chiffre qui jaillit, au-dessus de tout
const Fx = (() => {
  const pop = (r, cls, txt) => { const e = document.createElement('div'); e.className = cls; e.textContent = txt || ''; e.style.left = r.left + r.width / 2 + 'px'; e.style.top = r.top + r.height * .42 + 'px'; $('#fx').append(e); setTimeout(() => e.remove(), 1500) }
  return {
    coup: (el, n) => { if (!el) return; const r = el.getBoundingClientRect(); pop(r, 'taillade'); pop(r, 'taillade deux'); pop(r, 'degats', '−' + n) },
    plaie: (el, n) => { if (el) pop(el.getBoundingClientRect(), 'degats plaie', '−' + n) },
  }
})()
