// Prov av spelreglerna. Kör:  node test/regler.js   Skriver en rad per prov och slutar med felkod om något gick fel.
require('./ladda.js');
const {spela}=require('./bot.js');
let fel=0;
function koll(namn,ok,visa=''){console.log((ok?'ok   ':'FEL  ')+namn+(visa!==''?'  '+JSON.stringify(visa):''));if(!ok)fel++}
// En grupp att prova med. Namnen är fartygstyper, en stjärna betyder att fartyget går långt bakom.
function grupp(namn,styrkor={}){
  const R=new Resa(5,styrkor);R.fas='karta';
  const g=R.grupper[0];
  let rel=0;
  g.fartyg=namn.map((n,k)=>{const skymd=n.endsWith('*'),T=TYP[n.replace('*','')];if(k)rel+=160;return {T,rel,skymd,scan:1,known:true,nere:null,seed:k,avst:95,djup:90}});
  g.fiende=true;R.tid=g.eta*.5;R.flytta();
  // lägg en bemannad ö intill
  R.valjOar([OAR.slice().sort((a,b)=>Math.hypot(a.x-g.pos.x,a.y-g.pos.y)-Math.hypot(b.x-g.pos.x,b.y-g.pos.y))[0].id]);
  const m=new Mote(R,g);m.p.y=50;
  return {R,g,m,mal:i=>{m.valj(g.fartyg[i]);return g.fartyg[i]}};
}

