# Korallöns djur
from ost import *
def clownfisk():
    d=Djur('clownfisk'); x=[.47,.45,.39,.28,.12,-.04,-.19,-.30,-.36]; t=[.012,.055,.110,.168,.195,.182,.125,.068,.058]; b=[-.020,-.055,-.100,-.155,-.190,-.180,-.120,-.066,-.056]; w=[.005,.045,.072,.096,.100,.082,.048,.022,.014]
    d.kropp(x,t,b,w,nx=40,nv=20,form=2.1); ft,fb=kurva(x[::-1],t[::-1]),kurva(x[::-1],b[::-1])
    d.solfj((-.33,0,0),(-1,0,0),(0,1,0),.235,-36,36,.03,form=.10)
    q=np.linspace(.20,-.27,13); d.fena([(a,float(ft(a))-.008,0) for a in q],[(a-.03,float(ft(a))+.075*math.sin(math.pi*min(1,(.235-a)/.50))**.5*(1+.35*sm(-.0,-.18,a)-.35*math.exp(-((a+.0)/.05)**2)),0) for a in q],nx=26,nt=4)
    q=np.linspace(-.02,-.27,9); d.fena([(a,float(fb(a))+.008,0) for a in q],[(a-.035,float(fb(a))-.095*math.sin(math.pi*min(1,(.03-a)/.31))**.6,0) for a in q],nx=18,nt=4)
    for s in(1,-1): d.solfj((.19,-.045,s*.094),(-.85,-.05,s*.5),(0,1,0),.185,-52,46,.035,nx=17,d=1 if s>0 else 2,form=.10); d.solfj((.15,-.175,s*.03),(-.7,-.7,s*.25),(.6,-.5,0),.15,-16,16,.01,nx=7,nt=3,d=3 if s>0 else 4)
    d.oga((.345,.055,.066),.036,platt=.6,ut=(.3,.1,1)); d.ogon=dict(iris='#f0a030',pupill=.60,ring=.14,vit=0,lock='#d9661c')
    def f(X,Y):
        u=np.clip((Y-fb(X))/np.maximum(ft(X)-fb(X),1e-3),0,1); C=mix(rgb('#ff9a3d')[None,None],rgb('#f26a1b')[None,None],sm(.2,.9,u)[...,None])
        for c,w_,k in((.245,.033,.35),(-.005,.036,-.9),(-.285,.022,0)): g=X-c-k*.05*np.cos(Y*9)-(.045*np.exp(-(Y/.06)**2) if k<-.5 else 0); C=mix(C,rgb('#1d1512')[None,None],(1-sm(w_+.011,w_+.016,np.abs(g)))[...,None]); C=mix(C,rgb('#fdfbf4')[None,None],(1-sm(w_-.003,w_+.003,np.abs(g)))[...,None])
        m=(Y>ft(X)+.002)|(Y<fb(X)-.002)|(X<-.355); R=np.hypot(X+.33,Y*1.05); e1=np.where(X<-.33,R-.185,-1); h=np.where(Y>0,Y-ft(X),fb(X)-Y); e2=np.where(X>=-.33,h-.050,-1); C=np.where((m&((e1>0)|(e2>0)))[...,None],rgb('#1d1512')[None,None],C); C=streck(C,np.where(X>.42,Y+.012-(X-.42)*.35,1),.008,'#7a2e0c',.9); return fenstr(C,m*1.,X*.6+Y,'#a33a08',.25,170)
    return d.farg(f)

