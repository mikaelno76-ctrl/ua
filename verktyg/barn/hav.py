# Modellverkstad för barnläget. x = framåt, y = uppåt, z = åt sidan. Ett djur är ungefär en enhet långt och skalas i spelet.
import numpy as np, struct, json, io, math
from skimage.measure import marching_cubes
from PIL import Image
import fast_simplification as fs
A=np.array
def V(*a): return np.array(a,np.float64)
def nrm(v): return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def mix(a,b,t): return a*(1-t)+b*t
# ── avståndsfunktioner ──
def ell(c,r,rot=None):
    c=A(c,float); r=A(r,float)
    def f(P):
        q=P-c
        if rot is not None: q=q@rot
        k0=np.linalg.norm(q/r,axis=1); k1=np.linalg.norm(q/(r*r),axis=1); return k0*(k0-1)/np.maximum(k1,1e-6)
    return f
def kon(a,b,r0,r1):
    a=A(a,float); b=A(b,float); d=b-a; L=np.linalg.norm(d); u=d/L
    def f(P):
        q=P-a; h=np.clip(q@u/L,0,1); return np.linalg.norm(q-np.outer(h,d),axis=1)-(r0+(r1-r0)*h)
    return f
def ror(pts,rs):      # mjukt rör genom punkter
    pts=A(pts,float); rs=list(rs)
    if len(pts)>3:
        from scipy.interpolate import CubicSpline; t=np.arange(len(pts)); q=np.linspace(0,len(pts)-1,(len(pts)-1)*2+1); pts=CubicSpline(t,pts,bc_type='natural')(q); rs=list(np.interp(q,t,rs))
    return uni(*[kon(pts[i],pts[i+1],rs[i],rs[i+1]) for i in range(len(pts)-1)],k=min(rs)*.6)
def lada(c,h,r=.02,rot=None):
    c=A(c,float); h=A(h,float)-r
    def f(P):
        q=P-c
        if rot is not None: q=q@rot
        q=np.abs(q)-h; return np.linalg.norm(np.maximum(q,0),axis=1)+np.minimum(q.max(1),0)-r
    return f
def uni(*F,k=.05):
    def f(P):
        d=F[0](P)
        for g in F[1:]:
            e=g(P); h=np.clip(.5+.5*(e-d)/k,0,1); d=e*(1-h)+d*h-k*h*(1-h)
        return d
    return f
def minus(a,b,k=.03):
    def f(P): d=a(P); e=-b(P); h=np.clip(.5-.5*(d-e)/k,0,1); return d*(1-h)+e*h+k*h*(1-h)
    return f
def snitt(a,b,k=.02):
    def f(P): d=a(P); e=b(P); h=np.clip(.5-.5*(d-e)/k,0,1); return d*(1-h)+e*h+k*h*(1-h)
    return f
def paytan(f,x,y,z1=1.0,rikt=(0,0,-1)):      # var ytan ligger när man kommer utifrån
    p=A([x,y,z1],float); r=A(rikt,float)
    for _ in range(200):
        q=float(f(p[None])[0]); p=p+r*max(q*.6,.0004)
        if q<.0006: break
    return p
def spegel(f): return lambda P: f(np.column_stack([P[:,0],P[:,1],np.abs(P[:,2])]))
def rotz(g): a=math.radians(g); return A([[math.cos(a),-math.sin(a),0],[math.sin(a),math.cos(a),0],[0,0,1]])
def roty(g): a=math.radians(g); return A([[math.cos(a),0,math.sin(a)],[0,1,0],[-math.sin(a),0,math.cos(a)]])
def rotx(g): a=math.radians(g); return A([[1,0,0],[0,math.cos(a),-math.sin(a)],[0,math.sin(a),math.cos(a)]])
def kurva(xs,ys):      # mjuk kurva genom punkter, utan översläng
    from scipy.interpolate import PchipInterpolator; return PchipInterpolator(xs,ys,extrapolate=True)
# ── brus ──
_r=np.random.RandomState(7); _G=_r.rand(64,64,64).astype(np.float32)
def brus(x,y,z=0,s=1.0):
    from scipy.ndimage import map_coordinates
    x=np.asarray(x,float)*s+11.3; y=np.asarray(y,float)*s+5.1; z=np.broadcast_to(np.asarray(z,float)*s+3.7,x.shape); c=np.stack([x.ravel(),y.ravel(),z.ravel()])%64
    return map_coordinates(_G,c,order=1,mode='grid-wrap').reshape(x.shape)
