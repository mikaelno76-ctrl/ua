# Ubåten Knubbis, glaskupolen och kapten Mås
from ost import *
def torus(c,R,r,ax=2):
    c=A(c,float); i=[k for k in range(3) if k!=ax]
    return lambda P:np.hypot(np.hypot(P[:,i[0]]-c[i[0]],P[:,i[1]]-c[i[1]])-R,P[:,ax]-c[ax])-r
HAL=((.215,.005,.078),(-.045,.005,.078),(-.270,.010,.058))      # fönstren: x, y, radie
def ubat():
    d=Djur('ubat'); S=uni(ell((.03,0,0),(.42,.275,.275)),kon((-.15,.01,0),(-.43,.015,0),.205,.075),k=.06); KR=uni(torus((.05,.190,0),.252,.036,1),torus((.05,.224,0),.258,.024,1),k=.02); KB=platta(ell((.05,.15,0),(.262,.10,.262)),(.05,.15,0),(0,1,0),1.5); S=uni(S,KB,k=.03)
    KOL=platta(kon((-.20,-.275,0),(.18,-.275,0),.055,.055),(0,-.275,0),(0,0,1),1.5); PER=uni(kon((-.285,.10,0),(-.285,.43,0),.022,.019),kon((-.285,.43,0),(-.215,.445,0),.030,.036),k=.02)
    FU=platta(uni(kon((-.36,.06,0),(-.455,.235,0),.062,.040),k=.02),(-.4,.1,0),(0,0,1),2.0); FN=platta(uni(kon((-.36,-.04,0),(-.455,-.195,0),.062,.040),k=.02),(-.4,.1,0),(0,0,1),2.0); FS=platta(kon((-.36,.01,.04),(-.445,.01,.205),.058,.038),(-.36,.01,.04),(0,1,0),2.0)
    TR=uni(kon((.20,.115,.185),(.37,.150,.215),.020,.024),k=.01)      # bubbeltrumpeten
    def tratt(P): q=P-A([.37,.150,.215]); u=nrm(A([[.17,.035,.03]]))[0]; h=q@u; rr=np.linalg.norm(q-np.outer(h,u),axis=1); R=.022+.062*np.clip(h/.085,0,1)**2; D=np.maximum(np.maximum(np.abs(rr-R)-.009,-h-.01),h-.080)*.8; e=np.hypot(rr-.084,h-.082)-.0155; k=np.clip(.5+.5*(e-D)/.012,0,1); return e*(1-k)+D*k-.012*k*(1-k)
    f0=uni(S,KR,KOL,PER,FU,FN,symm(FS),k=.022)
    ZH=[float(paytan(S,x,y,.6)[2]) for x,y,_ in HAL]
    for (x,y,r_),z in zip(HAL,ZH): f0=uni(f0,(lambda c,R:symm(torus(c,R,.017)))((x,y,z-.010),r_),k=.008)
    f0=uni(f0,symm(uni(TR,tratt,k=.01)),k=.012); f0=uni(f0,lambda P:np.maximum(np.hypot(P[:,1]+.055,P[:,2])-.082,np.abs(P[:,0]-.415)-.035)-.014,k=.02)
    d.sdf(f0,(-.56,-.37,-.32),(.52,.52,.32),.0115,13000,ao=.06)
    # glaset i fönstren och strålkastaren lyser
    for (x,y,r_),z0 in zip(HAL,ZH):
        for s in(1,-1):
            n=18; zz=z0+.011; a=np.linspace(0,2*np.pi,n+1)[:-1]; v=np.vstack([[[x,y,s*(zz+.012)]],np.column_stack([x+np.cos(a)*r_*.93,y+np.sin(a)*r_*.93,np.full(n,s*zz)])]); F=A([[0,1+i,1+(i+1)%n] if s>0 else [0,1+(i+1)%n,1+i] for i in range(n)]); d.lagg(v,np.tile([0,0,float(s)],(n+1,1)),F,art=3)
    n=18; a=np.linspace(0,2*np.pi,n+1)[:-1]; v=np.vstack([[[.480,-.055,0]],np.column_stack([np.full(n,.455),-.055+np.sin(a)*.078,np.cos(a)*.078])]); F=A([[0,1+(i+1)%n,1+i] for i in range(n)]); d.lagg(v,np.tile([1.,0,0],(n+1,1)),F,art=3)
    # propellern: fyra runda blad
    NAV=ell((-.515,.015,0),(.050,.036,.036))
    def pf(P):
        D=NAV(P)
        for k in range(4): b=math.radians(90*k+20); c=A([-.512,.015+.085*math.cos(b),.085*math.sin(b)]); D=uni(lambda Q,D=D:D,(lambda c,b:ell(c,(.013,.082,.046),rot=rotx(math.degrees(b))@roty(24)))(c,b),k=.012)(P)
        return D
    d.sdf(pf,(-.60,-.19,-.20),(-.44,.22,.20),.0085,2600,ao=.03,delf=lambda v:(np.full(len(v),1),np.ones(len(v)))); d.piv[1]=[0,.015,0]
    def f(X,Y):
        v=-.055+.022*np.sin(X*13+.6); C=mix(rgb('#fff0d2')[None,None],rgb('#ff8a3d')[None,None],sm(v-.004,v+.004,Y)[...,None]); C=mix(C,rgb('#f2672a')[None,None],(.55*sm(.06,.25,Y))[...,None]); C=streck(C,Y-v-.018,.010,'#fff0d2',1.)
        m=(X<-.335)&((Y>.085)|(Y<-.060)); C=mix(C,rgb('#21a79c')[None,None],m[...,None]*1.); C=mix(C,rgb('#21a79c')[None,None],((X<-.445)*(np.abs(Y-.01)<.05)*(X>-.47))[...,None]*.0)
        C=mix(C,rgb('#ffcf4a')[None,None],((X<-.468))[...,None]*1.); m=((Y>.158)&(Y<.262)&(np.abs(X-.05)<.295)); C=mix(C,rgb('#21a79c')[None,None],m[...,None]*1.); m=(Y>.20)&(X<-.245); C=mix(C,rgb('#21a79c')[None,None],m[...,None]*1.); C=mix(C,rgb('#ffcf4a')[None,None],((X>-.240)&(X<-.17)&(Y>.40))[...,None]*1.); m=Y<-.268; C=mix(C,rgb('#21a79c')[None,None],m[...,None]*1.)
        for x,y,r_ in HAL: q=np.hypot(X-x,Y-y); C=mix(C,rgb('#ffcf4a')[None,None],((q<r_+.020)*1.)[...,None]); C=mix(C,rgb('#bdf1ff')[None,None],((q<r_-.009)*1.)[...,None]); C=mix(C,rgb('#f4fdff')[None,None],((np.hypot(X-x+r_*.3,Y-y-r_*.3)<r_*.30)*.9)[...,None])
        u=A([.17,.035]); u/=np.linalg.norm(u); h=(X-.37)*u[0]+(Y-.150)*u[1]; w=np.abs(-(X-.37)*u[1]+(Y-.150)*u[0]); m=((h>-.015)&(w<.100)&(h<.11))|((h>-.155)&(h<=0)&(w<.030)); C=mix(C,rgb('#ffcf4a')[None,None],m[...,None]*1.); C=mix(C,rgb('#21a79c')[None,None],((X>.372)&(np.abs(Y+.055)<.105)&(Y<.047))[...,None]*1.); C=mix(C,rgb('#fff6c8')[None,None],((X>.4535)&(np.abs(Y+.055)<.085))[...,None]*1.); return C
    d.extra=dict(glans=.9); d.px=640; return d.farg(f)
