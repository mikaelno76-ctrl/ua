# Öarna och det som växer och ligger på botten. Allt ses från ett håll, så färgerna målas rakt framifrån.
from bat import *
def sten(namn,seed,a,b,f1,f2,r=(.45,.30,.38),hop=3,px=192,mark=None):
    d=Djur(namn); q=np.random.RandomState(seed); L=[ell((0,.05,0),r,rot=rotz(q.uniform(-14,14)))]+[ell((q.uniform(-.32,.32),q.uniform(-.02,.10),q.uniform(-.15,.2)),A(r)*q.uniform(.45,.75),rot=rotz(q.uniform(-30,30))) for _ in range(hop)]; f=uni(*L,k=.05); g=lambda P:f(P)+.035*(fbm(P[:,0]*1.0+P[:,2]*.7,P[:,1]+P[:,2]*.4,P[:,2]*3+seed,5,3)-.5)
    d.sdf(g,(-.8,-.30,-.6),(.8,.52,.65),.028,2200,ao=.12)
    def h(X,Y): C=mix(rgb(f1)[None,None],rgb(f2)[None,None],sm(.38,.62,fbm(X,Y,seed,9,4))[...,None]); C=C*(.88+.24*fbm(X,Y,seed+3,38,2))[...,None]; return mark(C,X,Y) if mark else C
    d.px=px; return d.farg(h)
def blad(namn,n,h,b,f1,f2,seed=1,spets=1.,bojt=.10,px=64,nt=8,bred=.5):      # tuvor av sjögräs och tång: vajar i strömmen
    d=Djur(namn); q=np.random.RandomState(seed)
    for i in range(n):
        x,z=q.uniform(-bred,bred)*.5,q.uniform(-.25,.25); H=h*q.uniform(.65,1); a=q.uniform(-.5,.5); u=A([math.cos(a),0,math.sin(a)]); s_=q.uniform(-1,1)*bojt; W=b*q.uniform(.8,1.2)
        R=[A([x+s_*t*t,H*t,z])-u*W*(1-t*t*spets*.9) for t in np.linspace(0,1,nt)]; U=[A([x+s_*t*t,H*t,z])+u*W*(1-t*t*spets*.9) for t in np.linspace(0,1,nt)]; d.fena(R,U,nx=nt,nt=2,tjock=.001,art=2)
    d.px=px; return d.farg(lambda X,Y:mix(rgb(f1)[None,None],rgb(f2)[None,None],np.clip(Y/h,0,1)[...,None]))
def o(namn,f,lo,hi,steg,tri,farg,px=768,ljus=(),ao=.08,glans=.1):
    d=Djur(namn); d.sdf(f,lo,hi,steg,tri,ao=ao)
    for c,r_ in ljus: d.klot(c,r_,art=3,n=10,m=7)
    d.px=px; d.extra=dict(glans=glans); return d.farg(farg)
def berg(P,pts,k,br,s,seed): f=uni(*pts,k=k); return f(P)+br*(fbm(P[:,0],P[:,1]+P[:,2]*.6,P[:,2]*2+seed,s,4)-.5)

