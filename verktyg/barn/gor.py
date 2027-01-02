import os; BARN=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','barn'))+'/'; HAR=os.path.dirname(os.path.abspath(__file__))+'/'; BILD=os.environ.get('BILD','/tmp/barn_')
import sys,time,importlib; from hav import *
ut=BARN
for v in sys.argv[1:]:
    t=time.time(); L=[]
    if v.startswith('m_'): import miljo; L=[f() for f in getattr(miljo,v[2:].upper())]
    elif v=='bat': import bat; L=[f() for f in bat.ALLA]
    else: m=importlib.import_module(v); import miljo; L=[f() for f in m.ALLA]+[f() for f in getattr(miljo,v.upper())]
    r,n=packa(ut+v+'.bin',L); print(v,round(time.time()-t,1),'s',n//1024,'kB',r)