def skoldpadda():
    d=Djur('skoldpadda',proj='xz'); d.tva=True; B=uni(ell((-.03,.030,0),(.335,.118,.262)),ell((-.03,-.012,0),(.32,.058,.245)),k=.03); HU=uni(kon((.22,-.005,0),(.36,.030,0),.060,.055),ell((.405,.040,0),(.085,.060,.060)),ell((.465,.024,0),(.040,.036,.038)),k=.03)
    FF=platta(ror([(.19,-.005,.175),(.20,-.02,.32),(.12,-.05,.45),(-.02,-.085,.545)],[.052,.058,.050,.018]),(.12,-.04,.38),(.05,.97,.18),2.6); BF=platta(ror([(-.27,-.01,.13),(-.37,-.02,.22),(-.46,-.03,.27)],[.045,.055,.035]),(-.37,-.02,.21),(0,1,.05),2.4); ST=kon((-.33,0,0),(-.42,-.01,0),.03,.008)
    kr=uni(B,HU,ST,k=.02); f=lambda P:uni(uni(kr,FF,k=.02),BF,k=.02)(P)
    d.sdf(symm(f),(-.55,-.16,-.60),(.54,.18,.60),.0125,9500,delf=ledad(d,kr,[(1,2,FF,(.18,-.005,.20),(-.14,-.06,.36)),(3,4,BF,(-.27,-.01,.13),(-.19,-.02,.14)),(5,5,HU,(.22,0,0),(.24,.02,0))]),ao=.06)
    q=paytan(symm(f),.425,.055,.3); d.oga((.425,.055,q[2]-.007),.020,platt=.8,ut=(.35,.25,1),d=5,w=.8); d.ogon=dict(iris='#3a2a1a',pupill=.66,ring=.20,vit=0,lock='#6f8a55')
    def skal(X,Z):      # sköldplåtarna: närmaste mittpunkt
        P=[(.20,0),(.055,0),(-.09,0),(-.225,0)]+[(x_,s*.135) for x_ in(.13,-.02,-.165) for s in(1,-1)]; r=[((X-.27*math.cos(t)*1.12+.03)**2+(Z-.245*math.sin(t))**2)*1.0 for t in np.linspace(0,2*np.pi,19)[:-1]]; D=[np.hypot(X-a,(Z-b)) for a,b in P]; D=np.stack(D+[np.sqrt(q)+.018 for q in r],0); i=D.argmin(0); S=np.sort(D,0); return i,S[1]-S[0],S[0]
    def f2(X,Z,sida=1):
        q=fbm(X,Z,5,26,3); hud=mix(rgb('#8fa06a')[None,None],rgb('#4f6a47')[None,None],sm(.4,.6,q)[...,None]); v=brus(np.round(X*34)+.5,np.round(Z*34)+.5,0,.37); g=np.minimum(np.abs((X*34)%1-.5),np.abs((Z*34)%1-.5)); hud=mix(hud,rgb('#e9e3bd')[None,None],(.75*sm(.40,.47,np.maximum(np.abs((X*34+.5)%1-.5),np.abs((Z*34+.5)%1-.5))))[...,None]); hud=hud*(.85+.3*v)[...,None]
        inne=1-sm(.985,1.0,np.sqrt(((X+.03)/.335)**2+(Z/.262)**2)); 
        if sida<0: C=mix(hud*.5+rgb('#efe2b4')*.5,np.ones(X.shape+(3,))*rgb('#f0dfa6'),inne[...,None]); return C
        i,e,c=skal(X,Z); S=mix(rgb('#a5662c')[None,None],rgb('#5d3a1c')[None,None],sm(.02,.11,c)[...,None]); a=np.arctan2(Z-0,X)*1.0; stral=fbm(X*1.0+i*.37,Z+i*.71,6,30,2); S=mix(S,rgb('#d99a45')[None,None],(.55*sm(.52,.66,stral))[...,None]); S=mix(S,rgb('#e8d9a0')[None,None],(.85*(1-sm(.003,.010,e)))[...,None]); return mix(hud,S,inne[...,None])
    d.extra=dict(glans=.35); return d.farg(f2)

