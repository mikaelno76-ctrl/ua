# Bilderna till knapparna, boken och startsidan, tagna i spelets egen motor.
import os; BARN=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','barn'))+'/'; HAR=os.path.dirname(os.path.abspath(__file__))+'/'; BILD=os.environ.get('BILD','/tmp/barn_')
import sys,io,json;  from visa import *; from PIL import Image,ImageDraw,ImageFilter; import numpy as np
UT=BARN
LED=lambda L:[x for x in L]
SP={'stromming':dict(gir=.25,vag=[.05,6,1.2,1.6],vag2=[.45,.9,0,0]),'torsk':dict(gir=.3,vag=[.05,5,1.2,1.7],vag2=[.45,.9,0,0],led=[[1,0,1,0,.4],[2,0,1,0,-.4]]),'sjurygg':dict(gir=.45,led=[[1,0,1,0,.3],[2,0,1,0,-.3]]),'grasal':dict(gir=.45,stig=.25,vag=[.03,4,1,2],vag2=[.2,.7,0,0]),'manet':dict(alfa=.72,sken=.5,klocka=[.10,.20,.20,1.0],stig=.2,dy=.10,sk=.92),'flundra':dict(gir=.35,stig=.1,roll=.75),
'clownfisk':dict(gir=.3,vag=[.03,5,1,1.5],vag2=[.4,.8,0,0],led=[[1,0,1,0,.3],[2,0,1,0,-.3]]),'skoldpadda':dict(gir=.45,stig=.15,roll=.55,led=[[1,1,0,0,-.2],[2,1,0,0,.2]],sk=.9),'igelkottsfisk':dict(gir=.5,puff=.75,led=[[1,0,1,0,.3],[2,0,1,0,-.3]]),'blackfisk':dict(gir=.5,lv=.2,sk=.9,dy=-.16),'manta':dict(gir=.5,stig=.15,roll=.8,vinge=[.10,1.2,1.3,.5],sk=.92),'fjarilsfisk':dict(gir=.25),
'vitval':dict(gir=.4,stig=.15,vag=[.03,4,1,2],vag2=[.2,.7,1,0],ton=[1.2,1.2,1.2]),'narval':dict(gir=.3,stig=.25,vag=[.03,4,1,2],vag2=[.1,.6,1,0],sk=.88,dx=-.05),'valross':dict(gir=.45,stig=.12),'isbjorn':dict(gir=.4,led=[[1,0,0,1,.5],[2,0,0,1,-.4],[3,0,0,1,-.4],[4,0,0,1,.4]]),'polartorsk':dict(gir=.25,vag=[.05,6,1.2,1.6],vag2=[.45,.9,0,0]),'kammanet':dict(alfa=.7,sken=.5,sk=.95,regn=1.5,klocka=[0,0,1,0]),
'delfin':dict(gir=.3,stig=.30,vag=[.05,4,1,2],vag2=[.2,.7,1,0],ton=[1.15,1.15,1.15]),'klumpfisk':dict(gir=.35,led=[[5,1,0,0,.3],[6,1,0,0,.3]],sk=.76),'kaskelot':dict(gir=.4,stig=.12,vag=[.03,4,1,2],vag2=[.2,.7,1,0],ton=[1.3,1.3,1.3]),'marulk':dict(gir=.4,glod=.5,sk=.96,dy=-.06,ton=[1.3,1.3,1.3]),'dumbo':dict(gir=.75,sk=.98,dy=.03,led=[[1,1,0,0,-.35],[2,1,0,0,.35]]),'prickfisk':dict(gir=.25,vag=[.05,6,1.2,1.6],vag2=[.45,.9,0,0],glod=.8,ton=[1.3,1.3,1.3])}
JS='''window.ensam=(n,o,bak,storl)=>{const g=Motor.gl;Motor.maxdpr=1;Motor.mat();const B=Motor.storlek,k=Motor.kamera(0,-1.2,storl,storl*B[1]/B[0],17);const v={topp:[.45,.80,.88],mitt:[.30,.62,.72],botten:[.2,.45,.55],skyA:[.5,.7,.9],skyB:[.8,.9,1],sol:[.25,.80,.55],dimma:0,mork:0,kaustik:0,djup:60,moln:[1,0,0,0]};Motor.borja({kam:k,v,tid:1.2,lamp:{p:[3,2,12],r:[0,0,-1],f:[1,.97,.9],s:.9}});g.clearColor(bak,bak,bak,1);g.clear(g.COLOR_BUFFER_BIT);
const u={...o};if(o.led){const l=new Float32Array(40);o.led.forEach(e=>l.set(e.slice(1),e[0]*4));u.led=l}const W=Motor.M.sta(o.dx||0,-1.2+(o.dy||0),0,o.gir||0,o.stig||0,o.roll||0,o.sk||1);if(!o.alfa){Motor.rita(m[n],W,u)}else{Motor.blanda('a');g.enable(g.CULL_FACE);for(const s of[g.FRONT,g.BACK]){g.cullFace(s);Motor.rita(m[n],W,u)}g.disable(g.CULL_FACE);Motor.blanda()}
if(o.bat){const M=Motor.M,K=M.gang(W,M.sta(.05,.225,0,0,0,0,1)),p=M.punkt(W,[.045,.315,0]),l=new Float32Array(40);l[10]=1;l[11]=o.gap||0;l[12]=1;l[15]=-(o.vift||0);l[16]=1;l[19]=(o.vift||0);Motor.rita(m.mas,M.sta(p[0],p[1],p[2],-.62,0,0,(o.sk||1)*.6),{led:l});Motor.blanda('a');g.enable(g.CULL_FACE);for(const s of[g.FRONT,g.BACK]){g.cullFace(s);Motor.rita(m.kupol,K,{alfa:.34})}g.disable(g.CULL_FACE);Motor.blanda()}return g.getError()}'''
def ta(s,n,o,storl): 
    A=[]
    for bak in(0,1): e=s.evaluate('([n,o,b,s])=>ensam(n,o,b,s)',[n,o,bak,storl]); A.append(np.asarray(Image.open(io.BytesIO(s.screenshot())).convert('RGB')).astype(float)/255); assert not e,e
    a=np.clip(1-(A[1]-A[0]).mean(2),0,1); C=np.where(a[...,None]>.003,A[0]/np.maximum(a,.003)[...,None],0); return Image.fromarray((np.clip(np.dstack([C,a]),0,1)*255).astype(np.uint8),'RGBA')
