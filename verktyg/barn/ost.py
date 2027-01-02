# Östersjöns djur
from hav import *
def fisk(X,Y,ft,fb,rygg,sida,buk,r0=.52,r1=.86,b0=.10,b1=.40):
    t,b=ft(X),fb(X); u=np.clip((Y-b)/np.maximum(t-b,1e-3),0,1); C=mix(rgb(buk)[None,None],rgb(sida)[None,None],sm(b0,b1,u)[...,None]); C=mix(C,rgb(rygg)[None,None],sm(r0,r1,u)[...,None]); return C,u
def streck(C,d,w,f,a=1.0): return mix(C,rgb(f)[None,None],(a*(1-sm(w*.5,w,np.abs(d))))[...,None])
def prickar(C,X,Y,n,lo,hi,r0,r1,f,a=1.,seed=1,kant=.35):
    r=np.random.RandomState(seed)
    for _ in range(n): x,y,q=r.uniform(lo[0],hi[0]),r.uniform(lo[1],hi[1]),r.uniform(r0,r1); d=np.hypot((X-x)*r.uniform(.8,1.2),Y-y)/q; C=mix(C,rgb(f)[None,None],(a*(1-sm(1-kant,1,d)))[...,None])
    return C
def fenstr(C,mask,t,f,a=.35,n=60): return mix(C,rgb(f)[None,None],(mask*a*(.5+.5*np.sin(t*n)))[...,None])

def stromming():
    d=Djur('stromming'); x=[.5,.47,.42,.30,.15,0,-.15,-.28,-.37,-.41]; t=[-.002,.022,.045,.082,.100,.096,.075,.045,.026,.024]; b=[-.008,-.038,-.062,-.098,-.116,-.114,-.090,-.050,-.027,-.024]; w=[.002,.020,.033,.044,.050,.048,.036,.021,.011,.006]
    d.kropp(x,t,b,w,nx=34,nv=14); d.fena([(-.385,.020,0),(-.405,0,0),(-.385,-.020,0)],[(-.60,.150,0),(-.56,.10,0),(-.475,0,0),(-.56,-.105,0),(-.60,-.155,0)],nx=13,nt=4,vass=True)
    d.fena([(.06,.092,0),(-.08,.084,0)],[(.00,.185,0),(-.07,.125,0),(-.115,.098,0)],nx=7,nt=3); d.fena([(-.17,-.082,0),(-.31,-.040,0)],[(-.20,-.130,0),(-.33,-.062,0)],nx=6,nt=3); d.fena([(.02,-.110,0),(-.04,-.107,0)],[(-.03,-.165,.012),(-.06,-.14,.01)],nx=5,nt=3)
    [d.solfj((.285,-.072,s*.038),(-.9,-.25,s*.3),(0,1,0),.12,-16,12,.012,nx=7,nt=3,d=1 if s>0 else 2) for s in(1,-1)]
    d.oga((.415,.006,.024),.027,platt=.55,ut=(.15,.1,1)); d.ogon=dict(iris='#e9e2c6',pupill=.80,ring=.10,vit=0,lock='#5b7f95')
    ft,fb=kurva(x[::-1],t[::-1]),kurva(x[::-1],b[::-1])
    def f(X,Y):
        C,u=fisk(X,Y,ft,fb,'#2c5c7c','#b9cfda','#f4f6f3',.58,.84,.05,.35); C=C*(1+.10*(brus(X,Y,0,60)-.5))[...,None]; C=mix(C,rgb('#9fd6c6')[None,None],(.35*np.exp(-((u-.66)/.05)**2))[...,None]); g=np.hypot((X-.25)/.9,Y+.01)-.085; C=streck(C,np.where(X<.32,g,1),.010,'#7d97a6',.8); C=streck(C,np.where(X>.43,Y+.018-(X-.43)*.25,1),.006,'#49606e',.9); m=(Y>ft(X)+.004)|(Y<fb(X)-.004)|(X<-.40); C=np.where(m[...,None],rgb('#8fa9b8')[None,None],C); return fenstr(C,m*1.,X+Y*.4,'#5d7787',.5,220)
    d.px=384; d.extra=dict(glans=.9); return d.farg(f)

