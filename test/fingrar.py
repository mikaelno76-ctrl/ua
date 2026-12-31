# Spelar med riktiga fingertryck, också två fingrar samtidigt.   python3 test/fingrar.py BREDD HÖJD
import sys
from spel import *
W, H = int(sys.argv[1]), int(sys.argv[2])
p, b, pg = spel(W, H); F = Fingrar(pg); J = pg.evaluate; fel = []
def koll(namn, ok, v=''):
    print(('ok   ' if ok else 'FEL  ') + namn, v if v != '' else '')
    if not ok: fel.append(namn)
def steg(n=30, dt='1/60'): J(f"UA.step({n},{dt})")
import os
def bild(namn):
    # Sätt UA_BILDER=1 för att spara skärmbilder från provet.
    if os.environ.get('UA_BILDER'): pg.screenshot(path=f'fingrar-{W}x{H}-{namn}.jpg', type='jpeg', quality=82)
S = 'UA.sim'; R = 'UA.resa'
def sub(): return J("[UA.renderer.cam.X(UA.sim.p.x),UA.renderer.cam.Y(UA.sim.p.y)]")
def lugn(): J("UA.sim.grace=99;UA.sim.exposure=0;UA.sim.charge=null")

# ---- start och val av öar ----
F.tryck('#start'); koll('resan börjar på kartan', J("UA.screen") == 'karta' and J(R + ".fas") == 'val')
fore = J(R + ".hv.join()")
q = J("(()=>{const o=OAR.find(o=>!UA.resa.hv.includes(o.id));return [UA.karta.X(o.x),UA.karta.Y(o.y),o.id]})()")
box = pg.locator('#sjokort').bounding_box()
F.ner(1, box['x'] + q[0] + 9, box['y'] + q[1] - 7); F.upp(1); pg.wait_for_timeout(60)
koll('ett tryck nära en ö flyttar en hemvärnsgrupp dit', q[2] in J(R + ".hv"), J(R + ".hv.join()"))
J(f"UA.resa.valjOar('{fore}'.split(','))")
bild('1-oar')
F.tryck('#kga'); koll('Kör skickar ubåten', J("UA.kui.gar") and J(R + ".fas") in ('fard', 'lur'))
n = 0
while J("UA.screen") == 'karta' and n < 300: steg(10, '1/30'); n += 1
koll('ubåten möter en grupp', J("UA.screen") == 'play', f"efter {round(J(R + '.tid'))} s på klockan")
pg.wait_for_timeout(500); steg(2)

# ---- tummen i vattnet ----
x, y = sub(); x0 = J(S + ".p.x")
F.ner(1, x + 130, y); steg(90)
koll('tummen till höger ger fart framåt', J(S + ".p.vx") > 8, round(J(S + ".p.vx"), 1))
koll('kurslinjen ritas', J("UA.sim.bana(UA.input()).length") > 5)
F.dra(1, x + 130, y + 130); steg(80)
koll('dra tummen neråt och ubåten dyker', J(S + ".p.vy") > 3, round(J(S + ".p.vy"), 1))
F.upp(1); steg(40)
koll('släpper man glider den vidare', J(S + ".p.vx") > 3, round(J(S + ".p.vx"), 1))
x, y = sub(); F.ner(1, max(14, x - 95), y); steg(45)
koll('tummen bakom: skrovet börjar svänga runt', -1 < J(S + ".p.face") < 1, round(J(S + ".p.face"), 2))
steg(260); koll('och går sedan åt andra hållet', J(S + ".p.face") == -1 and J(S + ".p.vx") < -5, round(J(S + ".p.vx"), 1))
F.upp(1); steg(2); x, y = sub(); F.ner(1, min(W - 14, x + 95), y - 40); steg(420); F.upp(1); lugn()
koll('tillbaka åt höger', J(S + ".p.face") == 1, round(J(S + ".p.vx"), 1))

# ---- identifiera och välja mål ----
J("for(const s of UA.sim.ships)if(!s.skymd){s.known=true;s.scan=1}")
# ställ ubåten så att två fartyg syns samtidigt
J("(()=>{const m=UA.sim;m.p.x=m.ships[1].x-205;m.p.y=60;m.p.vx=m.p.vy=0})()"); steg(3)
mal = J(S + ".target.nr")
h = J("UA.renderer.hits.filter(h=>h.s!==UA.sim.target&&h.s.T.fiende).map(h=>[h.x,h.y,h.s.nr])")
if h:
    F.ner(1, h[0][0], h[0][1] + 3); F.upp(1); pg.wait_for_timeout(40); steg(2)
    koll('ett kort tryck på ett fartyg väljer det som mål', J(S + ".target.nr") == h[0][2], [mal, J(S + ".target.nr")])
else: koll('något annat fartyg syns att trycka på', False)
J("UA.sim.valj(UA.sim.ships[0])"); steg(2); lugn()

# ---- håll på ringen, och skjut med den andra tummen ----
n = 0
while not J(S + ".iRing") and n < 60:
    m = J("[UA.renderer.cam.X(UA.sim.mark.x),UA.renderer.cam.Y(UA.sim.mark.y)]")
    if not (0 < m[0] < W and 60 < m[1] < H - 150):
        x, y = sub(); F.ner(1, x + 140 if m[0] > x else x - 140, y + (40 if m[1] > y else -40)); steg(40); F.upp(1)
    else:
        F.ner(1, m[0], m[1]); koll('fingret på ringen känns igen', J("UA.input().ring")) if n == 0 or not J(S + ".iRing") and False else None
        steg(60)
        if J(S + ".iRing"): break
        F.upp(1)
    lugn(); n += 1
