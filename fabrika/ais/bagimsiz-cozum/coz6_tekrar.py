# Parti T01: tekrar şüphesi taşıyan mat/geo/biy adayları (anahtara bakılmadan)
import math,numpy as np
R={}
# AYT-MAT-015: log2(x+1)+log_{1/2}(x²-8x+15)>=0, tam sayılar
def ok015(x):
    if x+1<=0 or x*x-8*x+15<=0: return False
    return math.log2(x+1)-math.log2(x*x-8*x+15)>=-1e-12
t=[x for x in range(-5,40) if ok015(x)];R['AYT-MAT-015']=(t,sum(t))
# AYT-MAT-081
def f81(x):
    g=2*x*x-9*x+11;b=x-1
    if b<=0 or b==1 or g<=0 or g==1: return None
    return math.log(g)/math.log(b)+math.log(b*b)/math.log(g)
sol=[x/100 for x in range(101,2000) if (v:=f81(x/100)) is not None and abs(v-3)<1e-6]
# kesin kökler
kes=[x for x in (2,3,5) if (v:=f81(x)) is not None and abs(v-3)<1e-9]
R['AYT-MAT-081']=(kes,sum(kes))
# AYT-MAT-161
def f161(x):
    t=2**x;b=t-1;g=2*t*t-12*t+17
    if b<=0 or b==1 or g<=0: return None
    return (math.log(g)/math.log(b)-2)*(t-4)
kes=[x for x in (1,2,3,4) if (v:=f161(x)) is not None and abs(v)<1e-9]
R['AYT-MAT-161']=(kes,sum(kes))
R['TYT-GEO-064']=(180-48-(2*(118-90)),'A=56, C=76')
R['TYT-GEO-146']=('BDC=A/2=36',)
for k,v in R.items(): print(k,v)