def torsk():
    d=Djur('torsk'); x=[.50,.48,.43,.33,.20,.05,-.10,-.25,-.36,-.42]; t=[.004,.034,.070,.120,.150,.140,.108,.066,.036,.030]; b=[-.018,-.052,-.086,-.128,-.168,-.172,-.128,-.066,-.034,-.028]; w=[.004,.040,.066,.092,.104,.098,.072,.040,.018,.009]
    d.kropp(x,t,b,w,nx=44,nv=20,form=2.15)
    d.solfj((-.36,0,0),(-1,0,0),(0,1,0),.225,-31,31,.05,form=-.07)
    for a,b_,h in((.20,.06,.118),(.035,-.13,.090),(-.155,-.325,.066)): f=kurva(x[::-1],t[::-1]); d.fena([(a,float(f(a))-.008,0),((a+b_)/2,float(f((a+b_)/2))-.006,0),(b_,float(f(b_))-.006,0)],[(a-.035,float(f(a))+h,0),((a+b_)/2-.03,float(f((a+b_)/2))+h*.72,0),(b_-.035,float(f(b_))+.012,0)],nx=8,nt=4)
    for a,b_,h in((-.02,-.17,.085),(-.19,-.335,.062)): f=kurva(x[::-1],b[::-1]); d.fena([(a,float(f(a))+.008,0),((a+b_)/2,float(f((a+b_)/2))+.006,0),(b_,float(f(b_))+.006,0)],[(a-.04,float(f(a))-h,0),((a+b_)/2-.035,float(f((a+b_)/2))-h*.7,0),(b_-.03,float(f(b_))-.012,0)],nx=8,nt=4)
    for s in(1,-1): d.solfj((.245,-.040,s*.090),(-.9,0,s*.42),(0,1,0),.165,-34,26,.02,d=1 if s>0 else 2); d.solfj((.265,-.140,s*.035),(-.8,-.5,s*.3),(0,1,0),.12,-18,12,.01,nx=7,nt=3,d=3 if s>0 else 4)
    d.sdf(ror([(.405,-.085,0),(.395,-.118,0),(.375,-.145,0)],[.009,.006,.003]),(.35,-.17,-.02),(.43,-.06,.02),.003,160,ao=0)
    d.oga((.385,.040,.062),.036,platt=.6,ut=(.25,.18,1)); d.ogon=dict(iris='#c9a256',pupill=.72,ring=.12,vit=0,lock='#6b6a45')
    ft,fb=kurva(x[::-1],t[::-1]),kurva(x[::-1],b[::-1])
    def f(X,Y):
        C,u=fisk(X,Y,ft,fb,'#5d6238','#a79a61','#f3efdf',.45,.92,.12,.48); q=fbm(X,Y,1,22,3); k=sm(.50,.60,q)*sm(.34,.5,u); C=mix(C,rgb('#5a4c24')[None,None],(.55*k)[...,None]); C=prickar(C,X,Y,150,(-.38,-.03),(.40,.14),.005,.011,'#5b4a22',.55,4)
        L=.035+.055*sm(-.12,.22,X); C=streck(C,np.where(X<.28,Y-L,1),.013,'#f0ead0',.95); g=np.hypot((X-.19)/.95,(Y+.02)/1.15)-.115; C=streck(C,np.where((X>.20)&(np.abs(Y+.02)<.11),g,1),.011,'#6a5a34',.8); C=streck(C,np.where(X>.395,Y+.030-(X-.395)*.17,1),.008,'#4b3c22',.95)
        m=(Y>ft(X)+.003)|(Y<fb(X)-.003)|(X<-.415); C=np.where(m[...,None],mix(rgb('#8b8250')[None,None],rgb('#c9bd8c')[None,None],sm(0,.12,np.maximum(Y-ft(X),fb(X)-Y))[...,None]),C); return fenstr(C,m*1.,X*1.0+Y*.35,'#5d552f',.55,190)
    return d.farg(f)

