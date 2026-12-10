#!/usr/bin/env python3
"""Doldurulmuş eğitmen karar dosyasını (xlsx) karar paketine (json) çevirir. Kullanım: xlsx-oku.py karar.xlsx paket.json
Yalnız KARAR sütunu 'kabul' olan satırların soru kaydı pakete girer; 'düzelt'/'reddet' yalnız kimlik+not olarak geçer; boş = bekliyor (pakete girmez).
Paket depoya konmaz; karar-uygula.mjs ile uygulanır."""
import json,sys
from openpyxl import load_workbook
A=sys.argv[1];O=sys.argv[2]
ws=load_workbook(A,data_only=True)['Sorular']
H=[c.value for c in ws[1]];ix={h:i for i,h in enumerate(H)}
def g(r,h): return r[ix[h]]
paket={'kaynak_dosya':A.split('/')[-1],'kararlar':[]}
for r in ws.iter_rows(min_row=2,values_only=True):
    kar=(g(r,'KARAR') or '').strip().lower()
    if not kar: continue
    if kar not in ('kabul','düzelt','reddet'): raise SystemExit(f"{g(r,'Kimlik')}: geçersiz karar '{kar}'")
    k={'id':g(r,'Kimlik'),'parti':g(r,'Parti'),'karar':kar,'duzeltme':g(r,'DÜZELTME') or '','imza':g(r,'Eğitmen / tarih') or ''}
    if kar=='kabul':
        soru=g(r,'Soru');p=None
        if '\n\n[PASAJ]\n' in soru: soru,p=soru.split('\n\n[PASAJ]\n',1)
        x=g(r,'Kaynağın çözümü') or ''
        if g(r,'Çeldirici notu'): x+='\n\nEn güçlü yanlış seçenek: '+g(r,'Çeldirici notu')
        rec={'id':k['id'],'s':g(r,'Ders'),'t':g(r,'Konu'),'d':int(g(r,'Zorluk')),'q':soru,'o':[g(r,h) for h in 'ABCDE'],'a':'ABCDE'.index(g(r,'Anahtar')),'x':x}
        if p: rec['p']=p
        k['kayit']=rec
    paket['kararlar'].append(k)
json.dump(paket,open(O,'w'),ensure_ascii=False,indent=1)
import collections;print(collections.Counter(k['karar'] for k in paket['kararlar']))
