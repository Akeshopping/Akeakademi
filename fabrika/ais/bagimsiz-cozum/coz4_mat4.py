# Parti M04: anahtara bakılmadan
from sympy import *
from itertools import combinations
import numpy as np
R={}
# 139 Bayes (tam sayma)
from fractions import Fraction as Fr
from math import comb
def p_k(r_in):  # A'dan r_in kırmızı (2 bilye): hipergeometrik
    return Fr(comb(3,r_in)*comb(2,2-r_in),comb(5,2))
pk=0;pf=0
for rk in (0,1,2):
    pa=p_k(rk); kirm=2+rk; top=8
    pr=Fr(kirm,top); pk+=pa*pr
    if rk==1: pf=pa*pr
R['AYT-MAT-139']=pf/pk
# 141
x=symbols('x')
fa,fb=symbols('fa fb');s=solve([fa*x+fb+2*(-fa*x+fb)+2*x+3],[fa,fb],dict=True)
R['AYT-MAT-141']=s
f=lambda v:2*v-1; g=lambda v:abs(f(v)+3)-2
sols=sorted(set(Rational(v,2) for v in range(-40,41) if g(g(Rational(v,2)))==0))
R['AYT-MAT-141b']=(sols,sum(sols))
z=(5-I)/(1+I)+I**21;z=simplify(z);R['AYT-MAT-150']=(z,expand(-2*re(z)+ (re(z)**2+im(z)**2)))
# GEO-154: eğik yükseklik 10, h=8, r=3V/S
V=Rational(1,3)*144*8;S_=144+240;rr=3*V/S_;R['AYT-GEO-154']=(rr,Rational(4,3)*rr**3)
# GEO-158
A=Matrix([2,3]);Bq=Matrix([14,6]);Bp=Matrix([14,-6]);s_=symbols('s');px=solve(A[1]+s_*(Bp[1]-A[1]),s_)[0];P=A[0]+px*(Bp[0]-A[0])
R['TYT-GEO-158']=(P,Abs((A[0]*(Bq[1]-0)+Bq[0]*(0-A[1])+P*(A[1]-Bq[1]))/2))
# GEO-165
xx=symbols('xx',positive=True);cd=solve(Eq((xx+4)/xx,Rational(8,6)),xx)[0];R['TYT-GEO-165']=cd/4
# MAT-170 kaba kuvvet
pts=[(i,j) for i in (1,2,3) for j in (1,2,3)]
def dik(a,b,c):
    def d(p,q,r): return (q[0]-p[0])*(r[0]-p[0])+(q[1]-p[1])*(r[1]-p[1])==0
    return d(a,b,c) or d(b,a,c) or d(c,a,b)
def dogrusal(a,b,c): return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])==0
R['AYT-MAT-170']=sum(1 for a,b,c in combinations(pts,3) if not dogrusal(a,b,c) and dik(a,b,c))
# GEO-174
t=symbols('t');tt=solve(Eq(2*t**2,9+(6-t)**2),t);R['AYT-GEO-174']=(tt,sum(abs(v)*sqrt(2) for v in tt))
# GEO-178
try:
    from shapely.geometry import Polygon
    from shapely.affinity import scale
    Aa=(0,12);Bb=(16,12);Cc=(16,0);Dd=(0,0) # AB=16 üstte; AC köşegen
    Aa=(0,0);Bb=(16,0);Cc=(16,12);Dd=(0,12)
    rect=Polygon([Aa,Bb,Cc,Dd])
    # B'yi AC'ye göre yansıt
    ac=np.array(Cc)-np.array(Aa);u=ac/np.linalg.norm(ac);b=np.array(Bb)
    bp=2*(np.dot(b,u)*u)-b
    tri=Polygon([Aa,tuple(bp),Cc])
    acd=Polygon([Aa,Cc,Dd]);R['TYT-GEO-178']=(acd.union(tri).area,acd.area,tri.area,acd.intersection(tri).area)  # katlama: yalnız ACD kalır, ABC çevrilir
except Exception as e: R['TYT-GEO-178']=str(e)
R['AYT-MAT-179']=13+2*6
R['AYT-MAT-181']=[xv for xv in np.linspace(-1,1,2001) if abs(2*np.arcsin(xv)-np.arccos(1-2*xv*xv))<1e-9][:1]+['x∈[0,1]' ]
xs=np.linspace(-1,1,2001);ok=[xv for xv in xs if abs(2*np.arcsin(xv)-np.arccos(1-2*xv*xv))<1e-7]
R['AYT-MAT-181']=(min(ok),max(ok),len(ok))
# GEO-185 koordinat
A_=np.array([0.,0]);B_=np.array([6.,0]);C_=np.array([18.,0])
rot=lambda p,q:np.array([ (q[0]+p[0])/2, np.sqrt(3)/2*abs(q[0]-p[0])])
D_=np.array([3,3*np.sqrt(3)]);E_=np.array([12,6*np.sqrt(3)])
def kes(p1,p2,p3,p4):
    M=np.array([p2-p1,p3-p4]).T;tu=np.linalg.solve(M,p3-p1);return p1+tu[0]*(p2-p1)
Mn=kes(A_,E_,B_,D_);Nn=kes(C_,D_,B_,E_);R['TYT-GEO-185']=np.linalg.norm(Mn-Nn)
an=[2]
for n in range(1,19): an.append(an[-1]*Fr(n+2,n))
R['AYT-MAT-190']=an[-1]
for k,v in R.items(): print(k,v)