def igelkottsfisk():
    d=Djur('igelkottsfisk'); K=uni(ell((.03,0,0),(.31,.165,.170)),ell((.20,.012,0),(.19,.140,.150)),kon((-.20,.0,0),(-.38,.005,0),.085,.030),ell((.375,-.012,0),(.045,.045,.055)),k=.06); K=minus(K,ell((.425,-.012,0),(.035,.009,.034)),.008)
    f=symm(K); d.sdf(f,(-.43,-.22,-.24),(.45,.22,.24),.0135,5200,ao=.07)
    r=np.random.RandomState(4); n=0; P=[]
    while n<150:
        a=r.uniform(-1,1,3); a/=np.linalg.norm(a); p=A([.03,0,0])+a*.5; u=-a
        for _ in range(80): q=float(f(p[None])[0]); p=p+u*max(q*.7,.0005)
        if p[0]>.30 or p[0]<-.26 or any(np.linalg.norm(p-q)<.050 for q in P) : n+=.2; continue
        P.append(p); n+=1; g=nrm(A([[f((p+e)[None])[0]-f((p-e)[None])[0] for e in np.eye(3)*.004]]))[0]; b=nrm((A([-1,0,0])+g*.75)[None])[0]; t=nrm(np.cross(b,(0,0,1) if abs(b[2])<.8 else (0,1,0))[None])[0]; s_=np.cross(b,t); v=[p+(t*math.cos(k*2.094)+s_*math.sin(k*2.094))*.0085 for k in range(3)]+[p+b*.050]; F=A([[0,1,3],[1,2,3],[2,0,3]]); v=A(v); N=np.tile(g,(4,1)); d.lagg(v,N,F,w=A([.02,.02,.02,1.]))
    d.solfj((-.35,.005,0),(-1,0,0),(0,1,0),.165,-30,30,.02,d=5,piv=(-.35,0,0)); d.solfj((-.215,.085,0),(-.9,.45,0),(.45,.9,0),.135,-26,34,.01,d=6); d.solfj((-.215,-.080,0),(-.9,-.45,0),(.45,-.9,0),.125,-26,34,.01,d=7)
    for s in(1,-1): d.solfj((.135,-.01,s*.150),(-.8,0,s*.6),(0,1,0),.155,-58,58,.03,nx=15,d=1 if s>0 else 2,form=.10)
    q=paytan(f,.265,.070,.4); d.oga((.265,.070,q[2]-.018),.050,platt=.75,ut=(.45,.2,1)); d.ogon=dict(iris='#e9c34a',pupill=.62,ring=.10,vit=0,lock='#a98b57')
    def f2(X,Y):
        u=sm(-.13,.06,Y); C=mix(rgb('#fbf6e6')[None,None],rgb('#c9a366')[None,None],u[...,None]); C=mix(C,rgb('#9a7440')[None,None],(.55*sm(.06,.17,Y))[...,None]); C=prickar(C,X,Y,120,(-.38,-.02),(.38,.17),.006,.013,'#4b3520',.75,3)
        for a,b,c,e in((.06,.13,.09,.045),(-.13,.11,.05,.04),(.27,.115,.030,.05)): C=mix(C,rgb('#5a4022')[None,None],(.65*(1-sm(.75,1,np.hypot((X-a)/c,(Y-b)/e))))[...,None])
        m=(X<-.37)|((np.abs(Y)>.09)&(X<-.20)); C=np.where(m[...,None],rgb('#e8c983')[None,None],C); return fenstr(C,m*1.,X*.5+Y,'#b08a4a',.4,200)
    d.extra=dict(glans=.3); return d.farg(f2)

