from fractions import Fraction as F
import math, itertools
from itertools import combinations
import sympy as sp
R={}
a=math.log(15,2);b=math.log(45,3);c=math.log(80,5);R['176']=(a,b,c,sorted([('a',a),('b',b),('c',c)],key=lambda t:t[1]))
# 183: [(p=>q')' ^ (q xor r)] => r = 0 -> önce=1, r=0
for p,q,r in itertools.product([0,1],repeat=3):
    imp=lambda x,y:(not x) or y
    ant=(not imp(p,1-q)) and (q!=r)
    if ((not ant) or r)==False: R['183']=R.get('183',[])+[(p,q,r)]
# 191
t1=F(15,100)*60;m1=60;t2=F(60,100)*40;m2=40
mv=F(m1,3);tv=t1/3;m1-=mv;t1-=tv;m2+=mv;t2+=tv
mv2=m2/3;tv2=t2/3;m2-=mv2;t2-=tv2;m1+=mv2;t1+=tv2
R['191']=float(t1/m1*100)
# 196
R['196']=[(p,q,r,p+q+r) for p in sp.primerange(2,60) for q in sp.primerange(2,60) for r in sp.primerange(2,60) if len({p,q,r})==3 and p*q+r==53]
# 203: yaşlar 2018: toplam 42; en büyük-en küçük farkı 8 (doğum yılı) ; 2028: B+10 = 3/5*((M+10)+(K+10))
sol=[]
for K in range(0,30):
  for B in range(K,K+0+30):
    if B-K!=8: continue
    M=42-K-B
    if K<=M<=B and F(B+10)==F(3,5)*((M+10)+(K+10)): sol.append((K,M,B,2018-M))
R['203']=sol
# 211: R=144,B=90,T=72 -> S=54 (toplam 360) ; N: bilim=N*90/360 +60 = 0.3(N+150)
N=sp.symbols('N');n=sp.solve(N/4+60-sp.Rational(3,10)*(N+150),N);R['211']=(n,[float(x)*144/360 for x in n])
# 216
R['216']=[10*A+B for A in range(1,10) for B in range(1,10) if (10*A+B)**2-(10*B+A)**2==4752]
# 223: A+B+C hızı 1/12+1/24-1/40 ; yarı dolana kadar
r1=F(1,12)+F(1,24)-F(1,40);t_a=F(1,2)/r1;r2=F(1,12)+F(1,24);t_b=F(1,2)/r2;R['223']=float(t_a+t_b)
# 229: 3a^2+2b = 2(c^2+c+1) -> 3a^2 çift -> a çift
sat=set()
for a_ in range(-8,9):
  for b_ in range(-8,9):
    for c_ in range(-8,9):
      if (3*a_*a_+2*b_)==2*(c_*c_+c_+1): sat.add(((a_+b_)%2==1,(a_*c_+b_)%2==1,(a_+b_+c_)%2==1))
R['229']=('I',all(s[0] for s in sat),'II',all(s[1] for s in sat),'III',all(s[2] for s in sat))
# 236
ns=[n for n in range(2,200) if any(n*s+n*(n-1)//2==180 for s in range(1,181))];R['236']=(ns,max(x for x in ns if x%2)+max(x for x in ns if x%2==0))
# 243: 2k : (1/3)k : (1/4)k -> 24:4:3 ; 620/31=20
R['243']=(24-3)*20
# 249: Arda 35 cevap, doğru d, yanlış y: d+y=35, 4d-y=95 -> d=26,y=9
d_=26;y_=9
best=None
for yd in range(y_+1,41):
  for dd in range(0,41-yd):
    if 4*dd-yd>95: best=max(best or 0,40-dd-yd)
R['249']=best
# 256
R['256']=(120*0.75*(1) - 60*0.75)/(40) if False else ((120-60)*0.75-(100-60))/(100-60)
for k,v in R.items(): print(k,v)