# ── Gotland: raukar, tallar, en röd stuga och en fyr ──
def o_ost():
    MA=[ell((0,-.09,0),(.53,.155,.22)),ell((.20,-.03,-.02),(.26,.11,.15)),ell((-.25,-.06,.02),(.22,.10,.16))]; RA=[]
    for x,h,w in((-.415,.19,.040),(-.335,.25,.046),(-.485,.10,.034)): RA+=[kon((x,.0,.06),(x+.008,h*.55,.06),w*1.15,w*.72),ell((x+.012,h*.80,.06),(w*1.22,h*.20,w*1.1)),ell((x+.0,h*.45,.06),(w*1.0,h*.14,w))]
    HUS=lada((.045,.155,.04),(.072,.048,.05),.004); TAK=lambda P:np.maximum(np.abs(P[:,1]-.262+np.abs(P[:,2]-.04)*.0+np.abs(P[:,0]-.045)*0)-.0,0)
    def tak(P): q=P-A([.045,.20,.04]); n=A([0,.72,.69]); a=(np.column_stack([q[:,1],np.abs(q[:,2])])@A([.72,.69]))-.046; return np.maximum(np.maximum(a,-a-.020),np.abs(q[:,0])-.086)
    SK=lada((.085,.255,.02),(.012,.030,.012),.003); FY=uni(kon((.335,.05,0),(.335,.37,0),.046,.032),lambda P:np.maximum(np.hypot(P[:,0]-.335,P[:,2])-.046,np.abs(P[:,1]-.375)-.008)-.002,kon((.335,.42,0),(.335,.475,0),.036,.006),k=.006); ST=ror([(.155,.06,.09),(.155,.2,.09)],[.004,.004])
    T=[]; 
    for x,z,h in((-.14,-.03,.30),(-.07,-.07,.36),(.155,-.06,.33),(.225,-.03,.27),(-.205,.01,.22)): 
        T+=[kon((x,.02,z),(x+.01,h,z),.010,.006)]; q=np.random.RandomState(int(abs(x)*1000)); T+=[ell((x+q.uniform(-.035,.035),h-.02-.035*i+.02,z+q.uniform(-.02,.02)),(.040+.012*i,.024,.040)) for i in range(4)]
    f=lambda P:np.minimum(np.minimum(np.minimum(berg(P,MA,.07,.045,9,1),berg(P,RA,.016,.016,16,2)),np.minimum(HUS(P),np.minimum(tak(P),SK(P)))),np.minimum(FY(P),berg(P,T,.012,.018,30,3)))
    def g(X,Y):
        q=fbm(X,Y,3,11,4); K=mix(rgb('#e9e1cd')[None,None],rgb('#b9ad93')[None,None],sm(.38,.62,q)[...,None]); K=K*(.90+.16*np.sin(Y*150+6*q))[...,None]*.97; C=mix(K,rgb('#7fa04c')[None,None],(sm(.018,.045,Y-.055+.10*np.abs(X-.05)**1.2-.03*(q-.5))*(X>-.30))[...,None]); C=mix(C,rgb('#8d8a78')[None,None],(.8*sm(.0,-.03,Y))[...,None])
        R=(X<-.37+.0)|(X<-.28)&(Y>.05); C=np.where(R[...,None],K*1.02,C)
        t=np.zeros(X.shape)
        for x,h in((-.14,.30),(-.07,.36),(.155,.33),(.225,.27),(-.205,.22)): t=np.maximum(t,(np.abs(X-x)<.10)*(Y>h-.155)*(Y<h+.08)); C=np.where(((np.abs(X-x-.005)<.013)&(Y<h-.13)&(Y>.06))[...,None],rgb('#a8623a')[None,None],C)
        C=mix(C,mix(rgb('#2f5a34')[None,None],rgb('#4d8040')[None,None],sm(.4,.6,fbm(X,Y,6,40,2))[...,None]),t[...,None]); H=(np.abs(X-.045)<.088)&(Y>.095)&(Y<.208); C=np.where(H[...,None],rgb('#b5382c')[None,None]*(1-.10*(np.sin(X*520)>.6))[...,None],C); C=np.where((H&(np.abs(np.abs(X-.045)-.068)<.006))[...,None],rgb('#fbf7ee')[None,None],C)
        for x in(.012,.082): w=(np.abs(X-x)<.015)&(np.abs(Y-.158)<.018); C=np.where(w[...,None],rgb('#fbf7ee')[None,None],C); w=(np.abs(X-x)<.011)&(np.abs(Y-.158)<.014)&(np.abs(X-x)>.0015)&(np.abs(Y-.158)>.0015); C=np.where(w[...,None],rgb('#ffe08a')[None,None],C)
        w=(np.abs(X-.046)<.011)&(Y<.168)&(Y>.10); C=np.where(w[...,None],rgb('#3f6f52')[None,None],C); w=(np.abs(X-.045)<.090)&(Y>=.208)&(Y<.262); C=np.where(w[...,None],rgb('#4a4f58')[None,None],C); w=(np.abs(X-.085)<.016)&(Y>.262)&(Y<.292); C=np.where(w[...,None],rgb('#a5503c')[None,None],C)
        F=(np.abs(X-.335)<.055)&(Y>.085); C=np.where(F[...,None],rgb('#fcfaf4')[None,None],C); C=np.where((F&(((Y>.16)&(Y<.215))|((Y>.27)&(Y<.325))))[...,None],rgb('#d8412f')[None,None],C); C=np.where((F&(Y>.365)&(Y<.388))[...,None],rgb('#3a4048')[None,None],C); C=np.where((F&(Y>.388)&(Y<.425))[...,None],rgb('#ffe89a')[None,None],C); return np.where((F&(Y>.418+.0)&(np.hypot(X-.335,Y-.405)>.024))[...,None],rgb('#d8412f')[None,None],C)
    return o('o_ost',f,(-.58,-.22,-.26),(.56,.52,.26),.0068,26000,g,ljus=[((.335,.404,0),.024)],ao=.05)