def kupol():
    d=Djur('kupol'); n=30; m=14; v=[];F=[]
    for i in range(m):
        a=np.pi*.5*i/(m-1); 
        for j in range(n): b=2*np.pi*j/n; v.append((.258*math.sin(a)*math.cos(b),.315*math.cos(a),.258*math.sin(a)*math.sin(b)))
    for i in range(m-1):
        for j in range(n): q=(j+1)%n; a0,b0,c0,d0=i*n+j,i*n+q,(i+1)*n+j,(i+1)*n+q; F+=[[a0,b0,c0],[b0,d0,c0]]
    v=A(v); F=A(F); N=normaler(v,F)
    if (N*v).sum()<0: F=F[:,::-1]; N=-N
    d.lagg(v,N,F); d.px=32; d.extra=dict(glans=1.6); return d.farg(lambda X,Y:np.ones(X.shape+(3,))*rgb('#e6fbff'))
def mas():      # kapten Mås: huvud med mössa, näbb (led 2), huvudet (led 1), vingar (led 3 och 4)
    d=Djur('mas'); H=uni(ell((.02,.19,0),(.155,.150,.145)),ell((.06,.17,0),(.12,.115,.125)),k=.03); K=uni(ell((-.02,-.10,0),(.17,.19,.165)),kon((0,.02,0),(.01,.12,0),.105,.105),k=.05); hel=uni(H,K,k=.04)
    d.sdf(symm(hel),(-.24,-.30,-.22),(.24,.38,.22),.0135,3600,ao=.06,delf=lambda v:(np.where(v[:,1]>.03,1,0),np.where(v[:,1]>.03,np.clip((v[:,1]-.03)/.10,0,1),0))); d.piv[1]=[0,.06,0]
    NO=uni(kon((.145,.175,0),(.285,.165,0),.042,.030),kon((.285,.165,0),(.325,.130,0),.030,.014),k=.02); NU=platta(kon((.130,.135,0),(.275,.125,0),.036,.022),(.14,.135,0),(0,1,0),1.5)
    d.sdf(NO,(.08,.08,-.07),(.36,.24,.07),.0085,900,ao=0,delf=lambda v:(np.full(len(v),1),np.ones(len(v)))); d.sdf(NU,(.08,.08,-.06),(.32,.19,.06),.0085,600,ao=0,delf=lambda v:(np.full(len(v),2),np.ones(len(v)))); d.piv[2]=[.12,.14,0]
    MO=uni(ell((-.01,.345,0),(.165,.060,.160)),lambda P:np.maximum(np.hypot(P[:,0]-.0,P[:,2])-.128,np.abs(P[:,1]-.295)-.034)-.006,k=.012); SK=platta(ell((.125,.268,0),(.085,.022,.105),rot=rotz(-14)),(.12,.27,0),(0,1,0),1.2); M=uni(MO,SK,ell((.128,.318,0),(.020,.028,.030)),k=.008); d.sdf(M,(-.20,.22,-.19),(.24,.42,.19),.0115,2600,ao=.03,delf=lambda v:(np.full(len(v),1),np.ones(len(v))))
    V=platta(uni(kon((.0,-.02,.145),(-.10,-.14,.175),.085,.070),kon((-.10,-.14,.175),(-.20,-.27,.150),.070,.020),k=.03),(-.05,-.1,.16),(.15,.1,1),2.4)
    d.sdf(symm(V),(-.28,-.34,-.26),(.12,.10,.26),.0125,1800,ao=.03,delf=lambda v:(np.where(v[:,2]>0,3,4),np.clip((.04-v[:,1])/.12,0,1))); d.piv[3]=[.0,.03,.14]; d.piv[4]=[.0,.03,-.14]
    q=paytan(symm(hel),.110,.215,.4); d.oga((.110,.215,q[2]-.020),.046,platt=.8,ut=(.55,.15,1),d=1,w=1); d.ogon=dict(iris='#f5c542',pupill=.66,ring=.14,vit=0,lock='#f3f1ea')
    def f(X,Y):
        C=np.ones(X.shape+(3,))*rgb('#fdfcf7'); C=mix(C,rgb('#9fb1bd')[None,None],((Y<.045)*sm(.02,-.02,X+.35*(Y+.05)))[...,None]); C=mix(C,rgb('#3d4a54')[None,None],((X<-.155)&(Y<-.17))[...,None]*1.); C=mix(C,rgb('#ffb1a0')[None,None],(.55*(1-sm(.5,1,np.hypot((X-.085)/.040,(Y-.150)/.026))))[...,None]); C=mix(C,rgb('#ffb02e')[None,None],((X>.163)&(Y<.225)&(Y>.06))[...,None]*1.); C=mix(C,rgb('#e9502f')[None,None],((X>.255)&(X<.300)&(Y<.140)&(Y>.06))[...,None]*.8)
        m=Y>.262; C=mix(C,rgb('#1f3a66')[None,None],m[...,None]*1.); m=Y>.312; C=mix(C,rgb('#fdfcf7')[None,None],m[...,None]*1.); C=mix(C,rgb('#ffcf4a')[None,None],((np.abs(Y-.318)<.007)&(X<.12))[...,None]*1.); C=mix(C,rgb('#ffcf4a')[None,None],(np.hypot(X-.133,Y-.318)<.026)[...,None]*1.); m=(X>.10)&(Y>.228)&(Y<.30)&(Y<.268+.2*(.16-X)+.02); C=mix(C,rgb('#16294a')[None,None],m[...,None]*1.); return C
    d.extra=dict(glans=.3); d.px=384; return d.farg(f)