def sjurygg():
    d=Djur('sjurygg'); K=ell((.02,.02,0),(.33,.30,.235)); H=ell((.23,-.01,0),(.20,.19,.185)); L=[K,H,kon((-.24,.0,0),(-.38,.0,0),.115,.055),kon((.05,.27,0),(-.10,.27,0),.055,.05),ell((.06,-.245,0),(.13,.05,.11))]
    bul=[]
    for rad,(y0,z0,k,r) in enumerate(((.262,.085,7,.022),(.13,.222,9,.024),(-.06,.232,9,.023),(-.19,.150,7,.020))):
        for i in range(k): X0=.24-.52*i/(k-1); q=1-((X0-.02)/.36)**2; bul.append((X0,y0*max(.3,q)**.5,z0*max(.25,q)**.5,r*(.75+.25*q)))
    F0=uni(*L,k=.08)
    def F(P):
        Q=np.column_stack([P[:,0],P[:,1],np.abs(P[:,2])]); D=F0(Q); near=D<.06; 
        for x,y,z,r in bul: e=np.linalg.norm(Q-A([x,y,z]),axis=1)-r; h=np.clip(.5+.5*(e-D)/.018,0,1); D=e*(1-h)+D*h-.018*h*(1-h)
        return D
    M=minus(F,ell((.405,-.055,0),(.062,.015,.090)),.02); d.sdf(M,(-.46,-.34,-.30),(.48,.40,.30),.0155,7000)
    d.solfj((-.35,0,0),(-1,0,0),(0,1,0),.215,-38,38,.05,d=5,piv=(-.37,0,0)); d.fena([(-.19,.18,0),(-.27,.13,0),(-.335,.065,0)],[(-.235,.285,0),(-.33,.265,0),(-.40,.145,0)],nx=11,nt=4,d=6,piv=(-.26,.13,0)); d.fena([(-.19,-.16,0),(-.27,-.11,0),(-.335,-.055,0)],[(-.235,-.265,0),(-.33,-.245,0),(-.40,-.135,0)],nx=11,nt=4,d=7,piv=(-.26,-.11,0))
    for s in(1,-1): d.solfj((.15,-.045,s*.205),(-.85,-.05,s*.50),(0,1,0),.205,-62,48,.045,nx=17,nt=5,d=1 if s>0 else 2,form=.12)
    d.oga((.300,.070,.140),.046,platt=.7,ut=(.45,.25,1)); d.ogon=dict(iris='#d97b2c',pupill=.66,ring=.18,vit=0,lock='#3f7d78')
    def f(X,Y):
        t=sm(-.30,.06,Y+.10*(X-.1)); C=mix(rgb('#f08a4b')[None,None],rgb('#4f9a94')[None,None],t[...,None]); C=mix(C,rgb('#2f6f74')[None,None],sm(.10,.30,Y)[...,None]); q=fbm(X,Y,2,16,3); C=mix(C,rgb('#2c5f63')[None,None],(.5*sm(.52,.62,q)*sm(-.05,.1,Y))[...,None]); C=prickar(C,X,Y,60,(-.35,-.2),(.38,.3),.006,.013,'#d7efe2',.35,2); m=(X<-.36)|(np.abs(Y)>.20)&(X<-.19); C=np.where(m[...,None],rgb('#5fb0a3')[None,None],C); return fenstr(C,m*1.,Y*1.0+X*.2,'#2b6668',.6,170)
    d.extra=dict(glans=.45); return d.farg(f)

