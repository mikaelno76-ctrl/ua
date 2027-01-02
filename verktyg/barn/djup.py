# Djuphavets djur
from ark import *
def delfin():
    d=Djur('delfin'); B=uni(ell((.06,0,0),(.27,.098,.092)),kon((-.06,.0,0),(-.40,.004,0),.082,.018),kon((.20,.0,0),(.31,.004,0),.078,.062),ell((.325,.018,0),(.068,.060,.056)),kon((.37,-.012,0),(.485,-.024,0),.026,.0145),k=.045); B=minus(B,ell((.450,-.024,0),(.060,.0035,.045)),.006)
    S=stjartfena(-.385,.004,.135,.100,t=.024,k=3.2); FL=simfot((.195,-.055,.065),(.135,-.105,.110),(.065,-.140,.135),.028,.026,(.35,.75,-.5)); R=platta(uni(kon((.02,.075,0),(-.045,.145,0),.050,.030),kon((-.045,.145,0),(-.105,.185,0),.028,.008),k=.02),(0,.1,0),(0,0,1),3.0)
    f=lambda P:uni(uni(uni(B,R,k=.02),FL,k=.02),S,k=.025)(P); d.sdf(symm(f),(-.54,-.18,-.19),(.53,.22,.19),.0095,8000,delf=ledad(d,lambda Q:np.minimum(B(Q),R(Q)),[(1,2,FL,(.19,-.055,.065),(-.13,-.09,.07))]),ao=.06)
    q=paytan(symm(f),.318,.008,.3); d.oga((.318,.008,q[2]-.007),.0155,platt=.8,ut=(.35,.05,1)); d.ogon=dict(iris='#1b1512',pupill=.5,ring=.1,vit=0,lock='#2c3540')
    def g(X,Y):
        rygg=rgb('#34424f')[None,None]; vit=rgb('#f7f6f0')[None,None]; gul=rgb('#e9cf8c')[None,None]; gra=rgb('#a9b6bd')[None,None]; L=-.004+.9*np.abs(X-.02)*.16+.012; v=np.where(X>.02,.030-.055*np.exp(-((X-.02)/.07)**2),.040-.065*np.exp(-((X-.02)/.07)**2)); C=mix(vit,rygg*np.ones(X.shape+(1,)),sm(-.006,.006,Y-v)[...,None]); G=sm(-.006,.006,Y+.040+.015*np.cos(X*12)); S_=mix(gul,gra,sm(.03,-.01,X)[...,None]); C=mix(C,S_,(G*(1-sm(-.006,.006,Y-v)))[...,None]); C=mix(C,rygg,sm(-.34,-.41,X)[...,None]); C=mix(C,rgb('#2c3742')[None,None],(.9*sm(.385,.40,X)*sm(-.030,-.018,Y))[...,None]); C=streck(C,np.where((X>.30)&(X<.40),Y-.002+.14*(X-.318),1),.010,'#26303a',.85); C=mix(C,rgb('#26303a')[None,None],(1-sm(.8,1.1,np.hypot((X-.318)/.026,(Y-.008)/.022)))[...,None]); C=streck(C,np.where(X>.378,Y+.0245-.45*np.maximum(0,.392-X),1),.0040,'#1b2229',.9); m=(Y>.098)&(X<.10); C=np.where(m[...,None],rygg,C); e=(X<.19)&(Y<-.092-.0*X)&(Y<-.098*np.sqrt(np.maximum(0,1-((X-.06)/.29)**2))-.006); return np.where(e[...,None],rgb('#3c4a57')[None,None],C)
    d.extra=dict(glans=.7); return d.farg(g)