def snacka():      # en sjöstjärna till botten
    d=Djur('sjostjarna'); f=uni(*[kon((0,.0,0),(.42*math.cos(a),-.02,.42*math.sin(a)),.115,.045) for a in np.radians([18+72*i for i in range(5)])],k=.05); f=platta(f,(0,0,0),(0,1,0),1.6); d.proj='xz'; d.sdf(f,(-.55,-.14,-.55),(.55,.14,.55),.022,1400,ao=.05)
    def g(X,Z): r=np.hypot(X,Z); a=np.arctan2(Z,X); C=np.ones(X.shape+(3,))*rgb('#ffffff'); q=np.cos(a*5-math.radians(90)); return mix(C,rgb('#ffe9c9')[None,None],(.0+.6*(np.sin(r*70)>.6)*(np.cos(5*(a-math.radians(18)))>.8))[...,None])
    d.px=128; return d.farg(g)
def ljuskon():
    d=Djur('ljuskon'); n=28; v=[];F=[]
    for i in range(2):
        for j in range(n): b=2*np.pi*j/n; v.append(((.02+.34*i)*math.cos(b),-i*1.,(.02+.34*i)*math.sin(b)))
    for j in range(n): q=(j+1)%n; F+=[[j,q,n+j],[q,n+q,n+j]]
    v=A(v); d.lagg(v,nrm(v*A([1,0,1])),A(F)); d.px=32; return d.farg(lambda X,Y:np.ones(X.shape+(3,)))
ALLA=[ubat,kupol,mas,snacka,ljuskon]