# ── Korallön: sandstrand, palmer och en hydda ──
def palm(x,z,h,lut,seed,n=8):
    st=[(x,.02,z),(x+lut*.25,h*.45,z),(x+lut,h,z)]; q=np.random.RandomState(seed); S=uni(kon(st[0],st[1],.014,.011),kon(st[1],st[2],.011,.009),k=.02); B=[]
    for i in range(n): a=2*np.pi*i/n+q.uniform(-.2,.2); u=A([math.cos(a),0,math.sin(a)*.8]); c=A(st[2]); B.append(platta(uni(kon(c,c+u*.055+A([0,.030,0]),.008,.019),kon(c+u*.055+A([0,.030,0]),c+u*.115+A([0,.006,0]),.019,.014),kon(c+u*.115+A([0,.006,0]),c+u*.155+A([0,-.050,0]),.014,.003),k=.01),c,(u[0]*.25,1,u[2]*.25),2.2))
    return S,uni(*B,k=.004),[ell(A(st[2])+A([.012*math.cos(k*2.1),-.014,.012*math.sin(k*2.1)]),(.011,)*3) for k in range(3)],st[2]
def o_trop():
    MA=[ell((0,-.10,0),(.55,.145,.24)),ell((-.05,-.03,-.04),(.30,.105,.15)),ell((.24,.0,-.07),(.13,.20,.11)),ell((.15,.02,-.08),(.10,.12,.09))]; PA=[palm(-.20,.02,.33,.07,1),palm(-.13,.05,.25,-.05,2),palm(.06,.03,.36,.05,3),palm(-.31,.03,.24,-.08,4),palm(.37,.05,.25,.06,5)]
    HY=uni(lambda P:np.maximum(np.hypot(P[:,0]+.035,P[:,2]-.10)-.043,np.abs(P[:,1]-.10)-.035)-.003,kon((-.035,.135,.10),(-.035,.205,.10),.070,.004),k=.004); BK=[ell((x,y,z),(w,w*.8,w)) for x,y,z,w in((.20,.16,-.02,.045),(.27,.19,-.02,.05),(.31,.12,0,.045),(.14,.10,0,.035),(.24,.11,.02,.04))]
    def f(P):
        D=np.minimum(berg(P,MA,.06,.035,8,4),np.minimum(HY(P),berg(P,BK,.01,.03,30,2)))
        for S,B,N,_ in PA: D=np.minimum(D,np.minimum(S(P),np.minimum(B(P),uni(*N,k=.003)(P))))
        return D
    def g(X,Y):
        q=fbm(X,Y,5,12,4); C=mix(rgb('#fff0c9')[None,None],rgb('#f0d596')[None,None],sm(.36,.64,q)[...,None]); C=mix(C,rgb('#63b04a')[None,None],(sm(.0,.03,Y-.052-.02*np.cos(X*9)-.03*(q-.5))*sm(.40,.33,np.abs(X+.0)))[...,None]); B_=(X>.09)&(Y>.06+.0*X)&(X<.38); C=np.where(B_[...,None],mix(rgb('#8c8375')[None,None],rgb('#5f6a52')[None,None],sm(.4,.6,q)[...,None]),C); v=sm(.45,.55,fbm(X,Y,8,22,3))*(X>.10)*(X<.36)*(Y>.07); C=mix(C,rgb('#3f9a46')[None,None],v[...,None])
        H=(np.abs(X+.035)<.050)&(Y>.062)&(Y<.14); C=np.where(H[...,None],rgb('#c99557')[None,None]*(.9+.15*(np.sin(X*420)>0))[...,None],C); C=np.where((H&(np.abs(X+.035)<.013)&(Y<.118))[...,None],rgb('#5b3a20')[None,None],C); C=np.where(((np.abs(X+.035)<.080)&(Y>=.128)&(Y<.215))[...,None],rgb('#e3bd6a')[None,None]*(.88+.16*np.sin((X+.035)*300/(.35+(Y<.2)*(.215-Y)*6)))[...,None],C)
        for S,B,N,t in PA:
            x0,y0=t[0],t[1]; C=np.where(((Y<y0)&(Y>.055)&(np.abs(X-np.interp(Y,[.02,y0*.45,y0],[S.x[0],S.x[1],x0]))<.015))[...,None],mix(rgb('#a9784b')[None,None],rgb('#7b5130')[None,None],(.5+.5*np.sin(Y*330))[...,None]),C); R=np.hypot(X-x0,(Y-y0)*1.1); m=(R<.18)&(Y>y0-.075-.0*R)&((R<.17)); m=m&~((np.abs(X-x0)<.016)&(Y<y0-.03)); C=np.where(m[...,None],mix(rgb('#2f9142')[None,None],rgb('#9bd24a')[None,None],np.clip(R/.16+.3*np.sin(np.arctan2(Y-y0,X-x0)*26),0,1)[...,None]),C); C=np.where((np.hypot(X-x0,Y-y0+.015)<.017)[...,None],rgb('#6b4526')[None,None],C)
        return C
    for S,B,N,t in PA: pass
    for i,(x,h,l) in enumerate(((-.20,.33,.07),(-.13,.25,-.05),(.06,.36,.05),(-.31,.24,-.08),(.37,.25,.06))): PA[i][0].x=(x,x+l*.25)
    return o('o_trop',f,(-.60,-.24,-.27),(.60,.46,.27),.0070,26000,g,ao=.04)
