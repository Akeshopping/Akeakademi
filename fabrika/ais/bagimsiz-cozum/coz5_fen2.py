# Parti F02: sayısal olanlar kodla; kavramsal olanlar gerekçeyle
import math
from fractions import Fraction as Fr
R={}
# KIM-051
pb=Fr(2,100)*Fr(200,400);cl=Fr(4,100)*Fr(200,400);Q=pb*cl**2
s_mg=Fr(4,10**6)/Fr(1,5)**2;s_su=(Fr(4,10**6)/4)**Fr(1,3)
R['AYT-KIM-051']=(Q==Fr(4,10**6),float(s_mg),round(float(s_su),6))
# FIZ-065
w=2*3/12;A=0.6;m=2;Kmax=0.5*m*w*w*A*A
t_M=(math.acos(0.5))/w
R['AYT-FIZ-065']=(Kmax,1-0.25,t_M)
# KIM-071
Hp=0.4*2;OH=0.6;R['TYT-KIM-071']=('H+ kalan',Hp-OH,'H2O',OH)
# KIM-072 Cr
cr={'1s':2,'2s':2,'2p':6,'3s':2,'3p':6,'4s':1,'3d':5}
R['AYT-KIM-072']=(sum(v for k,v in cr.items() if k[1]=='s'),sum(v for k,v in cr.items() if k[1]=='p'),sum(v for k,v in cr.items() if k[0]=='3'))
# TYT-FIZ-073: bağımsızlığı zayıf (bekliyor); çözüm kaydı depoda tutulmaz (doğrulanmamış aday)
# FIZ-077 tork (pivot x=1)
import sympy as sp
T=sp.symbols('T');P=1
N=sp.symbols('N')
sol=sp.solve([P*1-2*P+4*T,T+N-2*P],[T,N]);R['AYT-FIZ-077']=(sol,sol[T]/sol[N])
# FIZ-084
d=1;xs=[x/100 for x in range(-1500,2000) if x not in (0,600)]
E=lambda x:(1/(x*abs(x)))*1+(-4)*((1/((x-6)*abs(x-6)))) # +q: k q/x²·sign ; -4q
Ez=[x for x in xs if abs(1/(x*abs(x)) - 4/((x-6)*abs(x-6)))<1e-3]
V=lambda x:1/abs(x)-4/abs(x-6)
Vz=[x for x in xs if abs(V(x))<2e-3]
R['AYT-FIZ-084']=(Ez[:3],Vz[:6],'III: arada iki alan da +x')
R['TYT-FIZ-087']='son sıcaklık 0 °C; buz erir -> II ve III yanlış; yalnız I doğru'
for k,v in R.items(): print(k,v)
