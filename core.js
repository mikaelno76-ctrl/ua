'use strict';
// Språngskiktet – Öster om Gotland.
// Den här filen: havet i sidovy, fartygstyperna och reglerna för mötet med en konvoj.
// Alla mått är spelenheter, avpassade för en skärm i tumstorlek.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const mix=(a,b,t)=>a+(b-a)*t;
const ease=t=>(t=clamp(t,0,1),t*t*(3-2*t));
const delta=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const pi=Math.PI;

// ---------- Havet ----------
// Två skikt: språngskiktet (0) och djupskiktet (1).
const layer=(x,n=0)=>n===0 ? 85+6*Math.sin(x/107)+2.5*Math.cos(x/44) : 146+8*Math.sin(x/86+1)+3*Math.sin(x/32);
const pressureLimit=170;
// Berggrunden upprepas var 272:a meter med en spricka som fortsätter utom synhåll.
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

// ---------- Fartygen ----------
// vapen: 0 obeväpnad, 1 lätt, 2 tung, 3 tung med luftvärn och egen helikopter.
// sonar: -1 ingen, 0 stoppas av språngskiktet, 1 stoppas av djupskiktet, 2 stoppas bara av berg.
// best+'s' slås upp som egen text, eftersom ägaren skrivs olika på olika språk.
const agare=typ=>Txt(typ.best_+'s');
const TYP={
  transport:{namn:Txt('Trupptransport'),best:Txt('Trupptransporten'),best_:'Trupptransporten',skin:2,ton:'fiende',bredd:80,vapen:0,sonar:-1,bordas:1,fangar:60},
  lbat:{namn:Txt('Landstigningsbåt'),best:Txt('Landstigningsbåten'),best_:'Landstigningsbåten',skin:'lbat',bredd:46,vapen:0,sonar:-1,bordas:1,liten:1,fangar:20},
  patrull:{namn:Txt('Patrullbåt'),best:Txt('Patrullbåten'),best_:'Patrullbåten',skin:3,ton:'fiende',bredd:60,vapen:1,sonar:0,liten:1},
  snabb:{namn:Txt('Robotbåt'),best:Txt('Robotbåten'),best_:'Robotbåten',skin:3,ton:'mork',bredd:54,vapen:1,sonar:0,snabb:1},
  stor:{namn:Txt('Störfartyg'),best:Txt('Störfartyget'),best_:'Störfartyget',skin:0,ton:'stor',bredd:84,vapen:0,sonar:-1,stor:1,baraTorped:1},
  korvett:{namn:Txt('Robotkorvett'),best:Txt('Robotkorvetten'),best_:'Robotkorvetten',skin:1,ton:'fiende',bredd:82,vapen:2,sonar:1},
  fregatt:{namn:Txt('Fregatt'),best:Txt('Fregatten'),best_:'Fregatten',skin:0,bredd:96,vapen:3,sonar:2,lv:1},
  ledning:{namn:Txt('Ledningsfartyg'),best:Txt('Ledningsfartyget'),best_:'Ledningsfartyget',skin:0,ton:'mork',bredd:108,vapen:1,sonar:1,lv:1,baraTorped:1},
  farja:{namn:Txt('Civil färja'),best:Txt('Färjan'),best_:'Färjan',skin:2,bredd:78,saker:'civil'},
  fiske:{namn:Txt('Fiskebåt'),best:Txt('Fiskebåten'),best_:'Fiskebåten',skin:'fiske',bredd:42,saker:'civil'},
  egen:{namn:Txt('Egen korvett'),best:Txt('Korvetten'),best_:'Korvetten',skin:1,bredd:82,saker:'egen'},
  bevak:{namn:Txt('Egen bevakningsbåt'),best:Txt('Bevakningsbåten'),best_:'Bevakningsbåten',skin:3,bredd:58,saker:'egen'}
};
for(const [id,T] of Object.entries(TYP)){T.id=id;T.fiende=!T.saker}

function sonar(ship,t,larm=0){
  const range=Math.min(2,ship.T.sonar+larm),phase=t*(.48+.03*ship.nr)+ship.seed;
  const center=Math.sin(phase)*.72-.11;
  return {x:ship.x,center,half:.38+range*.05,range,deep:range===2,phase};
}
// En stråle stannar vid berget eller vid det första skikt den inte tar sig igenom.
// Samma funktion avgör gömstället, den ritade konen och om ubåten syns.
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