# ── Spetsbergen: snöberg, en glaciär som når vattnet och några isflak ──
def o_ark():
    MA=[ell((0,-.12,0),(.56,.17,.22)),kon((-.22,.0,-.05),(-.20,.30,-.05),.21,.018),kon((.02,.0,-.08),(.03,.40,-.08),.25,.015),kon((.26,.0,-.04),(.25,.24,-.04),.19,.020),kon((-.40,-.02,0),(-.40,.12,0),.12,.02)]; IS=[lada((.10,.02,.12),(.13,.060,.05),.012,rot=roty(8)),lada((-.06,.005,.13),(.08,.045,.05),.012,rot=roty(-12)),lada((.27,.0,.12),(.07,.042,.045),.012,rot=roty(20))]
    def f(P): D=berg(P,MA,.05,.085,7,6); E=uni(*IS,k=.01)(P)+.020*(np.abs(((P[:,0]*26)%1)-.5)<.10)+.012*(fbm(P[:,0],P[:,1],3,24,2)-.5); return np.minimum(D,E)
    def g(X,Y):
        q=fbm(X,Y,2,10,4); w=fbm(X*1.6+Y*.9,Y*.5,4,16,3); S=mix(rgb('#ffffff')[None,None],rgb('#dbe8f4')[None,None],sm(.40,.62,q)[...,None]); K=mix(rgb('#6f7784')[None,None],rgb('#4f5866')[None,None],sm(.4,.6,fbm(X,Y,9,30,2))[...,None]); C=mix(S,K,(sm(.50,.57,w+.10*(.14-Y)*2)*.95)[...,None]); E=(Y<.088)&(X>-.145)&(X<.345)&(Y<.085-.03*(X<-.03)-.03*(X>.235)); I=mix(rgb('#e9f7ff')[None,None],rgb('#8fcdec')[None,None],sm(.085,-.03,Y)[...,None]); I=mix(I,rgb('#4fa9dc')[None,None],(.8*(np.abs(((X*26)%1)-.5)<.09))[...,None]); return np.where(E[...,None],I,C)
    return o('o_ark',f,(-.60,-.26,-.27),(.60,.48,.27),.0075,17000,g,ao=.07,glans=.25)
# ── Azorerna: en vulkan, gröna kullar och vita hus ──
def o_djup():
    MA=[ell((0,-.11,0),(.55,.165,.23)),kon((.06,.0,-.05),(.07,.36,-.05),.27,.050),kon((-.30,-.02,0),(-.28,.14,0),.16,.03),ell((.36,.0,0),(.13,.08,.12))]; KR=ell((.07,.415,-.05),(.043,.055,.043)); HS=[((-.36,.100,.115),.018),((-.315,.090,.14),.017),((-.27,.112,.115),.019),((-.225,.085,.145),.016),((.315,.095,.08),.017),((.36,.085,.10),.018)]
    def hus(P):
        D=np.full(len(P),9.)
        for (x,y,z),w in HS: D=np.minimum(D,lada((x,y-.01,z),(w,w*1.1,w),.002)(P)); q=P-A([x,y+w*1.05,z]); D=np.minimum(D,np.maximum(np.maximum(np.abs(q[:,0])*.62+q[:,1]-.016,-q[:,1]-.002),np.abs(q[:,2])-w*1.1)*.8)
        return D
    KY=np.array([-.135,.088,.14]); kyrk=lambda P:np.minimum(lada(KY,(.020,.030,.02),.002)(P),np.minimum(lada(KY+A([.026,.018,0]),(.010,.048,.011),.002)(P),kon(KY+A([.026,.066,0]),KY+A([.026,.095,0]),.012,.002)(P)))
    f=lambda P:np.minimum(minus(lambda Q:berg(Q,MA,.05,.040,9,8),KR,.01)(P),np.minimum(hus(P),kyrk(P)))
    def g(X,Y):
        q=fbm(X,Y,2,10,4); G=mix(rgb('#6fb052')[None,None],rgb('#3f8446')[None,None],sm(.38,.62,q)[...,None]); r=np.minimum(np.abs(((X*17+Y*3)%1)-.5),np.abs(((Y*26-X*2)%1)-.5)); G=mix(G,rgb('#2f6a3c')[None,None],(.6*(r<.045)*(Y<.17))[...,None]); K=mix(rgb('#6d5a55')[None,None],rgb('#3d3438')[None,None],sm(.38,.62,fbm(X,Y,7,22,3))[...,None]); C=mix(G,K,sm(.20,.29,Y+.10*(q-.5))[...,None]); C=mix(C,rgb('#3a3236')[None,None],sm(.035,.01,Y)[...,None]); e=(np.hypot(X-.07,(Y-.385)*1.6)<.042); C=np.where(e[...,None],rgb('#ff8a3a')[None,None],C)
        for (x,y,z),w in HS: m=(np.abs(X-x)<w+.003)&(np.abs(Y-y+.01)<w*1.2); C=np.where(m[...,None],rgb('#fdfaf2')[None,None],C); C=np.where(((np.abs(X-x)<.005)&(Y<y-.004)&(Y>y-.03))[...,None],rgb('#4a7ab0')[None,None],C); m=(np.abs(X-x)<w+.010)&(Y>=y+w*1.0)&(Y<y+w+.022); C=np.where(m[...,None],rgb('#e0693c')[None,None],C)
        m=(np.abs(X-KY[0]-.008)<.036)&(np.abs(Y-KY[1]-.018)<.052); C=np.where(m[...,None],rgb('#fdfaf2')[None,None],C); C=np.where(((np.abs(X-KY[0]-.026)<.016)&(Y>=KY[1]+.066))[...,None],rgb('#4a5564')[None,None],C); return C
    return o('o_djup',f,(-.60,-.26,-.27),(.60,.44,.27),.0070,22000,g,ao=.06)