def blackfisk():
    d=Djur('blackfisk'); M=uni(ell((-.06,.265,0),(.155,.215,.150),rot=rotz(14)),ell((.0,.045,0),(.115,.085,.105)),k=.05); M=uni(M,ell((.045,.105,.070),(.045,.040,.038)),k=.02); arm=[]
    for i in range(8):
        a=math.radians(22.5+45*i); u=A([math.cos(a),0,math.sin(a)]); k=1 if i%2 else -1; t=A([-u[2],0,u[0]])*k; L=.44 if i%2 else .50; P=[u*.05+A([0,.02,0]),u*.14+A([0,-.035,0]),u*.24+A([0,-.075,0])+t*.015,u*.33+A([0,-.085,0])+t*.05,u*.40*L/.46+A([0,-.055,0])+t*.10,u*.43*L/.46+A([0,-.010,0])+t*.16,u*.39*L/.46+A([0,.015,0])+t*.195]; arm.append((u,ror(P,[.062,.050,.039,.029,.020,.013,.007])))
    G=uni(*[a for _,a in arm],k=.022)
    def delar(v):
        D=np.stack([f(v) for _,f in arm],0); i=D.argmin(0); m=D.min(0)<symm(M)(v)-.0; r=np.hypot(v[:,0],v[:,2]); return np.where(m,i+1,0),np.where(m,np.clip((r-.06)/.42+.15*(v[:,1]>-.03)*(r>.3),0,1),0)
    for i in range(8): u=arm[i][0]; d.piv[i+1]=[float(u[0]*.07),.01,float(u[2]*.07)]
    hel=lambda P:uni(symm(M),G,k=.03)(P); d.sdf(hel,(-.56,-.14,-.56),(.56,.52,.56),.0135,11000,delf=delar,ao=.06)
    for u,f in arm[:0]: pass
    q=paytan(symm(M),.055,.118,.3); d.oga((.055,.118,q[2]-.012),.030,platt=.8,ut=(.25,.15,1)); d.ogon=dict(iris='#f2d36b',pupill=.74,ring=.02,vit=0,lock='#b04a2c')
    def f2(X,Y):
        C=mix(rgb('#e98a5a')[None,None],rgb('#c2472e')[None,None],sm(-.05,.35,Y)[...,None]); q=fbm(X,Y,7,20,3); C=mix(C,rgb('#8f2c22')[None,None],(.6*sm(.50,.62,q))[...,None]); C=prickar(C,X,Y,110,(-.3,-.1),(.2,.48),.005,.014,'#ffd9b8',.75,7); C=mix(C,rgb('#ffd3ae')[None,None],(.55*sm(-.055,-.11,Y))[...,None]); return C
    d.extra=dict(glans=.6); return d.farg(f2)

def manta():
    d=Djur('manta',proj='xz'); d.tva=True; z=[0,.08,.16,.26,.36,.45,.50]; d.vinge(z,[.235,.245,.225,.13,.015,-.095,-.165],[-.265,-.255,-.20,-.155,-.145,-.170,-.190],[.066,.060,.045,.030,.018,.009,.003],[.0,.002,.004,.006,.004,-.004,-.012],nz=57,nc=16)
    K=uni(ell((.02,.0,0),(.255,.062,.115)),kon((-.20,.0,0),(-.30,.0,0),.035,.014),k=.04); K=minus(K,ell((.27,-.012,0),(.045,.020,.075)),.015); d.sdf(symm(K),(-.34,-.09,-.16),(.30,.09,.16),.012,2200,ao=.04)
    d.sdf(ror([(-.28,0,0),(-.45,.004,0),(-.66,.012,0)],[.011,.006,.002]),(-.68,-.02,-.02),(-.26,.03,.02),.005,260,ao=0); d.fena([(-.235,.02,0),(-.285,.012,0)],[(-.275,.055,0),(-.31,.03,0)],nx=6,nt=3)
    for s in(1,-1): d.fena([(.215,.004,s*.135),(.245,-.002,s*.098)],[(.315,-.045,s*.125),(.325,-.050,s*.085)],nx=7,nt=6,tjock=.012,art=0,buk=.01,d=1 if s>0 else 2); d.oga((.175,.012,s*.158),.016,platt=.7,bada=False,ut=(.3,.1,s))
    d.ogon=dict(iris='#2a2420',pupill=.55,ring=.15,vit=0,lock='#20242c')
    def f(X,Z,sida=1):
        z_=np.abs(Z); q=fbm(X,Z,9,10,3)
        if sida<0: C=np.ones(X.shape+(3,))*rgb('#f2f1ec'); C=mix(C,rgb('#5b6068')[None,None],(.85*sm(-.02,.05,(-(X)-.155+.10*z_+.05*(q-.5))))[...,None]*sm(.05,.2,z_)[...,None]); return prickar(C,X,Z,16,(-.15,-.14),(.02,.14),.006,.016,'#43474e',.9,5)
        C=mix(rgb('#23303f')[None,None],rgb('#33475a')[None,None],sm(.4,.6,q)[...,None]); a=np.hypot((X-.115-.28*(z_-.17))/.055,(z_-.185)/.115); C=mix(C,rgb('#dfe6e8')[None,None],(.92*(1-sm(.65,1.1,a+.35*(q-.5))))[...,None]); C=mix(C,rgb('#dfe6e8')[None,None],(.6*sm(.46,.50,z_))[...,None]); return C
    d.extra=dict(glans=.4); return d.farg(f)

