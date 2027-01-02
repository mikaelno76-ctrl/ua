/* Barnläget – motorn: allt som ritas. WebGL 2 utan bibliotek.
   Djuren är riktiga 3D-modeller (se verktyg/barn). De simmar genom att kroppen böjs i skuggningsprogrammet:
     vag   en våg som går från huvudet till stjärten, åt sidan för fiskar och uppåt och neråt för valar
     led   delar som vrids kring en punkt: fenor, käkar, armar, hattar
     vinge vingslag (mantan), klocka en manets pumpande
   Enheter: ett steg är ungefär en halv ubåt. y = 0 är vattenytan. Kameran tittar längs -z. */
'use strict';
const Motor=(()=>{
  let gl,duk,P={},B={},T={},vit,kvad,storlek=[1,1],dpr=1;
  const TAU=Math.PI*2;
  // ── matriser (kolumnvis) ──
  const M={
    persp(f,a,n,b){const t=1/Math.tan(f/2),d=1/(n-b);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(n+b)*d,-1,0,0,2*n*b*d,0])},
    gang(a,b){const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)o[i*4+j]=a[j]*b[i*4]+a[4+j]*b[i*4+1]+a[8+j]*b[i*4+2]+a[12+j]*b[i*4+3];return o},
    // läge, vridning (gir kring y, stigning kring z, roll kring x) och skala
    sta(x,y,z,gir,stig,roll,s){const cy=Math.cos(gir),sy=Math.sin(gir),cz=Math.cos(stig),sz=Math.sin(stig),cx=Math.cos(roll),sx=Math.sin(roll);
      return new Float32Array([cy*cz*s,sz*s,-sy*cz*s,0,(-cy*sz*cx+sy*sx)*s,cz*cx*s,(sy*sz*cx+cy*sx)*s,0,(cy*sz*sx+sy*cx)*s,-cz*sx*s,(-sy*sz*sx+cy*cx)*s,0,x,y,z,1])},
    punkt(m,p){return [m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]]}
  };
  const GEM=`#version 300 es
precision highp float;precision highp int;
uniform vec3 uKam,uSol,uTopp,uMitt,uBotten,uLampP,uLampR,uSkyA,uSkyB;uniform vec4 uV,uLamp;uniform float uTid,uNar;
float vag(vec2 p){return .13*sin(p.x*.55+uTid*.9)+.07*sin(p.x*1.3-uTid*1.25+p.y*.6)+.05*sin(p.y*.9+uTid*.7+p.x*.3);}
vec3 vatten(float y){float t=clamp(-y/uV.w,0.,1.);return t<.5?mix(uTopp,uMitt,t*2.):mix(uMitt,uBotten,t*2.-1.);}
`;
  const LJUS=`
uniform sampler2D uKaust;
float kaust(vec3 p){vec2 q=(p.xz-uSol.xz*p.y/uSol.y)*.115;float a=texture(uKaust,q+uTid*vec2(.013,.009)).r,b=texture(uKaust,q*.83+vec2(.37,.11)-uTid*vec2(.010,.014)).r;return min(a,b);}
vec3 lys(vec3 alb,vec3 n,vec3 p,float ao,float gen,float glans){
  vec3 v=normalize(uKam-p);float y=min(p.y,0.),under=step(p.y,.05);vec3 att=exp(y*uV.y*vec3(2.1,1.,.72));
  float d=dot(n,uSol),w=clamp((d+.45)/1.45,0.,1.);w=mix(w,.5+.5*abs(d),gen);
  vec3 himmel=mix(vatten(y-6.)*.85,mix(vec3(.80,.90,1.),uTopp*1.25,under*.75),n.y*.5+.5);
  float k=kaust(p)*uV.z*exp(y*.055)*clamp(n.y*.8+.35,0.,1.)*under;
  vec3 c=alb*ao*(himmel*.78+w*vec3(1.,.95,.84)*.92+k*vec3(1.05,1.,.85))*mix(vec3(1.),att,under);
  vec3 lv=uLampP-p;float ld=length(lv);lv/=ld;float kon=smoothstep(.55,.95,dot(-lv,uLampR))*.85+.15;
  c+=alb*uLamp.rgb*uLamp.w*kon*clamp(dot(n,lv)*.75+.35,0.,1.)/(1.+ld*ld*.045);
  float f=1.-max(dot(n,v),0.);c+=vatten(y+3.)*f*f*f*.55*(1.-gen*.6)*mix(1.,.25,1.-under);
  vec3 h=normalize(v+uSol);c+=glans*pow(max(dot(n,h),0.),42.)*mix(vec3(1.),att,under)*.8;return c;}
vec3 dimma(vec3 c,vec3 p){float d=max(0.,length(p-uKam)-uNar);float f=1.-exp(-d*uV.x);vec3 v=vatten(mix(min(p.y,0.),min(uKam.y,0.),.25));if(p.y>.02&&uKam.y>-.3)return mix(c,uSkyB,1.-exp(-d*.004));return mix(c,v,f);}
`;
  const FORM=`
layout(location=0) in vec4 aP;layout(location=1) in vec4 aN;layout(location=2) in vec4 aD;
#ifdef INST
layout(location=3) in vec4 iP;layout(location=4) in vec4 iR;layout(location=5) in vec4 iF;
#endif
uniform mat4 uVP,uM;uniform float uSk,uSvaj,uPuff;uniform vec4 uVag,uVag2,uVinge,uKlocka;uniform vec3 uPiv[10];uniform vec4 uLed[10];uniform float uLv;
out vec3 vP,vN,vO,vNo;out float vAo;flat out int vArt;out vec3 vFarg;
vec3 vrid(vec3 v,vec3 k,float a){float c=cos(a),s=sin(a);return v*c+cross(k,v)*s+k*dot(k,v)*(1.-c);}
void main(){
  vec3 p=aP.xyz*uSk,n=aN.xyz;vAo=aN.w*.5+.5;vArt=int(aD.z*255./40.+.5);vO=p;vNo=n;int d=int(aD.x*255.+.5);float w=aD.y;
  float fas=uVag.z,sv=uVag2.w;vFarg=vec3(1.);
#ifdef INST
  fas+=iF.x;sv+=iF.y;vFarg=vec3(iF.z,iF.w,iR.w);
#endif
  if(uPuff>0.){float b=exp(-pow((p.x-.03)/.30,2.));p.yz*=1.+uPuff*b;if(vArt==0&&w>0.)p+=n*w*uPuff*.085;}
  if(d>0){vec4 L=uLed[d];float a=L.w*smoothstep(0.,1.,w*1.6)+uLv*w*sin(w*5.5-uTid*2.1+float(d)*1.9);p=uPiv[d]+vrid(p-uPiv[d],L.xyz,a);n=vrid(n,L.xyz,a);}
  if(uVinge.x!=0.){float r=abs(p.z),s=sign(p.z),q=r/uVinge.w,A=uVinge.x*pow(q,1.5),f=uVinge.z-uVinge.y*q-p.x*2.4;p.y+=A*sin(f);float dz=s*(uVinge.x*1.5*pow(q,.5)/uVinge.w*sin(f)-A*cos(f)*uVinge.y/uVinge.w);n=normalize(vec3(n.x,n.y,n.z-dz*n.y));}
  if(uKlocka.x!=0.){float h=clamp((uKlocka.y-p.y)/uKlocka.z,0.,3.),a=uKlocka.x*min(h,1.2)*sin(uKlocka.w-h*1.5);p.xz*=1.+a;p.y+=a*.22*(1.-min(h,1.));if(h>1.05){float u=h-1.05;p.x+=.05*u*sin(uKlocka.w*.5-u*3.+p.z*9.);p.z+=.05*u*cos(uKlocka.w*.43-u*2.6+p.x*9.);}}
  if(uVag.x!=0.||sv!=0.){float s=clamp((uVag2.x-p.x)/uVag2.y,0.,1.6),e=.05+.95*pow(s,uVag.w),f=uVag.y*s-fas,o=uVag.x*e*sin(f)+sv*s*s,do_=-(uVag.x*(.95*uVag.w*pow(max(s,.001),uVag.w-1.)*sin(f)+e*uVag.y*cos(f))+2.*sv*s)/uVag2.y;
    if(uVag2.z<.5){p.z+=o;n=normalize(vec3(n.x-do_*n.z,n.y,n.z));}else{p.y+=o;n=normalize(vec3(n.x-do_*n.y,n.y,n.z));}}
#ifdef INST
  float cy=cos(iR.x),sy=sin(iR.x),cz=cos(iR.y),sz=sin(iR.y);mat3 R=mat3(cy*cz,sz,-sy*cz,-cy*sz,cz,sy*sz,sy,0.,cy);
  if(uSvaj!=0.){float h=max(p.y,0.)*iP.w;float b=uSvaj*h*h;p.x+=(sin(uTid*.9+iP.x*.7+h*.5)*b+b*.35*sin(uTid*1.9+iP.x+h))/iP.w;p.z+=cos(uTid*.7+iP.x*.5+h*.4)*b*.5/iP.w;}
  vP=R*p*iP.w+iP.xyz;vN=R*n;
#else
  vP=(uM*vec4(p,1.)).xyz;vN=normalize(mat3(uM)*n);
#endif
  gl_Position=uVP*vec4(vP,1.);}`;
  const DJURF=GEM+LJUS+`
in vec3 vP,vN,vO,vNo;in float vAo;flat in int vArt;in vec3 vFarg;out vec4 ut;
uniform sampler2D uTex;uniform vec4 uUV;uniform int uProj;uniform vec3 uIris,uBlick,uLid,uTon;uniform vec4 uOga;uniform float uAlfa,uGlod,uGlans,uSken,uFarg2,uRegn;uniform vec3 uFargB;
void main(){vec3 n=normalize(vN);bool bak=!gl_FrontFacing;if(bak)n=-n;
  vec2 q=uProj==0?vO.xy:vO.xz;vec2 uv=vec2((q.x-uUV.x)/uUV.z,1.-(q.y-uUV.y)/uUV.w);if(uProj==2)uv.y=clamp(uv.y,.004,.996)*.5+(vNo.y<0.?.5:0.);vec3 a=texture(uTex,uv).rgb;a*=a;
#ifdef INST
  a*=vFarg;
#endif
  float gen=0.,blank=uGlans,alfa=uAlfa;
  if(vArt==1){vec3 m=normalize(vNo);vec3 b=normalize(vec3(uBlick.xy,sign(m.z)*uBlick.z));float c=dot(m,b),ri=smoothstep(uOga.y-.03,uOga.y+.02,c),pu=smoothstep(uOga.x-.03,uOga.x+.02,c);
    vec3 iris=uIris*uIris*(.75+.6*smoothstep(uOga.x,uOga.y,c));a=mix(mix(vec3(.02),vec3(.92),uOga.z),iris,ri);a=mix(a,vec3(.006),pu);
    if(m.y>uOga.w||m.y<-uOga.w-.35)a=uLid*uLid;blank=1.;
    vec3 c2=lys(a,n,vP,1.,.25,1.4);vec3 v=normalize(uKam-vP);vec3 h=normalize(v+vec3(-.35,.75,.25));if(m.y<uOga.w)c2+=smoothstep(.962,.975,dot(n,h))*.95;ut=vec4(sqrt(dimma(c2,vP)),1.);return;}
  if(vArt==2){gen=.6;a*=.74;}if(vArt==5){a=vec3(.90,.85,.70);blank=.8;}
  vec3 c;if(vArt==3){c=a*(1.1+uGlod*1.6);if(uRegn>0.){float f=vO.y*3.2-uTid*.55;c=mix(c,(.55+.5*cos(6.283*(f+vec3(0.,.33,.67))))*(.55+.45*sin(vO.y*160.-uTid*9.))*uRegn,.9);alfa=1.;ut=vec4(sqrt(c),.95);return;}}else c=lys(mix(a*uTon,uFargB*(.6+a),uFarg2),n,vP,vAo,gen,blank);
  if(vArt==4){c=a*(.75+.5*n.y)+.06;alfa*=.9;}
  if(uAlfa<1.){vec3 v=normalize(uKam-vP);float f=1.-abs(dot(n,v));alfa*=.30+.95*f*f;c=c*.85+uTopp*f*.55+a*uSken;}
  c=dimma(c,vP);ut=vec4(sqrt(max(c,0.)),alfa);}`;
  const TERRV=GEM+`layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec4 aF;uniform mat4 uVP;uniform float uDx;out vec3 vP,vN;out vec4 vF;void main(){vP=aP+vec3(uDx,0,0);vN=aN;vF=aF;gl_Position=uVP*vec4(vP,1.);}`;
  const TERRF=GEM+LJUS+`in vec3 vP,vN;in vec4 vF;out vec4 ut;uniform sampler2D uBrus;uniform vec4 uMark;
void main(){vec2 q=vec2(vP.x-uMark.w,vP.z);float a=texture(uBrus,q*.0416667).r,b=texture(uBrus,q*.2083333+.3).r,g=texture(uBrus,q*.8958333).r;vec3 n=normalize(vN);
  float rip=sin(q.x*3.0761+a*9.+q.y*1.1+b*3.);n=normalize(n+vec3(rip*.13*uMark.x*vF.a,0.,(b-.5)*.5)+vec3(b-.5,0.,g-.5)*uMark.y*(1.3-vF.a));
  vec3 c=vF.rgb*vF.rgb*(.72+.42*a+.22*(b-.5)+.16*(g-.5)+.05*rip*uMark.x*vF.a);c=lys(c,n,vP,.55+.45*smoothstep(-.2,.9,vN.y),0.,uMark.z);ut=vec4(sqrt(max(dimma(c,vP),0.)),1.);}`;
  const BAKV=GEM+`layout(location=0) in vec2 aP;uniform vec4 uHalv;out vec3 vR;void main(){vR=vec3(aP*uHalv.xy+uHalv.zw,-1.);gl_Position=vec4(aP,.99999,1.);}`;
  const BAKF=GEM+`in vec3 vR;out vec4 ut;uniform sampler2D uBrus;uniform vec4 uSky;
float mol(vec2 p){return texture(uBrus,p).r*.6+texture(uBrus,p*2.3+.2).r*.3+texture(uBrus,p*5.1).r*.1;}
void main(){vec3 r=vR;float tg=uKam.z-2.2;vec3 g=uKam+r*tg;if(g.y>vag(g.xz)){
    float h=clamp(r.y*1.7,0.,1.);vec3 c=mix(uSkyB,uSkyA,pow(h,.7));vec2 q=vec2(r.x*.16+uKam.x*.0015+uTid*.0012,r.y*.34);float m=smoothstep(uSky.x,uSky.x+.22,mol(q+.4)+.10*(1.-h));c=mix(c,vec3(1.,.985,.96),m*uSky.y*smoothstep(.0,.05,r.y));
    float s=distance(r.xy,uSky.zw);c+=vec3(1.,.86,.55)*(smoothstep(.085,.075,s)*.8+.35*exp(-s*5.));ut=vec4(sqrt(c),1.);return;}
  vec3 p=uKam+r*(uKam.z+26.);float y=min(p.y,0.);vec3 c=vatten(y);float sx=p.x-p.y*.42-uKam.x*.35;
  float s=texture(uBrus,vec2(sx*.011+uTid*.0035,.13)).r*.55+texture(uBrus,vec2(sx*.027-uTid*.005,.61)).r*.45;s=smoothstep(.46,.72,s)*exp(y*uV.y*3.2)*smoothstep(-58.,0.,y);c+=s*mix(uTopp,vec3(1.,.97,.85),.45)*.34*clamp(uV.z,0.,1.);
  c+=uTopp*.22*exp(y*.16);ut=vec4(sqrt(max(c,0.)),1.);}`;
  const YTAV=GEM+`layout(location=0) in vec2 aP;uniform mat4 uVP;out vec3 vP;void main(){float z=2.2-aP.y*aP.y*110.;float x=uKam.x+aP.x*(18.+(2.2-z)*1.05);vP=vec3(x,vag(vec2(x,z)),z);gl_Position=uVP*vec4(vP,1.);}`;
  const YTAF=GEM+LJUS+`in vec3 vP;out vec4 ut;uniform sampler2D uBrus;
void main(){float e=.12;vec2 q=vP.xz;vec3 n=normalize(vec3(vag(q-vec2(e,0))-vag(q+vec2(e,0)),2.*e,vag(q-vec2(0,e))-vag(q+vec2(0,e))));float a=texture(uBrus,q*.13+uTid*.02).r-.5,b=texture(uBrus,q*.31-uTid*vec2(.03,.015)).r-.5;n=normalize(n+vec3(a+b,0.,a-b)*.55);vec3 v=normalize(uKam-vP);float d=length(vP-uKam);
  if(gl_FrontFacing){float f=pow(1.-max(dot(n,v),0.),4.);vec3 c=mix(uTopp*.72,mix(uSkyB,uSkyA,.35),.12+.75*f);c+=pow(max(dot(n,normalize(v+uSol)),0.),90.)*vec3(1.,.93,.75)*1.5;c+=smoothstep(2.0,2.2,vP.z)*.3;c=mix(c,uSkyB,1.-exp(-max(0.,d-20.)*.016));ut=vec4(sqrt(c),.97);}
  else{float k=kaust(vec3(vP.x*1.4,0.,vP.z*1.4));vec3 c=uTopp*(1.05+a*.9)+k*vec3(1.,1.,.9)*.9+pow(max(dot(-n,v),0.),3.)*.25;c=dimma(c,vec3(vP.x,-.1,vP.z));ut=vec4(sqrt(c),.96);}}`;
  const GLASV=GEM+`layout(location=0) in vec2 aP;uniform mat4 uVP;out vec3 vP;out float vU;void main(){float x=uKam.x+aP.x*19.;float y=vag(vec2(x,2.2));vU=aP.y;vP=vec3(x,y-aP.y*aP.y*60.,2.2);gl_Position=uVP*vec4(vP,1.);}`;
  const GLASF=GEM+`in vec3 vP;in float vU;out vec4 ut;uniform sampler2D uBrus;void main(){float d=vU*vU*60.;float b=texture(uBrus,vec2(vP.x*.12+uTid*.02,d*.5)).r;float s=smoothstep(.17+.1*b,.06,d);vec3 c=mix(sqrt(uTopp)*1.05,vec3(1.),s);ut=vec4(c,mix(.20*exp(-d*.10),.82,s));}`;
  const BUBV=GEM+`layout(location=0) in vec2 aP;layout(location=3) in vec4 iP;layout(location=4) in vec4 iF;uniform mat4 uVP;out vec2 vQ;out vec3 vP;flat out vec4 vF;void main(){vQ=aP;vF=iF;float w=1.+.10*sin(uTid*7.+iF.x*40.);vP=iP.xyz+vec3(aP.x*iP.w*w,aP.y*iP.w/w,0.);gl_Position=uVP*vec4(vP,1.);}`;
  const BUBF=GEM+`in vec2 vQ;in vec3 vP;flat in vec4 vF;out vec4 ut;void main(){float r=length(vQ);if(r>1.)discard;if(vF.w>0.){ut=vec4(sqrt(mix(vatten(vP.y),vec3(.62,.54,.38)*(.35+uTopp),.6)),(1.-r*r)*(1.-r)*vF.z);return;}float k=smoothstep(.62,.97,r)*smoothstep(1.,.95,r);float h=smoothstep(.24,.10,distance(vQ,vec2(-.36,.42)))+.5*smoothstep(.16,.06,distance(vQ,vec2(.38,-.40)));vec3 c=mix(mix(vatten(vP.y+4.),vec3(1.),.72),vec3(1.),h);float reg=vF.y;vec3 rb=.5+.5*cos(6.283*(vQ.y*.35+vQ.x*.15+vF.x+vec3(0.,.33,.67)));c=mix(c,rb,reg*.55*(1.-h));
  float a=clamp(k*.85+h+.07+reg*.10,0.,1.)*vF.z;ut=vec4(sqrt(c),a);}`;
  const GLODV=GEM+`layout(location=0) in vec2 aP;layout(location=3) in vec4 iP;layout(location=4) in vec4 iF;uniform mat4 uVP;out vec2 vQ;flat out vec4 vF;void main(){vQ=aP;vF=iF;gl_Position=uVP*vec4(iP.xyz+vec3(aP*iP.w,0.),1.);}`;
  const GLODF=GEM+`in vec2 vQ;flat in vec4 vF;out vec4 ut;void main(){float r=length(vQ);float a=exp(-r*r*5.)-.0067;if(a<0.)discard;ut=vec4(vF.rgb*a*vF.a,0.);}`;
  const KONF=GEM+`in vec3 vP,vN,vO,vNo;in float vAo;flat in int vArt;in vec3 vFarg;out vec4 ut;uniform float uAlfa;uniform vec3 uTon;void main(){float u=clamp(-vO.y,0.,1.);ut=vec4(uTon*uAlfa*pow(1.-u,1.6)*smoothstep(0.,.06,u)*pow(abs(dot(normalize(vN),normalize(uKam-vP))),1.5),0.);}`;

  function prog(v,f,def=''){
    const mk=(t,s)=>{const o=gl.createShader(t);if(def)s=s.replace('#version 300 es\n','#version 300 es\n'+def+'\n');gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o)+'\n'+s.split('\n').slice(0,3).join('\n'));return o};
    const p=gl.createProgram();gl.attachShader(p,mk(gl.VERTEX_SHADER,v));gl.attachShader(p,mk(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
    const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const q=gl.getActiveUniform(p,i);u[q.name.replace('[0]','')]=gl.getUniformLocation(p,q.name)}
    return {p,u};
  }
  function buf(typ,data,bruk){const b=gl.createBuffer();gl.bindBuffer(typ,b);gl.bufferData(typ,data,bruk||gl.STATIC_DRAW);return b}
  function textur(bild,opt={}){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
    if(bild)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,bild);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(opt.farg||[255,255,255,255]));
    const w=opt.rep?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);if(bild){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)}else gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);return t}
  const bitmapp=blob=>new Promise((ok,nej)=>{const u=URL.createObjectURL(blob),i=new Image();i.onload=()=>{ok(i);URL.revokeObjectURL(u)};i.onerror=nej;i.src=u});
  function start(canvas){
    duk=canvas;gl=duk.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});if(!gl)return false;
    P.djur=prog(GEM+FORM,DJURF);P.stim=prog(GEM+FORM,DJURF,'#define INST');P.terr=prog(TERRV,TERRF);P.bak=prog(BAKV,BAKF);P.yta=prog(YTAV,YTAF);P.glas=prog(GLASV,GLASF);P.bub=prog(BUBV,BUBF);P.glod=prog(GLODV,GLODF);P.kon=prog(GEM+FORM,KONF);
    kvad=buf(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]));
    // ytan och glaset: rutnät
    const nat=(nx,ny,x0,x1)=>{const v=[],f=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)v.push(x0+(x1-x0)*i/nx,j/ny);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;f.push(a,a+1,a+nx+1,a+1,a+nx+2,a+nx+1)}return {v:buf(gl.ARRAY_BUFFER,new Float32Array(v)),f:buf(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(f)),n:f.length}};
    B.yta=nat(70,34,-1,1);B.glas=nat(90,10,-1,1);B.inst=gl.createBuffer();B.bub=gl.createBuffer();vit=textur(null);
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);return true;
  }
  async function laddaTextur(namn,url){const i=new Image();i.src=url;await i.decode();T[namn]=textur(i,{rep:true})}
  // En fil med modeller: [längd][beskrivning][data], se verktyg/barn/hav.py
  async function laddaModeller(url){
    const r=await fetch(url);if(!r.ok)throw new Error(url);const a=await r.arrayBuffer(),n=new DataView(a).getUint32(0,true),L=JSON.parse(new TextDecoder().decode(new Uint8Array(a,4,n))),b=4+n,ut={};
    await Promise.all(L.map(async h=>{const d=([o,l])=>new Uint8Array(a,b+o,l);h.vb=buf(gl.ARRAY_BUFFER,d(h.v));h.ib=buf(gl.ELEMENT_ARRAY_BUFFER,d(h.i));const im=await bitmapp(new Blob([d(h.t)],{type:'image/webp'}));h.tex=textur(im);h.pivf=new Float32Array(h.piv.flat());ut[h.namn]=h}));return ut;
  }
  function nat3(v,n,f,farg){return {v:buf(gl.ARRAY_BUFFER,v),n:buf(gl.ARRAY_BUFFER,n),c:buf(gl.ARRAY_BUFFER,farg),f:buf(gl.ELEMENT_ARRAY_BUFFER,f),antal:f.length,typ:f instanceof Uint32Array?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT}}
  // En modell gjord i webbläsaren (växter): samma format som filerna
  function modell(namn,v,n,f,farg,uv){const m=Math.max(...v.map(Math.abs)),k=v.length/3,a=new ArrayBuffer(k*16),p=new Int16Array(a),q=new Int8Array(a),w=new Uint8Array(a);for(let i=0;i<k;i++){for(let j=0;j<3;j++){p[i*8+j]=Math.round(v[i*3+j]/m*32767);q[i*16+8+j]=Math.round(n[i*3+j]*127)}w[i*16+11]=255;w[i*16+14]=80}
    return {namn,skala:m,uv,proj:'xy',pivf:new Float32Array(30),oga:{iris:'#000000',pupill:.5,ring:.9,vit:0},ni:f.length,vb:buf(gl.ARRAY_BUFFER,w),ib:buf(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(f)),tex:textur(farg)}}

  // ── en bild ──
  let R=null;      // det som gäller för hela bilden: kameran, ljuset, vattnet
  function mat(){const k=duk.clientWidth||innerWidth,h=duk.clientHeight||innerHeight;dpr=Math.min(Motor.maxdpr,devicePixelRatio||1);const w=Math.round(k*dpr),e=Math.round(h*dpr);if(duk.width!==w||duk.height!==e){duk.width=w;duk.height=e}storlek=[k,h]}
  // öga: kamerans höjd. Den får skilja sig från bildens mitt, så att ön syns över vattenytan även när bilden visar mest hav
  function kamera(x,y,halvw,halvh,D=17,oga=y){const a=storlek[0]/storlek[1];let hh=Math.max(halvh,halvw/a),hw=hh*a;const f=2*Math.atan(hh/D),P=M.persp(f,a,1,160);P[9]=(y-oga)/hh;const VP=M.gang(P,new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,-x,-oga,-D,1]));return {x,y:oga,mitt:y,D,hw,hh,VP}}
  function borja(r){R=r;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,duk.width,duk.height);gl.depthMask(true);gl.disable(gl.BLEND);gl.clear(gl.DEPTH_BUFFER_BIT);for(const k in P)P[k].satt=false;B.nu=null}
  const v3=(u,a)=>u&&gl.uniform3f(u,a[0],a[1],a[2]);
  function bruk(p){if(B.nu===p)return p.u;B.nu=p;gl.useProgram(p.p);const u=p.u;if(!p.satt){p.satt=true;const k=R.kam,v=R.v;v3(u.uKam,[k.x,k.y,k.D]);v3(u.uSol,v.sol);v3(u.uTopp,v.topp);v3(u.uMitt,v.mitt);v3(u.uBotten,v.botten);v3(u.uSkyA,v.skyA);v3(u.uSkyB,v.skyB);u.uV&&gl.uniform4f(u.uV,v.dimma,v.mork,v.kaustik,v.djup);u.uTid&&gl.uniform1f(u.uTid,R.tid);u.uNar&&gl.uniform1f(u.uNar,k.D);u.uVP&&gl.uniformMatrix4fv(u.uVP,false,k.VP);v3(u.uLampP,R.lamp.p);v3(u.uLampR,R.lamp.r);u.uLamp&&gl.uniform4f(u.uLamp,...R.lamp.f,R.lamp.s);u.uKaust&&(gl.activeTexture(gl.TEXTURE1),gl.bindTexture(gl.TEXTURE_2D,T.kaustik),gl.uniform1i(u.uKaust,1));u.uBrus&&(gl.activeTexture(gl.TEXTURE2),gl.bindTexture(gl.TEXTURE_2D,T.brus),gl.uniform1i(u.uBrus,2));u.uTex&&gl.uniform1i(u.uTex,0)}return u}
  function platt(b,n=4){gl.bindBuffer(gl.ARRAY_BUFFER,b);for(let i=1;i<6;i++){gl.disableVertexAttribArray(i);gl.vertexAttribDivisor(i,0)}gl.enableVertexAttribArray(0);gl.vertexAttribDivisor(0,0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)}
  function bakgrund(){const p=P.bak,u=bruk(p),v=R.v;gl.uniform4f(u.uHalv,R.kam.hw/R.kam.D,R.kam.hh/R.kam.D,0,(R.kam.mitt-R.kam.y)/R.kam.D);gl.uniform4f(u.uSky,...v.moln);platt(kvad);gl.disable(gl.DEPTH_TEST);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.enable(gl.DEPTH_TEST)}
  function terrang(t,dx,mark){const u=bruk(P.terr);gl.uniform1f(u.uDx,dx);gl.uniform4f(u.uMark,...mark,dx);for(let i=3;i<6;i++)gl.disableVertexAttribArray(i);[[t.v,3,gl.FLOAT,false],[t.n,3,gl.FLOAT,false],[t.c,4,gl.UNSIGNED_BYTE,true]].forEach((q,i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,q[0]);gl.enableVertexAttribArray(i);gl.vertexAttribDivisor(i,0);gl.vertexAttribPointer(i,q[1],q[2],q[3],0,0)});gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,t.f);gl.drawElements(gl.TRIANGLES,t.antal,t.typ,0)}
  const hexc={};const hex=h=>hexc[h]||(hexc[h]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255));
  const NOLL4=[0,0,0,0],LED0=new Float32Array(40);
  function modellAttr(m){gl.bindBuffer(gl.ARRAY_BUFFER,m.vb);for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribDivisor(i,0)}gl.vertexAttribPointer(0,4,gl.SHORT,true,16,0);gl.vertexAttribPointer(1,4,gl.BYTE,true,16,8);gl.vertexAttribPointer(2,4,gl.UNSIGNED_BYTE,true,16,12);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ib)}
  function satt(u,m,o){gl.uniform1f(u.uSk,m.skala);gl.uniform4fv(u.uVag,o.vag||NOLL4);gl.uniform4fv(u.uVag2,o.vag2||NOLL4);gl.uniform4fv(u.uVinge,o.vinge||NOLL4);gl.uniform4fv(u.uKlocka,o.klocka||NOLL4);gl.uniform1f(u.uLv,o.lv||0);gl.uniform1f(u.uSvaj,o.svaj||0);gl.uniform1f(u.uPuff,o.puff||0);gl.uniform3fv(u.uPiv,m.pivf);gl.uniform4fv(u.uLed,o.led||LED0);
    if(!u.uTex)return;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,m.tex);gl.uniform4f(u.uUV,...m.uv);gl.uniform1i(u.uProj,{xy:0,xz:1,xz2:2}[m.proj]);const e=m.oga;v3(u.uIris,hex(e.iris));v3(u.uLid,hex(e.lock||'#8a7a66'));v3(u.uBlick,o.blick||[.18,.05,1]);gl.uniform4f(u.uOga,o.pupill||e.pupill,e.ring,e.vit,o.lock===undefined?1.2:o.lock);v3(u.uTon,o.ton||[1,1,1]);gl.uniform1f(u.uAlfa,o.alfa||1);gl.uniform1f(u.uGlod,o.glod||0);gl.uniform1f(u.uGlans,o.glans===undefined?(m.glans||.25):o.glans);gl.uniform1f(u.uSken,o.sken||0);gl.uniform1f(u.uFarg2,o.farg2||0);gl.uniform1f(u.uRegn,o.regn||0);v3(u.uFargB,o.fargB||[1,1,1])}
  function rita(m,mtx,o={}){const u=bruk(o.kon?P.kon:P.djur);modellAttr(m);for(let i=3;i<6;i++)gl.disableVertexAttribArray(i);gl.uniformMatrix4fv(u.uM,false,mtx);satt(u,m,o);if(o.kon){gl.uniform1f(u.uAlfa,o.alfa);v3(u.uTon,o.ton)}gl.drawElements(gl.TRIANGLES,m.ni,gl.UNSIGNED_SHORT,0)}
  // Många likadana: data = 12 tal var: x y z skala, gir stigning – färg b, fas böj färg r färg g
  function ritaManga(m,data,n,o={}){if(!n)return;const u=bruk(P.stim);modellAttr(m);const b=o.buf||B.inst;gl.bindBuffer(gl.ARRAY_BUFFER,b);if(!o.buf)gl.bufferData(gl.ARRAY_BUFFER,data.subarray(0,n*12),gl.DYNAMIC_DRAW);for(let i=0;i<3;i++){gl.enableVertexAttribArray(3+i);gl.vertexAttribPointer(3+i,4,gl.FLOAT,false,48,i*16);gl.vertexAttribDivisor(3+i,1)}satt(u,m,o);gl.drawElementsInstanced(gl.TRIANGLES,m.ni,gl.UNSIGNED_SHORT,0,n)}
  const fastBuf=d=>buf(gl.ARRAY_BUFFER,d);
  function rutnat(p,b){bruk(p);platt(b.v);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b.f);gl.drawElements(gl.TRIANGLES,b.n,gl.UNSIGNED_SHORT,0)}
  function blanda(typ){if(!typ){gl.disable(gl.BLEND);gl.depthMask(true);return}gl.enable(gl.BLEND);gl.depthMask(false);if(typ==='ljus')gl.blendFunc(gl.ONE,gl.ONE);else gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)}
  function yta(){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);rutnat(P.yta,B.yta)}
  function glas(){blanda('a');rutnat(P.glas,B.glas);blanda()}
  function prickar(data,n,glod){if(!n)return;blanda(glod?'ljus':'a');const p=glod?P.glod:P.bub;bruk(p);platt(kvad);gl.bindBuffer(gl.ARRAY_BUFFER,B.bub);gl.bufferData(gl.ARRAY_BUFFER,data.subarray(0,n*8),gl.DYNAMIC_DRAW);for(let i=0;i<2;i++){gl.enableVertexAttribArray(3+i);gl.vertexAttribPointer(3+i,4,gl.FLOAT,false,32,i*16);gl.vertexAttribDivisor(3+i,1)}gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n);blanda()}
  function slapp(ms){for(const k in ms){const m=ms[k];gl.deleteBuffer(m.vb);gl.deleteBuffer(m.ib);gl.deleteTexture(m.tex)}}
  const vagor=(x,z,t)=>.13*Math.sin(x*.55+t*.9)+.07*Math.sin(x*1.3-t*1.25+z*.6)+.05*Math.sin(z*.9+t*.7+x*.3);
  return {M,start,laddaTextur,laddaModeller,modell,nat3,mat,kamera,borja,bakgrund,terrang,rita,ritaManga,fastBuf,yta,glas,blanda,prickar,slapp,hex,vagor,maxdpr:2,get gl(){return gl},get storlek(){return storlek}};
})();
