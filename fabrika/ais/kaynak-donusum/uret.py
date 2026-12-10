import json,re,sys
from collections import Counter,defaultdict
H=json.load(open('hazir.json')); K=json.load(open('kontrol1.json'))
dogrulanan=[r['id'] for r,m in H if r['id'].startswith('AKE-AIS1-TYT-MAT-') and r['id'][-3:] not in ('035',)]
TABLO=set(r['id'] for r,m in H if re.search(r'^\|\s*[:\-]+',r['q'],re.M))
print('tablolu',sorted(TABLO))
kabul=[];incele=[]
benzer=defaultdict(list)
for a,b,s,_ in K['cift']: benzer[a].append(f'{b} ile aynı kök benzerliği {s}'); benzer[b].append(f'{a} ile aynı kök benzerliği {s}')
for a,b,s in K['mevc']: benzer[a].append(f'mevcut {b} ile benzerlik {s}')
for r,m in H:
    k=r['id']; nedenler=[]
    if k in TABLO: nedenler.append('gosterim: soru metninde tablo var; site/mobil tabloyu çizmiyor')
    if k in benzer: nedenler.append('tekrar_suphesi: '+'; '.join(benzer[k][:3]))
    for tur,msg in K['bayrak'].get(k,[]):
        if tur!='sik_tekrar': nedenler.append(tur+': '+msg)
    if k in ('AKE-AIS1-TYT-MAT-163','AKE-AIS1-TYT-MAT-196'): nedenler=[n for n in nedenler if not n.startswith('tekrar_suphesi')]   # elle bakıldı: mat-200 ile aynı kalıp değil, farklı içerik
    if k in dogrulanan and not nedenler:
        x=r['x']; c=m['celdirici'].strip()
        if c: x=x.rstrip()+'\n\nEn güçlü yanlış seçenek: '+c
        o={'id':k,'s':r['s'],'t':r['t'],'d':r['d'],'q':r['q'],'o':r['o'],'a':r['a'],'x':x}
        if 'p' in r:o['p']=r['p']
        kabul.append(o)
        continue
    if r['s'] in ('turkce','edebiyat','ingilizce','biyoloji','abiyoloji'): nedenler.insert(0,'egitmen_incelemesi: sözel/bilgi dersi; repo kuralı gereği kodla doğrulanamaz, eğitmen bakar')
    elif k not in dogrulanan: nedenler.insert(0,'bagimsiz_dogrulama_yapilmadi: yalnız yapısal kontrol geçti; cevap anahtardan bağımsız çözülmedi')
    if k==('AKE-AIS1-TYT-MAT-035'): nedenler.append('bagimsiz_dogrulama_yapilmadi: çözülmedi (en az sorusu)')
    incele.append({'id':k,'s':r['s'],'sinav':m['sinav'],'konu':r['t'],'neden':nedenler})
print('kabul',len(kabul),'inceleme',len(incele))
print(Counter(n.split(':')[0] for i in incele for n in i['neden']))
json.dump(kabul,open('ake-ais-01.json','w'),ensure_ascii=False,indent=1)
json.dump(incele,open('inceleme.json','w'),ensure_ascii=False,indent=1)
