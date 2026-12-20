import json,re,glob,unicodedata,itertools
from collections import Counter,defaultdict
H=json.load(open('hazir.json'))
def norm(s): 
    s=unicodedata.normalize('NFKC',s).lower(); return re.sub(r'[^0-9a-zçğıöşü]+',' ',s).strip()
def shingles(t,k=5):
    t=norm(t).replace(' ','_'); return {t[i:i+k] for i in range(max(1,len(t)-k+1))}
def metin(r): return (r.get('p','')+' '+r['q'])
def tam(r): return metin(r)+' '+' '.join(r['o'])
# mevcut banka
mev=[]
for f in glob.glob('/tmp/w-entegre/sorular/*.json'):
    if 'liste' in f:continue
    mev+=json.load(open(f))
mev+=json.load(open('/tmp/ake-prod-kopya/embedded.json'))
try:
    lj=json.load(open('/tmp/ake-prod-kopya/lj77.json')); mev+= lj if isinstance(lj,list) else []
except Exception as e: pass
print('mevcut havuz (statik+gömülü+77?):',len(mev))
msh=[(q['id'],shingles(metin(q)),norm(q['q'])) for q in mev if q.get('q')]
def jac(a,b): return len(a&b)/max(1,len(a|b))
bayrak=defaultdict(list)
for r,m in H:
    k=r['id']
    if len(set(norm(x) for x in r['o']))!=5: bayrak[k].append(('sik_tekrar','5 farklı şık yok'))
    if r['a']<0: bayrak[k].append(('cevap_yok','cevap anahtarı yok'))
    if len(r['x'])<40: bayrak[k].append(('cozum_kisa','çözüm yok/çok kısa'))
    if r['d']==0: bayrak[k].append(('zorluk','zorluk etiketi yok'))
    if not r['t'].strip(): bayrak[k].append(('konu','konu yok'))
    if re.search(r'(yukarıdakilerin hepsi|hiçbiri|hepsi)\s*$',' '.join(r['o']).lower()): bayrak[k].append(('yasak_sik','"hepsi/hiçbiri" tipi şık'))
    if '\\' in r['q']+' '.join(r['o'])+r['x'] or '$' in r['q']+' '.join(r['o'])+r['x']: bayrak[k].append(('gosterim','LaTeX kalıntısı'))
    if re.search(r'[\u0000-\u0008]|�',r['q']): bayrak[k].append(('gosterim','bozuk karakter'))
# çözüm/anahtar tutarlılığı
for r,m in H:
    if r['a']<0: continue
    L='ABCDE'[r['a']]
    c=m['celdirici']
    mm=re.match(r'\s*\**\s*([A-E])\b',c)
    if m['kaynak']=='A' and mm and mm.group(1)==L: bayrak[r['id']].append(('anahtar_celiski','en güçlü yanlış seçenek = doğru cevap harfi (%s)'%L))
    if m['kaynak']=='B':
        ls=set(re.findall(r'\b([A-E])\s*(?:seçeneği|şıkkı|\()',c))
        if L in ls and len(ls)==1: bayrak[r['id']].append(('anahtar_celiski','çeldirici açıklaması doğru harfi (%s) yanlış sayıyor'%L))
# sayısal: doğru şıkkın değeri çözümde geçiyor mu
def sayilar(s): return set(re.findall(r'\d+(?:[.,]\d+)?',s))
sayisal=0;kayip=[]
for r,m in H:
    if r['a']<0 or r['s'] in('turkce','edebiyat','ingilizce'): continue
    v=sayilar(r['o'][r['a']])
    if v:
        sayisal+=1
        if not v & sayilar(r['x']): kayip.append(r['id'])
for k in kayip: bayrak[k].append(('sayisal_cozumde_yok','doğru şıkkın sayısı çözüm metninde geçmiyor (elle bak)'))
print('sayısal şıklı',sayisal,'çözümde sayı bulunmayan',len(kayip))
# kendi içinde tekrar
sh=[(r['id'],shingles(metin(r)),shingles(tam(r)),r,m) for r,m in H]
cift=[]
for i in range(len(sh)):
    for j in range(i+1,len(sh)):
        a,b=sh[i],sh[j]
        s=jac(a[1],b[1])
        if s>=0.5: cift.append((a[0],b[0],round(s,2),'ayni_kok'))
mevc=[]
for id1,s1,_,r,m in sh:
    for id2,s2,qn in msh:
        s=jac(s1,s2)
        if s>=0.5: mevc.append((id1,id2,round(s,2)))
print('kendi içi benzer çift',len(cift),'mevcut bankayla benzer',len(mevc))
json.dump(dict(bayrak=bayrak,cift=cift,mevc=mevc),open('kontrol1.json','w'),ensure_ascii=False)
print(Counter(k for v in bayrak.values() for k,_ in v))
print(cift[:15]);print(mevc[:15])
