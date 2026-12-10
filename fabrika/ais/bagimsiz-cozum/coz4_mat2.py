# Parti M02: anahtara bakılmadan; sayısal/sembolik denetimler
from sympy import *
from itertools import product
R={}
# TYT-GEO-045: koordinat
A=Matrix([0,0]);C=Matrix([16,0])
# B: |AB|=12,|BC|=14
bx=symbols('bx');by=symbols('by',positive=True)
s=solve([bx**2+by**2-144,(bx-16)**2+by**2-196],[bx,by],dict=True)[0]
B=Matrix([s[bx],s[by]]);D=B+(C-B)*Rational(12,12+16)  # BD/DC=AB/AC -> BD=12/28*BC
E=(A+C)/2
t,u=symbols('t u')
sol=solve(list(A+t*(D-A)-(B+u*(E-B))),[t,u],dict=True)[0]
R['TYT-GEO-045']=nsimplify(sol[t]/(1-sol[t]))
# AYT-MAT-050
a=symbols('a')
R['AYT-MAT-050']=sum(k for k in range(-20,20) if k-1>0 and k*k-5*k-6<0)
# AYT-GEO-054: merkez (±r,±r)
rs=[]
for sx,sy in product([1,-1],[1,-1]):
    r=symbols('r',positive=True)
    for sg in (1,-1):
        for v in solve(Eq(3*sx*r+4*sy*r-12,sg*5*r),r):
            if v>0 and abs(3*sx*v+4*sy*v-12)==5*v: rs.append(((sx,sy),v))
R['AYT-GEO-054']=(sorted(set(v for _,v in rs)),sum(set(v for _,v in rs)))
# TYT-GEO-058
r=symbols('r',positive=True);v=solve(Eq(16-r*tan(pi/6),12),r)[0]
R['TYT-GEO-058']=(v,simplify(2*v*16))
# AYT-MAT-059: octahedron proper 3-colorings
adj=lambda i,j:(i//2)!=(j//2)  # yüzler: (0,1),(2,3),(4,5) karşılıklı
n=sum(1 for c in product(range(3),repeat=6) if all(c[i]!=c[j] for i in range(6) for j in range(i+1,6) if adj(i,j)))
R['AYT-MAT-059']=(n,Rational(n,729))
# AYT-MAT-061
cnt=0
for f in product(range(5),repeat=5):
    if all(f[f[f[x]]]==f[x] for x in range(5)) and len(set(f))==3: cnt+=1
R['AYT-MAT-061']=cnt
# AYT-GEO-067
P=Matrix([1,2]);Aq=Matrix([5,-1]);d=Aq-P;Bq=P+Matrix([-d[1],d[0]])
n_=Matrix([1,2]);val=Bq[0]+2*Bq[1]-6;Cq=Bq-2*val/5*n_
M3=Matrix.hstack(Aq,Bq,Cq).T
alan=Abs((Aq[0]*(Bq[1]-Cq[1])+Bq[0]*(Cq[1]-Aq[1])+Cq[0]*(Aq[1]-Bq[1]))/2)
R['AYT-GEO-067']=(list(Bq),list(Cq),alan)
# AYT-MAT-074
m=symbols('m')
R['AYT-MAT-074']=[x for x in solve((m+1)**2-2*(m+3)-11,m) if ((x+1)**2-4*(x+3))>0]
# TYT-GEO-076: C(4,k), orta nokta M(2,3); doğru (2,3)-(5,0) üzerinde x=4
k=symbols('k');ab=Matrix([[2,3]]);kk=solve(Eq((k-3)*(5-2),(0-3)*(4-2)),k)[0]
Am,Bm,Cm=(-2,1),(6,5),(4,kk)
R['TYT-GEO-076']=(kk,Abs(Am[0]*(Bm[1]-Cm[1])+Bm[0]*(Cm[1]-Am[1])+Cm[0]*(Am[1]-Bm[1]))/2)
# AYT-MAT-079: örnek f ile sayısal sınama + işaret analizi
import numpy as np
def gprime(x,f,fp): return (2*x-4)*f(x)+(x*x-4*x+5)*fp(x)
Fs=[(lambda x:np.exp(-x),lambda x:-np.exp(-x)),(lambda x:np.exp(-0.01*x),lambda x:-0.01*np.exp(-0.01*x)),(lambda x:np.exp(-10*x),lambda x:-10*np.exp(-10*x))]
xs=np.linspace(-5,2-1e-3,500);xr=np.linspace(2+1e-3,8,500)
I=all(all(gprime(xs,*F)<0) for F in Fs)
II=[all(gprime(xr,*F)>0) for F in Fs]
R['AYT-MAT-079']=(I,II,'g\'(2)=f\'(2)<0 ->III doğru')
# TYT-GEO-085
s=sqrt(314);y=sqrt(25-Rational(625,314));x0=25/s
R['TYT-GEO-085']=simplify(sqrt(x0**2+(y-s)**2))
# AYT-MAT-091
R['AYT-MAT-091']=sum(1 for c in product(range(1,6),repeat=4) if sum(c)==14)
# TYT-GEO-092
pts=[(6*cos(i*pi/3),6*sin(i*pi/3)) for i in range(6)] # A..F
Bh,Ch,Dh,Eh=pts[1],pts[2],pts[3],pts[4]
Mh=((Bh[0]+Ch[0])/2,(Bh[1]+Ch[1])/2);Nh=((Eh[0]+Dh[0])/2,(Eh[1]+Dh[1])/2)
R['TYT-GEO-092']=simplify(sqrt((Mh[0]-Nh[0])**2+(Mh[1]-Nh[1])**2))
for k_,v_ in R.items(): print(k_,v_)
