from fractions import Fraction as F
from itertools import product,permutations,combinations
import math
R={}
# 001
R['MAT-001']=max(a+b+(a+3*b)+(b+2*(a+3*b)) for a in range(1,30) for b in range(1,30) if b+2*(a+3*b)<=25)
# 010: etiket=1+x/100 (maliyet 1). toplam kâr = ilk aşama kârı. N=12 gömlek (4:  %25=3,kalan 9 -> 2/3=6, son 3)
def m10(x):
    e=F(100+x,100); n=12
    k1=3*(e-1); k2=6*(e*F(8,10)-1); k3=3*(F(6,10)-1)
    return k1+k2+k3==k1
R['MAT-010']=[x for x in range(1,101) if m10(x)]
# 019
cards=range(1,6);t=0;w=0
for d in combinations(cards,2):
    rest=[c for c in cards if c not in d]
    for k in combinations(rest,2):
        t+=1;w+= sum(k)>sum(d)
R['MAT-019']=F(w,t)
# 022
R['MAT-022']=min(x+y for x in range(6,300,6) for y in range(6,300,6) if math.gcd(x,y)==6 and x*y//math.gcd(x,y)==252 and x%4 and y%9)
# 038: v1>v2 ; 3(v1+v2)=360 -> v1+v2=120 ; B'den çıkan A'ya, A'dan çıkanın B'ye varmasından 2.5 saat sonra: 360/v2-360/v1=2.5
R['MAT-038']=[v2 for v2 in range(1,120) if (120-v2)>v2 and F(360,v2)-F(360,120-v2)==F(5,2)]
# 043
R['MAT-043']=sum(1 for a in range(-20,21) for b in range(-20,21) if abs(a+b)==abs(a)-abs(b) and abs(abs(a)-3)<=1 and abs(b-1)<=3)
# 049: (p=>q) v (r' ^ q) = 0 -> p=>q=0 -> p=1,q=0 ; r'^q = 0 (q=0) ok -> r serbest
R['MAT-049']='p=1,q=0, r serbest -> I ve II (C)'
# 056
t=F(40,100); t=t*F(3,4)  # 1/4 döküldü yerine su
v=1; # ikinci: 1/5 dökülür -> tuz t*(4/5) ; eklenen 1/5: yarısı tuz yarısı su
t2=t*F(4,5)+F(1,10)
R['MAT-056']=float(t2*100)
# 062: sqrt(a-2sqrt b)+sqrt(a+2sqrt b)=6 -> kare: 2a+2sqrt(a^2-4b)=36
c=0
for a in range(1,100):
    for b in range(1,2000):
        if a*a-4*b<0: continue
        if a-2*math.sqrt(b)<0: continue
        if abs(math.sqrt(a-2*math.sqrt(b))+math.sqrt(a+2*math.sqrt(b))-6)<1e-9: c+=1
R['MAT-062']=c
# 069: M=2(c1+c2)-4 ; M+6 = 1.5(c1+c2+12)-2 ; c1=c2+4
R['MAT-069']=[(M,c1,c2) for c2 in range(1,60) for c1 in [c2+4] for M in [2*(c1+c2)-4] if M+6==F(3,2)*(c1+c2+12)-2]
# 078: A: 40*300=12000 ; B: 400x = 40% ; D: 25*600=15000 =25% -> toplam 60000 ; B=24000 -> x=60 ; C: 60000-12000-24000-15000=9000=45*y -> y=200 
R['MAT-078']=60+200
# 082: toplam 2532, ABC rakamlar; 3 farklı rakam permütasyonları (6 sayı) sıfır olmayan 
res=[]
for n in range(100,1000):
    d=[int(c) for c in str(n)]
    if len(set(d))<3: continue
    tot=sum(int(''.join(map(str,p))) for p in permutations(d) if p[0]!=0)
    if tot==2532: res.append(n)
R['MAT-082']=(res,max(res)-min(res) if res else None)
for k,v in R.items(): print(k,v)
