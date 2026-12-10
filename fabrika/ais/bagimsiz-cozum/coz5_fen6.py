# Parti F06
import math, sympy as sp
R={}
# KIM-232 Graham: hız ∝ sqrt(T/M)
vHe=math.sqrt(300/4);vSO2=math.sqrt(1200/64);R['AYT-KIM-232']=(vHe/vSO2,120*vHe/(vHe+vSO2))
# FIZ-244
m,h,mu,L,k,g=2,3.6,0.4,5,400,10
E=m*g*h-mu*m*g*L;R['AYT-FIZ-244']=math.sqrt(2*E/k)
# FIZ-247 devre
Rr=1.0
def devre(Rh):
    Rp=Rr*Rh/(Rr+Rh);Rt=Rr+Rp;I=1/Rt;Vp=I*Rp;return I,Vp,Vp**2/Rr,I**2*Rr
a=devre(1.0);b=devre(2.0)
R['TYT-FIZ-247']=(a,b)
# KIM-252
sAg=math.sqrt(1e-10);sMg=(4e-12/4)**(1/3);sAg2=(3.2e-11/4)**(1/3)
R['AYT-KIM-252']=(sAg,sMg,sAg2)
# KIM-253
n=11.2/22.4;R['TYT-KIM-253']=(n,n*80,n*4,n*3)
# FIZ-257
v2=100-4*10*1.25;Ta=2*10+2*100/1.25;Tu=2*v2/1.25-20
R['AYT-FIZ-257']=(math.sqrt(v2),Ta-Tu,v2/1.25)
for k_,v_ in R.items(): print(k_,v_)