def grasal():
    d=Djur('grasal'); B=uni(ell((.02,0,0),(.33,.135,.14)),ell((.20,.015,0),(.20,.118,.122)),kon((.26,.030,0),(.37,.060,0),.092,.070),ell((.408,.070,0),(.088,.083,.080)),kon((.43,.048,0),(.505,.030,0),.050,.041),kon((-.20,-.004,0),(-.40,-.012,0),.095,.040),k=.06)
    B=uni(B,ell((.487,.030,.022),(.034,.028,.026)),ell((.487,.030,-.022),(.034,.028,.026)),k=.014); B=minus(B,ell((.536,.052,.014),(.014,.010,.006)),.006); B=minus(B,ell((.536,.052,-.014),(.014,.010,.006)),.006)
    def skovel(a,b,c,w0,w1,t):      # en platt fena mellan punkterna
        a,b,c=map(lambda q:A(q,float),(a,b,c)); u=nrm((c-a)[None])[0]; 
        def f(P): D=uni(kon(a,b,w0,w1),kon(b,c,w1,w1*.72),k=.03)(P); return D
        return f
    def platt(f,c,n,k,L=None):      # pressar ihop längs n, tvärs fenans längd L
        n=A(n,float); u=nrm(A(L,float)[None])[0]; n=nrm((n-(n@u)*u)[None])[0]; c=A(c,float); return lambda P:f(P+np.outer((P-c)@n,n)*(k-1))/1.0*(1/k)*1.6
    FL=platt(skovel((.17,-.055,.115),(.08,-.125,.185),(-.03,-.165,.225),.040,.048,0),(.17,-.055,.115),(.15,.75,-.62),3.2,(-.20,-.11,.11))
    BK=platt(skovel((-.37,-.012,.018),(-.46,-.010,.046),(-.555,-.004,.072),.030,.040,0),(-.37,-.012,.018),(.12,0,1),2.6,(-.185,.008,.054))
    def hel(P): Q=np.column_stack([P[:,0],P[:,1],np.abs(P[:,2])]); return uni(uni(B,FL,k=.03),BK,k=.025)(Q)
    def delar(v):
        d_=np.zeros(len(v),int); w=np.zeros(len(v)); Q=np.column_stack([v[:,0],v[:,1],np.abs(v[:,2])]); m=(FL(Q)<B(Q))&(Q[:,2]>.10); t=np.clip((.17-v[:,0])/.20,0,1); d_[m]=np.where(v[m,2]>0,1,2); w[m]=t[m]; m2=v[:,0]<-.40; d_[m2]=np.where(v[m2,2]>0,3,4); w[m2]=np.clip((-.38-v[m2,0])/.18,0,1); return d_,w
    d.piv[1]=[.16,-.05,.115]; d.piv[2]=[.16,-.05,-.115]; d.piv[3]=[-.38,-.01,.015]; d.piv[4]=[-.38,-.01,-.015]
    d.sdf(hel,(-.62,-.22,-.28),(.56,.17,.28),.0105,9000,delf=delar,ao=.07)
    q=paytan(hel,.445,.096,.3); d.oga((.445,.096,q[2]-.011),.027,platt=.85,ut=(.50,.22,1)); d.ogon=dict(iris='#1a120c',pupill=.5,ring=.1,vit=0,lock='#5a5c60')
    for s in(1,-1):
        for i in range(5): y=.026-.009*i; d.fena([(.495,y+.0012,s*.042),(.495,y-.0012,s*.042)],[(.47-.006*i,y-.018-.006*i,s*.110),(.469-.006*i,y-.019-.006*i,s*.110)],nx=2,nt=4,tjock=.0006,art=2)
    def f(X,Y):
        u=sm(-.13,.10,Y-.10*X); C=mix(rgb('#d9dad4')[None,None],rgb('#6e7378')[None,None],u[...,None]); C=mix(C,rgb('#565b61')[None,None],sm(.55,1,u)[...,None]*.6); q=fbm(X,Y,3,13,3); C=mix(C,rgb('#3c4046')[None,None],(.85*sm(.555,.615,q)*sm(.44,.34,X))[...,None]); C=prickar(C,X,Y,70,(-.36,-.12),(.33,.12),.007,.017,'#393d43',.75,9); C=mix(C,rgb('#8a8d8f')[None,None],(sm(.37,.45,X)*.35)[...,None]); C=mix(C,rgb('#25272b')[None,None],sm(.515,.532,X)[...,None]); C=streck(C,np.where((X>.445),Y-.012-(X-.445)*.10+.10*np.maximum(0,.47-X),1),.005,'#3a3c40',.9); m=sm(-.40,-.47,X); C=mix(C,rgb('#5e6369')[None,None],m[...,None]*.7); return C
    d.extra=dict(glans=.55); return d.farg(f)

def manet():
    d=Djur('manet',proj='xz'); n=40; ring=18
    def skal(R,H,inn,art,tj=0):      # klockan, sedd uppifrån rund
        v=[];F=[]
        for i in range(ring):
            s=i/(ring-1); a=s*np.pi*.5; r=R*math.sin(a)**.92; y=H*math.cos(a)**.85-tj
            for k in range(n): b=2*np.pi*k/n; rr=r*(1-.030*(s**6)*(.5+.5*math.cos(b*8))); v.append((rr*math.cos(b),y,rr*math.sin(b)))
        for i in range(ring-1):
            for k in range(n): q=(k+1)%n; a0,b0,c0,d0=i*n+k,i*n+q,(i+1)*n+k,(i+1)*n+q; F+=[[a0,b0,c0],[b0,d0,c0]] if not inn else [[a0,c0,b0],[b0,c0,d0]]
        v=A(v); F=A(F); N=normaler(v,F); 
        if (N[:,1].sum()<0)!=bool(inn): F=F[:,::-1]; N=-N
        d.lagg(v,N,F,art=art)
    skal(.46,.20,False,0); skal(.45,.20,True,0,.035)
    for i in range(4):      # de fyra hästskorna
        a=math.radians(45+90*i); c=A([.155*math.cos(a),.105,.155*math.sin(a)]); pts=[c+A([.085*math.cos(a+q),.012,.085*math.sin(a+q)]) for q in np.radians(np.linspace(-130,130,9)+180)]; d.sdf(ror(pts,[.017]*9),(-.34,.05,-.34),(.34,.18,.34),.010,500,art=4,ao=0)
    for i in range(4):      # munarmarna
        a=math.radians(90*i); u=A([math.cos(a),0,math.sin(a)]); q=A([-u[2],0,u[0]]); 
        for s in(1,-1): d.fena([tuple(u*.02+A([0,.06,0])),tuple(u*.05+A([0,-.12,0])),tuple(u*.07+A([0,-.34,0]))],[tuple(u*.05+q*s*.03+A([0,.05,0])),tuple(u*.11+q*s*.075+A([0,-.14,0])),tuple(u*.10+q*s*.03+A([0,-.40,0]))],nx=14,nt=4,art=0,tjock=.004)
    for i in range(44): a=2*np.pi*i/44; c=A([.452*math.cos(a),.0,.452*math.sin(a)]); t=A([-math.sin(a),0,math.cos(a)])*.0035; d.fena([tuple(c+t),tuple(c-t)],[tuple(c*1.01+t*.4+A([0,-.13,0])),tuple(c*1.01-t*.4+A([0,-.13,0]))],nx=2,nt=5,tjock=.001,art=0)
    def f(X,Z):
        r=np.hypot(X,Z); a=np.arctan2(Z,X); C=np.ones(X.shape+(3,))*rgb('#cfe4f2'); C=mix(C,rgb('#a9c4ea')[None,None],(.5*sm(.28,.45,r)*(.5+.5*np.sin(a*32)))[...,None]); g=np.full(X.shape,9.)
        for i in range(4): b=math.radians(45+90*i); dx,dz=X-.155*math.cos(b),Z-.155*math.sin(b); g=np.minimum(g,np.abs(np.hypot(dx,dz)-.085))
        C=mix(C,rgb('#c26ad0')[None,None],(1-sm(.014,.035,g))[...,None]); return mix(C,rgb('#8f74d8')[None,None],sm(.435,.455,r)[...,None]*.6)
    d.px=256; d.extra=dict(genom=1); return d.farg(f)

