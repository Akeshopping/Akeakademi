# Parti F04
from fractions import Fraction as Fr
import math
R={}
# FIZ-137
R['AYT-FIZ-137']=('C×3','V/3','U/3')
# KIM-142
K=Fr(2*4*2,10)*Fr(1,1)  # yer tutucu
n_K=Fr(2,10)*Fr(4,10)*2+Fr(3,10)*Fr(2,10);V=Fr(1,2);SO4=Fr(2,10)*Fr(4,10)/V;NO3=Fr(3,10)*Fr(2,10)/V
R['AYT-KIM-142']=(n_K/V,SO4,NO3,SO4+NO3)
R['AYT-FIZ-145']=20-(-15)
# TYT-FIZ-147: bağımsızlığı zayıf (bekliyor); çözüm kaydı depoda tutulmaz (doğrulanmamış aday)
# KIM-153
Y=Fr(4);X=Fr(3) # 2X/(2X+Y)=0.6 => X=0.75 Y
bil2_mol=(Fr(20,100)/X)/(Fr(80,100)/Y)
R['TYT-KIM-153']=(2*X/(2*X+Y),bil2_mol,Fr(2,3)/4,18*Fr(2,3)/1 if False else (16-18*Fr(2,3)))
# FIZ-166
lam=1.0;d=1.0;L=1.0
dx0=lam*L/d;dx1=(1.5*lam/1.5)*L/(2*d);y_karanlik3=2.5*lam*L/d
n_aydinlik=y_karanlik3*(2*d)/(L*lam)
R['AYT-FIZ-166']=(dx1/dx0,n_aydinlik)
# FIZ-167
f=symbols=None
import sympy as sp
ff=sp.symbols('ff');fv=sp.solve(sp.Eq(4*(15-ff)/3,6*ff/3),ff)[0]
a1=(15-fv)/3;v=4*a1;s1=v*4/2;s2=v*6/2
R['TYT-FIZ-167']=(fv,fv/30,v,s1,s2,s1+s2,s1/4,s2/6)
# KIM-168: 320 g doygun 50C: 160 g çözelti içinde 60 g X
X50=Fr(320)*60/160;W=320-X50;ceken=X50-W*Fr(25,100)
R['AYT-KIM-168']=(X50,W,ceken,ceken/Fr(25,100))
# FIZ-184
w=100;R_,L,C=50,1.6,2.5e-4
XL=w*L;XC=1/(w*C);Z=math.hypot(R_,XL-XC);I=260/Z
w2=50;XL2=w2*L;XC2=1/(w2*C)
R['AYT-FIZ-184']=(XL,XC,Z,I,I*XL,XL2,XC2,260/R_)
for k,v in R.items(): print(k,v)
