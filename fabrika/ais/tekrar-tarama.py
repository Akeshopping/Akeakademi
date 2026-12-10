#!/usr/bin/env python3
"""Aday sorular için ikinci, bağımsız tekrar taraması: 4'lü karakter kümesi Jaccard + difflib + sayı kümesi eşitliği.
Karşılaştırma: gömülü banka, statik dosyalar (liste.json), diğer adaylar. Çıktı: aday -> en yakın eşler (eşik: ratio>=0.6 veya sayı kümesi aynı ve ratio>=0.4)."""
import json,glob,re,difflib,sys,collections
K='/tmp/ake-yeni/'
h=json.load(open(K+'hazir.json'))
inc={c['id'] for c in json.load(open('/tmp/w-entegre/fabrika/ais/inceleme.json'))['adaylar']}
aday={r['id']:r for r,m in h if r['id'] in inc}
banka={}
for q in json.load(open(K+'gomulu.json')): banka[q['id']]=q
for f in glob.glob('/tmp/w-entegre/sorular/*.json'):
    if f.endswith('liste.json'):continue
    for q in json.load(open(f)): banka[q['id']]=q
for i in list(aday): banka.pop(i,None)
def norm(t): return re.sub(r'[^0-9a-zçğıöşü]+',' ',t.lower()).strip()
def metin(r): return norm(r['q']+' '+' '.join(r['o']))
def gram(t): return {t[i:i+4] for i in range(max(1,len(t)-3))}
def sayilar(r): return tuple(sorted(re.findall(r'\d+(?:[.,]\d+)?',r['q']+' '+' '.join(r['o']))))
hepsi={**{('B',i):q for i,q in banka.items()},**{('A',i):q for i,q in aday.items()}}
meta={k:(metin(q),gram(metin(q)),sayilar(q)) for k,q in hepsi.items()}
out={}
for (t,i),q in hepsi.items():
    if t!='A': continue
    m,g,sy=meta[(t,i)]; en=[]
    for (t2,j),(m2,g2,sy2) in meta.items():
        if (t2,j)==(t,i) or hepsi[(t2,j)]['s']!=q['s']: continue
        jac=len(g&g2)/max(1,len(g|g2))
        if jac<0.25: continue
        r=difflib.SequenceMatcher(None,m,m2).ratio()
        if r>=0.6 or (sy==sy2 and r>=0.4 and len(sy)>=3): en.append((round(r,2),t2,j,sy==sy2))
    if en: out[i]=sorted(en,reverse=True)[:4]
json.dump(out,open(K+'tekrar-tarama.json','w'),ensure_ascii=False)
print(len(out),'adayda şüphe')
