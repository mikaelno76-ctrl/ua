'use strict';
// All distances and actions are game units, tuned for a thumb-sized display.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const mix=(a,b,t)=>a+(b-a)*t;
const ease=t=>(t=clamp(t,0,1),t*t*(3-2*t));
const delta=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const pi=Math.PI;
const assistance={
  visby:{name:'Visby',option:'Kalla på Visby',status:'Visby öppnar eld',detail:'Visby kan ta patrullbåten med sin automatkanon.'},
  heli:{name:'Helikopter',option:'Kalla på helikopter',status:'Helikopter på väg',detail:'Helikoptern kan slå ut den snabba båten.'},
  jet:{name:'JAS',option:'Kalla på JAS',status:'JAS på väg',detail:'JAS kan nå fartyget med en sjömålsrobot.'}
};
// Entry order is the reconnaissance route. The middle patrols are interspersed with civilian and allied traffic.
const chart=[
  [157,0,'Störfartyg',null,88,108],
  [331,2,'Civil färja','safe'],
  [487,3,'Patrullbåt','visby',97,106],
  [738,3,'Snabbåt','heli',89,115],
  [887,1,'Egen korvett','safe'],
  [1015,0,'Störfartyg',null,99,74],
  [1260,1,'Robotkorvett','jet',108,116],
  [1410,2,'Civil färja','safe'],
  [1550,3,'Patrullbåt','visby',90,108],
  [1820,1,'Robotkorvett','jet',94,135],
  [1960,3,'Egen bevakningsbåt','safe'],
  [2090,0,'Ledningsfartyg',null,99,105]
];
const TOTAL=chart.filter(c=>c[3]!=='safe').length;
const layer=(x,n=0)=>n===0 ? 85+6*Math.sin(x/107)+2.5*Math.cos(x/44) : 146+8*Math.sin(x/86+1)+3*Math.sin(x/32);
const pressureLimit=170;
// Outcrops leave a fissure that extends out of sight in every 272 m channel.
const rockPoints=[[-136,131],[-108,145],[-87,171],[-67,180],[-48,228],[-36,246],[-27,850],[27,850],[36,238],[55,204],[69,162],[94,158],[117,128],[136,131]];
function floorAt(x){
  const k=Math.round(x/272),u=x-k*272;
  let j=1;while(j<rockPoints.length-1 && u>rockPoints[j][0])j++;
  const [a,y]=rockPoints[j-1],[b,z]=rockPoints[j];
  const shape=14*Math.sin(x*.0123)+8*Math.cos(x*.033)+12*Math.sin(x*.0061);
  const outcrop=-39*Math.exp(-(((x-841)/64)**2))-36*Math.exp(-(((x-1635)/70)**2));
  return mix(y,z,(u-a)/(b-a))+shape*ease((x-170)/155)+outcrop+Math.sin(x*.49)*1.5+Math.sin(.113*x)*4+Math.sin(.044*x+1)*6+Math.sin(x*.021)*5;
}
function clearance(x){
  return Math.min(floorAt(x-24)-3,floorAt(x-16)-7,floorAt(x-8)-8,floorAt(x)-9,floorAt(x+8)-8,floorAt(x+16)-7,floorAt(x+24)-3);
}
function sonar(ship,t){
  const d=ship.rank, phase=t*(.48+.034*d)+ship.seed;
  const center=Math.sin(phase)*.72-.11;
  const range=d===0?0:d%3===0?2:1;
  return {x:ship.x,center,half:.37+Math.min(d*.021,.14),range,deep:range===2,phase};
}
// A ray stops at the rock face or at the first density boundary it cannot penetrate.
// The same ray function determines hiding, the drawn fan and hit detection.
function ray(beam,angle){
  const slope=Math.tan(angle);
  const max=beam.range===0?105:beam.range===1?184:223;
  const at=d=>beam.x+slope*d;
  function blocked(d){
    const x=at(d);
    return (beam.range<2&&d>layer(x,beam.range))||d>=floorAt(x);
  }
  let d=beam.range===0?70:108;
  for(;d<max;d+=3.5)if(blocked(d))break;
  let low=d-3.5,high=Math.min(max,d);
  for(let i=0;i<4;i++){const m=(low+high)*.5;if(blocked(m))high=m;else low=m}
  return low;
}
function detected(beam,p){
  const a=Math.atan2(p.x-beam.x,p.y);
  return Math.abs(a-beam.center)<beam.half&&p.y<ray(beam,a);
}
class Patrol{
  constructor(emit=()=>{},mode=0){
    this.emit=emit;this.mode=mode;this.elapsed=0;this.time=0;this.real=0;
    this.p={x:0,y:73,vx:0,vy:0,dir:1,pitch:0};
    this.ships=chart.map(([base,skin,name,aid,offset,depth],i)=>({
      base,x:base,y:0,skin,name,aid,offset,depth,enemy:aid!=='safe',
      scan:0,known:false,rank:0,down:false,seed:i*1.28+.5+mode*.6
    }));
    this.enemies=this.ships.filter(s=>s.enemy);this.enemies.forEach((s,i)=>s.rank=i);
    this.kills=0;this.hp=3;this.ammo=6;this.support=0;this.spotted=0;
    this.stress=0;this.nextCreak=0;this.exposure=0;this.warning=0;
    this.grace=0;this.charge=null;this.hitFlash=0;this.banner='';this.bannerTime=0;
    this.slow=1;this.focus=0;this.slowSpent=false;this.entered=false;
    this.film=null;this.finished=null;this.moved=false;this.mark=null;
    this.refresh();
    this.checkpoint=this.save();
  }
  get target(){return this.enemies[this.kills]}
  get ready(){return this.mark&&delta(this.mark,this.p)<=22&&this.ammo>0&&!this.film&&!this.finished}
  get supportInRange(){
    const s=this.target;
    return s?.known&&s.aid&&Math.abs(s.x-this.p.x)<218&&!this.film&&!this.finished;
  }
  get canAssist(){return this.supportInRange&&this.stealth===0}
  get danger(){return this.p.y>pressureLimit}
  get sector(){return this.kills<2?1:this.kills<5?2:3}
  get stealth(){return this.p.y>layer(this.p.x,1)?2:this.p.y>layer(this.p.x)?1:0}
  save(){
    const {kills,hp,ammo,support,spotted,elapsed,time}=this;
    return {kills,hp,ammo,support,spotted,elapsed,time,p:{...this.p,vx:0,vy:0,pitch:0},scans:this.ships.map(s=>s.scan)};
  }
  resumeFrom(save){
    for(const n of ['kills','hp','ammo','support','spotted','elapsed','time'])this[n]=save[n];
    this.p={...save.p};this.hp=Math.max(2,save.hp);this.checkpoint=save;
    this.ships.forEach((s,i)=>{s.scan=save.scans[i];s.known=s.scan>=1;s.down=s.enemy&&s.rank<this.kills});
    this.refresh();this.moved=this.kills>0;
  }
  notify(s,t=2.4){this.banner=s;this.bannerTime=t}
  refresh(){
    for(const s of this.ships){
      if(s.down)continue;
      s.x=s.base+Math.sin(this.time*.115+s.seed)*(s.skin===3?15:7);
      s.beam=s.enemy&&s.known?sonar(s,this.time):null;
    }
    const s=this.target;
    this.mark=s?.known?{x:s.x-s.offset,y:Math.min(s.depth,clearance(s.x-s.offset)-14)}:null;
  }
  act(kind){
    if(this.film||this.finished||!this.target)return false;
    const s=this.target;
    if(kind==='torpedo'){
      if(!this.ready)return false;
      this.ammo--;this.p.dir=1;
    }else{
      if(!this.canAssist)return false;
      kind=s.aid;this.support++;
    }
    const life={torpedo:3.05,visby:2.55,jet:2.35,heli:2.8}[kind];
    this.film={kind,t:0,life,ship:s,x:this.p.x,y:this.p.y,impact:false};
    this.p.vx=this.p.vy=0;this.emit(kind);return true;
  }
  lose(reason){
    this.film={kind:reason,t:0,life:1.9,x:this.p.x,y:this.p.y};
    this.emit(reason);
  }
  cinematic(dt){
    const f=this.film;f.t+=dt;
    if(!f.ship){
      if(f.t>=f.life){this.finished=f.kind;this.film=null}
      return;
    }
    if(f.kind==='visby'&&Math.floor(f.t/.18)!==Math.floor((f.t-dt)/.18)&&f.t>=1.15&&f.t<f.life)this.emit('burst');
    if(f.t>=f.life&&!f.impact){
      f.impact=true;this.emit('impact');
    }
    if(f.t<f.life+2.25)return;
    const s=f.ship;
    s.down=true;this.kills++;this.film=null;
    this.charge=null;this.exposure=0;this.slow=1;this.focus=0;this.slowSpent=false;
    this.grace=1.8;this.entered=false;this.refresh();
    if(this.kills===TOTAL){
      this.finished='win';this.emit('win');return;
    }
    if(this.kills===2||this.kills===5){
      if(this.ammo>=this.enemies.slice(this.kills).filter(t=>!t.aid).length)this.checkpoint=this.save();
    }
    this.notify((this.kills===2?'Sektor 2  ·  ':this.kills===5?'Sektor 3  ·  ':'')+(f.kind==='torpedo'?'Träff!  Nästa kontakt åt höger.':'Målet utslaget. En torped sparad.'),2.3);
    if(!this.ammo&&!this.target.aid)this.finished='empty';
  }
  step(dt,input){
    if(this.finished)return;
    this.real+=dt;this.elapsed+=dt;
    if(this.film){this.cinematic(dt);return}
    const p=this.p,s=this.target;
    const dist=this.mark?delta(p,this.mark):Infinity;
    const reach=clamp(input.radius||36,31,44);
    if(dist<reach&&!this.slowSpent){
      if(!this.entered){this.entered=true;this.emit('focus')}
      this.focus+=dt;
      if(this.focus>6.25)this.slowSpent=true;
    }
    if(dist>reach+10){this.entered=false;this.slowSpent=false;this.focus=0}
    const targetScale=this.entered&&!this.slowSpent?.24:1;
    this.slow=mix(this.slow,targetScale,1-Math.exp(-dt*11));
    const timeStep=dt*this.slow;
    this.time+=timeStep;this.bannerTime-=dt;this.grace-=timeStep;this.hitFlash-=dt;
    this.refresh();
    // A held point supplies thrust. Steering near the ring also applies a soft brake.
    let ux=input.x||0,uy=input.y||0;
    const lock=input.ring&&this.mark;
    if(lock){
      const vx=this.mark.x-p.x,vy=this.mark.y-p.y;
      // Give the hull clearance when a pressed marker lies beyond a rock.
      let safeY=this.mark.y;
      for(let d=0;d<=Math.min(58,Math.abs(vx));d+=2){
        safeY=Math.min(safeY,clearance(p.x+Math.sign(vx)*d)-4+Math.max(0,d-24)*.15);
      }
      const lift=Math.min(vy,safeY-p.y);
      const n=Math.max(Math.hypot(vx,lift),22);
      ux=vx/n;uy=lift/n;
    }
    const move=Math.hypot(ux,uy)>.01;
    if(move)this.moved=true;
    const vx=ux*43,vy=uy*35;
    const decay=1-Math.exp(-timeStep*(lock&&dist<40?3.5:move?1.32:1.57));
    p.vx=mix(p.vx,vx,decay);p.vy=mix(p.vy,vy,decay);
    if(!move){if(Math.abs(p.vx)<.18)p.vx=0;if(Math.abs(p.vy)<.18)p.vy=0}
    if(Math.abs(p.vx)>6)p.dir=Math.sign(p.vx);
    p.pitch=mix(p.pitch,p.vy/35*.21,1-Math.exp(-timeStep*3.1));
    const nx=clamp(p.x+p.vx*timeStep,-112,2220);
    if(clearance(nx)>p.y-.02)p.x=nx;else p.vx=0;
    const limit=clearance(p.x);
    p.y=clamp(p.y+p.vy*timeStep,21,limit);
    if((p.y>=limit&&p.vy>0)||(p.y<=21&&p.vy<0))p.vy=0;
    // At pressure the hull creaks, reddens, and may give way. A full stress bar always crushes it.
    if(this.danger){
      const excess=p.y-pressureLimit;
      this.stress+=timeStep*(.029+excess*.0021);
      if(this.time>=this.nextCreak){
        this.emit('creak',this.stress);this.nextCreak=this.time+mix(3.2,1.05,this.stress);
      }
      const risk=Math.max(0,this.stress-.53)**2*2.35;
      if(this.stress>=1||Math.random()<risk*timeStep){
        this.stress=1;this.lose('crush');return;
      }
    }else this.stress=Math.max(0,this.stress-timeStep*.23);
    let sweep=false;
    for(const a of this.ships){
      if(a.down)continue;
      const distance=Math.hypot(a.x-p.x,p.y*.54);
      if(!a.known&&distance<240){
        const maximum=clamp((244-distance)/69,0,1);
        const speed=.55+clamp((173-distance)/170,0,1)*.92;
        const old=a.scan;
        a.scan=Math.max(a.scan,Math.min(maximum,a.scan+timeStep*speed));
        if(old<.22&&a.scan>=.22)this.emit('ping');
        if(a.scan>=1){
          a.known=true;this.emit(a.enemy?'enemy':'friend');
          if(!a.enemy&&this.bannerTime<=0)this.notify(a.name+'  ·  Fri passage',1.8);
        }
      }
      if(a.beam&&detected(a.beam,p))sweep=true;
    }
    if(this.grace>0||this.charge)sweep=false;
    this.inBeam=sweep;
    const prev=this.exposure;
    this.exposure=clamp(this.exposure+timeStep*(sweep?.46+this.mode*.19:-.27),0,1);
    if((prev===0&&sweep)||(this.exposure>.53&&prev<=.53))this.emit('detected');
    if(this.exposure>=1&&!this.charge){
      this.charge={x:p.x,y:p.y,t:0};this.spotted++;this.emit('alarm');this.exposure=0;
    }
    if(this.charge){
      const q=this.charge;q.t+=timeStep;
      if(q.t>2.65){
        if(delta(q,p)<44){
          this.hp--;this.hitFlash=.75;this.emit('hit');this.notify('Träff i skrovet! Sök skydd under skiktet.',2.6);
          if(this.hp<=0){this.lose('sunk');return}
        }else{this.emit('distant');this.notify('Du undkom sjunkbomben.',1.8)}
        this.charge=null;this.grace=3.5;
      }
    }
    if(this.ready&&!this.wasReady)this.emit('ready');
    this.wasReady=this.ready;
  }
}
if(typeof module!=='undefined')module.exports={Patrol,layer,clearance,ray,detected,sonar,chart,delta,TOTAL};
