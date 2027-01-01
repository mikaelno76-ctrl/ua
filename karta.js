'use strict';
// Kartan över havet öster om Gotland. Ritas som ett nattligt sjökort.
function makeKarta(canvas){
  let view,k=1,ox=0,oy=0;
  // Det som ska synas: nästan inget land, hela havet.
  const SYN={x0:166,x1:1056,y0:-34,y1:884};
  function resize(){
    view=fitCanvas(canvas);
    const {w,h}=view;
    k=Math.min(w/(SYN.x1-SYN.x0),h/(SYN.y1-SYN.y0));
    ox=(w-(SYN.x1-SYN.x0)*k)/2-SYN.x0*k;oy=(h-(SYN.y1-SYN.y0)*k)/2-SYN.y0*k;
    // på breda skärmar får havet fortsätta åt höger, men kusten ska ligga kvar vid vänsterkanten
    if(w>(SYN.x1-SYN.x0)*k)ox=Math.min(ox,-SYN.x0*k+w*.04);
  }
  const X=x=>ox+x*k,Y=y=>oy+y*k;
  const tillKarta=(px,py)=>({x:(px-ox)/k,y:(py-oy)/k});
  function txt(c,s,x,y,size,color,align='center',font='Brygga',sp=0){
    c.save();c.font='700 '+size+'px '+font+',sans-serif';c.textAlign=align;c.textBaseline='middle';
    if(sp)try{c.letterSpacing=sp+'px'}catch{}
    c.shadowColor='#01101c';c.shadowBlur=5;c.fillStyle=color;c.fillText(s,x,y);c.restore();
  }
  function poly(c,pts){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(X(x),Y(y)):c.moveTo(X(x),Y(y)));c.closePath()}
  function land(c,pts){
    c.save();
    poly(c,pts);
    const g=c.createLinearGradient(X(120),0,X(480),0);g.addColorStop(0,'#123a37');g.addColorStop(1,'#0c2a2e');
    c.fillStyle=g;c.shadowColor='#62e6d255';c.shadowBlur=16;c.fill();
    c.shadowBlur=0;c.strokeStyle='#9fe9d9';c.lineWidth=1.4;c.stroke();
    c.restore();
  }
  function holme(c,o,i){
    c.beginPath();
    for(let j=0;j<9;j++){
      const a=j/9*TAU,r=(11+5*rnd(i*9+j))*(j%2?1:.82);
      const x=X(o.x+Math.cos(a)*r*1.25),y=Y(o.y+Math.sin(a)*r*.8);
      j?c.lineTo(x,y):c.moveTo(x,y);
    }
    c.closePath();c.fillStyle='#15403b';c.fill();c.strokeStyle='#9fe9d9';c.lineWidth=1.1;c.stroke();
  }
  const ETIKETT={sken:[1,0],furi:[0,-1],ytte:[0,-1],enho:[.2,1],oste:[0,-1],sild:[0,1]};
  const tidtext=n=>Math.floor(Math.max(0,n)/60)+':'+String(Math.floor(Math.max(0,n)%60)).padStart(2,'0');
  function ubat(c,x,y,vinkel,s){
    c.save();c.translate(x,y);c.rotate(vinkel);c.scale(s,s);
    c.fillStyle='#ffd36a';c.strokeStyle='#3a2a08';c.lineWidth=1;
    c.beginPath();c.ellipse(0,0,13,4.2,0,0,TAU);c.fill();c.stroke();
    c.beginPath();c.roundRect(-1,-7.5,6,5,1.5);c.fill();c.stroke();
    c.beginPath();c.moveTo(-12,0);c.lineTo(-17,-4);c.lineTo(-17,4);c.closePath();c.fill();
    c.restore();
  }
  // R är resan, ui säger vad som är valt och vilken fas kartan är i, t är klockan för rörelserna.
  function rita(R,ui,t){
    const {w,h,c}=view;if(!w||!h)return;
    const liten=Math.min(w,h)<400,fs=15,val=R.fas==='val';
    // havet: grundare och ljusare närmast kusten
    const hav=c.createLinearGradient(X(180),0,X(1000),0);hav.addColorStop(0,'#0c3d52');hav.addColorStop(.3,'#072b40');hav.addColorStop(1,'#031727');
    c.fillStyle=hav;c.fillRect(0,0,w,h);
    c.save();
    c.strokeStyle='rgba(150,215,230,.07)';c.lineWidth=1;
    for(let i=-2;i<=14;i++){
      c.beginPath();c.moveTo(X(i*100),0);c.lineTo(X(i*100),h);c.stroke();
      c.beginPath();c.moveTo(0,Y(i*100));c.lineTo(w,Y(i*100));c.stroke();
    }
    // djupkurvor som följer kusten
    for(let j=1;j<=4;j++){
      c.beginPath();
      for(let y=-40;y<=1040;y+=20){
        const x=230+j*48+j*j*14+Math.sin(y*.011+j)*26+Math.sin(y*.031+j*2)*9;
        y===-40?c.moveTo(X(x),Y(y)):c.lineTo(X(x),Y(y));
      }
      c.strokeStyle='rgba(125,225,220,'+(.16-.025*j)+')';c.stroke();
    }
    c.restore();
    land(c,KUST);land(c,FARO);
    if(X(232)>30){
      c.save();c.translate(X(SYN.x0)+Math.max(11,(X(212)-X(SYN.x0))*.4),Y(560));c.rotate(-pi/2);
      txt(c,'GOTLAND',0,0,liten?15:17,'#bfe9df99','center','Strids',4);c.restore();
    }
    txt(c,'FÅRÖ',X(372),Y(46),fs,'#bfe9df99','center','Strids',2);
    // farlederna: hit tror spaningen att grupperna är på väg
    for(const g of R.grupper){
      if(g.slut)continue;
      const p=g.vag.p,u0=R.troddU(g),ofarlig=!g.fiende&&g.fartyg.every(f=>f.known);
      c.save();c.setLineDash([3,7]);c.lineDashOffset=-t*6;c.lineWidth=1.3;
      c.strokeStyle=ofarlig?'rgba(150,240,220,.3)':'rgba(255,165,135,.38)';
      c.beginPath();
      for(let u=u0;u<=1.0001;u+=.02){const q=vagPunkt(p,u);u===u0?c.moveTo(X(q.x),Y(q.y)):c.lineTo(X(q.x),Y(q.y))}
      c.stroke();c.restore();
    }
    // hamnarna
    for(const hm of Object.values(HAMNAR)){
      const x=X(hm.x),y=Y(hm.y);
      glow(c,x,y,16,'#ffd36a',.35+.15*Math.sin(t*2+hm.y));
      dot(c,x,y,4.5,'#ffd36a');c.strokeStyle='#3a2a08';c.lineWidth=1;c.stroke();
      txt(c,hm.namn,x+8,y-14,fs,'#ffe7ad','left');
    }
    // öarna och hemvärnet
    OAR.forEach((o,i)=>{
      const x=X(o.x),y=Y(o.y),vald=R.hv.includes(o.id),lever=R.hvLever[o.id];
      if(vald&&lever){
        c.save();c.beginPath();c.arc(x,y,SIKT*k,0,TAU);
        c.fillStyle='rgba(135,255,230,.04)';c.fill();
        c.setLineDash([5,6]);c.lineDashOffset=t*4;c.strokeStyle='rgba(155,255,232,.5)';c.lineWidth=1.2;c.stroke();c.restore();
      }
      holme(c,o,i);
      const r=Math.max(15,17*k/.4);
      if(vald&&lever){
        c.strokeStyle='#ffd36a';c.lineWidth=2.4;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke();
        line(c,x+r*.5,y-r*.5,x+r*.5,y-r*1.45,'#f2f7f8',1.3);flagga(c,x+r*.5,y-r*1.45,7,.08*Math.sin(t*3+i));
      }else if(vald){
        c.strokeStyle='#ff8f78';c.lineWidth=2;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke();
        line(c,x-r*.5,y-r*.5,x+r*.5,y+r*.5,'#ff8f78',2);line(c,x+r*.5,y-r*.5,x-r*.5,y+r*.5,'#ff8f78',2);
      }else if(val){
        c.save();c.setLineDash([4,5]);c.strokeStyle='#e4f6fa';c.globalAlpha=.6+.25*Math.sin(t*3+i);c.lineWidth=1.6;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke();c.restore();
      }
      const [ex,ey]=ETIKETT[o.id];
      txt(c,o.namn,x+ex*(r+6),y+ey*(r+11),fs,vald&&lever?'#ffe7ad':vald?'#ffb09a':'#d3eef2',ex>.5?'left':'center');
    });
    // kontakterna
    for(const g of R.grupper){
      if(g.slut||!g.kontakt)continue;
      const q=R.trodd(g),x=X(q.x),y=Y(q.y);
      const ofarlig=!g.fiende&&g.fartyg.every(f=>f.known);
      const farg=ofarlig?'#9af0dc':'#ff9d7a';
      const ru=R.osakerhet(g),r=Math.max(11,ru*k);
      const puls=.5+.5*Math.sin(t*3.2+g.id*2);
      c.save();
      c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=ofarlig?'rgba(150,240,220,.09)':'rgba(255,120,90,'+(.1+.06*puls)+')';c.fill();
      c.strokeStyle=farg;c.lineWidth=ui.valt&&ui.valt.g===g?2.6:1.6;c.stroke();
      // fartygens antal som små streck, eller ett frågetecken
      const kvar=g.fartyg.filter(f=>!f.nere);
      if(g.kand||ofarlig){
        const n=kvar.length,b=5;
        kvar.forEach((f,i)=>{c.fillStyle=!f.known?'#c9d6da':f.T.fiende?'#ff9d7a':'#9af0dc';c.fillRect(x-(n*b-1)/2+i*b,y-5,3.4,10)});
      }else txt(c,'?',x,y+1,fs+1,farg);
      c.restore();
      if(!ofarlig)txt(c,(R.sedd(g)?tidtext(R.troddEta(g)-R.tid):Txt('ca {0}',tidtext(R.troddEta(g)-R.tid))),x,y-r-10,fs,'#ffd9c8');
    }
    // ubåten, hur långt den hör och vart den är på väg
    const sx=X(R.sub.x),sy=Y(R.sub.y);
    c.save();c.setLineDash([2,6]);c.strokeStyle='rgba(255,211,106,.45)';c.lineWidth=1.2;c.beginPath();c.arc(sx,sy,MOTESAVSTAND*k,0,TAU);c.stroke();c.restore();
    const m=R.mal||ui.valt;
    let vinkel=0;
    if(m){
      const mx=X(m.x),my=Y(m.y);vinkel=Math.atan2(my-sy,mx-sx);
      c.save();c.setLineDash([5,6]);c.lineDashOffset=-t*16;c.strokeStyle='#ffd36a';c.lineWidth=1.8;c.beginPath();c.moveTo(sx,sy);c.lineTo(mx,my);c.stroke();c.restore();
      c.save();c.translate(mx,my);c.rotate(t*.5);c.strokeStyle='#ffd36a';c.lineWidth=2.2;
      for(let i=0;i<4;i++){c.beginPath();c.arc(0,0,13,i*pi/2+.25,(i+1)*pi/2-.25);c.stroke()}
      c.restore();dot(c,mx,my,3,'#ffd36a');
    }
    if(R.fas==='lur'){
      const u=(t*.6)%1;c.strokeStyle='rgba(255,211,106,'+(.6*(1-u))+')';c.lineWidth=1.5;c.beginPath();c.arc(sx,sy,10+u*26,0,TAU);c.stroke();
    }
    glow(c,sx,sy,22,'#ffd36a',.35);
    c.save();c.translate(sx,sy);if(Math.abs(vinkel)>pi/2)c.scale(-1,1);ubat(c,0,0,0,liten?1:1.15);c.restore();
    const tips=val&&window.innerWidth<=window.innerHeight;
    if(tips)txt(c,Txt('Tryck på en ö för att flytta en grupp'),w/2,h-16,fs,'#e9f8fb');
    // kompassros i hörnet
    const kx=w-28,ky=h-(tips?52:28);
    c.save();c.translate(kx,ky);c.strokeStyle='#bfe9df88';c.fillStyle='#bfe9dfaa';c.lineWidth=1;
    c.beginPath();c.arc(0,0,15,0,TAU);c.stroke();
    c.beginPath();c.moveTo(0,-19);c.lineTo(4,0);c.lineTo(-4,0);c.closePath();c.fill();
    c.beginPath();c.moveTo(0,19);c.lineTo(4,0);c.lineTo(-4,0);c.closePath();c.stroke();
    c.restore();
  }
  // Vad ett tryck på kartan träffar: en kontakt, en ö eller en punkt på havet.
  function traff(R,px,py){
    const p=tillKarta(px,py);
    let best=null,d=1e9;
    for(const g of R.grupper){
      if(g.slut||!g.kontakt)continue;
      const q=R.trodd(g),dd=Math.hypot(X(q.x)-px,Y(q.y)-py),r=Math.max(34,R.osakerhet(g)*k+12);
      if(dd<r&&dd<d){d=dd;best={typ:'kontakt',g}}
    }
    if(best&&R.fas!=='val')return best;
    d=1e9;best=null;
    for(const o of OAR){
      const dd=Math.hypot(X(o.x)-px,Y(o.y)-py);
      if(dd<38&&dd<d){d=dd;best={typ:'o',o}}
    }
    if(best)return best;
    if(p.x<250)return null;
    return {typ:'hav',x:p.x,y:p.y};
  }
  resize();
  return {resize,rita,traff,tillKarta,X,Y,get view(){return view}};
}
