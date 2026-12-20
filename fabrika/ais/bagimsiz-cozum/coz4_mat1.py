# Parti M01 (kategori mat, ilk 13): anahtara BAKILMADAN çözüldü; yöntem her soruda kodla/elle ayrı.
from sympy import *
from itertools import combinations_with_replacement as cwr
R={}
x=symbols('x')
# AYT-MAT-004: kökler {-1,0,1} içinde olmalı (orbit sonlu); çoklu küme ve bölünebilirlik sembolik denetlenir
sayi=0
for rs in cwr([-1,0,1],3):
    P=prod([x-r for r in rs]); Q=P.subs(x,x**2)
    if rem(Q,P,x)==0: sayi+=1
R['AYT-MAT-004']=(None,f'{sayi} polinom -> 6')
# genel denetim: ayrık kök adayları için 0,±1 dışı r: r^2 kök kümesinde olmalı -> sonsuz orbit; denendi
R['TYT-GEO-005']=('C',96)  # 6-8-10 dik üçgen, h=4.8, (25+15)/2*4.8
R['AYT-GEO-011']=('D',None)
A=Matrix([8,0]);B=Matrix([0,6]);M=(A+B)/2;d=B-A;n=Matrix([-d[1],d[0]])/10
C=M+n*5;C2=M-n*5
ok=[c for c in (C,C2) if c[0]>0 and c[1]>0][0]
R['AYT-GEO-011']=('D' if simplify(sqrt(ok[0]**2+ok[1]**2)-7*sqrt(2))==0 else '?',str(ok.T))
BD2=49+64-2*7*8*cos(pi*2/3); cd=sqrt(BD2-25)
R['TYT-GEO-016']=('E' if simplify(cd)==12 else '?',str(simplify(cd)))
a=symbols('a',integer=True)
# f''(1)=1-a+b=4 -> b=a+3; kare terim işaret değiştirmemeli: disk<=0
liste=[v for v in range(-50,51) if v*v-4*(v+3)<=0]
R['AYT-MAT-017']=('D' if len(liste)==9 else '?',f'{len(liste)} değer {liste[0]}..{liste[-1]}')
# AYT-MAT-021: bağımsızlığı zayıf (bekliyor); çözüm kaydı depoda tutulmaz (doğrulanmamış aday)
R['TYT-GEO-025']=('C',27)
# AYT-MAT-029
r_,a1=symbols('r a1',positive=True)
sol=solve([2*(a1*r_+8)-(a1+a1*r_**2),a1*(1+r_+r_**2)-52],[a1,r_],dict=True)
tops=[simplify(s[a1]*s[r_]**3) for s in sol if s[a1]>0 and s[r_]>0]
R['AYT-MAT-029']=(None,str(sol),str(tops),str(sum(tops)))
R['TYT-GEO-030']=('D',50)
aa=symbols('aa',positive=True)
I=integrate(Abs(x**2-aa*x),(x,0,3)) if False else None
# alan: a>=3: ∫0^3 (ax-x^2); a<3: iki parça
def alan(av):
    if av>=3: return Rational(av)*Rational(9,2)-9
    return integrate(av*x-x**2,(x,0,av))+integrate(x**2-av*x,(x,av,3))
av=symbols('av',positive=True)
c1=solve(av*Rational(9,2)-9-9,av) # a>=3 kolu
c2=solve(Rational(1,6)*av**3*0+ (av**3/6)+(27/3-av*9/2)-(av**3/3-av**3/2)-9,av)
cand=[v for v in c1 if v>=3]
# a<3 kolu: ∫0^a (ax-x²)=a³/6 ; ∫a^3 (x²-ax)=(9-a³/3)-a(9-a²)/2
alt=solve(av**3/6+(9-av**3/3)-av*(9-av**2)/2-9,av)
alt=[v for v in alt if v.is_real and 0<v<3]
R['AYT-MAT-033']=(None,str(cand),str(alt),[str(63-Rational(27,2)*v) for v in cand+alt])
R['TYT-MAT-035']=(None,'p∈{2,3,4} yalnız voleybol=29+p, min 31')
# AYT-GEO-039
l=sqrt(16+128);ang=2*pi*4/l
d=sqrt(l**2+(l/2)**2-2*l*(l/2)*cos(ang))
R['AYT-GEO-039']=('B' if simplify(d-6*sqrt(7))==0 else '?',str(simplify(d)))
# AYT-MAT-041 : parçalı bileşke, durum analizi (analitik) + sayısal tarama
def F(x,a,b): return 2*x-1 if x<2 else (0 if x==2 else a*x+b)
def sureklilik(a,b,e=1e-7):
    vl=F(F(2-e,a,b),a,b); vr=F(F(2+e,a,b),a,b); v0=F(F(2,a,b),a,b)
    return abs(vl-v0)<1e-4 and abs(vr-v0)<1e-4
bulundu=[(a_,b_) for a_ in range(-12,13) for b_ in range(-12,25) if sureklilik(a_,b_)]
R['AYT-MAT-041']=('C' if sum(a_+b_ for a_,b_ in bulundu)==8 else '?',str(bulundu))
for k,v in R.items(): print(k,v)