def putsa(im,px,marg=.05,kvadrat=True):
    b=im.getchannel('A').point(lambda v:255 if v>12 else 0).getbbox(); im=im.crop(b); w,h=im.size; n=int(max(w,h)*(1+2*marg)); 
    if not kvadrat: return im
    c=Image.new('RGBA',(n,n),(0,0,0,0)); c.paste(im,((n-w)//2,(n-h)//2)); return c.resize((px,px),Image.LANCZOS)
if __name__=='__main__':
    V={'ost':['stromming','torsk','sjurygg','grasal','manet','flundra'],'trop':['clownfisk','skoldpadda','igelkottsfisk','blackfisk','manta','fjarilsfisk'],'ark':['vitval','narval','valross','isbjorn','polartorsk','kammanet'],'djup':['delfin','klumpfisk','kaskelot','marulk','dumbo','prickfisk']}; PX=220; atlas=Image.new('RGBA',(PX*6,PX*4),(0,0,0,0))
    with sync_playwright() as p:
        b=chrome(p)
        for j,(v,L) in enumerate(V.items()):
            s=b.new_page(viewport=dict(width=720,height=720)); s.goto(f'http://127.0.0.1:{h.server_port}/visa.html?v={v}'); s.wait_for_function('window.redo',timeout=30000); s.evaluate('()=>{'+JS+'}')
            for i,n in enumerate(L): atlas.paste(putsa(ta(s,n,SP[n],.78),PX,.03),(i*PX,j*PX))
            s.close()
        s=b.new_page(viewport=dict(width=1200,height=1200)); s.goto(f'http://127.0.0.1:{h.server_port}/visa.html?v=bat'); s.wait_for_function('window.redo',timeout=30000); s.evaluate('()=>{'+JS+'}')
        k=putsa(ta(s,'ubat',dict(bat=1,gir=-.42,stig=.05,roll=.04,glod=.35,gap=-.25,vift=.9,sk=1,led=[[1,1,0,0,.5]],ton=[1.1]*3),.80),0,kvadrat=False); k.thumbnail((620,620),Image.LANCZOS); k.save(UT+'knubbis.webp',quality=88,method=6); print('knubbis',k.size)
        m=putsa(ta(s,'mas',dict(gir=-.62,led=[[2,0,0,1,-.22]],ton=[1.1]*3),.5),400,.02); m.crop((40,0,400,300)).resize((200,167),Image.LANCZOS); c=Image.new('RGBA',(200,200),(0,0,0,0)); q=m.resize((270,270),Image.LANCZOS); c.paste(q,(-52,12),q); c.save(UT+'mas.webp',quality=88,method=6)
        i=Image.new('RGB',(512,512)); d=np.linspace(0,1,512)[:,None,None]; i=Image.fromarray(((np.array([92,196,224])*(1-d)+np.array([12,92,140])*d)*np.ones((512,512,1))).astype(np.uint8)); q=k.copy(); q.thumbnail((450,450)); i.paste(q,((512-q.width)//2,(512-q.height)//2),q); i.resize((256,256),Image.LANCZOS).save(UT+'ikon.png',optimize=True); b.close()
    atlas.save(UT+'djur.webp',quality=86,method=6)
    pr=Image.new('RGB',(1320,880+500),(255,246,222)); pr.paste(atlas,(0,0),atlas); pr.paste(k.resize((int(k.width*.75),int(k.height*.75))),(20,900),k.resize((int(k.width*.75),int(k.height*.75)))); pr.paste(c,(600,950),c); pr.paste(i.resize((256,256)),(900,950)); pr.save(BILD+'c.png')