def fbm(x,y,z=0,s=1.0,n=4): return sum(brus(x,y,z,s*2**i)*.5**i for i in range(n))/sum(.5**i for i in range(n))
def rgb(h): return A([int(h[i:i+2],16) for i in(1,3,5)],float)/255

class Djur:
    def __init__(s,namn,proj='xy'): s.namn=namn; s.proj=proj; s.V=[]; s.N=[]; s.F=[]; s.ao=[]; s.art=[]; s.del_=[]; s.w=[]; s.n=0; s.piv=[[0,0,0]]*10; s.fargf=None; s.ogon=dict(iris='#3a2a18',pupill=.55,ring=.9,vit=0); s.extra={}; s.px=512; s.tva=False
    def lagg(s,v,n,f,ao=None,art=0,d=0,w=0):
        m=len(v); s.V.append(v); s.N.append(n); s.F.append(f+s.n); s.ao.append(np.ones(m) if ao is None else ao); s.art.append(np.full(m,art)); s.del_.append(np.broadcast_to(np.asarray(d),(m,)).copy()); s.w.append(np.broadcast_to(np.asarray(w,float),(m,)).copy()); s.n+=m
    # kropp av tvärsnitt: x-stationer med överkant, underkant och halva bredden. form = hur fyrkantigt snittet är
    def kropp(s,x,topp,botten,bredd,nx=46,nv=22,form=2.0,bredast=None,art=0):
        x=A(x,float); i=np.argsort(x); ft=kurva(x[i],A(topp,float)[i]); fb=kurva(x[i],A(botten,float)[i]); fw=kurva(x[i],A(bredd,float)[i]); fm=kurva(x[i],A(bredast,float)[i]) if bredast is not None else None
        u=np.linspace(0,1,nx); u=.5-.5*np.cos(np.pi*u); X=x.max()+(x.min()-x.max())*mix(np.linspace(0,1,nx),u,.75); a=np.linspace(0,2*np.pi,nv+1)[:-1]; P=np.zeros((nx,nv,3))
        for j,xx in enumerate(X):
            t,b,w=float(ft(xx)),float(fb(xx)),max(float(fw(xx)),.0015); m=(t+b)/2 if fm is None else float(fm(xx)); c,sn=np.cos(a),np.sin(a); e=2/form; cy=np.sign(sn)*np.abs(sn)**e; cz=np.sign(c)*np.abs(c)**e; P[j,:,0]=xx; P[j,:,1]=m+np.where(cy>0,cy*(t-m),cy*(m-b)); P[j,:,2]=cz*w
        F=[]
        for j in range(nx-1):
            for k in range(nv): q=(k+1)%nv; a0,b0,c0,d0=j*nv+k,j*nv+q,(j+1)*nv+k,(j+1)*nv+q; F+=[[a0,b0,c0],[b0,d0,c0]]
        v=P.reshape(-1,3); F=A(F); v=np.vstack([v,[[X[0],P[0,:,1].mean(),0]],[[X[-1],P[-1,:,1].mean(),0]]]); m=nx*nv; F=np.vstack([F,[[m,(k+1)%nv,k] for k in range(nv)],[[m+1,(nx-1)*nv+k,(nx-1)*nv+(k+1)%nv] for k in range(nv)]])
        s.lagg(v,normaler(v,F,ut=A([X.mean(),0,0])),F,art=art); s.kx=(float(X.min()),float(X.max())); s.ytan=lambda xx,yy:max(0,float(fw(xx)))*max(0,1-abs(2*(yy-(ft(xx)+fb(xx))/2)/max(1e-4,ft(xx)-fb(xx)))**form)**(1/form); return s
    # fena: rotlinje och ytterlinje, med kanten i mitten lite tjockare
    def vinge(s,z,fram,bak,tj,y,nz=41,nc=14,art=0):
        ff,fb,ft,fy=(kurva(z,A(q,float)) for q in(fram,bak,tj,y)); Z=np.linspace(-max(z),max(z),nz); V=[];F=[]
        for zz in Z:
            a=abs(zz); x0,x1,t,yy=float(ff(a)),float(fb(a)),float(ft(a)),float(fy(a))
            for k in range(nc): q=2*np.pi*k/nc; c=.5+.5*math.cos(q); V.append((x1+(x0-x1)*c,yy+t*math.sin(q)*(.35+.65*math.sin(math.pi*min(1,(1-c)**.55))),zz))
        for i in range(nz-1):
            for k in range(nc): q=(k+1)%nc; a0,b0,c0,d0=i*nc+k,i*nc+q,(i+1)*nc+k,(i+1)*nc+q; F+=[[a0,c0,b0],[b0,c0,d0]]
        V=A(V); F=A(F); N=normaler(V,F); ut=(N[:,1]*(V[:,1]-np.repeat(A([float(fy(abs(q))) for q in Z]),nc))).sum()
        if ut<0: F=F[:,::-1]; N=-N
        s.lagg(V,N,F,art=art); return s
    def fena(s,rot,ut,nx=14,nt=6,d=0,piv=None,tjock=.008,art=2,wf=None,buk=0,vass=False):
        rot=A(rot,float); ut=A(ut,float); 
        def sampla(L,n):
            from scipy.interpolate import PchipInterpolator
            if len(L)==n: return L
            t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(L,axis=0),axis=1)**.6)]; t/=t[-1]
            if len(L)<3 or vass: return np.column_stack([PchipInterpolator(t,L[:,i])(np.linspace(0,1,n)) for i in range(3)])
            from scipy.interpolate import CubicSpline; return CubicSpline(t,L,bc_type='natural')(np.linspace(0,1,n))
        R=sampla(rot,nx); U=sampla(ut,nx); T=np.linspace(0,1,nt); P=np.stack([mix(R,U,t) for t in T],1); ax=nrm(np.cross(P[nx//2,-1]-P[nx//2,0],P[-1,nt//2]-P[0,nt//2])[None])[0]
        if buk: P=P+ax*(np.sin(T*np.pi)*buk)[None,:,None]
        v=P.reshape(-1,3); F=[]
        for i in range(nx-1):
            for j in range(nt-1): a,b,c,e=i*nt+j,i*nt+j+1,(i+1)*nt+j,(i+1)*nt+j+1; F+=[[a,c,b],[b,c,e]]
        F=A(F); W=np.tile(T,nx); n=np.tile(ax,(len(v),1)); th=tjock*(1-T*.8); th=np.tile(th,nx)[:,None]*(np.repeat(np.sin(np.linspace(.15,np.pi-.15,nx)),nt)[:,None])
        if d: s.piv[d]=[float(q) for q in(R.mean(0) if piv is None else piv)]
        k=len(v); v2=np.vstack([v+n*th,v-n*th]); n2=np.vstack([n,-n]); F2=np.vstack([F,F[:,::-1]+k]); nn=normaler(v2,F2);
        if (nn*n2).sum()<0: F2=F2[:,::-1]; nn=-nn
        nn=np.where((nn*n2).sum(1,keepdims=True)<0,n2,nn); s.lagg(v2,nn,F2,art=art,d=d,w=np.r_[W,W] if d else 0); return s
    # solfjäderfena: strålar ut från en punkt. bak och upp är riktningarna, a0–a1 vinklarna i grader, form < 0 ger urgröpt kant
    def solfj(s,c,bak,upp,L,a0,a1,rot=.02,nx=13,nt=5,d=0,form=.22,piv=None,tjock=.007,buk=0,sned=0,art=2):
        c=A(c,float); bak=nrm(A(bak,float)[None])[0]; upp=nrm(A(upp,float)[None])[0]; R=[];U=[]
        for t in np.linspace(0,1,nx): a=math.radians(mix(a0,a1,t)); q=bak*math.cos(a)+upp*math.sin(a); u=2*t-1; r=L*(1-form*abs(u)**2.6)*(1+sned*u) if form>=0 else L*(1+form*(1-u*u))*(1+sned*u); R.append(c+q*rot); U.append(c+q*r)
        return s.fena(R,U,nx=nx,nt=nt,d=d,piv=c if piv is None else piv,tjock=tjock,buk=buk,art=art)
    def sdf(s,f,lo,hi,steg=.02,tri=5000,delf=None,art=0,ao=.10):
        lo,hi=A(lo,float),A(hi,float); n=np.ceil((hi-lo)/steg).astype(int)+1; g=[lo[i]+np.arange(n[i])*steg for i in range(3)]; G=np.stack(np.meshgrid(*g,indexing='ij'),-1).reshape(-1,3); D=np.concatenate([f(G[i:i+400000]) for i in range(0,len(G),400000)]).reshape(n); v,F,_,_=marching_cubes(D.astype(np.float32),0,spacing=(steg,)*3); v=v+lo; F=F[:,::-1]
        if len(F)>tri: v,F=fs.simplify(v.astype(np.float32),F.astype(np.int32),target_count=tri); v=v.astype(float)
        def gr(P,e=steg*.5): return np.column_stack([f(P+A(d)*e)-f(P-A(d)*e) for d in((1,0,0),(0,1,0),(0,0,1))])/(2*e)
        for _ in range(3): q=gr(v); v=v-q*(f(v)/np.maximum((q*q).sum(1),1e-4))[:,None]*.8
        N=nrm(gr(v)); vol=(v[F[:,0]]*np.cross(v[F[:,1]],v[F[:,2]])).sum()
        if vol<0: F=F[:,::-1]
        o=np.zeros(len(v))
        if ao:
            for h,w in((ao*.35,.5),(ao*.8,.3),(ao*1.6,.2)): o+=w*np.clip(f(v+N*h)/h,0,1)
        else: o+=1
        d=w=0
        if delf: d,w=delf(v)
        s.lagg(v,N,F,ao=.35+.65*np.clip(o,0,1),art=art,d=d,w=w); return s
    def oga(s,c,r,platt=.75,n=12,m=8,bada=True,ut=(0,0,1),d=0,w=0):
        for sg in((1,-1) if bada else (1,)):
            a=np.linspace(0,2*np.pi,n+1)[:-1]; b=np.linspace(0,np.pi*.62,m); D=A([[math.sin(q)*math.cos(p),math.sin(q)*math.sin(p),math.cos(q)] for q in b for p in a]); U=nrm(A([ut[0],ut[1],ut[2]*1.0])[None])[0]; X=nrm(np.cross((0,1,0),U)[None])[0]; Y=np.cross(U,X); R=np.column_stack([X,Y,U]); N=D@R.T; v=(D*A([1,1,platt]))@R.T*r+A(c)
            F=[]
            for i in range(m-1):
                for j in range(n): k=(j+1)%n; F+=[[i*n+j,(i+1)*n+j,i*n+k],[i*n+k,(i+1)*n+j,(i+1)*n+k]]
            F=A(F); D0=D.copy()
            if sg<0: v=v*A([1,1,-1]); N=N*A([1,1,-1]); F=F[:,::-1]
            # normalen sparas som riktning från ögats mitt, så att pupillen kan titta
            s.lagg(v,N,F,art=1,d=d,w=w)
        return s
    def klot(s,c,r,art=3,n=10,m=7,skala=(1,1,1),d=0,w=0):
        a=np.linspace(0,2*np.pi,n+1)[:-1]; b=np.linspace(0,np.pi,m); D=A([[math.sin(q)*math.cos(p),math.cos(q),math.sin(q)*math.sin(p)] for q in b for p in a]); F=[]
        for i in range(m-1):
            for j in range(n): k=(j+1)%n; F+=[[i*n+j,i*n+k,(i+1)*n+j],[i*n+k,(i+1)*n+k,(i+1)*n+j]]
        s.lagg(D*r*A(skala)+A(c),nrm(D/A(skala)),A(F),art=art,d=d,w=w); return s
    def farg(s,f): s.fargf=f; return s
    def klart(s):
        v,n,F=np.vstack(s.V),np.vstack(s.N),np.vstack(s.F); ao,art,d,w=map(np.concatenate,(s.ao,s.art,s.del_,s.w)); m=np.abs(v).max()*1.0005; lo,hi=v.min(0),v.max(0); i0,i1=(0,1) if s.proj=='xy' else (0,2)
        mg=.01; u0,v0=lo[i0]-mg,lo[i1]-mg; du,dv=hi[i0]-lo[i0]+2*mg,hi[i1]-lo[i1]+2*mg
        if s.proj=='xz' : v0=-max(abs(lo[2]),abs(hi[2]))-mg; dv=-2*v0
        pw=s.px; ph=int(np.clip(round(pw*dv/du/8)*8,32,pw*2)); X,Y=np.meshgrid(u0+(np.arange(pw*2)+.5)/(pw*2)*du,v0+dv-(np.arange(ph*2)+.5)/(ph*2)*dv); C=np.clip(s.fargf(X,Y),0,1) if not s.tva else np.clip(np.vstack([s.fargf(X,Y,1),s.fargf(X,Y,-1)]),0,1)
        im=Image.fromarray((C*255).astype(np.uint8)).resize((pw,ph*(2 if s.tva else 1)),Image.LANCZOS); b=io.BytesIO(); im.save(b,'WEBP',quality=88,method=6)
        buf=np.zeros(len(v),dtype=[('p','<i2',4),('n','i1',3),('a','u1'),('d','u1',4)]); buf['p'][:,:3]=np.round(v/m*32767); buf['n']=np.round(nrm(n)*127); buf['a']=np.round(np.clip(ao,0,1)*255); buf['d'][:,0]=d; buf['d'][:,1]=np.round(np.clip(w,0,1)*255); buf['d'][:,2]=art*40
        assert len(v)<65536; return dict(namn=s.namn,skala=float(m),uv=[float(u0),float(v0),float(du),float(dv)],proj=s.proj+('2' if s.tva else ''),piv=s.piv,oga=s.ogon,nv=len(v),ni=F.size,lo=lo.round(4).tolist(),hi=hi.round(4).tolist(),**s.extra),buf.tobytes(),F.astype('<u2').tobytes(),b.getvalue()
def symm(f): return lambda P:f(np.column_stack([P[:,0],P[:,1],np.abs(P[:,2])]))
# del, vikt: L = [(nummer vänster, nummer höger eller samma, avståndsfunktion, ledpunkt, riktning och längd)], symmetriska i z
def ledad(d,kropp,L,marg=0.0):
    for a,b,f,pv,rl in L: d.piv[a]=[float(q) for q in pv]; d.piv[b]=[float(pv[0]),float(pv[1]),-float(pv[2]) if b!=a else float(pv[2])]
    def g(v):
        Q=np.column_stack([v[:,0],v[:,1],np.abs(v[:,2])]); D=kropp(Q)+marg; n=np.zeros(len(v),int); w=np.zeros(len(v))
        for a,b,f,pv,rl in L: e=f(Q); m=e<D; rl_=A(rl,float); ln=np.linalg.norm(rl_); t=np.clip((Q-A(pv,float))@(rl_/ln)/ln,0,1); D=np.where(m,e,D); n=np.where(m,np.where(v[:,2]>=0,a,b),n); w=np.where(m,t,w)
        return n,w
    return g
def platta(f,c,n,k):      # pressar ihop en form längs n, k gånger
    n=nrm(A(n,float)[None])[0]; c=A(c,float); return lambda P:f(P+np.outer((P-c)@n,n)*(k-1))*(1.5/k)
def normaler(v,F,ut=None):
    n=np.zeros_like(v); c=np.cross(v[F[:,1]]-v[F[:,0]],v[F[:,2]]-v[F[:,0]])
    for i in range(3): np.add.at(n,F[:,i],c)
    n=nrm(n)
    if ut is not None and (n*(v-A([0,v[:,1].mean(),0])*1.0)*A([0,1,1])).sum()<0: F[:]=F[:,::-1]; n=-n
    return n
def packa(fil,L):
    meta=[]; data=b''
    for d in L:
        h,v,i,t=d.klart() if isinstance(d,Djur) else d
        for k,b in(('v',v),('i',i),('t',t)):
            data+=b'\0'*((-len(data))%4); h[k]=[len(data),len(b)]; data+=b
        meta.append(h)
    j=json.dumps(meta,ensure_ascii=False,separators=(',',':')).encode(); j+=b' '*((-len(j))%4); open(fil,'wb').write(struct.pack('<I',len(j))+j+data); return [(h['namn'],h['nv'],h['ni']//3,len(t_)) for h,t_ in zip(meta,[b'']*len(meta))],len(j)+len(data)
