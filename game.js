'use strict';
// Skärmarna, knapparna och tummen: startsidan, kartan, mötet i sidovy, understödet och slutrapporten.
(()=>{
const el=id=>document.getElementById(id);
const playfield=el('water'),home=el('home'),hud=el('hud'),shade=el('shade'),kartsida=el('karta'),blad=el('blad');
const renderer=makeRenderer(playfield),karta=makeKarta(el('sjokort'));
const ui={};for(const id of ['audio','expand','pause','progress','orders','alert','meters','ammo','goals','shoot','shootText','stod','kartknapp','readout','footer','start','startText','guide','resor','ktitel','ktid','ktext','kstyrkor','kga','kgatext','ktillbaka','bladrubrik','bladrad','bladrader','bladstang'])ui[id]=el(id);
const keys=new Set();
const TEST=!!window.UA_TEST,TIDSFART=14,MUS=matchMedia('(hover:hover) and (pointer:fine)').matches;
let resa=null,sim=null,screen='home',resumePage='home',pointer=null,tapp=null,clock=0,previous=performance.now(),menuView,playing=false,frame=0,lastPaint=0;
// Kartans läge: vad som är valt, om tiden går och senaste beskedet.
const kui={valt:null,gar:false,besked:''};
let valdResa=1,synligSedan=0,styr=null;
// Övningen: ovn är null utom medan man övar. Stegen står i ovning.js.
let ovn=null;
// Anonym statistik till adminappen: hur långt ett besök kommer. Proven räknas inte.
let klarade=0;
const steg=namn=>{if(!TEST&&window.Tratt)Tratt.steg(namn)};
if(!TEST&&window.Tratt){Tratt.start('ua');steg('oppnad')}
// När en ny ruta dyker upp under ett finger som redan är på väg ner ska trycket inte räknas.
let sparr=0;
const sparra=()=>{sparr=performance.now()+420};
const sparrad=()=>performance.now()<sparr;
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const action=(id,label,pic,style='secondary')=>'<button class="'+style+'" data-do="'+id+'">'+(pic?icon(pic):'')+label+'</button>';
const crest='<div class="crest"><i></i>'+icon('tre')+'<i></i></div>';
const set=(target,str)=>{if(target.textContent!==str)target.textContent=str};
const hide=(target,yes)=>{if(target.hidden!==!!yes)target.hidden=!!yes};
const timeText=n=>Math.floor(Math.max(0,n)/60)+':'+String(Math.floor(Math.max(0,n)%60)).padStart(2,'0');
const stor=s=>s.charAt(0).toUpperCase()+s.slice(1);
function get(key){try{return localStorage.getItem('ua.'+key)}catch{return null}}
function save(key,val){try{localStorage.setItem('ua.'+key,''+val)}catch{}}
// ---- Kampanjen: vilken resa som står på tur och vilka styrkor som finns kvar ----
function lasKampanj(){
  try{const k=JSON.parse(get('kampanj'));if(k&&k.nr>=1&&k.nr<=5&&k.styrkor)return {kronor:{},...k}}catch{}
  return {nr:1,styrkor:NYA_STYRKOR(),kronor:{}};
}
let kampanj=lasKampanj();
const sparaKampanj=()=>save('kampanj',JSON.stringify(kampanj));
let vanster=get('vanster')==='1';
document.body.classList.toggle('vanster',vanster);
function vib(m){if(navigator.vibrate&&get('vib')!=='0')try{navigator.vibrate(m)}catch{}}
let vaken=null;
// Skärmen ska inte slockna medan man ligger på lur. Inbäddad i en annan sida får spelet inte be om det.
function hallVaken(){if(navigator.wakeLock&&!vaken&&window.top===window)navigator.wakeLock.request('screen').then(l=>{vaken=l;l.addEventListener('release',()=>{vaken=null})}).catch(()=>{})}
function newView(){
  menuView=fitCanvas(el('sparkles'));renderer.resize();karta.resize();
  if(screen==='karta'&&resa)karta.rita(resa,kui,clock);
  else if(sim)renderer.frame(sim,null,0,null);
  else surfaceMenu(menuView,clock);
}
function clearControls(){pointer=null;tapp=null;keys.clear()}
function tool(button,id,str){
  button.querySelector('use').setAttribute('href','#'+id);button.setAttribute('aria-label',str);button.title=str;
}
function toggleAudio(){
  const yes=sound.toggle(!sound.enabled);
  tool(ui.audio,yes?'loud':'muted',yes?Txt('Stäng av ljudet'):Txt('Slå på ljudet'));
  if(yes)sound.event('ping');
}
const canFull=document.fullscreenEnabled||document.webkitFullscreenEnabled;
ui.expand.hidden=!canFull;
function fullName(){
  const yes=document.fullscreenElement||document.webkitFullscreenElement;
  tool(ui.expand,yes?'mini':'full',yes?Txt('Avsluta helskärm'):Txt('Helskärm'));
}
async function toggleFull(){
  const root=document.documentElement;
  try{
    if(document.fullscreenElement||document.webkitFullscreenElement)await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
    else await (root.requestFullscreen||root.webkitRequestFullscreen).call(root);
  }catch{ui.expand.hidden=true}
}
document.addEventListener('fullscreenchange',fullName);
document.addEventListener('webkitfullscreenchange',fullName);
ui.audio.onclick=toggleAudio;ui.expand.onclick=toggleFull;
el('mag').innerHTML='<i></i>'.repeat(6);
const cartridge=Array.from(el('mag').children),plates=Array.from(el('hull').children);
const alertText=ui.alert.querySelector('span'),dangerBar=ui.alert.querySelector('i');
// En knapp som svarar direkt när fingret landar, också när den andra tummen redan ligger på skärmen.
function tryck(knapp,gor){
  knapp.addEventListener('pointerdown',e=>{if(e.button||sparrad())return;e.preventDefault();knapp._ner=performance.now();gor()});
  knapp.addEventListener('click',()=>{if(performance.now()-(knapp._ner||0)>700&&!sparrad())gor()});
}
function modal(title,body,buttons,closable=false,klass='',fast=''){
  clearControls();sparra();shade.hidden=false;el('dismiss').hidden=!closable;
  const panel=el('panel');panel.className=klass;
  el('panelContent').innerHTML=crest+'<h2 id="modalHeading">'+title+'</h2>'+fast+'<div class="kropp">'+body+'</div><div class="acts">'+buttons+'</div>';home.inert=hud.inert=kartsida.inert=el('tools').inert=true;
  const first=panel.querySelector('.acts button');if(first&&MUS)first.focus({preventScroll:true});
}
function hideDialog(){
  shade.hidden=true;home.inert=hud.inert=kartsida.inert=el('tools').inert=false;
  clearControls();previous=performance.now();
}
let guideFran='home';
function guide(){
  guideFran=screen==='home'?'home':'pause';
  if(screen==='play'||screen==='karta')resumePage=screen;
  screen='guide';playing=false;sound.pause(true);
  const items=[
    ['touch',Txt('Styr med tummen'),Txt('Håll tummen i vattnet dit du vill åka. Ubåten är tung: den tar fart långsamt och glider länge. Prickarna visar vart den är på väg.')],
    ['target',Txt('Se efter vad det är'),Txt('Okända fartyg är grå. Gå närmare eller högre upp, så identifieras de. Under språngskiktet är du gömd men nästan blind.')],
    ['waves',Txt('Undvik röd sonar'),Txt('Dyk under skiktet eller in bakom berget. Faller en sjunkbomb lämnar du den röda cirkeln.')],
    ['shot',Txt('Skjut från rätt läge'),Txt('I den gula ringen är träffen säker. Längre bort sjunker chansen. Tryck på ett annat fartyg för att byta mål.')],
    ['radio',Txt('Låt andra göra jobbet'),Txt('Sex torpeder räcker inte till allt. Tryck på Understöd. Sekonden säger vad han tror, men han ser bara det som är identifierat.')],
    ['map',Txt('Kartan'),Txt('Tiden står stilla när kartan är uppe. Tryck dit du vill och sedan på Gå hit. Hemvärnet ser allt innanför sin ring.')]
  ];
  const entries=items.map(([pic,title,desc])=>'<div class="entry">'+icon(pic)+'<p><b>'+title+'</b><br>'+desc+'</p></div>').join('');
  const hem=guideFran==='home';
  modal(Txt('Så spelar du'),Txt('{0}<p>Anonym statistik: spelet räknar bara hur långt man kommer och om man trycker på länken till Relationspiloten. Inga kakor, inget namn, inget klockslag.</p>', entries+(matchMedia('(pointer:fine)').matches?Txt('<p class="hint">WASD eller piltangenter styr. Mellanslag skjuter, E ger understöd, K öppnar kartan, T byter mål och Esc pausar.</p>'):'')),action(hem?'start':'resume',hem?Txt('Starta uppdrag'):Txt('Fortsätt'),'play','primary'),true,'guide');
}
// ---- Startsidan ----
function ritaHem(){
  const hogst=Math.max(kampanj.nr,...Object.keys(kampanj.kronor).map(n=>Math.min(5,+n+1)),1);
  ui.resor.innerHTML=RESOR.slice(1).map(r=>{
    const k=kampanj.kronor[r.nr]||0,last=r.nr>hogst;
    return Txt('<button class="resa{0}" data-nr="{1}"{2} aria-label="Resa {3}, {4}"><b>{5}</b><span>{6}</span><i>{7}</i></button>', r.nr===valdResa?' vald':'', r.nr, last?' disabled':'', r.nr, r.namn, r.nr, r.namn, icon('krona').repeat(k)||'&nbsp;');
  }).join('');
  set(ui.startText,valdResa===1&&!Object.keys(kampanj.kronor).length?Txt('Starta uppdrag'):Txt('Resa {0} · {1}', valdResa, RESOR[valdResa].namn));
}
ui.resor.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.disabled){valdResa=+b.dataset.nr;ritaHem()}});
function main(){
  hideDialog();slutaOva();blad.hidden=true;playing=false;sim=null;resa=null;screen='home';valdResa=kampanj.nr;
  home.hidden=false;hud.hidden=true;kartsida.hidden=true;ui.pause.hidden=true;sound.pause(false);ritaHem();newView();
}
function emit(kind,v){
  sound.event(kind,v);
  if(['torpedo','jas','heli','visby','hv','kj','hamnd','crush','sunk'].includes(kind))clearControls();
  if(kind==='hit'||kind==='crush'||kind==='sunk')vib([60,40,120]);
  else if(kind==='alarm')vib(90);
  else if(kind==='impact'||kind==='forlust')vib(40);
  else if(kind==='ready'||kind==='rapport')vib(15);
}
// ---- En resa börjar på kartan, med valet av öar ----
function startResa(nr=valdResa,omstart=null){
  if(nr===0)return ova();
  hideDialog();slutaOva();
  const styrkor=omstart||(nr===kampanj.nr?kampanj.styrkor:NYA_STYRKOR());
  resa=new Resa(nr,styrkor,emit);sim=null;
  kui.valt=null;kui.gar=false;kui.besked='';
  home.hidden=true;ui.pause.hidden=false;hallVaken();
  sound.pause(false);sound.event('start');steg('start');
  visaKarta();
}
// ---- Övningen: sex små steg utan fara och utan klocka. Första gången man startar kommer den av sig själv. ----
function ova(){
  hideDialog();slutaOva();
  resa=new Resa(0,NYA_STYRKOR(),emit);kui.valt=null;kui.gar=false;kui.besked='';
  home.hidden=true;ui.pause.hidden=false;hallVaken();sound.pause(false);sound.event('start');steg('start');
  ovn=makeOvning({resa,kui,renderer,karta,halls:()=>!!pointer||keys.size>0,klar:ovningKlar,
    nytt(){sound.event('ready');vib(20)},skarm:()=>screen});
  resa.tid=150;resa.flytta();resa.spana();resa.borja(resa.grupper[0]);borjaMote();
}
function slutaOva(){if(ovn){ovn.bort();ovn=null}}
function startaForst(){
  // Den som aldrig har spelat får öva först. Alla andra går rakt ut.
  if(!TEST&&valdResa===1&&get('ovat')!=='1'&&!Object.keys(kampanj.kronor).length)ova();else startResa(valdResa);
}
function ovningKlar(){
  save('ovat','1');slutaOva();kui.gar=false;screen='result';playing=false;kartsida.hidden=true;hud.hidden=true;sound.event('win');
  modal(Txt('Klar för uppdrag'),Txt('<p>Nu kan du det viktigaste: styra, dyka, se efter vad det är, be om hjälp, skjuta och använda kartan.</p><p>På riktigt går klockan, och de röda fälten är farliga. Sex torpeder räcker inte till allt.</p>'),
    action('start',Txt('Starta uppdrag'),'play','primary')+action('ova',Txt('Öva en gång till'),'again','quiet halv')+action('menu',Txt('Startskärmen'),null,'quiet halv'));
}
tryck(el('ovhoppa'),()=>{if(!ovn)return;save('ovat','1');slutaOva();startResa(valdResa)});
el('ova').onclick=()=>ova();
function visaKarta(){
  screen='karta';playing=false;clearControls();sparra();
  kartsida.hidden=false;hud.hidden=true;blad.hidden=true;
  karta.resize();uppdateraPanel();karta.rita(resa,kui,clock);
}
function styrkerad(){
  const R=resa,d=R.def,del=[['shot',R.torpeder,R.torpeder===1?Txt('torped'):Txt('torpeder')]];
  const ord={hv:Txt('hemvärn'),kj:Txt('kustjägare'),visby:n=>n===1?Txt('korvett'):Txt('korvetter'),heli:Txt('helikopter'),jas:Txt('JAS-rote')};
  for(const k of d.stod){
    const n=k==='hv'?(R.fas==='val'?R.hvAntal:R.bemannade.length):k==='kj'?R.styrkor.kj:k==='jas'?1:R.styrkor[k];
    del.push([STOD[k].bild,n,typeof ord[k]==='function'?ord[k](n):ord[k],k===d.ny&&R.fas==='val',!n]);
  }
  return del.map(([b,n,t,ny,slut])=>'<span class="'+(ny?'ny':'')+(slut?' slut':'')+'">'+icon(b)+'<b>'+n+'</b><em>'+t+'</em></span>').join('');
}
function beskrivVal(v){
  const R=resa;
  const narmast=(x,y)=>R.bemannade.find(o=>Math.hypot(o.x-x,o.y-y)<SIKT);
  if(v.g){
    const g=v.g,o=narmast(v.x,v.y);
    let s=(R.sedd(g)?Txt('Kontakt på väg mot {0}, framme om {1}.',g.hamn.namn,timeText(R.troddEta(g)-R.tid)):Txt('Kontakt på väg mot {0}, framme om ungefär {1}.',g.hamn.namn,timeText(R.troddEta(g)-R.tid)))+' ';
    s+=g.kand?stor(R.beskriv(g)):Txt('Ingen har sett vad det är.');
    if(R.def.stod.includes('hv'))s+=' '+(o?Txt('Hemvärnet på {0} når dit.',o.namn):Txt('Dit når inget hemvärn.'));
    return s;
  }
  if(v.o)return Txt('Ligg på lur vid {0}.',v.o.namn)+' '+(R.hvLever[v.o.id]?Txt('Hemvärnet där ser allt som går förbi.'):Txt('Där finns inget hemvärn.'));
  const o=narmast(v.x,v.y);
  return Txt('Gå dit och ligg på lur.')+(o?' '+Txt('Hemvärnet på {0} ser området.',o.namn):'');
}
function senasteRop(){
  const r=resa.rop[resa.rop.length-1];
  return r&&resa.tid-r.t<45?r.text:'';
}
function uppdateraPanel(){
  const R=resa;if(!R)return;
  let titel,text,knapp,bild='play';
  if(R.fas==='val'){
    titel=Txt('Resa {0} · {1}', R.nr, R.def.namn);
    text=R.def.text+(innerWidth>innerHeight?' '+Txt('Tryck på en ö för att flytta en grupp.'):'');
    knapp=Txt('Kör');
  }else if(kui.gar){
    titel=R.fas==='fard'?Txt('På väg'):Txt('På lur');
    text=senasteRop()||(R.fas==='fard'?Txt('Ubåten går mot målet. Tiden går fort på kartan.'):Txt('Ubåten ligger stilla och lyssnar. Tryck på kartan för att ge en ny order.'));
    knapp=Txt('Stanna');bild='hold';
  }else{
    titel=Txt('Tiden står stilla');
    text=(kui.besked?kui.besked+' ':'')+(kui.valt?beskrivVal(kui.valt):R.mote?Txt('Tryck på kartan om du vill lämna det här mötet och gå någon annanstans.'):senasteRop()||Txt('Tryck på en kontakt eller en plats på kartan.'));
    knapp=kui.valt?Txt('Gå hit'):R.mote?Txt('Tillbaka'):Txt('Ligg på lur');
  }
  if(ovn){titel=Txt('Kartan');text=ovn.karttext();knapp=Txt('Gå hit');bild='play'}
  set(ui.ktitel,titel);set(ui.ktext,text);set(ui.kgatext,knapp);
  ui.kga.querySelector('use').setAttribute('href','#'+bild);
  set(ui.ktid,R.fas==='val'||ovn?'':Txt('Tid {0}', timeText(R.tid)));
  const rad=styrkerad();if(ui.kstyrkor.innerHTML!==rad)ui.kstyrkor.innerHTML=rad;
  hide(ui.ktillbaka,!(R.mote&&!kui.gar&&kui.valt));
}
function kartTryck(e){
  if(screen!=='karta'||!resa||e.button||sparrad())return;
  e.preventDefault();
  const box=el('sjokort').getBoundingClientRect(),t=karta.traff(resa,e.clientX-box.left,e.clientY-box.top);
  if(!t)return;
  if(resa.fas==='val'){
    if(t.typ==='o'){resa.vaxlaO(t.o.id);sound.event('klick');vib(12)}
    uppdateraPanel();return;
  }
  if(kui.gar){kui.gar=false;resa.mal=null;resa.fas='karta'}
  kui.besked='';
  if(t.typ==='kontakt'){
    if(resa.mote&&t.g===resa.mote.grupp)kui.valt=null;
    else kui.valt=resa.motesplats(t.g);
  }else if(t.typ==='o')kui.valt={x:t.o.x+26,y:t.o.y+8,o:t.o};
  else kui.valt={x:t.x,y:t.y};
  sound.event('klick');vib(12);uppdateraPanel();
}
el('sjokort').addEventListener('pointerdown',kartTryck);
function kartKnapp(){
  const R=resa;if(screen!=='karta'||!R)return;
  sound.event('klick');
  if(R.fas==='val'){
    R.fas='karta';const f=R.forslag();
    if(f){kui.valt=f;R.gaTill(f.x,f.y,f.g)}else R.fas='lur';
    kui.gar=true;
  }else if(kui.gar){
    kui.gar=false;kui.valt=R.mal?{...R.mal,g:kui.valt&&kui.valt.g,o:kui.valt&&kui.valt.o}:null;R.mal=null;R.fas='karta';
  }else if(kui.valt){
    if(R.mote){R.lamna();sim=null}
    if(ovn){if(kui.valt.g)ovn.gaHit();return}
    R.gaTill(kui.valt.x,kui.valt.y,kui.valt.g);kui.gar=true;kui.besked='';
  }else if(R.mote){tillbakaTillMotet();return}
  else{if(ovn)return;R.fas='lur';kui.gar=true}
  uppdateraPanel();
}
tryck(ui.kga,kartKnapp);
tryck(ui.ktillbaka,()=>{if(screen==='karta'&&resa&&resa.mote)tillbakaTillMotet()});
// ---- Mötet i sidovy ----
function borjaMote(){
  sim=resa.mote;kui.gar=false;kui.valt=null;kui.besked='';
  screen='play';playing=true;clearControls();sparra();
  kartsida.hidden=true;hud.hidden=false;
  renderer.clear();renderer.resize();
  const g=sim.grupp;
  if(ovn)ovn.borja(sim);else sim.notify(sim.o?Txt('Kontakt. Hemvärnet på {0} ser gruppen.', sim.o.namn):Txt('Kontakt rakt fram.'),2.6);
  sound.event('enemy');vib(25);if(!ovn)steg('mote');
  renderer.frame(sim,null,0,null);updateHUD();
}
function oppnaKarta(){
  if(!playing||!sim||sim.film)return;
  kui.gar=false;kui.valt=null;kui.besked='';sound.event('klick');
  visaKarta();
}
function tillbakaTillMotet(){
  screen='play';playing=true;clearControls();sparra();kui.valt=null;
  kartsida.hidden=true;hud.hidden=false;previous=performance.now();
  renderer.resize();updateHUD();
}
function moteSlut(){
  const fin=sim.finished,g=sim.grupp;
  clearControls();
  if(['sunk','crush','civil','egen'].includes(fin)){resa.fel=fin;finish();return}
  resa.lamna();sim=null;
  if(resa.slut){finish();return}
  kui.besked={rensat:Txt('Gruppen är utslagen.'),tomt:Txt('Inga fiender där.'),framme:Txt('Resten av gruppen har nått {0}.', g.hamn.namn)}[fin]||'';
  const f=resa.forslag();kui.valt=ovn?null:f||null;kui.gar=false;
  visaKarta();
}
function visaPaus(){
  screen='pause';
  const r=resa.resultat();
  if(ovn){modal(Txt('Pausat'),Txt('<p>Ingen brådska. Ingenting kan gå fel i övningen.</p>'),action('resume',Txt('Fortsätt'),'play','primary')+action('ova',Txt('Börja om övningen'),'again','quiet')+action('menu',Txt('Till startskärmen'),null,'quiet'),true);return}
  modal(Txt('Pausat'),'<p>'+(resa.torpeder===1?Txt('Resa {0} · {1}. Du har hejdat {2} av {3} fientliga fartyg och har 1 torped kvar.',resa.nr,resa.def.namn,r.hejdade,r.fiender):Txt('Resa {0} · {1}. Du har hejdat {2} av {3} fientliga fartyg och har {4} torpeder kvar.',resa.nr,resa.def.namn,r.hejdade,r.fiender,resa.torpeder))+'</p>',
    action('resume',Txt('Fortsätt'),'play','primary')+action('help',Txt('Så spelar du'),'info')+action('hand',vanster?Txt('Knappar för högerhänta'):Txt('Knappar för vänsterhänta'),null)+action('restart',Txt('Börja om resan'),'again','quiet')+action('menu',Txt('Till startskärmen'),null,'quiet'),true);
}
function pause(){
  if(!resa||!['play','karta','blad'].includes(screen))return;
  if(screen==='blad'){stangBlad(false);resumePage='play'}else resumePage=screen;
  playing=false;sound.pause(true);visaPaus();
}
function resume(){
  hideDialog();sound.pause(false);
  if(resumePage==='karta'){screen='karta';uppdateraPanel()}
  else{screen='play';playing=true}
}
function close(){
  if(screen==='pause')resume();
  else if(screen==='guide'){if(guideFran==='home')main();else visaPaus()}
  else if(screen==='confirm')visaPaus();
}
// ---- Slutrapporten ----
function finish(){
  clearControls();playing=false;screen='result';blad.hidden=true;
  const R=resa,r=R.resultat(),nr=R.nr;
  steg('rapport');if(r.klarad){klarade++;if([1,2,5].includes(klarade))steg('klarad_'+klarade)}
  let heading,intro;
  const rad=(t,klass='')=>'<li class="'+klass+'">'+t+'</li>';
  if(R.fel){
    heading={sunk:Txt('Skrovet gav vika'),crush:Txt('Krossad av trycket'),civil:Txt('Fel båt'),egen:Txt('Fel båt')}[R.fel];
    intro={sunk:Txt('En sjunkbomb slog ut ubåten. Sök skydd under skiktet, och lämna den röda cirkeln när du blivit upptäckt.'),
      crush:Txt('Du gick för djupt. Skrovet börjar ta stryk under 170 meter.'),
      civil:Txt('Du sänkte ett civilt fartyg som aldrig blev identifierat. Resan avbryts, och du har en del att förklara.'),
      egen:Txt('Du sänkte ett av våra egna fartyg. Resan avbryts, och du har en del att förklara.')}[R.fel];
  }else if(r.klarad){
    heading=r.kronor===3?Txt('Fullträff'):r.framme?Txt('Uppdraget löst'):Txt('Kusten höll');
    intro=r.framme===1?Txt('De flesta hejdades, men ett fartyg nådde hamn.'):r.framme?Txt('De flesta hejdades, men {0} fartyg nådde hamn.',r.framme):Txt('Inget fientligt fartyg nådde Gotland.');
  }else{
    heading=Txt('Kusten föll');
    intro=Txt('{0} av {1} fartyg nådde hamn. Det är för många.', r.framme, r.fiender);
  }
  const kronor='<div class="kronor" aria-label="'+Txt('{0} av 3 kronor',r.kronor)+'">'+[1,2,3].map(i=>'<span class="'+(i<=r.kronor?'pa':'')+'" style="animation-delay:'+(.25+i*.28)+'s">'+icon('krona')+'</span>').join('')+'</div>';
  const lista=[];
  const delar=[];if(r.sankta)delar.push(r.sankta===1?Txt('1 sänkt'):Txt('{0} sänkta',r.sankta));if(r.bordade)delar.push(r.bordade===1?Txt('1 bordad'):Txt('{0} bordade',r.bordade));if(r.stoppade)delar.push(r.stoppade===1?Txt('1 stoppad'):Txt('{0} stoppade',r.stoppade));
  lista.push(rad(R.fel?Txt('<b>{0} av {1}</b> fartyg hejdade när resan bröts',r.hejdade,r.fiender):Txt('<b>{0} av {1}</b> fartyg hejdade',r.hejdade,r.fiender)+(delar.length?' ('+delar.join(', ')+')':'')));
  if(r.fangar)lista.push(rad(Txt('<b>{0}</b> fångar',r.fangar),'bra'));
  if(r.framme&&!R.fel)lista.push(rad(Txt('<b>{0}</b> nådde hamn',r.framme),'illa'));
  lista.push(rad(r.torpeder===1?Txt('<b>1</b> torped kvar'):Txt('<b>{0}</b> torpeder kvar',r.torpeder)));
  if(r.forluster.length)for(const f of r.forluster)lista.push(rad(Txt('Förlorad: {0}', f),'illa'));
  else if(!R.fel)lista.push(rad(Txt('Inga egna förluster'),'bra'));
  // Det sista man får veta är vad flygets frånvaro kostade.
  for(const n of r.norrland)lista.push(rad(Txt('Medan JAS-planen var hos dig förstördes {0}.', n),'illa sist'));
  const body='<p>'+intro+'</p><ul class="rapport">'+lista.map((l,i)=>l.replace('<li class="','<li style="animation-delay:'+(.9+i*.32+(l.includes('sist')?.8:0))+'s" class="')).join('')+'</ul>';
  let actions;
  if(r.klarad){
    kampanj.kronor[nr]=Math.max(kampanj.kronor[nr]||0,r.kronor);
    // Kampanjen fortsätter alltid från den resa man senast klarade, med de styrkor som då fanns kvar.
    if(nr<5){kampanj.nr=nr+1;kampanj.styrkor={...R.styrkor}}
    else{kampanj.nr=1;kampanj.styrkor=NYA_STYRKOR()}
    sparaKampanj();
    actions=nr<5?action('next',Txt('Nästa resa · {0}', RESOR[nr+1].namn),'play','primary')+action('again',Txt('Spela om'),'again','quiet halv'):action('menu',Txt('Till startskärmen'),'play','primary')+action('again',Txt('Spela om'),'again','quiet halv');
    sound.event('win');
  }else actions=action('again',Txt('Försök igen'),'again','primary');
  if(!(r.klarad&&nr===5))actions+=action('menu',Txt('Startskärmen'),null,'quiet halv');
  kartsida.hidden=true;hud.hidden=true;
  modal(heading,body,actions,false,'slut',R.fel?'':kronor);
  // Raderna kommer en i taget. Rutan följer med ner, så att den sista raden syns när den kommer.
  const kropp=el('panelContent').querySelector('.kropp'),antal=lista.length;
  // Betyget på spelet ligger sist i rutan, under rapporten, tills man har svarat en gång.
  const rapport=kropp.querySelector('.rapport'),betyg=window.Betyg&&Betyg.ruta({spel:'ua',rubrik:Txt('Sekonden undrar: vad ger du spelet?'),nyckel:'ua.betyg'});
  if(betyg)kropp.append(betyg);
  // Rutan om Relationspiloten: bara när uppdraget är löst och ingen gick förlorad.
  if(r.klarad&&!r.forluster.length&&!r.norrland.length&&window.RpRuta)kropp.append(RpRuta({text:Txt('Alla ombord kom hem. Hur är du att ha ombord annars?'),steg,knapp:'secondary',lugn:'quiet'}));
  for(let i=2;i<=antal;i++)setTimeout(()=>{if(screen==='result'&&kropp.isConnected){const li=rapport.children[i-1];kropp.scrollTo({top:Math.max(kropp.scrollTop,li.offsetTop+li.offsetHeight-kropp.offsetTop-kropp.clientHeight),behavior:'smooth'})}},(1.0+i*.32+(i===antal&&r.norrland.length?.8:0))*1000);
}
el('panelContent').addEventListener('click',e=>{
  const id=e.target.closest('button')?.dataset.do;
  if(!id||sparrad())return;
  const commands={menu:main,ova,start:()=>{save('ovat','1');startResa(valdResa)},again:()=>startResa(resa.nr,resa.start),next:()=>{valdResa=kampanj.nr;startResa(kampanj.nr)},resume,help:guide,
    hand:()=>{vanster=!vanster;save('vanster',vanster?'1':'0');document.body.classList.toggle('vanster',vanster);resume()},
    restart:()=>{screen='confirm';modal(Txt('Börja om?'),Txt('<p>Du lämnar den här resan och börjar om den från kartan.</p>'),action('again',Txt('Börja om'),'again','primary')+action('resume',Txt('Fortsätt spela'),null))}};
  commands[id]?.();
});
ui.start.onclick=startaForst;ui.guide.onclick=guide;el('dismiss').onclick=close;ui.pause.onclick=pause;
// ---- Understödet ----
const antalText={hv:R=>sim.o?Txt('{0} pansarskott',R.hvSkott[sim.o.id]||0):'',kj:R=>R.kvar('kj')===1?Txt('1 pluton'):Txt('{0} plutoner',R.kvar('kj')),visby:R=>R.styrkor.visby===1?Txt('1 korvett'):Txt('{0} korvetter',R.styrkor.visby),heli:()=>'',jas:()=>''};
function oppnaBlad(){
  if(!playing||!sim||sim.film||!sim.target)return;
  playing=false;screen='blad';clearControls();sparra();sound.event('klick');
  const s=sim.target,r=rad(sim);
  set(ui.bladrubrik,s.known?Txt('Mål: {0}',s.T.namn):Txt('Mål: okänd kontakt'));
  set(ui.bladrad,Txt('Sekonden: {0}', r.text));
  ui.bladrader.innerHTML=resa.def.stod.map(kind=>{
    const k=kanStod(kind,sim),b=k.ok||k.djup?bedom(kind,sim):null;
    const niva=k.ok?b.niva:'nej',text=k.ok?b.text:k.djup?k.skal:k.skal;
    const n=antalText[kind](resa);
    return '<button class="rad '+niva+(r.kind===kind?' rek':'')+'" data-kind="'+kind+'"'+(k.ok?'':' disabled')+'>'+icon(STOD[kind].bild)+'<span><b>'+STOD[kind].namn+(n?' <i>'+n+'</i>':'')+'</b>'+text+'</span></button>';
  }).join('');
  blad.hidden=false;hud.inert=el('tools').inert=true;if(ovn)ovn.bladOppet();
  if(MUS)(ui.bladrader.querySelector('button:not([disabled])')||ui.bladstang).focus({preventScroll:true});
}
function stangBlad(fortsatt=true){
  blad.hidden=true;hud.inert=el('tools').inert=false;
  if(fortsatt){screen='play';playing=true;previous=performance.now();sparra()}
}
ui.bladrader.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled||sparrad())return;
  stangBlad();
  if(sim.act(b.dataset.kind))updateHUD();
});
ui.bladstang.onclick=()=>{if(!sparrad())stangBlad()};
function act(kind){if(playing&&sim.act(kind))updateHUD()}
tryck(ui.shoot,()=>{if(performance.now()-synligSedan>350){act('torpedo');vib(30)}});
tryck(ui.stod,oppnaBlad);tryck(ui.kartknapp,oppnaKarta);
// ---- Tummen i vattnet ----
function skylt(x,y){
  let best=null,d=1e9;
  for(const h of renderer.hits){
    const dx=Math.abs(x-h.x);
    if(dx<=h.w/2+10&&y>=h.y-h.up&&y<=h.y+h.down&&dx<d){d=dx;best=h}
  }
  return best;
}
function steer(e){
  if(!renderer.cam||!sim?.p)return;
  const box=playfield.getBoundingClientRect(),cam=renderer.cam;
  const x=e.clientX-box.left,y=e.clientY-box.top;
  const m=sim.mark;
  const ring=m&&sim.ammo>0&&Math.hypot(x-cam.X(m.x),y-cam.Y(m.y))<clamp((cam.sx+cam.sy)*14,39,71);
  if(pointer?.ring&&m&&Math.hypot(pointer.x-x,pointer.y-y)<21)return;
  pointer={id:e.pointerId,x,y,ring:!!ring};
}
playfield.addEventListener('pointerdown',e=>{
  if(!playing||sim.film||pointer||e.button!==0)return;
  e.preventDefault();playfield.setPointerCapture(e.pointerId);steer(e);
  const h=pointer&&!pointer.ring&&skylt(pointer.x,pointer.y);
  tapp=h?{s:h.s,t:performance.now(),x:pointer.x,y:pointer.y}:null;
});
playfield.addEventListener('pointermove',e=>{
  if(!playing||pointer?.id!==e.pointerId)return;
  steer(e);
  if(tapp&&Math.hypot(pointer.x-tapp.x,pointer.y-tapp.y)>14)tapp=null;
});
for(const type of ['pointerup','pointercancel','lostpointercapture'])playfield.addEventListener(type,e=>{
  if(pointer?.id!==e.pointerId)return;
  // Ett kort tryck på ett fartyg eller dess skylt väljer det som mål.
  if(type==='pointerup'&&tapp&&playing&&performance.now()-tapp.t<320&&sim.target!==tapp.s){
    const forr=sim.target;sim.valj(tapp.s);
    if(sim.target!==forr){sound.event('klick');vib(15);updateHUD()}
  }
  pointer=null;tapp=null;
});
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  const k=e.code;
  if(k==='Escape'||k==='KeyP'){
    if(!e.repeat){if(screen==='blad')stangBlad();else if(screen==='play'||screen==='karta')pause();else close()}
    e.preventDefault();return;
  }
  if(screen==='karta'&&(k==='Enter'||k==='Space')&&!e.repeat){kartKnapp();e.preventDefault();return}
  if(screen==='karta'&&k==='KeyK'&&resa.mote&&!e.repeat){tillbakaTillMotet();return}
  if(!playing)return;
  if(['Space','KeyE','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyS','KeyA','KeyD'].includes(k))e.preventDefault();
  if(e.repeat||sim.film)return;
  if(k==='Space')act('torpedo');
  else if(k==='KeyE')oppnaBlad();
  else if(k==='KeyK')oppnaKarta();
  else if(k==='KeyT'){
    const l=sim.ships.filter(s=>!s.nere&&!(s.known&&!s.T.fiende)).sort((a,b)=>a.x-b.x);
    if(l.length){sim.valj(l[(l.indexOf(sim.target)+1)%l.length]);updateHUD()}
  }else if(k==='KeyM')toggleAudio();else keys.add(k);
});
document.addEventListener('keyup',e=>keys.delete(e.code));
function input(){
  const cam=renderer.cam,k=(a,b)=>+(keys.has(a)||keys.has(b));
  let x=k('ArrowRight','KeyD')-k('ArrowLeft','KeyA'),y=k('ArrowDown','KeyS')-k('ArrowUp','KeyW');
  let ring=false;
  if(!x&&!y&&pointer&&cam){
    // Ju längre från ubåten tummen ligger, desto mer maskin. Full fart från 70 bildpunkter.
    x=pointer.x-cam.X(sim.p.x);y=pointer.y-cam.Y(sim.p.y);
    if(Math.abs(x)<11)x=0;if(Math.abs(y)<11)y=0;
    x/=70;y/=70;ring=pointer.ring;
  }
  const len=Math.max(1,Math.hypot(x,y));
  return {x:x/len,y:y/len,ring,radius:cam?36/Math.sqrt(cam.ax*cam.ay)+10:36};
}
function updateHUD(){
  const g=sim,f=g.film,s=g.target,R=resa;
  hide(ui.readout,f);hide(ui.progress,f);hide(ui.alert,true);
  const kanSkjuta=!f&&s&&g.ammo>0&&g.chans>0;
  if(kanSkjuta&&ui.shoot.hidden)synligSedan=performance.now();
  hide(ui.shoot,!kanSkjuta);
  const kanStodja=!f&&s&&s.known&&s.T.fiende&&R.def.stod.length>0;
  hide(ui.stod,!kanStodja);hide(ui.kartknapp,f);
  if(f){
    const status=f.kind==='torpedo'?Txt('Torped i vattnet'):{hv:Txt('Hemvärnet öppnar eld'),kj:Txt('Stridsbåten går in'),visby:Txt('Visby öppnar eld'),heli:Txt('Helikoptern är på väg'),jas:Txt('JAS på väg'),hamnd:Txt('Fienden svarar')}[f.kind];
    set(ui.orders,f.impact?'':status||'');return;
  }
  set(ui.meters,Math.round(g.p.y)+' m');set(ui.ammo,String(g.ammo));
  ui.meters.style.color=g.danger?'#ff8b79':'';
  for(let i=0;i<6;i++)cartridge[i].classList.toggle('spent',i>=g.ammo);
  for(let i=0;i<3;i++)plates[i].classList.toggle('spent',i>=g.hp);
  const kvar=g.grupp.eta-R.tid;
  set(ui.goals,g.grupp.fiende||!g.ships.every(x=>x.known)?Txt('{0} om {1}',g.grupp.hamn.namn,timeText(kvar)):Txt('Ingen fiende'));
  ui.progress.classList.toggle('brattom',kvar<30);
  let warn='',val=0;
  if(g.danger){
    val=g.stress;warn=Txt('Stig!  ·  Skrovtryck {0} %', Math.ceil(val*100));
  }else if(g.charge){
    val=1-g.charge.t/Mote.BOMBTID;warn=delta(g.charge,g.p)<44?Txt('Sjunkbomb! Lämna cirkeln'):Txt('Utanför riskområdet');
  }else if(g.exposure>.02){
    val=g.exposure;warn=g.inBeam?Txt('Sonarn ser dig  ·  Sök skydd'):g.sedd?Txt('Periskopet syns  ·  Gå djupare'):Txt('Du skakar av dig förföljaren');
  }
  if(warn){
    hide(ui.alert,false);set(alertText,warn);dangerBar.style.width=(val*100)+'%';
  }
  const r=rad(g);
  if(kanSkjuta){
    const p=Math.round(g.chans*100);
    set(ui.shootText,(s.known?Txt('Avfyra'):Txt('Skjut okänd'))+' · '+p+' %');
    ui.shoot.classList.toggle('osaker',!s.known);ui.shoot.classList.toggle('klar',g.iRing);
  }
  ui.stod.classList.toggle('rek',!!(kanStodja&&r.kind));
  let msg='';
  const active=!!pointer||keys.size>0;
  if(!g.moved&&!active&&g.bannerTime<=0)msg=Txt('Håll tummen i vattnet dit du vill styra.');
  else if(g.danger)msg=Txt('Styr uppåt för att minska trycket.');
  else if(g.charge)msg=Txt('Undvik den röda cirkeln.');
  else if(g.bannerTime>0)msg=g.banner;
  else if(!s)msg=g.fiender.length?'':Txt('Här finns inget mer att göra.');
  else if(g.iRing&&g.ammo>0)msg=(s.known?s.T.namn:Txt('Okänd kontakt'))+'  ·  '+(s.T.snabb?Txt('Skjutklar, men den är snabb.'):Txt('Skjutklar. Säker träff.'));
  else if(g.slow<.8&&g.ammo>0)msg=Txt('Tiden saktar in. Styr in i ringen.');
  else if(g.inBeam&&g.exposure>.24)msg=Txt('Dyk under det röda fältet.');
  else if(g.sedd&&g.exposure>.24)msg=Txt('De ser periskopet. Gå djupare.');
  else if(clearance(g.p.x)-g.p.y<4&&active)msg=Txt('Stig för att komma förbi klippan.');
  else if(!s.known)msg=g.stealth?Txt('Här nere hör vi nästan inget. Stig för att se vad det är.'):s.scan>0?Txt('Sekonden analyserar kontakten …'):Math.abs(s.x-g.p.x)>330?(s.x>g.p.x?Txt('Okänd kontakt åt höger. Gå närmare.'):Txt('Okänd kontakt åt vänster. Gå närmare.')):Txt('Gå närmare eller högre upp för att se vad det är.');
  else msg=Txt('Sekonden: {0}',r.text)+(r.kind&&r.djup?' '+Txt('Stig över skiktet för radio.'):'');
  set(ui.orders,ovn?ovn.hud():msg);
}
// ---- Huvudslingan ----
function stegaSpel(dt){
  const dir=input();styr=(pointer||keys.size)?dir:null;
  for(let v=dt;v>0;v-=1/60){if(ovn)ovn.fore();sim.step(Math.min(v,1/60),dir)}
  if(ovn)ovn.efter(dt);
}
function stegaKarta(dt){
  if(!kui.gar)return;
  const h=resa.steg(dt*TIDSFART);
  if(h==='mote')borjaMote();
  else if(h==='slut')finish();
  else if(h==='framme'){kui.gar=false;kui.besked=Txt('En grupp har nått {0}.', resa.sist.g.hamn.namn);const f=resa.forslag();kui.valt=f||null;resa.mal=null;resa.fas='karta';vib(60)}
}
function draw(now){
  const dt=clamp((now-previous)/1000,0,.22);
  if(dt<.006)return;
  previous=now;clock+=dt;
  if(playing&&screen==='play'){
    if(!TEST)stegaSpel(dt);
    renderer.frame(sim,pointer,dt,styr);
    if(sim.finished)moteSlut();
    else{
      if(!(frame++%2))updateHUD();
      if(!(frame%8))sound.move(sim.p,!sim.film);
    }
  }else if(screen==='karta'&&resa){
    if(!TEST)stegaKarta(dt);
    if(ovn)ovn.efter(dt);
    if(screen==='karta'){karta.rita(resa,kui,clock);if(!(frame++%4))uppdateraPanel()}
  }else if(screen==='home'&&now-lastPaint>33){
    surfaceMenu(menuView,clock);lastPaint=now;
  }
}
// En del inbäddade webbläsare stryper animeringen även medan ett finger ligger på skärmen.
function loop(){
  draw(performance.now());
  requestAnimationFrame(loop);
}
setInterval(()=>{
  if(document.hidden||!(playing||(screen==='karta'&&kui.gar)))return;
  const now=performance.now();
  if(now-previous>54)draw(now);
},46);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){clearControls();if(screen==='play'||screen==='karta'||screen==='blad')pause();sound.pause(true)}
  else{if(screen==='home'||playing)sound.pause(false);if(resa)hallVaken()}
});
window.addEventListener('blur',()=>{clearControls();if(playing&&!TEST)pause()});
window.addEventListener('resize',()=>{clearControls();newView()});
document.fonts.ready.then(()=>{if(screen==='karta'&&resa)karta.rita(resa,kui,clock);else if(sim)renderer.frame(sim,pointer,0,styr)});
// Bakåtgesten på en webbsida ska pausa, inte kasta ut spelaren.
if(window.top===window&&/^https?:$/.test(location.protocol)){
  try{history.pushState({ua:1},'');addEventListener('popstate',()=>{if(resa&&screen!=='home'){history.pushState({ua:1},'');if(screen==='play'||screen==='karta'||screen==='blad')pause()}})}catch{}
}
// För provkörning: window.UA ger tillgång till spelet, och med UA_TEST drivs klockan för hand.
window.UA={
  get resa(){return resa},get sim(){return sim},get screen(){return screen},get kui(){return kui},get kampanj(){return kampanj},
  renderer,karta,start:startResa,ova,get ovn(){return ovn},finish,main,input,
  step(n=1,dt=1/60,inp=null){
    for(let i=0;i<n;i++){
      if(screen==='play'&&playing&&sim){const d=inp||input();styr=(pointer||keys.size||inp)?d:null;if(ovn)ovn.fore();sim.step(dt,d);if(ovn)ovn.efter(dt);if(sim.finished){moteSlut();break}}
      else if(screen==='karta')stegaKarta(dt);
    }
    if(screen==='play'&&sim){renderer.frame(sim,pointer,0,styr);updateHUD()}
    else if(screen==='karta'&&resa){karta.rita(resa,kui,clock);uppdateraPanel()}
  }
};
main();requestAnimationFrame(loop);
})();
