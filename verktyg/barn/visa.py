import os; BARN=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','barn'))+'/'; HAR=os.path.dirname(os.path.abspath(__file__))+'/'; BILD=os.environ.get('BILD','/tmp/barn_')
import sys,json,threading,functools,http.server,os
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
    def translate_path(s,p): p=p.split('?')[0].lstrip('/'); f=HAR+p; return f if p=='visa.html' else BARN+p
h=http.server.ThreadingHTTPServer(('127.0.0.1',0),H); threading.Thread(target=h.serve_forever,daemon=True).start()
def chrome(p): return p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio'])
def bild(v,jobb,storlek=(1500,1000),ut=BILD+'hav.png',varld='ost',skala=1):
    with sync_playwright() as p:
        b=chrome(p); s=b.new_page(viewport=dict(width=storlek[0],height=storlek[1]),device_scale_factor=skala); L=[]; s.on('console',lambda m:L.append(m.text)); s.on('pageerror',lambda e:L.append(str(e))); s.goto(f'http://127.0.0.1:{h.server_port}/visa.html?v={v}'); 
        try: s.wait_for_function('window.redo',timeout=20000)
        except Exception: print('FEL',s.title()[:1500],L[:4]); return
        for i,(o,kol,sk,tid) in enumerate(jobb): e=s.evaluate('([o,k,s,t,v])=>bild(o,k,s,t,v)',[o,kol,sk,tid,varld]); s.screenshot(path=ut if len(jobb)==1 else ut.replace('.png',f'{i}.png')); e and print('gl',e)
        L and print(L[:4]); b.close()
if __name__=='__main__':
    V=[]
    for n,o in (('stromming',dict(vag=[.05,6,1.2,1.6],vag2=[.45,.9,0,0])),('torsk',dict(vag=[.05,5,1.2,1.7],vag2=[.45,.9,0,0],led=[[1,0,1,0,.3],[2,0,1,0,-.3]])),('sjurygg',dict()),('grasal',dict(vag=[.04,5,1,2],vag2=[.2,.7,0,0])),('manet',dict(alfa=.55,sken=.35,klocka=[.10,.20,.20,1.0])),('flundra',dict(vag=[.03,6,1,1.2],vag2=[.4,.8,1,0]))):
        for g in ((0,0,0),(.6,.0,0),(2.5,0,0)) if n not in('manet','flundra') else ((0,0,0),(.4,0,.5),(0,.2,1.0)): V.append(dict(n=n,gir=g[0],stig=g[1],roll=g[2],**o))
    bild('ost',[(V,6,1.25,1.0)],(1800,1000))