// ---- Vad som händer när man ber om hjälp ----
{
  let x=grupp(['transport']);let s=x.mal(0);
  koll('kustjägarna bordar en ensam transport',utfall('kj',s,x.g,x.R).ok&&utfall('kj',s,x.g,x.R).effekt==='bordad');
  x=grupp(['transport','patrull']);s=x.mal(0);
  let u=utfall('kj',s,x.g,x.R);koll('kustjägarna går förlorade om en patrullbåt finns kvar',!u.ok&&u.av.T.id==='patrull',u.text);
  x.g.fartyg[1].nere='sänkt';koll('… men inte när patrullbåten är sänkt',utfall('kj',s,x.g,x.R).ok);
  x=grupp(['transport','korvett*']);s=x.mal(0);x.g.fartyg[1].known=false;x.g.fartyg[1].scan=0;
  koll('ett fartyg ingen har sett räknas ändå',!utfall('kj',s,x.g,x.R).ok);
  koll('sekonden vet inte om det',bedom('kj',x.m).niva==='osakert',bedom('kj',x.m).text);
  x.g.fartyg[1].known=true;koll('när det är identifierat avråder han',bedom('kj',x.m).niva==='avrader',bedom('kj',x.m).text);

  x=grupp(['patrull','transport']);s=x.mal(0);
  koll('två korvetter tar en patrullbåt',utfall('visby',s,x.g,x.R).ok);
  x=grupp(['patrull','korvett']);s=x.mal(0);
  koll('två korvetter klarar en grupp med en robotkorvett',utfall('visby',s,x.g,x.R).ok);
  x=grupp(['patrull','korvett'],{visby:1});s=x.mal(0);
  koll('en ensam korvett gör det inte',!utfall('visby',s,x.g,x.R).ok);
  x=grupp(['patrull','korvett','korvett']);s=x.mal(0);
  koll('två robotkorvetter är för mycket',!utfall('visby',s,x.g,x.R).ok);
  x=grupp(['patrull','fregatt*']);s=x.mal(0);u=utfall('visby',s,x.g,x.R);
  koll('en fregatt sänker korvetten',!u.ok&&u.av.T.id==='fregatt',u.text);
  const fore=x.R.styrkor.visby;x.R.forlora('visby',u);koll('förlusten bokförs',x.R.styrkor.visby===fore-1&&x.R.forluster.length===1,x.R.forluster);

  x=grupp(['snabb','transport']);s=x.mal(0);u=utfall('heli',s,x.g,x.R);
  koll('helikoptern tar robotbåten men väcker fienden',u.ok&&u.larm);
  x=grupp(['snabb','fregatt']);s=x.mal(0);u=utfall('heli',s,x.g,x.R);
  koll('luftvärn skjuter ner helikoptern',!u.ok&&u.larm,u.text);

  x=grupp(['fregatt']);s=x.mal(0);u=utfall('jas',s,x.g,x.R);
  koll('JAS sänker fregatten, och det kostar i norr',u.ok&&!!u.norrland,u.norrland);

  x=grupp(['lbat','transport']);s=x.mal(0);u=utfall('hv',s,x.g,x.R);
  koll('hemvärnet sänker en landstigningsbåt utan att något händer dem',u.ok&&u.effekt==='sänkt'&&!u.av);
  koll('hemvärnet stoppar en transport',utfall('hv',x.g.fartyg[1],x.g,x.R).effekt==='stoppad');
  x=grupp(['lbat','korvett*']);s=x.mal(0);u=utfall('hv',s,x.g,x.R);
  koll('med en robotkorvett kvar får hemvärnet svar',u.ok&&u.av&&u.av.T.id==='korvett');
}
// ---- När hjälpen går att be om ----
{
  let x=grupp(['stor','transport']);x.mal(1);
  koll('störfartyget stänger radion',!kanStod('kj',x.m).ok&&/störd/.test(kanStod('kj',x.m).skal),kanStod('kj',x.m).skal);
  x.mal(0);koll('störfartyget kräver torped',!kanStod('visby',x.m).ok,kanStod('visby',x.m).skal);
  x=grupp(['transport']);x.mal(0);x.m.p.y=120;
  koll('under språngskiktet finns ingen radio',kanStod('kj',x.m).djup===true,kanStod('kj',x.m).skal);
  x.m.p.y=50;koll('ovanför går det',kanStod('kj',x.m).ok);
  x.g.fartyg[0].known=false;koll('ett okänt fartyg måste identifieras först',!kanStod('kj',x.m).ok,kanStod('kj',x.m).skal);
  x=grupp(['fregatt']);x.mal(0);
  koll('hemvärnet rår inte på en fregatt',!kanStod('hv',x.m).ok,kanStod('hv',x.m).skal);
  koll('kustjägarna kan inte borda den',!kanStod('kj',x.m).ok);
  x=grupp(['lbat','lbat','lbat']);x.mal(0);
  koll('hemvärnet finns vid ön',!!x.m.o&&kanStod('hv',x.m).ok,x.m.o&&x.m.o.namn);
  x.m.act('hv');for(let i=0;i<600&&x.m.film;i++)x.m.step(1/60,{});x.mal(1);x.m.grace=99;
  x.m.act('hv');for(let i=0;i<600&&x.m.film;i++)x.m.step(1/60,{});x.mal(2);
  koll('efter två pansarskott är det slut',!kanStod('hv',x.m).ok,kanStod('hv',x.m).skal);
  x=grupp(['patrull','patrull']);x.mal(0);x.m.act('visby');for(let i=0;i<600&&x.m.film;i++)x.m.step(1/60,{});x.mal(1);
  koll('korvetterna behöver en stund mellan anfallen',!kanStod('visby',x.m).ok,kanStod('visby',x.m).skal);
}
// ---- Torpeden ----
{
  const x=grupp(['transport']);const s=x.mal(0);x.m.refresh();
  x.m.p.x=x.m.mark.x;x.m.p.y=x.m.mark.y;koll('i skjutläget är träffen säker',x.m.chans===1);
  x.m.p.x=x.m.mark.x-80;const c80=x.m.chans;x.m.p.x=x.m.mark.x-170;const c170=x.m.chans;
  koll('längre bort sjunker chansen',c80<1&&c170<c80&&c170>0,[c80.toFixed(2),c170.toFixed(2)]);
  x.m.p.x=s.x-400;koll('för långt bort går det inte alls',x.m.chans===0);
  x.m.p.x=x.m.mark.x;x.m.p.y=x.m.mark.y;const fore=x.R.torpeder;x.m.act('torpedo');
  for(let i=0;i<800&&x.m.film;i++)x.m.step(1/60,{});
  koll('torpeden sänker målet och kostar en torped',s.nere==='sänkt'&&x.R.torpeder===fore-1);
  for(let i=0;i<300&&!x.m.finished;i++)x.m.step(1/60,{});koll('när gruppen är borta är mötet över',x.m.finished==='rensat',x.m.finished);
}
{
  const x=grupp(['farja','transport']);const s=x.g.fartyg[0];s.known=false;s.scan=0;x.m.valj(s);x.m.refresh();
  x.m.p.x=x.m.mark.x;x.m.p.y=x.m.mark.y;koll('ett okänt fartyg går att skjuta på',x.m.ready);
  x.m.act('torpedo');for(let i=0;i<800&&!x.m.finished;i++)x.m.step(1/60,{});
  koll('sänker man en civil färja är resan slut',x.m.finished==='civil',x.m.finished);
  const y=grupp(['farja','transport']);y.m.valj(y.g.fartyg[0]);
  koll('en känd färja går inte att välja som mål',y.m.target!==y.g.fartyg[0]);
}
// ---- Ubåten är tung ----
{
  const p={x:0,y:60,vx:0,vy:0,face:1,vill:1,dir:1,pitch:0,min:-1e4,max:1e4};
  let t=0;while(p.vx<20&&t<9){subSteg(p,1,0,1/60);t+=1/60}
  koll('den tar fart långsamt',t>.7&&t<1.6,t.toFixed(2)+' s till halv fart');
  for(let i=0;i<300;i++)subSteg(p,1,0,1/60);const x0=p.x;for(let i=0;i<600;i++)subSteg(p,0,0,1/60);
  koll('den glider länge',p.x-x0>55&&p.x-x0<110,Math.round(p.x-x0)+' enheter');
  p.vx=40;t=0;while(p.vx>-15&&t<9){subSteg(p,-1,0,1/60);t+=1/60}
  koll('den vänder inte på en femöring',t>2&&t<4.5,t.toFixed(2)+' s till fart åt andra hållet');
}
// ---- Kronorna ----
{
  const R=new Resa(1);const alla=R.grupper.flatMap(g=>g.fartyg).filter(f=>f.T.fiende);
  alla.forEach(f=>f.nere='sänkt');koll('allt hejdat utan förluster ger tre kronor',R.resultat().kronor===3);
  R.forluster.push('x');koll('en egen förlust kostar en krona',R.resultat().kronor===2);
  alla[0].nere='framme';koll('ett fartyg i hamn kostar en till',R.resultat().kronor===1);
  alla.slice(0,3).forEach(f=>f.nere='framme');koll('för många i hamn: resan är inte klarad',!R.resultat().klarad&&R.resultat().kronor===0,R.resultat().hejdade+'/'+alla.length);
  const R5=new Resa(5);R5.grupper.flatMap(g=>g.fartyg).forEach(f=>f.nere='sänkt');R5.norrland.push('y');
  koll('Norrland räknas som en egen förlust',R5.resultat().kronor===2);
}
// ---- Resorna ----
for(let nr=1;nr<=5;nr++){
  const R=new Resa(nr);
  const utan=R.grupper.filter(g=>g.fiende).filter(g=>!OAR.some(o=>{for(let u=0;u<1;u+=.01){const q=vagPunkt(g.vag.p,u);if(Math.hypot(q.x-o.x,q.y-o.y)<SIKT)return true}}));
  koll('resa '+nr+': varje konvoj passerar någon ö',!utan.length);
  koll('resa '+nr+': förslaget på öar går att använda',R.hv.length===3&&R.bemannade.length===3,R.hv);
  slump(7);const klok=spela(nr,'klok');
  koll('resa '+nr+': går att klara med eftertanke',klok.kronor>=2&&!klok.fel,klok.kronor+' kronor, '+klok.hejdade+', '+klok.torp+' torpeder kvar, ungefär '+klok.min+' min');
  slump(7);const lydig=spela(nr,'lydig');
  koll('resa '+nr+': den som bara lyder sekonden förlorar något',lydig.forl+lydig.norr>0,lydig.forl+' förluster, '+lydig.norr+' i norr');
  slump(7);const torped=spela(nr,'torped');
  koll('resa '+nr+': sex torpeder räcker inte till allt',torped.framme>0,torped.hejdade);
}
console.log(fel?'\n'+fel+' prov gick fel':'\nalla prov gick bra');
process.exit(fel?1:0);
