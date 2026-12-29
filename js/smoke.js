const makeAir=()=>{const cv=document.getElementById("air"),gl=cv&&cv.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1,powerPreference:"high-performance"});if(!gl||!gl.getExtension("EXT_color_buffer_float")&&!gl.getExtension("EXT_color_buffer_half_float"))return null;const T2=gl.TEXTURE_2D,FB=gl.FRAMEBUFFER,H=`#version 300 es
precision highp float;precision highp sampler2D;in vec2 u;out vec4 o;
#define ss smoothstep
#define S(t,p) texture(t,p)
`,VS=`#version 300 es
in vec2 a;out vec2 u;void main(){u=a*.5+.5;gl_Position=vec4(a,0.,1.);}`,SEG="float seg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;float t=clamp(dot(p-a,d)/max(dot(d,d),1e-6),0.,1.);return length(p-a-d*t);}",F={curl:"uniform sampler2D v;uniform vec2 px;void main(){float L=S(v,u-vec2(px.x,0.)).y,R=S(v,u+vec2(px.x,0.)).y,B=S(v,u-vec2(0.,px.y)).x,T=S(v,u+vec2(0.,px.y)).x;o=vec4(.5*(R-L-T+B),0.,0.,1.);}",push:SEG+`uniform sampler2D v,c,d,n;uniform vec2 px,wind;uniform float dt,asp,T,conf,buoy,turb,col;uniform vec4 pa,pv,em[3],ev[3];
void main(){vec2 V=S(v,u).xy,q=vec2(u.x*asp,u.y);float L=S(c,u-vec2(px.x,0.)).x,R=S(c,u+vec2(px.x,0.)).x,B=S(c,u-vec2(0.,px.y)).x,A=S(c,u+vec2(0.,px.y)).x,C=S(c,u).x;
vec2 f=vec2(abs(A)-abs(B),abs(R)-abs(L));f/=length(f)+1e-3;V+=f*vec2(1.,-1.)*C*conf*dt;
float D=S(d,u).x;V.y+=buoy*min(D,1.)*dt;vec2 w=S(n,q*.55+vec2(T*.011,-T*.05)).xy-.5+.6*(S(n,q*1.7+vec2(-T*.02,-T*.09)).xy-.5);V+=(w*turb*2.+wind)*min(D+.15,1.)*dt;
float s=seg(q,pa.xy,pa.zw);V+=pv.xy*exp(-s*s/(pv.z*pv.z));
for(int i=0;i<3;i++){vec2 e=q-em[i].xy;float lift=clamp(e.y/col,0.,1.);e.y-=lift*col;e.x-=ev[i].x*lift*col*1.6+w.x*lift*.1;V=mix(V,ev[i].xy+w*ev[i].w*(1.+2.*lift),(1.-.86*lift)*ev[i].z*exp(-dot(e,e)/(em[i].z*em[i].z*4.)));}
V/=1.+dt*.55;o=vec4(clamp(V,-3.,3.),0.,1.);}`,div:"uniform sampler2D v;uniform vec2 px;void main(){float L=S(v,u-vec2(px.x,0.)).x,R=S(v,u+vec2(px.x,0.)).x,B=S(v,u-vec2(0.,px.y)).y,T=S(v,u+vec2(0.,px.y)).y;o=vec4(.5*(R-L+T-B),0.,0.,1.);}",prs:"uniform sampler2D p,d;uniform vec2 px;void main(){float L=S(p,u-vec2(px.x,0.)).x,R=S(p,u+vec2(px.x,0.)).x,B=S(p,u-vec2(0.,px.y)).x,T=S(p,u+vec2(0.,px.y)).x;o=vec4((L+R+B+T-S(d,u).x)*.25,0.,0.,1.);}",grad:"uniform sampler2D p,v;uniform vec2 px;void main(){float L=S(p,u-vec2(px.x,0.)).x,R=S(p,u+vec2(px.x,0.)).x,B=S(p,u-vec2(0.,px.y)).x,T=S(p,u+vec2(0.,px.y)).x;o=vec4(S(v,u).xy-.6*vec2(R-L,T-B),0.,1.);}",flow:"uniform sampler2D v;uniform float dt,asp;void main(){vec2 V=S(v,u).xy;o=vec4(S(v,u-dt*V/vec2(asp,1.)).xy,0.,1.);}",dye:SEG+`uniform sampler2D v,d,n;uniform float dt,asp,T,keep,thin;uniform vec4 pa,pe,em[3],cov,clr;uniform vec2 cdir;uniform vec4 fr;uniform float rst;
void main(){vec2 V=S(v,u).xy,q=vec2(u.x*asp,u.y),D=S(d,u-dt*V/vec2(asp,1.)).xy;float N=S(n,q*.8+vec2(T*.02,-T*.03)).b;
D.x=max(0.,D.x*keep-thin*dt);D.y=max(D.y*(1.-rst),fr.w*ss(0.,.3,fr.z*1.9-length((q-fr.xy)*vec2(.8,1.))/max(asp,1.)-N*.5));
for(int i=0;i<3;i++){vec2 e=q-em[i].xy;float g=exp(-dot(e,e)/(em[i].z*em[i].z));D.x+=em[i].w*dt*g;}
float s=seg(q,pa.xy,pa.zw);D.x*=1.-pe.x*exp(-s*s/(pe.y*pe.y));
float c=dot(cdir,cdir)<.01?length((q-clr.xy)*vec2(.9,1.))/max(asp,1.)*1.45:dot(u-.5,cdir)+.5;D.x=max(D.x,cov.y*ss(0.,.34,cov.x*1.75-c-N*.55));
vec2 z=(q-clr.xy);float r=length(z*vec2(.8,1.))/max(asp,1.);D.x*=exp(-dt*clr.w*ss(0.,.45,clr.z*1.9-r-N*.5));
o=vec4(min(D,vec2(2.4)),0.,1.);}`},SMOKE=`uniform sampler2D dy,ve,ns,bl,ws;uniform float asp,T,thick;uniform vec3 hi,lo,hot;uniform vec2 sun;
float two(sampler2D t,vec2 q,vec2 v,vec3 h){return mix(S(t,q-v*h.x).r,S(t,q-v*h.y+vec2(.37,.19)).r,h.z);}
vec3 dens(vec2 p){vec2 v=S(ve,p).xy;v*=.16/(.4+length(v));v.y=-v.y;float t=T*.23;vec3 h=vec3(fract(t),fract(t+.5),abs(1.-2.*fract(t)));
vec2 w=S(ns,vec2(p.x*asp,p.y)*.6+vec2(T*.008,-T*.012)).xy-.5,q=vec2(p.x*asp*.5625,-p.y);float D=S(dy,p+w*.03).x,k=ss(.12,.95,D);
float n=clamp((two(bl,q*.8+w*.05+vec2(T*.004,T*.012),v*.8,h)-.4)*1.9,0.,1.),f=min(1.3,two(ws,q*1.15+w*.06+vec2(0.,T*.03),v,h)*2.6);
return vec3(max(0.,D*mix(.12+1.9*f,.45+1.35*n,k)-.16*(1.-min(D,1.))*(1.-n)),n,k);}
vec4 smoke(vec2 p){vec3 m=dens(p);float d=m.x;if(d<.002)return vec4(0.);float e=dens(p+sun*.02).x,l=clamp(mix(.66+(d-e)*.85,.04+m.y*1.02+(d-e)*.12,m.z*.9),0.,1.),a=1.-exp(-d*thick);
vec3 c=mix(lo,hi,ss(-.05,.92,l));c+=hot*min(S(dy,p).y,.7);return vec4(c*a,a);}`,GRAIN="float gr(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}",FROST="float ice(vec2 p){float r=0.,a=.62;p=p*2.3+(S(ns,p*.16).xy-.5)*.16;for(int i=0;i<5;i++){vec2 c=floor(p),k=abs(fract(p)-.5);float l=min(min(k.x,k.y),abs(k.x-k.y)*.71),g=S(ns,(c+.5)*.137+float(i)*.21).b;r+=a*exp(-l*(15.+5.*float(i)))*ss(.25,.75,g+.25);a*=.80;p=mat2(.866,.5,-.5,.866)*p*1.71+vec2(1.7,.3);}return clamp(r*.95,0.,1.);}";F.hero=SMOKE+GRAIN+FROST+`uniform float frost;uniform sampler2D o1,o2,o3,o4,o5;uniform vec4 b5;uniform vec3 nm;uniform float nw,wht;uniform float night,flo,cei,cloud,near,calmx,wl,chg,shore,ink,sea,still;uniform vec4 b1,b2,b3,b4,ct,pa,pb,bc,lit,dr[5];uniform float rx;uniform vec3 lod,shd;uniform vec2 dim;uniform vec3 gA[4],gB[4];
vec3 ramp(vec3 a,vec3 b,vec3 c,vec3 d,float n){return n<.36?mix(a,b,ss(0.,.36,n)):n<.72?mix(b,c,ss(.36,.72,n)):mix(c,d,ss(.72,1.,n));}
vec4 ob(sampler2D t,vec2 p,float l){vec2 k=step(vec2(.002),p)*step(p,vec2(.998));return textureLod(t,vec2(p.x,1.-p.y),l)*k.x*k.y;}
/* beyond its two ends the skyline goes on, folded back on itself */
vec4 town(sampler2D t,vec2 p,float l){p.x=clamp(abs(mod(p.x+1.,2.)-1.),.003,.997);return ob(t,p,l);}
void main(){vec2 q=vec2(u.x*asp,u.y),g=q,rp=vec2(0.);vec3 c;float dp=wl-q.y;bool wet=dp>0.;
 if(wet){ /* the surface: wide slow swell far away, small ripples near the eye, rings where it is touched */
  float z=1./(dp+.05);vec2 P=vec2((q.x-asp*.5)*z,z);
  rp=(S(ns,P*vec2(.040,.085)+vec2(T*.004,T*.017)).xy-.5)+.34*(S(ns,P*vec2(.085,.23)+vec2(-T*.009,T*.040)).xy-.5);
  vec2 V=S(ve,u).xy;rp+=V*.40/(.6+length(V));rp*=still*mix(ss(-.10,.34,abs(q.x-asp*b3.w)),1.,shore);
  for(int i=0;i<5;i++){vec2 e=(q-dr[i].xy)*vec2(1.,3.1);float l=length(e),f=l-dr[i].z*.27,a=dr[i].w*exp(-f*f*900.)*exp(-dr[i].z*1.5);rp+=e/(l+.01)*sin(f*150.)*a;}
  g=vec2(q.x+rp.x*(.004+.060*dp),max(wl+.0005,wl+dp+rp.y*(.007+.15*dp)));}
 vec2 gu=vec2(g.x/asp,g.y);
 vec2 v=S(ve,gu).xy;v*=.2/(.35+length(v));v.y=-v.y;float t=T*.15;vec3 h=vec3(fract(t),fract(t+.5),abs(1.-2.*fract(t)));
 vec2 p=vec2(g.x*.5625,-g.y),w=S(ns,g*.45+vec2(T*.005,-T*.009)).xy-.5;
 float n1=two(bl,p*.58+w*.05+vec2(T*.002,T*.0085),v,h),n2=two(bl,p*1.3+w*.07+vec2(.31-T*.003,.2+T*.014),v*1.3,h);
 /* quieter where words stand */
 float side=ss(calmx,calmx+.16,abs(gu.x-b3.w)),n=clamp((n1*.8+n2*.2-.37)*1.9,0.,1.);n=mix(n,min(n,.38+n*.3),max(side*.9,ss(.80,.95,g.y)*.9));
 /* the next perfume opens in a ring around the bottle and takes the whole room with it */
 float m=0.;if(chg>0.){float d0=length((q-vec2(rx,wl))*vec2(.8,1.));m=ss(.0,.34,chg*2.5-d0-(n1-.5)*.5);}
 c=mix(ramp(gA[0],gA[1],gA[2],gA[3],n),ramp(gB[0],gB[1],gB[2],gB[3],n),m);vec3 fog=mix(gA[3],gB[3],m),mid=mix(gA[2],gB[2],m),deep=mix(gA[0],gB[0],m);
 float d=length((g-b3.xy)*vec2(.62,.9));c*=.36+1.02*exp(-d*d*3.6);c*=1.-night;
 /* the sentence is written in the room, behind the smoke and behind the bottles. its first line passes behind their necks; its second line is the name of a city:
    it stands on the water and the bottles stand on its line, and it changes with the chosen bottle inside the same ring as the room. what hangs under the line lies in the water.
    nm: the row of the name that is shown, the row of the next, how much is written. nw: the name stands on the water (on a narrow screen both lines hang above the bottles) */
 float W1=0.,W2=0.,WG=0.,WD=0.;if(nm.z>0.){vec2 k=(q-b5.xy)/b5.zw;
  if(!wet&&k.x>0.&&k.x<1.&&k.y>.004&&k.y<.996){vec2 e=vec2(k.x,(1.-k.y)*.25);float a=ss(0.,.16,nm.z*1.16-(1.-k.x));W1=textureLod(o5,e,0.).a*a;WG=textureLod(o5,e,4.6).a*a;}
  k=(g-b2.xy)/b2.zw;if((nw>0.||!wet)&&k.x>0.&&k.x<1.&&k.y>(nw>0.?.38:.004)&&k.y<.996){vec2 ea=vec2(k.x,(nm.x+1.-k.y)*.25),eb=vec2(k.x,(nm.y+1.-k.y)*.25);float a=ss(0.,.16,nm.z*1.16-(1.-k.x)),l=wet?1.:0.;
   W2=mix(textureLod(o5,ea,l).a,textureLod(o5,eb,l).a,m)*a;WG+=mix(textureLod(o5,ea,4.6).a,textureLod(o5,eb,4.6).a,m)*a;}
  if(wet&&nw>0.){k=(q+rp*(.004+.03*dp)-b2.xy)/b2.zw;if(k.x>0.&&k.x<1.&&k.y>.004&&k.y<.38){vec2 ea=vec2(k.x,(nm.x+1.-k.y)*.25),eb=vec2(k.x,(nm.y+1.-k.y)*.25);WD=mix(textureLod(o5,ea,.8).a,textureLod(o5,eb,.8).a,m)*ss(.2,.6,nm.z);WG+=mix(textureLod(o5,ea,4.2).a,textureLod(o5,eb,4.2).a,m);}}
  /* the room is a little darker and the smoke a little thinner close around the letters, so they stay readable where the smoke is white */
  if(!wet)c*=1.-.34*clamp(WG*2.4,0.,1.);c=mix(c,mix(fog,vec3(1.),.8),clamp(W1+W2,0.,1.)*(wet?.30*ss(.17,0.,dp):.95));}
 float Wt=clamp(W1+W2,0.,1.),Wh=wet?0.:clamp(WG*2.4,0.,1.);
 vec4 s=smoke(gu);if(wet)s*=.55;s*=1.-max(.62*Wt,.42*Wh);c=c*(1.-s.a)+s.rgb;
 if(wet){c=mix(c,deep*1.5,.34+.26*ss(.0,.34,dp));
  /* the town of the chosen perfume is not in the room: only the water knows it. its lamps are the brightest thing down there. dim: how much of it, and how much of it is lamp light */
  if(sea>0.){vec2 k=(g-bc.xy)/bc.zw;float st=.008+.045*dp;vec4 C=vec4(0.);
   for(int i=0;i<3;i++){vec2 e=k+vec2(0.,(float(i)-1.)*st);C+=chg>0.?mix(town(o2,e,lod.y+.4),town(o4,e,lod.y+.4),m):town(o2,e,lod.y+.4);}
   C/=3.;vec4 G=chg>0.?mix(town(o2,k,lod.y+3.6),town(o4,k,lod.y+3.6),m):town(o2,k,lod.y+3.6);
   float a=sea*dim.x*mix(1.,.86,ss(.1,.36,dp))*(1.-.8*clamp(WG*1.7,0.,1.));C*=a;c=c*(1.-C.a*.94)+C.rgb*(1.12-.2*dp);c+=max(G.r-G.g*.66,0.)*vec3(3.1,1.9,.62)*a*dim.y;}
  if(WD>0.){float f=(.92+.3*rp.y)*exp(-dp*1.5);c=mix(c,mix(fog,vec3(1.),.72),clamp(WD*f*1.2,0.,1.));}
  /* a line of light on the back of every ripple */
  float gl=ss(.16,.46,rp.y+.35*rp.x)*exp(-dp*3.6);c+=fog*gl*.13;c=mix(c,mid*1.05,.42*exp(-dp*30.));}
 /* the bottles, and what the water keeps of them */
 if(b1.z>0.){vec2 k=(g-b1.xy)/b1.zw;
  /* the things of the house stand in one row; ct says where one ends and the next begins. each rises out of the water in its turn, the middle one first,
     and the one that is chosen grows a little from its foot while the others step back */
  float id=step(ct.x,k.x)+step(ct.y,k.x)+step(ct.z,k.x)+step(ct.w,k.x),am=id<.5?pa.x:id<1.5?pa.y:id<2.5?pa.z:id<3.5?pa.w:pb.x;
  float lo=id<.5?0.:id<1.5?ct.x:id<2.5?ct.y:id<3.5?ct.z:ct.w,hi=id<.5?ct.x:id<1.5?ct.y:id<2.5?ct.z:id<3.5?ct.w:1.;if(hi>1.5)hi=1.;
  float ri=clamp(pb.y*1.95-abs(id-pb.z)*.43,0.,1.);ri=1.-pow(1.-ri,3.);float cx=(lo+hi)*.5,sc=.965+.095*am;
  vec4 O=ob(o1,vec2(cx+(k.x-cx)/sc,k.y/sc+(1.-ri)*1.08),lod.x);O.rgb*=(1.-.27*(pb.w-am))*(1.+.06*am)*lit.rgb*(1.+lit.w*(k.x-cx)*3.);
  if(wet)O*=.74*ss(.24,.0,dp+rp.y*.03);else O*=ss(0.,.004,q.y-wl);c=c*(1.-O.a)+O.rgb;}
 /* the name, written with light on the water */
 if(ink>0.&&wet){vec2 k=(q+rp*vec2(.008+.012*dp,.010+.022*dp)-b4.xy)/b4.zw;float W=ob(o3,k,lod.z).a,W2=ob(o3,k,lod.z+3.2).a,f=ss(0.,.3,ink*1.5-abs(k.x-.5)*2.-(n1-.5)*.3)*(.90+.5*rp.y);c=mix(c,mix(fog,vec3(1.),.45),clamp(W*f*.96,0.,1.));c+=mid*W2*f*.55;}
 vec4 s2=wet?smoke(u):s;float nr=near*(1.-.45*Wt);c=c*(1.-s2.a*nr)+s2.rgb*nr;
 /* low mist where the air meets the water */
 if(wl>0.){float k=clamp((two(bl,vec2(q.x*.42+T*.006,-q.y*1.3)+w*.06,v*.6,h)-.38)*1.9,0.,1.),y=(q.y-wl-.004)/(.010+.052*k),a=exp(-y*y)*(.20+.8*k);c=mix(c,mix(mid,fog,.35+.5*k),a*.62*(1.-night)*(1.-max(.86*Wt,.5*Wh)));}
 /* the deep end of the water, where the tray stands; it is laid under the white smoke, so the edge of the room stays white */
 if(shd.z>0.){float t=(q.y-shd.x)/shd.y,a=t>.54?mix(.6,0.,clamp((t-.54)/.46,0.,1.)):mix(.82,.6,clamp(t/.54,0.,1.));c=mix(c,deep*vec3(1.2,1.5,2.1),a*shd.z);}
 if(flo>-.3||cei<1.3){float n3=two(bl,vec2(q.x*.5625,-q.y)*(asp<.85?1.5:.85)+w*.05+vec2(.13+T*.006,.4+T*.004),v*.8,h),k=clamp((n3-.4)*1.8,0.,1.),y=flo+cloud+(k-.5)*.2-q.y,z=q.y-cei+.085+(k-.5)*.05+(cei<1.3?(ice(q-vec2(0.,cei))-.4)*.026:0.),a=max(max(ss(-.005,.11,y),ss(.04,.003,(q.y-flo)*(1.9-1.6*k))*ss(0.,.05,cloud)),ss(-.07,.08,z));
  float in1=max(ss(max(cloud,.05)*.75,0.,q.y-flo),ss(.10,0.,cei-q.y));vec3 f=mix(mix(fog*.9,vec3(1.),ss(.1,.75,k)),vec3(1.),in1);c=mix(c,f,a);}
 /* frost grows in from the edges of the glass */
 float fi=0.;if(frost>0.||wht>0.)fi=ice(q);
 if(frost>0.){vec2 e=min(q,vec2(asp,1.)-q);float d=min(e.x,e.y)+.10*length(e),lo=S(ns,q*.55).b-.5,a=ss(-.02,.30,frost*min(.30,asp*.30)-d+(fi-.4)*.16+lo*.16);c=mix(c,mix(vec3(.66,.83,.96),vec3(1.),fi),a*(.20+.62*fi));}
 /* the opening turns white, from the mark outwards */
 if(wht>0.){float x=wht*(length(vec2(asp*.4,.5))+.75)-.36-length((q-vec2(asp*.5,.5))*vec2(.8,1.))-(n1-.5)*.3+(fi-.5)*.3;c=mix(c,mix(vec3(.90,.95,.99),vec3(1.),ss(.30,.56,n1))*(1.-.08*s.a),ss(0.,.35,x));}
o=vec4(c+(gr(gl_FragCoord.xy+T)-.5)/190.,1.);}`;const SOFT="vec2 q=vec2(u.x*asp,u.y),v=S(ve,u).xy;v*=.2/(.35+length(v));v.y=-v.y;float t=T*.15;vec3 h=vec3(fract(t),fract(t+.5),abs(1.-2.*fract(t)));vec2 w=S(ns,q*.45+vec2(T*.005,-T*.009)).xy-.5;";F.wsmoke=SMOKE+"void main(){o=smoke(u);}",F.wmist=SMOKE+`void main(){${SOFT}o=vec4(two(bl,vec2(q.x*.5625,-q.y)*.58+w*.05+vec2(T*.002,T*.0085),v,h),two(bl,vec2(q.x*.36+T*.0045,-q.y*1.5)+w*.05,v*.6,h),two(bl,vec2(q.x*.30+T*.016,-q.y*1.9+q.x*.12)+w*.07+vec2(.31,.11),v*.8,h),two(bl,vec2(q.x*.5625,-q.y)*(asp<.85?1.3:.62)+w*.05+vec2(.02+.015*sin(T*.11),.76+.05*sin(T*.07)),v*.8,h));}`,F.wild=GRAIN+`uniform sampler2D o1,o2,o3,o4,o5,f1,f2,ns;uniform vec4 hid[5];uniform float rows;uniform float asp,T;uniform vec4 sb,wb,wc,bi[5],bp[5],bc[5];uniform float land,ar,hz,flo,cei,open,near,say,narrow,most,riv;uniform vec3 tc[5],kc[6],ink,wm,lod;uniform vec2 par,sp;
vec3 pic(sampler2D t,vec2 k,float l){return textureLod(t,clamp(vec2(k.x,1.-k.y),.0008,.9992),l).rgb;}
vec3 map(vec2 k){return textureLod(o4,clamp(vec2(k.x,1.-k.y),.001,.999),0.).rgb;}
/* where two products touch, the number is read from one point and never from the mix of two */
float has(vec2 k,float id){vec3 m=map(k),e=texelFetch(o4,ivec2(clamp(vec2(k.x,1.-k.y),.001,.999)*vec2(textureSize(o4,0))),0).rgb;if(e.g<.5){vec2 z=vec2(textureSize(o4,0)),b=clamp(vec2(k.x,1.-k.y),.001,.999)*z-.5;for(int j=0;j<4;j++){vec3 r=texelFetch(o4,ivec2(clamp(floor(b)+vec2(j&1,j>>1),vec2(0.),z-1.)),0).rgb;if(r.g>e.g)e=r;}}return m.g*step(abs(e.r/max(e.g,.04)*6.375-id),.6);}
float seg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}
/* what is near moves more than what is far. a product moves with the sand it stands in */
float dep(float y){return ss(hz+.01,.06,y);}
/* the letters at both sides are never stretched, only the line between them */
float name(vec2 p,float l){vec2 k=(p-wb.xy)/wb.zw;float M=(wc.y-wc.x)*wc.w,d=k.x-wc.z,x=abs(d)<M*.5?.5*(wc.x+wc.y)+d/max(wc.w,.001):d>0.?wc.y+d-M*.5:wc.x+d+M*.5;vec2 e=vec2(x,k.y),i=step(vec2(.002),e)*step(e,vec2(.998));return textureLod(o3,vec2(e.x,1.-e.y),l).a*i.x*i.y;}
void main(){vec2 q=vec2(u.x*asp,u.y),k=(q-sb.xy)/sb.zw,kg=k+par*dep(k.y);
 vec4 FG=S(f2,u);float n1=FG.r;
 /* water carries what it mirrors: the nearer, the more it moves */
 if(riv>0.&&kg.y<riv){float a=ss(riv,riv-.45,kg.y);vec2 r=S(ns,vec2(q.x*(.55-.2*a),q.y*(4.2-2.4*a))+vec2(T*.009,T*.036)).xy*.7+S(ns,vec2(q.x*1.1,q.y*(8.-4.6*a))-vec2(T*.013,T*-.026)).yx*.3-.5;kg+=vec2(r.x*(.0015+.0075*a),r.y*(.001+.005*a))*ss(riv,riv-.02,kg.y);}
 /* the light of the chosen product opens from where it stands */
 vec3 tn=vec3(1.);for(int i=0;i<5;i++)if(bi[i].x>.003){float d=length((k-bc[i].xy)*vec2(ar,1.));tn=mix(tn,tc[i],ss(0.,.5,bi[i].x*2.5-d-(n1-.5)*.5));}
 /* the place. the shadow of a product comes with it */
 float gs=0.,gw=.0001,gm=1.,um=1.,ab=0.;for(int i=0;i<5;i++)if(bp[i].z>0.){vec2 z=vec2(ar,1.),e=k*z,f=bi[i].zw*z,m=bc[i].xy*z-f;float hw=length(m)*.40,d1=seg(e,f,f+2.*m)-hw,d=max(0.,min(d1,seg(e,f,f+(riv>0.?2.2*m*vec2(1.,-1.):vec2(-.24,-.14)))-hw*(riv>0.?.8:.6)))+.02,a=1./(d*d*d);um=min(um,bi[i].y);gw+=a;ab+=a*ss(.004,.035,k.y-bc[i].z-bc[i].w*k.x);gs+=a*ss(land>.5?.80:.35,1.,bi[i].y);gm*=mix(ss(0.,.09,d1),1.,ss(land>.5?.88:.55,1.,bi[i].y));}
 if(riv>0.)um=0.;vec3 mg=map(kg);float cv0=mg.g;if(um<1.)cv0=clamp(cv0+ss(1.,.92,um)*(map(kg+vec2(.0022,0.)).g+map(kg-vec2(.0022,0.)).g+map(kg+vec2(0.,.003)).g),0.,1.);
 /* a product moves a little apart from the place it stands in. the thin line of it that the picture keeps there is covered with the empty place */
 cv0=max(cv0,ss(.02,.22,textureLod(o4,clamp(vec2(kg.x,1.-kg.y),.001,.999),3.6).g)*ab/gw);
 vec3 c=mix(pic(o2,kg,lod.y),pic(o1,kg,lod.x),gs/gw*gm*(1.-cv0));
 vec3 mk=map(k);float sky=clamp(mk.b+mk.g*ss(hz-.004,hz+.004,k.y),0.,1.);
 c*=mix(vec3(1.),wm,ss(hz-.12,hz+.16,k.y));
 float L=dot(c,vec3(.3,.59,.11));c*=mix(vec3(1.),tn,.29+.31*ss(.95,.3,L));
 /* the sun breathes a little */
 float sd=length((q-sp)*vec2(1.,1.2));c+=kc[0]*tn*((.10+.03*sin(T*.5))*exp(-sd*4.5)+.05*exp(-sd*1.6));
 /* the name stands in the sky behind the dunes */
 vec4 s=S(f1,u);float W=open>.02?name(q,lod.z)*sky*say:0.;
 {float lt=exp(-sd*2.6);vec3 in1=mix(ink*mix(vec3(1.),tn,.8),kc[1],lt*.55);c=mix(c,in1,W*(.95-.16*lt));}
 {float sa=(riv>0.?.18:.25)*(1.-.45*W);c=c*(1.-s.a*sa)+s.rgb*sa;}
 /* morning mist that travels between the ridges */
 {float mb=exp(-pow((k.y-hz+(riv>0.?.03:.135))/.075,2.)),m1=clamp((FG.g-.40)*2.,0.,1.);c=mix(c,mix(kc[2],kc[3],exp(-abs(q.x-sp.x)*2.4))*mix(vec3(1.),tn,.5),mb*m1*(riv>0.?.15:.28));}
 /* the products, the nearest first. one that is still coming up is cut by the sand; on rock (land) it comes down from above the picture and is set down, whole */
 vec4 B=vec4(0.);for(int i=0;i<5;i++){if(bp[i].z<.5||bi[i].y<=0.||B.a>.995)continue;vec2 kb=k+par*dep(bi[i].w);bool dn=land>.5;float lv=1.-bi[i].y;vec2 ks=dn?kb-vec2(0.,bp[i].w*lv):kb+bp[i].xy*lv;if(length(((dn?ks:kb)-bc[i].xy)*vec2(ar,1.))>.14+.62*length(bp[i].xy*vec2(ar,1.))+(dn?0.:lv))continue;
  if(dn&&lv>.0005){float g=lv*(i%2==0?.22:-.22);vec2 e=(ks-bc[i].xy)*vec2(ar,1.);ks=bc[i].xy+vec2(e.x*cos(g)-e.y*sin(g),e.x*sin(g)+e.y*cos(g))/vec2(ar,1.);}
  float a=has(ks,bp[i].z),pt=0.;vec2 he=vec2(0.);if(hid[i].z>0.){he=(vec2(ks.x,1.-ks.y)-hid[i].xy)/hid[i].zw;if(he.x>0.&&he.y>0.&&he.x<1.&&he.y<1.){he=vec2(clamp(he.x,.01,.99)/3.,(float(i)+clamp(he.y,.01,.99))/rows);pt=max(ss(.04,.9,textureLod(o5,he+vec2(1./3.,0.),0.).r),ss(.04,.9,textureLod(o5,he+vec2(2./3.,0.),0.).r)*ss(.004,.05,lv));}}
  float a0=a;a=max(a,pt);if(a<.003)continue;if(dn){}else if(bi[i].y<.999)a*=max(has(kb,bp[i].z),ss(-.002,.003,kb.y-bc[i].z-bc[i].w*kb.x));
  vec3 x=pic(o1,ks,lod.x);if(pt>0.)x=mix(x,textureLod(o5,he,0.).rgb,mix((a-a0)/a,pt/a,ss(0.,.010,lv)));x*=(1.+.12*bi[i].x-.07*max(0.,most-bi[i].x))*mix(vec3(1.),tn,.20);B+=vec4(x*a,a)*(1.-B.a);}
 c=c*(1.-B.a)+B.rgb;
 /* and smoke in front of them, with the sand that the wind takes along the ground */
 {float sa=near*(1.-.5*B.a)*(1.-.7*W);c=c*(1.-s.a*sa)+s.rgb*sa;}
 {float y=k.y-.17,b=exp(-y*y*60.),m2=clamp((FG.b-.46)*2.2,0.,1.);c=mix(c,kc[4]*mix(vec3(1.),tn,.6),b*m2*(riv>0.||land>.5?.06:.16)*(1.-.55*B.a));}
 /* white smoke: it covers everything first, opens from the middle, and stays at the upper and the lower edge */
 float n3=FG.a,k3=clamp((n3-.4)*1.8,0.,1.),d=length((q-vec2(asp*.5,mix(flo,cei,.46)))*vec2(narrow>.5?1.3:.62,1.)),fr=open*1.9-d-(k3-.5)*.18,cv=1.-ss(-.08,.44,fr);
 float y0=q.y-flo,y1=cei-q.y,a0=1.-ss(-.02,.09,y0-.010-(k3-.5)*.04),a1=(1.-ss(-.02,.125,y1-(k3-.5)*.045))*.94;float a=max(cv,max(a0,a1)),in1=max(1.-ss(-.16,.12,fr),max(1.-ss(.004,.075,y0),1.-ss(.004,.075,y1)));a=max(a,max(1.-ss(.002,.05,y0),1.-ss(.002,.05,y1)));
 c=mix(c,mix(mix(kc[5],vec3(1.),.6+.4*ss(.05,.75,k3)),vec3(1.),in1),a);
 if(y0<0.||y1<0.)c=vec3(1.);
 o=vec4(min(c,1.)+(gr(gl_FragCoord.xy+T)-.5)/190.*step(.001,1.-in1),1.);}`,F.veil=SMOKE+FROST+`uniform float open,flo;
void main(){vec2 q=vec2(u.x*asp,u.y),v=S(ve,u).xy;v*=.2/(.35+length(v));v.y=-v.y;float t=T*.15;vec3 h=vec3(fract(t),fract(t+.5),abs(1.-2.*fract(t)));vec2 w=S(ns,q*.45+vec2(T*.005,-T*.009)).xy-.5;
 float n=two(bl,vec2(q.x*.5625,-q.y)*(asp<.85?1.3:.8)+w*.05+vec2(.13+T*.005,.4+T*.003),v*.8,h),y=q.y-flo;vec4 o1=vec4(0.);
 /* mist over the snow */
 {vec4 s=smoke(u)*.42*ss(.34,.04,y);o1=o1*(1.-s.a)+s;}
 {float a=ss(.15,0.,y+(n-.5)*.09);a=max(a*a,ss(.03,.0,y));o1=o1*(1.-a)+vec4(a);}
 /* the ice of the opening */
 if(open<1.3){float n1=two(bl,vec2(q.x*.5625,-q.y)*.58+w*.05+vec2(T*.002,T*.0085),v,h),f=ice(q),x=open*3.4-.62-length((q-vec2(asp*.5,.5))*vec2(.8,1.))-(n1-.5)*.25-(f-.4)*.22,a=1.-ss(0.,.42,x);vec3 c=mix(vec3(.90,.95,.99),vec3(1.),ss(.30,.56,n1));c=mix(c,vec3(.80,.90,.98),f*.5*ss(-.5,.2,x));o1=o1*(1.-a)+vec4(c*a,a);}
 o=o1;}`;const P={},build=(vs,fs)=>{const p=gl.createProgram(),hs=[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]].map(([t,s])=>{const h=gl.createShader(t);return gl.shaderSource(h,s),gl.compileShader(h),gl.attachShader(p,h),h});return gl.bindAttribLocation(p,0,"a"),gl.linkProgram(p),{p,hs}};for(const k in F)P[k]=build(VS,H+F[k]);for(const k in P){const o=P[k];if(!gl.getProgramParameter(o.p,gl.LINK_STATUS))return gl.isContextLost()||console.error(k,gl.getProgramInfoLog(o.p),...o.hs.map(h=>gl.getShaderInfoLog(h))),null;o.u={};const n=gl.getProgramParameter(o.p,gl.ACTIVE_UNIFORMS);let unit=0;for(let i=0;i<n;i++){const f=gl.getActiveUniform(o.p,i),l=gl.getUniformLocation(o.p,f.name);o.u[f.name.replace("[0]","")]=f.type===gl.SAMPLER_2D?{l,unit:unit++}:{l,t:f.type}}}const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf),gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW),gl.enableVertexAttribArray(0),gl.vertexAttribPointer(0,2,gl.FLOAT,!1,0,0);const run=(k,vals,to)=>{const o=P[k];gl.useProgram(o.p),gl.bindFramebuffer(FB,to?to.f:null),gl.viewport(0,0,to?to.w:cv.width,to?to.h:cv.height);for(const n in vals){const d=o.u[n],x=vals[n];d&&("unit"in d?(gl.activeTexture(gl.TEXTURE0+d.unit),gl.bindTexture(T2,x||none),gl.uniform1i(d.l,d.unit)):d.t===gl.FLOAT?gl.uniform1f(d.l,x):d.t===gl.FLOAT_VEC2?gl.uniform2fv(d.l,x):d.t===gl.FLOAT_VEC3?gl.uniform3fv(d.l,x):gl.uniform4fv(d.l,x))}gl.drawArrays(gl.TRIANGLES,0,3)},tex=(src,o={})=>{const t=gl.createTexture();gl.bindTexture(T2,t),gl.pixelStorei(gl.UNPACK_ALIGNMENT,1),gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!!o.cut),o.data?gl.texImage2D(T2,0,gl.RGBA8,o.w,o.h,0,gl.RGBA,gl.UNSIGNED_BYTE,o.data):o.one?gl.texImage2D(T2,0,gl.R8,gl.RED,gl.UNSIGNED_BYTE,src):gl.texImage2D(T2,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,src),gl.generateMipmap(T2);const w=o.loop===2?gl.MIRRORED_REPEAT:o.loop?gl.REPEAT:gl.CLAMP_TO_EDGE;return gl.texParameteri(T2,gl.TEXTURE_WRAP_S,w),gl.texParameteri(T2,gl.TEXTURE_WRAP_T,w),gl.texParameteri(T2,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR),gl.texParameteri(T2,gl.TEXTURE_MAG_FILTER,gl.LINEAR),t},none=tex(null,{data:new Uint8Array(4),w:1,h:1}),noise=(()=>{const out=new Uint8Array(262144);let sd=7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647,layer=(cells,oct,fil)=>{const f=new Float32Array(65536);let amp=1,tot=0;for(let o=0;o<oct;o++,cells*=2,amp*=.52){const g=Float32Array.from({length:cells*cells},rnd);tot+=amp;for(let y=0;y<256;y++){const v=y/256*cells,j=v|0,fy=v-j,sy=fy*fy*fy*(fy*(fy*6-15)+10),j1=(j+1)%cells;for(let x=0;x<256;x++){const h=x/256*cells,i=h|0,fx=h-i,sx=fx*fx*fx*(fx*(fx*6-15)+10),i1=(i+1)%cells;let r=(g[j*cells+i]*(1-sx)+g[j*cells+i1]*sx)*(1-sy)+(g[j1*cells+i]*(1-sx)+g[j1*cells+i1]*sx)*sy;fil&&(r=1-Math.abs(r*2-1)),f[y*256+x]+=r*amp}}}let a=9,b=-9;for(const v of f)v<a&&(a=v),v>b&&(b=v);return f.map(v=>(v-a)/(b-a))},A=layer(4,4),B=layer(5,6),C=layer(5,5,!0),w=i=>(i+256)%256;let m=0;const cx=new Float32Array(256*256),cy=new Float32Array(256*256);for(let y=0;y<256;y++)for(let x=0;x<256;x++){const i=y*256+x;cx[i]=A[w(y+1)*256+x]-A[w(y-1)*256+x],cy[i]=A[y*256+w(x-1)]-A[y*256+w(x+1)],m=Math.max(m,Math.abs(cx[i]),Math.abs(cy[i]))}m*=.6;for(let i=0;i<256*256;i++)out[i*4]=127.5+127.5*Math.max(-1,Math.min(1,cx[i]/m)),out[i*4+1]=127.5+127.5*Math.max(-1,Math.min(1,cy[i]/m)),out[i*4+2]=B[i]*255,out[i*4+3]=Math.pow(C[i],1.6)*255;return tex(null,{data:out,w:256,h:256,loop:1})})();let R=null,asp=1,T=0,prev=[0,0];const rt=(w,h,i,f)=>{const t=gl.createTexture();gl.bindTexture(T2,t),gl.texImage2D(T2,0,i,w,h,0,f,gl.HALF_FLOAT,null);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(T2,k,v);const b=gl.createFramebuffer();return gl.bindFramebuffer(FB,b),gl.framebufferTexture2D(FB,gl.COLOR_ATTACHMENT0,T2,t,0),gl.clearColor(0,0,0,0),gl.clear(gl.COLOR_BUFFER_BIT),{t,f:b,w,h,px:[1/w,1/h]}},two=(...a)=>{const p={a:rt(...a),b:rt(...a),swap(){const x=p.a;p.a=p.b,p.b=x}};return p},size=(w,h,dpr)=>{cv.width=Math.round(w*dpr),cv.height=Math.round(h*dpr),asp=w/h;const s=104,d=asp<1?420:448,sw=Math.max(48,Math.round(s*asp)),dw=Math.round(d*asp);if(!(R&&Math.abs(R.asp-asp)<.02)){if(R)for(const r of[R.v.a,R.v.b,R.p.a,R.p.b,R.d.a,R.d.b,R.c,R.q])gl.deleteTexture(r.t),gl.deleteFramebuffer(r.f);R={asp,v:two(sw,s,gl.RG16F,gl.RG),p:two(sw,s,gl.R16F,gl.RED),d:two(dw,d,gl.RG16F,gl.RG),c:rt(sw,s,gl.R16F,gl.RED),q:rt(sw,s,gl.R16F,gl.RED)}}},clear=v=>{for(const r of[R.v.a,R.v.b,R.p.a,R.p.b])gl.bindFramebuffer(FB,r.f),gl.clearColor(0,0,0,0),gl.clear(gl.COLOR_BUFFER_BIT);for(const r of[R.d.a,R.d.b])gl.bindFramebuffer(FB,r.f),gl.clearColor(v||0,0,0,0),gl.clear(gl.COLOR_BUFFER_BIT)},Z=[0,0,1,0],flat=a=>{const o=[];for(let i=0;i<3;i++)o.push(...a[i]||Z);return o},step=(dt,s)=>{T+=dt;const em=flat(s.em||[]),ev=flat((s.ev||[]).map(e=>[e[0],e[1],e[2],e[3]||0])),pa=s.ptr||[-9,-9,-9,-9],pv=s.pv||[0,0,.1];run("curl",{v:R.v.a.t,px:R.v.a.px},R.c),run("push",{v:R.v.a.t,c:R.c.t,d:R.d.a.t,n:noise,px:R.v.a.px,dt,asp,T,conf:s.conf||9,col:s.col||.15,buoy:s.buoy===void 0?.25:s.buoy,turb:s.turb||.5,wind:s.wind||[0,0],pa,pv:[pv[0],pv[1],pv[2],0],em,ev},R.v.b),R.v.swap(),run("div",{v:R.v.a.t,px:R.v.a.px},R.q);for(let i=0;i<12;i++)run("prs",{p:R.p.a.t,d:R.q.t,px:R.p.a.px},R.p.b),R.p.swap();run("grad",{p:R.p.a.t,v:R.v.a.t,px:R.v.a.px},R.v.b),R.v.swap(),run("flow",{v:R.v.a.t,dt,asp},R.v.b),R.v.swap(),run("dye",{v:R.v.a.t,d:R.d.a.t,n:noise,dt,asp,T,keep:Math.exp(-dt*(s.keep===void 0?.16:s.keep)),thin:s.thin||0,fr:s.fr||[0,0,0,0],rst:s.rst||0,pa,pe:s.erase?[s.erase[0],s.erase[1],0,0]:[0,.1,0,0],em,cov:[s.cov?s.cov[0]:0,s.cov?s.cov[1]:0,0,0],cdir:s.cdir||[0,1],clr:s.clr||[0,0,0,0]},R.d.b),R.d.swap()},api={bl:null,ws:null};return Object.assign(api,{gl,cv,tex,size,clear,step,show:(k,v,to)=>run(k,Object.assign({bl:api.bl,ws:api.ws,dy:R.d.a.t,ve:R.v.a.t,ns:noise,asp,T,sun:[.5,.8],thick:2.1,hot:[0,0,0]},v),to),rt})};
