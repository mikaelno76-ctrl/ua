'use strict';
// Kartan, de fem resorna, styrkorna och reglerna för understöd.
// Kartan är 1000 × 1000 enheter. Gotland ligger till vänster, fienden kommer österifrån.

const KUST=[[-40,-40],[205,-40],[236,38],[262,92],[238,140],[226,190],[250,236],[228,290],[206,344],[186,400],[204,452],[232,500],[222,560],[248,622],[262,676],[240,730],[256,790],[232,850],[210,924],[188,1040],[-40,1040]];
const FARO=[[282,96],[276,40],[318,-6],[386,-22],[452,6],[470,52],[430,98],[352,112]];
const HAMNAR={
  faro:{namn:'Fårösund',x:262,y:140},
  slite:{namn:'Slite',x:204,y:404},
  katt:{namn:'Katthammarsvik',x:268,y:680}
};
// Öarna där hemvärnet kan ligga. Därifrån ser de 170 enheter ut över havet.
const OAR=[
  {id:'sken',namn:'Skenholmen',x:430,y:204},
  {id:'furi',namn:'Furillen',x:332,y:288},
  {id:'ytte',namn:'Ytterholmen',x:560,y:392},
  {id:'enho',namn:'Enholmen',x:346,y:456},
  {id:'oste',namn:'Östergarnsholm',x:600,y:656},
  {id:'sild',namn:'Sildungen',x:402,y:738}
];
const SIKT=170,MOTESAVSTAND=110,SUBFART=30;
// Farlederna in mot hamnarna.
const VAGAR={
  N:{hamn:'faro',p:[[1012,118],[700,150],[480,172],[262,140]]},
  N2:{hamn:'slite',p:[[1012,206],[700,250],[400,302],[250,380],[204,404]]},
  M:{hamn:'slite',p:[[1012,420],[760,400],[560,430],[340,416],[204,404]]},
  M2:{hamn:'slite',p:[[1012,600],[720,520],[450,470],[204,404]]},
  S:{hamn:'katt',p:[[1012,760],[780,700],[600,700],[420,702],[268,680]]},
  S2:{hamn:'katt',p:[[1012,560],[700,566],[450,640],[268,680]]},
  F:{hamn:'faro',p:[[238,476],[262,372],[300,214],[262,140]]},
  K:{hamn:'katt',p:[[520,96],[400,250],[300,420],[300,600],[268,680]]}
};
const STOD={
  hv:{namn:Txt('Hemvärnet'),kort:Txt('Hemvärn'),bild:'hv'},
  kj:{namn:Txt('Kustjägarna'),kort:Txt('Kustjägare'),bild:'kj'},
  visby:{namn:Txt('Visbykorvetterna'),kort:Txt('Visby'),bild:'visby'},
  heli:{namn:Txt('Helikoptern'),kort:Txt('Helikopter'),bild:'heli'},
  jas:{namn:Txt('Flygvapnet'),kort:'JAS',bild:'jas'}
};
const KORVETTER=['HMS Nyköping','HMS Karlstad'];
const NORRLAND=[Txt('radarstationen utanför Luleå'),Txt('järnvägsbron över Kalix älv'),Txt('kraftverket i Porjus'),Txt('bränsledepån i Boden')];
const VILA={visby:40,heli:50,jas:35};