# ── botten ──
def vrak():      # ett gammalt träskepp: i Östersjön finns ingen skeppsmask, så trät blir kvar
    d=Djur('vrak'); L=[]
    for z in(-.13,.13): 
        for i in range(5): y=.02+.052*i; L.append(platta(ror([(-.46-.02*i,y+.05,z*.45),(-.28,y+.012,z*.95),(.05,y,z*1.12),(.30,y+.02,z*.85),(.47+.02*i,y+.07,z*.15)],[.026]*5),(0,y,z),(0,0,1),1.5))
    SP=[ror([(x,-.02,0),(x,.02,z*.10),(x,.13,z*.145),(x,.235+.03*abs(x),z*.15)],[.014]*4) for x in(-.36,-.24,-.12,0,.12,.24,.35) for z in(1,-1)]; KO=ror([(-.47,0,0),(0,-.03,0),(.42,0,0),(.56,.16,0),(.62,.33,0)],[.024]*5); MA=uni(kon((-.05,.0,0),(-.13,.62,0),.024,.014),kon((-.29,.44,0),(.07,.49,0),.011,.011),k=.01); BO=kon((.56,.27,0),(.80,.42,0),.017,.008); DK=lada((-.34,.27,0),(.13,.014,.125),.004,rot=rotz(-4)); HY=lada((-.40,.335,0),(.075,.055,.11),.006,rot=rotz(-4))
    a=uni(*L[:5],k=.004); b=uni(*L[5:],k=.004); h1=ell((.10,.17,.16),(.10,.055,.09)); f=lambda P:np.minimum(np.minimum(np.minimum(a(P),minus(b,h1,.008)(P)),uni(*SP,k=.004)(P)),np.minimum(np.minimum(KO(P),MA(P)),np.minimum(BO(P),np.minimum(DK(P),HY(P)))))
    d.sdf(f,(-.56,-.08,-.20),(.84,.66,.20),.0095,15000,ao=.06)
    def g(X,Y):
        q=fbm(X*.35,Y*2.4,3,14,4); C=mix(rgb('#8a6440')[None,None],rgb('#4f3a28')[None,None],sm(.36,.64,q)[...,None]); C=mix(C,rgb('#37291e')[None,None],(.55*(np.abs(((Y*19.2)%1)-.5)<.05)*(Y<.30))[...,None]); C=mix(C,rgb('#5f7f4a')[None,None],(.65*sm(.52,.62,fbm(X,Y,8,9,3)))[...,None]); w=(np.abs(X+.40)<.085)&(Y>.28)&(Y<.40); C=np.where(w[...,None],C*1.25,C)
        for x in(-.435,-.375): C=np.where(((np.abs(X-x)<.018)&(np.abs(Y-.345)<.022))[...,None],rgb('#ffd77a')[None,None],C)
        return C
    d.px=512; return d.farg(g)
def korallhjarna():
    d=Djur('hjarnkorall'); f=uni(ell((0,.16,0),(.40,.30,.36)),ell((.20,.08,.12),(.20,.17,.18)),k=.05); d.sdf(f,(-.5,-.20,-.45),(.5,.52,.45),.026,2200)
    def g(X,Y): q=fbm(X,Y,3,7,2); r=np.sin((X*1.0+.22*np.sin(Y*17+q*7)+.25*q)*62+np.sin(Y*31)*1.1); return mix(rgb('#f59ab5')[None,None],rgb('#b8467a')[None,None],sm(-.2,.55,r)[...,None])
    d.px=256; return d.farg(g)
