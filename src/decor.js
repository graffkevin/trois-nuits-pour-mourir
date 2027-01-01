// Décors animés : un seul shader, trois familles de lieux, plus des particules.
// 0 ville (0 Altdorf, 1 pyramide de lumière, 2 village de Bretonnie) · 1 désert (0 éclipse, 1 jour, 2 nuit, 3 pyramide noire) · 2 salle (0 crypte, 1 or, 2 noire)
const FRAG = `
precision highp float;
uniform vec2 R; uniform float T, K; uniform vec2 A, B, O; uniform float D, W; uniform vec4 F;
float h1(float n){ return fract(sin(n*127.1)*43758.5453); }
float h2(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*ns(p); p=p*2.03+vec2(17.,9.); a*=.5; } return s; }
float stars(vec2 p){ vec2 g=floor(p*70.),f=fract(p*70.)-.5; float r=h2(g);
  return step(.965,r)*smoothstep(.22,.0,length(f))*(.5+.5*sin(T*(1.+r*3.)+r*90.)); }

// Pyramide à deux faces : renvoie la couleur, w = présence
vec4 pyr(vec2 p,vec2 c,float s,vec3 lit,vec3 sha){
  vec2 q=(p-c)/s; float y=q.y; float w=(1.-y)*1.25;
  if(y<0.||y>1.||abs(q.x)>w) return vec4(0);
  float edge=-.28*(1.-y);
  float l=step(edge,q.x);
  float row=y*26.; float br=smoothstep(.0,.12,fract(row))*.18+.82;
  br*=.86+.14*step(.06,fract(q.x*11.+floor(row)*.5));
  return vec4(mix(sha,lit,l)*br*(.75+.4*fbm(q*7.)),1.);
}

vec3 desert(vec2 p,float v){
  vec3 lo,hi,sl,sd,glow; vec2 sun; float night=0.;
  if(v<.5){ lo=vec3(.62,.17,.05); hi=vec3(.045,.015,.04); sl=vec3(.55,.2,.07); sd=vec3(.09,.025,.03); glow=vec3(1.,.5,.16); sun=vec2(0.,.2); night=.6; }
  else if(v<1.5){ lo=vec3(.95,.62,.3); hi=vec3(.16,.26,.4); sl=vec3(.86,.53,.24); sd=vec3(.34,.16,.09); glow=vec3(1.,.8,.45); sun=vec2(.48,.2); }
  else if(v<2.5){ lo=vec3(.16,.23,.36); hi=vec3(.012,.018,.055); sl=vec3(.3,.34,.42); sd=vec3(.035,.045,.09); glow=vec3(.65,.75,1.); sun=vec2(-.5,.3); night=1.; }
  else { lo=vec3(.07,.24,.13); hi=vec3(.01,.012,.03); sl=vec3(.1,.18,.13); sd=vec3(.01,.025,.025); glow=vec3(.25,1.,.45); sun=vec2(0.,.33); night=1.; }
  float y=p.y+.18;
  vec3 c=mix(lo,hi,smoothstep(-.05,.62,y));
  c+=stars(p+vec2(T*.0012,0.))*night*smoothstep(.05,.4,y);
  vec2 d=p-sun; float r=length(d);
  if(v<.5){ // soleil noir
    vec2 dir=d/max(r,.001); float ray=fbm(dir*3.5+vec2(T*.1,20.))*.6+fbm(dir*9.+vec2(40.,T*.16))*.4;
    c+=glow*(.055/(abs(r-.17)+.028))*(.35+ray)*smoothstep(.12,.17,r);
    c+=glow*.35*exp(-r*3.)*ray;
    c=mix(c,vec3(.008,.002,.008),smoothstep(.172,.165,r));
  } else if(v<1.5){ c+=glow*(smoothstep(.07,.06,r)+.35*exp(-r*4.)); }
  else if(v<2.5){ float m=smoothstep(.075,.071,r); c=mix(c,glow*(.6+.5*fbm(d*28.)),m); c+=glow*.22*exp(-r*6.);
    float g=length(p-vec2(-.24,.38)); c=mix(c,vec3(.35,.95,.4)*(.5+.6*fbm(p*40.)),smoothstep(.028,.025,g)); c+=vec3(.1,.5,.15)*exp(-g*16.)*.5; }
  else { float an=r*7.-T*.3; float sp=fbm(mat2(cos(an),-sin(an),sin(an),cos(an))*d*7.+20.); c+=glow*sp*sp*.95*exp(-r*2.6);
    c+=vec3(.7,1.,.8)*step(.985,ns(vec2(T*7.,1.)))*sp*exp(-r*3.)*.9; }
  vec4 q;
  if(v>2.5){
    q=pyr(p,vec2(0.,-.2),.53,vec3(.035,.06,.05),vec3(.006,.009,.014)); 
    if(q.w>.5){ c=q.rgb; float seam=smoothstep(.012,.0,abs(p.x+.28*(.33-p.y)*.99)); c+=glow*seam*.3*(.6+.4*sin(T*1.7)); 
      vec2 g=vec2(p.x*34.,p.y*34.); float gl=step(.9,h2(floor(g)))*smoothstep(.4,.1,abs(fract(g.x)-.5))*smoothstep(.45,.2,abs(fract(g.y)-.5)); c+=glow*gl*(.25+.35*sin(T*1.3+h2(floor(g))*40.)); }
    c+=glow*exp(-abs(p.x)*(55.-10.*sin(T*3.)))*smoothstep(.32,.36,p.y)*(.7+.3*ns(vec2(T*5.,p.y*9.)));
  } else {
    float px=p.x+sin(T*.03)*.02;
    q=pyr(vec2(px,p.y),vec2(.62,-.15),.2,mix(sl,lo,.55),mix(sd,lo,.5)); if(q.w>.5)c=q.rgb;
    q=pyr(vec2(px,p.y),vec2(-.72,-.16),.27,mix(sl,lo,.4),mix(sd,lo,.35)); if(q.w>.5)c=q.rgb;
    if(v>1.5){ q=pyr(vec2(px,p.y),vec2(.27,-.17),.32,sl*.95,sd*1.3); if(q.w>.5)c=q.rgb;
      q=pyr(vec2(px,p.y),vec2(-.33,-.16),.17,sl*.8,sd*1.6); if(q.w>.5)c=q.rgb; }
    if(v<.5){ q=pyr(vec2(px,p.y),vec2(.34,-.18),.15,sl*.7,sd*1.2); if(q.w>.5)c=q.rgb; }
  }
  c=mix(c,lo,.55*exp(-abs(p.y+.15)*16.)*(.6+.6*fbm(vec2(p.x*3.-T*.12,p.y*7.))));
  for(int i=0;i<4;i++){ float f=float(i);
    float x=p.x*(1.5-f*.25)+f*7.3+T*.006*(f+1.);
    float hgt=-.17-f*.085+.075*(ns(vec2(x*1.7,f))-.5)+.03*sin(x*2.3+f);
    if(p.y<hgt){ float dd=hgt-p.y; float sl2=ns(vec2(x*1.7+.12,f))-ns(vec2(x*1.7-.12,f));
      float rip=.5+.5*sin((p.y*150.+x*16.+fbm(p*8.)*9.)*(1.-f*.14));
      vec3 dc=mix(sd,sl,smoothstep(-.28,.32,sl2+.13-dd*.9)); dc*=.86+.16*rip; 
      dc=mix(dc,lo,.4*(1.-f*.3)); dc+=sl*.35*smoothstep(.007,.0,dd); c=dc*(1.-f*.13); } }
  float dust=fbm(vec2(p.x*2.2-T*.32,p.y*8.+T*.05)); c+=sl*smoothstep(.52,.9,dust)*smoothstep(.12,-.32,p.y)*(v>.5&&v<1.5?.8:.35);
  return c;
}

vec4 maison(float x,float y,float s,float k,float haze){ // rgb + présence ; une rangée de façades
  float i=floor(x*s),f=fract(x*s)-.5; float r=h1(i+k*31.),r2=h1(i*1.7+k*13.),r3=h1(i*3.1+k*7.);
  float mur=.07+.12*r; float toit=mur+(.5-abs(f))*(.22+.2*r2); float tour=step(.74,r3); 
  float w=.17; if(tour>.5){ float flc=abs(f)-w; toit=max(toit*.8,flc<0.?mur+.19+(w-abs(f))*(1.1+r2):0.); }
  float ch=step(abs(f-.24),.035)*step(r3,.7); toit=max(toit,ch*(mur+.19));
  if(y>toit) return vec4(0);
  vec3 c=mix(vec3(.028,.022,.036),vec3(.05,.034,.036),r); float mt=tour>.5&&abs(f)<w?mur+.17:mur;
  if(y<mt){ float bm=min(min(abs(fract(y*17.)-.5),abs(fract(f*5.+.5)-.5)*1.2),abs(fract(f*5.+y*17.)-.5)*1.4); c=mix(c*.55,c*1.55,smoothstep(.02,.09,bm));
    vec2 g=vec2((f+.5)*6.,y*20.); vec2 id=floor(g),q=fract(g)-.5; float on=step(.6,h2(id+vec2(i*7.,k*3.)))*step(abs(f),.42);
    float ar=max(abs(q.x)-.2,max(q.y-.1-.22*sqrt(max(0.,1.-q.x*q.x*25.)),-q.y-.32)); float win=smoothstep(.03,.0,ar)*step(g.y,mt*20.-.4)*step(1.,g.y);
    float cr=step(.03,abs(q.x))*step(.025,abs(q.y+.05)); float fl=.75+.25*sin(T*(1.5+h2(id)*4.)+h2(id+i)*50.);
    c+=vec3(1.,.5,.15)*on*(win*cr*fl*1.05+.10*exp(-length(q)*4.)*fl); }
  else c*=.75+.45*step(.35,fract(y*85.+.5*floor(x*s*14.)));
  c+=vec3(.16,.15,.2)*smoothstep(.008,.0,toit-y);
  return vec4(mix(c,vec3(.15,.11,.19),haze),1.);
}
vec3 cite(vec2 p,float v,float ec){
  vec3 lo=vec3(.36,.22,.3),hi=vec3(.018,.026,.075);
  vec3 c=mix(lo,hi,smoothstep(-.25,.4,p.y)); c+=stars(p)*.7*smoothstep(.08,.4,p.y);
  float m=length(p-vec2(.5,.27)); float g=length(p-vec2(.3,.37));
  float n1=fbm(vec2(p.x*1.8-T*.022,p.y*4.2)); float cl=smoothstep(.42,.8,n1); float n2=fbm(vec2(p.x*1.8-T*.022+.09,p.y*4.2+.12));
  c=mix(c,vec3(1.,.94,.8)*(.6+.55*fbm(p*22.)),smoothstep(.085,.081,m)); c+=vec3(.75,.66,.5)*.3*exp(-m*5.);
  c=mix(c,vec3(.4,1.,.4)*(.5+.6*fbm(p*36.)),smoothstep(.03,.027,g)); c+=vec3(.15,.7,.22)*.4*exp(-g*12.);
  vec3 cc=vec3(.085,.075,.13)+vec3(.5,.42,.34)*max(n1-n2,0.)*3.*exp(-m*2.2)+vec3(.12,.6,.2)*max(n1-n2,0.)*2.*exp(-g*5.); cc+=ec*vec3(.5,.55,.85)*(.35+n1);
  c=mix(c,cc,cl*.82); c+=ec*vec3(.16,.18,.3);
  if(v>.5){ vec2 q=(p-vec2(0.,-.3))/.62; float w=(1.-q.y)*.92; float ins=step(0.,q.y)*step(abs(q.x),w)*step(q.y,1.);
    float e=q.y>1.?length(q-vec2(0.,1.)):q.y<0.?9.:abs(abs(q.x)-w)*.74;
    vec3 gd=vec3(1.,.8,.4); float sh=fbm(vec2(q.x*5.,q.y*9.-T*.35));
    c=mix(c,gd*(.1+.55*sh*sh),ins*.75); c+=gd*.018/(e+.016); c+=gd*.008/(abs(q.x+.28*(1.-q.y))+.02)*ins; c+=gd*ins*.25*smoothstep(.47,.5,abs(fract(q.y*9.-T*.12)-.5));
    float hal=length(p-vec2(0.,.32)); c+=gd*.5*exp(-hal*7.)*(.8+.2*sin(T*2.)); c+=gd*.2*smoothstep(.6,.0,hal)*pow(fbm(vec2(atan(p.x,abs(p.y-.32)+.001)*5.,T*.2)),2.)*2.; }
  else { // cathédrale de Sigmar
    vec2 q=p-vec2(.7,-.3); float ax=abs(q.x); float h=ax<.05?.5+(.05-ax)*3.4:0.; float fx=abs(ax-.115); h=max(h,fx<.028?.36+(.028-fx)*4.:0.); h=max(h,ax<.16?.24+(.16-ax)*.35:0.); 
    if(q.y<h){ vec3 k=vec3(.06,.045,.075)*(.8+.4*step(.1,fract(q.y*46.))); k+=vec3(.16,.14,.2)*smoothstep(.007,.0,h-q.y); 
      float rr=length(q-vec2(0.,.3)); float an=atan(q.x,q.y-.3); float ro=smoothstep(.036,.032,rr); k+=vec3(1.,.55,.18)*ro*(.35+.65*step(.25,abs(sin(an*6.))))*step(.007,abs(rr-.017))*1.15; k+=vec3(1.,.5,.15)*.13*exp(-rr*20.);
      float lx=abs(fract(q.x*22.)-.5); k+=vec3(1.,.5,.16)*step(lx,.16)*step(ax,.135)*step(.09,q.y)*step(q.y,.2+.012*cos(lx*9.))*.55*step(.3,h1(floor(q.x*22.))); c=k; } }
  for(int i=0;i<3;i++){ float f=float(i); float x=p.x+f*3.7+T*.0028*(f+1.); vec4 h=maison(x,p.y+.3+f*.045,5.6-f*1.05,f,.62-f*.26); h.rgb+=ec*.05*h.w; if(h.w>.5)c=h.rgb;
    c=mix(c,vec3(.3,.2,.27),.34*fbm(vec2(p.x*2.6+f*4.-T*.045,p.y*6.))*smoothstep(.14,-.24,p.y)); }
  return c;
}
vec3 city(vec2 p,float v){
  float k=floor(T*.16); float ec=step(.62,h1(k))*exp(-fract(T*.16)*16.)*(.6+.4*sin(T*70.)); vec3 c;
  float eau=-.335; 
  if(p.y>eau) c=cite(p,v,ec);
  else { float d=eau-p.y; float o=(ns(vec2(p.x*9.+T*.3,d*95.-T*1.1))-.5)*(.012+d*.16)+(ns(vec2(p.x*34.,d*190.+T*1.9))-.5)*.01; c=cite(vec2(p.x+o,eau+d*1.55+abs(o)*.4),v,ec)*vec3(.6,.64,.78)*(.8-d*1.6); c+=vec3(.35,.3,.36)*smoothstep(.77,.95,ns(vec2(p.x*22.+T*.4,d*150.-T*1.4)))*.22; c=mix(c,vec3(.012,.012,.02),smoothstep(.006,.0,d)*.8); }
  c=c*1.3+c*c*.5;
  if(ec>.02){ float bx=(h1(k+3.)-.5)*1.2; float y=.5-p.y; float zz=bx+(fbm(vec2(y*5.,k))-.5)*.35+(fbm(vec2(y*19.,k+9.))-.5)*.07; c+=vec3(.75,.8,1.)*ec*.0035/(abs(p.x-zz)+.0025)*step(-.12,p.y); }
  for(int i=0;i<2;i++){ float f=float(i); vec2 rp=vec2(p.x*(75.+f*55.)+p.y*(9.+f*4.),p.y*(2.6+f*1.4)+T*(5.5+f*2.)); float rn=step(.95,h2(floor(rp)+f*9.))*smoothstep(.5,.05,abs(fract(rp.x)-.5))*smoothstep(0.,.8,fract(rp.y)); c+=vec3(.4,.45,.6)*rn*(.13-.04*f); }
  return c;
}

float arbre(float x,float s,float k){ float i=floor(x*s),f=fract(x*s)-.5; return (.03+.07*h1(i+k*17.))*smoothstep(.52,.0,abs(f))*(.75+.25*ns(vec2(x*s*9.,k))); }
vec3 village(vec2 p){
  vec3 lo=vec3(1.,.5,.24),hi=vec3(.07,.1,.27); vec3 c=mix(lo,hi,smoothstep(-.14,.42,p.y)); c=mix(c,vec3(.62,.22,.3),.55*exp(-pow((p.y-.08)*7.,2.)));
  vec2 su=vec2(-.42,-.01); float r=length(p-su); c+=vec3(1.,.62,.26)*(smoothstep(.062,.055,r)+.5*exp(-r*4.2)); c+=stars(p)*.6*smoothstep(.2,.45,p.y);
  float n=fbm(vec2(p.x*1.5-T*.012,p.y*5.)),n2=fbm(vec2(p.x*1.5-T*.012-.07,p.y*5.-.12)); c=mix(c,mix(vec3(.24,.13,.24),vec3(1.,.56,.34),clamp((n-n2)*4.+.45,0.,1.)),smoothstep(.45,.78,n)*.7);
  float h=-.1+.055*sin(p.x*2.1+1.)+.02*fbm(vec2(p.x*5.,2.)); if(p.y<h) c=mix(vec3(.3,.19,.28),vec3(.6,.32,.26),smoothstep(.12,.0,h-p.y)*.5);
  vec2 q=(p-vec2(.47,-.07))/1.05; float ax=abs(q.x); float ht=ax<.15?.075+.012*step(.5,fract(q.x*34.)):0.; // château
  float t1=abs(q.x+.13),t2=abs(q.x-.13),t3=abs(q.x-.035),t4=abs(q.x+.055); ht=max(ht,t1<.03?.15+(.03-t1)*2.8:0.); ht=max(ht,t2<.026?.13+(.026-t2)*3.2:0.); ht=max(ht,t3<.034?.235+(.034-t3)*3.4:0.); ht=max(ht,t4<.022?.18+(.022-t4)*3.6:0.);
  float mo=-.1+.13*exp(-q.x*q.x*9.); if(ht>0.&&q.y<ht&&q.y>-.1){ float pt=step(ht-.0,q.y); vec3 k=mix(vec3(.16,.11,.19),vec3(.42,.24,.24),smoothstep(.03,-.03,q.x-.02*sin(q.y*60.))); float toit=step(.15,q.y)*step(t1,.03)+step(.13,q.y)*step(t2,.026)+step(.235,q.y)*step(t3,.034)+step(.18,q.y)*step(t4,.022); k=mix(k,vec3(.1,.13,.3),min(toit,1.)*.85);
    vec2 g=vec2(q.x*52.,q.y*30.); vec2 w=abs(fract(g)-.5); k+=vec3(1.,.6,.2)*step(w.x,.13)*step(w.y,.24)*step(.72,h2(floor(g)+4.))*(1.-min(toit,1.))*1.1; c=k; }
  if(t3<.06&&q.y>.34){ float fx=q.x-.035; float fl=step(0.,fx)*step(fx,.05)*step(abs(q.y-.372-.004*sin(fx*120.-T*5.)),.011*(1.-fx*12.)); c=mix(c,vec3(.75,.12,.1),fl); c*=1.-.8*step(abs(fx),.0012)*step(q.y,.385); }
  if(p.y<-.1+.14*exp(-pow((p.x-.49)*2.4,2.))) c=mix(vec3(.13,.1,.15),vec3(.32,.19,.17),.5+.5*fbm(p*9.));
  float h2_=-.15+.05*sin(p.x*3.1-.6)+.015*fbm(vec2(p.x*6.,7.)); h2_=max(h2_,h2_+arbre(p.x+T*.0006,13.,1.)*.55); // champs
  if(p.y<h2_){ float sil=.5+.5*sin((p.x*3.+p.y*16.)*9.+fbm(p*6.)*2.); c=mix(vec3(.17,.12,.1),vec3(.4,.25,.12),sil*.45*smoothstep(-.1,-.24,p.y)); c=mix(c,lo*.5,.25); }
  vec2 m=p-vec2(-.62,-.13); float mw=.045-.09*m.y; if(m.y>-.1&&m.y<.13&&abs(m.x)<mw) c=mix(vec3(.1,.07,.1),vec3(.3,.18,.16),smoothstep(-.03,.04,m.x)); if(m.y>=.13&&abs(m.x)<(.185-m.y)*.72) c=vec3(.09,.06,.08); // moulin
  vec2 a=m-vec2(0.,.135); float an=T*.35; for(int i=0;i<4;i++){ float b=an+float(i)*1.5708; vec2 d=vec2(cos(b),sin(b)); float u=dot(a,d),v=dot(a,vec2(-d.y,d.x)); if(u>.0&&u<.155){ float ai=step(.03,u)*step(0.,v)*step(v,.03)*(.45+.55*step(.16,min(fract(u*52.),fract(v*80.)))); c=mix(c,vec3(.42,.3,.26),ai*.85); c=mix(c,vec3(.05,.03,.05),step(abs(v),.0028)); } }
  for(int i=0;i<2;i++){ float f=float(i); float s=4.6-f*1.5; float x=p.x+f*2.3+3.; float id=floor(x*s),fx=fract(x*s)-.5; float rr=h1(id+f*23.); float base=-.3-f*.1+.015*sin(x*3.);
    float la=.3+.08*rr; float mur=base+.055+.02*rr+f*.018; float toit=mur+max(0.,(la+.1-abs(fx)))*(.3+.07*rr)*(1.+f*.25)-.012; float bord=.006*ns(vec2(x*90.,f));
    if(step(.2,rr)>.5&&p.y<toit+bord&&p.y>base-.02&&abs(fx)<la+.1){ if(p.y<mur&&abs(fx)<la){ float bm=min(abs(fract(fx*5.)-.5),abs(fract(p.y*22.)-.5)); vec3 k=mix(vec3(.13,.075,.06),vec3(.42,.32,.25)*(.55+.2*rr),smoothstep(.04,.1,bm)); vec2 w=vec2(abs(fx)-.16,p.y-base-.032-f*.01); float on=smoothstep(.055,.045,abs(w.x))*smoothstep(.017+f*.004,.014+f*.004,abs(w.y)); k=mix(k,vec3(1.35,.72,.24)*(.85+.15*sin(T*3.+id*9.)),on*step(.35,h1(id*3.+f))); k+=vec3(1.,.5,.15)*.16*exp(-length(w*vec2(1.,3.))*14.); c=k; }
      else c=mix(vec3(.2,.125,.075),vec3(.4,.26,.13),fbm(vec2(x*60.,p.y*22.)))*(.72+.28*smoothstep(toit-.05,toit,p.y)); }
    float fu=p.y-toit; float fx2=fx-.12-.05*sin(p.y*16.-T*.7+id)*smoothstep(0.,.2,fu); if(rr>.45&&fu>0.) c=mix(c,vec3(.55,.42,.45),smoothstep(.05,.0,abs(fx2)/(1.+fu*6.))*exp(-fu*13.)*.45);
    float sol=base+.012*fbm(vec2(x*9.,f)); if(p.y<sol){ float he=ns(vec2(x*130.,p.y*28.)); c=mix(vec3(.085,.095,.045),vec3(.22,.19,.075),he*smoothstep(sol-.16,sol,p.y)); if(f>.5){ float ch=abs(p.x+.06+.5*(p.y+.42)*sin(p.y*9.)); c=mix(vec3(.36,.25,.17)*(.65+.5*fbm(p*26.)),c,smoothstep(.05,.1,ch+(p.y+.4)*.25)); } } }
  c=mix(c,vec3(.95,.52,.32),.2*exp(-abs(p.y+.17)*13.)*(.5+fbm(vec2(p.x*3.-T*.03,p.y*6.))));
  for(int i=0;i<14;i++){ float f=float(i); vec2 l=vec2(sin(f*7.3+T*.13*(1.+h1(f)))*.8,-.3+.1*sin(f*3.1+T*.21)+.04*sin(T*.6+f)); c+=vec3(1.,.85,.35)*.00006/(dot(p-l,p-l)+.00006)*(.5+.5*sin(T*1.7+f*5.)); }
  return c*1.06; }

float map(vec3 p){
  float z=mod(p.z,4.)-2.; vec3 q=vec3(abs(p.x),p.y,z);
  float wall=3.3-q.x; float fl=p.y+1.3;
  float ce=3.35-length(vec2(p.x,max(p.y-.6,0.)));
  float col=length(vec2(q.x-2.15,q.z))-.34-.05*cos(atan(q.z,q.x-2.15)*8.);
  vec3 b=abs(vec3(q.x-2.15,p.y+1.08,q.z))-vec3(.5,.22,.5); float base=length(max(b,0.))+min(max(b.x,max(b.y,b.z)),0.);
  b=abs(vec3(q.x-2.15,p.y-1.75,q.z))-vec3(.52,.18,.52); float cap=length(max(b,0.))+min(max(b.x,max(b.y,b.z)),0.);
  return min(min(min(wall,fl),ce),min(col,min(base,cap)));
}
vec3 hall(vec2 p,float v){
  vec3 L= v<.5?vec3(1.,.47,.15): v<1.5?vec3(1.,.7,.26):vec3(.22,1.,.42);
  vec3 S= v<.5?vec3(.42,.38,.38): v<1.5?vec3(.75,.52,.24):vec3(.2,.23,.24);
  vec3 ro=vec3(.35*sin(T*.13),.15+.05*sin(T*.5),T*.22);
  vec3 rd=normalize(vec3(p.x+.05*sin(T*.1),p.y+.03,.95));
  if(v>1.5){ float an=.12*sin(T*.17); rd.xy=mat2(cos(an),-sin(an),sin(an),cos(an))*rd.xy; }
  float t=0.; vec3 gl=vec3(0);
  for(int i=0;i<56;i++){ vec3 q=ro+rd*t; float d=map(q);
    float z=mod(q.z,8.)-4.; float id=floor(q.z/8.); vec3 lp=vec3(q.x-(mod(id,2.)<.5?-1.75:1.75),q.y-.55,z);
    float fk=.75+.25*ns(vec2(T*7.,id*9.)); gl+=L*fk*.0036/(dot(lp,lp)+.018)*min(d+.1,.6); 
    if(d<.004||t>34.)break; t+=d*.8; }
  vec3 q=ro+rd*t; vec2 e=vec2(.004,0.);
  vec3 n=normalize(vec3(map(q+e.xyy)-map(q-e.xyy),map(q+e.yxy)-map(q-e.yxy),map(q+e.yyx)-map(q-e.yyx)));
  vec2 uv=abs(n.y)>.6?q.xz:abs(n.x)>.5?q.zy:q.xy;
  float tex=.6+.6*fbm(uv*4.); float jt=smoothstep(.0,.05,abs(fract(uv.y*1.4)-.5)-.0)*.35+.65;
  vec3 col=S*tex*jt*(.07+.05*L); 
  for(int j=-1;j<3;j++){ float id=floor(ro.z/8.)+float(j); vec3 lp=vec3(mod(id,2.)<.5?-1.75:1.75,.55,id*8.+4.);
    vec3 l=lp-q; float d2=dot(l,l); float fk=.75+.25*ns(vec2(T*7.,id*9.)); 
    col+=S*tex*jt*L*fk*max(dot(n,normalize(l))*.8+.2,0.)*5.2/(1.+d2*.5); }
  if(v>.5){ vec2 g=uv*vec2(5.,5.); vec2 id=floor(g),f=fract(g)-.5; float r=h2(id); // signes gravés
    float s=r<.3?abs(length(f)-.22):r<.55?min(abs(f.x),abs(f.y)+.05):r<.8?abs(f.y-.15*sin(f.x*14.)):abs(max(abs(f.x),abs(f.y))-.2);
    float on=step(abs(f.x),.33)*step(abs(f.y),.33)*step(.35,h2(id+3.))*step(abs(n.y),.5);
    col+=L*on*smoothstep(.06,.02,s)*(v>1.5?.32+.3*sin(T*1.1+r*30.):.13)*exp(-t*.13); }
  col=mix(L*.05,col,exp(-t*.085));
  return col+gl;
}
vec3 sc(vec2 p,vec2 s){ return s.x<.5?(s.y>1.5?village(p):city(p,s.y)):s.x<1.5?desert(p,s.y):hall(p,s.y); }
void main(){
  vec2 p=(gl_FragCoord.xy-.5*R)/R.y; vec3 c; vec2 p0=p;
  float wr=length(p), wv=exp(-pow((wr-W*1.5)*11.,2.))*max(0.,1.-W); p-=normalize(p+1e-4)*wv*.075; // onde de choc
  p=p*.965+O;
  if(K>=1.) c=sc(p,B);
  else { float n=fbm(p*3.2+7.)*.72+length(p)*.24; float k=K*1.25-.12; float e=n-k; // fondu qui brûle comme un parchemin
    c=e>0.?sc(p*(1.-K*.12),A):sc(p*(1.1-K*.1),B);
    c=mix(c,vec3(.01),smoothstep(.09,.0,e)*step(0.,e)*.85); c+=vec3(1.6,.62,.14)*smoothstep(.03,.0,abs(e))*(1.-K*K); }
  c+=F.rgb*F.a*(.35+1.3*dot(p0,p0))+F.rgb*wv*.5;
  c*=1.-D*.5; c*=1.-.32*dot(p,p); c=c/(1.+c*.35)*1.3; c=pow(max(c,0.),vec3(.85));
  c+=(h2(gl_FragCoord.xy+fract(T)*91.)-.5)*.022;
  gl_FragColor=vec4(c,1.);
}`

