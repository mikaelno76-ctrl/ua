/* Barnläget – spelet: ubåten Knubbis, kameran, bubblorna, upptäckterna och rutorna på skärmen.
   Inget går att förlora. Man åker runt ön, tittar på djuren och blåser bubblor på dem. */
'use strict';
(()=>{
const $=id=>document.getElementById(id),M=Motor.M,TAU=Math.PI*2,VARV=96,nr=Sprak.koder.indexOf(Sprak.kod),O=window.O=id=>ORD[id][nr],NAMN=['ost','trop','ark','djup'];
const kl=(x,a,b)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{const t=kl((x-a)/(b-a),0,1);return t*t*(3-2*t)},vin=a=>a-TAU*Math.round(a/TAU),sl=(a,b)=>a+Math.random()*(b-a),runt=x=>x-VARV*Math.round(x/VARV);
const slump=n=>{let s=n>>>0;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const PROV=new URLSearchParams(location.search).has('prov');
let ALLA=NAMN.flatMap(v=>VARLD[v].djur),bok=new Set();try{bok=new Set(JSON.parse(localStorage.getItem('ua_barn_v1')||'[]').filter(x=>ALLA.includes(x)))}catch(e){}
const sparabok=()=>{try{localStorage.setItem('ua_barn_v1',JSON.stringify([...bok]))}catch(e){}};

// ── världen ──
let V=null,namn='',bm=null,wm=null,terr=null,PRYL=[],D=[],hittat=new Set(),tid=0,dt=0,igang=false,laddar=false;
function botten(x,z){const k=x/VARV*TAU;let y=-V.djup+.75*Math.sin(k*2+.7)+.55*Math.sin(k*5+z*.21+2)+.25*Math.sin(k*9-z*.35);
  for(const q of V.kullar){const dx=runt(x-q[0]),dz=(z-q[1])*1.15,d=(dx*dx+dz*dz)/(q[3]*q[3]);if(d<6)y+=q[2]*Math.exp(-d*1.4)}
  const t=sm(-5.5,-15.5,z);if(t>0){const dx=Math.abs(runt(x)),o=1-sm(8.5,27,dx),h=.5+.5*Math.sin(k*3+1.3)+.3*Math.sin(k*7+z*.2);y+=t*((V.djup-1.2)*o+V.djup*.30*h*(1-o)+Math.sin(k*23+z)*.35)}return Math.min(y,-1.1)}
function byggbotten(){        // prylarna först: bottnen är mörkare intill det som står på den
  const skugga=[];for(const g of PRYL)if(!g.svaj||g.m==='anemon')for(const p of g.L)if(g.m!=='sjostjarna')skugga.push([p.x,p.z,p.s*(g.m==='vrak'?.42:.34)]);if(KI)skugga.push([KI.x,KI.z,KI.s*.35]);
  const nx=168,nz=36,n=(nx+1)*(nz+1),v=new Float32Array(n*3),N=new Float32Array(n*3),c=new Uint8Array(n*4),f=new Uint16Array(nx*nz*6),h=s=>Motor.hex(s),[s0,s1]=V.sand.map(h),[k0,k1]=V.sten.map(h),[t0,t1]=V.topp.map(h),r=slump(4);let i=0;
  for(let j=0;j<=nz;j++){const z=8-45*Math.pow(j/nz,1.35);for(let q=0;q<=nx;q++,i++){const x=(q/nx-.5)*VARV,y=botten(x,z),e=.35,dx=(botten(x+e,z)-botten(x-e,z))/(2*e),dz=(botten(x,z+e)-botten(x,z-e))/(2*e),l=Math.hypot(dx,1,dz);v[i*3]=x;v[i*3+1]=y;v[i*3+2]=z;N[i*3]=-dx/l;N[i*3+1]=1/l;N[i*3+2]=-dz/l;
    let sk=1;for(const q of skugga){const a=runt(x-q[0]),b=z-q[1],d=(a*a+b*b)/(q[2]*q[2]);if(d<5)sk*=1-.42*Math.exp(-d*.9)}
    const k=x/VARV*TAU,b=.5+.25*Math.sin(k*13+z*.9)+.25*Math.sin(k*29-z*1.7+2),sten=kl(sm(.35,.95,Math.hypot(dx,dz)+.25*(b-.5)),0,1),grund=sm(-V.djup*.55,-4,y)*.8;for(let u=0;u<3;u++){let C=mix(s0[u],s1[u],b);C=mix(C,mix(k0[u],k1[u],b),sten);C=mix(C,mix(t0[u],t1[u],b),grund*(.5+.5*b));c[i*4+u]=C*255*sk}c[i*4+3]=255*(1-sten)*(1-grund)}}
  i=0;for(let j=0;j<nz;j++)for(let q=0;q<nx;q++){const a=j*(nx+1)+q;f[i++]=a;f[i++]=a+1;f[i++]=a+nx+1;f[i++]=a+1;f[i++]=a+nx+2;f[i++]=a+nx+1}
  const g=Motor.gl;if(terr)[terr.v,terr.n,terr.c,terr.f].forEach(b=>g.deleteBuffer(b));terr=Motor.nat3(v,N,f,c)}
function byggprylar(){
  const r=slump(namn.length*77+namn.charCodeAt(0)),grupp={},fast=V.fasta.map(q=>[q[1],q[2],q[3]*.5]),lagg=(m,p)=>(grupp[m]=grupp[m]||{m,svaj:0,L:[]}).L.push(p);
  for(const [m,x,z,s,gir,sank,svaj] of V.fasta){lagg(m,{x,y:botten(x,z)-sank*s*.5,z,s,g:gir,r:1,gr:1,b:1});if(svaj)grupp[m].svaj=svaj}
  for(const [m,antal,z0,z1,s0,s1,sank,svaj] of V.pryl){for(let i=0;i<antal;i++){let x,z,s,ok=false;for(let f=0;f<40&&!ok;f++){x=((i+r())/antal-.5)*VARV+(r()-.5)*(5+f*.8);z=mix(z0,z1,r());s=mix(s0,s1,r());ok=Math.hypot(botten(x+.4,z)-botten(x-.4,z),botten(x,z+.4)-botten(x,z-.4))<(svaj?1.1:.75)&&fast.every(q=>Math.hypot(runt(x-q[0]),z-q[1])>q[2]+s*.42)}if(!ok)continue;fast.push([x,z,s*(svaj?.34:.5)]);const t=m==='sjostjarna'?[[1,.42,.25],[1,.62,.2],[.72,.35,.75],[1,.5,.55]][Math.floor(r()*4)]:[mix(.9,1.1,r()),mix(.9,1.1,r()),mix(.9,1.1,r())];lagg(m,{x,y:botten(x,z)-sank*s*.5,z,s,g:r()*TAU,r:t[0],gr:t[1],b:t[2]})}if(svaj&&grupp[m])grupp[m].svaj=svaj}
  PRYL=Object.values(grupp);PRYL.forEach(g=>g.data=new Float32Array(g.L.length*12));
}

// ── kameran och ubåten ──
const bat={x:0,y:-2,vx:0,vy:0,gir:-.25,gv:0,stig:0,hall:1,prop:0,fart:0,mun:0,mg:-.6,vift:0,blund:2},cam={x:0,y:-4};let kam=null,mal=null,knappar={},autopilot=null,skydd=0;
const H={runt,botten,bat,tid:0,dt:0,m:null,D:null,sandton:[.6,.5,.35],kx:x=>cam.x+runt(x-cam.x),vag:(x,z)=>Motor.vagor(H.kx(x),z,tid),avst:a=>Math.hypot(runt(a.x-bat.x),a.y-bat.y),hors:a=>kl(1.3-Math.abs(runt(a.x-cam.x))/12,0,1),ljud:(n,v,t)=>Ljud.en(n,v,t)};

// ── bubblor, sand, stänk, glitter ──
const BUB=[],GLI=[],DAMM=[],glasko=[],glod=[];const buf=new Float32Array(900*8),buf2=new Float32Array(900*8);
const bubbla=(x,y,z,r,o)=>{if(BUB.length<420)BUB.push(Object.assign({x,y,z,r,vx:0,vy:1.6+r*2.2,vz:0,t:0,f:Math.random(),reg:0,stor:false,l:30},o))};
H.smabubbla=(x,y,z)=>bubbla(x,y,z,sl(.04,.11));H.pust=(x,y,z,n)=>{for(let i=0;i<n;i++)bubbla(H.kx(x)+sl(-.3,.3),y+sl(-.2,.2),z+sl(-.2,.2),sl(.05,.16),{vx:sl(-1.2,1.2),vy:sl(.8,2.6)})};
H.ring=(x,y,z,h)=>{const d=h>0?1:-1;for(let i=0;i<26;i++){const a=i/26*TAU;bubbla(x,y,z,.12,{ring:{a,R:.25},vx:d*2.1,vy:.25,reg:.4,l:3.6,rx:x,ry:y,rz:z})}};
H.stank=(x,z,n)=>{for(let i=0;i<n;i++)GLI.push({x:x+sl(-.5,.5),y:.1,z:z+sl(-.2,.4),vx:sl(-1.8,1.8),vy:sl(2,5.5),vz:0,r:sl(.05,.13),t:0,l:1.3,typ:'d'})};
H.damm=(x,y,z,n)=>{for(let i=0;i<n;i++)DAMM.push({x:H.kx(x)+sl(-.9,.9),y:y+sl(0,.3),z:z+sl(-.2,.5),vx:sl(-.7,.7),vy:sl(.1,.8),r:sl(.35,.8),t:0,l:sl(1.2,2.4)})};
H.glas=(m,W,o)=>glasko.push([m,W,o]);H.glod=(x,y,z,r,a,b,c,s)=>{if(glod.length<280)glod.push(x,y,z,r,a,b,c,s)};
function glitter(x,y,z,n,s=1){for(let i=0;i<n;i++){const a=Math.random()*TAU,v=sl(1.2,4.2)*s;GLI.push({x:H.kx(x),y,z:z+.6,vx:Math.cos(a)*v,vy:Math.sin(a)*v+.8,vz:sl(0,1),r:sl(.10,.26)*s,t:0,l:sl(.7,1.5),typ:'g',c:[[1,.85,.35],[1,1,.85],[.55,1,.95],[1,.6,.75]][i%4]})}}
const FORM={hjarta:Array.from({length:22},(_,i)=>{const a=i/22*TAU;return[16*Math.sin(a)**3/17,(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/17]}),stjarna:Array.from({length:20},(_,i)=>{const a=i/20*TAU+Math.PI/2,k=(i%4)/4,h=Math.abs(k-.5)*2,r=mix(.45,1.05,h);return[Math.cos(a)*r,Math.sin(a)*r]}),ring:Array.from({length:18},(_,i)=>[Math.cos(i/18*TAU)*.9,Math.sin(i/18*TAU)*.9]),fisk:[[-1,.5],[-1,-.5],[-.75,.25],[-.75,-.25],[-.5,0],[-.25,.25],[-.25,-.25],[0,.42],[0,-.42],[.3,.48],[.3,-.48],[.6,.40],[.6,-.40],[.85,.2],[.85,-.2],[.98,0],[.55,.12]]};
let tryck=0,hallt=0;
function blas(){       // den stora knappen
  tryck++;$('bubbla').classList.remove('puls');const h=bat.hall,x=bat.x+h*1.5,y=bat.y+.55;Ljud.ton();bat.vift=.5;
  let bast=null,bd=8.5;for(const a of D){if(a.bak)continue;const dx=runt(a.x-bat.x),d=Math.hypot(dx,a.y-bat.y)-a.s*.35;if(d<bd&&syns(a)){bd=d;bast=a}}
  bubbla(x,y,1,.42,{stor:true,mal:bast,vx:h*2.2,vy:1.1,reg:1,l:7});for(let i=0;i<6;i++)bubbla(x+sl(-.1,.3)*h,y+sl(-.15,.15),.9,sl(.06,.16),{vx:h*sl(1,3),vy:sl(.8,2.2),reg:.5});
  if(tryck%4===0){const n=['hjarta','stjarna','fisk','ring'][(tryck/4-1)%4];FORM[n].forEach(([a,b])=>bubbla(x+h*1.1,y+.9,.7,.13,{form:[a*1.15*(n==='fisk'?h:1),b*1.15],fx:x+h*1.1,fy:y+.9,vy:1.0,reg:1,l:9}))}
  if(bast&&!hittat.has(bast.n))setTimeout(()=>hitta(bast),420);
}
const syns=a=>{const k=17/(17-a.z),sx=Math.abs(runt(a.x-cam.x))*k;return sx<kam.hw+a.s*.3&&Math.abs((a.y-kam.y)*k-(kam.mitt-kam.y))<kam.hh+a.s*.3};
const skarm=(x,y,z)=>{const k=17/(17-z);return[(runt(x-cam.x)*k/kam.hw*.5+.5)*Motor.storlek[0],(.5-((y-kam.y)*k-(kam.mitt-kam.y))/kam.hh*.5)*Motor.storlek[1]]};

// ── upptäckter och kapten Mås ──
const ruta=$('ruta');let ko=[],pratar=null,rutt=0;
function saga(id,rubrik,bild){if(pratar===id)return;ko=ko.filter(q=>q[0]!==id);ko.push([id,rubrik,bild]);if(ko.length>3)ko.splice(0,ko.length-3);if(!pratar)nasta()}
function nasta(){const q=ko.shift();if(!q){pratar=null;rutt=setTimeout(()=>{ruta.classList.remove('syns')},900);return}clearTimeout(rutt);pratar=q[0];$('rnamn').textContent=q[1]||'';$('rnamn').hidden=!q[1];$('rtext').textContent=O(q[0]);ruta.classList.add('syns');const p=pratar;Ljud.sag(p).then(()=>{if(pratar===p){pratar=null;nasta()}})}
function avbryt(){ko=[];pratar=null;Ljud.tyst()}
const saDjur=n=>{avbryt();saga('d_'+n,O('n_'+n))};
let senast=0,sagt={};
function hitta(a){
  const n=a.n;if(!igang||hittat.has(n))return;hittat.add(n);bok.add(n);sparabok();senast=tid;glitter(a.x,a.y,a.z,26,kl(a.s/3,.7,1.5));Ljud.en('gnistra',.35);bat.vift=1.2;const i=V.djur.indexOf(n),s=$('rad').children[i];s.classList.add('ny','hittad');s.setAttribute('aria-label',O('n_'+n));setTimeout(()=>s.classList.remove('ny'),1400);
  if(pratar&&!pratar.startsWith('d_'))avbryt();saga('d_'+n,O('n_'+n));for(const m of V.djur)if(!hittat.has(m))Ljud.hamta('d_'+m);
  if(hittat.size===V.djur.length)setTimeout(fest,600);
}
function fest(){const vant=()=>{if(!igang)return;if(pratar||ko.length){setTimeout(vant,300);return}saga(bok.size===ALLA.length&&!sagt.allt?(sagt.allt=1,'r_allt'):'r_alla');bat.vift=4;let n=0;const t=setInterval(()=>{if(n++>9||!igang){clearInterval(t);return}glitter(bat.x+sl(-4,4),bat.y+sl(-1,4),sl(-1,1),12,1.2);H.pust(bat.x+sl(-4,4),bat.y-2,0,8);if(n%3===1)Ljud.en('gnistra',.25,sl(.8,1.2))},380);$('hem').classList.add('puls')};vant()}

// ── en bild till ──
function steg(){
  // dit fingret pekar
  let mx=0,my=0,drag=0;if(mal){const wx=cam.x+(mal.x/Motor.storlek[0]*2-1)*kam.hw,wy=kam.mitt+(1-mal.y/Motor.storlek[1]*2)*kam.hh;mx=wx-bat.x;my=wy-bat.y;drag=1;autopilot=null}
  else if(autopilot){mx=runt(autopilot.x-bat.x);my=autopilot.y-bat.y;drag=1;if(Math.hypot(mx,my)<3.4||hittat.has(autopilot.n))autopilot=null}
  const kx=(knappar.ArrowRight?1:0)-(knappar.ArrowLeft?1:0),ky=(knappar.ArrowUp?1:0)-(knappar.ArrowDown?1:0);if(kx||ky){mx=kx*6;my=ky*6;drag=1;autopilot=null}
  const l=Math.hypot(mx,my),v=drag?Math.min(7.2,Math.max(0,l-.35)*2.3):0;const ox=l>.01?mx/l*v:0,oy=l>.01?my/l*v:0,t=Math.min(1,dt*(drag?2.4:1.1));bat.vx+=(ox-bat.vx)*t;bat.vy+=(oy*.9-bat.vy)*t;bat.x+=bat.vx*dt;bat.y+=bat.vy*dt;
  const g=Math.max(botten(bat.x-1,0),botten(bat.x+1,0),botten(bat.x,0))+1.45;if(bat.y<g){bat.y+=(g-bat.y)*Math.min(1,dt*9);if(bat.vy<0)bat.vy*=.8;if(Math.abs(bat.vx)>1.5&&Math.random()<dt*9&&bat.y<g+.1)H.damm(bat.x-bat.hall,g-1.3,.3,1)}
  const tak=Motor.vagor(bat.x,0,tid)-.15;if(bat.y>tak){bat.y+=(tak-bat.y)*Math.min(1,dt*8);if(bat.vy>1.2&&!bat.uppe){H.stank(bat.x,1,14);Ljud.en('plask',.4)}bat.vy=Math.min(bat.vy,.4)}bat.uppe=bat.y>tak-.5;
  if(Math.abs(bat.vx)>.5)bat.hall=bat.vx>0?1:-1;const G=bat.hall>0?-.28:-Math.PI+.28;bat.gv+=((G-bat.gir)*5-bat.gv)*Math.min(1,dt*5);bat.gir+=bat.gv*dt;bat.stig+=(kl(bat.vy*.075,-.42,.42)*1-bat.stig)*Math.min(1,dt*3);bat.fart=Math.hypot(bat.vx,bat.vy);bat.prop+=dt*(2.5+bat.fart*3.2);if(Math.random()<dt*(1+bat.fart*1.5))H.smabubbla(bat.x-bat.hall*1.75,bat.y+sl(-.2,.3),sl(-.2,.3));
  // kameran: lite före, och aldrig under bottnen eller för högt upp i himlen
  const himmel=kam.hh>7?7.4:4.9,cy=kl(bat.y+(kam.hh>7?-.6:.2),Math.min(-V.djup+kam.hh-1.9,himmel-kam.hh),himmel-kam.hh);cam.x+=(bat.x+bat.vx*.32-cam.x)*Math.min(1,dt*3.2);cam.y+=(cy-cam.y)*Math.min(1,dt*2.6);
  // djuren
  let nara=null,nd=9;for(const a of D){if(Math.abs(runt(a.x-cam.x))<kam.hw*1.7+a.s+(a.stim?6:0))Djur.uppdatera(a,dt);if(a.bak||a.dold>.4)continue;const d=H.avst(a);if(d<nd){nd=d;nara=a}if(d<a.s*.42+2.5&&!hittat.has(a.n)&&syns(a)&&!PROV)hitta(a)}
  // kaptenen tittar på det djur som är närmast
  let mg=bat.hall>0?-.55:-Math.PI+.55,mst=0;if(nara){const dx=runt(nara.x-bat.x),dy=nara.y-bat.y,w=Math.atan2(2.4,dx);mg=-kl(w,.25,Math.PI-.25);mst=kl(Math.atan2(dy,Math.abs(dx)+2)*.5,-.35,.35)}bat.mg+=vin(mg-bat.mg)*Math.min(1,dt*3);bat.mst=(bat.mst||0)+(mst-(bat.mst||0))*Math.min(1,dt*3);bat.mun+=((Ljud.talar?Ljud.mun():0)-bat.mun)*Math.min(1,dt*22);bat.vift=Math.max(0,bat.vift-dt);bat.blund-=dt;if(bat.blund<0)bat.blund=sl(2,5);
  partiklar();handelser(nara,nd);
}
function partiklar(){
  for(let i=BUB.length-1;i>=0;i--){const b=BUB[i];b.t+=dt;let bort=b.t>b.l;
    if(b.ring){const q=b.ring;q.R+=dt*(.75-b.t*.1);b.rx+=b.vx*dt*Math.max(.15,1-b.t*.3);b.ry+=b.vy*dt*(1+b.t);b.x=b.rx+Math.cos(q.a+b.t*.8)*q.R*.35;b.y=b.ry+Math.sin(q.a+b.t*.8)*q.R;b.z=b.rz+Math.cos(q.a+b.t*.8)*q.R*.5}
    else if(b.form){const k=sm(0,1.1,b.t);b.fy+=b.vy*dt*(1+b.t*.12);b.x=b.fx+b.form[0]*k+Math.sin(tid*1.4+b.fy*.5)*.15;b.y=b.fy+b.form[1]*k}
    else if(b.stor){if(b.mal&&b.t>.25){const a=b.mal,dx=runt(a.x-b.x),dy=a.y-b.y,dz=a.z+.4-b.z,l=Math.hypot(dx,dy)+.01,w=5.2;b.vx+=(dx/l*w-b.vx)*Math.min(1,dt*4);b.vy+=(dy/l*w-b.vy)*Math.min(1,dt*4);b.z+=dz*Math.min(1,dt*2.5);if(l<b.r+Math.max(.5,a.s*.20)||b.t>3.5){Djur.reagera(a);spruck(b);bort=true}}else{b.vx*=1-dt*1.4;b.vy+=(1.7-b.vy)*dt*1.5;for(const a of D)if(!a.bak&&!bort&&H.avst(a)<20&&Math.hypot(runt(a.x-b.x),a.y-b.y)<b.r+a.s*.26){if(Djur.reagera(a)){spruck(b);bort=true;if(!hittat.has(a.n))hitta(a)}}}b.x+=b.vx*dt;b.y+=b.vy*dt;if(KI&&!KI.oppen&&Math.hypot(runt(KI.x-b.x),KI.y+.6-b.y)<1.6){oppnakista();spruck(b);bort=true}}
    else{b.vx*=1-dt*1.8;b.x+=(b.vx+Math.sin(tid*3+b.f*9)*.22)*dt;b.y+=b.vy*dt;b.z+=b.vz*dt}
    if(b.y>Motor.vagor(b.x,b.z,tid)-b.r*.4){bort=true;if(b.stor){if(b.mal&&Math.hypot(runt(b.mal.x-b.x),b.mal.y-b.y)<b.mal.s*.6+1)Djur.reagera(b.mal);spruck(b)}}if(bort){BUB[i]=BUB[BUB.length-1];BUB.pop()}}
  for(let i=GLI.length-1;i>=0;i--){const p=GLI[i];p.t+=dt;if(p.typ==='d'){p.vy-=9.5*dt;if(p.y<-.1&&p.vy<0)p.t=9}else{p.vx*=1-dt*1.9;p.vy*=1-dt*1.9}p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.t>p.l){GLI[i]=GLI[GLI.length-1];GLI.pop()}}
  for(let i=DAMM.length-1;i>=0;i--){const p=DAMM[i];p.t+=dt;p.vx*=1-dt*1.5;p.vy*=1-dt*1.5;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.t>p.l){DAMM[i]=DAMM[DAMM.length-1];DAMM.pop()}}
}
function spruck(b){Ljud.en('pop',.35,sl(.9,1.2));for(let i=0;i<7;i++){const a=i/7*TAU;bubbla(b.x+Math.cos(a)*b.r*.7,b.y+Math.sin(a)*b.r*.7,b.z,sl(.05,.12),{vx:Math.cos(a)*1.8,vy:Math.sin(a)*1.4+1,reg:.6})}}
let KI=null;function oppnakista(){KI.oppen=.001;Ljud.en('kista',.5);Ljud.en('gnistra',.4);glitter(KI.x,KI.y+1,KI.z,30,1.2);H.pust(KI.x,KI.y+1,KI.z+.4,14);if(!sagt.skatt){sagt.skatt=1;saga('r_skatt')}}

// ── tips: handen visar, pilen pekar ──
let ro=0,guide=null,ledig=0;
function handelser(nara,nd){
  ro=mal||autopilot||bat.fart>1?0:ro+dt;ledig+=dt;
  if(!sagt.styr&&tid>6.5&&!sagt.rort){sagt.styr=1;saga('r_styr')}
  $('hand').classList.toggle('syns',!sagt.rort&&tid>2.2);
  if(sagt.rort&&!tryck&&!sagt.bub&&hittat.size>0&&!pratar&&tid-senast>1.2){sagt.bub=1;$('bubbla').classList.add('puls');saga('r_bubbla')}
  if(bat.uppe&&!sagt.land&&sagt.rort&&tid>12&&!pratar&&Math.abs(runt(bat.x))<9){sagt.land=1;saga('r_land')}
  if(namn==='ost'&&!sagt.vrak&&Math.hypot(runt(30-bat.x),-19-bat.y)<5.5&&!pratar){sagt.vrak=1;saga('r_vrak')}
  if(KI){if(KI.oppen&&KI.oppen<1)KI.oppen=Math.min(1,KI.oppen+dt*1.6);if(KI.oppen>=1&&Math.random()<dt*1.4)H.smabubbla(KI.x+sl(-.3,.3),KI.y+1,KI.z);if(!KI.oppen&&Math.hypot(runt(KI.x-bat.x),KI.y-bat.y)<2.7)oppnakista()}
  // pilen mot ett djur som inte är hittat
  let bast=null,bd=1e9;if(sagt.rort&&hittat.size<V.djur.length&&tid-senast>5&&tid>9)for(const a of D){if(a.bak||hittat.has(a.n))continue;const d=H.avst(a);if(d<bd){bd=d;bast=a}}
  const e=$('pil');if(!bast||pratar&&!guide){if(!bast){guide=null;e.classList.remove('syns')}return}guide=bast;const B=Motor.storlek,[sx,sy]=skarm(bast.x,bast.y,bast.z),inne=sx>30&&sx<B[0]-30&&sy>90&&sy<B[1]-30;if(inne){e.classList.remove('syns');return}
  const cx=B[0]/2,cy=B[1]/2,dx=sx-cx,dy=sy-cy,mx=cx-46,ovan=pad.ovan,nedan=pad.nedan,k=Math.min(mx/Math.max(1,Math.abs(dx)),(dy<0?cy-ovan:cy-nedan)/Math.max(1,Math.abs(dy)),1),px=cx+dx*k,py=cy+dy*k;e.style.transform=`translate(${px.toFixed(1)}px,${py.toFixed(1)}px)`;e.style.setProperty('--v',Math.atan2(dy,dx).toFixed(3)+'rad');const i=ALLA.indexOf(bast.n);if(e.dataset.i!==String(i)){e.dataset.i=i;bildruta($('pilbild'),bast.n)}e.classList.add('syns');
}
const pad={ovan:150,nedan:170};function matt(){const r=$('rad').getBoundingClientRect();pad.ovan=r.bottom+52;pad.nedan=innerHeight>innerWidth?170:60}
const bildruta=(e,n)=>{const i=ALLA.indexOf(n);e.style.backgroundPosition=(i%6)*20+'% '+Math.floor(i/6)*100/3+'%'};

// ── rita ──
const ledB=new Float32Array(40),ledM=new Float32Array(40),ledK=new Float32Array(40);
function rita(){
  Motor.mat();const B=Motor.storlek,a=B[0]/B[1],hh=Math.min(10.8,Math.max(5.0,4.9/a)),o=cam.y+hh;kam=Motor.kamera(cam.x,cam.y,hh*a,hh,17,mix(cam.y,1.25,sm(-2.5,3.2,o)));
  const v=V.v,h=bat.hall,W=M.sta(bat.x,bat.y+Math.sin(tid*1.3)*.06,0,bat.gir,bat.stig,Math.sin(tid*.9)*.03,3.3),nos=M.punkt(W,[.48,-.055,0]),rk=[Math.cos(bat.gir)*Math.cos(bat.stig),Math.sin(bat.stig)-.10,-Math.sin(bat.gir)*Math.cos(bat.stig)],mork=namn==='djup'?sm(-9,-26,bat.y):sm(-10,-26,bat.y)*.35;
  Motor.borja({kam,v,tid,lamp:{p:nos,r:rk,f:[1,.93,.76],s:.25+mork*3.4}});Motor.bakgrund();
  const ext=kam.hw*(17+37)/17+2,k0=Math.round(cam.x/VARV);for(let k=k0-1;k<=k0+1;k++)if(Math.abs(cam.x-k*VARV)<VARV/2+ext)Motor.terrang(terr,k*VARV,V.mark);
  glasko.length=0;glod.length=0;
  const ox=H.kx(0);if(Math.abs(ox-cam.x)<kam.hw*36/17+10)Motor.rita(wm[V.on[0]],M.sta(ox,-.35,-19,0,0,0,V.on[1]),{});
  if(namn==='djup'&&Math.abs(ox-cam.x)<26&&o>1)for(let i=0;i<7;i++){const t=(tid*.10+i/7)%1;H.glod(ox+1.2+t*2.6+Math.sin(t*9+i)*.25,7.2+t*3.6,-19.6,.6+t*1.9,.42,.42,.46,(1-t)*t*2.1)}
  // växter, stenar och koraller: bara de som syns
  for(const g of PRYL){let n=0;for(const p of g.L){const x=H.kx(p.x),k=17/(17-p.z);if(Math.abs(x-cam.x)*k>kam.hw+p.s*k*1.1||(p.y+p.s*1.35-kam.y)*k<kam.mitt-kam.y-kam.hh)continue;const d=g.data,j=n*12;d[j]=x;d[j+1]=p.y;d[j+2]=p.z;d[j+3]=p.s;d[j+4]=p.g;d[j+5]=0;d[j+6]=0;d[j+7]=p.b;d[j+8]=0;d[j+9]=0;d[j+10]=p.r;d[j+11]=p.gr;n++}Motor.ritaManga(wm[g.m],g.data,n,g.svaj&&g.m!=='anemon'?{svaj:g.svaj,ton:[1.7,1.7,1.5]}:{svaj:g.svaj,ton:V.ton})}
  if(V.is)for(const [m,x,z,s] of V.is){const X=H.kx(x);if(Math.abs(X-cam.x)<kam.hw*(17-z)/17+s*.7&&o>-3)Motor.rita(wm[m],M.sta(X,.06+.04*Math.sin(tid*.8+x),z,x,.02*Math.sin(tid*.7+x),.02*Math.cos(tid*.6+x),s),{})}
  if(KI&&Math.abs(runt(KI.x-cam.x))<kam.hw+3){ledK[4]=1;ledK[7]=-1.25*sm(0,1,KI.oppen||0);Motor.rita(wm.kista,M.sta(H.kx(KI.x),KI.y,KI.z,.25,0,0,KI.s),{led:ledK,glod:KI.oppen?.5:0});if(KI.oppen)H.glod(H.kx(KI.x),KI.y+.9,KI.z+.3,2.2,1,.8,.35,.30*KI.oppen)}
  for(const a of D)if(Math.abs(runt(a.x-cam.x))*(17/(17-Math.min(0,a.z)))<kam.hw+a.s*.8+(a.stim?a.vidd[0]+1:0))Djur.rita(a);
  // ubåten: skrovet, kaptenen, kupolen
  const ljus=[1.06+mork*2.6,1.06+mork*2.0,1.06+mork*1.5];ledB[4]=1;ledB[7]=bat.prop;Motor.rita(bm.ubat,W,{led:ledB,glod:.25+mork*.3,ton:ljus});
  const mp=M.punkt(W,[.045,.315,0]),vf=bat.vift>0?Math.abs(Math.sin(tid*15))*Math.min(1,bat.vift*2):0;ledM[11]=-.50*bat.mun;ledM[8]=0;ledM[9]=0;ledM[10]=1;ledM[12]=1;ledM[15]=-1.5*vf;ledM[16]=1;ledM[19]=1.5*vf;
  Motor.rita(bm.mas,M.sta(mp[0],mp[1]+(bat.vift>0?Math.abs(Math.sin(tid*7))*.05:0)+bat.mun*.02,mp[2],bat.mg,bat.stig*Math.cos(bat.mg)*h+bat.mst+bat.mun*.05,0,3.3*.60),{led:ledM,lock:bat.blund<.13?-.9:undefined,ton:ljus});
  const gl=Motor.gl;Motor.blanda('a');gl.enable(gl.CULL_FACE);for(const [m,w,q] of glasko){gl.cullFace(gl.FRONT);Motor.rita(m,w,q);gl.cullFace(gl.BACK);Motor.rita(m,w,q)}
  const K=M.gang(W,M.sta(.05,.225,0,0,0,0,1));gl.cullFace(gl.FRONT);Motor.rita(bm.kupol,K,{alfa:.34});gl.cullFace(gl.BACK);Motor.rita(bm.kupol,K,{alfa:.34});gl.disable(gl.CULL_FACE);Motor.blanda();
  if(mork>.04){Motor.blanda('ljus');Motor.rita(bm.ljuskon,M.gang(M.sta(nos[0],nos[1],nos[2],bat.gir,bat.stig-.10,0,8.5),M.sta(0,0,0,0,Math.PI/2,0,1)),{kon:1,alfa:.20*mork,ton:[1,.93,.72]});Motor.blanda()}
  // bubblor och sand
  let n=0;const lagg=(x,y,z,r,f,reg,al,w)=>{if(n>=900||Math.abs(x-cam.x)>kam.hw*1.4)return;const j=n*8;buf[j]=x;buf[j+1]=y;buf[j+2]=z;buf[j+3]=r;buf[j+4]=f;buf[j+5]=reg;buf[j+6]=al;buf[j+7]=w;n++};
  for(const p of DAMM){const t=p.t/p.l;lagg(p.x,p.y,p.z,p.r*(.5+t*1.3),0,0,(1-t)*.55*Math.min(1,p.t*8),1)}for(const b of BUB)lagg(b.x,b.y,b.z,b.r*Math.min(1,.35+b.t*5),b.f,b.reg,Math.min(1,(b.l-b.t)*2),0);for(const p of GLI)if(p.typ==='d')lagg(p.x,p.y,p.z,p.r,.3,0,.95,0);
  if(o>-4)Motor.yta();if(n)Motor.prickar(buf,n,false);
  // det som lyser, och flingorna som svävar i vattnet
  let g=0;const G=buf2;for(let i=0;i<glod.length&&g<880;i+=8,g++)for(let j=0;j<8;j++)G[g*8+j]=glod[i+j];for(const p of GLI)if(p.typ==='g'&&g<890){const t=p.t/p.l,j=g*8;G[j]=p.x;G[j+1]=p.y;G[j+2]=p.z;G[j+3]=p.r*(1.4-t);G[j+4]=p.c[0];G[j+5]=p.c[1];G[j+6]=p.c[2];G[j+7]=(1-t)*(.7+.3*Math.sin(p.t*30));g++}
  for(const f of SNO){const w=kam.hw*1.25*2,x=cam.x+((f.x-cam.x*f.k+tid*.12*f.k)%w+w*1.5)%w-w/2,q=kam.hh*2.4,y=kam.mitt+((f.y-kam.mitt*f.k-tid*f.v)%q+q*1.5)%q-q/2;if(y>-.3||g>=899)continue;const j=g*8;G[j]=x;G[j+1]=y;G[j+2]=f.z;G[j+3]=f.r;G[j+4]=.75;G[j+5]=.95;G[j+6]=1;G[j+7]=f.s*(namn==='djup'?1.3:.6);g++}
  if(g)Motor.prickar(G,g,true);if(o>-1)Motor.glas();
}
const SNO=Array.from({length:54},()=>({x:Math.random()*99,y:Math.random()*99,z:sl(-3,2),r:sl(.03,.09),v:sl(-.12,.16),k:sl(.7,1.1),s:sl(.15,.5)}));

// ── slingan ──
let sist=0,snitt=16,rakn=0,manuell=false;
function slinga(nu){if(!igang||manuell)return;requestAnimationFrame(slinga);const ms=nu-sist;sist=nu;if(document.hidden||ms<=0)return;dt=Math.min(.05,ms/1000);tid+=dt;H.tid=tid;H.dt=dt;steg();rita();
  if(!PROV&&ms<300){snitt+=(ms-snitt)*.04;if(++rakn>90&&snitt>23&&Motor.maxdpr>1.05){Motor.maxdpr=Math.max(1,Motor.maxdpr-.25);rakn=0;snitt=16}}
  if(hallt){hallt+=dt;if(hallt>.55){hallt=.2;blas()}}}
async function dyk(v){
  if(laddar)return;laddar=true;Ljud.start();Ljud.varld(v);for(const id of ['r_'+v,'r_styr','r_bubbla',...VARLD[v].djur.map(n=>'d_'+n)])Ljud.hamta(id);
  $('start').hidden=true;$('fel').hidden=true;$('ladda').hidden=false;
  try{
    if(!bm){if(!Motor.start($('hav')))throw Object.assign(new Error('webgl'),{gammal:true});$('hav').addEventListener('webglcontextlost',e=>{e.preventDefault();location.reload()});[,,bm]=await Promise.all([Motor.laddaTextur('brus','brus.webp'),Motor.laddaTextur('kaustik','kaustik.webp'),Motor.laddaModeller('bat.bin')])}
    if(namn!==v||!wm){if(wm)Motor.slapp(wm);wm=null;wm=await Motor.laddaModeller(VARLD[v].djup?v+'.bin':'')}
  }catch(e){laddar=false;$('ladda').hidden=true;$('fel').hidden=false;$('feltext').textContent=O(e.gammal?'u_gammal':'u_fel');$('igen').hidden=!!e.gammal;$('igen').onclick=()=>dyk(v);Ljud.varld('');console.error(e);return}
  namn=v;V=VARLD[v];H.m=Object.assign({},bm,wm);for(const k of ['sjostjarna'])wm[k]=bm[k];const s=Motor.hex(V.sand[1]);H.sandton=s.map(x=>x*x*1.1);
  D=Djur.start(H,V.djur);H.D=D;hittat=new Set();KI=V.kista?{x:V.kista[0],z:V.kista[1],s:V.kista[2],y:botten(V.kista[0],V.kista[1])-.05,oppen:0}:null;byggprylar();byggbotten();BUB.length=GLI.length=DAMM.length=0;
  Object.assign(bat,{x:-1.5,y:1.5,vx:0,vy:-3,gir:-.28,gv:0,stig:-.2,hall:1,vift:1.5,uppe:true});cam.x=0;tid=0;tryck=0;hallt=0;mal=null;autopilot=null;senast=0;guide=null;sagt={allt:sagt.allt,rort:sagt.rort,bub:sagt.bub};kam={hw:5,hh:10,mitt:-5,y:0};cam.y=innerHeight>innerWidth?-3.4:-.3;
  $('rad').replaceChildren(...V.djur.map(n=>{const b=document.createElement('button');b.className='klister';b.setAttribute('aria-label',O('u_okand'));const i=document.createElement('i');i.className='djurbild';bildruta(i,n);b.append(i);b.onclick=()=>{if(hittat.has(n))saDjur(n);else{const a=D.filter(q=>q.n===n&&!q.bak).sort((p,q)=>H.avst(p)-H.avst(q))[0];if(a){autopilot=a;sagt.rort=1;Ljud.en('tryck',.3)}}};return b}));
  $('ladda').hidden=true;$('spel').hidden=false;$('hem').classList.remove('puls');$('pil').classList.remove('syns');document.body.classList.add('dyker');matt();laddar=false;igang=true;sist=performance.now();requestAnimationFrame(slinga);setTimeout(()=>{if(igang){Ljud.en('plask',.5);H.stank(bat.x,1,16);H.pust(bat.x,-1,0,18)}},350);saga('r_'+v);
}
function hem(){igang=false;avbryt();ruta.classList.remove('syns');Ljud.varld('');$('spel').hidden=true;$('start').hidden=false;document.body.classList.remove('dyker');uppdaterabok()}

// ── fingrar och tangenter ──
const hav=$('hav');let ned=null;
hav.addEventListener('pointerdown',e=>{if(!igang||ned)return;e.preventDefault();Ljud.start();ned={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),f:0};mal={x:e.clientX,y:e.clientY};try{hav.setPointerCapture(e.pointerId)}catch(_){}sagt.rort=1});
hav.addEventListener('pointermove',e=>{if(!ned||e.pointerId!==ned.id)return;mal={x:e.clientX,y:e.clientY};ned.f=Math.max(ned.f,Math.hypot(e.clientX-ned.x,e.clientY-ned.y))});
const upp=e=>{if(!ned||e.pointerId!==ned.id)return;const kort=performance.now()-ned.t<300&&ned.f<16;if(kort&&e.type==='pointerup')peka(ned.x,ned.y);ned=null;mal=null};hav.addEventListener('pointerup',upp);hav.addEventListener('pointercancel',upp);hav.addEventListener('lostpointercapture',upp);
function peka(x,y){let bast=null,bd=1e9;for(const a of D){if(a.bak)continue;let d=1e9;const r=Math.max(38,a.s*(a.stim?.85:.36)/kam.hw*.5*Motor.storlek[0]);const p=skarm(a.x,a.y,a.z);d=Math.hypot(p[0]-x,p[1]-y);if(d<r&&d/r<bd){bd=d/r;bast=a}}
  if(bast){Djur.reagera(bast);if(hittat.has(bast.n)){if(!pratar||!pratar.startsWith('d_'))saDjur(bast.n)}else hitta(bast);return}if(KI&&!KI.oppen){const p=skarm(KI.x,KI.y+.6,KI.z);if(Math.hypot(p[0]-x,p[1]-y)<46)oppnakista()}
  const p=skarm(bat.x,bat.y+1,0);if(Math.hypot(p[0]-x,p[1]-y)<60){bat.vift=1.4;if(!pratar){saga('r_hej',O('u_mas'))}}}
const bk=$('bubbla');bk.addEventListener('pointerdown',e=>{e.preventDefault();if(!igang)return;Ljud.start();hallt=.001;blas()});for(const t of ['pointerup','pointercancel','pointerleave'])bk.addEventListener(t,()=>hallt=0);bk.addEventListener('click',e=>{if(e.detail===0&&igang)blas()});
addEventListener('keydown',e=>{if(!igang)return;if(e.key.startsWith('Arrow')){knappar[e.key]=1;sagt.rort=1;e.preventDefault()}if(e.key===' '&&!e.repeat&&document.activeElement===document.body){e.preventDefault();blas()}});addEventListener('keyup',e=>{delete knappar[e.key]});addEventListener('blur',()=>{knappar={};mal=null;ned=null;hallt=0});
addEventListener('resize',()=>{if(igang)matt()});addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('gesturestart',e=>e.preventDefault());

// ── boken, startsidan ──
function uppdaterabok(){document.querySelectorAll('#bokrutor .djur').forEach(b=>{const h=bok.has(b.dataset.n);b.classList.toggle('hittad',h);b.setAttribute('aria-label',h?O('n_'+b.dataset.n):O('u_okand'));b.lastChild.textContent=h?O('n_'+b.dataset.n):'?'})}
function oppnabok(){Ljud.start();uppdaterabok();$('bok').hidden=false;$('start').inert=true;hallt=0;mal=null;$('bokstang').focus({preventScroll:true});if(!bok.size)return;avbryt();Ljud.sag('r_bok')}
function stangbok(){$('bok').hidden=true;$('start').inert=false;Ljud.tyst()}
for(const v of NAMN){const s=document.createElement('section'),r=document.createElement('div');s.innerHTML='<h3></h3>';s.firstChild.textContent=O('u_'+v);r.className='rutor';for(const n of VARLD[v].djur){const b=document.createElement('button');b.className='djur';b.dataset.n=n;const i=document.createElement('i');i.className='djurbild';bildruta(i,n);b.append(i,document.createElement('span'));b.onclick=()=>{const h=bok.has(n);Ljud.sag(h?'d_'+n:'r_okand');$('bokrad').textContent=O(h?'d_'+n:'r_okand')};r.append(b)}s.append(r);$('bokrutor').append(s);
  const o=document.createElement('button');o.className='o';o.id='o_'+v;o.innerHTML='<i></i><span></span>';o.firstChild.style.backgroundImage=`url(o_${v}.webp)`;o.lastChild.textContent=O('u_'+v);o.onclick=()=>dyk(v);$('oar').append(o)}
document.title=O('u_titel');$('rubrik').textContent=O('u_rubrik');$('lvuxen').textContent=O('u_vuxen');$('lbarn').textContent=O('u_barn');$('byt').setAttribute('aria-label',O('u_valj'));$('lvuxen').href='../'+location.search;$('felvuxen').href='../'+location.search;$('felvuxen').textContent=O('u_vuxen');$('igen').textContent=O('u_igen');$('laddtext').textContent=O('u_laddar');$('bokrubrik').textContent=O('u_bok');hav.setAttribute('aria-label',O('u_hav'));
const etikett=(id,t)=>{$(id).setAttribute('aria-label',O(t));$(id).title=O(t)};etikett('hem','u_hem');etikett('bokknapp','u_bok');etikett('bubbla','u_bubbla');etikett('bokstang','u_stang');etikett('mas','u_mas');etikett('pil','u_okand');
$('flaggor').append(Sprak.flaggor());$('bokknapp').onclick=oppnabok;$('bokstang').onclick=stangbok;$('hem').onclick=hem;$('mas').onclick=()=>{Ljud.start();Ljud.sag('r_hej');$('mas').classList.add('talar');const t=setInterval(()=>{if(!Ljud.talar){clearInterval(t);$('mas').classList.remove('talar');return}$('mas').classList.toggle('gap',Ljud.mun()>.28)},70)};$('pil').onclick=()=>{if(guide){autopilot=guide;sagt.rort=1;Ljud.en('tryck',.3)}};
function ljudknapp(){for(const b of document.querySelectorAll('.ljud')){b.classList.toggle('av',Ljud.av);const t=O(Ljud.av?'u_ljudpa':'u_ljudav');b.setAttribute('aria-label',t);b.title=t}}document.querySelectorAll('.ljud').forEach(b=>b.onclick=()=>{Ljud.start();Ljud.tysta(!Ljud.av);ljudknapp()});ljudknapp();uppdaterabok();
window.BARN={get D(){return D},bat,cam,get kam(){return kam},get V(){return V},get hittat(){return hittat},bok,skarm,dyk,hem,blas,hitta,Djur,H,steg:(n,d)=>{for(let i=0;i<n;i++){dt=d;tid+=d;H.tid=tid;H.dt=d;steg()}rita()},rita,get tid(){return tid},stopp(){manuell=true},get igang(){return igang},get pratar(){return pratar},get mal(){return mal},get KI(){return KI},BUB,get PRYL(){return PRYL},bubbla};
})();
