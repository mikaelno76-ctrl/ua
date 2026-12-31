'use strict';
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
function shotPath(f){
  const u=clamp(f.t/f.life,0,1),v=.23*u+.77*(u**1.8);
  const from=f.x+29,travel=f.ship.x-from;
  return {x:from+travel*(.86*v+.14*(1-(1-v)**3)),y:f.y+3-(f.y+3)*v*v,v};
}
function cameraFor(g,w,h,reduce=false){
  const p=g.p,f=g.film,ratio=w/h;
  const width=clamp(282*ratio+104,320,643);
  const surf=Math.max(86,h*(ratio<1?.211:.196));
  const ax=w/width,ay=(h-surf)/245;
  let zoom=1,tx=p.x+width*(ratio<1?.169:.135),ty=(h/2-surf)/ay+Math.max(0,p.y-161);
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
        tx=mix(tx,tor.x+width*.032*(1-progress),mov);
        ty=mix(ty,Math.max(tor.y-5, h*.145/(ay*zoom)),mov);
        jitter=(1-fade(.09,.65,t))*3.8;
      }else{
        zoom=mix(1,reduce?1:1.26,mov);
        tx=mix(tx,s.x-(1-fade(.93,f.life,t))*width*.15,mov);
        ty=mix(ty,h*.083/(ay*zoom),mov);
      }
      if(after>=0)jitter=6*(1-fade(.03,.81,after));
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
  let view,cam,redSub,grayShip,rocks,trail=[],lastP=null;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const resize=()=>{view=fitCanvas(canvas)};
  resize();
  function clear(){lastP=null;trail=[]}
  function tint(image,color,mode='source-atop'){
    const a=document.createElement('canvas');a.width=image.naturalWidth;a.height=image.naturalHeight;
    const t=a.getContext('2d');t.drawImage(image,0,0);t.globalCompositeOperation=mode;t.fillStyle=color;t.fillRect(0,0,a.width,a.height);
    return a;
  }
  function text(c,str,x,y,size,color='#f4fdff',align='center',style='Brygga'){
    c.save();c.font='700 '+size+'px '+style+',sans-serif';c.textAlign=align;c.textBaseline='middle';
    c.shadowColor='#022134';c.shadowBlur=4;c.shadowOffsetY=1;c.fillStyle=color;c.fillText(str,x,y);c.restore();
  }
  function tag(c,str,x,y,color,size=15,back='#031c2ddb'){
    c.save();c.font='700 '+size+'px Brygga, sans-serif';c.textBaseline='middle';c.textAlign='center';
    const ww=c.measureText(str).width+18,hh=size+10;
    x=clamp(x,ww*.5+4,cam.w-ww*.5-4);
    c.fillStyle=back;c.beginPath();c.roundRect(x-ww/2,y-hh/2,ww,hh,5);c.fill();
    c.fillStyle=color;c.fillText(str,x,y+.5);c.restore();
  }
  function skyAndSea(c,g){
    const {w,h,sx,sy,y0,tx,X,Y,zoom}=cam,t=g.time;
    const horizon=Math.round(y0);
    c.fillStyle='#02152a';c.fillRect(0,0,w,h);
    const img=assets.sea;
    if(imgReady(img)){
      const range=tx/2500;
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
    // Different schools in the middle distance make slow turns and changes in speed legible.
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
  // Rasterize the rock faces into scrollable strips only once. Their contour also drives collision.
  function buildRocks(){
    const a=document.createElement('canvas');const k=2,from=-565,span=3290,z=452;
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
  function seabed(c){
    const {X,Y,left,right,sy,sx}=cam;
    if(!rocks)rocks=buildRocks();
    const {k,from,z}=rocks;
    const width=right-left+2;
    c.drawImage(rocks.image,(left-from-1)*k,0,width*k,z*k,X(left-1),Y(0),width*sx,z*sy);
  }
  function thermoclines(c,g){
    const {w,h,X,Y,sx,sy,left,right}=cam;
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
    const {X,Y,sx,sy,y0,left,right,mov}=cam;
    c.save();c.globalAlpha=1-mov;
    for(const s of g.ships){
      const b=s.beam;
      if(s.down||!b||s.x<left-355||s.x>right+355)continue;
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
    const {w,h,sx,X,Y,y0,tx}=cam;
    const t=g.time+(g.film?.t||0)*.35;
    for(let i=1;i<=203;i++){
      const x=(((rnd(i)*w-sx*tx*(.4+rnd(i)*.84)-t*3)%w)+w)%w;
      const y=Y((rnd(i+421)*325+350-t*(.43+.58*rnd(i*22)))%325);
      if(y>h||y<y0)continue;
      const a=.1+.34*rnd(i+546);
      dot(c,x,y,.4+1.25*rnd(i+27),'rgba(184,242,255,'+a+')');
    }
  }
  function shipShape(c,index,x,y,w,facing,identified=1,sink=0){
    const sheet=assets.ships;if(!imgReady(sheet))return;
    if(!grayShip)grayShip=tint(sheet,'#163144');
    const [top,bottom]=[[9,392],[416,749],[770,1113],[1140,1505]][index];
    const h=(bottom-top)/1024*w;
    c.save();c.translate(x,y);c.scale(facing,1);c.rotate(-sink*.41);c.translate(0,h*(sink*1.6-.935));
    if(identified<1){
      c.save();c.globalAlpha*=(.55+.45*identified);c.drawImage(grayShip,0,top,1024,bottom-top,-w/2,0,w,h);c.restore();
    }
    if(identified>0){
      c.globalAlpha*=identified;c.drawImage(sheet,0,top,1024,bottom-top,-w/2,0,w,h);
    }
    c.restore();
  }
  function drawShips(c,g){
    const {w,h,sx,X,Y,y0,left,right,mov}=cam;const t=g.time;
    for(const s of g.ships){
      if(s.down||s.x<left-72||s.x>right+72)continue;
      const x=X(s.x),y=y0+Math.sin(t*1.6+s.seed)*1.3;
      const current=g.film?.ship===s;
      const sink=current?fade(.15,2,g.film.t-g.film.life):0;
      const known=s.known;
      let sz=([95,82,75,60][s.skin])*sx;
      if(!current)sz=Math.min(sz,Math.max(98,(y0-(w<600?59:45))*2.94));
      if(!known)sz=mix(sx*63,sz,s.scan);
      c.save();
      c.beginPath();c.rect(0,0,w,y+4);c.clip();
      const f=s.aid==='safe'?-1:1;
      if(!known&&s.scan<.3)shipShape(c,1,x,y,sz,f,0);
      else shipShape(c,s.skin,x,y,sz,f,known?1:s.scan*.59,sink);
      c.restore();
      const wake=sz*(1-sink);
      line(c,x-wake*.58,y,x+wake*.58,y,'#bcf6fead',1.8);
      for(let j=0;j<20;j++){
        const xx=(rnd(j*41)-.5)*wake;
        line(c,x+xx,y+rnd(j)*5,x+xx+Math.sin(t+j)*8,y+1+rnd(j)*5,'#cdf4ffa8',1.2);
      }
    }
  }
  function submarine(c,g,dt){
    const {w,h,X,Y,sx,sy,ax,zoom}=cam,p=g.p,t=g.time,f=g.film;
    const W=clamp(67*ax,w<500?81:98,229)*zoom,H=W/3;
    let x=X(p.x),y=Y(p.y)+Math.sin(t*1.4)*1.1;
    const crush=f?.kind==='crush'?fade(.34,.91,f.t):0;
    const sinking=f?.kind==='sunk'?fade(.24,1.8,f.t):0;
    const speed=Math.hypot(p.vx,p.vy)/43;
    if(lastP&&Math.hypot(lastP.x-p.x,lastP.y-p.y)>1.4)lastP=null;
    if(!lastP&&speed>.07){
      lastP={x:p.x,y:p.y};
      for(let j=0;j<5;j++)trail.push({x:p.x-(W/sx*.48+rnd(j+t)*6)*p.dir,y:p.y-(p.pitch*(W/sy)*.39)+rnd(3*j+t)*3-1.5,b:1+3*rnd(j+t),age:0,dx:Math.random()*7,dir:p.dir});
    }
    for(let i=trail.length-1;i>=0;i--){
      const a=trail[i];a.age+=dt*(f?.25:g.slow);if(a.age>=1.97){trail.splice(i,1);continue}
      const u=a.age/1.97,xx=X(a.x-a.dx*a.age*a.dir),yy=Y(a.y-u*u*11);
      bubble(c,xx,yy,(.38+a.b*(1-u*.55))*zoom,(1-u)*.55);
    }
    c.save();c.translate(x,y+sinking*H*1.52);c.scale(p.dir,1);c.rotate(p.pitch+sinking*.66);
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
    c.restore();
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
  function helicopter(c,x,y,k,t){
    c.save();c.translate(x,y);c.scale(k,k);
    c.fillStyle='#334954';c.strokeStyle='#112837';c.lineWidth=1.5;
    c.beginPath();c.moveTo(-4,-6);c.lineTo(-45,-8);c.lineTo(-52,-17);c.lineTo(-56,-17);c.lineTo(-53,-3);c.lineTo(-12,3);c.bezierCurveTo(-3,19,33,12,30,4);c.quadraticCurveTo(26,-13,4,-10);c.closePath();c.fill();c.stroke();
    c.fillStyle='#98d1dc';c.beginPath();c.moveTo(18,-7);c.lineTo(24,-4);c.lineTo(28,1);c.lineTo(18,1);c.fill();c.fillRect(10,-6,6,6);
    c.fillStyle='#0c2435';c.fillRect(-6,-4,11,8);
    line(c,0,-8,0,-15,'#142d37',3);const len=16+28*Math.abs(Math.sin(t*47));
    line(c,-len,-15,len,-15,'#071c29',2);line(c,-43,-15,43,-15,'#123b4f66',3);
    line(c,-5,9,-7,14,'#183144',2);line(c,19,9,20,14,'#183144',2);line(c,-11,14,25,14,'#183144',2);
    dot(c,-51,-9,6,'#07233666');dot(c,7,5,1.7,'#ffcc39');c.restore();
  }
  function aidAction(c,f){
    const {w,h,sx,sy,X,Y,y0}=cam;
    const t=f.t,shipX=X(f.ship.x),base=shipX-w*.32,scale=clamp(sx/2,.67,2.85);
    let launchX,launchY,v;
    if(f.kind==='visby'){
      const width=Math.min(sx*73,w*.29);
      const x=base-w*.31*(1-fade(0,1.3,t));
      shipShape(c,1,x,y0,width,-1,1);line(c,x-width*.71,y0,x+width*.5,y0,'#efffff',2);
      const gunX=x+width*.31,gunY=y0-width*.09;
      for(let j=0;j<8;j++){
        const u=(t-1.14-j*.127)/.49;
        if(u<0||u>1)continue;
        const xx=mix(gunX,shipX,u),yy=mix(gunY,y0-3,u)-h*.086*Math.sin(u*pi);
        glow(c,gunX,gunY,33*scale,'#ffd57b',.85*(1-u));
        line(c,xx-12,yy-3,xx,yy,'#fff8bf',2.6);glow(c,xx,yy,12,'#ffb334');
      }
    }else{
      if(f.kind==='jet'){
        const x=base+w*(t-1.05)*.64,y=y0-h*(.17+.12*Math.pow(t-1.1,2));
        line(c,x-w*.42,y-12,x-41*scale,y,'#ffffff95',3*scale);
        jet(c,x,y,scale);
        launchX=base;launchY=y0-h*.16;
        v=(t-1.05)/(f.life-1.05);
      }else{
        const x=base-w*.34*(1-fade(0,1.33,t))-fade(2.5,4,t)*w*.51,y=y0-h*.175-3*Math.sin(t*4);
        helicopter(c,x,y,scale,t);launchX=base;launchY=y0-h*.157;
        v=(t-1.63)/(f.life-1.63);
      }
      if(v<0||v>1)return;
      const pos=a=>[mix(launchX,shipX,a),mix(launchY,y0,a)+Math.sin(pi*a)*h*.065];
      for(let i=0;i<36;i++){
        const u=v-i*.012;
        if(u<0)break;
        const [x,y]=pos(u);dot(c,x,y+Math.sin(i*31)*i*.09,(1.2+i*.14)*scale,'rgba(249,249,230,'+(.78-i*.021)+')');
      }
      const [x,y]=pos(v);glow(c,x,y,18,'#ffb419');line(c,x-13,y-2,x+3,y,'#fefff5',3);
    }
  }
  function torpedo(c,f){
    const {w,h,sx,sy,zoom,X,Y}=cam,t=f.t;
    const pt=shotPath(f),x=X(pt.x),y=Y(pt.y),start=X(f.x+27),my=Y(f.y+3);
    const size=clamp(18*sx,27,118);
    c.save();
    const flash=Math.sin(fade(.03,.85,t)*pi);
    glow(c,start,my,size*1.7,'#bcfaff',flash*.88);
    for(let i=0;i<112;i++){
      const u=fade(.32*rnd(i),.86+1.5*rnd(i+79),t),a=rnd(i+22)*TAU;
      const bx=start+Math.cos(a)*size*.6*u+size*.7*u,by=my+Math.sin(a)*size*.49*u-u*u*size*.79;
      bubble(c,bx,by,(.4+rnd(i+99)*2.8)*zoom,(1-u)*.85);
    }
    if(!f.impact){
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
  function impact(c,f){
    const {w,h,X,Y,sx,sy}=cam,t=f.t-f.life;
    if(t<0)return;
    const x=X(f.ship.x),y=Y(0),d=Math.min(h*.29,w*.245),scale=d/140;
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
    const {X,Y,sx,sy}=cam,x=X(q.x),y=Y(q.y),v=q.t/2.65;
    c.save();c.strokeStyle='#ffae84';c.fillStyle='#ff4d3466';c.lineWidth=2;
    c.beginPath();c.ellipse(x,y,44*sx,44*sy,0,0,TAU);c.stroke();c.fill();
    c.beginPath();c.ellipse(x,y,(1-v)*44*sx,(1-v)*44*sy,0,0,TAU);c.stroke();
    const cy=Y(v*q.y);c.fillStyle='#1f2c37';c.fillRect(x-6,cy-8,12,16);c.fillStyle='#ff9d67';c.fillRect(x-6,cy-6,12,3);
    for(let i=1;i<13;i++)bubble(c,x+Math.sin(i*28)*4,cy-i*3,2,.8-i*.05);
    c.restore();
  }
  function marks(c,g,pointer){
    const {w,h,sx,sy,X,Y,zoom,y0,mov}=cam,pt=g.p;
    const a=g.target,x=X(pt.x),y=Y(pt.y),t=g.time;
    const tiny=w<600||h<490,fs=tiny?14:17;
    c.save();
    // A small depth scale remains visible even when the sea surface moves off screen.
    const bottom=h-56,top=Math.max(y0+17,w<616?100:70);
    const step=h<490?25:10;
    for(let i=0;i<540;i+=step){
      const yy=Y(i);
      if(yy<top||yy>bottom)continue;
      const long=i%50===0;
      line(c,0,yy,long?13:7,yy,long?'#dbf5ffbd':'#dbf5ff68',1);
      if(long)text(c,String(i),17,yy,tiny?12:14,'#dcfaffce','left');
    }
    for(let n=0;n<2;n++){
      const xx=cam.left+48/sx;
      const yy=Y(layer(xx,n));
      if(yy>top-3&&yy<bottom-5&&layer(xx,n)<floorAt(xx)+7){
        if(!n||w>610||g.stealth){
          const left=tiny?12:20;
          text(c,n?'DJUPSKIKT':'SPRÅNGSKIKT',left,yy-9,tiny?12:14,n?'#a6deff':'#acfff0','left');
        }
      }
    }
    if(y0>-4){
      const drawn=[];
      for(const s of g.ships){
        if(s.down||s===a)continue;
        const xx=X(s.x);
        if(xx<14||xx>w-14||Math.abs(X(a?.x??-1e4)-xx)<99)continue;
        let label=s.known?(s.enemy?s.name:s.name):'Okänd';
        if(s.scan>0&&!s.known)label='Analys '+Math.floor(s.scan*100)+' %';
        if(!drawn.some(x=>Math.abs(x-xx)<88))tag(c,label,xx,y0+22,s.known?(s.enemy?'#ffb197':'#abf7e6'):'#deecf0',fs-1);
        drawn.push(xx);
      }
      if(a&&X(a.x)>-22&&X(a.x)<w+22){
        let label=a.known?'Fiende · '+a.name:a.scan>0?'Analys '+Math.floor(a.scan*100)+' %':'Okänd kontakt';
        tag(c,label,X(a.x),y0+22,a.known?'#ffb199':'#f1ffff',fs,a.known?'#421f25ed':'#072536db');
      }
    }
    if(!a){c.restore();return}
    const m=g.mark,need=m||{x:a.x,y:0};
    const mx=X(need.x),my=Y(need.y);
    const near=m&&delta(pt,m)<=22;
    const ring=clamp(Math.sqrt(sx*sy)*21,22,47);
    if(m&&g.ammo){
      if(!near){
        c.save();c.strokeStyle='#ffdc78aa';c.lineWidth=1.6;c.setLineDash([5,7]);c.lineDashOffset=-t*14;
        c.beginPath();c.moveTo(x,y);c.lineTo(mx,my);c.stroke();c.restore();
      }
      if(g.ready){
        c.save();c.setLineDash([4,7]);c.lineDashOffset=-t*18;c.strokeStyle='#ffd569d6';c.lineWidth=2;
        c.beginPath();c.moveTo(x+Math.min(sx*30,cam.w*.1),y);
        c.quadraticCurveTo(X(a.x)-7,y+3,X(a.x),Y(4));c.stroke();c.restore();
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
        if(!near&&ly<h-65&&mx>38&&mx<w-38)tag(c,'Skjutläge',mx,ly,'#ffe19b',fs,'#102733d1');
      }
    }
    if(mx>w-12||mx<12||(!m&&Math.abs(mx-x)>w*.28&&a.scan<.02)){
      const dir=mx>x?1:-1,xx=dir===1?w-22:22;
      const yy=clamp(m?my:y,Math.max(112,y0+48),h-86);
      const color=m?'#ffd36a':'#d7f9ff';
      c.save();c.translate(xx,yy);c.scale(dir,1);
      for(let j=0;j<2;j++){const pos=-8*j;line(c,pos-7,-9,pos,0,color,2.5);line(c,pos,0,pos-7,9,color,2.5)}
      c.restore();
      text(c,Math.round(Math.abs(a.x-pt.x))+' m',clamp(xx,34,w-34),yy+24,fs,color);
    }
    if(g.slow<.8&&g.ready){
      const yy=y-32-clamp(6*sx,12,23);
      if(yy>top+12)tag(c,'SKJUTKLAR',x,yy,'#071f2b',fs,'#ffce61');
    }
    if(pointer&&!pointer.ring){
      const rx=pointer.x,ry=pointer.y;
      c.beginPath();c.arc(rx,ry,24,0,TAU);c.lineWidth=1.4;c.strokeStyle='#c2fbff99';c.stroke();
      dot(c,rx,ry,3,'#ecffff');
      const distance=Math.hypot(rx-x,ry-y);
      if(distance>74){
        const vx=(rx-x)/distance,vy=(ry-y)/distance;
        c.save();c.translate(x,y);c.rotate(Math.atan2(vy,vx));
        const l=Math.min(distance-24,67*cam.sx*.56+18);
        line(c,l-7,-5,l,0,'#defafaac',2);line(c,l,0,l-7,5,'#defafaac',2);c.restore();
      }
    }
    c.restore();
  }
  function frame(g,pointer,dt){
    const {w,h,c}=view;
    if(!w||!h)return;
    cam=cameraFor(g,w,h,reduce);
    skyAndSea(c,g);
    thermoclines(c,g);cones(c,g);seabed(c);
    drawShips(c,g);dust(c,g);submarine(c,g,dt);
    const f=g.film;
    if(!f){
      charge(c,g);
      if(!g.finished)marks(c,g,pointer);
      if(g.danger||g.hitFlash>0||g.inBeam||g.slow<.95){
        const a=g.danger?.14+g.stress*.41:g.hitFlash>0?g.hitFlash*.52:g.inBeam?.12:.082;
        const color=g.danger||g.hitFlash>0||g.inBeam?'208,32,12':'105,241,247';
        const vignette=c.createRadialGradient(w/2,h/2,.22*Math.min(w,h),w/2,h/2,Math.hypot(w,h)*.54);
        vignette.addColorStop(0,'rgba('+color+',0)');vignette.addColorStop(1,'rgba('+color+','+a+')');
        c.fillStyle=vignette;c.fillRect(0,0,w,h);
      }
    }else{
      if(f.ship){
        if(f.kind==='torpedo')torpedo(c,f);else aidAction(c,f);
        if(f.impact)impact(c,f);
        if(f.impact&&f.t-f.life>.26&&f.t-f.life<1.78){
          const txt=f.kind==='torpedo'?'DIREKTTRÄFF':assistance[f.kind].name.toUpperCase()+'  ·  TRÄFF';
          text(c,txt,w/2,h*.75,clamp(w*.051,28,63),'#ffe7a2','center','Strids');
        }
      }
      const m=cam.mov*h*.065;c.fillStyle='#020b15';c.fillRect(0,0,w,m);c.fillRect(0,h-m,w,m);
    }
  }
  return {resize,clear,frame,get cam(){return cam},get view(){return view}};
}