const Decor = (() => {
  let flash = [0, 0, 0, 0], wave = 9, ox = 0, oy = 0, mx = 0, my = 0, gl, u = {}, from = [1, 0], to = [1, 0], t0 = -9, dim = 0, dimTo = 0, scale = .7, slow = 0, last = 0
  const parts = []; let ctx, cv, px
  const now = () => performance.now() / 1000
  const init = (glCanvas, pCanvas) => {
    cv = glCanvas; px = pCanvas; ctx = px.getContext('2d')
    gl = cv.getContext('webgl', { antialias: false, powerPreference: 'high-performance' })
    if (gl) {
      const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o }
      const p = gl.createProgram()
      gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'))
      gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(p); gl.useProgram(p)
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
      gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(p, 'a'), 2, gl.FLOAT, false, 0, 0)
      'RTKABDOWF'.split('').forEach(n => { u[n] = gl.getUniformLocation(p, n) })
    }
    addEventListener('resize', size); size(); requestAnimationFrame(loop)
    addEventListener('mousemove', e => { mx = (e.clientX / innerWidth - .5) * .02; my = (.5 - e.clientY / innerHeight) * .012 })
  }
  const choc = (rgb, a = .5) => { Peinture.eclat(rgb, a); wave = 0; flash = [...rgb, a] }
  const size = () => { cv.width = innerWidth * scale; cv.height = innerHeight * scale; px.width = innerWidth; px.height = innerHeight }
  const loop = () => {
    const t = now(), dt = Math.min(t - last, .1); last = t
    // Un vieux PC branché au rétro : on baisse la finesse du décor plutôt que la fluidité
    slow = dt > .03 ? slow + 1 : Math.max(0, slow - .5)
    if (slow > 50 && scale > .3) { scale *= .8; slow = 0; size() }
    dim += (dimTo - dim) * .05
    if (gl) {
      gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(u.R, cv.width, cv.height); gl.uniform1f(u.T, t + 20)
      gl.uniform1f(u.K, Math.min(1, (t - t0) / 2.2)); gl.uniform2f(u.A, ...from); gl.uniform2f(u.B, ...to); gl.uniform1f(u.D, dim)
      wave += dt * .95; flash[3] *= Math.pow(.02, dt); ox += (mx - ox) * .04; oy += (my - oy) * .04
      gl.uniform1f(u.W, Math.min(1, wave)); gl.uniform4f(u.F, ...flash); gl.uniform2f(u.O, ox + Math.sin(t * .21) * .008, oy + Math.sin(t * .17) * .005)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    drawParts(dt); requestAnimationFrame(loop)
  }
  const TINT = { 0: '220,205,190', 1: '255,190,110', 2: '255,170,80' }
  const ambient = () => {
    const green = (to[0] === 1 && to[1] === 3) || (to[0] === 2 && to[1] === 2)
    return { x: Math.random() * px.width, y: Math.random() * px.height, vx: to[0] === 1 ? 50 + Math.random() * 90 : (Math.random() - .5) * 14, vy: to[0] === 1 ? -8 : -12 - Math.random() * 26, g: 0, r: .6 + Math.random() * 2, l: 0, m: 4 + Math.random() * 5, c: green ? '120,255,160' : TINT[to[0]] }
  }
  const drawParts = dt => {
    if (parts.length < 90 && Math.random() < .5) parts.push(ambient())
    ctx.clearRect(0, 0, px.width, px.height); ctx.globalCompositeOperation = 'lighter'
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.l += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt
      if (p.l > p.m) { parts.splice(i, 1); continue }
      ctx.fillStyle = `rgba(${p.c},${Math.sin(Math.PI * p.l / p.m) * .7})`
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill()
    }
  }
  const burst = (c, n = 130) => {
    for (let i = 0; i < n; i++) { const a = Math.random() * 7, s = 120 + Math.random() * 620
      parts.push({ x: px.width / 2, y: px.height * .45, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 120, g: 520, r: 1 + Math.random() * 3.4, l: .15, m: .8 + Math.random() * 1.3, c }) }
  }
  const go = (bg, instant) => { if (bg[0] === to[0] && bg[1] === to[1]) return; from = to; to = bg; t0 = instant ? -9 : now() }
  return { init, go, burst, choc, dim: v => { dimTo = v } }
})()