// En stjärna efter namnet betyder att fartyget går långt bakom de andra. Hemvärnet ser det bara som "något grått".
const RESOR=[
  // Övningen. Två fartyg som inte rör sig, en bemannad ö och en grupp till på kartan. Stegen står i ovning.js.
  {nr:0,namn:Txt('Övning'),stod:['hv'],text:'',forslag:['ytte'],
    grupper:[{vag:'M',eta:300,fartyg:['patrull','transport']},{vag:'S',eta:400,fartyg:['transport','lbat']}]},
  {nr:1,namn:Txt('Hemvärnet'),ny:'hv',stod:['hv'],
    text:Txt('Två grupper är på väg mot Gotland. Sex torpeder räcker inte till allt. Hemvärnet ser från sina öar och kan skjuta på småbåtar.'),
    forslag:['ytte','oste','enho'],
    grupper:[
      {vag:'M',eta:215,fartyg:['patrull','transport','lbat','lbat']},
      {vag:'S',eta:285,fartyg:['transport','fiske','lbat','korvett*']},
      {vag:'F',eta:200,fartyg:['farja']}
    ]},
  {nr:2,namn:Txt('Kustjägarna'),ny:'kj',stod:['hv','kj'],
    text:Txt('Kustjägarna kan borda en transport och ta den hel, med fångar. Men finns ett enda beväpnat fartyg kvar i gruppen kommer de aldrig fram.'),
    forslag:['sken','ytte','oste'],
    grupper:[
      {vag:'N',eta:200,fartyg:['transport','lbat']},
      {vag:'M',eta:255,fartyg:['patrull','transport','transport','patrull*']},
      {vag:'S2',eta:330,fartyg:['stor','transport','korvett*']},
      {vag:'K',eta:260,fartyg:['fiske']}
    ]},
  {nr:3,namn:Txt('Visby'),ny:'visby',stod:['hv','kj','visby'],
    text:Txt('Två Visbykorvetter väntar i Slite. Automatkanonerna tar småbåtar hela dagen. Mot en fregatt är det korvetterna som går till botten.'),
    forslag:['furi','ytte','sild'],
    grupper:[
      {vag:'M2',eta:205,fartyg:['snabb','snabb','patrull','transport']},
      {vag:'N2',eta:290,fartyg:['patrull','farja','transport','korvett','fregatt*']},
      {vag:'F',eta:190,fartyg:['bevak']},
      {vag:'K',eta:300,fartyg:['farja']}
    ]},
  {nr:4,namn:Txt('Helikoptern'),ny:'heli',stod:['hv','kj','visby','heli'],
    text:Txt('Helikoptern hinner ikapp robotbåtarna, som är svåra att träffa med torped. Men efteråt vet hela Östersjön att du är här.'),
    forslag:['oste','sild','ytte'],
    grupper:[
      {vag:'S',eta:200,fartyg:['snabb','snabb','snabb','transport']},
      {vag:'M',eta:290,fartyg:['stor','korvett','transport','lbat','fregatt*']},
      {vag:'F',eta:230,fartyg:['farja']}
    ]},
  {nr:5,namn:Txt('Flygvapnet'),ny:'jas',stod:['hv','kj','visby','heli','jas'],
    text:Txt('Huvudstyrkan kommer. JAS kan sänka nästan vad som helst på avstånd. Men varje plan som är här saknas någon annanstans.'),
    forslag:['sken','ytte','oste'],
    grupper:[
      {vag:'N',eta:195,fartyg:['stor','patrull','transport','lbat']},
      {vag:'M',eta:285,fartyg:['fregatt','transport','transport','ledning','korvett*']},
      {vag:'S',eta:365,fartyg:['snabb','transport','fregatt*']},
      {vag:'K',eta:240,fartyg:['egen']}
    ]}
];
const NYA_STYRKOR=()=>({hv:3,kj:2,visby:2,heli:1});

function vagLangd(p){let s=0;for(let i=1;i<p.length;i++)s+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return s}
function vagPunkt(p,u){
  let kvar=clamp(u,0,1)*vagLangd(p);
  for(let i=1;i<p.length;i++){
    const d=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);
    if(kvar<=d||i===p.length-1){const t=d?clamp(kvar/d,0,1):0;return {x:mix(p[i-1][0],p[i][0],t),y:mix(p[i-1][1],p[i][1],t)}}
    kvar-=d;
  }
}
const lista=a=>a.length<2?a.join(''):Txt('{0} och {1}',a.slice(0,-1).join(', '),a[a.length-1]);
// Hur många av varje typ, med räkneord. Artikeln hör till texten, eftersom den böjs olika på olika språk.
const ETT={transport:Txt('en trupptransport'),lbat:Txt('en landstigningsbåt'),patrull:Txt('en patrullbåt'),snabb:Txt('en robotbåt'),stor:Txt('ett störfartyg'),korvett:Txt('en robotkorvett'),fregatt:Txt('en fregatt'),ledning:Txt('ett ledningsfartyg'),farja:Txt('en civil färja'),fiske:Txt('en fiskebåt'),egen:Txt('en egen korvett'),bevak:Txt('en egen bevakningsbåt')};
const FLERA={transport:Txt('trupptransporter'),lbat:Txt('landstigningsbåtar'),patrull:Txt('patrullbåtar'),snabb:Txt('robotbåtar'),stor:Txt('störfartyg'),korvett:Txt('robotkorvetter'),fregatt:Txt('fregatter'),ledning:Txt('ledningsfartyg'),farja:Txt('färjor'),fiske:Txt('fiskebåtar'),egen:Txt('egna korvetter'),bevak:Txt('egna bevakningsbåtar')};
const RAKNEORD=[Txt('noll'),Txt('en'),Txt('två'),Txt('tre'),Txt('fyra'),Txt('fem'),Txt('sex')];
const antal=(n,id)=>n===1?ETT[id]:(RAKNEORD[n]||n)+' '+FLERA[id];

