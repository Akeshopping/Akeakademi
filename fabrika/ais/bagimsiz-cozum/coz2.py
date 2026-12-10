from fractions import Fraction as F
from itertools import permutations,combinations,product
import math
R={}
# 089: 1a+4b=1/15 ; 5a+2b=1/12
import sympy as sp
a,b=sp.symbols('a b',positive=True)
s=sp.solve([a+4*b-sp.Rational(1,15),5*a+2*b-sp.Rational(1,12)],[a,b]); R['089']=1/(s[a]+s[b])
# 096: x^2*y<0 -> y<0 ; xyz>0 -> xz<0 ; x(y+z) tek -> x tek, y+z tek
sol=set()
for x in range(-9,10):
  for y in range(-9,10):
    for z in range(-9,10):
      if 0 in(x,y,z):continue
      if x*x*y<0 and x*y*z>0 and (x*(y+z))%2==1: sol.add((x%2,y%2,z%2,(x+y+z)%2==0, y%2==1, x*y*y*z<0))
R['096']=('I her zaman',all(s[3] for s in sol),'II',all(s[4] for s in sol),'III',all(s[5] for s in sol))
# 102: n kart, ardışık iki kart k,k+1 çıkarılır ; ortalama 18.25
R['102']=[(n,k,2*k+1) for n in range(3,200) for k in range(1,n) if F(n*(n+1)//2-(2*k+1),n-2)==F(1825,100)]
# 108
x,y,z,t=sp.symbols('x y z t',positive=True)
sol=sp.solve([x+2*y-5*t,y+2*z-4*t,z+2*x-3*t],[x,y,z],dict=True)[0]
tt=sp.solve((sol[x]**2+sol[y]**2+sol[z]**2)-54,t)
R['108']=[ (sol[x]+sol[y]+sol[z]).subs(t,v) for v in tt]
# 115: k kadın, e erkek, P
k,e,P=sp.symbols('k e P')
R['115']=sp.solve([4*k+3*e+18-P,5*k+4*e-12-P,6*k+2*e-P],[k,e,P])
# 124
R['124']=(2-F(1,3))/(1+F(2,3))/(F(3,4)-F(1,2))+F(1,3)
# 131: boş küme: det=0 ve tutarsız
m=sp.symbols('m')
R['131']=[mv for mv in range(-20,21) if mv*mv-36==0 and True]
for mv in (-6,6):
    # tutarlılık
    A=sp.Matrix([[mv,4],[9,mv]]);b_=sp.Matrix([mv+2,mv+12]);Au=A.row_join(b_)
    R['131_m%d'%mv]=(A.rank(),Au.rank())
# 136: maliyet=50*1.08=54 per yaş kg ; kuru kg=(1-x) ; gelir=(1-x)*(0.6*100+0.4*75) ; =1.25*54
x=sp.symbols('x');R['136']=sp.solve((1-x)*(sp.Rational(6,10)*100+sp.Rational(4,10)*75)-sp.Rational(125,100)*54,x)
# 143: 7 koltuk, doktorlar yan yana değil, uçlar aynı meslek değil
c=0
pos=range(7)
for dp in combinations(pos,3):
    if any(dp[i+1]-dp[i]==1 for i in range(2)):continue
    if (0 in dp)==(6 in dp): continue
    c+=math.factorial(3)*math.factorial(4)
R['143']=c
# 149: 5A4B
v=[int('5%d4%d'%(A,B)) for A in range(10) for B in range(10) if len({5,A,4,B})==4 and int('5%d4%d'%(A,B))%36==0]
R['149']=(v,max(v)-min(v))
# 156
v=sp.symbols('v',positive=True);R['156']=[s for s in sp.solve(sp.Rational(60)/(v+4)+60/(v-4)-8,v) if s>4]
# 163
good=[]
import random
sat=set()
for a_ in range(-12,13):
 for b_ in range(-12,13):
  for c_ in range(-12,13):
   if 0 in(a_,b_,c_):continue
   if not(a_<b_<c_):continue
   if abs(a_-b_)+abs(b_)!=abs(a_):continue
   if a_*c_>=0:continue
   if abs(a_)<=abs(c_):continue
   sat.add((b_*c_<0,a_+b_+c_<0,abs(b_-c_)==abs(c_)-abs(b_)))
R['163']=('I',all(s[0] for s in sat),'II',all(s[1] for s in sat),'III',all(s[2] for s in sat),len(sat))
# 169: |AuB|=10 ; s(A\B)+s(B\A)=7 -> s(AnB)=3 ; (A\B)*B =24 -> s(A\B)*s(B)=24
res=set()
for d in range(0,8):
    e_=7-d; B=e_+3
    if d*B==24: res.add(d+3)
R['169']=res
for k_,v_ in R.items(): print(k_,v_)
