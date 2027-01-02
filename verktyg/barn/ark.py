# Arktis djur
from ost import *
def stjartfena(x,y,spann,djup_,bak=.10,t=.030,k=3.0):      # valens stjärtfena, symmetrisk i z
    f=uni(kon((x,y,.0),(x-djup_*.55,y,spann*.55),t*1.25,t*1.15),kon((x-djup_*.55,y,spann*.55),(x-djup_*.95-bak*.2,y,spann),t*1.1,t*.35),kon((x-.01,y,.02),(x-djup_*.75,y,spann*.28),t*1.1,t*.9),k=.03); return platta(f,(x,y,0),(0,1,0),k)
def simfot(a,b,c,w0,w1,n,k=2.8):
    a,b,c,n=(A(q,float) for q in(a,b,c,n)); u=nrm((c-a)[None])[0]; n=n-(n@u)*u; b=b-nrm(n[None])[0]*((b-a)@nrm(n[None])[0]); return platta(uni(kon(a,b,w0,w1),kon(b,c,w1,w1*.62),k=.03),b,n,k)
def ryggprick(C,X,Y,f,a,n,lo,hi,r0,r1,seed): return prickar(C,X,Y,n,lo,hi,r0,r1,f,a,seed)

def vitval():
    d=Djur('vitval'); B=uni(ell((.05,0,0),(.31,.118,.118)),kon((-.10,.004,0),(-.40,.006,0),.088,.026),kon((.22,.005,0),(.33,.012,0),.088,.076),ell((.365,.048,0),(.075,.068,.070)),kon((.37,-.008,0),(.445,-.012,0),.044,.026),kon((.36,-.030,0),(.430,-.034,0),.036,.020),k=.045)
    B=minus(B,ell((.440,-.024,0),(.060,.0045,.060)),.008); S=stjartfena(-.385,.006,.165,.135); FL=simfot((.205,-.050,.090),(.140,-.100,.150),(.080,-.125,.185),.038,.046,(.25,.85,-.5)); f=lambda P:uni(uni(B,FL,k=.025),S,k=.03)(P)
    d.sdf(symm(f),(-.60,-.20,-.24),(.50,.17,.24),.0105,7500,delf=ledad(d,lambda Q:B(Q),[(1,2,FL,(.20,-.05,.09),(-.12,-.08,.10))]),ao=.07)
    q=paytan(symm(f),.345,.010,.3); d.oga((.345,.010,q[2]-.008),.0165,platt=.8,ut=(.35,.05,1)); d.ogon=dict(iris='#1b1512',pupill=.5,ring=.1,vit=0,lock='#dfe6ea')
    def g(X,Y):
        C=np.ones(X.shape+(3,))*rgb('#fbfbf7'); C=mix(C,rgb('#dfe9ef')[None,None],(.5*sm(-.03,-.12,Y)+.35*sm(.45,.62,fbm(X,Y,3,9,3)))[...,None]); C=streck(C,np.where(X>.352,Y+.026-.55*np.maximum(0,.385-X)**1.15-.02*sm(.40,.45,X),1),.0052,'#8b979f',.9); C=mix(C,rgb('#c3cfd6')[None,None],(.35*(1-sm(.5,1,np.hypot((X-.30)/.02,(Y-.0)/.09))))[...,None]); return C
    d.extra=dict(glans=.5); return d.farg(g)

