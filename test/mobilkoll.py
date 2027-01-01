# Mäter knappar och text på varje skärm i spelet.   python3 test/mobilkoll.py BREDD HÖJD
# Krav (från mobilexperten): allt man trycker på minst 48 × 48, minst 6 emellan, text minst 16, inget utanför skärmen,
# och den viktigaste knappen ska synas utan att man bläddrar.
import sys
from spel import *
W, H = int(sys.argv[1]), int(sys.argv[2])
p, b, pg = spel(W, H); F = Fingrar(pg); J = pg.evaluate; fynd = []
MAT = """(()=>{
  const syns=e=>{if(e.closest('[hidden],[inert]'))return false;const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.opacity>.05};
  const ut=[],kn=[...document.querySelectorAll('button')].filter(e=>syns(e)&&!e.disabled);
  const R=kn.map(e=>e.getBoundingClientRect());
  // Det som är bortrullat i en rullande ruta går inte att trycka på, så där räknas bara den synliga delen.
  const K=kn.map((e,i)=>{const k=e.closest('.kropp');if(!k)return R[i];const q=k.getBoundingClientRect(),r=R[i],top=Math.max(r.top,q.top),bottom=Math.min(r.bottom,q.bottom);return bottom-top>1?{left:r.left,right:r.right,top,bottom}:null});
  kn.forEach((e,i)=>{const r=R[i],namn=e.id||e.dataset.do||e.dataset.kind||e.dataset.nr||e.className;
    if(r.width<47.5||r.height<47.5)ut.push('liten knapp '+namn+' '+Math.round(r.width)+'×'+Math.round(r.height));
    if(e.scrollWidth>e.clientWidth+1)ut.push('texten får inte plats '+namn+': '+e.textContent.trim().slice(0,40));
    const rulla=e.closest('.kropp');
    if(!rulla&&(r.left<-1||r.top<-1||r.right>innerWidth+1||r.bottom>innerHeight+1))ut.push('knapp utanför skärmen '+namn);
    for(let j=i+1;j<kn.length;j++){const a=K[i],q=K[j];if(!a||!q)continue;const dx=Math.max(q.left-a.right,a.left-q.right),dy=Math.max(q.top-a.bottom,a.top-q.bottom);
      if(e.contains(kn[j])||kn[j].contains(e))continue;
      if(dx<0&&dy<0)ut.push('knappar på varandra '+namn+' / '+(kn[j].id||kn[j].dataset.do||kn[j].className));
      else if(Math.max(dx,dy)<5.5)ut.push('trångt '+namn+' / '+(kn[j].id||kn[j].dataset.do||kn[j].className)+' '+Math.round(Math.max(dx,dy)))}});
  const w=document.createTreeWalker(document.getElementById('stage'),NodeFilter.SHOW_TEXT);let n;const sedda=new Set();
  while(n=w.nextNode()){const e=n.parentElement;if(!n.textContent.trim()||sedda.has(e)||!syns(e))continue;sedda.add(e);
    const f=parseFloat(getComputedStyle(e).fontSize);if(f<15.5)ut.push('liten text '+f+' px: '+n.textContent.trim().slice(0,24))}
  return ut})()"""
def mat(namn, viktig=None):
    pg.wait_for_timeout(150)
    for f in J(MAT): fynd.append(namn + ': ' + f)
    if viktig:
        r = J(f"(()=>{{const e=document.querySelector('{viktig}');if(!e)return null;const r=e.getBoundingClientRect();return [r.top,r.bottom,innerHeight]}})()")
        if not r or r[0] < 0 or r[1] > r[2]: fynd.append(namn + ': viktigaste knappen syns inte ' + viktig)
    print('mätt', namn)

mat('start', '#start')
J("UA.ova()"); pg.wait_for_timeout(500); J("UA.step(2)"); mat('övningen')
F.tryck('#pause', 560); mat('paus i övningen', '#panelContent .acts .primary'); F.tryck('#panelContent [data-do=menu]', 560)
F.tryck('#guide', 560); mat('hjälp', '#panelContent .acts .primary'); F.tryck('#dismiss', 560)
J("UA.start(5)"); pg.wait_for_timeout(600); mat('val av öar', '#kga')
J("(()=>{const R=UA.resa;R.fas='karta';R.tid=R.grupper[1].eta*.45;R.flytta();const g=R.grupper[1];R.sub.x=g.pos.x;R.sub.y=g.pos.y;UA.kui.gar=true})()")
J("UA.step(1,1/30)"); pg.wait_for_timeout(600)
J("(()=>{const m=UA.sim;for(const s of m.ships){s.known=true;s.scan=1}m.valj(m.ships[1]);m.refresh();m.p.x=m.mark.x;m.p.y=Math.min(m.mark.y,layer(m.mark.x)-6);m.grace=99})()"); J("UA.step(3)")
mat('mötet med alla knappar', '#shoot')
# varningen och ordern samtidigt
J("UA.sim.exposure=.6;UA.sim.inBeam=true;UA.step(1)"); mat('mötet under sonar')
J("UA.sim.exposure=0;UA.sim.grace=99;UA.sim.p.y=50;UA.step(2)")
F.tryck('#stod', 560); mat('understödet', '#bladstang'); F.tryck('#bladstang', 560)
F.tryck('#kartknapp', 560); mat('kartan mitt i mötet', '#kga'); F.tryck('#kga', 560)
F.tryck('#pause', 560); mat('paus', '#panelContent .acts .primary'); F.tryck('#panelContent [data-do=resume]', 560)
J("(()=>{const R=UA.resa;R.forluster.push('HMS Karlstad','Hemvärnsgruppen på Ytterholmen');R.norrland.push(NORRLAND[0]);let i=0;for(const g of R.grupper)for(const f of g.fartyg)if(f.T.fiende&&!f.nere){f.nere=['sänkt','sänkt','bordad','stoppad','sänkt','framme'][i++%6]}UA.finish()})()")
pg.wait_for_timeout(700); mat('slutrapport', '#panelContent .acts .primary')
print()
for f in fynd: print('  ' + f)
print(f'{W}×{H}: {len(fynd)} fynd')
b.close(); p.stop(); sys.exit(1 if fynd else 0)
