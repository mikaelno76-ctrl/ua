'use strict';
// Sidovyn: himmel, hav, berg, fartyg, ubåt och alla filmsnuttar.
const assets={};
const sources={sub:'sub.webp',ships:'ships.webp',sea:'sea.webp'};
for(const [id,path] of Object.entries(sources)){
  const img=new Image();img.src=path;assets[id]=img;
}
const imgReady=img=>img.complete&&img.naturalWidth>0;
const TAU=Math.PI*2;
const rnd=n=>{const x=Math.sin(n*17.17812+4.132)*41389.2;return x-Math.floor(x)};
const fade=(low,hi,s)=>ease((s-low)/(hi-low));
function fitCanvas(el){
  const w=el.clientWidth,h=el.clientHeight;
  const px=Math.min(window.devicePixelRatio||1,2,Math.sqrt(1940000/(w*h||1)));
  el.width=Math.round(w*px);el.height=Math.round(h*px);
  const c=el.getContext('2d');c.setTransform(px,0,0,px,0,0);
  return {w,h,c,px};
}
function glow(c,x,y,r,color,alpha=1){
  if(r<=0||alpha<=0)return;
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color+'00');
  c.save();c.globalAlpha*=alpha;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore();
}
function dot(c,x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
}
function line(c,x,y,xx,yy,col,lw=1){
  c.strokeStyle=col;c.lineWidth=lw;c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.stroke();
}
function bubble(c,x,y,r,a){
  c.strokeStyle='rgba(185,244,255,'+a+')';c.lineWidth=Math.min(1.45,r*.28);c.beginPath();c.arc(x,y,r,0,TAU);c.stroke();
  dot(c,x-r*.28,y-r*.59,r*.21,'rgba(250,255,255,'+a+')');
}
function flagga(c,x,y,h,vaj=0){
  // Tretungad är den inte, men blå och gul.
  const w=h*1.6;
  c.save();c.translate(x,y);c.transform(1,vaj,0,1,0,0);
  c.fillStyle='#1d5fa8';c.fillRect(0,0,w,h);
  c.fillStyle='#ffd23e';c.fillRect(w*.3,0,w*.16,h);c.fillRect(0,h*.4,w,h*.2);
  c.restore();
}
function surfaceMenu(view,t){
  const {w,h,c}=view;if(!w||!h)return;c.clearRect(0,0,w,h);
  c.save();
  glow(c,w*(.76+.04*Math.cos(t*.27)),h*.08,h*.49,'#99f6fa',.08+.032*Math.sin(t*.8));
  for(let i=0;i<101;i++){
    const v=(rnd(i+301)*1.3+t*(.004+rnd(i+120)*.031))%1.3;
    const x=(rnd(i*17)+.016*Math.sin(.69*t+i))*w,y=(1.16-v)*h;
    const a=(.12+rnd(i+453)*.48)*(.53+.45*Math.sin(i+1.6*t));
    if(i%8===0)bubble(c,x,y,1+rnd(i+222)*3,a);
    else dot(c,x,y,.55+rnd(i+63)*1.4,'rgba(175,239,255,'+a+')');
  }
  c.restore();
}
// Torpedens väg från röret till målet. Vid bom går den under kölen och vidare.
function shotPath(f){
  const u=clamp(f.t/f.life,0,1.4),v=.23*u+.77*(u**1.8);
  const from=f.x+29*f.dir,travel=f.ship.x-from;
  const x=from+travel*(.86*v+.14*(1-(1-Math.min(v,1))**3));
  const botten=f.ok?0:11;
  return {x,y:f.y+3-(f.y+3-botten)*Math.min(1,v*v),v};
}
// Var det egna förbandet befinner sig i en film, räknat i havets mått. Används när det är de egna som träffas.
function forbandX(f,bredd){
  const s=f.ship;
  if(f.kind==='kj')return s.x-mix(bredd*.6,f.ok?s.T.bredd*.5+16:bredd*.27,fade(0,f.ok?2.7:f.life,f.t));
  return s.x-bredd*.32;
}
function cameraFor(g,w,h,reduce=false){
  const p=g.p,f=g.film,ratio=w/h;
  const width=clamp(282*ratio+104,320,643);
  const surf=Math.max(86,h*(ratio<1?.211:.196));
  const ax=w/width,ay=(h-surf)/245;
  let zoom=1,tx=p.x+p.face*width*(ratio<1?.169:.135),ty=(h/2-surf)/ay+Math.max(0,p.y-161);
  let mov=0,jitter=0;
  if(f){
    const t=f.t,after=t-f.life;
    mov=fade(0,.54,t)*(1-fade(1.25,2.23,after));
    const s=f.ship;
    if(s){
      if(f.kind==='torpedo'){
        const tor=shotPath(f);
        const progress=fade(.38,f.life,t);
        const inFlight=fade(.4,1.9,t)*(1-fade(f.life-.8,f.life+.38,t));
        const zz=reduce?1:mix(2.42,1.83,progress)+inFlight*.79;
        zoom=mix(1,zz,mov);
        tx=mix(tx,tor.x+f.dir*width*.032*(1-progress),mov);
        ty=mix(ty,Math.max(tor.y-5, h*.145/(ay*zoom)),mov);
        jitter=(1-fade(.09,.65,t))*3.8;
      }else if(f.kind==='hamnd'){
        zoom=mix(1,reduce?1:1.3,mov);
        tx=mix(tx,g.oX,mov);ty=mix(ty,h*.083/(ay*zoom),mov);
      }else{
        zoom=mix(1,reduce?1:1.26,mov);
        const mitt=f.kind==='hv'?mix(g.oX,s.x,fade(1.2,f.life,t)):f.ok?s.x-(1-fade(.93,f.life,t))*width*.15:mix(s.x-width*.2,forbandX(f,width),fade(.9,f.life,t));
        tx=mix(tx,mitt,mov);
        ty=mix(ty,h*.083/(ay*zoom),mov);
      }
      if(after>=0&&!(f.kind==='torpedo'&&!f.ok)&&!(f.kind==='kj'&&f.ok))jitter=6*(1-fade(.03,.81,after));
    }else{
      tx=mix(tx,p.x,mov);ty=mix(ty,p.y,mov);zoom=1+mov*(reduce?0:1.48);
      jitter=6*fade(.15,.55,t)*(1-fade(.65,1.4,t));
    }
  }else if(g.hitFlash>0)jitter=g.hitFlash*6;
  if(reduce)jitter=0;
  const sx=ax*zoom,sy=ay*zoom,x0=w/2-tx*sx+jitter*Math.sin(g.real*66),y0=h/2-ty*sy+jitter*Math.cos(g.real*84);
  const X=x=>x0+x*sx,Y=y=>y0+y*sy;
  return {w,h,sx,sy,X,Y,zoom,x0,y0,left:-x0/sx,right:(w-x0)/sx,tx,ty,ax,ay,mov};
}
function makeRenderer(canvas){
  let view,cam,redSub,rocks,trail=[],lastP=null,hits=[];
  const varianter={};
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const resize=()=>{view=fitCanvas(canvas)};
  resize();
  function clear(){lastP=null;trail=[]}
  function tint(image,color,mode='source-atop'){
    const a=document.createElement('canvas');a.width=image.naturalWidth;a.height=image.naturalHeight;
    const t=a.getContext('2d');t.drawImage(image,0,0);t.globalCompositeOperation=mode;t.fillStyle=color;t.fillRect(0,0,a.width,a.height);
    return a;
  }
  // Samma fartygsbild i flera färgsättningar: grå siluett för okända, kallare och mörkare för fienden.
  function variant(ton){
    if(varianter[ton])return varianter[ton];
    const img=assets.ships,k=.5,a=document.createElement('canvas');
    a.width=img.naturalWidth*k;a.height=img.naturalHeight*k;
    const t=a.getContext('2d');t.drawImage(img,0,0,a.width,a.height);
    const lager=(mode,color)=>{t.globalCompositeOperation=mode;t.fillStyle=color;t.fillRect(0,0,a.width,a.height)};
    if(ton==='gra')lager('source-atop','#163144');
    else{
      lager('saturation',ton==='stor'?'#5a6a80':'#7b7f7c');
      lager('multiply',{fiende:'#9aa59a',mork:'#77828c',stor:'#8ea0bd'}[ton]);
      t.globalCompositeOperation='destination-in';t.drawImage(img,0,0,a.width,a.height);
    }
    return varianter[ton]={a,k};
  }
  function text(c,str,x,y,size,color='#f4fdff',align='center',style='Brygga'){
    c.save();c.font='700 '+size+'px '+style+',sans-serif';c.textAlign=align;c.textBaseline='middle';
    c.shadowColor='#022134';c.shadowBlur=4;c.shadowOffsetY=1;c.fillStyle=color;c.fillText(str,x,y);c.restore();
  }
  function tag(c,str,x,y,color,size=15,back='#031c2ddb',kant=null){
    c.save();c.font='700 '+size+'px Brygga, sans-serif';c.textBaseline='middle';c.textAlign='center';
    const ww=c.measureText(str).width+18,hh=size+10;
    x=clamp(x,ww*.5+4,cam.w-ww*.5-4);
    c.fillStyle=back;c.beginPath();c.roundRect(x-ww/2,y-hh/2,ww,hh,5);c.fill();
    if(kant){c.strokeStyle=kant;c.lineWidth=1.6;c.stroke()}
    c.fillStyle=color;c.fillText(str,x,y+.5);c.restore();
    return {x,w:ww,h:hh};
  }
  function skyAndSea(c,g){
    const {w,h,sx,sy,y0,tx,X,Y,zoom}=cam,t=g.time;
    const horizon=Math.round(y0);
    c.fillStyle='#02152a';c.fillRect(0,0,w,h);
    const img=assets.sea;
    if(imgReady(img)){
      const range=((tx-g.ox)/2500+g.grupp.id*.31)%1;
      const ww=Math.max(w*1.17,h*1.32)*zoom;
      const off=(w-ww)*(.38+range*.28);
      if(horizon>0){
        const sw=Math.max(w*1.13,horizon*5.7);
        c.drawImage(img,0,0,1774,185,(w-sw)*(.45+range*.1),0,sw,horizon+1);
      }
      const bottom=Math.max(sy*317,h-horizon+5);
      c.drawImage(img,0,184,1774,703,off,horizon,ww,bottom);
    }
    const grd=c.createLinearGradient(0,y0,0,Y(308));grd.addColorStop(0,'#0143520c');grd.addColorStop(.31,'#03586a1c');grd.addColorStop(.76,'#001d39a1');grd.addColorStop(1,'#010c1a');
    c.fillStyle=grd;c.fillRect(0,horizon,w,h-horizon);
    c.save();
    for(let i=-1;i<13;i++){
      const drift=(i*.107*w+w*.022*Math.sin(t*.2+i)-tx*.085*sx+w*2.8)%(w*1.44)-w*.22;
      const spread=(.04+rnd(i)*.047)*w;
      const r=c.createLinearGradient(0,y0,0,Y(144));
      r.addColorStop(0,'rgba(185,246,255,'+(.071*rnd(i+15)+.018)+')');r.addColorStop(1,'#c7ffff00');
      c.beginPath();c.moveTo(drift,y0);c.lineTo(drift+spread*.41,y0);c.lineTo(drift+spread-h*.21,Y(145));c.lineTo(drift-h*.27,Y(145));c.closePath();c.fillStyle=r;c.fill();
    }
    c.restore();
    // Fiskstim på avstånd gör långsamma svängar och fartändringar lättare att se.
    for(let i=0;i<4;i++){
      const origin=(((i*.34+.001*t+4.2)*w-tx*sx*.52)%(1.42*w)+1.42*w)%(1.42*w)-w*.18;
      const depth=42+42*i;
      for(let j=0;j<13;j++){
        const x=origin+(rnd(j+i*10)-.5)*116*sx,y=Y(depth+Math.sin(j*.5+t+i)*1.9+(rnd(j*2.3)-.5)*21);
        const size=(2.8+3.1*rnd(j*7))*sx;
        c.fillStyle='rgba(0,34,54,'+(i%2?.32:.22)+')';
        c.beginPath();c.ellipse(x,y,size*.56,size*.14,-.1,0,TAU);c.moveTo(x-size*.32,y);c.lineTo(x-size*.88,y-size*.19);c.lineTo(x-size*.88,y+size*.22);c.closePath();c.fill();
      }
    }
    if(y0>-6){
      for(let i=0;i<130;i++){
        const x=w*((rnd(i)+.9+t*.004*(.7+rnd(i+47)))%1);
        const y=y0+Math.sin(t*2+i)*1.3-1+rnd(i*80)*4;
        line(c,x,y,x+2+25*rnd(i+8),y+.3,'#daffff8a',.6+rnd(i+1));
      }
    }
  }
  // Bergväggarna ritas en gång per möte till en lång remsa. Samma kontur styr var ubåten tar i.
  function buildRocks(from){
    const a=document.createElement('canvas');const k=2,span=3290,z=452;
    a.width=span*k;a.height=z*k;const r=a.getContext('2d');r.scale(k,k);r.translate(-from,0);
    r.beginPath();
    for(let x=from;x<=from+span;x+=.5)r.lineTo(x,floorAt(x));
    r.lineTo(from+span,z);r.lineTo(from,z);r.closePath();
    const face=r.createLinearGradient(0,108,0,297);face.addColorStop(0,'#0c4552');face.addColorStop(.48,'#041d32');face.addColorStop(1,'#010b18');
    r.fillStyle=face;r.fill();r.save();r.clip();
    for(let i=0;i<4700;i++){
      const x=from+rnd(i+900)*span,depth=rnd(i+4000)**1.85*192,y=floorAt(x)-3+depth;
      const w=3+rnd(i+553)*21,h=w*(.6+rnd(i)*2.65);
      r.beginPath();r.moveTo(x,y);r.lineTo(x+w*.58,y-h*.11);r.lineTo(x+w,y+h*.14);r.lineTo(x+w*(.65+rnd(i+531)),y+h);r.lineTo(x+w*.1,y+h*.74);
      r.lineTo(x-w*.23,y+h*.34);r.closePath();
      const f=r.createLinearGradient(x,y-h*.12,x+w*.52,y+h);
      f.addColorStop(0,rnd(i*3)>.5?'#155269':'#12394b');f.addColorStop(.36,'#082437');f.addColorStop(1,'#010d1c');
      r.globalAlpha=(1-depth/220)*(.48+rnd(i+381)*.46);r.fillStyle=f;r.fill();
      line(r,x,y,x+w*.58,y-h*.11,'#67acaa55',.53);
      line(r,x+w*.58,y-h*.11,x+w*.35,y+h*.6,'#010d1b80',.82);
    }
    const shadow=r.createLinearGradient(0,128,0,269);shadow.addColorStop(0,'#010f1b18');shadow.addColorStop(1,'#010c1bef');r.globalAlpha=1;r.fillStyle=shadow;r.fillRect(from,0,span,z);r.restore();
    for(let x=from;x<from+span;x+=2){
      const y=floorAt(x);
      line(r,x,y,x+2,floorAt(x+2),'rgba(119,205,202,'+(.27*rnd(x)+.10)+')',1);
      if(y>222||rnd(x+1000)<.36)continue;
      for(let j=0;j<5;j++){
        const h=3+14*rnd(x+j*5.52)*rnd(x-5);
        r.strokeStyle=['#073340','#0c4851','#05273a','#0d3a46','#0f4e4f'][j];r.lineWidth=.4+.75*rnd(x*j);r.beginPath();
        r.moveTo(x+j*.5,y+2);r.quadraticCurveTo(x+j*.95-2,y-h*.43,x+j*.6-5*rnd(j+x),y-h);r.stroke();
      }
    }
    return {image:a,k,from,span,z};
  }
  function seabed(c,g){
    const {X,Y,left,right,sy,sx}=cam;
    if(!rocks||rocks.ox!==g.ox){rocks=buildRocks(g.ox-700);rocks.ox=g.ox}
    const {k,from,z}=rocks;
    const width=right-left+2;
    c.drawImage(rocks.image,(left-from-1)*k,0,width*k,z*k,X(left-1),Y(0),width*sx,z*sy);
  }
  function thermoclines(c,g){
    const {X,Y,sy,left,right}=cam;
    for(let k=0;k<2;k++){
      const color=k?'#79cfee':'#87ffe6';
      for(let j=0;j<3;j++){
        c.beginPath();
        for(let x=left-2;x<right+3;x+=2){
          const y=layer(x,k)+1.3*Math.sin(x*.078+g.time*.61+j)+j*1.6;
          c.lineTo(X(x),Y(y));
        }
        c.strokeStyle=color;c.globalAlpha=j===0?.12:.08;c.lineWidth=(j===0?8:4)*sy;c.stroke();
        c.lineWidth=j===0?1.7:1;c.globalAlpha=j===0?.88:.26;c.stroke();
      }
      c.globalAlpha=1;
      for(let j=0;j<52;j++){
        const x=left+(right-left)*((rnd(j*53)+g.time*.014)%1);
        dot(c,X(x),Y(layer(x,k)+Math.sin(g.time*.57+j*7)*4),.45+rnd(j)*1.05,color+'66');
      }
    }
  }
  function cones(c,g){
    const {X,Y,sx,y0,left,right,mov}=cam;
    c.save();c.globalAlpha=1-mov;
    for(const s of g.ships){
      const b=s.beam;
      if(s.nere||!b||s.x<left-355||s.x>right+355)continue;
      const fan=[];
      for(let j=0;j<=42;j++){
        const a=b.center+b.half*(j/21-1),y=ray(b,a);fan.push([Math.tan(a)*y,y]);
      }
      const x=X(s.x),d=Y([90,153,220][b.range]);
      const fill=c.createLinearGradient(x,y0,x,d);
      fill.addColorStop(0,'#ff3c22b5');fill.addColorStop(.88,'#ff463757');fill.addColorStop(1,'#ff412c43');
      c.beginPath();c.moveTo(x,y0);
      for(const [a,y] of fan)c.lineTo(x+a*sx,Y(y));c.closePath();
      c.fillStyle=fill;c.fill();c.strokeStyle='#ffa484d6';c.lineWidth=1.35;c.stroke();
      for(let j=0;j<4;j++){
        const f=(j*.25+g.time*.29)%1;c.beginPath();
        for(const [a,y] of fan)c.lineTo(x+a*sx*f,Y(y*f));
        c.strokeStyle='rgba(255,176,112,'+(.64*(1-f)+.14)+')';c.lineWidth=1.5;c.stroke();
      }
    }
    c.restore();
  }
  function dust(c,g){
    const {w,h,sx,Y,y0,tx}=cam;
    const t=g.time+(g.film?.t||0)*.35;
    for(let i=1;i<=203;i++){
      const x=(((rnd(i)*w-sx*tx*(.4+rnd(i)*.84)-t*3)%w)+w)%w;
      const y=Y((rnd(i+421)*325+350-t*(.43+.58*rnd(i*22)))%325);
      if(y>h||y<y0)continue;
      const a=.1+.34*rnd(i+546);
      dot(c,x,y,.4+1.25*rnd(i+27),'rgba(184,242,255,'+a+')');
    }
  }
  // ---- Småbåtar som saknas bland de målade bilderna ritas för hand. Måtten är bråkdelar av bredden w, med vattenlinjen i y=0. ----
  function skrov(c,pts,fyll,kant){
    c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
    c.fillStyle=fyll;c.fill();if(kant){c.strokeStyle=kant;c.lineWidth=.012;c.stroke()}
  }
  function ritaLbat(c,gra){
    const g=c.createLinearGradient(0,-.2,0,.03);g.addColorStop(0,gra?'#1c3a4e':'#7d8a84');g.addColorStop(1,gra?'#10283a':'#3c4a4a');
    skrov(c,[[-.5,-.2],[-.44,-.02],[-.4,.02],[.44,.02],[.5,-.06],[.5,-.17],[.12,-.17],[.12,-.13],[-.36,-.13],[-.4,-.2]],g,gra?null:'#1a2629');
    // rampen i fören och styrhytten i aktern
    skrov(c,[[-.5,-.2],[-.4,-.2],[-.37,-.13],[-.47,-.13]],gra?'#1c3a4e':'#5d6964');
    const h=c.createLinearGradient(0,-.36,0,-.17);h.addColorStop(0,gra?'#1c3a4e':'#aab5ae');h.addColorStop(1,gra?'#17334a':'#66736f');
    skrov(c,[[.16,-.17],[.18,-.34],[.4,-.34],[.44,-.17]],h,gra?null:'#1a2629');
    if(gra)return;
    c.fillStyle='#f0c060';c.fillRect(.21,-.3,.07,.05);c.fillRect(.31,-.3,.07,.05);
    line(c,.3,-.34,.3,-.5,'#2a3638',.012);
    // hjälmar ovanför relingen
    for(let i=0;i<9;i++)dot(c,-.32+i*.048,-.145-((i*7)%3)*.006,.017,'#2c3a33');
    c.fillStyle='#7c2d27';c.fillRect(-.4,-.005,.84,.025);
  }
  function ritaFiske(c,gra){
    const g=c.createLinearGradient(0,-.2,0,.03);g.addColorStop(0,gra?'#1c3a4e':'#2f6f8f');g.addColorStop(1,gra?'#10283a':'#17384d');
    skrov(c,[[-.5,-.2],[-.4,.02],[.4,.02],[.47,-.14],[.2,-.12],[-.3,-.12]],g,gra?null:'#0d2230');
    skrov(c,[[-.02,-.12],[0,-.36],[.24,-.36],[.28,-.12]],gra?'#1c3a4e':'#e9e5d6',gra?null:'#39444a');
    line(c,-.28,-.12,-.28,-.62,gra?'#1c3a4e':'#3b2f25',.018);line(c,-.28,-.6,.36,-.3,gra?'#1c3a4e':'#3b2f25',.012);
    if(gra)return;
    c.fillStyle='#f0c060';c.fillRect(.04,-.31,.07,.07);c.fillRect(.14,-.31,.07,.07);
    c.fillStyle='#e9e5d6';c.fillRect(-.42,-.13,.9,.025);
    dot(c,.36,-.28,.03,'#f06a3a');
  }
  // Stridsbåt 90: låg, kantig och snabb.
  function ritaSb90(c){
    const g=c.createLinearGradient(0,-.2,0,.04);g.addColorStop(0,'#6f7f78');g.addColorStop(1,'#2d3a38');
    skrov(c,[[-.5,-.1],[-.47,.03],[.4,.03],[.5,-.14],[.2,-.19],[-.5,-.19]],g,'#162022');
    const h=c.createLinearGradient(0,-.36,0,-.18);h.addColorStop(0,'#8c9a92');h.addColorStop(1,'#4d5b57');
    skrov(c,[[-.06,-.19],[-.02,-.35],[.2,-.35],[.3,-.19]],h,'#162022');
    c.fillStyle='#16262d';skrov(c,[[.02,-.32],[.19,-.32],[.25,-.22],[.01,-.22]],'#16262d');
    line(c,.08,-.35,.08,-.52,'#222e30',.012);line(c,-.3,-.19,-.3,-.27,'#222e30',.02);line(c,-.3,-.27,-.2,-.29,'#222e30',.014);
    for(let i=0;i<6;i++)dot(c,-.46+i*.055,-.215,.019,'#27332c');
  }
  const HANDRITAD={lbat:ritaLbat,fiske:ritaFiske};
  function shipShape(c,T,x,y,w,facing,identified=1,sink=0,generisk=false){
    const sheet=assets.ships;
    c.save();c.translate(x,y);c.scale(facing,1);c.rotate(-sink*.41);
    const rita=HANDRITAD[T.skin];
    if(rita&&!generisk){
      c.translate(0,w*.33*sink*1.6);c.scale(w,w);
      if(identified<1){c.save();c.globalAlpha*=(.55+.45*(1-identified));rita(c,true);c.restore()}
      if(identified>0){c.globalAlpha*=identified;rita(c,false)}
      c.restore();return;
    }
    if(!imgReady(sheet)){c.restore();return}
    const [top,bottom]=[[9,392],[416,749],[770,1113],[1140,1505]][generisk||rita?1:T.skin];
    const h=(bottom-top)/1024*w;
    c.translate(0,h*(sink*1.6-.935));
    const bild=(ton,alpha)=>{
      c.save();c.globalAlpha*=alpha;
      if(ton){const v=variant(ton);c.drawImage(v.a,0,top*v.k,1024*v.k,(bottom-top)*v.k,-w/2,0,w,h)}
      else c.drawImage(sheet,0,top,1024,bottom-top,-w/2,0,w,h);
      c.restore();
    };
    if(identified<1)bild('gra',.55+.45*identified);
    if(identified>0)bild(T.ton||null,identified);
    c.restore();
  }
  // Skäret med hemvärnsgruppen ligger en bit bort, vid horisonten.
  function skar(c,g){
    if(g.oX==null||!g.oNamn)return;
    const {X,y0,sx,w}=cam,x=X(g.oX),b=clamp(150*sx,150,330);
    if(x<-b||x>w+b)return;
    const y=y0-1,lever=!!g.o,f=g.film;
    c.save();c.translate(x,y);
    const berg=c.createLinearGradient(0,-b*.2,0,0);berg.addColorStop(0,'#55636a');berg.addColorStop(.6,'#2e3b43');berg.addColorStop(1,'#1b2831');
    c.beginPath();c.moveTo(-b*.5,0);
    const prof=[[-.46,-.03],[-.38,-.07],[-.3,-.06],[-.22,-.12],[-.12,-.15],[-.04,-.19],[.05,-.17],[.13,-.2],[.2,-.14],[.3,-.1],[.38,-.05],[.46,-.03],[.5,0]];
    for(const [px,py] of prof)c.lineTo(px*b,py*b);
    c.closePath();c.fillStyle=berg;c.fill();
    c.strokeStyle='#8fa3a655';c.lineWidth=1;c.stroke();
    c.fillStyle='rgba(120,150,175,.22)';c.fill();
    // tallar, en liten bod och flaggstången
    for(let i=0;i<7;i++){
      const px=(-.2+i*.047)*b,py=(-.13-.05*Math.sin(i*1.9+1))*b,hh=b*(.05+.02*rnd(i));
      c.fillStyle='#16302c';c.beginPath();c.moveTo(px,py-hh);c.lineTo(px-hh*.33,py);c.lineTo(px+hh*.33,py);c.closePath();c.fill();
    }
    c.fillStyle='#7c3229';c.fillRect(b*.15,-b*.165,b*.07,b*.04);
    c.fillStyle='#d9d2c0';c.beginPath();c.moveTo(b*.145,-b*.165);c.lineTo(b*.185,-b*.195);c.lineTo(b*.225,-b*.165);c.closePath();c.fill();
    if(lever){
      line(c,b*.07,-b*.19,b*.07,-b*.3,'#cfd8da',1.2);
      flagga(c,b*.07,-b*.3,Math.max(5,b*.035),.12*Math.sin(g.real*3));
    }else{
      // rök där gruppen låg
      for(let i=0;i<9;i++){
        const u=((g.real*.22+i*.11)%1);
        dot(c,b*(.02+.05*Math.sin(i*3))+u*b*.12,-b*(.16+u*.45),b*(.03+.05*u),'rgba(40,44,48,'+(.5*(1-u))+')');
      }
    }
    line(c,-b*.52,0,b*.52,0,'#dff9ff99',1.4);
    c.restore();
    // På låga skärmar får flaggan räcka. Där finns ingen plats för en skylt mellan fartygen och knapparna.
    if(!f&&cam.h>=420)tag(c,(lever?Txt('Hemvärnet · '):Txt('Tyst · '))+g.oNamn,x,Math.max(g.resa.ovning?114:70,y-b*.2-30),lever?'#ffe19b':'#ffb197',15,'#0a2233cf');
  }
  function drawShips(c,g){
    const {w,sx,X,y0,left,right}=cam;const t=g.time,f=g.film;
    const small=w<600;
    for(const s of g.ships){
      if(s.gammal||s.nere==='sänkt'||s.nere==='framme'||s.x<left-80||s.x>right+80)continue;
      const T=s.T,x=X(s.x),y=y0+Math.sin(t*1.6+s.seed)*1.3;
      const current=f?.ship===s&&f.kind!=='hamnd';
      const sjunker=current&&(f.kind==='torpedo'?f.ok:f.ok&&f.u.effekt==='sänkt');
      const sink=sjunker?fade(.15,2,f.t-f.life):0;
      const known=s.known;
      let sz=T.bredd*sx;
      if(!current)sz=Math.min(sz,Math.max(98,(y0-(small?59:45))*2.94)*(T.bredd/95));
      if(!known)sz=mix(sx*63,sz,s.scan);
      c.save();
      c.beginPath();c.rect(0,0,w,y+4);c.clip();
      if(!known&&s.scan<.3)shipShape(c,T,x,y,sz,1,0,0,true);
      else shipShape(c,T,x,y,sz,1,known?1:s.scan*.59,sink);
      c.restore();
      s.px=x;s.pw=sz;
      // Störfartyget sänder hela tiden.
      if(known&&T.stor&&!sink){
        c.save();c.strokeStyle='#ff9d84';c.lineWidth=1.5;
        for(let j=0;j<3;j++){
          const u=(g.real*.9+j/3)%1;c.globalAlpha=.75*(1-u);
          c.beginPath();c.arc(x,y-sz*.3,sz*(.16+u*.5),pi*1.12,pi*1.88);c.stroke();
        }
        c.restore();
      }
      if(known&&T.saker==='egen'){line(c,x+sz*.02,y-sz*.3,x+sz*.02,y-sz*.42,'#d6e2e6',1);flagga(c,x+sz*.02,y-sz*.42,Math.max(5,sz*.045),.1*Math.sin(g.real*3+s.seed))}
      if(s.nere==='bordad'&&!current){line(c,x,y-sz*.28,x,y-sz*.44,'#d6e2e6',1.2);flagga(c,x,y-sz*.44,Math.max(6,sz*.055),.1*Math.sin(g.real*3))}
      if(s.nere==='stoppad'&&!current)rok(c,x-sz*.12,y-sz*.25,sz*.5,g.real,s.seed);
      const wake=sz*(1-sink)*(s.nere?.4:1);
      line(c,x-wake*.58,y,x+wake*.58,y,'#bcf6fead',1.8);
      if(!s.nere)for(let j=0;j<20;j++){
        const xx=(rnd(j*41)-.5)*wake;
        line(c,x+xx,y+rnd(j)*5,x+xx+Math.sin(t+j)*8,y+1+rnd(j)*5,'#cdf4ffa8',1.2);
      }
    }
  }
  function rok(c,x,y,d,t,seed=0){
    for(let i=0;i<14;i++){
      const u=((t*.3+i/14+seed)%1);
      dot(c,x+u*d*.5+Math.sin(i*5+t)*d*.04,y-u*d*.9,d*(.06+.16*u),'rgba(28,32,38,'+(.55*(1-u))+')');
    }
    glow(c,x,y,d*.16,'#ff8a2a',.5+.3*Math.sin(t*9));
  }
  function submarine(c,g,dt){
    const {w,h,X,Y,sx,sy,ax,zoom}=cam,p=g.p,t=g.time,f=g.film;
    const W=clamp(67*ax,w<500?81:98,229)*zoom,H=W/3;
    let x=X(p.x),y=Y(p.y)+Math.sin(t*1.4)*1.1;
    const crush=f?.kind==='crush'?fade(.34,.91,f.t):0;
    const sinking=f?.kind==='sunk'?fade(.24,1.8,f.t):0;
    const speed=Math.hypot(p.vx,p.vy)/40;
    // Under vändningen syns skrovet snett framifrån: smalare, och sedan åt andra hållet.
    const bredd=Math.sign(p.face||1)*Math.max(.2,Math.abs(p.face)**.7);
    if(lastP&&Math.hypot(lastP.x-p.x,lastP.y-p.y)>1.4)lastP=null;
    if(!lastP&&speed>.07){
      lastP={x:p.x,y:p.y};
      for(let j=0;j<5;j++)trail.push({x:p.x-(W/sx*.48*Math.abs(bredd)+rnd(j+t)*6)*p.dir,y:p.y-(p.pitch*(W/sy)*.39)+rnd(3*j+t)*3-1.5,b:1+3*rnd(j+t),age:0,dx:Math.random()*7,dir:p.dir});
    }
    for(let i=trail.length-1;i>=0;i--){
      const a=trail[i];a.age+=dt*(f?.25:g.slow);if(a.age>=1.97){trail.splice(i,1);continue}
      const u=a.age/1.97,xx=X(a.x-a.dx*a.age*a.dir),yy=Y(a.y-u*u*11);
      bubble(c,xx,yy,(.38+a.b*(1-u*.55))*zoom,(1-u)*.55);
    }
    c.save();c.translate(x,y+sinking*H*1.52);c.scale(bredd,1);c.rotate(p.pitch+sinking*.66);
    if(f?.kind==='torpedo')c.translate(-W*.042*Math.sin(fade(0,.61,f.t)*pi),0);
    c.scale(1-crush*.46,1-crush*.88);
    const danger=clamp(g.stress*1.35+(g.danger?.18:0),0,1);
    glow(c,0,0,W*.87,danger>.32?'#ff3e1f':'#65edec',.19+danger*.3);
    if(imgReady(assets.sub)){
      if(!redSub)redSub=tint(assets.sub,'#ef2815cf');
      c.drawImage(assets.sub,-W*.5,-H*.65,W,H);
      if(danger>0){
        c.globalAlpha=danger;c.drawImage(redSub,-W*.5,-H*.65,W,H);c.globalAlpha=1;
      }
    }else{
      c.beginPath();c.ellipse(0,0,W/2,H*.2,0,0,TAU);c.fillStyle='#061c2b';c.fill();c.fillRect(W*.09,-H*.44,W*.11,H*.35);
    }
    const led=.4+.45*Math.sin(t*4.9);
    glow(c,W*.26,-H*.388,8*zoom,'#ff4533',led);dot(c,W*.26,-H*.388,1.1*zoom,'#ff9078');
    // Periskopet åker upp när ubåten ligger högt.
    if(g.periskop&&!f){line(c,W*.19,-H*.45,W*.19,-H*.45-(Y(p.y)-cam.y0)-2,'#9fb6bd',1.2*zoom)}
    c.restore();
    if(g.periskop&&!f){const px=x+bredd*W*.19;line(c,px-7,cam.y0,px+9,cam.y0,'#f4ffff',1.6)}
    if(crush||sinking){
      const u=fade(.46,2,f.t);
      for(let j=0;j<120;j++){
        const a=rnd(j)*TAU,r=(.17+rnd(j+18))*Math.sqrt(u)*W;
        bubble(c,x+r*Math.cos(a)*.74,y+r*Math.sin(a)*.44-u*u*h*.17,(.8+3*rnd(j+59))*zoom,(1-u)*.9);
      }
      glow(c,x,y,W*.6,'#ebffff',.5*Math.sin(Math.PI*crush));
    }
  }
  function jet(c,x,y,scale){
    c.save();c.translate(x,y);c.scale(scale,scale);
    const gray=c.createLinearGradient(0,-14,0,5);gray.addColorStop(0,'#e1f2fa');gray.addColorStop(.7,'#6a8291');gray.addColorStop(1,'#243348');
    c.strokeStyle='#1f3146';c.lineWidth=.9;c.fillStyle=gray;
    c.beginPath();c.moveTo(-44,2);c.lineTo(-42,-3);c.lineTo(-49,-21);c.lineTo(-41,-21);c.lineTo(-23,-4);c.lineTo(9,-5);c.lineTo(15,-9);c.quadraticCurveTo(23,-10,28,-5);c.lineTo(49,-.8);c.lineTo(20,3);c.lineTo(-39,4);c.closePath();c.fill();c.stroke();
    c.fillStyle='#203348';c.beginPath();c.moveTo(12,-5);c.quadraticCurveTo(20,-12,28,-5);c.fill();
    c.fillStyle='#405263';c.beginPath();c.moveTo(-34,4);c.lineTo(11,-1);c.lineTo(-27,-3);c.fill();
    dot(c,-35,-10,2.1,'#ffc752');glow(c,-47,0,10,'#ffc445');c.restore();
  }
  function helicopter(c,x,y,k,t,vinkel=0){
    c.save();c.translate(x,y);c.rotate(vinkel);c.scale(k,k);
    c.fillStyle='#334954';c.strokeStyle='#112837';c.lineWidth=1.5;
    c.beginPath();c.moveTo(-4,-6);c.lineTo(-45,-8);c.lineTo(-52,-17);c.lineTo(-56,-17);c.lineTo(-53,-3);c.lineTo(-12,3);c.bezierCurveTo(-3,19,33,12,30,4);c.quadraticCurveTo(26,-13,4,-10);c.closePath();c.fill();c.stroke();
    c.fillStyle='#98d1dc';c.beginPath();c.moveTo(18,-7);c.lineTo(24,-4);c.lineTo(28,1);c.lineTo(18,1);c.fill();c.fillRect(10,-6,6,6);
    c.fillStyle='#0c2435';c.fillRect(-6,-4,11,8);
    line(c,0,-8,0,-15,'#142d37',3);const len=16+28*Math.abs(Math.sin(t*47));
    line(c,-len,-15,len,-15,'#071c29',2);line(c,-43,-15,43,-15,'#123b4f66',3);
    line(c,-5,9,-7,14,'#183144',2);line(c,19,9,20,14,'#183144',2);line(c,-11,14,25,14,'#183144',2);
    dot(c,-51,-9,6,'#07233666');dot(c,7,5,1.7,'#ffcc39');c.restore();
  }
  // En robot eller granat med rökspår längs en båge från a till b. v går från 0 till 1.
  function robot(c,ax,ay,bx,by,v,hojd,skala=1,farg='249,249,230'){
    if(v<0||v>1)return;
    const pos=u=>[mix(ax,bx,u),mix(ay,by,u)-Math.sin(pi*u)*hojd];
    for(let i=0;i<36;i++){
      const u=v-i*.012;
      if(u<0)break;
      const [x,y]=pos(u);dot(c,x,y+Math.sin(i*31)*i*.09,(1.2+i*.14)*skala,'rgba('+farg+','+(.78-i*.021)+')');
    }
    const [x,y]=pos(v),[x2,y2]=pos(Math.max(0,v-.03));
    glow(c,x,y,18*skala,'#ffb419');line(c,x2,y2,x,y,'#fefff5',3*skala);
  }
  function sparljus(c,ax,ay,bx,by,t,start,antal,takt=.127,flyg=.49,hojd=0){
    for(let j=0;j<antal;j++){
      const u=(t-start-j*takt)/flyg;
      if(u<0||u>1)continue;
      const xx=mix(ax,bx,u),yy=mix(ay,by,u)-hojd*Math.sin(u*pi),dx=(bx-ax)*.04,dy=(by-ay)*.04;
      glow(c,ax,ay,22,'#ffd57b',.7*(1-u));
      line(c,xx-dx,yy-dy,xx,yy,'#fff8bf',2.4);glow(c,xx,yy,10,'#ffb334');
    }
  }
  function aidAction(c,g,f){
    const {w,h,sx,X,y0}=cam;
    const t=f.t,shipX=X(f.ship.x),base=shipX-w*.32,scale=clamp(sx/2,.67,2.85);
    const av=f.u?.av?X(f.u.av.x):shipX+w*.7;
    if(f.kind==='visby'){
      const width=Math.min(sx*73,w*.29);
      const x=base-w*.31*(1-fade(0,1.3,t));
      const efter=t-f.life,sjunk=f.ok?0:fade(.2,2.1,efter);
      c.save();c.beginPath();c.rect(0,0,w,y0+4);c.clip();
      shipShape(c,TYP.egen,x,y0,width,-1,1,sjunk);c.restore();
      line(c,x-width*.71,y0,x+width*.5,y0,'#efffff',2);
      if(!sjunk){line(c,x-width*.05,y0-width*.31,x-width*.05,y0-width*.42,'#d6e2e6',1);flagga(c,x-width*.05,y0-width*.42,Math.max(5,width*.045),.1*Math.sin(t*5))}
      const gunX=x+width*.31,gunY=y0-width*.09;
      if(f.ok)sparljus(c,gunX,gunY,shipX,y0-3,t,1.14,8,.127,.49,h*.086);
      else{
        sparljus(c,gunX,gunY,shipX,y0-3,t,1.0,3,.127,.49,h*.086);
        robot(c,Math.max(av,w+30),y0-h*.02,x,y0-width*.08,(t-1.05)/(f.life-1.05),h*.05,scale);
        if(efter>0&&efter<2.2)rok(c,x,y0-width*.1,width*.9,t,1);
      }
    }else if(f.kind==='jet'||f.kind==='jas'){
      const x=base+w*(t-1.05)*.64,y=y0-h*(.17+.12*Math.pow(t-1.1,2));
      line(c,x-w*.42,y-12,x-41*scale,y,'#ffffff95',3*scale);
      jet(c,x,y,scale);
      robot(c,base,y0-h*.16,shipX,y0,(t-1.05)/(f.life-1.05),h*.065,scale);
    }else if(f.kind==='heli'){
      const efter=t-f.life,fall=f.ok?0:fade(0,1.4,efter);
      const x=base-w*.34*(1-fade(0,1.33,t))-(f.ok?fade(2.5,4,t)*w*.51:0)+fall*w*.05,y=y0-h*.175-3*Math.sin(t*4)+fall*fall*h*.17;
      if(fall<1)helicopter(c,x,y,scale,t,fall*1.3);
      if(f.ok)robot(c,base,y0-h*.157,shipX,y0,(t-1.63)/(f.life-1.63),h*.065,scale);
      else{
        robot(c,Math.min(av,w+20),y0-h*.03,x,y,(t-.9)/(f.life-.9),-h*.03,scale,'235,240,240');
        if(efter>0)rok(c,x,y,60*scale,t,2);
      }
    }else if(f.kind==='hv'){
      // Kulsprutan först, sedan ett pansarskott från skäret.
      // Skytten ligger på den ände av skäret som är längst från målet, så att elden syns.
      const ox=X(g.oX),b=clamp(150*sx,150,330),mx=ox+(shipX>ox?-1:1)*b*.3,my=y0-b*.09;
      sparljus(c,mx,my,shipX,y0-4,t,.5,9,.12,.4,h*.012);
      for(let j=0;j<3;j++){const u=(t-.5-j*.37)%.37;if(t>.5&&t<1.7&&u<.08)glow(c,mx,my,16,'#ffe9a0',.9)}
      robot(c,mx+b*.1,my,shipX,y0-6,(t-1.85)/(f.life-1.85),h*.035,scale*.8,'225,228,220');
    }else if(f.kind==='hamnd'){
      const ox=X(g.oX),b=clamp(150*sx,150,330);
      if(f.ship.T.lv){
        // Fregattens helikopter kommer in lågt och skjuter raketer.
        const x=ox+w*.75-w*.55*fade(0,1.5,t)-fade(f.life,f.life+2,t)*w*.9,y=y0-h*.15-3*Math.sin(t*5);
        c.save();c.translate(x,y);c.scale(-1,1);helicopter(c,0,0,scale,t);c.restore();
        for(let j=0;j<4;j++){const a=.9+j*.22,z=f.life-(3-j)*.12;robot(c,x-30*scale,y+6,ox+(j-1.5)*b*.1,y0-b*.1,(t-a)/(z-a),h*.01,scale*.6,'240,236,220')}
      }else{
        for(let j=0;j<4;j++){const a=.4+j*.25,z=f.life-(3-j)*.2;robot(c,ox+w*.8,y0-h*.02,ox+(j-1.5)*b*.11,y0-b*.1,(t-a)/(z-a),h*.2,scale*.7,'225,225,215')}
      }
    }else if(f.kind==='kj'){
      // Stridsbåten kommer i hög fart, slår av och lägger sig långsides.
      const bredd=clamp(26*sx,34,96),fram=fade(0,f.ok?2.7:f.life,t);
      const x=X(forbandX(f,cam.w/sx)),fart=1-fram;
      const efter=t-f.life;
      if(f.ok||efter<.05){
        c.save();c.translate(x,y0+1.5-fart*2);c.rotate(-fart*.09);c.scale(bredd,bredd);ritaSb90(c);c.restore();
        flagga(c,x-bredd*.3,y0-bredd*.31,Math.max(4,bredd*.07),.2*fart+.08*Math.sin(t*9));
        // svallet
        for(let j=0;j<26;j++){
          const u=rnd(j+3),a=fart*(.5+.5*rnd(j*7));
          line(c,x-bredd*.5-u*bredd*1.6*a,y0-1-rnd(j*5)*bredd*.2*a*(1-u),x-bredd*.5-u*bredd*1.6*a-6,y0+1,'#eaffff'+(a>.2?'cc':'55'),1.6);
        }
        if(fart>.1){glow(c,x-bredd*.55,y0-2,bredd*.5,'#f2ffff',.6*fart)}
      }
      if(f.ok){
        // jägarna går upp längs lejdaren, sedan går flaggan i topp
        const sz=f.ship.pw||60;
        for(let j=0;j<6;j++){
          const u=fade(2.6+j*.12,3.4+j*.12,t);
          if(u<=0||u>=1)continue;
          dot(c,mix(x+bredd*.2,shipX-sz*.2,u),mix(y0-bredd*.2,y0-sz*.17,u),Math.max(1.6,bredd*.035),'#1b2a22');
        }
        const upp=fade(0,1.1,efter);
        if(efter>0){line(c,shipX,y0-sz*.28,shipX,y0-sz*.44,'#d6e2e6',1.2);flagga(c,shipX,y0-sz*(.3+.14*upp),Math.max(6,sz*.055),.1*Math.sin(t*5))}
      }else{
        sparljus(c,Math.min(av,w+30),y0-12,x,y0-5,t,.8,12,.11,.34,h*.006);
      }
    }
  }
  function torpedo(c,f){
    const {sx,zoom,X,Y}=cam,t=f.t;
    const pt=shotPath(f),x=X(pt.x),y=Y(pt.y),start=X(f.x+27*f.dir),my=Y(f.y+3);
    const size=clamp(18*sx,27,118);
    c.save();
    const flash=Math.sin(fade(.03,.85,t)*pi);
    glow(c,start,my,size*1.7,'#bcfaff',flash*.88);
    for(let i=0;i<112;i++){
      const u=fade(.32*rnd(i),.86+1.5*rnd(i+79),t),a=rnd(i+22)*TAU;
      const bx=start+Math.cos(a)*size*.6*u+f.dir*size*.7*u,by=my+Math.sin(a)*size*.49*u-u*u*size*.79;
      bubble(c,bx,by,(.4+rnd(i+99)*2.8)*zoom,(1-u)*.85);
    }
    if(!f.impact||!f.ok){
      const path=shotPath({...f,t:Math.max(0,t-.05)});
      const a=Math.atan2(y-Y(path.y),x-X(path.x));
      c.beginPath();
      for(let j=0;j<48;j++){
        const pt=shotPath({...f,t:Math.max(0,t-.037*j)});
        c.lineTo(X(pt.x),Y(pt.y));
      }
      c.lineCap='round';c.strokeStyle='#ccffff60';c.lineWidth=size*.065;c.stroke();
      for(let j=0;j<167;j++){
        const lag=j*.009,pt=shotPath({...f,t:t-lag});
        if(lag>t)break;
        const r=size*(.22*lag+.061);
        const xx=X(pt.x)+(rnd(j*24)-.5)*r,yy=Y(pt.y)+(rnd(j*3)-.5)*r-lag*lag*7;
        bubble(c,xx,yy,(.4+rnd(j+804)*2.3)*zoom,(1-lag/1.5)*.8);
      }
      c.translate(x,y);c.rotate(a);c.scale(size/24,size/24);
      const steel=c.createLinearGradient(0,-2,0,2);steel.addColorStop(0,'#e3f7f3');steel.addColorStop(.55,'#8ca6ae');steel.addColorStop(1,'#162c35');
      c.fillStyle=steel;c.beginPath();c.roundRect(-14,-1.7,24,3.4,1.7);c.fill();
      c.fillRect(-13,-3,2,6);c.fillStyle='#ef763e';c.fillRect(5,-1.7,2,3.4);c.fillStyle='#0b2534';c.fillRect(-10,-1.7,1,3.4);
      glow(c,-15,0,6,'#c4f7ff');
    }
    c.restore();
  }
  // Explosionen. x och y är skärmpunkter, t är tiden sedan träffen och storlek anger hur stor smällen är.
  function impact(c,x,y,t,storlek=1){
    const {w,h}=cam;
    if(t<0)return;
    const d=Math.min(h*.29,w*.245)*storlek,scale=d/140;
    const alpha=1-fade(1,2.1,t);
    c.save();c.globalAlpha=alpha;
    for(let i=0;i<38;i++){
      const l=rnd(i+1113)*.52,age=t-l;
      if(age<=0)continue;
      const xx=x+d*.69*(rnd(i)-.5)+age*23,yy=y-age*d*(.4+rnd(i*55)*.34);
      const r=d*(.04+age*.16)*(.59+rnd(i*2));
      glow(c,xx,yy,r*1.52,'#172632',.93);dot(c,xx,yy,r*.67,'#1826336b');
    }
    const a=fade(0,.15,t)*(1-fade(.26,1.47,t));
    for(let i=0;i<34;i++){
      const v=rnd(i+711),u=clamp((t-.18*rnd(i+618))/1.32,0,1);
      const xx=x+d*(v-.5)*1.2*Math.sqrt(u),yy=y-d*(.08+rnd(i*55)*.76)*Math.sin(u*pi);
      const r=d*(.035+.053*rnd(i*22))*(1-u)*a;
      if(r>0){
        c.fillStyle=i%2?'#fe822add':'#e64a14aa';c.beginPath();c.ellipse(xx,yy,r,r*1.6,v-.5,0,TAU);c.fill();
      }
    }
    glow(c,x,y,d*1.74,'#ffb633',a);
    for(let i=0;i<35;i++){
      const u=clamp((t-.34*rnd(i+30))/.97,0,1);
      const k=Math.sin(u*pi);
      const xx=x+d*(rnd(i*42)-.5)*.81,yy=y-d*u*(.13+rnd(2*i+6)*.75);
      glow(c,xx,yy,d*.5*k,'#fb4513',.9);
      glow(c,xx,yy,d*.35*k,'#ffb726',1);
      glow(c,xx,yy,d*.17*k,'#fffbcc',1);
    }
    glow(c,x,y,d*.39,'#ffffe4',a);
    for(let i=0;i<94;i++){
      const u=clamp((t-.2*rnd(i))/1.33,0,1);
      if(u<=0||u>=1)continue;
      const s=i%2?1:-1;
      const xx=x+s*d*Math.sqrt(u)*(.19+1.12*rnd(377+i)),yy=y-d*Math.sin(u*pi)*(.06+.50*rnd(i+2668));
      const r=d*.037*(1-u);
      c.fillStyle=i%7?'#d8fbffa8':'#fbffffd9';c.beginPath();
      c.ellipse(xx,yy,r,r*(2+3*rnd(i+466)),s*.67,0,TAU);c.fill();
      line(c,xx,yy,xx-s*r*2.7,yy+r*4.2,'#d7faff81',r);
    }
    for(let i=0;i<164;i++){
      const u=clamp((t-rnd(i)*.23)/1.46,0,1),v=rnd(i+1833)-.5;
      const x1=x+v*d*(i%3?2.16:1.55)*Math.pow(u,.74);
      const y1=y-d*(.1+.92*rnd(i*75))*Math.sin(u*pi)*(1-.9*Math.abs(v));
      if(u<=0||u>=1)continue;
      line(c,x1,y1,x1-v*4*scale,y1+Math.cos(u*pi)*9*scale,i%3?'#ebffffcc':'#ffb853',1.8*scale);
      if(i%2===0)bubble(c,x+v*d*1.5*u,y+d*(.18+rnd(i))*(1-u)*Math.sqrt(u)*1.8,scale*4,.69);
    }
    c.strokeStyle='rgba(201,254,255,'+.7*(1-fade(0,1,t))+')';c.lineWidth=4;
    c.beginPath();c.arc(x,y,d*Math.pow(t,.63)*1.57,0,pi);c.stroke();
    if(!reduce&&t<.22){c.fillStyle='rgba(251,249,210,'+(.34*(1-t/.22))+')';c.fillRect(0,0,w,h)}
    c.restore();
  }
  function charge(c,g){
    const q=g.charge;if(!q)return;
    const {X,Y,sx,sy}=cam,x=X(q.x),y=Y(q.y),v=q.t/Mote.BOMBTID;
    c.save();c.strokeStyle='#ffae84';c.fillStyle='#ff4d3466';c.lineWidth=2;
    c.beginPath();c.ellipse(x,y,44*sx,44*sy,0,0,TAU);c.stroke();c.fill();
    c.beginPath();c.ellipse(x,y,(1-v)*44*sx,(1-v)*44*sy,0,0,TAU);c.stroke();
    const cy=Y(v*q.y);c.fillStyle='#1f2c37';c.fillRect(x-6,cy-8,12,16);c.fillStyle='#ff9d67';c.fillRect(x-6,cy-6,12,3);
    for(let i=1;i<13;i++)bubble(c,x+Math.sin(i*28)*4,cy-i*3,2,.8-i*.05);
    c.restore();
  }
  function marks(c,g,pointer,styr){
    const {w,h,sx,sy,X,Y,y0}=cam,pt=g.p;
    const a=g.target,x=X(pt.x),y=Y(pt.y),t=g.time;
    const tiny=w<600||h<490,fs=tiny?15:17;
    hits=[];
    c.save();
    // En liten djupskala syns också när havsytan hamnar utanför bilden.
    const bottom=h-56,top=Math.max(y0+17,w<616?100:70);
    const step=h<490?25:10;
    for(let i=0;i<540;i+=step){
      const yy=Y(i);
      if(yy<top||yy>bottom)continue;
      const long=i%50===0;
      line(c,0,yy,long?13:7,yy,long?'#dbf5ffbd':'#dbf5ff68',1);
      if(long)text(c,String(i),17,yy,15,'#dcfaffce','left');
    }
    for(let n=0;n<2;n++){
      const xx=cam.left+48/sx;
      const yy=Y(layer(xx,n));
      if(yy>top-3&&yy<bottom-5&&layer(xx,n)<floorAt(xx)+7){
        if(!n||w>610||g.stealth){
          const left=tiny?12:20;
          text(c,n?Txt('DJUPSKIKT'):Txt('SPRÅNGSKIKT'),left,yy-10,15,n?'#a6deff':'#acfff0','left');
        }
      }
    }
    // Skyltarna under fartygen. Ett tryck på en skylt eller på fartyget väljer det som mål.
    // Målet får sin skylt först. De andra läggs på en andra rad om de inte får plats bredvid.
    if(y0>-4){
      const synliga=g.ships.filter(s=>!s.gammal&&s.nere!=='sänkt'&&s.nere!=='framme'&&X(s.x)>-30&&X(s.x)<w+30)
        .sort((p,q)=>(q===a)-(p===a)||Math.abs(p.x-pt.x)-Math.abs(q.x-pt.x));
      const ritade=[];
      c.save();c.font='700 '+fs+'px Brygga, sans-serif';
      for(const s of synliga){
        const vald=s===a;
        let label,farg='#deecf0',back='#072536db';
        if(s.nere==='bordad'){label=Txt('Bordad');farg='#abf7e6'}
        else if(s.nere==='stoppad'){label=Txt('Stoppad');farg='#abf7e6'}
        else if(s.known&&s.T.fiende){label=s.T.namn;farg='#ffb199';back='#421f25ed'}
        else if(s.known){label=s.T.namn;farg='#abf7e6'}
        else label=s.scan>0?Txt('Analys {0} %', Math.floor(s.scan*100)):Txt('Okänd');
        const bredd=c.measureText(label).width+18,xx=clamp(X(s.x),bredd/2+4,w-bredd/2-4);
        const krock=rad=>ritade.some(r=>r.rad===rad&&Math.abs(r.x-xx)<(r.w+bredd)/2+5);
        const rad=!krock(0)?0:!krock(1)?1:-1;
        if(!s.nere)hits.push({s,x:X(s.x),y:y0+4,w:Math.max(s.pw||60,64),up:Math.max(40,(s.pw||60)*.36),down:rad<0?14:46+rad*30});
        if(rad<0)continue;
        ritade.push({x:xx,w:bredd,rad});
        tag(c,label,xx,y0+22+rad*30,farg,fs,back,vald?'#ffd36a':null);
        if(!s.nere)hits.push({s,x:xx,y:y0+22+rad*30,w:bredd,up:17,down:17});
      }
      c.restore();
    }
    // Det ubåten hör men inte ser: okända fartyg utanför bilden visas med en grå pil i kanten.
    {
      let hoger=null,vanster=null;
      for(const s of g.ships){
        if(s.nere||s.known||s===a)continue;
        const xx=X(s.x);
        if(xx>w+10&&(!hoger||s.x<hoger.x))hoger=s;
        if(xx<-10&&(!vanster||s.x>vanster.x))vanster=s;
      }
      for(const [s,dir] of [[hoger,1],[vanster,-1]]){
        if(!s)continue;
        const xx=dir===1?w-20:20,yy=Math.max(y0+58,116);
        c.save();c.translate(xx,yy);c.scale(dir,1);line(c,-7,-8,0,0,'#c9d6da',2.2);line(c,0,0,-7,8,'#c9d6da',2.2);c.restore();
        text(c,Txt('Okänd'),clamp(xx-dir*30,36,w-36),yy+22,15,'#c9d6da');
      }
    }
    // Kurslinjen: hit är ubåten på väg om tummen ligger kvar.
    if(styr&&g.moved){
      const pts=g.bana(styr);
      c.save();
      for(let i=0;i<pts.length;i++){
        const q=pts[i],u=(i+1)/pts.length;
        dot(c,X(q.x),Y(q.y),i===pts.length-1?3.6:2,'rgba(214,250,255,'+(.78-.5*u)+')');
      }
      const e=pts[pts.length-1];
      c.strokeStyle='#d6faffaa';c.lineWidth=1.3;c.beginPath();c.arc(X(e.x),Y(e.y),7,0,TAU);c.stroke();
      c.restore();
    }
    if(!a||!g.mark){c.restore();return}
    const m=g.mark;
    const mx=X(m.x),my=Y(m.y);
    const near=g.iRing;
    const ring=clamp(Math.sqrt(sx*sy)*21,22,47);
    if(g.ammo){
      const chans=g.chans;
      if(chans>0){
        // siktlinjen mot målet blir tydligare ju bättre läget är
        c.save();c.setLineDash([4,7]);c.lineDashOffset=-t*18;c.strokeStyle='rgba(255,213,105,'+(.25+.6*chans)+')';c.lineWidth=near?2.2:1.5;
        const d=Math.sign(a.x-pt.x)||1;
        c.beginPath();c.moveTo(x+d*Math.min(sx*30,cam.w*.1),y);
        c.quadraticCurveTo(X(a.x)-d*7,y+3,X(a.x),Y(4));c.stroke();c.restore();
      }
      if(mx>-ring&&mx<w+ring){
        c.save();c.translate(mx,my);
        const col=near?'#fff5b9':'#ffcd52';
        const rad=ring*(1+.046*Math.sin(g.real*3.4));
        c.fillStyle=near?'#ffce5838':'#ffce5814';c.beginPath();c.arc(0,0,rad,0,TAU);c.fill();
        c.save();c.rotate(g.real*.48);
        c.strokeStyle=col;c.lineWidth=2.5;
        for(let i=0;i<4;i++){c.beginPath();c.arc(0,0,rad,i*pi/2+.11,(i+1)*pi/2-.11);c.stroke()}
        c.restore();
        c.strokeStyle=col;c.lineWidth=1.1;c.beginPath();c.arc(0,0,rad-5,0,TAU);c.stroke();
        for(let i=0;i<4;i++){line(c,0,-rad-5,0,-rad+7,col,2);c.rotate(pi/2)}
        if(!near){dot(c,0,0,4,col);glow(c,0,0,19,col,.54)}
        c.restore();
        const ly=my+rad+20;
        if(!near&&ly<h-65&&mx>38&&mx<w-38)tag(c,Txt('Skjutläge'),mx,ly,'#ffe19b',fs,'#102733d1');
      }
    }
    const tx=X(a.x);
    if(tx>w-12||tx<12){
      const dir=tx>x?1:-1,xx=dir===1?w-22:22;
      const yy=clamp(y,Math.max(112,y0+48),h-86);
      const color=a.known?'#ffd36a':'#d7f9ff';
      c.save();c.translate(xx,yy);c.scale(dir,1);
      for(let j=0;j<2;j++){const pos=-8*j;line(c,pos-7,-9,pos,0,color,2.5);line(c,pos,0,pos-7,9,color,2.5)}
      c.restore();
      text(c,Math.round(Math.abs(a.x-pt.x))+' m',clamp(xx,34,w-34),yy+24,fs,color);
    }
    if(g.slow<.8&&near&&g.ammo){
      const yy=y-32-clamp(6*sx,12,23);
      if(yy>top+12)tag(c,Txt('SKJUTKLAR'),x,yy,'#071f2b',fs,'#ffce61');
    }
    if(pointer&&!pointer.ring){
      const rx=pointer.x,ry=pointer.y;
      c.beginPath();c.arc(rx,ry,24,0,TAU);c.lineWidth=1.4;c.strokeStyle='#c2fbff99';c.stroke();
      dot(c,rx,ry,3,'#ecffff');
    }
    c.restore();
  }
  const FILMTEXT={
    torpedo:f=>f.ok?[Txt('DIREKTTRÄFF'),'#ffe7a2']:[Txt('BOM'),'#d7f3ff'],
    hv:f=>[f.u.effekt==='stoppad'?Txt('BRYGGAN TRÄFFAD'):Txt('HEMVÄRNET  ·  TRÄFF'),'#ffe7a2'],
    hamnd:()=>[Txt('HEMVÄRNSGRUPPEN UTSLAGEN'),'#ffb09a'],
    kj:f=>f.ok?[Txt('BORDAD  ·  {0} FÅNGAR', f.ship.T.fangar),'#bff7e6']:[Txt('KUSTJÄGARNA FÖRLORADE'),'#ffb09a'],
    visby:f=>f.ok?[Txt('VISBY  ·  TRÄFF'),'#ffe7a2']:[Txt('KORVETTEN SÄNKT'),'#ffb09a'],
    heli:f=>f.ok?[Txt('HELIKOPTER  ·  TRÄFF'),'#ffe7a2']:[Txt('HELIKOPTERN NEDSKJUTEN'),'#ffb09a'],
    jas:()=>[Txt('JAS  ·  TRÄFF'),'#ffe7a2']
  };
  function frame(g,pointer,dt,styr){
    const {w,h,c}=view;
    if(!w||!h)return;
    cam=cameraFor(g,w,h,reduce);
    skyAndSea(c,g);skar(c,g);
    thermoclines(c,g);cones(c,g);seabed(c,g);
    drawShips(c,g);dust(c,g);submarine(c,g,dt);
    const f=g.film;
    if(!f){
      charge(c,g);
      if(!g.finished)marks(c,g,pointer,styr);
      if(g.danger||g.hitFlash>0||g.inBeam||g.sedd||g.slow<.95){
        const rod=g.danger||g.hitFlash>0||g.inBeam||g.sedd;
        const a=g.danger?.14+g.stress*.41:g.hitFlash>0?g.hitFlash*.52:g.inBeam||g.sedd?.12:.082;
        const color=rod?'208,32,12':'105,241,247';
        const vignette=c.createRadialGradient(w/2,h/2,.22*Math.min(w,h),w/2,h/2,Math.hypot(w,h)*.54);
        vignette.addColorStop(0,'rgba('+color+',0)');vignette.addColorStop(1,'rgba('+color+','+a+')');
        c.fillStyle=vignette;c.fillRect(0,0,w,h);
      }
    }else{
      hits=[];
      if(f.ship){
        if(f.kind==='torpedo')torpedo(c,f);else aidAction(c,g,f);
        const efter=f.t-f.life;
        if(f.impact&&efter>=0){
          // Smällen hamnar där skadan sker: på målet, eller på de egna om det gick illa.
          const b=clamp(150*cam.sx,150,330);
          if(f.kind==='hamnd')impact(c,cam.X(g.oX),cam.y0-b*.08,efter,.8);
          else if(f.kind==='torpedo'){if(f.ok)impact(c,cam.X(f.ship.x),cam.Y(0),efter)}
          else if(f.ok){if(f.kind!=='kj')impact(c,cam.X(f.ship.x),cam.Y(0),efter,f.kind==='hv'?.6:1)}
          else if(f.kind==='heli')impact(c,cam.X(f.ship.x)-w*.32,cam.y0-h*.175,efter,.6);
          else impact(c,cam.X(forbandX(f,cam.w/cam.sx)),cam.Y(0),efter,f.kind==='kj'?.55:.9);
        }
        if(f.impact&&efter>.26&&efter<(f.kind==='torpedo'&&!f.ok?1.2:1.78)){
          const [txt,farg]=FILMTEXT[f.kind](f);
          text(c,txt,w/2,h*.75,clamp(Math.min(w*.051,w*.92/txt.length*1.9),24,63),farg,'center','Strids');
        }
      }
      const m=cam.mov*h*.065;c.fillStyle='#020b15';c.fillRect(0,0,w,m);c.fillRect(0,h-m,w,m);
    }
  }
  return {resize,clear,frame,get cam(){return cam},get view(){return view},get hits(){return hits}};
}