class Resa{
  constructor(nr,styrkor,emit=()=>{}){
    const def=RESOR[nr];
    this.nr=nr;this.def=def;this.emit=emit;
    this.styrkor={...NYA_STYRKOR(),...styrkor};this.start={...this.styrkor};
    this.tid=0;this.larm=0;this.hp=3;this.torpeder=6;this.skott=0;this.upptackt=0;
    this.norrland=[];this.forluster=[];this.kjUte=0;this.klar={visby:0,heli:0,jas:0};
    this.hv=[];this.hvLever={};this.ovning=nr===0;
    this.sub={x:384,y:404};this.mal=null;this.fas='val';this.mote=null;this.slut=null;this.rop=[];
    this.grupper=def.grupper.map((g,i)=>{
      const vag=VAGAR[g.vag];let rel=0;
      const fartyg=g.fartyg.map((namn,k)=>{
        const skymd=namn.endsWith('*'),T=TYP[namn.replace('*','')];
        if(k)rel+=skymd?300:T.liten||T.snabb?120:160;
        return {T,rel,skymd,scan:0,known:false,nere:null,seed:i*3.7+k*1.28+nr*.6+.5,
          avst:90+((k*37+i*53+nr*17)%19),djup:72+((k*41+i*29+nr*13)%52)};
      });
      const fiende=fartyg.some(f=>f.T.fiende);
      return {id:i,vag,hamn:HAMNAR[vag.hamn],eta:g.eta,fartyg,fiende,fart:3,ox:i*1088,slut:false,
        pos:vagPunkt(vag.p,0),kontakt:null,kand:false,mott:false,vila:0,tro:[1.14,.9,1.08,.94][i%4]};
    });
    this.fiender=this.grupper.reduce((n,g)=>n+g.fartyg.filter(f=>f.T.fiende).length,0);
    // Signalspaningen vet ungefär var grupperna är när resan börjar.
    for(const g of this.grupper)g.kontakt={x:g.pos.x,y:g.pos.y,t:0,u:0,kalla:'signal'};
    this.valjOar(def.forslag);
  }
  get hvAntal(){return Math.min(3,this.styrkor.hv)}
  valjOar(ids){
    this.hv=ids.filter(id=>OAR.some(o=>o.id===id)).slice(0,this.hvAntal);
    this.hvLever={};this.hvSkott={};for(const id of this.hv){this.hvLever[id]=true;this.hvSkott[id]=2}
  }
  // Tryck på en ö: lägg dit en grupp eller ta bort den. Är alla utplacerade flyttas den som valdes först.
  vaxlaO(id){
    if(this.fas!=='val')return;
    let v=this.hv.slice();
    if(v.includes(id))v=v.filter(x=>x!==id);
    else{v.push(id);if(v.length>this.hvAntal)v.shift()}
    this.valjOar(v);
  }
  get bemannade(){return OAR.filter(o=>this.hvLever[o.id])}
  // Spaningens bild av en grupp. Innan någon har sett gruppen räknar spaningen fel på farten.
  sedd(g){return !!g.kontakt&&g.kontakt.kalla!=='signal'}
  troddEta(g){return this.sedd(g)?g.eta:g.eta*g.tro}
  troddU(g){return clamp(this.sedd(g)?g.kontakt.u+(this.tid-g.kontakt.t)/g.eta:this.tid/(g.eta*g.tro),0,1)}
  trodd(g){return vagPunkt(g.vag.p,this.troddU(g))}
  osakerhet(g){return this.sedd(g)?14+(this.tid-g.kontakt.t)*.4:26+this.tid*.45}
  oNara(g,langst=SIKT){
    let best=null,d=langst;
    for(const o of this.bemannade){const dd=Math.hypot(o.x-g.pos.x,o.y-g.pos.y);if(dd<d){d=dd;best=o}}
    return best;
  }
  flytta(){
    for(const g of this.grupper)if(!g.slut)g.pos=vagPunkt(g.vag.p,this.tid/g.eta);
  }
  // Hemvärnets och ubåtens egna iakttagelser.
  spana(){
    for(const g of this.grupper){
      if(g.slut)continue;
      const o=this.oNara(g);
      if(o){
        const ny=!g.kontakt||g.kontakt.kalla!=='hv';
        g.kontakt={x:g.pos.x,y:g.pos.y,t:this.tid,u:this.tid/g.eta,kalla:'hv',o};
        for(const f of g.fartyg)if(!f.skymd&&!f.known){f.known=true;f.scan=1}
        if(ny){g.kand=true;this.rop.push({t:this.tid,text:Txt('Hemvärnet på {0}: {1}',o.namn,this.beskriv(g))});this.emit('rapport')}
      }else if(Math.hypot(g.pos.x-this.sub.x,g.pos.y-this.sub.y)<210){
        g.kontakt={x:g.pos.x,y:g.pos.y,t:this.tid,u:this.tid/g.eta,kalla:'sonar'};
      }
    }
  }
  beskriv(g){
    const lever=g.fartyg.filter(f=>!f.nere),ser=lever.filter(f=>f.known),gra=lever.length-ser.length;
    const n={};for(const f of ser)n[f.T.id]=(n[f.T.id]||0)+1;
    const delar=Object.entries(n).map(([id,k])=>antal(k,id));
    if(!g.fiende&&!gra)return ser.length>1?Txt('det är bara {0}. Låt dem gå.',lista(delar)):Txt('det är bara {0}. Låt den gå.',lista(delar));
    if(gra)delar.push(Txt('något grått längre ut'));
    return lista(delar)+'.';
  }
  // ---- Tiden på kartan ----
  // Går tiden framåt medan ubåten är på väg eller ligger på lur. Svarar med det som hände.
  steg(dt){
    if(this.slut)return 'slut';
    this.tid+=dt;this.flytta();
    if(this.mal){
      const dx=this.mal.x-this.sub.x,dy=this.mal.y-this.sub.y,d=Math.hypot(dx,dy),s=SUBFART*dt;
      if(d<=s){this.sub.x=this.mal.x;this.sub.y=this.mal.y;this.mal=null;this.fas='lur'}
      else{this.sub.x+=dx/d*s;this.sub.y+=dy/d*s}
    }
    this.spana();
    let hande=null;
    for(const g of this.grupper){
      if(g.slut)continue;
      if(this.tid>=g.eta){
        for(const f of g.fartyg)if(!f.nere){f.nere='framme';this.bokfor(f,'framme')}
        g.slut=true;
        if(g.fiende){hande='framme';this.sist={kind:'framme',g};this.emit('framme')}
        continue;
      }
      if(g.mott&&!g.fiende)continue;
      // En grupp som spelaren just har lämnat möts inte igen av sig själv förrän om en stund.
      if(g.vila>this.tid&&this.malG!==g)continue;
      if(!g.fartyg.some(f=>!f.nere&&(f.T.fiende||!f.known)))continue;
      if(Math.hypot(g.pos.x-this.sub.x,g.pos.y-this.sub.y)<MOTESAVSTAND){this.mal=null;return this.borja(g)}
    }
    return this.kollaSlut()||hande;
  }
  borja(g){
    g.mott=true;g.kand=true;g.kontakt={x:g.pos.x,y:g.pos.y,t:this.tid,u:this.tid/g.eta,kalla:'sonar'};
    this.mote=new Mote(this,g,this.emit);this.fas='mote';
    return 'mote';
  }
  // Mötet är över. Gruppen fortsätter om något fartyg är kvar.
  lamna(){
    const m=this.mote;if(!m)return;
    const g=m.grupp;
    if(!g.fartyg.some(f=>!f.nere))g.slut=true;
    this.flytta();g.kontakt={x:g.pos.x,y:g.pos.y,t:this.tid,u:this.tid/g.eta,kalla:'sonar'};g.vila=this.tid+30;
    this.mote=null;this.fas='karta';
    if(!g.slut){this.sub.x=clamp(g.pos.x,270,985);this.sub.y=g.pos.y}
    this.kollaSlut();
  }
  kollaSlut(){
    if(this.slut)return 'slut';
    for(const g of this.grupper)if(!g.slut&&!g.fartyg.some(f=>!f.nere))g.slut=true;
    if(this.grupper.every(g=>g.slut||!g.fiende)){this.slut='klar';this.fas='slut';return 'slut'}
    return null;
  }
  gaTill(x,y,g=null){this.mal={x:clamp(x,270,1000),y:clamp(y,15,985)};this.malG=g;this.fas='fard'}
  // Den grupp som det är mest bråttom med. Används som förslag på kartan.
  forslag(){
    let best=null;
    for(const g of this.grupper){
      if(g.slut||!g.fiende)continue;
      if(!best||g.eta<best.eta)best=g;
    }
    if(!best)return null;
    // Möt gruppen vid den första bemannade ö den passerar, annars där den är nu.
    const p=best.vag.p,L=vagLangd(p),u0=this.troddU(best);
    for(let u=u0;u<.96;u+=.01){
      const q=vagPunkt(p,u);
      for(const o of this.bemannade)if(Math.hypot(o.x-q.x,o.y-q.y)<SIKT*.62)return {x:q.x,y:q.y,g:best,o};
    }
    const nu=vagPunkt(p,Math.min(.97,u0+70/L));
    return {x:nu.x,y:nu.y,g:best,o:null};
  }
  // ---- Styrkorna ----
  kvar(kind){
    if(kind==='hv')return this.bemannade.length;
    if(kind==='kj')return this.styrkor.kj-this.kjUte;
    if(kind==='jas')return 1;
    return this.styrkor[kind];
  }
  vilar(kind){return Math.max(0,(this.klar[kind]||0)-this.tid)}
  anvand(kind,o){if(VILA[kind])this.klar[kind]=this.tid+VILA[kind];if(kind==='hv'&&o)this.hvSkott[o.id]--}
  // Vart ubåten ska gå för att möta en grupp: dit spaningen tror att den är, och en liten bit längre fram.
  motesplats(g){const L=vagLangd(g.vag.p),q=vagPunkt(g.vag.p,Math.min(.985,this.troddU(g)+45/L));return {x:q.x,y:q.y,g}}
  forlora(kind,u){
    if(kind==='hv'){
      const o=u.o||u;this.hvLever[o.id]=false;this.styrkor.hv--;
      this.forluster.push(Txt('Hemvärnsgruppen på {0}', o.namn));
    }else if(kind==='kj'){this.styrkor.kj--;this.forluster.push(Txt('En kustjägarpluton med stridsbåt'))}
    else if(kind==='visby'){this.styrkor.visby--;this.forluster.push(KORVETTER[this.styrkor.visby]||Txt('En korvett'))}
    else if(kind==='heli'){this.styrkor.heli--;this.forluster.push(Txt('Helikoptern med besättning'))}
  }
  bokfor(s,hur){if(hur==='bordad')this.kjUte++}
  resultat(){
    const alla=this.grupper.flatMap(g=>g.fartyg).filter(f=>f.T.fiende);
    const r={fiender:alla.length,sankta:0,bordade:0,stoppade:0,framme:0,fangar:0};
    for(const f of alla){
      if(f.nere==='sänkt')r.sankta++;
      else if(f.nere==='bordad'){r.bordade++;r.fangar+=f.T.fangar||0}
      else if(f.nere==='stoppad')r.stoppade++;
      else r.framme++;
    }
    r.hejdade=r.sankta+r.bordade+r.stoppade;
    r.torpeder=this.torpeder;r.forluster=this.forluster.slice();r.norrland=this.norrland.slice();
    r.klarad=!this.fel&&r.hejdade>=Math.ceil(alla.length*2/3);
    r.kronor=r.klarad?1+(r.framme===0?1:0)+(!r.forluster.length&&!r.norrland.length?1:0):0;
    return r;
  }
}

