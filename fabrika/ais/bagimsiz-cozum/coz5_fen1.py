# Parti F01: fen. Anahtara bakılmadan; sayısal olanlar kodla, kavramsal olanlar tek tek gerekçeyle (model bilgisi).
from fractions import Fraction as Fr
import math
R={}
# FIZ-002: T~r^1.5, F=GMm/r^2, L=m*sqrt(GM r)
I=(4**1.5==4); II=(Fr(2,1)/1)/(Fr(1,16))==32; III=(2*math.sqrt(1)==1*math.sqrt(4))
R['AYT-FIZ-002']=(I,II,III)
# BIY-006: kalıp 3'->5' ; mRNA kodonları tamamlayıcı
c={'A':'U','T':'A','G':'C','C':'G'}
tr="TAC GGC TAT CGA ATC ACT".split()
m=[''.join(c[b] for b in t) for t in tr];R['AYT-BIY-006']=m
tab={'AUG':'Met','CCG':'Pro','CCA':'Pro','AUA':'Ile','AUU':'Ile','GCU':'Ala','GCC':'Ala','ACU':'Thr','UUC':'Phe','UAG':'DUR','UAA':'DUR','UGA':'DUR'}
def say(trl):
    out=[]
    for t in trl:
        cod=''.join(c[b] for b in t); a=tab.get(cod,'?')
        if a=='DUR': break
        out.append(a)
    return out
base=say(tr)
sec={'A':(3,'TGA'),'B':(1,'GGT'),'C':(2,'ATT'),'D':(4,'ATT'),'E':(4,'AAG')}
res={}
for k,(i,n) in sec.items():
    t=list(tr);t[i]=n;s=say(t);res[k]=(s,s!=base and len(s)==len(base))
R['AYT-BIY-006b']=(base,res)
# KIM-007
R['TYT-KIM-007']='B yanlış: He 8A (2 değerlik e-), Mg 2A -> aynı grup değil'
# KIM-009: Kc sabit, hacim artışı -> [CO] azalır (O korunumu ile ispat); sayısal denetim
import numpy as np
from scipy.optimize import brentq
K=1.0
def denge(V,nCO2tot_O):  # O atomu = 2*nCO2+nCO sabit; C(k) yeterli
    # nCO = 2 e? tek parametre: nCO ; nCO2=(O-nCO)/2 ; K=[CO]^2/[CO2]
    f=lambda nco:(nco/V)**2/(((nCO2tot_O-nco)/2)/V)-K
    return brentq(f,1e-9,nCO2tot_O-1e-9)
O=3.0
c1=denge(1.0,O)/1.0;c2=denge(2.0,O)/2.0
R['AYT-KIM-009']=('[CO] V=1:',c1,'V=2:',c2,'E yanlış (azalır)')
# FIZ-012 : kaldırma
R['TYT-FIZ-012']='I doğru (ağırlık sabit), II doğru, III yanlış (arayüz yüksekliği azalır)'
# BIY-014
R['TYT-BIY-014']='B yanlış: turgor artar, ozmotik basınç azalır (zıt yön)'
R['AYT-FIZ-018']=4*(12/6)
# KIM-027
import sympy as sp
x,y,z=sp.symbols('x y z');sol=sp.solve([x+2*y+3*z-sp.Rational(18,10),4*x+6*y+8*z-sp.Rational(56,10)],[x,y],dict=True)[0]
n=sol[x]+sol[y]+z;R['TYT-KIM-027']=(sp.simplify(n),'O2=',sp.Rational(18,10)+sp.Rational(28,10)/2,'kütle',1.8*44+2.8*18)
R['AYT-FIZ-032']='I doğru(↺), II doğru, III yanlış (Lenz: kuvvet -x)'
# FIZ-034
Rr=1.0;V=1.0
i1=V/(0.5*Rr+Rr)/2;i2=V/(2*Rr);ik=(i2/i1)**2
R['TYT-FIZ-034']=(ik,V/(1.5*Rr)>V/(2*Rr),'P: V²/R düşer')
R['AYT-BIY-036']='B yanlış (ADH eksikliği: seyreltik ve çok idrar)'
# KIM-037
E0=0.80+0.25
E1=E0-0.06/2*math.log10(1.0/0.1**2);E2=E0-0.06/2*math.log10(0.1/0.01**2)
R['AYT-KIM-037']=(E1,E2,'anyon anoda (Ni) göç: III doğru')
# BIY-042
p1=Fr(2,3)*Fr(1,2);p2=Fr(1,2)*(1-Fr(3,4)*Fr(1,2));R['TYT-BIY-042']=(p1,p2)
# FIZ-044
KX=1.4;EX=2.2+KX;KY=2*KX;EY=2.2+KY;R['AYT-FIZ-044']=(EY,EX/EY,'III yanlış')
for k,v in R.items(): print(k,v)
