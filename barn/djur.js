/* Barnläget – djuren: hur de simmar och vad som händer när en bubbla träffar dem.
   Inget djur jagar ett annat, och inget kan skada ubåten eller skadas av den.
   Ett djur har läge (x, y, z), riktning (gir, stig, roll), storlek s, simrörelsens fas och ibland en händelse r = {n, t, l}:
   namnet, hur länge den har pågått och hur lång den är.  H är det som spelet lånar ut: havet, ubåten, bubblorna och ljuden. */
'use strict';
const Djur=(()=>{
  const TAU=Math.PI*2,kl=(x,a,b)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{const t=kl((x-a)/(b-a),0,1);return t*t*(3-2*t)},vin=a=>a-TAU*Math.round(a/TAU),sl=(a,b)=>a+Math.random()*(b-a);
  let H;const LED=new Float32Array(40),nolled=()=>LED.fill(0),led=(i,x,y,z,v)=>{LED[i*4]=x;LED[i*4+1]=y;LED[i*4+2]=z;LED[i*4+3]=v};

  // ── simma: nya mål hela tiden, mjuka svängar, undan för ubåten ──
  function nyttMal(a){const o=a.o;let r=Math.cos(a.gir)>=0?1:-1;if(Math.random()<.22)r=-r;let x=a.x+r*sl(6,13);const h=H.runt(x-o.hem);if(Math.abs(h)>o.vidd)x=o.hem-Math.sign(h)*o.vidd*sl(.1,.8);a.mx=x;a.my=sl(o.y0,o.y1);a.mz=sl(o.z0,o.z1);a.mt=sl(4,10)}
  function simma(a,dt){
    const o=a.o;a.mt-=dt;let dx=H.runt(a.mx-a.x),dy=a.my-a.y,dz=(a.mz-a.z)*1.3;if(dx*dx+dy*dy<2||a.mt<0){nyttMal(a);return}
    const b=H.bat,bx=H.runt(a.x-b.x),by=a.y-b.y,bd=Math.hypot(bx,by)+.01,nara=a.s*.42+2.1;let brad=1;
    if(bd<nara){const k=(nara-bd)/nara;dx+=bx/bd*k*16;dy+=by/bd*k*16;dz-=k*5;brad=1+k}
    const g=Math.atan2(-dz,dx),st=kl(Math.atan2(dy,Math.hypot(dx,dz)),-.6,.6);let da=vin(g-a.gir);
    if(Math.abs(da)>2)da=Math.cos(a.gir)>0?-Math.abs(da):Math.abs(da);       // vänder med ansiktet mot oss
    a.gv+=(kl(da*2,-o.vand,o.vand)-a.gv)*Math.min(1,dt*3);a.gir+=a.gv*dt;a.stig+=(st-a.stig)*Math.min(1,dt*1.5);
    const puls=o.glid?Math.max(0,Math.sin(H.tid*o.glid+a.nr*2.3)):.6;a.kraft+=((.25+.75*puls)*brad-a.kraft)*Math.min(1,dt*3);
    const v=o.fart*(o.glid?.45+.95*puls:1)*brad*(a.brad||1);a.v+=(v-a.v)*Math.min(1,dt*(o.glid?1.6:2.2));fram(a,a.v*dt);
    a.z=kl(a.z,o.z0-2.5,o.z1+.5);a.fas+=dt*TAU*o.slag*(.35+.75*a.kraft);a.roll+=((o.luta||0)*Math.cos(a.gir)-a.gv*.22*Math.cos(a.gir)-a.roll)*Math.min(1,dt*2);
  }
  function fram(a,d){const c=Math.cos(a.stig);a.x+=Math.cos(a.gir)*c*d;a.y+=Math.sin(a.stig)*d;a.z-=Math.sin(a.gir)*c*d;const g=H.botten(a.x,a.z)+(a.o.fri||a.s*.25);if(a.y<g){a.y+=(g-a.y)*.15;if(a.stig<0)a.stig*=.9}const t=a.o.tak===undefined?-a.s*.22-.25:a.o.tak;if(a.y>t)a.y+=(t-a.y)*.15}
  // en kullerbytta: djuret simmar ett helt varv i höjdled
  function bytta(a,dt,R){const w=TAU/a.r.l;a.stig+=w*dt;const c=Math.cos(a.stig);a.x+=Math.cos(a.gir)*c*R*w*dt;a.y+=Math.sin(a.stig)*R*w*dt;a.fas+=dt*TAU*a.o.slag*1.4;a.kraft=1;if(a.r.t+dt>=a.r.l)a.stig=vin(a.stig)}
  const ny=(n,i,x,y,z,s,o,e)=>Object.assign({n,nr:i,x,y,z,gir:Math.random()<.5?-.2:-Math.PI+.2,gv:0,stig:0,roll:0,s,o:Object.assign({hem:x,vidd:10,y0:y-3,y1:y+3,z0:-3.4,z1:-.9,fart:1.2,vand:1.4,slag:1},o),fas:Math.random()*9,kraft:.5,v:1,mx:x,my:y,mz:z,mt:0,r:null,paus:0},e);
  const blund=a=>{a.bl=(a.bl||Math.random()*5)-H.dt;if(a.bl<0)a.bl=sl(2.5,7);return a.bl<.13?-.9:undefined};
  const vagfor=(a,A,k,p,x0,l,axel)=>({vag:[A*a.kraft,k,a.fas,p],vag2:[x0,l,axel,kl(-a.gv*.05,-.1,.1)*(axel?0:1)],lock:blund(a),blick:a.blick});

  // ── stim: varje fisk har sin plats i gruppen och simmar dit ──
  function stim(n,antal,x,y,z,s,o,vidd){const a=ny(n,0,x,y,z,s*3.2,o);a.stim=true;a.fs=s;a.f=[];a.vidd=vidd;for(let i=0;i<antal;i++){const q=Math.random()*TAU,u=Math.random()*2-1,r=Math.cbrt(Math.random()),k=Math.sqrt(1-u*u);a.f.push({x:x+u*vidd[0]*r,y:y+Math.cos(q)*k*vidd[1]*r,z:z+Math.sin(q)*k*vidd[2]*r,vx:1,vy:0,vz:0,px:u*r,py:Math.cos(q)*k*r,pz:Math.sin(q)*k*r,fas:Math.random()*9,g:0,st:0,b:sl(.88,1.12),s:s*sl(.85,1.12)})}a.data=new Float32Array(antal*12);return a}
  function stimma(a,dt){
    a.brad=a.r&&a.r.n==='ring'?.15:1;simma(a,dt);a.roll=a.stig=0;const V=a.vidd,c=Math.cos(a.gir),si=Math.sin(a.gir),vx=c*a.v,vz=-si*a.v,ring=a.r&&a.r.n==='ring',b=H.bat;
    for(let i=0;i<a.f.length;i++){const f=a.f[i];let tx,ty,tz,k=2.2;
      if(ring){const w=H.tid*1.5+i/a.f.length*TAU,R=a.ringr*(1+.10*Math.sin(i*7));tx=a.x+Math.cos(w)*R;ty=a.y+Math.sin(w)*R;tz=a.z+Math.sin(i*3.7)*.5;k=3.4}
      else{const l=f.px*V[0],d=f.pz*V[2]+Math.sin(H.tid*.7+f.fas)*.25;tx=a.x+c*l+si*d;tz=a.z-si*l+c*d;ty=a.y+f.py*V[1]+Math.sin(H.tid*.9+f.fas*2)*.22}
      let ax=H.runt(tx-f.x)*k,ay=(ty-f.y)*k,az=(tz-f.z)*k;if(!ring){ax+=vx;az+=vz}
      const bx=H.runt(f.x-b.x),by=f.y-b.y,bd=Math.hypot(bx,by,f.z*.6)+.01;if(bd<2.5){const p=(2.5-bd)*6;ax+=bx/bd*p;ay+=by/bd*p;az-=p*.5}
      const sp=Math.hypot(ax,ay,az),m=ring?6.5:5;if(sp>m){ax*=m/sp;ay*=m/sp;az*=m/sp}
      const e=Math.min(1,dt*(a.skram>0?1.2:4.5));f.vx+=(ax-f.vx)*e;f.vy+=(ay-f.vy)*e;f.vz+=(az-f.vz)*e;f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;const g=H.botten(f.x,f.z)+.3;if(f.y<g)f.y=g;if(f.y>-.35)f.y=-.35;
      const sf=Math.hypot(f.vx,f.vz),G=Math.atan2(-f.vz,f.vx),dg=vin(G-f.g);f.g+=dg*Math.min(1,dt*7);f.st+=(kl(Math.atan2(f.vy,sf+.3),-.9,.9)-f.st)*Math.min(1,dt*6);f.bo=kl(-dg*.10,-.14,.14);f.fas+=dt*TAU*(1.1+Math.min(3,sf)*.75)}
    if(a.skram>0)a.skram-=dt;
  }
  function stimrita(a,o){const d=a.data;let n=0;for(const f of a.f){const x=H.kx(f.x),j=n*12;d[j]=x;d[j+1]=f.y;d[j+2]=f.z;d[j+3]=f.s;d[j+4]=f.g;d[j+5]=f.st;d[j+6]=0;d[j+7]=f.b;d[j+8]=f.fas;d[j+9]=f.bo||0;d[j+10]=f.b;d[j+11]=f.b;n++}Motor.ritaManga(H.m[a.n],d,n,Object.assign({vag:[.055,6,0,1.6],vag2:[.45,.9,0,0]},o))}
  function skram(a){a.skram=.55;a.r={n:'ring',t:0,l:4.6};for(const f of a.f){const dx=f.x-a.x,dy=f.y-a.y,l=Math.hypot(dx,dy)+.1;f.vx+=dx/l*6+sl(-1,1);f.vy+=dy/l*6;f.vz+=sl(-2,1)}}
  const M=()=>Motor.M;
  const sta=a=>M().sta(H.kx(a.x),a.y,a.z,a.gir,a.stig,a.roll,a.s);
  const punkt=(a,p)=>M().punkt(sta(a),p);
  const rusa=a=>{a.r={n:'rusa',t:0,l:1.1};a.brad=4;nyttMal(a);a.mt=1.4};

  /* ── varje art: gor() skapar djuren, upp() rör dem, rita() ritar, reag() är svaret på en bubbla ── */
  const ART={
  stromming:{gor:()=>[stim('stromming',44,14,-8,-2.2,.78,{vidd:13,y0:-13,y1:-4.5,fart:1.9,z0:-3.2,z1:-1.6},[2.9,1.5,1.3]),Object.assign(stim('stromming',26,-20,-9,-10,.8,{hem:-20,vidd:22,y0:-14,y1:-5,fart:1.5,z0:-12,z1:-9},[3.2,1.4,1.3]),{bak:true})],
    upp:stimma,rita:a=>stimrita(a),reag(a){a.ringr=2.5;skram(a);H.ljud('virvel',.4)}},
  torsk:{gor:()=>[0,1].map(i=>ny('torsk',i,26+i*9,-17+i*2,-2.4,2.5-i*.3,{hem:30,vidd:9,y0:-19,y1:-13,fart:1.05,slag:.95,glid:.8,z0:-3.3,z1:-1.3,fri:1.1})),
    upp(a,dt){if(a.r&&a.r.t>.7)a.brad=1;simma(a,dt)},rita(a){nolled();const v=.25+.2*Math.sin(a.fas*.7);led(1,0,1,0,v);led(2,0,1,0,-v);Motor.rita(H.m.torsk,sta(a),{...vagfor(a,.055,5,1.7,.45,.9,0),led:LED})},reag(a){rusa(a);H.ljud('puff',.25,1.3)}},
  sjurygg:{gor:()=>[[-8,-2,2.4,.78],[-10.6,-3.4,2.0,.74]].map((q,i)=>{const y=H.botten(q[0],q[1])+q[2]*q[3];return ny('sjurygg',i,q[0]-.1,y,q[1]+.25,2.1-i*.35,{},{hy:y,hx:q[0]-.1,gir:i?-Math.PI+.5:-.5})}),
    upp(a,dt){a.fas+=dt*6;if(a.r){const t=a.r.t/a.r.l,u=Math.sin(Math.PI*t);a.y=a.hy+u*3.4;a.x=a.hx+Math.sin(t*TAU*2)*1.1*u;a.gir=a.g0-TAU*2*sm(0,1,t);a.roll=Math.sin(t*TAU*3)*.5*u;if(a.r.t+dt>=a.r.l){a.y=a.hy;a.x=a.hx;a.roll=0;a.gir=a.g0;H.ljud('pop',.3,.7)}}else{a.g0=a.gir;a.y=a.hy+Math.sin(a.fas*.25)*.02;a.roll=Math.sin(H.tid*.8+a.nr)*.05}},
    rita(a){nolled();const k=a.r?1.6:.7,v=Math.sin(a.fas*k)*.45;led(1,0,1,0,.2+v);led(2,0,1,0,-.2-v);led(5,0,1,0,Math.sin(a.fas*k+1)*.4);led(6,1,0,0,Math.sin(a.fas*k)*.3);led(7,1,0,0,-Math.sin(a.fas*k)*.3);Motor.rita(H.m.sjurygg,sta(a),{led:LED,lock:blund(a)})},reag(a){a.r={n:'ballong',t:0,l:4.2};H.ljud('puff',.5);H.pust(a.x,a.y,a.z+.4,5)}},
  grasal:{gor:()=>[ny('grasal',0,-17,-7,-2,3.6,{vidd:12,y0:-15,y1:-2.5,fart:2.0,slag:.55,glid:.55,vand:1.7,z1:-1.2}),ny('grasal',1,-22,-10,-3,2.7,{hem:-18,vidd:13,y0:-16,y1:-3,fart:2.2,slag:.65,glid:.7,vand:1.9,z0:-4,z1:-2})],
    upp(a,dt){if(a.r&&a.r.n==='bytta')bytta(a,dt,1.9);else simma(a,dt);if(Math.random()<dt*.35)H.smabubbla(...punkt(a,[.5,.03,0]))},
    rita(a){nolled();const s=Math.sin(a.fas*.5)*.35,k=Math.sin(a.fas);led(1,.3,0,1,-.3+s);led(2,.3,0,1,-.3+s);led(3,0,1,0,k*.25);led(4,0,1,0,k*.25);Motor.rita(H.m.grasal,sta(a),{...vagfor(a,.05,3.4,2,.12,.62,0),led:LED})},reag(a){a.r={n:'bytta',t:0,l:1.9};H.ljud('pop',.5);H.pust(a.x,a.y,a.z+.5,9)}},
  manet:{gor:()=>[0,1,2,3,4,5,6].map(i=>ny('manet',i,-31+(i*5.3)%13,-4.5-(i*3.7)%9,-1.2-(i*1.9)%4,1.7+(i*.37)%.9,{hem:-31,vidd:8})),
    upp:svava,rita(a){const g=a.r?Math.sin(Math.PI*Math.min(1,a.r.t/a.r.l)):0;H.glas(H.m.manet,M().sta(H.kx(a.x),a.y,a.z,a.gir,a.stig,a.roll,a.s),{alfa:.62,sken:.30+g*.45,klocka:[.11,.20,.20,a.fas]});if(g>.05)H.glod(H.kx(a.x),a.y,a.z,a.s*.9,.55,.30,1,g*.32)},reag(a){a.r={n:'lys',t:0,l:3.2};a.vy=1.6;H.ljud('lampa',.25,.75)}},
  flundra:{gor:()=>[44,-43].map((x,i)=>ny('flundra',i,x,H.botten(x,-1.4),-1.4,2.5,{hem:x,vidd:9,fart:2.1,slag:1.5,z0:-2.4,z1:-.9},{dold:1,lage:'sand',lt:9,gir:-.5})),
    upp(a,dt){const g=H.botten(a.x,a.z);a.lt-=dt;if(a.lage==='sand'){a.y=g+.02;a.dold=Math.min(1,a.dold+dt*1.5);a.stig=0;a.roll=.42;if(H.avst(a)<3.0&&a.lt<0)this.reag(a)}
      else{a.dold=Math.max(0,a.dold-dt*4);const dx=H.runt(a.mx-a.x);a.gv=0;a.gir+=vin((dx>0?-.25:-Math.PI+.25)-a.gir)*Math.min(1,dt*3);a.fas+=dt*TAU*1.5;a.x+=Math.cos(a.gir)*2.5*dt;const u=sm(0,1.2,a.lt);a.y+=(g+.1+u*1.7-a.y)*Math.min(1,dt*2.4);a.roll=.42*Math.cos(a.gir);if(a.lt<0){a.lage='sand';a.lt=2.5;H.damm(a.x,g+.15,a.z,10);H.ljud('sand',.25)}}},
    rita(a){const d=a.dold;Motor.rita(H.m.flundra,M().sta(H.kx(a.x),a.y-d*.03,a.z,a.gir,a.stig,a.lage==='sand'?.30*Math.cos(a.gir):a.roll,a.s),{vag:[a.lage==='sand'?0:.045,6,a.fas,1.1],vag2:[.4,.8,1,0],farg2:d*.72,fargB:H.sandton,lock:blund(a)})},reag(a){if(a.lage!=='sand')return;a.lage='sim';a.lt=3.4;const h=H.runt(a.x-a.o.hem);a.mx=a.x+(h>0?-9:9);H.damm(a.x,a.y+.1,a.z,16);H.ljud('sand',.5)}},

  clownfisk:{gor:()=>[[9.5,-1.7,2.6,4,1.4],[14.8,-2.9,2.0,2,1.1],[-20.5,-2.4,2.1,3,1.25]].flatMap((q,j)=>Array.from({length:q[3]},(_,i)=>ny('clownfisk',i+j*3,q[0],H.botten(q[0],q[1])+q[2]*.45,q[1],q[4]*(1-.13*i),{hem:q[0]},{ax:q[0],ay:H.botten(q[0],q[1])+q[2]*.40,az:q[1]+.5,ra:q[2]*.5,gom:0}))),
    upp(a,dt){a.mt-=dt;if(a.mt<0){a.mt=sl(.5,1.7);const v=Math.random()*TAU;a.tx=Math.cos(v)*a.ra*sl(.5,1.35);a.ty=sl(.05,1.25);a.tz=sl(-.1,.9)}const g=a.gom>0;a.gom-=dt;const dx=(g?0:a.tx)-H.runt(a.x-a.ax),dy=a.ay+(g?-.05:a.ty)-a.y,dz=a.az+(g?-.6:a.tz)-a.z,k=g?5:2.2;a.v+=(Math.min(2.6,Math.hypot(dx,dy,dz)*k)-a.v)*Math.min(1,dt*5);const l=Math.hypot(dx,dy,dz)+.05;a.x+=dx/l*a.v*dt;a.y+=dy/l*a.v*dt;a.z+=dz/l*a.v*dt;if(Math.abs(dx)>.12){const t=dx>0?-.35:-Math.PI+.35;a.gir+=vin(t-a.gir)*Math.min(1,dt*6)}a.stig+=(kl(dy*.5,-.4,.4)-a.stig)*dt*3;a.kraft=.5+a.v*.35;a.fas+=dt*TAU*(1.3+a.v)},
    rita(a){nolled();const v=Math.sin(a.fas*1.2)*.5;led(1,0,1,0,.25+v);led(2,0,1,0,-.25-v);Motor.rita(H.m.clownfisk,sta(a),{...vagfor(a,.045,4.6,1.5,.4,.8,0),led:LED})},reag(a){for(const b of H.D)if(b.n==='clownfisk'&&b.ax===a.ax)b.gom=1.5+b.nr*.12;H.ljud('puff',.3,1.6)}},
  skoldpadda:{gor:()=>[ny('skoldpadda',0,-30,-7,-1.9,3.1,{vidd:13,y0:-13,y1:-3,fart:1.15,slag:.34,vand:.8,luta:.46}),ny('skoldpadda',1,30,-10,-4.5,2.2,{vidd:12,y0:-13,y1:-5,fart:1.0,slag:.4,vand:.8,luta:.46,z0:-6,z1:-4})],
    upp(a,dt){if(a.r&&a.r.n==='bytta')bytta(a,dt,1.5);else simma(a,dt)},rita(a){nolled();const s=Math.sin(a.fas),c=Math.cos(a.fas);led(1,.93,0,-.36*c,-.12-.62*s);led(2,-.93,0,-.36*c,-.12-.62*s);led(3,1,0,0,.18*c);led(4,1,0,0,-.18*c);led(5,0,0,1,.10*s);Motor.rita(H.m.skoldpadda,sta(a),{led:LED,lock:blund(a)})},reag(a){a.r={n:'bytta',t:0,l:3.0};H.ljud('virvel',.35,.8)}},
  igelkottsfisk:{gor:()=>[ny('igelkottsfisk',0,-14,-9,-1.7,2.4,{vidd:8,y0:-13,y1:-6,fart:.8,slag:.9,vand:1.5}),ny('igelkottsfisk',1,24,-8,-2.7,1.8,{vidd:9,y0:-12,y1:-5,fart:.85,slag:1,vand:1.5})],
    upp(a,dt){const p=a.r?sm(0,.45,a.r.t)*(1-sm(a.r.l-.9,a.r.l-.1,a.r.t)):0;a.puff=p;if(a.r){a.fas+=dt*9;a.y+=.55*p*dt;a.gir+=Math.sin(a.r.t*1.6)*dt*.9;a.roll=Math.sin(a.r.t*2.4)*.35*p;a.stig*=.97;if(!a.pys&&a.r.t>a.r.l-.9){a.pys=1;H.ljud('pys',.35);H.pust(...punkt(a,[.45,0,0]),9)}}else{a.pys=0;simma(a,dt)}},
    rita(a){nolled();const v=Math.sin(a.fas*2.2)*.5;led(1,0,1,0,.2+v);led(2,0,1,0,-.2-v);led(5,0,1,0,Math.sin(a.fas*1.3)*.25);led(6,1,0,0,v*.5);led(7,1,0,0,-v*.5);Motor.rita(H.m.igelkottsfisk,sta(a),{led:LED,puff:(a.puff||0)*.85,lock:blund(a),pupill:.62-.18*(a.puff||0)})},reag(a){a.r={n:'puff',t:0,l:4.2};H.ljud('puff',.7)}},
  blackfisk:{gor:()=>[[-10,-2.1,2.3,.55],[-7,-3.0,2.8,.50]].slice(0,1).map((q,i)=>{const y=H.botten(q[0],q[1])+q[2]*q[3];return ny('blackfisk',i,q[0],y,q[1]+.1,3.1,{hem:q[0]},{ly:y,lx:q[0],plats:0,fi:0,f:0,F:[[.95,.36,.20],[.10,.72,.66],[.96,.74,.18],[.60,.30,.86],[.95,.95,.98]],gir:-.5})}),
    upp(a,dt){a.fas+=dt;a.f+=((a.fi?.92:0)-a.f)*Math.min(1,dt*2.6);if(a.r){const t=a.r.t/a.r.l,u=Math.sin(Math.PI*t);a.x=mix(a.fx,a.tx,sm(.05,.95,t));a.y=mix(a.fy,a.ty,sm(0,1,t))+u*3.4;a.stig=0;a.roll=(a.fx<a.tx?-1:1)*-.9*u*Math.sign(Math.cos(a.gir));a.jet=u;if(Math.random()<dt*10)H.smabubbla(H.kx(a.x),a.y-.4,a.z)}else{a.jet=0;a.y=a.ly+Math.sin(H.tid*1.3)*.03;a.roll=Math.sin(H.tid*.6)*.04}},
    rita(a){const F=a.F[a.fi]||a.F[0];nolled();for(let i=1;i<9;i++){const q=(i-.5)*Math.PI/4;led(i,-Math.sin(q),0,Math.cos(q),-(a.jet||0)*1.05)}Motor.rita(H.m.blackfisk,M().sta(H.kx(a.x),a.y,a.z,a.gir,a.stig,a.roll,a.s*(1+.02*Math.sin(H.tid*1.6))),{lv:.20,led:LED,farg2:a.f,fargB:F,lock:blund(a)})},
    reag(a){a.fi=1+a.fi%4;a.fx=a.x;a.fy=a.y;a.plats^=1;const x=a.plats?a.lx+4.6:a.lx,z=a.z;a.tx=x;a.ty=a.plats?H.botten(x,z)+.45:a.ly;a.r={n:'jet',t:0,l:2.3};a.ly0=a.ly;a.ly=a.ty;if(!a.plats)a.ly=a.hemy||(a.hemy=a.ty);else if(!a.hemy)a.hemy=a.fy;if(!a.plats){a.ty=a.hemy;a.ly=a.hemy}H.ljud('puff',.5,.8);H.ljud('gnistra',.15)}},
  manta:{gor:()=>[ny('manta',0,41,-8,-2.2,5.6,{vidd:15,y0:-13,y1:-4,fart:2.0,slag:.42,vand:.75,luta:.62,z0:-4,z1:-1.9})],
    upp(a,dt){if(a.r&&a.r.n==='bytta')bytta(a,dt,2.8);else simma(a,dt)},rita(a){Motor.rita(H.m.manta,sta(a),{vinge:[.15,1.25,a.fas,.5]})},reag(a){a.r={n:'bytta',t:0,l:3.4};H.ljud('virvel',.45,.65)}},
  fjarilsfisk:{gor:()=>[[20,-7,-1.8],[2,-12,-2.6],[-4,-6,-3.4],[24,-13,-3.2]].flatMap((q,j)=>{const a=ny('fjarilsfisk',j*2,q[0],q[1],q[2],1.65,{vidd:9,y0:q[1]-3,y1:q[1]+3,fart:1.15,slag:1.1,glid:1.1,vand:2}),b=ny('fjarilsfisk',j*2+1,q[0]-1.2,q[1]-.5,q[2]-.6,1.45,{fart:1.3,slag:1.2,vand:2.4,hem:q[0],vidd:12});b.foljer=a;return[a,b]}),
    upp(a,dt){if(a.r){a.brad=a.r.t<.8?3:1}const f=a.foljer;if(f){a.mx=f.x-Math.cos(f.gir)*1.6;a.my=f.y-.45+.3*Math.sin(H.tid*.9);a.mz=f.z-.55;a.mt=5;const d=Math.hypot(H.runt(a.mx-a.x),a.my-a.y);a.brad=kl(d*.9,.25,3);if(d<1.7){a.gir+=vin(f.gir-a.gir)*Math.min(1,dt*2.5);a.gv=0;a.stig*=.95;a.x+=H.runt(a.mx-a.x)*dt*1.2;a.y+=(a.my-a.y)*dt*1.2;a.z+=(a.mz-a.z)*dt;a.kraft=f.kraft;a.fas+=dt*TAU*1.1;return}}simma(a,dt)},
    rita(a){nolled();const v=Math.sin(a.fas*1.2)*.45;led(1,0,1,0,.2+v);led(2,0,1,0,-.2-v);Motor.rita(H.m.fjarilsfisk,sta(a),{...vagfor(a,.035,4.6,1.5,.38,.78,0),led:LED})},reag(a){const f=a.foljer||a;rusa(f);H.ljud('puff',.25,1.7)}},

  vitval:{gor:()=>{const a=ny('vitval',0,13,-7,-2,5.0,{vidd:12,y0:-13,y1:-3,fart:1.6,slag:.42,vand:.8,z0:-3.4,z1:-1.7}),b=ny('vitval',1,10,-8,-3,2.9,{hem:13,vidd:13,fart:1.7,slag:.6,vand:1.3});b.foljer=a;return[a,b]},
    upp(a,dt){if(a.r){a.stig+=(.10-a.stig)*dt*2;a.v*=.97;fram(a,a.v*dt);a.fas+=dt*2;a.kraft*=.98;if(a.r.t>.35&&!a.blast){a.blast=1;const p=punkt(a,[.47,0,0]);H.ring(p[0],p[1],p[2]+.3,Math.cos(a.gir));H.ljud('blas',.4)}return}a.blast=0;if(a.foljer){const f=a.foljer;a.mx=f.x-Math.cos(f.gir)*2.2;a.my=f.y-1.3;a.mz=f.z-.6;a.mt=5;a.brad=kl(Math.abs(H.runt(a.mx-a.x))*.5,.5,2.2)}simma(a,dt)},
    rita(a){nolled();const s=Math.sin(a.fas*.5)*.2;led(1,.4,0,1,s);led(2,.4,0,1,s);Motor.rita(H.m.vitval,sta(a),{...vagfor(a,.045,3.3,2,.18,.7,1),led:LED,ton:[1.16,1.15,1.13]})},reag(a){a.r={n:'ring',t:0,l:2.2};H.ljud('sang',.35,a.nr?1.35:1)}},
  narval:{gor:()=>[0,1,2].map(i=>ny('narval',i,-17-i*4,-7-i*2.6,-1.9-i*1.1,4.8-i*.7,{hem:-18,vidd:13,y0:-14,y1:-3,fart:1.5+.15*i,slag:.45,vand:.8,z0:-4.4,z1:-1.7})),
    upp(a,dt){if(a.r){const t=a.r.t/a.r.l;a.stig=.12+.34*Math.sin(t*TAU*2.5)*(1-t);a.v*=.985;fram(a,Math.max(.4,a.v)*dt);a.fas+=dt*3}else simma(a,dt)},rita(a){nolled();const s=Math.sin(a.fas*.5)*.2;led(1,.4,0,1,s);led(2,.4,0,1,s);Motor.rita(H.m.narval,sta(a),{...vagfor(a,.045,3.3,2,.10,.66,1),led:LED,ton:[1.08,1.08,1.08]})},reag(a){a.r={n:'fakt',t:0,l:2.4};H.ljud('vissel',.28,.7)}},
  valross:{gor:()=>[ny('valross',0,34,-15,-2.1,4.3,{vidd:10,y0:-19,y1:-9,fart:1.2,slag:.45,glid:.5,vand:1,z0:-3.3,z1:-1.7,fri:1.3}),ny('valross',1,30,-17,-3.6,3.0,{hem:33,vidd:10,y0:-19,y1:-11,fart:1.3,slag:.5,glid:.6,vand:1.1,z0:-4.6,z1:-3,fri:1.0})],
    upp(a,dt){if(a.r){a.v*=.97;fram(a,a.v*dt);a.stig+=(.42-a.stig)*dt*3;const k=Math.floor(a.r.t/.42);if(k!==a.kn&&a.r.t>.3&&a.r.t<2.2){a.kn=k;H.ljud('klapp',.6);H.pust(...punkt(a,[.1,-.28,.05]),4)}}else simma(a,dt);if(Math.random()<dt*.3)H.smabubbla(...punkt(a,[.48,.08,0]))},
    rita(a){nolled();const k=a.r?.5+.5*Math.cos(a.r.t/.42*TAU):0,s=a.r?0:Math.sin(a.fas*.5)*.3;led(1,1,0,.25,a.r?.25+.75*k:s);led(2,-1,0,.25,a.r?.25+.75*k:s);led(3,0,1,0,Math.sin(a.fas)*.3);led(4,0,1,0,Math.sin(a.fas)*.3);Motor.rita(H.m.valross,sta(a),{...vagfor(a,.035,3.2,2,.05,.6,0),led:LED,ton:[1.1,1.1,1.1]})},reag(a){a.r={n:'klapp',t:0,l:2.7};a.kn=-1}},
  isbjorn:{gor:()=>[ny('isbjorn',0,-4,-.3,-2.0,3.9,{vidd:11,fart:.95,slag:.62,vand:.8},{gir:-.3})],
    upp(a,dt){const h=H.runt(a.x-a.o.hem);if(Math.abs(h)>a.o.vidd)a.hall=-Math.sign(h);a.hall=a.hall||1;const t=a.hall>0?-.28:-Math.PI+.28;let d=vin(t-a.gir);if(Math.abs(d)>2)d=Math.cos(a.gir)>0?-Math.abs(d):Math.abs(d);a.gv+=(kl(d,-.8,.8)-a.gv)*dt*2;a.gir+=a.gv*dt;const v=a.r?.25:.95;a.v+=(v-a.v)*dt*2;a.x+=Math.cos(a.gir)*a.v*dt;a.z=-2;a.fas+=dt*TAU*.62;a.y=H.vag(a.x,a.z)-.30+.05*Math.sin(a.fas*2);a.stig=.06+.04*Math.sin(a.fas)+(a.r?.22*Math.sin(Math.PI*a.r.t/a.r.l):0);a.roll=.06*Math.sin(a.fas);if(Math.random()<dt*2)H.smabubbla(...punkt(a,[.1,-.2,.1]))},
    rita(a){nolled();const s=a.fas,k=a.r?Math.sin(Math.PI*a.r.t/a.r.l):0;led(1,0,0,1,mix(.55*Math.sin(s)+.15,1.75+.35*Math.sin(a.r?a.r.t*13:0),k));led(2,0,0,1,.55*Math.sin(s+Math.PI)+.15);led(3,0,0,1,.3*Math.sin(s+2));led(4,0,0,1,.3*Math.sin(s+5));Motor.rita(H.m.isbjorn,sta(a),{led:LED,lock:blund(a),ton:[1.08,1.08,1.08]})},reag(a){a.r={n:'vinka',t:0,l:2.6};H.ljud('plask',.4);H.stank(H.kx(a.x)+Math.cos(a.gir)*1,a.z,7)}},
  polartorsk:{gor:()=>[stim('polartorsk',34,25,-9,-2.3,.92,{vidd:12,y0:-14,y1:-5,fart:1.6,z0:-3.3,z1:-1.7},[3.0,1.5,1.4]),Object.assign(stim('polartorsk',20,-5,-11,-10,.9,{hem:-5,vidd:20,y0:-15,y1:-6,fart:1.3,z0:-12,z1:-9},[3,1.4,1.3]),{bak:true})],
    upp:stimma,rita:a=>stimrita(a),reag(a){a.ringr=2.6;skram(a);H.ljud('virvel',.4)}},
  kammanet:{gor:()=>[0,1,2,3,4].map(i=>ny('kammanet',i,-36+(i*4.1)%11,-5-(i*3.1)%9,-1.1-(i*1.3)%3,1.9+(i*.31)%.8,{hem:-34,vidd:8})),
    upp:svava,rita(a){const g=a.r?Math.sin(Math.PI*Math.min(1,a.r.t/a.r.l)):0;H.glas(H.m.kammanet,M().sta(H.kx(a.x),a.y,a.z,a.gir,a.stig,a.roll,a.s),{alfa:.55,sken:.25,regn:.95+g*.9});H.glod(H.kx(a.x),a.y,a.z,a.s*(.8+g*.6),.5+.5*Math.sin(H.tid*2),.5+.5*Math.sin(H.tid*2+2.1),.5+.5*Math.sin(H.tid*2+4.2),.16+g*.7)},reag(a){a.r={n:'lys',t:0,l:3.4};a.vy=1.2;H.ljud('gnistra',.3,.9)}},

  delfin:{gor:()=>[0,1,2].map(i=>ny('delfin',i,8-i*2.6,-2.4-i*.5,-1.5-i*1.0,3.9-i*.35,{hem:9,vidd:15,y0:-7,y1:-2,fart:3.3,slag:.85,vand:1.2,z0:-3.6,z1:-1.3,tak:-.75},{nasta:3+i*.45})),
    upp(a,dt){a.nasta-=dt;
      if(a.hopp){a.hopp.v-=9.5*dt;const vx=Math.cos(a.gir)*4.2;a.x+=vx*dt;a.y+=a.hopp.v*dt;a.stig=Math.atan2(a.hopp.v,4.2)*(1);a.fas+=dt*4;a.kraft=.3;const o=H.vag(a.x,a.z);if(a.y>o&&!a.hopp.ut){a.hopp.ut=1;H.stank(H.kx(a.x),a.z,9);H.ljud('plask',H.hors(a)*.35)}if(a.y<o&&a.hopp.v<0&&!a.hopp.i){a.hopp.i=1;H.stank(H.kx(a.x),a.z,13);H.pust(a.x,-.4,a.z,8);H.ljud('plask',H.hors(a)*.5)}if(a.y<-1.5&&a.hopp.v<0){a.hopp=null;a.stig=-.5;a.v=3.6;a.nasta=sl(6,10)}return}
      if(a.r&&a.r.n==='bytta'){bytta(a,dt,1.7);return}
      if(a.nasta<0&&a.y>-5&&Math.abs(Math.sin(a.gir))<.55){if(a.y>-1.7&&a.stig>.05){a.hopp={v:7.4}}else{a.stig+=(.75-a.stig)*Math.min(1,dt*4);a.v+=(4.6-a.v)*dt*3;fram(a,a.v*dt);a.fas+=dt*TAU*1.3;a.kraft=1;a.y=Math.min(a.y,-1.2);if(a.y>-1.9)a.hopp={v:7.4}}return}simma(a,dt)},
    rita(a){nolled();const s=Math.sin(a.fas*.5)*.15;led(1,.4,0,1,s);led(2,.4,0,1,s);Motor.rita(H.m.delfin,sta(a),{...vagfor(a,.050,3.3,2,.16,.66,1),led:LED,ton:[1.1,1.1,1.1]})},reag(a){H.ljud('vissel',.4);if(a.y>-6.5){for(const b of H.D)if(b.n==='delfin')b.nasta=Math.min(b.nasta,b.nr*.35)}else a.r={n:'bytta',t:0,l:1.7}}},
  klumpfisk:{gor:()=>[ny('klumpfisk',0,-15,-4.5,-2.2,4.6,{vidd:9,y0:-7.5,y1:-3.4,fart:.7,slag:.42,vand:.6,z0:-3.2,z1:-2,tak:-2.4})],
    upp(a,dt){if(a.r){const u=sm(0,.8,a.r.t)*(1-sm(a.r.l-1,a.r.l,a.r.t));a.roll=-1.15*u*Math.sign(Math.cos(a.gir));a.y+=(-1.1-a.y)*u*dt*.6;a.fas+=dt*1.2}else simma(a,dt)},rita(a){nolled();const s=Math.sin(a.fas)*.55;led(5,1,0,0,s);led(6,1,0,0,s);led(1,0,1,0,.2+.3*Math.sin(a.fas*3));led(2,0,1,0,-.2-.3*Math.sin(a.fas*3));Motor.rita(H.m.klumpfisk,sta(a),{led:LED,lock:blund(a),ton:[1.1,1.1,1.1]})},reag(a){a.r={n:'sola',t:0,l:4.5};H.ljud('puff',.45,.6)}},
  kaskelot:{gor:()=>[[31,-15,-4.2,10.5],[39,-13.5,-5.6,9.4],[35.2,-17.5,-2.6,5.0]].map((q,i)=>ny('kaskelot',i,q[0],q[1],q[2],q[3],{hem:35},{hx:q[0],hy:q[1],stig:Math.PI/2,gir:i===1?-Math.PI+.7:-.7,oga:0})),
    upp(a,dt){const t=H.tid*.22+a.nr*2;a.y=a.hy+Math.sin(t)*.5;a.x=a.hx+Math.sin(t*.7)*.3;a.stig=Math.PI/2+Math.sin(t*.9)*.05;a.fas+=dt*.8;const v=a.r?sm(.1,.5,a.r.t)*(1-sm(a.r.l-.9,a.r.l-.2,a.r.t)):0;a.oga=v;if(!a.r&&Math.random()<dt*.25)H.smabubbla(...punkt(a,[.48,.07,0]))},
    rita(a){nolled();Motor.rita(H.m.kaskelot,sta(a),{vag:[.008,3,a.fas,2],vag2:[.1,.6,1,0],led:LED,lock:mix(-.95,1.2,a.oga),ton:[1.35,1.35,1.35]})},reag(a){a.r={n:'vak',t:0,l:3.6};H.ljud('dov',.6,a.nr===2?1.6:1);H.pust(...punkt(a,[.49,.07,.03]),12)}},
  marulk:{gor:()=>[ny('marulk',0,-12,-41,-1.8,3.2,{vidd:8,y0:-43,y1:-38,fart:.6,slag:.55,vand:.9,fri:1.2}),ny('marulk',1,20,-42,-2.7,2.3,{vidd:8,y0:-43,y1:-39,fart:.6,slag:.6,vand:.9,fri:1})],
    upp(a,dt){if(a.r){a.v*=.98;fram(a,a.v*dt);a.fas+=dt*3;const k=Math.floor(a.r.t/.5);if(k!==a.kn&&k<5){a.kn=k;if(k%2===0||1)H.ljud('lampa',.22,[1,1.26,1.5,1.26,2][k])}}else simma(a,dt)},
    rita(a){nolled();const g=a.r?(a.r.t<2.5?(a.r.t%.5<.27?1.25:.05):.7):.7+.12*Math.sin(H.tid*2.2+a.nr),v=Math.sin(a.fas*1.6)*.35;led(1,0,1,0,.2+v);led(2,0,1,0,-.2-v);led(5,0,1,0,Math.sin(a.fas)*.3);led(8,0,0,1,.10*Math.sin(a.fas*.8));const W=sta(a);Motor.rita(H.m.marulk,W,{led:LED,glod:g,lock:blund(a),ton:[1.3,1.3,1.3]});const p=M().punkt(W,[.395,.362,0]);H.glod(p[0],p[1],p[2]+.1,a.s*.62,.55,1,.85,g*.95);H.glod(p[0],p[1]-.4,p[2],a.s*1.5,.10,.35,.30,g*.35)},reag(a){a.r={n:'blink',t:0,l:3.2};a.kn=-1}},
  dumbo:{gor:()=>[0,1,2].map(i=>ny('dumbo',i,[8,13,-36][i],-35-i*1.5,-1.5-i*.7,[3.0,2.0,2.5][i],{hem:[9,11,-36][i],vidd:6})),
    upp(a,dt){svava(a,dt,true)},rita(a){nolled();const s=Math.sin(a.fas);led(1,1,0,0,-.15-.62*s);led(2,1,0,0,.15+.62*s);Motor.rita(H.m.dumbo,M().sta(H.kx(a.x),a.y,a.z,a.gir,a.stig,a.roll,a.s),{led:LED,klocka:[.05,-.06,.28,a.fas*.5],lock:blund(a),ton:[1.2,1.2,1.2]})},reag(a){a.r={n:'flyg',t:0,l:2.8};a.vy=2.2;H.ljud('virvel',.4,1.2)}},
  prickfisk:{gor:()=>[stim('prickfisk',34,-29,-27,-2.3,.95,{vidd:12,y0:-32,y1:-22,fart:1.5,z0:-3.3,z1:-1.7},[3.0,1.6,1.4]),Object.assign(stim('prickfisk',26,8,-26,-9,.95,{hem:8,vidd:20,y0:-31,y1:-19,fart:1.2,z0:-11,z1:-8},[3.4,1.6,1.3]),{bak:true})],
    upp:stimma,rita(a){const g=a.r?.9+.9*Math.sin(H.tid*9):.55+.25*Math.sin(H.tid*1.7);stimrita(a,{glod:g,ton:[1.35,1.35,1.35]});let i=0;for(const f of a.f)if(i++%3===0)H.glod(H.kx(f.x),f.y-.06,f.z+.1,.42,.20,.75,.95,.20+.28*g)},reag(a){a.ringr=2.6;skram(a);H.ljud('lampa',.25,1.2);H.ljud('virvel',.3)}}
  };
  // maneter och annat som svävar: ett pumptag uppåt, sedan sakta ner
  function svava(a,dt,oron){const o=a.o;a.vy=a.vy||0;const fort=a.r?2.2:1,w=oron?2.6:2.1;a.fas+=dt*w*fort;const tag=Math.max(0,Math.sin(a.fas));a.vy+=((tag*.85-.30)*(a.r?1.9:1)*(oron?.8:.7)-a.vy)*Math.min(1,dt*1.6);a.hojd=a.hojd===undefined?a.y:a.hojd;a.vy+=(a.hojd-a.y)*dt*.25;a.y+=a.vy*dt;a.v0=a.v0||sl(-.25,.25);a.x+=a.v0*dt;const h=H.runt(a.x-o.hem);if(Math.abs(h)>o.vidd)a.v0=-Math.sign(h)*Math.abs(a.v0);
    const b=H.bat,bx=H.runt(a.x-b.x),by=a.y-b.y,d=Math.hypot(bx,by)+.01,n=a.s*.5+1.7;if(d<n){const k=(n-d)*2.2;a.x+=bx/d*k*dt;a.y+=by/d*k*dt;a.z-=k*dt*.3}a.z+=((a.z0=a.z0||a.z)-a.z)*dt*.2;
    if(oron){const t=a.v0>0?-.55:-Math.PI+.55;a.gir+=vin(t-a.gir)*dt*1.2+(a.r?Math.sin(Math.PI*a.r.t/a.r.l)*dt*4:0);a.roll=Math.sin(H.tid*.5+a.nr)*.10}else{a.gir+=dt*(a.r?1.6:.12);a.stig=Math.sin(H.tid*.4+a.nr*2)*.16;a.roll=Math.sin(H.tid*.33+a.nr)*.16}const g=H.botten(a.x,a.z)+a.s*.5;if(a.y<g)a.y=g;if(a.y>-1.3)a.y=-1.3}
  return {ART,start(h,lista){H=h;return lista.flatMap(n=>ART[n].gor())},uppdatera(a,dt){if(a.paus>0)a.paus-=dt;ART[a.n].upp(a,dt);if(a.r){a.r.t+=dt;if(a.r.t>=a.r.l){a.r=null;a.brad=1;a.paus=.8}}},rita:a=>ART[a.n].rita(a),reagera(a){if(a.r||a.paus>0||a.hopp)return false;ART[a.n].reag(a);return true},punkt};
})();
