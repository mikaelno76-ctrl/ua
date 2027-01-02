"""Provar barnläget med riktiga fingertryck.   python3 test/barn.py BREDD HÖJD [snabb]
Startsidan, de fyra haven, alla 24 djuren, bubbelknappen, boken och vägen tillbaka till vuxenspelet.
Klockan drivs för hand, för utan grafikkort hinner datorn bara med några bilder i sekunden."""
import sys, os, threading, http.server, functools
from playwright.sync_api import sync_playwright
from spel import ROT, CHROME, Fingrar
W, H = int(sys.argv[1]), int(sys.argv[2]); SNABB = 'snabb' in sys.argv; SPRAK = os.environ.get('SPRAK', 'sv-SE'); fel = []; n = 0


class Tyst(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Tyst, directory=str(ROT))); threading.Thread(target=srv.serve_forever, daemon=True).start()
BAS = f'http://127.0.0.1:{srv.server_port}/'


def ok(v, t):
    global n; n += 1
    if not v: fel.append(t)
    print(('  ok   ' if v else '  FEL  ') + t, flush=True)


MAT = """(()=>{const syns=e=>{if(e.closest('[hidden],[inert]'))return false;const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.opacity>.05};
 const ut=[],K=[...document.querySelectorAll('button,a')].filter(syns),R=K.map(e=>e.getBoundingClientRect()),namn=e=>e.id||e.className||e.textContent;
 K.forEach((e,i)=>{const r=R[i],rulla=e.closest('#bokrutor');if(r.width<47.5||r.height<47.5)ut.push('liten '+namn(e)+' '+Math.round(r.width)+'×'+Math.round(r.height));
  if(!rulla&&e.id!=='pil'&&(r.left<-1||r.top<-1||r.right>innerWidth+1||r.bottom>innerHeight+1))ut.push('utanför '+namn(e));if(e.scrollWidth>e.clientWidth+1)ut.push('texten får inte plats '+namn(e));
  for(let j=i+1;j<K.length;j++){const q=R[j];if(rulla||K[j].closest('#bokrutor')||e.id==='mas'||K[j].id==='mas'||e.id==='pil'||K[j].id==='pil')continue;if(Math.min(r.right,q.right)-Math.max(r.left,q.left)>1&&Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top)>1)ut.push('på varandra '+namn(e)+' / '+namn(K[j]))}});
 const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let t;while(t=w.nextNode()){const e=t.parentElement;if(!t.textContent.trim()||/SCRIPT|STYLE/.test(e.nodeName)||!syns(e))continue;const f=parseFloat(getComputedStyle(e).fontSize);if(f<15.5)ut.push('liten text '+t.textContent.trim().slice(0,20));const r=e.getBoundingClientRect();if(!e.closest('#bokrutor')&&(r.left<-1||r.right>innerWidth+1))ut.push('text utanför '+t.textContent.trim().slice(0,20))}return ut})()"""

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME, args=['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio', '--disable-background-networking', '--disable-component-update', '--disable-sync'])
    pg = b.new_context(viewport={'width': W, 'height': H}, has_touch=True, is_mobile=True, locale=SPRAK).new_page(); E = []
    pg.on('pageerror', lambda e: E.append(str(e)[:600])); pg.on('console', lambda m: E.append(m.text[:300]) if m.type == 'error' else None); pg.on('response', lambda r: E.append(f'{r.status} {r.url}') if r.status >= 400 and 'favicon' not in r.url else None)
    J = pg.evaluate; F = Fingrar(pg)
    def mat(s): J("document.querySelectorAll('.ny').forEach(e=>e.classList.remove('ny'))"); q = J(MAT); ok(not q, f'{s}: knappar och text' + (' – ' + '; '.join(q[:5]) if q else ''))
    def vanta(u): pg.wait_for_function(u, timeout=90000)
    def steg(s): J('s=>{for(let n=Math.round(s*25);n>0;n-=5)BARN.steg(Math.min(5,n),.04)}', s)

    # från vuxenspelet till barnläget och tillbaka
    pg.goto(BAS + 'index.html'); vanta("window.UA&&document.fonts.status==='loaded'"); pg.wait_for_timeout(300)
    F.tryck('#tillbarn', 200); vanta("window.BARN&&document.fonts.status==='loaded'"); ok('/barn/' in pg.url, 'knappen Barn på vuxnas startsida'); mat('startsidan')
    ok(J("[...document.images].every(i=>i.complete&&i.naturalWidth>0)"), 'bilderna på startsidan'); ok(J("Object.values(ORD).every(r=>r.length===5&&r.every(t=>t))"), 'alla texter på fem språk')
    F.tryck('#mas', 400); F.tryck('#bokknapp', 300); mat('boken, tom'); ok(J("document.querySelectorAll('.djur').length") == 24 and J("document.querySelectorAll('.djur.hittad').length") == 0, '24 djur i boken, inget hittat än'); F.tryck('.djur >> nth=0', 200); ok(J("document.getElementById('bokrad').textContent===O('r_okand')"), 'ett djur som inte är hittat'); F.tryck('#bokstang', 300)

    for v in (['ost'] if SNABB else ['ost', 'trop', 'ark', 'djup']):
        print(v); F.tryck('#o_' + v, 50); vanta("BARN.igang&&!document.getElementById('spel').hidden"); J('BARN.stopp()'); steg(1.5); mat('havet')
        # fingret styr
        x0, y0 = J('[BARN.bat.x,BARN.bat.y]'); F.ner(0, W * .8, H * .62); ok(J('!!BARN.mal'), 'fingret i vattnet'); steg(1.6); x1, y1 = J('[BARN.bat.x,BARN.bat.y]'); F.upp(0); ok(x1 > x0 + 1.5 and y1 < y0 - .5, f'ubåten följer fingret ({x1 - x0:.1f}, {y1 - y0:.1f})'); ok(not J('!!BARN.mal'), 'fingret släppt')
        # alla kanter: upp, ner och ett varv runt ön
        J('BARN.bat.y=30'); steg(2.5); ok(J('BARN.bat.y<.6'), 'ubåten stannar i vattnet'); J('BARN.bat.y=-99'); steg(1); ok(J('BARN.bat.y>-BARN.V.djup'), 'bottnen tar emot mjukt')
        J('BARN.bat.x+=96;BARN.cam.x+=96'); steg(.2); ok(J('BARN.D.every(a=>[a.x,a.y,a.z,a.gir,a.stig,a.roll].every(Number.isFinite))'), 'ett varv runt ön')
        # bubbelknappen
        n0 = J('BARN.BUB.length'); F.ner(0, *F.mitt('#bubbla')); F.upp(0); ok(J('BARN.BUB.length') > n0 + 4, 'bubbelknappen blåser'); steg(.5)
        # varje djur: åk dit, blås, och se att det svarar och hamnar i raden
        for d in J('BARN.V.djur'):
            J('''d=>{const B=BARN,a=B.D.find(q=>q.n===d&&!q.bak);window.a=a;B.D.forEach(q=>{if(q.n!==d){q.fx0=q.x;q.x=a.x+44}});const mot=()=>{B.bat.x=a.x-3.2;B.bat.y=Math.min(-.4,a.y-.3);B.bat.vx=B.bat.vy=0;B.bat.hall=1;B.cam.x=B.bat.x+1;B.cam.y=B.bat.y};for(let i=0;i<12;i++){mot();B.steg(1,.04)}a.r=null;a.paus=0;a.hopp=null;a.lt=-1;window.svar=false}''', d)
            F.ner(0, *F.mitt('#bubbla')); F.upp(0)
            J('''()=>{for(let i=0;i<110&&!svar;i++){BARN.steg(1,.04);if(a.r||a.hopp||a.gom>0||a.lage==='sim'||BARN.D.some(q=>q.n===a.n&&(q.r||q.gom>0||q.hopp)))svar=true}BARN.D.forEach(q=>{if(q.fx0!==undefined){q.x=q.fx0;q.fx0=undefined}})}'''); pg.wait_for_timeout(450)
            ok(J('svar'), f'{d} svarar på bubblan'); ok(J('d=>BARN.hittat.has(d)', d), f'{d} är hittad')
        ok(J("document.querySelectorAll('.klister.hittad').length") == 6, 'sex av sex i raden')
        if v == 'trop': J("()=>{const k=BARN.KI;BARN.bat.x=k.x;BARN.bat.y=k.y+1.8;BARN.cam.x=k.x}"); steg(.6); ok(J('BARN.KI.oppen>0'), 'skattkistan öppnas')
        steg(6); mat('efter alla djuren'); ok(J('BARN.D.every(a=>Number.isFinite(a.x+a.y+a.z))&&Number.isFinite(BARN.bat.x+BARN.bat.y)'), 'allt är kvar i havet')
        F.tryck('.klister >> nth=0', 200); ok(J("document.getElementById('ruta').classList.contains('syns')"), 'rutan med kapten Mås visas'); mat('rutan')
        F.tryck('#spel .ljud', 150); ok(J('Ljud.av'), 'ljudet av'); F.tryck('#spel .ljud', 150); F.tryck('#hem', 300); ok(J("!document.getElementById('start').hidden&&!BARN.igang"), 'hem till öarna'); J('location.reload()'); pg.wait_for_timeout(300); vanta("window.BARN&&document.fonts.status==='loaded'")
    F.tryck('#bokknapp', 300); k = J("document.querySelectorAll('.djur.hittad').length"); ok(k == (6 if SNABB else 24), f'boken minns {k} djur'); mat('boken'); F.tryck('.djur >> nth=0', 200); ok(J("document.getElementById('bokrad').textContent===O('d_stromming')"), 'boken berättar'); F.tryck('#bokstang', 300)
    F.tryck('#lvuxen', 300); vanta('window.UA'); ok('/barn' not in pg.url, 'tillbaka till vuxenspelet'); ok(not E, 'inga fel i webbläsaren' + (' – ' + ' | '.join(E[:4]) if E else '')); b.close()
print(f'{W}×{H} {SPRAK}: {n} prov, {len(fel)} fel'); [print('  ' + f) for f in fel]; sys.exit(1 if fel else 0)