def fjarilsfisk():
    d=Djur('fjarilsfisk'); x=[.50,.47,.41,.33,.20,.04,-.12,-.24,-.31,-.35]; t=[-.022,-.010,.025,.115,.215,.245,.205,.115,.055,.050]; b=[-.038,-.052,-.090,-.160,-.225,-.245,-.200,-.115,-.058,-.050]; w=[.003,.014,.030,.050,.064,.062,.045,.024,.012,.008]
    d.kropp(x,t,b,w,nx=40,nv=18,form=1.95); ft,fb=kurva(x[::-1],t[::-1]),kurva(x[::-1],b[::-1]); d.solfj((-.31,0,0),(-1,0,0),(0,1,0),.175,-34,34,.03,form=.06)
    q=np.linspace(.20,-.27,13); d.fena([(a,float(ft(a))-.01,0) for a in q],[(a-.035,float(ft(a))+.052+.055*sm(.05,-.22,a)-.05*sm(-.22,-.27,a),0) for a in q],nx=26,nt=4); q=np.linspace(.02,-.27,10); d.fena([(a,float(fb(a))+.01,0) for a in q],[(a-.035,float(fb(a))-.050-.055*sm(.0,-.2,a)+.05*sm(-.22,-.27,a),0) for a in q],nx=20,nt=4)
    for s in(1,-1): d.solfj((.19,-.055,s*.060),(-.85,.0,s*.45),(0,1,0),.145,-34,40,.02,nx=13,d=1 if s>0 else 2); d.solfj((.17,-.215,s*.02),(-.6,-.8,s*.15),(.7,-.4,0),.14,-12,12,.01,nx=7,nt=3)
    d.oga((.345,.005,.043),.030,platt=.55,ut=(.25,.1,1)); d.ogon=dict(iris='#4a3a20',pupill=.60,ring=.12,vit=0,lock='#20180f')
    def f(X,Y):
        u=np.clip((Y-fb(X))/np.maximum(ft(X)-fb(X),1e-3),0,1); C=mix(rgb('#fff3a8')[None,None],rgb('#ffc61a')[None,None],sm(.1,.8,u)[...,None]); L=np.sin((X*.75+Y*.66)*170); C=mix(C,rgb('#c97f10')[None,None],(.55*sm(.45,.95,L)*sm(.27,.18,X)*sm(-.33,-.25,X))[...,None]); C=mix(C,rgb('#fffdf0')[None,None],(.9*(1-sm(.018,.030,np.abs(X-.285-.10*Y))))[...,None]); C=mix(C,rgb('#14110e')[None,None],(1-sm(.026,.034,np.abs(X-.348+.12*Y)))[...,None]); C=mix(C,rgb('#14110e')[None,None],(1-sm(.85,1.05,np.hypot((X+.215)/.045,(Y-.075)/.055)))[...,None]); m=(Y>ft(X)+.003)|(Y<fb(X)-.003)|(X<-.345); h=np.where(Y>0,Y-ft(X),fb(X)-Y); C=np.where((m&(h>.045)&(X>-.34))[...,None],rgb('#2a1c0c')[None,None],C); C=mix(C,rgb('#fffbe8')[None,None],sm(-.435,-.46,X)[...,None]); C=streck(C,np.where(X>.455,Y+.029,1),.005,'#5a3a10',.9); return fenstr(C,m*1.,X*.3+Y,'#b57a10',.25,170)
    d.px=384; return d.farg(f)
ALLA=[clownfisk,skoldpadda,igelkottsfisk,blackfisk,manta,fjarilsfisk]
