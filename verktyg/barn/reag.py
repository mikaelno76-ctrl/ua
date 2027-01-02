# Vad gör djuren när bubblan träffar? Fyra bilder i följd för varje art
import os; BARN=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','barn'))+'/'; HAR=os.path.dirname(os.path.abspath(__file__))+'/'; BILD=os.environ.get('BILD','/tmp/barn_')
import sys,io; sys.argv=[sys.argv[0]]+sys.argv[1:]; from playwright.sync_api import sync_playwright; from PIL import Image,ImageDraw
import threading,http.server
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=BARN[:-5],**k)
    def log_message(s,*a): pass
h=http.server.ThreadingHTTPServer(('127.0.0.1',0),H); threading.Thread(target=h.serve_forever,daemon=True).start()
v=sys.argv[1]; T=[.3,.5,.7,.9,1.2] if len(sys.argv)<3 else list(map(float,sys.argv[2].split(',')))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio']); s=b.new_page(viewport=dict(width=360,height=250)); L=[]; s.on('pageerror',lambda x:L.append(str(x)[:900])); s.goto(f'http://127.0.0.1:{h.server_port}/barn/?prov=1'); s.wait_for_timeout(500); s.evaluate('v=>BARN.dyk(v)',v); s.wait_for_function("!document.getElementById('spel').hidden",timeout=60000); s.evaluate("BARN.stopp();document.querySelectorAll('#spel>*:not(#hav)').forEach(e=>e.style.visibility='hidden')")
    N=s.evaluate('BARN.V.djur'); R=[]
    for n in N:
        s.evaluate('''n=>{const B=BARN;window.a=B.D.find(q=>q.n===n&&!q.bak);B.bat.x=a.x-3.6;B.bat.y=Math.min(-.5,a.y-.6);B.bat.vx=B.bat.vy=0;B.bat.hall=1;B.cam.x=B.bat.x+2;B.cam.y=B.bat.y;for(let i=0;i<20;i++){B.steg(1,.04);B.bat.x+=(a.x-3.6-B.bat.x)*.3}a.r=null;a.paus=0;a.lt=-1;B.Djur.reagera(a)}''',n); rad=[]
        for t in T: s.evaluate('t=>{for(let i=0;i<t*25;i++)BARN.steg(1,.04)}',t); rad.append(Image.open(io.BytesIO(s.screenshot())).convert('RGB'))
        R.append(rad)
    print(L[:4]); b.close()
c=Image.new('RGB',(360*len(T),250*len(N))); [c.paste(i,(360*k,250*j)) for j,r in enumerate(R) for k,i in enumerate(r)]; c.save(BILD+'c.png')
