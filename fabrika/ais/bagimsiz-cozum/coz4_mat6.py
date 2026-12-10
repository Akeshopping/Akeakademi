# Parti M06: anahtara bakılmadan
from sympy import *
from itertools import permutations
R={}
x,y=symbols('x y')
R['TYT-GEO-235']=solve(Eq(3*symbols('c')+84,180),symbols('c'))
m=symbols('m');ms=solve(m**2-8*m-16,m)
def hat(mv): return (mv,-mv**2/4)
(m1,n1),(m2,n2)=[hat(v) for v in ms]
xk=simplify((n2-n1)/(m1-m2));yk=simplify(m1*xk+n1)
# teğetlik denetimi
chk=[simplify(discriminant(-2*x**2+12*x-24-(mv*x+nv),x)) for mv,nv in [(m1,n1),(m2,n2)]]
R['AYT-MAT-239']=(xk,yk,simplify(xk+yk),chk)
u=symbols('u')
sol=[(4,8),(3,9)];ok=[(a,b) for a,b in sol if a>0 and b>0 and abs(b/a+6*a/b-5)<1e-12 and a+b==12]
R['AYT-MAT-241']=(ok,sum(a*b for a,b in ok))
R['TYT-GEO-245']=(lambda C:Abs(-1*(5-0)+7*(0-3)+C*(3-5))/2)(4)
perm=set(permutations('112233'));R['AYT-MAT-250']=sum(1 for p in perm if all(p[i]!=p[i+1] for i in range(5)))
A=Matrix([-2,0]);B=Matrix([6,0]);C=Matrix([4,6])
H=Matrix([4,2]);O=Matrix([2,2])
# orto/çevrel denetimi
dot=lambda p,q:(p[0]*q[0]+p[1]*q[1])
R['AYT-GEO-254']=(dot(H-A,B-C),dot(H-B,A-C),dot(H-C,A-B),(O-A).norm()-(O-B).norm(),(O-A).norm()-(O-C).norm(),(H-O).norm())
# 258: K ağırlık merkezi
DO=18;AK=10;OK=6;AO=sqrt(AK**2-OK**2);R['TYT-GEO-258']=(AO,Rational(1,2)*(2*DO)*(2*AO))
t=symbols('t');P=expand(8*((t+1)/2)**3-4*((t+1)/2)**2+6*(t+1)/2-1);R['AYT-MAT-259']=(P,P.subs(t,1)+P.subs(t,0))
for k,v in R.items(): print(k,v)
