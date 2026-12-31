'use strict';
(()=>{
const el=id=>document.getElementById(id);
const playfield=el('water'),home=el('home'),hud=el('hud'),shade=el('shade');
const renderer=makeRenderer(playfield);
const ui={};for(const id of ['audio','expand','pause','progress','orders','alert','meters','ammo','goals','shoot','backup','assist','readout','footer','start','guide'])ui[id]=el(id);
const keys=new Set();
let sim=null,screen='home',resumePage='home',pointer=null,clock=0,previous=performance.now(),menuView,playing=false,frame=0,lastPaint=0;
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const action=(id,label,pic,style='secondary')=>'<button class="'+style+'" data-do="'+id+'">'+(pic?icon(pic):'')+label+'</button>';
const crest='<div class="crest"><i></i>'+icon('tre')+'<i></i></div>';
const set=(target,str)=>{if(target.textContent!==str)target.textContent=str};
const hide=(target,yes)=>{if(target.hidden!==!!yes)target.hidden=!!yes};
const timeText=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
function newView(){
  menuView=fitCanvas(el('sparkles'));renderer.resize();
  if(sim)renderer.frame(sim,null,0);
  else surfaceMenu(menuView,clock);
}
function get(key){try{return localStorage.getItem('sk2.'+key)}catch{return null}}
function save(key,val){try{localStorage.setItem('sk2.'+key,''+val)}catch{}}
function clearControls(){pointer=null;keys.clear()}
function tool(button,id,str){
  button.querySelector('use').setAttribute('href','#'+id);button.setAttribute('aria-label',str);button.title=str;
}
function toggleAudio(){
  const yes=sound.toggle(!sound.enabled);
  tool(ui.audio,yes?'loud':'muted',yes?'Stäng av ljudet':'Slå på ljudet');
  if(yes)sound.event('ping');
}
const canFull=document.fullscreenEnabled||document.webkitFullscreenEnabled;
ui.expand.hidden=!canFull;
function fullName(){
  const yes=document.fullscreenElement||document.webkitFullscreenElement;
  tool(ui.expand,yes?'mini':'full',yes?'Avsluta helskärm':'Helskärm');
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
function modal(title,body,buttons,closable=false,help=false){
  clearControls();shade.hidden=false;el('dismiss').hidden=!closable;
  const panel=el('panel');panel.className=help?'guide':'';
  el('panelContent').innerHTML=crest+'<h2 id="modalHeading">'+title+'</h2>'+body+'<div class="acts">'+buttons+'</div>';
  panel.scrollTop=0;home.inert=hud.inert=el('tools').inert=true;
  const first=panel.querySelector('button:not([hidden])');if(first)first.focus({preventScroll:true});
}
function hideDialog(){
  shade.hidden=true;home.inert=hud.inert=el('tools').inert=false;
  clearControls();previous=performance.now();
}
function guide(){
  resumePage=screen;screen='guide';playing=false;sound.pause(true);
  const items=[
    ['touch','Styr med tummen','Håll i vattnet dit du vill åka. Dra för att ändra kurs. Släpp för att sakta in.'],
    ['waves','Undvik röd sonar','Gå under sökfältet eller in bakom berget. De ljusa skikten bryter sonarn. Lämna den röda cirkeln om en sjunkbomb faller.'],
    ['target','Identifiera målet','Gå närmare en okänd båt. Besättningen skiljer fiender från egna fartyg och civil trafik.'],
    ['shot','Avfyra i rätt läge','Håll på den gula ringen. Tiden saktar in när du närmar dig. Tryck på Avfyra torped när du är i läge.'],
    ['radio','Spara torpeder','Du har sex torpeder till åtta mål. Gå ovanför det övre språngskiktet för att kalla på Visby, helikoptern eller JAS. Störfartygen och ledningsfartyget kräver torpeder.'],
    ['depth','Håll ett öga på djupet','Under 170 meter börjar skrovet knaka. Stig innan trycket krossar ubåten.']
  ];
  const entries=items.map(([pic,title,desc])=>'<div class="entry">'+icon(pic)+'<p><b>'+title+'</b><br>'+desc+'</p></div>').join('');
  modal('Så spelar du',entries+(matchMedia('(pointer:fine)').matches?'<p class="hint">WASD eller piltangenter styr. Mellanslag skjuter, E kallar på stöd och Esc pausar.</p>':''),action(resumePage==='home'?'start':'resume',resumePage==='home'?'Starta uppdrag':'Fortsätt','play','primary'),true,true);
}
function main(){
  hideDialog();playing=false;sim=null;screen='home';home.hidden=false;hud.hidden=true;ui.pause.hidden=true;sound.pause(false);newView();
}
function start(mode=0,checkpoint=null){
  hideDialog();
  sim=new Patrol((kind,v)=>{sound.event(kind,v);if(['torpedo','jet','heli','visby','crush','sunk'].includes(kind))clearControls()},mode);
  if(checkpoint)sim.resumeFrom(checkpoint);
  screen='play';playing=true;home.hidden=true;hud.hidden=false;ui.pause.hidden=false;
  renderer.clear();renderer.resize();renderer.frame(sim,null,0);
  sound.pause(false);sound.event('start');updateHUD();
}
function pause(){
  if(!sim||sim.finished)return;
  playing=false;screen='pause';sound.pause(true);
  modal('Pausat','<p>Du har slagit ut '+sim.kills+' av '+TOTAL+' fientliga fartyg. '+sim.ammo+' torpeder kvar.</p>',
    action('resume','Fortsätt','play','primary')+action('help','Så spelar du','info')+action('restart','Börja om','again','quiet')+action('menu','Till startskärmen',null,'quiet'),true);
}
function resume(){
  hideDialog();screen='play';playing=true;sound.pause(false);
}
function close(){
  if(screen==='pause')resume();
  else if(screen==='guide')resumePage==='home'?main():pause();
}
function finish(){
  clearControls();playing=false;screen='result';
  const g=sim,win=g.finished==='win';
  let heading,message,actions;
  const stats='<div class="stats"><div><b>'+g.kills+' / '+TOTAL+'</b>Mål</div><div><b>'+g.ammo+'</b>Torpeder kvar</div><div><b>'+timeText(g.elapsed)+'</b>Speltid</div></div>';
  if(win){
    heading='Fri passage';
    const record=Number(get('best'+g.mode))||Infinity;
    if(g.elapsed<record)save('best'+g.mode,g.elapsed);
    message='Blockaden är bruten. Du tog '+(TOTAL-g.support)+' fartyg själv och fick hjälp med '+g.support+'.';
    message+='<br>'+(g.spotted?'Fienden upptäckte dig '+g.spotted+(g.spotted===1?' gång.':' gånger.'):'Du klarade dig helt oupptäckt.');
    message+='</p><p class="hint">'+(g.mode?'Hård patrull':'Öster om Gotland')+' · Bästa tid på enheten '+timeText(Math.min(g.elapsed,record));
    actions=action('again','Spela igen','play','primary')+action(g.mode?'start':'hard',g.mode?'Vanlig patrull':'Hård patrull',null);
  }else{
    heading={empty:'Slut på torpeder',sunk:'Skrovet gav vika',crush:'Krossad av trycket'}[g.finished]||'Patrullen bruten';
    message={empty:'Nästa fartyg kräver en torped. Kalla på understöd när du kan för att spara ammunition.',sunk:'En sjunkbomb slog ut ubåten. Sök skydd under sonarn och lämna den röda cirkeln när du blivit upptäckt.',crush:'Du gick ner till '+Math.round(g.p.y)+' meter. Skrovet börjar ta stryk när du passerar 170 meter. Stig när mätaren blir röd.'}[g.finished];
    const canReturn=g.checkpoint?.kills>0;
    actions=action(canReturn?'retry':'again',canReturn?'Från senaste sektor':'Försök igen','again','primary')+(canReturn?action('again','Börja om',null):'');
  }
  actions+=action('menu','Till startskärmen',null,'quiet');modal(heading,'<p>'+message+'</p>'+stats,actions);
}
el('panelContent').addEventListener('click',e=>{
  const id=e.target.closest('button')?.dataset.do;
  if(!id)return;
  const commands={menu:main,start:()=>start(),again:()=>start(sim?.mode),retry:()=>start(sim.mode,sim.checkpoint),hard:()=>start(1),resume,help:guide,
    restart:()=>{screen='confirm';modal('Börja om?','<p>Du lämnar den här patrullen och börjar om med sex torpeder.</p>',action('again','Börja om','again','primary')+action('resume','Fortsätt spela',null))}};
  commands[id]?.();
});
ui.start.onclick=()=>start();ui.guide.onclick=guide;el('dismiss').onclick=close;ui.pause.onclick=pause;
function act(kind){if(playing&&sim.act(kind))updateHUD()}
ui.shoot.onclick=()=>act('torpedo');ui.backup.onclick=()=>act('backup');
function steer(e){
  if(!renderer.cam||!sim?.p)return;
  const box=playfield.getBoundingClientRect(),cam=renderer.cam;
  const x=e.clientX-box.left,y=e.clientY-box.top;
  const m=sim.mark;
  const ring=m&&Math.hypot(x-cam.X(m.x),y-cam.Y(m.y))<clamp((cam.sx+cam.sy)*14,39,71);
  if(pointer?.ring&&m&&Math.hypot(pointer.x-x,pointer.y-y)<21)return;
  pointer={id:e.pointerId,x,y,ring:!!ring};
}
playfield.addEventListener('pointerdown',e=>{
  if(!playing||sim.film||pointer||e.button!==0)return;
  e.preventDefault();playfield.setPointerCapture(e.pointerId);steer(e);
});
playfield.addEventListener('pointermove',e=>{if(playing&&pointer?.id===e.pointerId)steer(e)});
for(const type of ['pointerup','pointercancel','lostpointercapture'])playfield.addEventListener(type,e=>{if(pointer?.id===e.pointerId)pointer=null});
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  const k=e.code;
  if(k==='Escape'||k==='KeyP'){if(!e.repeat){if(playing)pause();else close()}e.preventDefault();return}
  if(!playing)return;
  if(['Space','KeyE','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyS','KeyA','KeyD'].includes(k))e.preventDefault();
  if(e.repeat||sim.film)return;
  if(k==='Space')act('torpedo');
  else if(k==='KeyE')act('backup');else if(k==='KeyM')toggleAudio();else keys.add(k);
});
document.addEventListener('keyup',e=>keys.delete(e.code));
function input(){
  const cam=renderer.cam,k=(a,b)=>+(keys.has(a)||keys.has(b));
  let x=k('ArrowRight','KeyD')-k('ArrowLeft','KeyA'),y=k('ArrowDown','KeyS')-k('ArrowUp','KeyW');
  let ring=false;
  if(!x&&!y&&pointer){
    x=pointer.x-cam.X(sim.p.x);y=pointer.y-cam.Y(sim.p.y);
    if(Math.abs(x)<11)x=0;if(Math.abs(y)<11)y=0;
    x/=cam.ax;y/=cam.ay;ring=pointer.ring;
  }
  const len=Math.max(1,Math.hypot(x,y));
  return {x:x/len,y:y/len,ring,radius:36/Math.sqrt(cam.ax*cam.ay)+10};
}
function updateHUD(){
  const g=sim,f=g.film,s=g.target;
  hide(ui.readout,f);hide(ui.progress,f);hide(ui.alert,true);
  hide(ui.shoot,!g.ready);hide(ui.backup,!g.canAssist);
  if(f){
    const status=f.kind==='torpedo'?'Torped i vattnet':assistance[f.kind]?.status;
    set(ui.orders,f.impact?'':status||'');return;
  }
  if(!s)return;
  set(ui.meters,Math.round(g.p.y)+' m');set(ui.ammo,String(g.ammo));
  ui.meters.style.color=g.danger?'#ff8b79':'';
  for(let i=0;i<6;i++)cartridge[i].classList.toggle('spent',i>=g.ammo);
  for(let i=0;i<3;i++)plates[i].classList.toggle('spent',i>=g.hp);
  set(ui.goals,'Mål '+g.kills+' / '+TOTAL);
  let warn='',val=0;
  if(g.danger){
    val=g.stress;warn='Stig!  ·  Skrovtryck '+Math.ceil(val*100)+' %';
  }else if(g.charge){
    val=1-g.charge.t/2.65;warn=delta(g.charge,g.p)<44?'Sjunkbomb! Lämna cirkeln':'Utanför riskområdet';
  }else if(g.exposure>.02){
    val=g.exposure;warn=g.inBeam?'Sonarn ser dig  ·  Sök skydd':'Du skakar av dig förföljaren';
  }
  if(warn){
    hide(ui.alert,false);set(alertText,warn);dangerBar.style.width=(val*100)+'%';
  }
  if(g.canAssist)set(ui.assist,assistance[s.aid].option);
  let msg='';
  const active=!!pointer||keys.size>0;
  if(!g.moved&&!active)msg=g.mark?'Håll på den gula ringen för att styra dit.':'Håll i vattnet dit du vill styra ubåten.';
  else if(g.danger)msg='Styr uppåt för att minska trycket.';
  else if(g.charge)msg='Undvik den röda cirkeln.';
  else if(g.ready)msg=g.canAssist?'Välj torped eller understöd.':g.supportInRange?'Skjut eller stig över språngskiktet för understöd.':s.name+'  ·  Klart för avfyrning';
  else if(g.supportInRange&&!g.canAssist&&!g.ammo)msg='Stig över språngskiktet för att få understöd.';
  else if(g.mark&&g.slow<.8)msg='Tiden saktar in. Styr in i ringen.';
  else if(g.inBeam&&g.exposure>.24)msg='Dyk under det röda fältet.';
  else if(clearance(g.p.x)-g.p.y<4&&active)msg='Stig för att komma förbi klippan.';
  else if(g.supportInRange&&!g.canAssist)msg='Stig över språngskiktet för radiokontakt med '+assistance[s.aid].name+'.';
  else if(g.mark&&g.p.x>g.mark.x+24)msg='Skjutläget ligger till vänster.';
  else if(g.canAssist)msg=s.name+'  ·  Spara en torped med understöd.';
  else if(g.mark)msg=g.kills===0?'Håll på den gula ringen för att komma i skjutläge.':'Styr in i den gula ringen.';
  else if(g.bannerTime>0)msg=g.banner;
  else if(s.scan>0&&Math.hypot(s.x-g.p.x,g.p.y*.54)>175)msg='Gå närmare för att identifiera kontakten.';
  else if(s.scan>0)msg='Besättningen analyserar kontakten …';
  else if(g.p.x<s.x)msg='Fortsätt åt höger för att hitta nästa fartyg.';
  else msg='Sök nästa kontakt till vänster.';
  set(ui.orders,msg);
}
function draw(now){
  const dt=clamp((now-previous)/1000,0,.22);
  if(dt<.006)return;
  previous=now;clock+=dt;
  if(playing){
    const dir=input();
    for(let v=dt;v>0;v-=1/60)sim.step(Math.min(v,1/60),dir);
    renderer.frame(sim,pointer,dt);
    if(sim.finished)finish();
    else{
      if(!(frame++%2))updateHUD();
      if(!(frame%8))sound.move(sim.p,!sim.film);
    }
  }else if(screen==='home'&&now-lastPaint>33){
    surfaceMenu(menuView,clock);lastPaint=now;
  }
}
// Some embedded browsers throttle animation callbacks even while an input is being held.
function loop(){
  draw(performance.now());
  requestAnimationFrame(loop);
}
setInterval(()=>{
  if(!playing||document.hidden)return;
  const now=performance.now();
  if(now-previous>54)draw(now);
},46);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){clearControls();if(playing)pause();sound.pause(true)}
  else if(screen==='home'||playing)sound.pause(false);
});
window.addEventListener('blur',()=>{clearControls();if(playing)pause()});
window.addEventListener('resize',()=>{clearControls();newView()});
document.fonts.ready.then(()=>{if(sim)renderer.frame(sim,pointer,0)});
newView();requestAnimationFrame(loop);
})();