// Ambiance sonore fabriquée à la volée, aucun fichier audio
// Musiques facultatives : scène ou lieu → fichier de sons/. Absentes, l'ambiance produite par le jeu reste seule
const MUSIQUES = {
  mystere: ['titre', 'monde', 'ville', 'marches', 'quais', 'guet', 'logis', 'apothicaire', 'kessel', 'coffre', 'registre', 'peniche'],
  taverne: ['heros', 'auberge', 'souvenirs', 'griffon', 'boutique', 'echoppe', 'marche', 'tournee', 'epilogue'],
  temple: ['morgue', 'anselm', 'temple', 'cercueils', 'miroir', 'reveil', 'chapelle'],
  egouts: ['egouts', 'payeur', 'crypte', 'couloir'],
  combat: ['squelettes', 'equipage', 'porteurs', 'cimetiere', 'scorpion', 'momies', 'boss'],
  fuite: ['incendie', 'naufrage', 'poursuite'],
  aube: ['fin1', 'fin1b', 'fin1c', 'fin1d', 'fin2', 'fin3', 'coeur'],
}
const Musique = (() => {
  // Volumes égalisés : les enregistrements n'ont pas tous le même niveau
  const FORT = { mystere: .8, taverne: .22, temple: .42, egouts: .68, combat: .28, fuite: .55, aube: .45 }, pistes = {}
  let voulu = null, actif = false, muette = false
  const fondu = setInterval(() => Object.entries(pistes).forEach(([k, a]) => { const but = actif && !muette && k === voulu ? FORT[k] : 0
    a.volume = Math.max(0, Math.min(1, a.volume + Math.sign(but - a.volume) * Math.min(.012, Math.abs(but - a.volume)))); if (!a.volume && !but && !a.paused) a.pause() }), 50)
  const jouer = () => { if (!actif || !voulu) return; const a = pistes[voulu] ||= Object.assign(new Audio(`sons/${voulu}.mp3`), { loop: true, volume: 0, onplaying: () => Son.sansBourdon() }); if (!muette && a.paused) a.play().catch(() => {}) }
  return {
    go: id => { voulu = Object.keys(MUSIQUES).find(k => MUSIQUES[k].includes(id)) || voulu; jouer() },
    start: () => { if (!actif) { actif = true; jouer() } },
    muet: m => { muette = m; jouer() },
    etat: () => Object.entries(pistes).map(([k, a]) => [k, a.paused, +a.volume.toFixed(2), a.error?.code || 0]), fondu,
  }
})()

