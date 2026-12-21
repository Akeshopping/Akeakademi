# Parti M05: anahtara bakılmadan (elle türetme + kodla denetim)
from sympy import *
from fractions import Fraction as Fr
import numpy as np
R={}
x,y=symbols('x y')
# 194: öteleme (x-3, y+2) sonra A(2,-1) noktasal simetri
d1=Eq(y+2,2*(x-3)+4); d2=Eq(-2-y,2*(4-x)-4)  # (x,y)->(4-x,-2-y) yerine konarak d2: -2-y = 2(4-x)-4
yy=solve(d2,y)[0]; R['AYT-GEO-194']=solve(yy,x)
# 197
h=symbols('h',positive=True);hh=solve((18-h)**2-h**2-36,h)[0];R['TYT-GEO-197']=(hh,18/2*hh,(18/2*hh)-pi*(hh/2)**2)
# 199
k=symbols('k',positive=True);R['AYT-MAT-199']=solve(Eq(k**3/6/(36-k**3/6),Rational(8,19)),k)
# 201
m=symbols('m');c=expand((x-1)**2*(x+m));mm=solve(Eq(1+m,4),m)[0];R['AYT-MAT-201']=expand((x-1)**2*(x+mm))
# 204 (kirişler dörtgeni): cos B
cB=symbols('cB');cs=solve(Eq(49+64-112*cB,225+49-210*(-cB)),cB)[0];R['AYT-GEO-204']=(cs,sqrt(113-112*cs))
# 205
AH=sqrt(13**2-5**2);BH=9;HC=AH**2/BH;R['TYT-GEO-205']=sqrt(AH**2+HC**2)
# 210
A_=(0,5);B_=(8,21);T=(3,-4)
R['AYT-MAT-210']=Abs(A_[0]*(B_[1]-T[1])+B_[0]*(T[1]-A_[1])+T[0]*(A_[1]-B_[1]))/2
# kök kontrolü
R['AYT-MAT-210-kok']=solve(Eq(x**2-6*x+5,2*x+5),x)
# 212
V=pi*64*8-pi*16*8;hn=symbols('hn',positive=True);hs=solve(Eq(pi*64*hn-pi*16*8*Rational(12,8),V),hn)  # tam batık: 192π hacim
R['TYT-GEO-212']=(hs,'metal hacmi 192π, tam batıksa h>=8 olmalı')
# 219
sayim=[(a,b) for a in range(1,7) for b in range(1,7) if (a*b)%6==0]
R['AYT-MAT-219']=(len(sayim),Fr(sum(1 for a,b in sayim if a+b>7),len(sayim)))
# 221
bb=symbols('bb');R['AYT-MAT-221']=solve(Eq(4*(bb-2)+3,-1),bb)
# a: 2b+3 (sürekli ve 1-1, onto) -> a-4=2b-1
bv=1;av=2*bv+3;R['AYT-MAT-221b']=(av,av+bv)
# 225
s=sqrt(5*20);hyp=5+20+s;hh_=symbols('hh_',positive=True);hv=solve(Eq(s,hyp*hh_/(hyp+hh_)),hh_)[0];R['TYT-GEO-225']=(s,hyp,hv,hyp*hv/2)
# 230
t=symbols('t');R['AYT-MAT-230']=expand(together(4*t**2+t-2))
# kök sınaması
r=solve(2*x**2-5*x-1,x);R['AYT-MAT-230-sayisal']=[N(4*(1/(v-1))**2+(1/(v-1))-2) for v in r]
# 234
bp,dp=symbols('bp dp');sol=solve([bp+dp-42,(169-(bp**2))*0+0*bp+((bp**2)-(dp**2))+756],[bp,dp],dict=True)
bpv=12;dpv=30;ap=sqrt(169-bpv**2);cp=sqrt(400-bpv**2);R['AYT-GEO-234']=(ap,cp,cp**2+dpv**2,(ap+cp)*42/2)
for k_,v_ in R.items(): print(k_,v_)