def klumpfisk():
    d=Djur('klumpfisk'); K=uni(ell((.02,0,0),(.37,.285,.105)),ell((.20,0,0),(.21,.185,.105)),ell((-.24,0,0),(.13,.245,.045)),ell((.385,.005,0),(.050,.046,.048)),k=.06); K=minus(K,ell((.440,.002,0),(.024,.018,.024)),.012)
    v=np.linspace(-1,1,15); CL=platta(uni(*[ell((-.335-.030*(1-abs(a)**2)+.010*math.cos(a*17),a*.20,0),(.060,.040,.040)) for a in np.linspace(-1,1,9)],k=.03),(-.33,0,0),(0,0,1),2.4)
    U=platta(uni(kon((-.14,.20,0),(-.175,.40,0),.082,.060),kon((-.175,.40,0),(-.235,.575,0),.060,.022),k=.03),(-.17,.3,0),(0,0,1),3.0); N=platta(uni(kon((-.14,-.20,0),(-.175,-.38,0),.080,.058),kon((-.175,-.38,0),(-.225,-.545,0),.058,.022),k=.03),(-.17,-.3,0),(0,0,1),3.0)
    f=lambda P:uni(uni(uni(K,CL,k=.03),U,k=.03),N,k=.03)(P)
    def delar(v): q=v[:,1]; i=np.where((q>.24)&(v[:,0]<.0),5,np.where((q<-.24)&(v[:,0]<.0),6,0)); return i,np.where(i>0,np.clip((np.abs(q)-.24)/.30,0,1),0)
    d.piv[5]=[-.14,.22,0]; d.piv[6]=[-.14,-.22,0]; d.sdf(symm(f),(-.46,-.62,-.15),(.47,.66,.15),.0125,7000,delf=delar,ao=.07)
    for s in(1,-1): d.solfj((.115,.01,s*.102),(-.85,.1,s*.5),(0,1,0),.135,-50,50,.03,nx=13,d=1 if s>0 else 2,form=.1)
    q=paytan(symm(f),.290,.045,.3); d.oga((.290,.045,q[2]-.014),.034,platt=.7,ut=(.35,.1,1)); d.ogon=dict(iris='#c9c2a8',pupill=.66,ring=.12,vit=0,lock='#76818a')
    def g(X,Y):
        u=sm(-.20,.22,Y+.05*(fbm(X,Y,2,8,3)-.5)); C=mix(rgb('#eef1ee')[None,None],rgb('#7f93a0')[None,None],u[...,None]); q=fbm(X,Y,3,9,4); C=mix(C,rgb('#5b6f7e')[None,None],(.55*sm(.48,.62,q)*u)[...,None]); C=prickar(C,X,Y,60,(-.33,-.24),(.33,.26),.010,.026,'#f6f8f5',.55,3); m=sm(.24,.34,np.abs(Y))*sm(.0,-.06,X); C=mix(C,rgb('#5f7483')[None,None],(.75*m)[...,None]); C=mix(C,rgb('#8fa1ac')[None,None],(.6*sm(-.28,-.34,X)*(1-m))[...,None]); r=np.hypot((X-.40)/1.0,Y-.004); C=mix(C,rgb('#d9dcd6')[None,None],(.6*(1-sm(.04,.065,r)))[...,None]); C=mix(C,rgb('#41505b')[None,None],(.9*(1-sm(.7,1.1,np.hypot((X-.440)/.020,(Y-.002)/.018))))[...,None]); return C
    d.extra=dict(glans=.4); return d.farg(g)

def kaskelot():
    d=Djur('kaskelot'); H=lada((.335,.018,0),(.155,.098,.082),.075); B=uni(H,ell((.10,0,0),(.24,.108,.100)),kon((.0,.0,0),(-.40,-.002,0),.092,.020),ell((-.13,.083,0),(.055,.028,.022)),ell((-.20,.066,0),(.03,.018,.016)),ell((-.255,.052,0),(.03,.015,.014)),k=.05); KA=uni(kon((.20,-.078,0),(.42,-.088,0),.026,.014),k=.01); B=uni(minus(B,ell((.33,-.082,0),(.14,.008,.09)),.01),KA,k=.012)
    S=stjartfena(-.385,-.002,.150,.120,t=.026,k=3.0); FL=simfot((.145,-.065,.080),(.100,-.100,.125),(.055,-.120,.150),.030,.036,(.25,.85,-.5)); f=lambda P:uni(uni(B,FL,k=.02),S,k=.03)(P); d.sdf(symm(f),(-.56,-.16,-.21),(.52,.15,.21),.0100,7500,delf=ledad(d,lambda Q:B(Q),[(1,2,FL,(.14,-.065,.08),(-.09,-.06,.07))]),ao=.06)
    q=paytan(symm(f),.185,-.038,.3); d.oga((.185,-.038,q[2]-.007),.0145,platt=.8,ut=(.25,-.05,1)); d.ogon=dict(iris='#2a2018',pupill=.5,ring=.1,vit=0,lock='#4a525c')
    def g(X,Y):
        q=fbm(X,Y,2,12,4); C=mix(rgb('#6d7884')[None,None],rgb('#4b5561')[None,None],sm(.38,.62,q)[...,None]); r=np.sin((Y+.03*fbm(X,Y,7,9,2))*210+np.sin(X*26)*1.2); C=mix(C,rgb('#39424d')[None,None],(.45*sm(.55,1,r)*sm(.20,.02,X)*sm(-.36,-.2,X))[...,None]); C=mix(C,rgb('#8b95a0')[None,None],(.40*sm(-.02,-.11,Y))[...,None]); C=mix(C,rgb('#f1f0ea')[None,None],(.85*(1-sm(.006,.014,np.abs(Y+.080)))*sm(.21,.27,X)*sm(.47,.43,X))[...,None]); C=prickar(C,X,Y,16,(.28,-.05),(.47,.09),.006,.013,'#a8b1ba',.35,4,.5); return C
    d.extra=dict(glans=.45); return d.farg(g)