def korallgren(namn,f1,f2,seed):
    d=Djur(namn); q=np.random.RandomState(seed); L=[]
    def gren(p,v,r_,n):
        e=p+v; L.append(kon(p,e,r_,r_*.80)); 
        if n==0: L.append(ell(e,(r_*.95,)*3)); return
        for s in(-1,0,1)[:3 if n>1 else 2]: a=s*.55+q.uniform(-.25,.25); w=nrm((v/np.linalg.norm(v)+A([math.sin(a),q.uniform(.0,.35),q.uniform(-.55,.55)]))[None])[0]; gren(e,w*np.linalg.norm(v)*q.uniform(.68,.86),r_*.80,n-1)
    for i in range(3): gren(A([-.10+.10*i,-.02,q.uniform(-.06,.06)]),A([-.13+.13*i+q.uniform(-.03,.03),.21,q.uniform(-.06,.06)]),.046,3)
    d.sdf(uni(*L,k=.018),(-.62,-.08,-.5),(.62,.85,.5),.0165,7000,ao=.06); return d.farg(lambda X,Y:mix(rgb(f1)[None,None],rgb(f2)[None,None],sm(.25,.72,Y+.25*np.abs(X)+.12*fbm(X,Y,1,20,2))[...,None])) if not setattr(d,'px',128) else d
def solfjader():
    d=Djur('solfjaderkorall'); q=np.random.RandomState(4); L=[]
    def gren(p,a,l,r_,n):
        e=p+A([math.sin(a),math.cos(a),0])*l; L.append(kon(p,e,r_,r_*.8))
        if n: [gren(e,a+s*(.30+.08*n*.5)+q.uniform(-.1,.1),l*.80,r_*.80,n-1) for s in(-1,1)]
    gren(A([0.,-.02,0]),0,.17,.026,5); f=uni(*L,k=.008); d.sdf(f,(-.62,-.06,-.05),(.62,.80,.05),.0105,7500,ao=0); d.px=128; return d.farg(lambda X,Y:mix(rgb('#a03ec0')[None,None],rgb('#e58af0')[None,None],sm(.1,.75,Y)[...,None]))
def svamprorr():
    d=Djur('rorsvamp'); L=[]
    for x,z,h,r_ in((0,0,.62,.095),(-.16,.06,.42,.080),(.15,.05,.48,.085),(.06,-.12,.35,.075),(-.08,.16,.25,.065)): L.append(minus(kon((x*.5,-.02,z*.5),(x,h,z),r_*.8,r_),kon((x,h-.05,z),(x*1.02,h+.2,z),r_*.55,r_*.75),.02))
    d.sdf(uni(*L,k=.03),(-.34,-.06,-.28),(.34,.76,.32),.017,4200,ao=.10); d.px=128; return d.farg(lambda X,Y:mix(rgb('#e39a1e')[None,None],rgb('#ffe071')[None,None],sm(.05,.6,Y+.12*fbm(X,Y,1,24,2))[...,None]))
def anemon():      # clownfiskens hem: många tjocka trådar som vajar
    d=Djur('anemon'); d.sdf(uni(ell((0,.03,0),(.30,.085,.28)),k=.01),(-.36,-.08,-.34),(.36,.14,.34),.022,700); q=np.random.RandomState(3)
    for i in range(64):
        r=.30*math.sqrt(i/64); a=i*2.39996; x,z=r*math.cos(a),r*math.sin(a)*.9; h=.34+.10*q.rand()-.20*r; u=A([math.cos(a),0,math.sin(a)*.9])*(.45*r+.02); P=[A([x,.05,z]),A([x,.05+h*.5,z])+u*.35,A([x,.05+h,z])+u]; d.sdf(uni(kon(P[0],P[1],.019,.017),kon(P[1],P[2],.017,.019),k=.01),tuple(np.min(P,0)-.035),tuple(np.max(P,0)+.035),.016,70,ao=0)
    d.px=128; return d.farg(lambda X,Y:mix(mix(rgb('#8a5a6a')[None,None],rgb('#d9a7c7')[None,None],sm(.04,.25,Y)[...,None]),rgb('#fff2b0')[None,None],sm(.30,.40,Y+.25*np.abs(X))[...,None]))
