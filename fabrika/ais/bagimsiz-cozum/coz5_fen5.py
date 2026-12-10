# Parti F05
import math
from fractions import Fraction as Fr
R={}
# FIZ-198
R['AYT-FIZ-198']=(600*3/(450*5),450-600*3/5,600/450)
# KIM-206
x=0.4;Kc=(0.2*0.2)/0.2
import sympy as sp
y=sp.symbols('y',positive=True);ys=sp.solve(sp.Eq((0.8-y)**2/(2*(0.4+y)),0.2),y)
R['AYT-KIM-206']=(0.8+x,Kc,[(0.8*0.8)/2/0.4/0.2],ys,[2.0-v for v in ys if v<0.8])
# KIM-209
nMg=7.2/24;ne=2*nMg;mAl=ne/3*27;nCl2=2*ne/2*22.4
R['AYT-KIM-209']=(ne,mAl,nCl2)
# FIZ-214
E_={1:-13.6,2:-3.4,3:-1.51,4:-0.85}
R['AYT-FIZ-214']=(E_[4]-E_[1],'6 geçiş: ',4*3//2,'Balmer max (∞→2) 3.4 < 12.75')
R['AYT-FIZ-224']=math.hypot(10-4,14-6)
# BIY-226: ip izleme
def kopya(d): return [('x','y')]
cell=[('15','15')]
def bol(dnalar,ortam):
    out=[]
    for a,b in dnalar:
        out.append((a,ortam));out.append((ortam,b))   # her ip eski ip + yeni ip
    return out
d=bol(bol(cell,'14') if False else cell,'14')  # 1. bölünme
d=[(a,b) for a,b in bol(d,'14')]
# her bölünmede her DNA 2 DNA verir: (eski ip, yeni ip)
def bolun(dnalar,ortam): 
    s=[]
    for (a,b) in dnalar: s+= [(a,ortam),(b,ortam)]
    return s
d=[('15','15')];d=bolun(d,'14');d=bolun(d,'14');d=bolun(d,'15')
from collections import Counter
sn=Counter('ağır' if set(x)=={'15'} else ('normal' if set(x)=={'14'} else 'melez') for x in d)
R['AYT-BIY-226']=(len(d),dict(sn))
for k,v in R.items(): print(k,v)
