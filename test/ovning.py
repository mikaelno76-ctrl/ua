# Spelar övningen med fingrarna precis där tummen på skärmen visar.   python3 test/ovning.py BREDD HÖJD
# Klarar man den så, utan att veta något annat, är den begriplig. UA_BILDER=1 sparar en bild per steg.
import sys, os
from spel import *
W, H = int(sys.argv[1]), int(sys.argv[2])
p, b, pg = spel(W, H); F = Fingrar(pg); J = pg.evaluate; fel = []; n = 0
def koll(namn, ok, v=''):
    print(('ok   ' if ok else 'FEL  ') + namn, v)
    if not ok: fel.append(namn)
def steg(n=12): J(f"UA.step({n},1/60)")
def bild(namn):
    if os.environ.get('UA_BILDER'): pg.screenshot(path=f"{os.environ.get('UT','.')}/ovning-{os.environ.get('SPRAK','sv')[:2]}-{W}x{H}-{namn}.jpg", type='jpeg', quality=82)
SYNS = "(()=>{const t=document.getElementById('tumme');if(t.hidden)return null;const m=new DOMMatrix(getComputedStyle(t).transform);return [m.e,m.f]})()"
PEKA = "(()=>{const e=document.querySelector('.peka:not([hidden])');if(!e||e.closest('[hidden]'))return null;const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,e.id||e.dataset.kind]})()"
TEXT = "document.getElementById(UA.screen==='karta'?'ktext':'orders').textContent"
def utanfor():
    return J("""[...document.querySelectorAll('#orders,#ovrad,#ovhoppa,#choices button,#ktext,#kga')].filter(e=>!e.closest('[hidden]')).filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.left<-1||r.right>innerWidth+1||r.bottom>innerHeight+1||e.scrollWidth>e.clientWidth+1)}).map(e=>(e.id||e.className)+' '+e.textContent.slice(0,30))""")
F.tryck('#ova'); koll('övningen börjar direkt i vattnet', J("UA.screen") == 'play' and J("UA.ovn.steg") == 1)
steg(3); nr = 0; sek = 0; trangt = set()
while J("!!UA.ovn") and sek < 240:
    s = J("UA.ovn.steg")
    if s != nr: nr = s; print('steg', s, f'efter {sek:.0f} s:', J(TEXT)); steg(2); bild(f'{s}a')
    trangt |= set(utanfor())
    pk = J(PEKA); t = J(SYNS)
    if J("UA.screen") == 'blad':
        bild('4b'); pg.wait_for_timeout(450); F.ner(1, pk[0], pk[1]); F.upp(1); pg.wait_for_timeout(60); steg(3); sek += 1; continue
    if pk:
        bild(f'{s}b'); pg.wait_for_timeout(450); F.ner(1, pk[0], pk[1]); F.upp(1); pg.wait_for_timeout(450); steg(3); sek += 1; continue
    if t and J("UA.screen") == 'karta':
        bild('6a'); pg.wait_for_timeout(450); F.ner(1, *t); F.upp(1); pg.wait_for_timeout(60); steg(8); sek += 1; continue
    if t: F.ner(1, *t); steg(24); F.upp(1); sek += .4
    else: steg(24); sek += .4
koll('alla sex stegen gick att klara genom att följa tummen', nr == 6 and J("!UA.ovn"), f'{sek:.0f} sekunder av speltid')
koll('ingenting hamnade utanför eller blev trångt', not trangt, sorted(trangt))
bild('7'); pg.wait_for_timeout(500)
koll('övningen minns att den är gjord', J("localStorage.getItem('ua.ovat')") == '1')
F.tryck('#panelContent [data-do=start]'); koll('Starta uppdrag leder till första resan', J("UA.screen") == 'karta' and J("UA.resa.nr") == 1)
koll('tumme och prickar är borta', J("document.getElementById('tumme').hidden&&document.getElementById('ovrad').hidden"))
J("UA.ova()"); pg.wait_for_timeout(500); steg(2); F.tryck('#ovhoppa'); koll('Hoppa över leder rakt till första resan', J("UA.resa.nr") == 1 and J("UA.screen") == 'karta' and J("!UA.ovn"))
J("UA.ova()"); pg.wait_for_timeout(500); steg(2); F.tryck('#pause'); koll('paus går', J("UA.screen") == 'pause'); F.tryck('#panelContent [data-do=menu]'); koll('och ut till startskärmen', J("UA.screen") == 'home' and J("!UA.ovn"))
print('\n' + ('allt gick bra' if not fel else 'FEL: ' + ', '.join(fel))); b.close(); p.stop(); sys.exit(1 if fel else 0)