def kista():      # skattkistan: locket är led 1
    d=Djur('kista'); K=minus(lada((0,.11,0),(.26,.115,.16),.012),lada((0,.19,0),(.225,.115,.125),.01),.006); d.sdf(K,(-.30,-.03,-.20),(.30,.26,.20),.0125,1500,ao=.05)
    def lock(P): q=P-A([0,.225,0]); D=np.maximum(np.maximum(np.hypot(q[:,1]*1.25,q[:,2])-.165,np.abs(q[:,0])-.262),-q[:,1]); E=np.maximum(np.maximum(np.hypot(q[:,1]*1.25,q[:,2])-.130,np.abs(q[:,0])-.230),-q[:,1]-.05); return np.maximum(D,-E)-.006
    d.sdf(lock,(-.30,.19,-.20),(.30,.40,.20),.0120,1700,ao=0,delf=lambda v:(np.full(len(v),1),np.ones(len(v)))); d.piv[1]=[0,.225,-.165]; q=np.random.RandomState(5)
    for i in range(34): d.klot((q.uniform(-.19,.19),.165+.045*q.rand(),q.uniform(-.10,.10)),.026,n=7,m=5,art=3 if i%3==0 else 0)
    def g(X,Y):
        C=mix(rgb('#9a5f33')[None,None],rgb('#6f4020')[None,None],sm(.4,.6,fbm(X*.4,Y*2,1,24,3))[...,None]); b=(np.abs(np.abs(X)-.165)<.022)|(np.abs(np.abs(X)-.262)<.018)|(np.abs(Y-.005)<.016)|(np.abs(Y-.222)<.016)|((np.abs(X)<.030)&(np.abs(Y-.205)<.040)); return np.where(b[...,None],rgb('#f2c04a')[None,None],C)
    d.px=256; d.extra=dict(glans=.7); return d.farg(g)
def isblock(namn,seed,w):      # isberg: det mesta är under vattnet
    d=Djur(namn); q=np.random.RandomState(seed); L=[ell((q.uniform(-.1,.1),-.16,0),(w*.9,.34,.30),rot=rotz(q.uniform(-10,10)))]+[lada((q.uniform(-w*.6,w*.6),q.uniform(-.25,.05),q.uniform(-.1,.1)),(w*.35,q.uniform(.12,.22),.20),.03,rot=rotz(q.uniform(-25,25))@roty(q.uniform(-40,40))) for _ in range(5)]
    P=[(nrm(q.normal(size=(1,3)))[0],q.uniform(.24,.36)) for _ in range(16)]; f0=uni(*L,k=.05)
    def f(p): D=f0(p); u=(p-A([0,-.14,0]))*A([1/w*.36,1,1.1]); [D.__setitem__(slice(None),np.maximum(D,(u@n-h)*.9)) for n,h in P]; return D+.015*(fbm(p[:,0],p[:,1],p[:,2]*5,9,2)-.5)
    d.sdf(f,(-w-.1,-.56,-.42),(w+.1,.30,.42),.022,3000,ao=.06); d.px=256; d.extra=dict(glans=.9)
    return d.farg(lambda X,Y:mix(mix(rgb('#6fc4e6')[None,None],rgb('#bfe9f8')[None,None],sm(-.50,-.02,Y+.14*(fbm(X,Y,3,8,3)-.5))[...,None]),rgb('#ffffff')[None,None],sm(-.03,.04,Y)[...,None]))
def flak():
    d=Djur('isflak'); q=np.random.RandomState(8); n=11; R=[.44*q.uniform(.78,1.08) for _ in range(n)]
    def f(P): a=(np.arctan2(P[:,2]*1.25,P[:,0])/(2*np.pi))%1*n; i=a.astype(int)%n; t=a%1; r=(1-t)*A(R)[i]+t*A(R)[(i+1)%n]; return np.maximum((np.hypot(P[:,0],P[:,2]*1.25)-r)*.8,np.abs(P[:,1]+.01)-.040-.012*fbm(P[:,0],P[:,2],2,6,2))-.012
    d.sdf(f,(-.56,-.10,-.46),(.56,.10,.46),.019,1500,ao=0); d.px=128; d.extra=dict(glans=.4); return d.farg(lambda X,Y:mix(rgb('#8fd3ee')[None,None],rgb('#ffffff')[None,None],sm(-.03,.015,Y)[...,None]))
