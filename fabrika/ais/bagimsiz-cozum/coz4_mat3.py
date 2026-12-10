# Parti M03: anahtara bakılmadan
from sympy import *
import numpy as np
R={}
x=symbols('x')
# 095
a,b=symbols('a b');s=solve([a+b-5,-2*a+b+4],[a,b]);R['AYT-MAT-095']=s
# 099: Descartes/Soddy benzeri 1/√r=1/√r1+1/√r2 -> sayısal doğrulama: teğet çember koordinatla
r1,r2=9,4;d=2*sqrt(r1*r2)  # teğet noktaları arası uzaklık
R1=symbols('R',positive=True)
# çember merkezi (0,r1),(d,r2); teğet doğru y=0; yeni çember (t,R): |c1-c|=r1+R, |c2-c|=r2+R, 0<t<d
t=symbols('t',real=True)
sol=solve([t**2+(r1-R1)**2-(r1+R1)**2,(d-t)**2+(r2-R1)**2-(r2+R1)**2],[t,R1],dict=True)
R['AYT-GEO-099']=[ (v[t],v[R1]) for v in sol if v[R1]>0]
# 101
tt=[(p,q,r) for p in range(1,30) for q in range(p,30) for r in range(q,30) if p+q+r==p*q*r]
R['AYT-MAT-101']=[(c,sum(Rational(2*v,1+v*v) for v in c)) for c in tt]
# 106 koordinat
B=Matrix([0,0]);Cc=Matrix([1,0]) # ölçekle
# AC=8√3; B=45°,C=30° : BC=AC sinA/sinB
BC=8*sqrt(3)*sin(105*pi/180)/sin(pi/4);DC=(4*sqrt(3))/cos(pi/6)
R['TYT-GEO-106']=(simplify(BC-DC),N(BC-DC),N(4*sqrt(3)+4))
# 110
S=lambda n:n*n+5*n+4;R['AYT-MAT-110']=S(1)+(S(5)-S(4))+(S(10)-S(9))
R['AYT-GEO-114']=10-6
# 118: iki daire kesişim alanı
r_a,r_b,dd=6,6*sqrt(3),12
al=acos((dd**2+r_a**2-r_b**2)/(2*dd*r_a)); be=acos((dd**2+r_b**2-r_a**2)/(2*dd*r_b))
A_=r_a**2*(al-sin(2*al)/2)+r_b**2*(be-sin(2*be)/2)
R['TYT-GEO-118']=(simplify(A_),N(A_),[N(v) for v in (24*pi-36*sqrt(3),30*pi-36*sqrt(3),30*pi-18*sqrt(3),42*pi-36*sqrt(3),36*pi-18*sqrt(3))])
# 119: sayısal örnek f(x)=2x ... ∫1^4 2x=15≠16; f(x)=2x+ (x-1)(4-x)*? deneme: f=2x+c*(x-1)(4-x)*... kanıt: 32-2-16
R['AYT-MAT-119']=Rational(1,2)*(4*8-1*2-16)
# 121
aa=symbols('aa');sol=solve(aa**2-2*(aa+4),aa);R['AYT-MAT-121']=[(v,v**2,v+v**2) for v in sol],sum(v+v**2 for v in sol)
# sayısal doğrulama a=4
f=lambda xx,av:(xx**3-av**3)/(3*xx-3*av) if xx<av else (xx**2-(av-4)*xx-4*av)/(np.sqrt(xx-av+1)-1)
R['AYT-MAT-121-sayisal']=[(f(4-1e-6,4),f(4+1e-6,4)),(f(-2-1e-6,-2),f(-2+1e-6,-2))]
# 125: alan oranı
A_,Bq,Cq,Dq=Matrix([0,0]),Matrix([1,0]),Matrix([1,1]),Matrix([0,1])
E_=(Dq+Cq)/2;F_=Bq+(Cq-Bq)*Rational(2,3)
tt_,uu=symbols('tt uu');sl=solve(list(A_+tt_*(E_-A_)-(Dq+uu*(F_-Dq))),[tt_,uu],dict=True)[0]
K=A_+sl[tt_]*(E_-A_)
pts=[E_,K,F_,Cq]
def poly_alan(p): return Abs(sum(p[i][0]*p[(i+1)%len(p)][1]-p[(i+1)%len(p)][0]*p[i][1] for i in range(len(p))))/2
R['TYT-GEO-125']=poly_alan(pts)*168
# 127
R['AYT-GEO-127']=12
# 133
mm=[m for m in range(-30,30) if all(-2<(xv*xv+m*xv+1)/(xv*xv+xv+1)<3 for xv in np.linspace(-200,200,40001))]
R['AYT-MAT-133']=(mm,len(mm))
# 134
R['TYT-GEO-134']=sqrt(13**2-94)
for k,v in R.items(): print(k,v)