// ---------- Understödet ----------
// Vilka mål varje förband kan ta sig an.
function duger(kind,s){
  const T=s.T;
  if(!T.fiende||T.baraTorped)return false;
  if(kind==='hv')return !!(T.liten||T.bordas);
  if(kind==='kj')return !!T.bordas;
  if(kind==='heli')return T.vapen<=1;
  return true;
}
// Får ordern ges just nu? Svarar med skälet om den inte får det.
function kanStod(kind,m){
  const R=m.resa,s=m.target;
  if(!R.def.stod.includes(kind))return {ok:false,skal:Txt('Inte med på den här resan.'),dold:true};
  if(kind==='hv'&&!R.bemannade.length)return {ok:false,skal:Txt('Inga hemvärnsgrupper kvar.')};
  if(kind==='kj'&&R.styrkor.kj<=0)return {ok:false,skal:Txt('Inga plutoner kvar.')};
  if(kind==='kj'&&R.kvar('kj')<=0)return {ok:false,skal:Txt('Plutonerna vaktar fångar.')};
  if(kind==='visby'&&R.styrkor.visby<=0)return {ok:false,skal:Txt('Inga korvetter kvar.')};
  if(kind==='heli'&&R.styrkor.heli<=0)return {ok:false,skal:Txt('Helikoptern är förlorad.')};
  if(!s||!s.known)return {ok:false,skal:Txt('Identifiera målet först.')};
  if(!s.T.fiende)return {ok:false,skal:Txt('Det där är ingen fiende.')};
  if(s.T.baraTorped)return {ok:false,skal:Txt('{0} kräver en torped.', s.T.best)};
  if(!duger(kind,s))return {ok:false,skal:{hv:Txt('För stort för hemvärnets vapen.'),kj:Txt('Går inte att borda.'),heli:Txt('För tungt för helikoptern.')}[kind]||Txt('Fel sorts mål.')};
  if(kind==='hv'){
    if(!m.o)return {ok:false,skal:Txt('Ingen bemannad ö här.')};
    if(R.hvSkott[m.o.id]<=0)return {ok:false,skal:Txt('Pansarskotten på {0} är slut.', m.o.namn)};
    if(s.skymd)return {ok:false,skal:Txt('För långt ut för hemvärnet.')};
    if(Math.abs(s.x-m.oX)>270)return {ok:false,skal:Txt('Utom räckhåll från {0}.', m.o.namn)};
  }
  if(m.stord)return {ok:false,skal:Txt('Radion är störd. Sänk störfartyget först.')};
  if(R.vilar(kind)>0)return {ok:false,skal:Txt('Åter om {0} sekunder.', Math.ceil(R.vilar(kind)))};
  if(m.stealth!==0)return {ok:false,skal:Txt('Stig över språngskiktet för radiokontakt.'),djup:true};
  return {ok:true};
}
// Vad som faktiskt händer. Här räknas alla fartyg i gruppen, också dem ingen har sett.
function utfall(kind,s,grupp,R){
  const lever=grupp.fartyg.filter(f=>f.T.fiende&&!f.nere);
  const andra=lever.filter(f=>f!==s);
  const tunga=lever.filter(f=>f.T.vapen>=2);
  if(kind==='hv'){
    const av=tunga.find(f=>f!==s)||null;
    return {ok:true,effekt:s.T.liten?'sänkt':'stoppad',av};
  }
  if(kind==='kj'){
    const av=andra.find(f=>f.T.vapen>=1);
    if(av)return {ok:false,av,text:Txt('Stridsbåten kom aldrig fram. {0} sköt den i bitar.', av.T.best)};
    return {ok:true,effekt:'bordad'};
  }
  if(kind==='visby'){
    const n=R.styrkor.visby,av=lever.find(f=>f.T.vapen>=3)||(tunga.length>n-1?tunga.find(f=>f!==s)||tunga[0]:null);
    if(av)return {ok:false,av,text:Txt('{0} är sänkt. {1} robotar hann först.',KORVETTER[n-1]||Txt('Korvetten'),agare(av.T))};
    return {ok:true,effekt:'sänkt'};
  }
  if(kind==='heli'){
    const av=lever.find(f=>f.T.lv);
    if(av)return {ok:false,av,larm:true,text:Txt('Helikoptern är nedskjuten av {0} luftvärn.',agare(av.T).toLowerCase())};
    return {ok:true,effekt:'sänkt',larm:true};
  }
  return {ok:true,effekt:'sänkt',norrland:NORRLAND[R.norrland.length%NORRLAND.length]};
}
// Sekondens bedömning. Han ser bara det som är identifierat.
function bedom(kind,m){
  const s=m.target,R=m.resa;
  const lever=m.grupp.fartyg.filter(f=>!f.nere);
  const okanda=lever.filter(f=>!f.known&&f!==s).length;
  const kanda=lever.filter(f=>f.known&&f.T.fiende);
  const tunga=kanda.filter(f=>f.T.vapen>=2),vakt=kanda.find(f=>f.T.vapen>=1&&f!==s),lv=kanda.find(f=>f.T.lv);
  const osakert=okanda?Txt(' Men allt är inte identifierat.'):'';
  const niva=okanda?'osakert':'bra';
  const en=f=>f.T.best;
  if(kind==='hv'){
    const t=tunga.find(f=>f!==s);
    if(t)return {niva:'avrader',text:Txt('Avråder. {0} skjuter sönder ön så fort de röjer sig.', en(t))};
    return {niva,text:(s.T.liten?Txt('De når den med pansarskott från ön.'):Txt('De kan skjuta sönder bryggan så att hon stannar.'))+osakert};
  }
  if(kind==='kj'){
    if(vakt)return {niva:'avrader',text:Txt('Avråder. {0} skjuter stridsbåten i bitar.', en(vakt))};
    return {niva,text:Txt('Ingen eskort i sikte. De kan borda henne.{0}', osakert)};
  }
  if(kind==='visby'){
    const n=R.styrkor.visby,f=kanda.find(x=>x.T.vapen>=3);
    if(f)return {niva:'avrader',text:Txt('Avråder. Fregattens robotar når korvetterna först.')};
    if(tunga.length>n-1)return {niva:'avrader',text:n>1?Txt('Avråder. För tung eskort för två korvetter.'):Txt('Avråder. För tung eskort för en ensam korvett.')};
    return {niva,text:Txt('Automatkanonen räcker gott.{0}', osakert)};
  }
  if(kind==='heli'){
    if(lv)return {niva:'avrader',text:Txt('Avråder. {0} luftvärn tar helikoptern.',agare(lv.T))};
    return {niva:'osakert',text:Txt('Den hinner ikapp. Men varenda rävunge från Kaliningrad till Slite vaknar.')};
  }
  return {niva:'osakert',text:Txt('Roboten träffar. Men planen behövs också i norr.')};
}
// Sekondens råd i en mening, och vilket förband han föreslår.
function rad(m){
  const s=m.target;
  if(!s)return {text:''};
  if(!s.known)return {text:m.stealth?Txt('Okänd kontakt. Vi hör dåligt här nere.'):Txt('Okänd kontakt. Gå närmare eller högre upp.')};
  if(!s.T.fiende)return {text:Txt('{0}. Den ska vi inte röra.',s.T.namn)};
  if(m.stord&&!s.T.stor)return {text:Txt('{0}. Radion är störd, så vi får ingen hjälp förrän störfartyget är borta.', s.T.namn)};
  if(s.T.baraTorped)return {text:s.T.stor?Txt('{0}. Det stör vår radio. Det får bli en torped.',s.T.namn):Txt('{0}. Luftvärnet tar allt vi skickar. Det får bli en torped.',s.T.namn)};
  for(const kind of ['hv','kj','visby','heli','jas']){
    const k=kanStod(kind,m);
    if(!k.ok&&!k.djup)continue;
    const b=bedom(kind,m);
    if(b.niva==='avrader')continue;
    if(kind==='jas'&&m.ammo>0&&s.T.vapen<2)continue;
    const vem={hv:Txt('Hemvärnet kan ta den från {0}',m.o?m.o.namn:Txt('ön')),kj:Txt('Kustjägarna kan borda henne'),visby:Txt('Visby kan ta den med kanonen'),heli:Txt('Helikoptern hinner ikapp den'),jas:Txt('Flygvapnet kan nå den')}[kind];
    return {text:b.niva==='osakert'&&kind!=='heli'&&kind!=='jas'?Txt('{0}. {1}, tror jag.',s.T.namn,vem):s.T.namn+'. '+vem+'.',kind,djup:!!k.djup};
  }
  return {text:m.ammo?Txt('{0}. Här får det bli en torped.',s.T.namn):Txt('{0}. Och vi har inga torpeder kvar.',s.T.namn)};
}