def marulk():
    d=Djur('marulk'); K=uni(ell((.02,.02,0),(.30,.255,.215)),ell((.17,-.05,0),(.19,.185,.185)),kon((-.20,.015,0),(-.36,.02,0),.115,.050),ell((.24,-.135,0),(.155,.060,.140)),k=.06); G=ell((.315,-.060,0),(.165,.060,.185),rot=rotz(20)); K=minus(K,G,.03)
    bul=[]; r=np.random.RandomState(2)
    for _ in range(12): a=r.uniform(-1,1,2); bul.append((.02+a[0]*.27,.02+a[1]*.2,r.uniform(.010,.020)))
    f0=symm(K); bp=[(paytan(f0,x,y,.5),q) for x,y,q in bul]; bp=[(p,q) for p,q in bp if p[2]>.03]
    def f(P):
        Q=np.column_stack([P[:,0],P[:,1],np.abs(P[:,2])]); D=K(Q)
        for p,q in bp: e=np.linalg.norm(Q-p,axis=1)-q; h=np.clip(.5+.5*(e-D)/.045,0,1); D=e*(1-h)+D*h-.045*h*(1-h)
        return D
    d.sdf(f,(-.43,-.28,-.27),(.44,.34,.27),.0135,7000,ao=.09)
    for s in(1,-1):
        for i in range(6): a=math.radians(8+i*15); x=.235+.130*math.cos(a); z=s*(.145*math.sin(a)); h=.050 if i%2 else .034; d.sdf(kon((x,-.110,z),(x+.004,-.110+h,z*.97),.0085,.0015),(x-.015,-.125,z-.015),(x+.02,-.04,z+.015),.005,40,ao=0,art=5); 
        for i in range(4): a=math.radians(18+i*20); x=.215+.125*math.cos(a); z=s*(.150*math.sin(a)); y=.045; d.sdf(kon((x,y,z),(x+.006,y-.034,z*.98),.0075,.0015),(x-.015,y-.045,z-.015),(x+.02,y+.012,z+.015),.005,36,ao=0,art=5)
        d.solfj((-.02,-.04,s*.200),(-.85,0,s*.55),(0,1,0),.150,-55,45,.03,nx=13,d=1 if s>0 else 2,form=.1)
    d.solfj((-.33,.02,0),(-1,0,0),(0,1,0),.205,-42,42,.03,d=5,piv=(-.34,.02,0),form=.15); d.solfj((-.235,.135,0),(-.9,.5,0),(.4,.9,0),.12,-24,30,.01,d=6); d.solfj((-.235,-.095,0),(-.9,-.5,0),(.4,-.9,0),.11,-24,30,.01,d=7)
    sp=[(.13,.245,0),(.155,.345,0),(.235,.425,0),(.330,.430,0),(.385,.385,0)]; d.sdf(ror(sp,[.014,.010,.008,.007,.006]),(.08,.20,-.03),(.42,.46,.03),.006,420,ao=0,delf=lambda v:(np.full(len(v),8),np.clip((v[:,1]-.24)/.15+.5*(v[:,0]>.2),0,1))); d.piv[8]=[.13,.245,0]; d.klot((.395,.362,0),.036,art=3,n=12,m=9,d=8,w=1)
    for a in np.radians([200,235,270,305]): d.fena([(.395+.028*math.cos(a),.362+.028*math.sin(a),.003),(.395+.028*math.cos(a),.362+.028*math.sin(a),-.003)],[(.395+.085*math.cos(a),.362+.085*math.sin(a),.001),(.395+.085*math.cos(a),.362+.085*math.sin(a),-.001)],nx=2,nt=4,tjock=.002,art=3,d=8,wf=1); d.w[-1][:]=1
    q=paytan(f,.190,.140,.5); d.oga((.190,.140,q[2]-.012),.036,platt=.85,ut=(.55,.15,1)); d.ogon=dict(iris='#7fe3d6',pupill=.64,ring=.14,vit=0,lock='#4a3038')
    def g(X,Y):
        q=fbm(X,Y,4,12,4); C=mix(rgb('#7c5560')[None,None],rgb('#53353f')[None,None],sm(.38,.62,q)[...,None]); C=mix(C,rgb('#a87f86')[None,None],(.45*sm(-.10,-.22,Y))[...,None]); C=prickar(C,X,Y,40,(-.3,-.15),(.28,.24),.006,.014,'#b98d90',.5,5); a=math.radians(20); x=(X-.315)*math.cos(a)+(Y+.06)*math.sin(a); y=-(X-.315)*math.sin(a)+(Y+.06)*math.cos(a); C=mix(C,rgb('#d9788a')[None,None],(.85*(1-sm(.80,1.0,np.hypot(x/.165,y/.060))))[...,None]); r=np.hypot(X-.395,Y-.362); C=mix(C,rgb('#b8fff0')[None,None],(1-sm(.088,.10,r))[...,None]); m=(X<-.345)|((X<-.235)&(np.abs(Y-.02)>.12)); C=np.where(m[...,None],rgb('#9a6a72')[None,None],C); return fenstr(C,m*1.,X*.4+Y,'#4a2c36',.5,170)
    d.extra=dict(glans=.45); return d.farg(g)