def narval():
    d=Djur('narval'); B=uni(ell((-.06,0,0),(.27,.098,.100)),kon((-.16,.004,0),(-.40,.006,0),.072,.022),kon((.08,.004,0),(.16,.010,0),.078,.066),ell((.185,.026,0),(.066,.062,.062)),ell((.215,-.008,0),(.045,.036,.042)),k=.045); B=minus(B,ell((.255,-.014,0),(.042,.0045,.05)),.008)
    S=stjartfena(-.385,.006,.125,.105,t=.026); FL=simfot((.055,-.048,.072),(.005,-.082,.115),(-.035,-.098,.135),.028,.033,(.25,.85,-.5))
    def horn(P): q=P-A([.245,.004,.010]); h=np.clip(q[:,0]/.40,0,1); a=np.arctan2(q[:,2]-.0,q[:,1]); r=.0125*(1-h)+.0025; return (np.hypot(q[:,1]-.01*h,q[:,2])-r*(1+.20*np.sin(a*2+q[:,0]*190)))*.7+np.maximum(0,np.abs(q[:,0]-.20)-.20)
    f=lambda P:uni(uni(B,FL,k=.02),S,k=.03)(P); d.sdf(symm(f),(-.56,-.16,-.19),(.30,.13,.19),.0095,7000,delf=ledad(d,lambda Q:B(Q),[(1,2,FL,(.05,-.05,.072),(-.09,-.05,.07))]),ao=.06); d.sdf(horn,(.215,-.03,-.02),(.66,.035,.04),.0035,2600,ao=0)
    q=paytan(symm(f),.165,.006,.3); d.oga((.165,.006,q[2]-.007),.0140,platt=.8,ut=(.35,.05,1)); d.ogon=dict(iris='#1b1512',pupill=.5,ring=.1,vit=0,lock='#59636b')
    def g(X,Y):
        u=sm(-.085,.075,Y); C=mix(rgb('#eef0ea')[None,None],rgb('#7d8b93')[None,None],u[...,None]); q=fbm(X,Y,6,34,3); C=mix(C,rgb('#333d46')[None,None],(.85*sm(.50,.58,q+.10*(u-.5)))[...,None]); C=mix(C,rgb('#3a444c')[None,None],(.7*sm(.13,.22,X)*sm(-.02,.05,Y))[...,None]); C=mix(C,rgb('#3a444c')[None,None],(.7*sm(-.38,-.46,X))[...,None]); C=streck(C,np.where((X>.198)&(X<.27),Y+.0145-.5*np.maximum(0,.215-X),1),.0045,'#2a3138',.8); e=sm(.255,.270,X); H=mix(rgb('#f4ead0')[None,None],rgb('#c8ad7c')[None,None],(.5+.5*np.sin(X*190+Y*260))[...,None]); return mix(C,H,e[...,None])
    d.extra=dict(glans=.45); return d.farg(g)

def valross():
    d=Djur('valross'); B=uni(ell((-.02,-.005,0),(.33,.172,.175)),ell((.17,.02,0),(.20,.155,.155)),kon((.22,.05,0),(.34,.075,0),.125,.098),ell((.375,.085,0),(.085,.088,.090)),ell((.425,.050,.036),(.052,.050,.046)),kon((-.22,-.01,0),(-.40,-.02,0),.115,.045),k=.06); B=minus(B,ell((.478,.080,.018),(.012,.008,.012)),.006)
    T=uni(kon((.435,.030,.040),(.430,-.055,.046),.0165,.0145),kon((.430,-.055,.046),(.405,-.145,.048),.0145,.006),k=.01); FL=simfot((.17,-.085,.135),(.10,-.165,.205),(.015,-.20,.245),.050,.060,(.15,.75,-.62)); BK=simfot((-.37,-.02,.022),(-.455,-.025,.062),(-.545,-.022,.10),.038,.052,(.1,1,.1),2.6)
    f=lambda P:uni(uni(B,FL,k=.03),BK,k=.03)(P); d.sdf(symm(T),(.38,-.17,-.08),(.47,.05,.08),.006,900,art=5,ao=0); d.sdf(symm(f),(-.64,-.26,-.31),(.50,.20,.31),.0115,9500,delf=ledad(d,lambda Q:B(Q),[(1,2,FL,(.17,-.07,.13),(-.15,-.13,.12)),(3,4,BK,(-.37,-.02,.02),(-.17,0,.08))]),ao=.07)
    q=paytan(symm(f),.395,.118,.3); d.oga((.395,.118,q[2]-.007),.0165,platt=.85,ut=(.5,.25,1)); d.ogon=dict(iris='#2a160c',pupill=.5,ring=.1,vit=0,lock='#8a5a42')
    for s in(1,-1):
        for i in range(16): a=i%5; b=i//5; p=paytan(symm(f),.440+.009*b,.062-.011*a,.3) if s>0 else None; z=(.078-.008*b)*s; y=.066-.011*a; x=.442+.010*b; d.fena([(x,y+.0016,z*.9),(x,y-.0016,z*.9)],[(x+.030-.004*a,y-.022-.004*a,z*1.32),(x+.029-.004*a,y-.024-.004*a,z*1.32)],nx=2,nt=3,tjock=.0013,art=2)
    def g(X,Y):
        u=sm(-.16,.13,Y); C=mix(rgb('#c98e6c')[None,None],rgb('#9a674c')[None,None],u[...,None]); q=fbm(X,Y*1.0,2,16,4); C=mix(C,rgb('#7d5038')[None,None],(.45*sm(.42,.70,q))[...,None]); r=np.sin((X+.25*Y+.03*fbm(X,Y,5,12,2))*95); C=mix(C,rgb('#6a4230')[None,None],(.13*sm(.3,1,r)*sm(.37,.25,X)*sm(-.30,-.1,X))[...,None]); C=mix(C,rgb('#d9b596')[None,None],(.85*(1-sm(.75,1.05,np.hypot((X-.432)/.060,(Y-.045)/.050))))[...,None]); C=mix(C,rgb('#7a4f3a')[None,None],(.7*sm(-.38,-.46,X))[...,None]); C=mix(C,rgb('#3a221a')[None,None],(1-sm(.7,1.1,np.hypot((X-.476)/.014,(Y-.082)/.012)))[...,None]); return C
    d.extra=dict(glans=.35); return d.farg(g)

