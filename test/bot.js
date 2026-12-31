// En robot som spelar en hel resa. Används för att kontrollera att resorna går att klara och ungefär hur lång tid de tar.
// node test/bot.js            alla resor med alla tre sätten att spela
require('./ladda.js');

// klok: ser efter vad som verkligen finns i gruppen.  lydig: gör som sekonden säger.  torped: skjuter bara torpeder.
function mote(R,m,satt,logg){
  const dt=1/60;let t=0,vantan=0;
  while(!m.finished&&t<400){
    t+=dt;
    const s=m.target,p=m.p;
    let inp={x:0,y:0,ring:false,radius:36};
    const upp=()=>{inp.y=p.y>layer(p.x)-14?-1:0};
    if(m.charge){inp.x=p.x<=m.charge.x?-1:1;inp.y=.4}
    else if(!s){inp.x=.3}
    else if(!s.known){
      const dx=s.x-p.x;inp.x=Math.abs(dx)>150?Math.sign(dx):0;inp.y=p.y>50?-1:p.y<40?.5:0;
    }else{
      let val=null;
      if(satt==='lydig'){const r=rad(m);if(r.kind)val=r.kind}
      else if(satt==='klok'){
        // identifiera hela gruppen först om något är okänt
        const okand=m.ships.find(f=>!f.nere&&!f.known);
        for(const kind of ['hv','kj','visby','heli']){
          const k=kanStod(kind,m);if(!k.ok&&!k.djup)continue;
          const u=utfall(kind,s,m.grupp,R);
          if(u.ok&&!u.av&&!(kind==='heli'&&R.larm<1&&m.ammo>2)){val=kind;break}
        }
        if(!val&&okand&&Math.abs(okand.x-p.x)<400&&vantan<25){vantan+=dt;const dx=okand.x-p.x;inp.x=Math.abs(dx)>150?Math.sign(dx):0;inp.y=p.y>50?-1:0;m.step(dt,inp);continue}
        if(!val&&(m.ammo===0||(s.T.vapen>=2&&m.ammo<=1))&&kanStod('jas',m).ok!==undefined){const k=kanStod('jas',m);if(k.ok||k.djup)val='jas'}
      }
      if(val){
        const k=kanStod(val,m);
        if(k.ok){if(m.act(val))logg.push(val+':'+s.T.id)}
        else if(k.djup)upp();
        else val=null;
      }
      if(!val){
        if(m.ammo>0){
          inp.ring=true;
          if(m.iRing&&Math.hypot(p.vx,p.vy)<14){if(m.act('torpedo'))logg.push('torped:'+s.T.id)}
        }else{upp()}
      }
    }
    m.step(dt,inp);
  }
  return t;
}
function spela(nr,satt,oar){
  const R=new Resa(nr);if(oar)R.valjOar(oar);
  R.fas='karta';const logg=[];let verklig=0,varv=0;
  while(!R.slut&&varv++<40){
    const f=R.forslag();if(!f)break;
    R.gaTill(f.x,f.y,f.g);
    let h=null,n=0;
    while(!(h=R.steg(.25))&&n++<4000);
    verklig+=n*.25/14;
    if(h==='mote'){
      const m=R.mote,namn=m.grupp.vag.hamn;
      const t=mote(R,m,satt,logg);verklig+=t+6;
      logg.push('['+namn+' '+m.finished+' t='+Math.round(R.tid)+']');
      if(['sunk','crush','civil','egen'].includes(m.finished)){R.fel=m.finished;break}
      R.lamna();
    }
  }
  const r=R.resultat();
  return {nr,satt,kronor:r.kronor,hejdade:r.hejdade+'/'+r.fiender,framme:r.framme,torp:r.torpeder,hp:R.hp,forl:r.forluster.length,norr:r.norrland.length,fel:R.fel||'',min:(verklig/60).toFixed(1),logg:logg.join(' ')};
}
if(require.main===module){
  for(let nr=1;nr<=5;nr++)for(const satt of ['klok','lydig','torped']){
    const r=spela(nr,satt);console.log(JSON.stringify(r));
  }
}
module.exports={spela,mote};