def dumbo():
    d=Djur('dumbo'); M=uni(ell((0,.085,0),(.225,.215,.215)),ell((0,-.05,0),(.195,.11,.185)),k=.06); ar=[]
    for i in range(8): a=math.radians(22.5+45*i); u=A([math.cos(a),0,math.sin(a)]); ar.append(ror([u*.08+A([0,-.07,0]),u*.19+A([0,-.125,0]),u*.275+A([0,-.20,0]),u*.32+A([0,-.285,0]),u*.345+A([0,-.35,0])],[.058,.050,.040,.031,.022]))
    def vav(P): r=np.hypot(P[:,0],P[:,2]); R=np.interp(-P[:,1],[.02,.07,.125,.20,.285,.35],[.06,.13,.195,.272,.315,.335]); a=np.arctan2(P[:,2],P[:,0]); R=R*(1-.10*(.5+.5*np.cos(a*8+0))); return np.maximum(np.maximum(np.abs(r-R)*.8-.011,-.285-.030*np.cos(a*8+math.pi)-P[:,1]),P[:,1]+.04)
    OR=platta(uni(kon((-.02,.16,.165),(-.05,.245,.285),.050,.085),kon((-.05,.245,.285),(-.07,.30,.375),.085,.055),k=.04),(-.04,.24,.28),(.93,.0,.35),3.0); f=lambda P:uni(uni(uni(symm(M),uni(*ar,k=.02),k=.03),vav,k=.02),symm(OR),k=.025)(P)
    def delar(v): m=(OR(np.column_stack([v[:,0],v[:,1],np.abs(v[:,2])]))<M(np.column_stack([v[:,0],v[:,1],np.abs(v[:,2])])))&(v[:,1]>.05)&(np.abs(v[:,2])>.15); return np.where(m,np.where(v[:,2]>0,1,2),0),np.where(m,np.clip((np.abs(v[:,2])-.15)/.22,0,1),0)
    d.piv[1]=[-.02,.15,.165]; d.piv[2]=[-.02,.15,-.165]; d.sdf(f,(-.40,-.42,-.48),(.40,.38,.48),.0135,11000,delf=delar,ao=.08)
    for s in(1,-1): p=paytan(symm(M),1.0,.035,.120,(-1,0,0)); d.oga((p[0]-.018,.035,s*.120),.052,platt=.72,bada=False,ut=(1,.08,s*.75))
    d.ogon=dict(iris='#3b2a4a',pupill=.62,ring=.18,vit=0,lock='#d97f6a')
    def g(X,Y):
        u=sm(-.42,.30,Y); C=mix(rgb('#ffd3b0')[None,None],rgb('#f08a78')[None,None],u[...,None]); q=fbm(X,Y,7,10,3); C=mix(C,rgb('#d9657a')[None,None],(.35*sm(.48,.62,q))[...,None]); return prickar(C,X,Y,46,(-.2,-.05),(.2,.33),.006,.013,'#ffe6cf',.6,7)
    d.extra=dict(glans=.5); return d.farg(g)