// ---------- Ubåten ----------
// Ubåten är tung. Den tar fart långsamt, glider länge och måste svänga runt innan den går åt andra hållet.
const SUB={vx:40,vy:24,vand:2.3,back:.38,topp:21,periskop:32};
function subSteg(p,ux,uy,dt,las=false){
  const move=Math.hypot(ux,uy)>.01;
  // Vänd bara när tummen tydligt ligger bakom ubåten. Små rättelser görs med back.
  if(!las&&Math.abs(ux)>.3&&Math.sign(ux)!==p.vill)p.vill=Math.sign(ux);
  const steg=dt*2/SUB.vand;
  p.face=clamp(p.face+clamp(p.vill-p.face,-steg,steg),-1,1);
  if(Math.abs(p.face)>.02)p.dir=Math.sign(p.face);
  const med=Math.sign(ux)===Math.sign(p.face);
  const tvx=ux*SUB.vx*(ux===0?0:med?Math.abs(p.face):SUB.back);
  const tvy=uy*SUB.vy;
  p.vx=mix(p.vx,tvx,1-Math.exp(-dt*(move?.75:.5)));
  p.vy=mix(p.vy,tvy,1-Math.exp(-dt*(move?.95:.7)));
  if(!move){if(Math.abs(p.vx)<.15)p.vx=0;if(Math.abs(p.vy)<.15)p.vy=0}
  p.pitch=mix(p.pitch,p.vy/SUB.vy*.2,1-Math.exp(-dt*2.6));
  const nx=clamp(p.x+p.vx*dt,p.min,p.max);
  if(clearance(nx)>p.y-.02)p.x=nx;else p.vx=0;
  const limit=clearance(p.x);
  p.y=clamp(p.y+p.vy*dt,SUB.topp,limit);
  if((p.y>=limit&&p.vy>0)||(p.y<=SUB.topp&&p.vy<0))p.vy=0;
}