def isbjorn():
    d=Djur('isbjorn'); B=uni(ell((-.14,-.01,0),(.23,.130,.125)),ell((.02,.005,0),(.20,.120,.115)),kon((.10,.03,0),(.25,.085,0),.100,.066),ell((.300,.105,0),(.078,.066,.064)),kon((.33,.090,0),(.405,.072,0),.040,.030),k=.05); OR=platta(ell((.262,.170,.050),(.030,.026,.030)),(.262,.170,.05),(1,.1,.2),2.0); T=ell((-.375,.03,0),(.03,.025,.022)); H=uni(B,OR,T,k=.016); H=minus(H,ell((.425,.052,0),(.045,.004,.028)),.008)
    def ben(a,b,c,r0,r1,r2): return uni(kon(a,b,r0,r1),kon(b,c,r1,r2),ell(A(c,float)+A([.022,-.008,0]),(.050,.030,.042)),k=.03)
    F=ben((.07,-.035,.080),(.085,-.150,.092),(.10,-.245,.092),.066,.045,.036); K=ben((-.24,-.035,.075),(-.235,-.140,.085),(-.265,-.235,.085),.082,.052,.036); f=lambda P:uni(uni(H,F,k=.035),K,k=.035)(P)
    d.sdf(symm(f),(-.44,-.32,-.18),(.47,.23,.18),.0105,9500,delf=ledad(d,H,[(1,2,F,(.07,-.035,.08),(.03,-.21,0)),(3,4,K,(-.24,-.035,.075),(-.02,-.20,0))]),ao=.07)
    d.sdf(ell((.432,.084,0),(.020,.016,.020)),(.40,.05,-.03),(.47,.12,.03),.006,300,ao=0)
    q=paytan(symm(f),.338,.122,.3); d.oga((.338,.122,q[2]-.007),.0135,platt=.85,ut=(.55,.15,1)); d.ogon=dict(iris='#1b100a',pupill=.5,ring=.1,vit=0,lock='#e5dcc6')
    def g(X,Y):
        q=fbm(X*.5+Y*.3,Y,4,40,3); C=mix(rgb('#fffaf0')[None,None],rgb('#efe3c8')[None,None],sm(.35,.65,q)[...,None]); C=mix(C,rgb('#d9cbb0')[None,None],(.55*sm(-.06,-.26,Y))[...,None]); C=mix(C,rgb('#1d1a1a')[None,None],(1-sm(.90,1.1,np.hypot((X-.434)/.022,(Y-.084)/.018)))[...,None]); C=streck(C,np.where(X>.375,Y-.052-.25*np.maximum(0,.395-X),1),.0045,'#4a3c34',.9); C=mix(C,rgb('#c9a79a')[None,None],(.6*(1-sm(.4,1,np.hypot((X-.262)/.018,(Y-.172)/.018))))[...,None]); C=streck(C,np.where((Y<-.245)&(np.abs(((X*55)%1)-.5)<.16)&((np.abs(X-.15)<.035)|(np.abs(X+.215)<.035)),0,1),.01,'#3a322c',.5); return C
    d.extra=dict(glans=.12); return d.farg(g)