def prickfisk():
    d=Djur('prickfisk'); x=[.47,.44,.38,.28,.15,0,-.15,-.28,-.36,-.40]; t=[.010,.052,.088,.115,.120,.100,.070,.044,.032,.030]; b=[-.030,-.066,-.094,-.120,-.122,-.104,-.072,-.044,-.032,-.030]; w=[.008,.045,.062,.068,.062,.050,.034,.020,.012,.007]
    d.kropp(x,t,b,w,nx=32,nv=14); ft,fb,fw=kurva(x[::-1],t[::-1]),kurva(x[::-1],b[::-1]),kurva(x[::-1],w[::-1]); d.solfj((-.36,0,0),(-1,0,0),(0,1,0),.19,-38,38,.04,form=-.35,nx=11,nt=4)
    d.fena([(.08,float(ft(.08))-.006,0),(-.08,float(ft(-.08))-.005,0)],[(.03,.215,0),(-.06,.16,0),(-.12,.10,0)],nx=7,nt=3); d.fena([(-.06,float(fb(-.06))+.006,0),(-.24,float(fb(-.24))+.005,0)],[(-.10,-.165,0),(-.20,-.11,0),(-.27,-.06,0)],nx=7,nt=3)
    for s in(1,-1): d.solfj((.22,-.05,s*.062),(-.9,-.2,s*.4),(0,1,0),.14,-16,16,.01,nx=7,nt=3,d=1 if s>0 else 2)
    d.oga((.345,.022,.046),.058,platt=.55,ut=(.25,.12,1)); d.ogon=dict(iris='#8fd6ff',pupill=.66,ring=.10,vit=0,lock='#39485a')
    for s in(1,-1):
        for i in range(13): X0=.27-.60*i/12; y=mix(float(fb(X0)),float(ft(X0)),.10 if i%3 else .20); z=s*float(d.ytan(X0,y))*.99; d.klot((X0,y,z),.0125 if i<9 else .010,n=6,m=4)
        for X0,y0 in((.18,.30),(.05,.36),(-.12,.38)): y=mix(float(fb(X0)),float(ft(X0)),y0); d.klot((X0,y,s*float(d.ytan(X0,y))*.99),.0115,n=6,m=4)
    def g(X,Y):
        C,u=fisk(X,Y,ft,fb,'#33465c','#7c93a8','#a9b9c4',.50,.84,.05,.35); C=streck(C,np.where(X>.385,Y+.030-(X-.385)*.2,1),.007,'#22303f',.9); L=np.full(X.shape,9.)
        for i in range(13): X0=.27-.60*i/12; L=np.minimum(L,np.hypot(X-X0,Y-mix(float(fb(X0)),float(ft(X0)),.10 if i%3 else .20)))
        for X0,y0 in((.18,.30),(.05,.36),(-.12,.38)): L=np.minimum(L,np.hypot(X-X0,Y-mix(float(fb(X0)),float(ft(X0)),y0)))
        C=mix(C,rgb('#7df3ff')[None,None],(1-sm(.013,.018,L))[...,None]); m=(Y>ft(X)+.003)|(Y<fb(X)-.003)|(X<-.395); return np.where(m[...,None],rgb('#5b7186')[None,None],C)
    d.px=384; d.extra=dict(glans=.8); return d.farg(g)
ALLA=[delfin,klumpfisk,kaskelot,marulk,dumbo,prickfisk]
