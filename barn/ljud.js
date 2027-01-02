/* Barnläget – ljudet. Allt utom rösten räknas fram här.
     Ljud.start()          efter första trycket, annars är telefonen tyst
     Ljud.varld('trop')    havets brus och en stilla musik som passar världen
     Ljud.ton()            bubbelknappen: varje tryck är nästa ton i Blinka lilla stjärna
     Ljud.en('plask')      ett enskilt ljud
     Ljud.sag('d_torsk')   kapten Mås talar. Löftet blir klart när han har talat till punkt. Ljud.mun() är hur öppen näbben är */
'use strict';
const Ljud=(()=>{
  const SR=22050,TAU=Math.PI*2,NIVA=.6,UNDER=.16;let ac=null,ut,mus,rost,rut,sank,slapp=0,matare,matt,cache={},av=false,nu=null,varld='',brus=null,nr=0,roster={};
  try{av=localStorage.getItem('ua_barn_tyst')==='1'}catch(e){}
  const slump=n=>{let s=n>>>0;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
  const hz=m=>440*Math.pow(2,(m-69)/12);
  function gor(sek,f){const n=Math.floor(sek*SR),d=new Float32Array(n);let m=1e-6;for(let i=0;i<n;i++){d[i]=f(i/SR,i);m=Math.max(m,Math.abs(d[i]))}for(let i=0;i<n;i++)d[i]*=.9/m;return d}
  function buf(namn,f){if(!cache[namn]){const d=f(),b=ac.createBuffer(1,d.length,SR);b.getChannelData(0).set(d);cache[namn]=b}return cache[namn]}
  const sin=(f,t)=>Math.sin(TAU*f*t);
  // en ton som glider: fas räknas ihop steg för steg
  const glid=(sek,frek,styrka,over=0)=>{let p=0;return gor(sek,t=>{p+=frek(t)/SR;return(Math.sin(TAU*p)+over*Math.sin(TAU*2*p))*styrka(t)})};
  const mjuk=(t,a,b,c)=>Math.min(1,t/a)*Math.min(1,Math.max(0,(c-t)/b));
  const sus=(sek,frek,q,styrka,fro=1)=>{const r=slump(fro);let l=0,b=0;return gor(sek,t=>{const k=2*Math.sin(Math.PI*Math.min(.22,frek(t)/SR));l+=k*b;const h=(r()*2-1)-l-q*b;b+=k*h;return b*styrka(t)})};
  const SMA={
    gnistra:()=>{const T=[84,88,91,96,100];return gor(1.3,t=>T.reduce((s,m,i)=>{const u=t-i*.07;return u<0?s:s+Math.exp(-u*5)*(sin(hz(m),u)+.3*sin(hz(m)*2.76,u)*Math.exp(-u*9))},0))},
    plask:()=>sus(.9,t=>2600*Math.exp(-t*3)+420,.9,t=>Math.min(1,t/.02)*Math.exp(-t*4.5),4),
    sand:()=>sus(.6,t=>900-500*t,1.1,t=>mjuk(t,.05,.4,.6),8),
    blas:()=>sus(.9,()=>1900,.8,t=>mjuk(t,.04,.7,.9)*Math.exp(-t*2),12),
    pop:()=>glid(.09,t=>420+5200*t,t=>mjuk(t,.004,.05,.09)),
    puff:()=>glid(.55,t=>170+330*Math.min(1,t/.35)+18*Math.sin(t*90),t=>mjuk(t,.04,.2,.55),.5),
    pys:()=>sus(.8,()=>3000,.6,t=>mjuk(t,.03,.5,.8),6),
    sang:()=>{let p=0;return gor(1.5,t=>{const k=t%.5/.5,i=Math.floor(t/.5),f=[1500,2100,1750][i]+[700,-600,900][i]*Math.sin(k*Math.PI)+70*Math.sin(t*120);p+=f/SR;return Math.sin(TAU*p)*Math.sin(Math.PI*Math.min(1,k*1.05))**.7})},
    vissel:()=>{let p=0;return gor(.95,t=>{const f=t<.42?1100+1700*Math.pow(t/.42,1.4):t<.5?0:2700-1000*(t-.5)/.45;p+=f/SR;return Math.sin(TAU*p)*(t<.42?Math.sin(Math.PI*t/.42):t<.5?0:Math.sin(Math.PI*(t-.5)/.45))})},
    dov:()=>glid(1.9,t=>92+26*Math.sin(t*1.7),t=>mjuk(t,.5,.8,1.9)*(1+.25*Math.sin(t*34)),.45),
    klapp:()=>sus(.16,t=>1100-2500*t,.55,t=>Math.min(1,t/.003)*Math.exp(-t*26),21),
    lampa:()=>gor(.8,t=>(sin(1318,t)+.5*sin(1760,t)*(t>.14))*Math.exp(-t*5)),
    kista:()=>sus(.35,t=>300+900*t,.3,t=>Math.sin(Math.PI*t/.35)*(.5+.5*Math.sign(Math.sin(t*210))),31),
    tryck:()=>glid(.07,t=>660+1400*t,t=>mjuk(t,.004,.05,.07)),
    virvel:()=>sus(1.3,t=>500+1500*Math.sin(Math.PI*t/1.3),.5,t=>Math.sin(Math.PI*t/1.3)**1.5,17)
  };
  // ── instrument ──
  function strang(m){const f=hz(m),sek=2.4,n=Math.floor(sek*SR),P=SR/f-.5,N=Math.floor(P),fr=P-N,d=new Float32Array(n),r=slump(m*31),z=new Float32Array(N+2),dk=Math.pow(.001,1/(f*sek*.9));let x=0;for(let i=0;i<=N;i++){x+=.5*((r()*2-1)-x);z[i]=x}const pl=Math.max(1,Math.floor(N*.22));for(let i=N;i>=pl;i--)z[i]-=z[i-pl]*.8;let j=0,fo=0,mx=1e-6;const L=N+1;for(let i=0;i<n;i++){const c=z[j],e=z[(j+1)%L],y=e*(1-fr)+c*fr;d[i]=c*Math.min(1,(n-i)/1500);mx=Math.max(mx,Math.abs(d[i]));z[j]=(y*.5+fo*.5)*dk;fo=y;j=(j+1)%L}for(let i=0;i<n;i++)d[i]*=.8/mx;return d}
  const INS={
    harpa:strang,
    trumma:m=>gor(1.1,t=>sin(hz(m),t)*Math.exp(-t*6)+.35*sin(hz(m)*3.93,t)*Math.exp(-t*16)+.1*sin(hz(m)*9.2,t)*Math.exp(-t*40)),        // marimba
    klocka:m=>gor(2.2,t=>sin(hz(m),t)*Math.exp(-t*2.4)+.28*sin(hz(m)*2.756,t)*Math.exp(-t*5)+.12*sin(hz(m)*5.4,t)*Math.exp(-t*10)),
    matta:m=>gor(4.2,t=>(sin(hz(m),t)+.5*sin(hz(m)*1.004,t)+.25*sin(hz(m)*2,t))*Math.sin(Math.PI*t/4.2)**1.3)
  };
  function spela(ins,m,t,v){const s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf(ins+m,()=>INS[ins](m));g.gain.value=v;s.connect(g);g.connect(mus);s.start(Math.max(ac.currentTime,t))}
  // ── musiken: åtta takter i varje värld, alla i C-dur så att bubblornas melodi passar till ──
  const C=[48,60,64,67],F=[41,57,60,65],G=[43,59,62,67],Am=[45,57,60,64],Em=[40,55,59,64],Dm=[38,57,62,65];
  const MUSIK={
    ost:{takt:.36,slag:6,ins:'harpa',ack:[C,F,C,G,Am,F,G,C],mel:[76,0,0,79,0,76, 77,0,0,81,0,0, 79,0,76,72,0,0, 74,0,0,0,0,0, 76,0,0,72,0,76, 77,0,81,79,0,77, 74,0,0,71,0,74, 72,0,0,0,0,0]},
    trop:{takt:.24,slag:8,ins:'trumma',ack:[C,C,F,G,C,Am,F,G],mel:[79,0,76,0,0,79,0,76, 72,0,0,74,0,76,0,0, 77,0,81,0,0,77,0,74, 71,0,74,0,79,0,0,0, 79,0,76,0,0,79,0,84, 81,0,0,76,0,72,0,0, 77,0,74,0,0,81,0,77, 79,0,74,0,71,0,0,0]},
    ark:{takt:.46,slag:6,ins:'klocka',ack:[Am,F,C,G,Am,Em,F,G],mel:[88,0,0,84,0,0, 81,0,0,0,84,0, 79,0,0,0,0,0, 83,0,0,0,86,0, 88,0,0,0,91,0, 86,0,0,83,0,0, 84,0,0,0,0,81, 79,0,0,0,0,0]},
    djup:{takt:.55,slag:6,ins:'klocka',ack:[Am,Em,F,C,Dm,Am,F,G],mel:[76,0,0,0,0,0, 0,0,0,71,0,0, 72,0,0,0,0,0, 0,0,0,79,0,0, 77,0,0,0,0,0, 0,0,0,76,0,0, 72,0,0,0,0,0, 74,0,0,0,0,0]}
  };
  let steg=0,nasta=0;
  function tick(){if(!ac||ac.state!=='running'||!MUSIK[varld]||document.hidden){nasta=0;return}const S=MUSIK[varld];if(nasta<ac.currentTime-.4)nasta=ac.currentTime+.1;
    while(nasta<ac.currentTime+.4){const i=steg%(S.ack.length*S.slag),a=S.ack[Math.floor(i/S.slag)],k=i%S.slag,t=nasta+Math.random()*.01,n=S.mel[i];
      if(varld==='djup'){if(k===0){spela('matta',a[0]+12,t,.30);spela('matta',a[2],t,.20)}if(k===3)spela('klocka',a[3]+12,t,.05)}
      else if(varld==='trop'){if(k===0||k===3||k===6)spela('trumma',a[0]+12,t,.30);if(k%2===1)spela('trumma',a[1+(k>>1)%3],t,.12)}
      else if(varld==='ark'){if(k===0)spela('matta',a[0]+12,t,.26);spela('klocka',a[1+[0,1,2,1,2,1][k]]+12,t,.06)}
      else{if(k===0)spela('harpa',a[0]+(a[0]<43?12:0),t,.34);spela('harpa',a[1+[0,1,2,1,2,1][k]],t,.14)}
      if(n)spela(S.ins,n,t,varld==='djup'?.16:varld==='ark'?.15:.26);steg++;nasta+=S.takt}}
  const STJARNA=[72,72,79,79,81,81,79,77,77,76,76,74,74,72,79,79,77,77,76,76,74,79,79,77,77,76,76,74,72,72,79,79,81,81,79,77,77,76,76,74,74,72];
  const BLUPP=m=>glid(.34,t=>hz(m)*(1+.55*Math.exp(-t*34)),t=>Math.min(1,t/.006)*Math.exp(-t*9),.18);
  function start(){
    if(ac){if(ac.state!=='running')ac.resume();return}const K=window.AudioContext||window.webkitAudioContext;if(!K)return;ac=new K();
    ut=ac.createGain();ut.gain.value=av?0:1;const k=ac.createDynamicsCompressor();
    // Rösten går rakt ut. Allt annat (havet, musiken, bubblorna) går genom sank, som sänker det medan Mås talar (mätt: minst 17 dB under rösten)
    ut.connect(k);sank=ac.createGain();sank.gain.value=NIVA;k.connect(sank);sank.connect(ac.destination);rut=ac.createGain();rut.gain.value=av?0:1;rut.connect(ac.destination);mus=ac.createGain();mus.gain.value=.55;mus.connect(ut);rost=ac.createGain();matare=ac.createAnalyser();matare.fftSize=512;matt=new Uint8Array(512);rost.connect(matare);rost.connect(rut);
    const s=ac.createBufferSource();s.buffer=ac.createBuffer(1,1,SR);s.connect(ut);s.start();ac.resume();setInterval(tick,110);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)ac.suspend();else ac.resume()});
  }
  function en(namn,v=.5,takt=1){if(!ac||av)return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf(namn,SMA[namn]);s.playbackRate.value=takt;g.gain.value=v;s.connect(g);g.connect(ut);s.start()}
  function ton(){const m=STJARNA[nr++%STJARNA.length];if(!ac||av)return m;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf('b'+m,()=>BLUPP(m));g.gain.value=.55;s.connect(g);g.connect(ut);s.start();return m}
  function byt(v){if(varld===v)return;varld=v;steg=0;nasta=0;if(!ac)return;if(brus){const b=brus;b.g.gain.setTargetAtTime(0,ac.currentTime,.4);setTimeout(()=>{try{b.s.stop()}catch(e){}},2500);brus=null}
    if(!v)return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf('hav',()=>{const n=6*SR,d=new Float32Array(n),r=slump(3);let a=0,b=0;for(let i=0;i<n;i++){a+=.02*((r()*2-1)-a);b+=.05*(a-b);d[i]=b*9*(1+.4*Math.sin(TAU*i/n*2))}const o=SR>>1;for(let i=0;i<o;i++){const k=i/o;d[i]=d[i]*k+d[n-o+i]*(1-k)}return d.subarray(0,n-o)});s.loop=true;s.playbackRate.value=v==='djup'?.6:v==='ark'?.85:1;g.gain.value=0;g.gain.setTargetAtTime(.5,ac.currentTime,.8);s.connect(g);g.connect(ut);s.start();brus={s,g}}
  // ── rösten ──
  const hamta=id=>roster[id]||(roster[id]=fetch('rost/'+Sprak.kod+'/'+id+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(a=>new Promise((ok,nej)=>ac.decodeAudioData(a,ok,nej))).catch(()=>{delete roster[id];return null}));
  function dampa(pa){if(!ac)return;clearTimeout(slapp);const s=(v,k)=>sank.gain.setTargetAtTime(v,ac.currentTime,k);if(pa)s(NIVA*UNDER,.07);else slapp=setTimeout(()=>s(NIVA,.6),450)}
  function tyst(){if(nu){const n=nu;nu=null;try{n.s&&n.s.stop()}catch(e){}n.klar()}}
  function sag(id){tyst();return new Promise(klar=>{const min=nu={klar:()=>{dampa(false);klar()}},langd=900+O(id).length*62;
    const utan=()=>setTimeout(()=>{if(nu===min){nu=null;min.klar()}},langd);if(!ac||av){utan();return}
    hamta(id).then(b=>{if(nu!==min)return;if(!b){utan();return}const s=min.s=ac.createBufferSource();s.buffer=b;s.connect(rost);dampa(true);s.onended=()=>{if(nu===min){nu=null;min.klar()}};s.start()})})}
  function mun(){if(!nu||!nu.s)return nu?.25+.25*Math.sin(performance.now()*.02):0;matare.getByteTimeDomainData(matt);let m=0;for(let i=0;i<512;i+=4)m=Math.max(m,Math.abs(matt[i]-128));return Math.min(1,m/84)}
  function tysta(v){av=v;try{localStorage.setItem('ua_barn_tyst',v?'1':'0')}catch(e){}if(ac)for(const g of [ut,rut])g.gain.setTargetAtTime(v?0:1,ac.currentTime,.05)}
  return {start,varld:byt,en,ton,sag,tyst,mun,tysta,hamta:id=>{if(ac)hamta(id)},get av(){return av},get talar(){return !!nu},borja:()=>{nr=0}};
})();