koll('håller man på ringen går ubåten dit', J(S + ".iRing"), f"träffchans {round(J(S + '.chans') * 100)} %")
bild('2-ring')
koll('Avfyra syns med träffchansen', not J("document.getElementById('shoot').hidden") and '100' in J("document.getElementById('shootText').textContent"), J("document.getElementById('shootText').textContent"))
if not F.P: m = J("[UA.renderer.cam.X(UA.sim.mark.x),UA.renderer.cam.Y(UA.sim.mark.y)]"); F.ner(1, m[0], m[1])
pg.wait_for_timeout(400)
F.ner(2, *F.mitt('#shoot')); F.upp(2)
koll('Avfyra med andra tummen medan den första ligger kvar', J(S + ".film&&UA.sim.film.kind") == 'torpedo')
F.upp(1); steg(500)
koll('torpeden sänker målet', J("UA.sim.ships[0].nere") == 'sänkt', J(S + ".banner"))

# ---- understödet ----
lugn(); x, y = sub()
if J(S + ".stealth") != 0: F.ner(1, x, y - 150); steg(200); F.upp(1); lugn()
steg(2)
koll('Understöd syns', not J("document.getElementById('stod').hidden"))
F.tryck('#stod', 560)
koll('bladet öppnas och tiden står stilla', J("UA.screen") == 'blad' and not J("document.getElementById('blad').hidden"))
bild('3-blad')
t0 = J(R + ".tid"); steg(30); koll('klockan står', J(R + ".tid") == t0)
rad = J("(()=>{const b=document.querySelector('#bladrader button:not([disabled])');if(!b)return null;const r=b.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,b.dataset.kind]})()")
if rad:
    F.ner(1, rad[0], rad[1]); F.upp(1); pg.wait_for_timeout(520)
    koll('ett val i bladet ger order', J(S + ".film&&UA.sim.film.kind") == rad[2], rad[2])
    steg(500)
else:
    F.tryck('#bladstang'); koll('Avbryt stänger bladet', J("UA.screen") == 'play')

# ---- kartan mitt i mötet ----
lugn(); steg(2)
if J("UA.screen") == 'play':
    F.tryck('#kartknapp', 560); koll('kartknappen öppnar kartan', J("UA.screen") == 'karta' and not J("UA.kui.gar"))
    g = J("(()=>{const g=UA.resa.grupper.find(g=>!g.slut&&g.fiende&&g!==UA.resa.mote.grupp);if(!g)return null;const q=UA.resa.trodd(g);return [UA.karta.X(q.x),UA.karta.Y(q.y)]})()")
    box = pg.locator('#sjokort').bounding_box()
    if g:
        F.ner(1, box['x'] + g[0] + 6, box['y'] + g[1] + 5); F.upp(1); pg.wait_for_timeout(80)
        koll('ett tryck på en kontakt väljer den', J("!!(UA.kui.valt&&UA.kui.valt.g)") and J("document.getElementById('kgatext').textContent") == 'Gå hit')
        bild('4-karta')
        koll('Tillbaka finns kvar', not J("document.getElementById('ktillbaka').hidden"))
        F.tryck('#ktillbaka', 560)
    else: F.tryck('#kga', 560)
    koll('tillbaka i mötet', J("UA.screen") == 'play')

# ---- paus och vänsterhänta ----
F.tryck('#pause', 560); koll('paus', J("UA.screen") == 'pause')
F.tryck('#panelContent [data-do=hand]', 560)
koll('knapparna byter sida för vänsterhänta', J("document.body.classList.contains('vanster')") and J("getComputedStyle(document.getElementById('choices')).flexDirection") == 'row-reverse')
F.tryck('#pause', 560); F.tryck('#panelContent [data-do=hand]', 560); koll('och tillbaka', not J("document.body.classList.contains('vanster')"))

# ---- slutrapporten ----
J("(()=>{const R=UA.resa;for(const g of R.grupper)for(const f of g.fartyg)if(f.T.fiende&&!f.nere)f.nere='sänkt';UA.finish()})()"); pg.wait_for_timeout(700)
bild('5-slut')
k = J("(()=>{const b=document.querySelector('#panelContent .acts .primary').getBoundingClientRect();return [b.top,b.bottom,innerHeight]})()")
koll('slutrapportens stora knapp syns utan att bläddra', k[0] >= 0 and k[1] <= k[2], [round(v) for v in k])
F.tryck('#panelContent .acts .primary', 700)
koll('nästa resa börjar', J("UA.screen") == 'karta' and J(R + ".nr") == 2, J(R + ".nr"))
koll('kampanjen minns vilken resa som står på tur', J("UA.kampanj.nr") == 2 and J("UA.kampanj.kronor[1]") >= 1, J("JSON.stringify(UA.kampanj)"))
print('\n' + (f'{len(fel)} prov gick fel: ' + ', '.join(fel) if fel else 'alla prov gick bra'))
b.close(); p.stop(); sys.exit(1 if fel else 0)
