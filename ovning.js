'use strict';
// Övningen: sex små steg där man får känna på ubåten innan det gäller. Ingen klocka går och ingen skjuter.
// game.js startar den (ova), och den ersätter bara orden längst ner, visar en tumme i vattnet och gömmer de knappar som inte har förklarats än.
function makeOvning(o){
  const el=id=>document.getElementById(id),{resa:R,kui,renderer,karta}=o;
  const TID=150,tumme=el('tumme'),rad=el('ovrad');
  let m=null,nr=0,paus=0,berom='',start=0,ute=0;
  const kam=()=>renderer.cam,X=x=>kam().X(x),Y=y=>kam().Y(y);
  // Tummen visas alltid i vattnet: mellan prickarna högst upp och orden längst ner.
  const ivatten=(x,y)=>{const s=el('stage').getBoundingClientRect(),f=el('footer').offsetHeight;return {x:clamp(x,44,s.width-44),y:clamp(y,126,s.height-f-52)}};
  const vid=(dx,dy)=>ivatten(X(m.p.x)+dx,Y(m.p.y)+dy);
  const STEG=[
    {text:()=>Txt('Håll tummen i vattnet till höger om ubåten.'),
      tumme:()=>vid(120,0),klar:()=>m.p.x-start>34,berom:Txt('Hon är tung. Släpper du glider hon vidare.')},
    {text:()=>Txt('Dyk. Håll tummen under ubåten tills hon är under språngskiktet.'),
      tumme:()=>vid(26,130),klar:()=>m.stealth>0,berom:Txt('Här nere studsar sonaren mot skiktet. Du är gömd.')},
    {text:()=>m.stealth?Txt('Men nu är du nästan blind. Stig igen.'):Txt('Gå närmare det grå fartyget, så ser du vad det är.'),
      tumme:()=>m.stealth?vid(20,-130):vid(120,-16),klar:()=>m.ships[0].known,berom:Txt('En patrullbåt! Den är liten. Spara torpeden.')},
    {text:()=>m.stealth?Txt('Radion når inte ner hit. Stig över skiktet.'):Txt('Låt hemvärnet på ön ta den. Tryck på Understöd.'),
      tumme:()=>m.stealth?vid(20,-130):null,peka:()=>m.stealth?null:'stod',klar:()=>!!m.ships[0].nere,berom:Txt('Så gör man. En torped sparad.')},
    {text:()=>m.iRing?Txt('Säker träff. Tryck på Avfyra.'):Txt('Trupptransporten tar du själv. Håll tummen på den gula ringen.'),
      tumme:()=>{if(m.iRing||!m.mark)return null;return ivatten(X(m.mark.x),Y(m.mark.y))},
      peka:()=>m.iRing?'shoot':null,klar:()=>!!m.ships[1].nere,berom:Txt('Träff!')},
    {text:()=>'',klar:()=>false}
  ];
  const steg=()=>STEG[nr];
  function prickar(){el('ovprickar').innerHTML=STEG.map((_,i)=>'<i class="'+(i<nr?'klar':i===nr?'nu':'')+'"></i>').join('')}
  function peka(id){for(const b of ['stod','shoot','kga'])el(b).classList.toggle('peka',b===id)}
  function visaTumme(p){
    tumme.hidden=!p;if(!p)return;
    tumme.style.transform='translate('+p.x.toFixed(1)+'px,'+p.y.toFixed(1)+'px)';tumme.classList.toggle('svag',ute<1.6&&o.halls());
  }
  prickar();rad.hidden=false;document.body.classList.add('ovar');
  return {
    get steg(){return nr+1},
    // Mötet ställs i ordning: fartygen ligger stilla och nära, och ön med hemvärnet ligger mitt emot.
    borja(sim){
      m=sim;R.tid=TID;R.flytta();m.fart=0;m.ships[0].x0=m.ox+300;m.ships[1].x0=m.ox+520;
      for(const s of m.ships){s.skymd=true;s.scan=0;s.known=false}
      m.p.x=m.ox;m.p.y=58;start=m.p.x;m.oX=m.ox+440;m.banner='';m.bannerTime=0;m.sel=m.ships[0];
      // Den gula ringen kommer först när den ska användas.
      const nytt=m.refresh;m.refresh=function(){nytt.call(m);if(nr<4)m.mark=null};m.refresh();
    },
    // Före varje tidssteg: klockan står, ingen ser ubåten, och skrovet håller.
    fore(){
      R.tid=TID;m.grace=99;m.stress=0;m.exposure=0;
      if(nr<2)for(const s of m.ships)s.scan=0;
      else if(nr<3){m.ships[1].scan=0;m.ships[1].known=false}
    },
    efter(dt){
      if(!m)return;R.tid=TID;
      ute=o.halls()?ute+dt:0;
      if(paus>0){paus-=dt;if(paus<=0){berom='';ute=0}}
      if(nr<5&&!m.film&&steg().klar()){
        berom=steg().berom;paus=nr===0?2.1:2.4;nr++;ute=0;prickar();o.nytt();
        if(nr===3)for(const s of m.ships){s.skymd=false;s.known=true;s.scan=1}
        if(nr===4)m.valj(m.ships[1]);
        if(nr===1)start=m.p.x;
      }
      if(o.skarm()==='karta'){
        const k=R.trodd(R.grupper[1]),b=el('sjokort');
        peka(kui.valt&&kui.valt.g?'kga':null);
        visaTumme(kui.valt&&kui.valt.g?null:{x:b.offsetLeft+karta.X(k.x),y:b.offsetTop+karta.Y(k.y)});
      }
    },
    // Orden längst ner i vattnet, och vilka knappar som syns
    hud(){
      el('progress').hidden=true;el('kartknapp').hidden=true;el('alert').hidden=true;
      if(m.film){visaTumme(null);peka(null);return el('orders').textContent}
      if(nr!==3||paus>0||m.stealth)el('stod').hidden=true;
      if(nr!==4||paus>0||!m.iRing)el('shoot').hidden=true;
      if(paus>0||nr>4){visaTumme(null);peka(null);return berom}
      const s=steg();visaTumme(s.tumme&&s.tumme());peka(s.peka?s.peka():null);return s.text();
    },
    bladOppet(){
      visaTumme(null);peka(null);el('bladrad').textContent=Txt('Tiden står stilla medan du väljer. Tryck på Hemvärnet.');
      const b=el('bladrader').querySelector('[data-kind=hv]');if(b)b.classList.add('peka');
    },
    karttext(){
      if(nr<5)return '';
      if(kui.valt&&kui.valt.g)return Txt('Bra. Tryck på Gå hit, så går ubåten dit.');
      return (kui.valt?Txt('Där är bara vatten.')+' ':'')+Txt('Också här står tiden stilla. Nästa grupp är på väg mot land. Tryck på den.');
    },
    gaHit(){o.klar()},
    bort(){rad.hidden=true;tumme.hidden=true;peka(null);el('progress').hidden=false;document.body.classList.remove('ovar')}
  };
}
