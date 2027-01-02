# Grundtexturerna: brus och kaustik (ljusnätet på havsbottnen), båda sömlösa
from hav import *
from scipy.ndimage import gaussian_filter
def bas(ut):
    n=256; r=np.random.RandomState(3); T=np.zeros((n,n))
    for i,(k,w) in enumerate(((4,1),(8,.6),(16,.38),(32,.22),(64,.12))):
        g=r.rand(k,k); y,x=np.meshgrid(np.arange(n)*k/n,np.arange(n)*k/n,indexing='ij'); i0,j0=y.astype(int),x.astype(int); u,v=y-i0,x-j0; u,v=u*u*(3-2*u),v*v*(3-2*v); T+=w*(g[i0%k,j0%k]*(1-u)*(1-v)+g[(i0+1)%k,j0%k]*u*(1-v)+g[i0%k,(j0+1)%k]*(1-u)*v+g[(i0+1)%k,(j0+1)%k]*u*v)
    T=(T-T.min())/(T.max()-T.min()); Image.fromarray((T*255).astype(np.uint8)).save(ut+'/brus.webp',quality=90)
    y,x=np.meshgrid((np.arange(n)+.5)/n,(np.arange(n)+.5)/n,indexing='ij'); tau=2*np.pi; xw=x+.022*np.sin(tau*(2*y+.1))+.016*np.sin(tau*(3*x+2*y)); yw=y+.022*np.sin(tau*(2*x+.3))+.016*np.cos(tau*(3*y-x)); C=np.zeros((n,n))
    for m,w,sd in((5,1.,1),(8,.55,2)):
        q=np.random.RandomState(sd); p=(np.stack(np.meshgrid(np.arange(m),np.arange(m),indexing='ij'),-1).reshape(-1,2)+.15+.7*q.rand(m*m,2))/m; d=[]
        for a in p: dx=np.abs(xw-a[0]); dx=np.minimum(dx%1,1-dx%1); dy=np.abs(yw-a[1]); dy=np.minimum(dy%1,1-dy%1); d.append(np.hypot(dx,dy))
        d=np.sort(np.stack(d),0); e=(d[1]-d[0])*m; C+=w*(np.exp(-(e/.10)**1.3)+.45*np.exp(-(e/.34)**2))
    C=gaussian_filter(C,1.0,mode='wrap'); C=C/C.max(); C=C**.9; Image.fromarray((np.clip(C*1.15,0,1)*255).astype(np.uint8)).save(ut+'/kaustik.webp',quality=88)
if __name__=='__main__': import sys; bas(sys.argv[1])
