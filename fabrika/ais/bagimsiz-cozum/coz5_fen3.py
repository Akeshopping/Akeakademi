# Parti F03
from fractions import Fraction as Fr
import math
R={}
c1=Fr(40,200);c2=Fr(50,250);c3=Fr(35,125);R['TYT-KIM-093']=(c1,c2,c3)
R['AYT-FIZ-105']=(lambda t:(30*t,40*t-5*t*t,(30)**2+(40-10*t)**2))(5)
H=(40*5-125)+125;R['AYT-FIZ-105b']=(H,math.sqrt(30**2+(40-50)**2),10*math.sqrt(10))
Ka=1e-5;C=0.1
H1=math.sqrt(Ka*C);R['AYT-KIM-116']=(-math.log10(H1),H1/C*100,-math.log10(math.sqrt(Ka*0.01)))
# KIM-122
e=18;pX=e+2;nX=pX+1;pY=e-3;nY=31-pY;pZ=40-nX
R['TYT-KIM-122']=(pX,nX,pY,nY,pZ)
# FIZ-123
mK,mL,mu_s,mu_k,g=2,4,0.5,0.4,10
amax=mu_s*mK*g/mL;Fmax=(mK+mL)*amax
a9=9/(mK+mL);f9=mL*a9;a24K=(24-mu_k*mK*g)/mK;a24L=mu_k*mK*g/mL
R['AYT-FIZ-123']=(Fmax,f9,a24K,a24L)
# FIZ-128
Etop=0.5*2*36+2*10*4.2;R['TYT-FIZ-128']=Etop/(2*10*12)
# KIM-129
dHf=2*(-394)+2*(-286)-(-1410);R['AYT-KIM-129']=(dHf,0.2*dHf,'II: oluşurken ısı ALIR','III: 2 mol H2O ayrışması +572 kJ (ısı alır)')
# KIM-097: C5H10 açık zincirli alkenler
R['AYT-KIM-097']='2-penten tek aday (cis-trans + ikincil alkol); 1-penten ve dallanmışlar elenir; I yanlış (kb farklı), III doğru (siklopentan)'
for k,v in R.items(): print(k,v)
