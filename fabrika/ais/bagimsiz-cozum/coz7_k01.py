# Parti K01: 'çözümde sayı yok' (3) + 'tablo' (3) adayları — anahtara bakılmadan
import math
R={}
pv=2*3/300+5*2/400;R['AYT-KIM-023']=pv*500/5          # P(atm)
R['TYT-MAT-078']=None
A=40*300;D=25*600;top=D/0.25;B=0.40*top;x=B/400;C=top-A-B-D;y=C/45;R['TYT-MAT-078']=(top,x,y,x+y,A/top*100,C/top*100)
# KIM-083: mertebe
n_x=math.log(1.6e-3/4e-4)/math.log(2);n_y=math.log(4.8e-3/1.6e-3)/math.log(3);k=4e-4/(0.1**n_x*0.2**n_y)
R['AYT-KIM-083']=(n_x,n_y,k,2**(n_x+n_y))
# KIM-157: IE sıçraması -> değerlik e-
IE={'X':[496,4562,6910,9543],'Y':[738,1451,7733,10540],'Z':[578,1817,2745,11577]}
val={e:max(range(3),key=lambda i:v[i+1]/v[i])+1 for e,v in IE.items()}
R['AYT-KIM-157']=(val,'3.periyot Na,Mg,Al: yarıçap X>Y>Z; Mg2+ Ne düzeni')
R['TYT-KIM-173']='B: nötrleşme (asit-baz) sentez değildir'
R['AYT-BIY-046']='E: klorofil CO2 aktive etmez; Calvin döngüsünde ATP harcanır'
for k_,v in R.items(): print(k_,v)