const Son = (() => {
  let ac, master, wind, drone, bourdon, on = true
  const start = () => {
    Musique.start(); if (ac) return void ac.resume()
    ac = new AudioContext(); master = ac.createGain(); master.gain.value = on ? .5 : 0; master.connect(ac.destination)
    const b = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate), d = b.getChannelData(0); let l = 0
    for (let i = 0; i < d.length; i++) { l = (l + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = l * 3.5 }
    const s = ac.createBufferSource(); s.buffer = b; s.loop = true
    wind = ac.createBiquadFilter(); wind.type = 'bandpass'; wind.frequency.value = 400; wind.Q.value = .8
    const wg = ac.createGain(); wg.gain.value = .3; s.connect(wind).connect(wg).connect(master); s.start()
    const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = .09; lg.gain.value = 170; lfo.connect(lg).connect(wind.frequency); lfo.start()
    const dg = ac.createGain(); dg.gain.value = .055; bourdon = dg; const lp = ac.createBiquadFilter(); lp.frequency.value = 330; lp.connect(dg).connect(master)
    drone = [1, 1.005, 1.5, 2.01].map(m => { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 55 * m; o.connect(lp); o.start(); return [o, m] })
  }
  const mood = bg => { if (!ac) return; const f = [[49, 55, 65.4], [55, 65.4, 58.3, 41.2], [46.2, 61.7, 38.9]][bg[0]][bg[1]] || 50
    drone.forEach(([o, m]) => o.frequency.setTargetAtTime(f * m, ac.currentTime, 1.5)); wind.frequency.setTargetAtTime([350, 620, 210][bg[0]], ac.currentTime, 1.5) }
  const tone = (f, t, dur, g = .2, type = 'sine', to) => { if (!ac) return; const o = ac.createOscillator(), a = ac.createGain(), s = ac.currentTime + t
    o.type = type; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + dur)
    a.gain.setValueAtTime(0, s); a.gain.linearRampToValueAtTime(g, s + .01); a.gain.exponentialRampToValueAtTime(.0001, s + dur); o.connect(a).connect(master); o.start(s); o.stop(s + dur) }
  const fx = {
    dice: () => { for (let i = 0; i < 9; i++) tone(900 + Math.random() * 1500, i * i * .012, .05, .16, 'triangle') },
    ok: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .08, 1.3, .13)),
    crit: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * .07, 2.2, .16)),
    prix: () => [440, 523, 466].forEach((f, i) => tone(f, i * .14, .9, .13)),
    ko: () => { tone(160, 0, 1.2, .3, 'sawtooth', 48); tone(169, 0, 1.2, .2, 'sawtooth', 51) },
    hit: () => { tone(130, 0, .4, .7, 'sine', 32); tone(1900, 0, .12, .1, 'square', 200) },
    page: () => { tone(110, 0, 2.4, .32, 'sine', 55); tone(220, 0, 1.8, .06) },
    tick: () => tone(620, 0, .09, .1, 'triangle'),
  }
  return { sansBourdon: () => bourdon?.gain.setTargetAtTime(0, ac.currentTime, 1), start, mood, play: n => fx[n]?.(), toggle: () => { on = !on; Musique.muet(!on); if (master) master.gain.setTargetAtTime(on ? .5 : 0, ac.currentTime, .1); return on } }
})()