// ---------- Mötet ----------
// Ett möte är ett snitt genom havet mellan ubåten och en grupp fartyg. Gruppen går långsamt åt vänster, mot Gotland.
class Mote{
  constructor(resa,grupp,emit=()=>{}){
    this.resa=resa;this.grupp=grupp;this.emit=emit;
    this.time=0;this.real=0;
    const ox=grupp.ox;this.ox=ox;
    this.p={x:ox,y:60,vx:0,vy:0,face:1,vill:1,dir:1,pitch:0,min:ox-430,max:ox+1900};
    this.ships=grupp.fartyg;
    const kvar=this.ships.filter(s=>!s.nere);
    const forst=kvar.length?Math.min(...kvar.map(s=>s.rel)):0;
    // Fartyg som avfördes i ett tidigare möte finns inte kvar i det här snittet.
    this.ships.forEach((s,i)=>{s.x0=ox+430+s.rel-forst;s.x=s.x0;s.y=0;s.nr=i;s.gammal=!!s.nere});
    this.fart=grupp.fart;
    // Ligger en bemannad ö i närheten syns den i snittet, och hemvärnet där kan se och skjuta.
    this.o=resa.oNara(grupp,SIKT+70);this.oX=ox+600;this.oNamn=this.o?this.o.namn:null;
    this.sel=null;this.side=-1;this.mark=null;
    this.stress=0;this.nextCreak=0;this.exposure=0;this.grace=2.5;this.charge=null;this.hitFlash=0;
    this.banner='';this.bannerTime=0;this.slow=1;this.focus=0;this.slowSpent=false;this.entered=false;
    this.film=null;this.ko=[];this.finished=null;this.moved=false;this.slut=null;this.periskop=false;
    this.refresh();
  }
  get hp(){return this.resa.hp}
  set hp(v){this.resa.hp=v}
  get ammo(){return this.resa.torpeder}
  set ammo(v){this.resa.torpeder=v}
  get fiender(){return this.ships.filter(s=>s.T.fiende&&!s.nere)}
  get target(){return this.sel&&!this.sel.nere?this.sel:null}
  get danger(){return this.p.y>pressureLimit}
  // 0 ovanför språngskiktet, 1 mellan skikten, 2 under djupskiktet
  get stealth(){return this.p.y>layer(this.p.x,1)?2:this.p.y>layer(this.p.x)?1:0}
  get stord(){return this.ships.some(s=>s.T.stor&&!s.nere)}
  get radio(){return this.stealth===0&&!this.stord}
  get iRing(){return !!this.mark&&delta(this.mark,this.p)<=22}
  // Träffchansen är säker i skjutläget och sjunker med avståndet dit.
  get chans(){
    const s=this.target;
    if(!s||!this.mark||Math.abs(s.x-this.p.x)>330)return 0;
    const d=delta(this.mark,this.p);
    let c=d<=22?1:clamp(.92-(d-22)/210,.15,.92);
    if(s.T.snabb)c*=d<=22?.85:.6;
    return c;
  }
  get ready(){return this.chans>0&&this.ammo>0&&!this.film&&!this.finished}
  notify(s,t=2.6){this.banner=s;this.bannerTime=t}
  valj(s){if(s&&!s.nere&&!(s.known&&!s.T.fiende)){this.sel=s;this.entered=false;this.slowSpent=false;this.focus=0;this.refresh()}}
  // Närmaste fartyg som inte redan är avfört och inte är känt som ofarligt.
  autoval(){
    let best=null,d=1e9;
    for(const s of this.ships){
      if(s.nere||(s.known&&!s.T.fiende))continue;
      const dd=Math.abs(s.x-this.p.x)+(s.x<this.p.x-40?120:0);
      if(dd<d){d=dd;best=s}
    }
    this.sel=best;
  }
  refresh(){
    for(const s of this.ships){
      if(s.nere){s.beam=null;continue}
      s.x=s.x0-this.fart*this.time+Math.sin(this.time*.115+s.seed)*(s.T.liten||s.T.snabb?9:4);
      s.beam=s.T.fiende&&s.T.sonar>=0?sonar(s,this.time,this.resa.larm):null;
    }
    if(!this.target)this.autoval();
    const s=this.target;
    if(!s){this.mark=null;return}
    if(this.p.x>s.x+34)this.side=1;else if(this.p.x<s.x-34)this.side=-1;
    const mx=s.x+this.side*s.avst;
    this.mark={x:mx,y:Math.min(s.djup,clearance(mx)-14)};
  }
  // ---- Order ----
  // kind: 'torpedo' eller ett understöd ('hv','kj','visby','heli','jas')
  act(kind){
    if(this.film||this.finished)return false;
    const s=this.target;if(!s)return false;
    let f;
    if(kind==='torpedo'){
      if(!this.ready)return false;
      const traff=Math.random()<this.chans;
      this.ammo--;this.resa.skott++;
      const dir=s.x>=this.p.x?1:-1;this.p.face=this.p.vill=this.p.dir=dir;
      f={kind,ok:traff,life:3.05,dir};
    }else{
      const k=kanStod(kind,this);
      if(!k.ok)return false;
      const u=utfall(kind,s,this.grupp,this.resa);
      this.resa.anvand(kind,this.o);
      f={kind,ok:u.ok,u,life:{hv:2.9,kj:3.6,visby:2.75,jas:2.35,heli:2.8}[kind],dir:1};
    }
    Object.assign(f,{t:0,ship:s,x:this.p.x,y:this.p.y,impact:false});
    this.film=f;this.p.vx=this.p.vy=0;this.emit(kind,f.ok);return true;
  }
  lose(reason){
    this.film={kind:reason,t:0,life:1.9,x:this.p.x,y:this.p.y};
    this.emit(reason);
  }
  avfor(s,hur){
    s.nere=hur;s.beam=null;s.known=true;s.scan=1;s.nerX=s.x;
    this.resa.bokfor(s,hur);
    if(this.sel===s)this.sel=null;
  }
  cinematic(dt){
    const f=this.film;f.t+=dt;
    if(!f.ship){
      if(f.t>=f.life){this.finished=f.kind;this.film=null}
      return;
    }
    if(f.kind==='visby'&&Math.floor(f.t/.18)!==Math.floor((f.t-dt)/.18)&&f.t>=1.15&&f.t<f.life)this.emit('burst');
    if(f.kind==='hv'&&Math.floor(f.t/.13)!==Math.floor((f.t-dt)/.13)&&f.t>=.5&&f.t<1.6)this.emit('ksp');
    if(f.t>=f.life&&!f.impact){
      f.impact=true;
      this.emit(f.kind==='torpedo'&&!f.ok?'bom':f.kind==='kj'&&f.ok?'bordad':f.ok||f.kind==='hamnd'?'impact':'forlust');
    }
    if(f.t<f.life+(f.kind==='torpedo'&&!f.ok?1.25:2.25))return;
    this.film=null;this.avsluta(f);
    if(!this.finished&&!this.film&&this.ko.length){this.film=this.ko.shift();this.emit(this.film.kind,this.film.ok)}
  }
  // När filmen är slut bokförs följderna.
  avsluta(f){
    const s=f.ship,R=this.resa;
    this.charge=null;this.exposure=0;this.slow=1;this.focus=0;this.slowSpent=false;this.entered=false;this.grace=1.8;
    if(f.kind==='torpedo'){
      if(!f.ok){this.notify(Txt('Bom. Torpeden gick förbi.'),2.6);this.exposure=.35;this.refresh();return}
      this.avfor(s,'sänkt');
      if(!s.T.fiende){this.finished=s.T.saker;this.emit('felbat');return}
      this.notify(Txt('Träff! {0} sänkt.', s.T.namn),2.3);
    }else if(f.kind==='hamnd'){
      R.forlora('hv',f.o);this.o=null;
      this.notify(Txt('Hemvärnet på {0} svarar inte längre.', f.o.namn),3.4);
    }else{
      const u=f.u;
      if(u.ok){
        this.avfor(s,u.effekt);
        if(u.effekt==='bordad')this.notify(Txt('{0} bordad. {1} fångar.', s.T.namn, s.T.fangar),2.8);
        else if(u.effekt==='stoppad')this.notify(Txt('{0} ligger stilla med skadad brygga.', s.T.namn),2.8);
        else this.notify(Txt('{0} utslagen. En torped sparad.', s.T.namn),2.6);
      }else{
        R.forlora(f.kind,u);
        this.notify(u.text,3.6);
      }
      if(u.larm){R.larm=Math.min(2,R.larm+1);this.notify(u.ok?Txt('{0} utslagen. Hela havet vet nu att vi är här.',s.T.namn):Txt('Hela havet vet nu att vi är här.'),3.4)}
      if(u.norrland)R.norrland.push(u.norrland);
      // Hemvärnet har röjt sig. Finns det tunga fartyg kvar kommer svaret.
      if(f.kind==='hv'&&u.av&&this.o)this.ko.push({kind:'hamnd',ok:true,o:this.o,ship:u.av,t:0,life:2.6,x:this.p.x,y:this.p.y,impact:false,dir:1});
    }
    this.refresh();
    if(!this.fiender.length&&!this.ko.length)this.slut={kind:'rensat',t:1.6};
  }
  // ---- Ett tidssteg ----
  step(dt,input){
    if(this.finished)return;
    this.real+=dt;
    if(this.film){this.cinematic(dt);return}
    const p=this.p,R=this.resa;
    const dist=this.mark?delta(p,this.mark):Infinity;
    const reach=clamp(input.radius||36,31,44);
    if(dist<reach&&!this.slowSpent&&this.ammo>0){
      if(!this.entered){this.entered=true;this.emit('focus')}
      this.focus+=dt;
      if(this.focus>6.25)this.slowSpent=true;
    }
    if(dist>reach+12){this.entered=false;this.slowSpent=false;this.focus=0}
    const targetScale=this.entered&&!this.slowSpent?.24:1;
    this.slow=mix(this.slow,targetScale,1-Math.exp(-dt*11));
    const timeStep=dt*this.slow;
    this.time+=timeStep;R.tid+=timeStep;this.bannerTime-=dt;this.grace-=timeStep;this.hitFlash-=dt;
    if(this.slut){this.slut.t-=dt;if(this.slut.t<=0){this.finished=this.slut.kind;return}}
    this.refresh();
    // Finns inga fiender här, och allt är identifierat, är mötet över.
    if(!this.slut&&!this.fiender.length&&!this.ships.some(s=>!s.nere&&!s.known))this.slut={kind:this.grupp.fiende?'rensat':'tomt',t:2.2};
    // Gruppen har hunnit fram till hamnen.
    if(R.tid>=this.grupp.eta&&this.fiender.length){
      for(const s of this.fiender)this.avfor(s,'framme');
      this.finished='framme';this.emit('framme');return;
    }
    for(const g of R.grupper){
      if(g!==this.grupp&&g.fiende&&!g.slut&&!g.varnad&&R.tid>=g.eta){g.varnad=true;this.notify(Txt('Radio: en annan grupp har nått {0}.', g.hamn.namn),3.2);this.emit('framme')}
    }
    let ux=input.x||0,uy=input.y||0;
    const lock=!!(input.ring&&this.mark);
    if(lock){
      // Håller man på ringen styr ubåten själv dit och bromsar in. Skrovet lyfts över berg som ligger i vägen.
      const m=this.mark,dx=m.x-p.x;
      let safeY=m.y;
      for(let d=0;d<=Math.min(60,Math.abs(dx));d+=2)safeY=Math.min(safeY,clearance(p.x+Math.sign(dx)*d)-4+Math.max(0,d-24)*.15);
      const ex=dx-p.vx*1.6,ey=Math.min(m.y,safeY)-p.y-p.vy*1.05;
      ux=clamp(ex/30,-1,1);uy=clamp(ey/20,-1,1);
      if(Math.abs(dx)>60&&Math.sign(dx)!==p.vill)p.vill=Math.sign(dx);
    }
    if(Math.hypot(ux,uy)>.01)this.moved=true;
    subSteg(p,ux,uy,timeStep,lock);
    // Under 170 meter knakar skrovet, rodnar och kan ge vika. Full stressmätare krossar det alltid.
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
    // Identifiering. Ju högre upp, desto bättre ser och hör man. Under språngskiktet är ubåten nästan blind.
    this.periskop=p.y<SUB.periskop;
    const skarpa=this.periskop?1.9:this.stealth===0?1:this.stealth===1?.2:.07;
    const rackvidd=this.periskop?330:244;
    let sweep=false,synlig=false;
    for(const a of this.ships){
      if(a.nere)continue;
      if(!a.known){
        const distance=Math.hypot(a.x-p.x,p.y*.54);
        let fart=0,maximum=0;
        if(distance<rackvidd){
          maximum=clamp((rackvidd+4-distance)/69,0,1);
          fart=(.5+clamp((173-distance)/170,0,1)*.9)*skarpa;
        }
        // Hemvärnet på ön ser det som går förbi, oavsett var ubåten är. Det som går långt ut till havs ser de inte.
        if(this.o&&!a.skymd&&Math.abs(a.x-this.oX)<270){maximum=1;fart=Math.max(fart,.3)}
        if(fart>0){
          const old=a.scan;
          a.scan=Math.max(a.scan,Math.min(maximum,a.scan+timeStep*fart));
          if(old<.22&&a.scan>=.22)this.emit('ping');
          if(a.scan>=1){
            a.known=true;this.emit(a.T.fiende?'enemy':'friend');
            if(!a.T.fiende){this.notify(Txt('{0}  ·  Fri passage', a.T.namn),2);if(this.sel===a)this.sel=null}
          }
        }
      }
      if(a.beam&&detected(a.beam,p))sweep=true;
      if(this.periskop&&a.T.fiende&&a.T.vapen>0&&Math.abs(a.x-p.x)<190)synlig=true;
    }
    if(this.grace>0||this.charge)sweep=synlig=false;
    this.inBeam=sweep;this.sedd=synlig&&!sweep;
    const prev=this.exposure;
    this.exposure=clamp(this.exposure+timeStep*(sweep?.46+R.larm*.12:synlig?.3:-.27),0,1);
    if((prev===0&&(sweep||synlig))||(this.exposure>.53&&prev<=.53))this.emit('detected');
    if(this.exposure>=1&&!this.charge){
      this.charge={x:p.x,y:p.y,t:0};R.upptackt++;this.emit('alarm');this.exposure=0;
    }
    if(this.charge){
      const q=this.charge;q.t+=timeStep;
      if(q.t>Mote.BOMBTID){
        if(delta(q,p)<44){
          this.hp--;this.hitFlash=.75;this.emit('hit');this.notify(Txt('Träff i skrovet! Sök skydd under skiktet.'),2.6);
          if(this.hp<=0){this.lose('sunk');return}
        }else{this.emit('distant');this.notify(Txt('Du undkom sjunkbomben.'),1.8)}
        this.charge=null;this.grace=3.5;
      }
    }
    if(this.iRing&&this.ammo>0&&!this.wasReady)this.emit('ready');
    this.wasReady=this.iRing&&this.ammo>0;
  }
  // Vart ubåten hamnar om tummen ligger kvar. Ritas som en prickad linje.
  bana(input,sek=3,n=14){
    const q={...this.p},pts=[],lock=!!(input.ring&&this.mark);
    for(let i=0;i<n;i++){
      for(let k=0;k<4;k++){
        let ux=input.x||0,uy=input.y||0;
        if(lock){
          const m=this.mark,ex=m.x-q.x-q.vx*1.6,ey=m.y-q.y-q.vy*1.05;
          ux=clamp(ex/30,-1,1);uy=clamp(ey/20,-1,1);
        }
        subSteg(q,ux,uy,sek/n/4,lock);
      }
      pts.push({x:q.x,y:q.y});
    }
    return pts;
  }
}
Mote.BOMBTID=3.4;