def polartorsk():
    d=Djur('polartorsk'); x=[.5,.48,.43,.33,.20,.05,-.12,-.28,-.38,-.43]; t=[.002,.026,.054,.086,.100,.088,.060,.034,.020,.018]; b=[-.014,-.040,-.062,-.090,-.108,-.102,-.066,-.032,-.018,-.016]; w=[.004,.034,.050,.062,.064,.055,.036,.018,.010,.006]
    d.kropp(x,t,b,w,nx=34,nv=14); ft,fb=kurva(x[::-1],t[::-1]),kurva(x[::-1],b[::-1]); d.solfj((-.38,0,0),(-1,0,0),(0,1,0),.19,-27,27,.04,form=-.30,nx=11,nt=4)
    for a,b_,h in((.16,.05,.085),(-.01,-.13,.07),(-.19,-.33,.055)): d.fena([(a,float(ft(a))-.006,0),(b_,float(ft(b_))-.005,0)],[(a-.03,float(ft(a))+h,0),((a+b_)/2-.04,float(ft((a+b_)/2))+h*.6,0),(b_-.03,float(ft(b_))+.01,0)],nx=6,nt=3)
    for a,b_,h in((-.03,-.16,.07),(-.20,-.34,.05)): d.fena([(a,float(fb(a))+.006,0),(b_,float(fb(b_))+.005,0)],[(a-.03,float(fb(a))-h,0),((a+b_)/2-.04,float(fb((a+b_)/2))-h*.6,0),(b_-.03,float(fb(b_))-.01,0)],nx=6,nt=3)
    for s in(1,-1): d.solfj((.24,-.03,s*.058),(-.9,-.1,s*.4),(0,1,0),.13,-20,20,.015,nx=7,nt=3,d=1 if s>0 else 2)
    d.oga((.405,.018,.043),.034,platt=.55,ut=(.2,.12,1)); d.ogon=dict(iris='#dcd6b8',pupill=.74,ring=.10,vit=0,lock='#6b6f72')
    def g(X,Y):
        C,u=fisk(X,Y,ft,fb,'#6a6a5e','#c3c8cb','#f5f6f4',.52,.86,.08,.40); C=prickar(C,X,Y,110,(-.4,0),(.44,.1),.003,.007,'#4e4a3e',.6,8); C=streck(C,np.where(X>.40,Y+.016-(X-.40)*.14,1),.006,'#54534b',.9); m=(Y>ft(X)+.003)|(Y<fb(X)-.003)|(X<-.425); C=np.where(m[...,None],rgb('#7f7f76')[None,None],C); return fenstr(C,m*1.,X+Y*.4,'#55554e',.4,200)
    d.px=384; d.extra=dict(glans=.6); return d.farg(g)

def kammanet():
    d=Djur('kammanet',proj='xz'); n=32; r_=kurva([0,.1,.3,.5,.7,.88,1],[.0,.13,.245,.285,.265,.19,.075]); H=lambda s:.40-.80*s
    def skal(k,inn,art=0):
        v=[];F=[];m=20
        for i in range(m):
            s=i/(m-1); r=float(r_(s))*k
            for j in range(n): a=2*np.pi*j/n; rr=r*(1-.055*(.5+.5*math.cos(a*8))*math.sin(math.pi*s)); v.append((rr*math.cos(a),H(s)*k,rr*math.sin(a)))
        for i in range(m-1):
            for j in range(n): q=(j+1)%n; a0,b0,c0,d0=i*n+j,i*n+q,(i+1)*n+j,(i+1)*n+q; F+=[[a0,b0,c0],[b0,d0,c0]]
        v=A(v); F=A(F); N=normaler(v,F); 
        if (N[:,[0,2]]*v[:,[0,2]]).sum()<0: F=F[:,::-1]; N=-N
        d.lagg(v,N,F,art=art)
    skal(1,False); d.sdf(uni(kon((0,.14,0),(0,-.28,0),.030,.075),ell((0,.28,0),(.022,.03,.022)),k=.05),(-.12,-.38,-.12),(.12,.34,.12),.016,700,art=4,ao=0)
    for i in range(8):
        a=math.radians(22.5+45*i); u=A([math.cos(a),0,math.sin(a)]); q=A([-u[2],0,u[0]]); s=np.linspace(.10,.90,18); R=[u*(float(r_(t))*1.005)+A([0,H(t),0]) for t in s]; d.fena([p-q*.017 for p in R],[p+q*.017 for p in R],nx=18,nt=2,tjock=.001,art=3)
    for s in(1,-1):
        P=[(s*.10,-.02,0),(s*.20,-.20,.02),(s*.25,-.48,-.02),(s*.20,-.78,.03),(s*.27,-1.10,0),(s*.22,-1.40,.02)]; d.sdf(ror(P,[.010,.008,.007,.006,.005,.003]),(-.36,-1.45,-.06),(.36,.02,.09),.012,500,ao=0,art=0)
        for i in range(26): t=.18+.8*i/25; y=-.1-1.25*t; x=s*(.215+.03*math.sin(y*6+1)); d.fena([(x,y,0),(x,y-.004,0)],[(x+s*.075,y-.085,.03*math.sin(i*2.1)),(x+s*.074,y-.088,.03*math.sin(i*2.1))],nx=2,nt=3,tjock=.001,art=0)
    def g(X,Z): C=np.ones(X.shape+(3,))*rgb('#d6ecf5'); return mix(C,rgb('#f3b7a0')[None,None],(.55*(1-sm(.03,.10,np.hypot(X,Z))))[...,None])
    d.px=128; d.extra=dict(genom=1); return d.farg(g)
ALLA=[vitval,narval,valross,isbjorn,polartorsk,kammanet]