def skorsten():      # en svart rökare med rörmaskar omkring
    d=Djur('skorsten'); L=[kon((0,-.05,0),(.02,.42,0),.20,.085),kon((.02,.42,0),(.0,.80,0),.085,.055),kon((-.16,0,.06),(-.20,.40,.08),.085,.040),kon((.17,0,.05),(.21,.52,.03),.090,.042)]; f0=uni(*L,k=.06); H=uni(kon((.0,.74,0),(0,.9,0),.030,.036),kon((-.20,.36,.08),(-.20,.5,.08),.020,.024),kon((.21,.48,.03),(.21,.6,.03),.022,.026),k=.01); f=lambda P:minus(lambda Q:f0(Q)+.075*(fbm(Q[:,0]+Q[:,2],Q[:,1]*.55,Q[:,2]*3,10,4)-.5),H,.012)(P)
    d.sdf(f,(-.40,-.12,-.32),(.42,.88,.34),.017,5200,ao=.09); return d.farg(lambda X,Y:mix(mix(rgb('#57494a')[None,None],rgb('#2d2629')[None,None],sm(.38,.62,fbm(X,Y,4,14,4))[...,None]),rgb('#d9913a')[None,None],(.75*sm(.55,.64,fbm(X,Y*.6,8,11,3)))[...,None])) if not setattr(d,'px',256) else d
def rormask():      # jätterörmaskar: vita rör med röda plymer
    d=Djur('rormask'); q=np.random.RandomState(6)
    for i in range(12):
        x,z=q.uniform(-.34,.34),q.uniform(-.2,.2); h=q.uniform(.32,.70); b=q.uniform(-.16,.16)+x*.25; P=[(x,-.03,z),(x+b*.1,h*.35,z),(x+b*.45,h*.7,z),(x+b,h,z)]; t=A(P[-1]); d.sdf(ror(P,[.020,.020,.021,.025]),(-.60,-.06,z-.05),(.60,h+.05,z+.05),.0135,150,ao=0,art=5)
        for k in range(5): a=2*np.pi*k/5+i; u=A([math.cos(a),0,math.sin(a)]); n=A([-u[2],0,u[0]]); d.fena([t+n*.010,t+u*.020+A([0,.045,0])+n*.030,t+u*.048+A([0,.100,0])+n*.020,t+u*.060+A([0,.135,0])],[t-n*.010,t+u*.020+A([0,.045,0])-n*.030,t+u*.048+A([0,.100,0])-n*.020,t+u*.062+A([0,.137,0])],nx=6,nt=2,tjock=.001,art=2)
    d.px=64; return d.farg(lambda X,Y:np.ones(X.shape+(3,))*rgb('#ff4a3c'))
def glassvamp():
    d=Djur('glassvamp'); L=[]
    for x,z,h,r_ in((0,0,.44,.115),(-.20,.04,.28,.085),(.19,.06,.33,.095)): L.append(minus(uni(kon((x*.6,-.02,z),(x,h*.35,z),.030,r_*.62),kon((x,h*.35,z),(x,h,z),r_*.62,r_),k=.03),kon((x,h*.45,z),(x,h+.2,z),r_*.4,r_*.95),.015))
    d.sdf(uni(*L,k=.02),(-.34,-.07,-.18),(.34,.58,.22),.0155,4200,ao=.06); d.px=128; return d.farg(lambda X,Y:mix(rgb('#eaf3f6')[None,None],rgb('#a8c6d4')[None,None],(.5+.5*np.sin(X*95)*np.sin(Y*95))[...,None]))
def lav(C,X,Y): return mix(C,rgb('#6f8a4a')[None,None],(.6*sm(.10,.30,Y)*sm(.46,.58,fbm(X,Y,12,10,3)))[...,None])
OST=[lambda:sten('sten1',1,0,0,'#a8a29a','#77706c',mark=lav),lambda:sten('sten2',5,0,0,'#b39a90','#857068',hop=5,mark=lav),vrak,lambda:blad('sjogras',16,1.0,.017,'#3e7a3a','#9fd05e',1,px=32),lambda:blad('blastang',20,.62,.030,'#5b5a22','#a89a3a',2,.5,.20,px=32,bred=.7),o_ost]
TROP=[lambda:sten('sten1',2,0,0,'#d9c6a6','#a98f7c'),korallhjarna,lambda:korallgren('grenkorall','#ff7a59','#ffd6b8',3),lambda:korallgren('grenkorall2','#3f86e0','#bfe8ff',8),solfjader,svamprorr,anemon,kista,lambda:blad('sjogras',14,.8,.020,'#2f8a5a','#9be07a',3,px=32),o_trop]
ARK=[lambda:sten('sten1',3,0,0,'#8f98a2','#5d6773'),lambda:sten('sten2',7,0,0,'#a79aa8','#6d6678',hop=5),lambda:isblock('isberg1',1,.46),lambda:isblock('isberg2',4,.62),flak,lambda:blad('sockertare',9,1.25,.055,'#6a5a1e','#c9a83e',4,.55,.22,px=32,nt=10,bred=.8),o_ark]
DJUP=[lambda:sten('sten1',4,0,0,'#5a5358','#332e35'),lambda:sten('sten2',9,0,0,'#6a5a58','#3c3238',hop=5),skorsten,rormask,glassvamp,o_djup]