def flundra():
    d=Djur('flundra',proj='xz'); x=[.44,.42,.37,.25,.08,-.10,-.26,-.36,-.40]; w=[.004,.05,.10,.185,.225,.190,.105,.045,.035]; t=[.004,.022,.036,.050,.056,.046,.030,.018,.014]; b=[-.004,-.014,-.018,-.020,-.020,-.018,-.014,-.010,-.008]
    d.kropp(x,t,b,w,nx=38,nv=20,form=1.9); fw=kurva(x[::-1],w[::-1])
    for s in(1,-1): xs=np.linspace(.33,-.345,12); d.fena([(q,.004,s*float(fw(q))*.93) for q in xs],[(q-.030,.0,s*(float(fw(q))+.075*math.sin(math.pi*min(1,max(0,(.36-q)/.70)))**.7)) for q in xs],nx=26,nt=4,tjock=.006,d=1 if s>0 else 2,piv=(0,0,s*.15))
    d.fena([(-.385,.002,.032),(-.395,.002,0),(-.385,.002,-.032)],[(-.535,.002,.085),(-.56,.002,0),(-.535,.002,-.085)],nx=9,nt=4,tjock=.006); d.fena([(.18,.045,.035),(.15,.05,-.005)],[(.08,.105,.05),(.06,.095,.01)],nx=5,nt=3,d=3)
    for c in((.345,.046,.028),(.325,.050,-.034)): d.sdf(ell((c[0],c[1]-.012,c[2]),(.032,.026,.030)),(c[0]-.05,c[1]-.05,c[2]-.05),(c[0]+.05,c[1]+.05,c[2]+.05),.008,260,ao=0); d.oga((c[0]+.004,c[1]+.003,c[2]),.022,platt=.9,bada=False,ut=(.35,.9,.25 if c[2]>0 else -.1))
    d.ogon=dict(iris='#d7b25a',pupill=.70,ring=.16,vit=0,lock='#7a6a48')
    def f(X,Z):
        q=fbm(X,Z,4,14,4); C=mix(rgb('#8d7a52')[None,None],rgb('#5c5038')[None,None],sm(.40,.62,q)[...,None]); C=mix(C,rgb('#b8a679')[None,None],(.6*sm(.60,.70,fbm(X,Z,8,24,2)))[...,None]); C=prickar(C,X,Z,46,(-.34,-.24),(.28,.24),.012,.021,'#e07a35',.9,5); C=prickar(C,X,Z,50,(-.36,-.27),(.3,.27),.006,.012,'#e6dbb4',.6,6); C=streck(C,np.where(X<.26,Z-.03*sm(0,.25,X),1),.010,'#4b412d',.7); m=np.abs(Z)>fw(np.clip(X,-.4,.44))+.002; C=np.where(m[...,None],C*.92+.05,C); return fenstr(C,m*1.,X-np.abs(Z)*.3,'#4b412d',.5,200)
    return d.farg(f)
ALLA=[stromming,torsk,sjurygg,grasal,manet,flundra]
