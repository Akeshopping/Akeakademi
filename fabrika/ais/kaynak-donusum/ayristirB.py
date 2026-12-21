import re,json,sys
sys.path.insert(0,'/tmp/ake-yeni')
from ayristir import bloklar,secenekler,U
def ayristirB():
    out=[]
    for n,(bas,ls) in enumerate(bloklar(U+'86e4628d-attachment.txt')):
        if n<5: continue
        # üstbilgi
        hi=next(i for i,l in enumerate(ls) if l.startswith('AKE | '))
        h=[x.strip() for x in ls[hi].split('|')]
        sinav,test,ders,konu,parti=h[1],h[2],h[3],h[4],h[5]
        ak=next(i for i,l in enumerate(ls) if 'CEVAP ANAHTARI' in l)
        idx=[i for i,l in enumerate(ls[:ak]) if re.match(r'^\d{3}\. ',l)]
        qs={}
        for k,i in enumerate(idx):
            son=idx[k+1] if k+1<len(idx) else ak
            no=int(ls[i][:3]); gov=[ls[i][5:]]+ls[i+1:son]
            kok,sec=secenekler(gov)
            qs[no]=dict(kaynak='B',blok=n,parti=parti,test=test,no=no,sinav=sinav,ders=ders,konu=konu,kok=kok,secenekler=sec,satir=bas+i)
        kb=ls[ak:];j=0
        while j<len(kb):
            m=re.match(r'^(\d{3})\.\s*$',kb[j])
            if m:
                no=int(m.group(1));alt=[];j+=1
                while j<len(kb) and not re.match(r'^\d{3}\.\s*$',kb[j]) and not kb[j].startswith('Seviye dağılımı'):
                    alt.append(kb[j]);j+=1
                d=dict(coz='',celdirici='',zorluk='',puan=None,altkonu='')
                for a in alt:
                    if a.startswith('- Doğru seçenek:'): d['dogru']=a.split(':',1)[1].strip()[:1]
                    elif a.startswith('- Doğru cevabın gerekçesi:'): d['coz']=a.split(':',1)[1].strip()
                    elif a.startswith('- En güçlü çeldiricinin'): d['celdirici']=a.split(':',1)[1].strip()
                    elif a.startswith('- Alt konu'):
                        mm=re.search(r':\s*(.*?);\s*(Kolay|Orta|Zor);\s*(\d+)',a)
                        if mm: d['altkonu'],d['zorluk'],d['puan']=mm.group(1),mm.group(2),int(mm.group(3))
                    elif d['coz'] and a.strip() and not a.startswith('- '): d['coz']+=' '+a.strip()
                if no in qs: qs[no].update(d)
            else: j+=1
        out+=list(qs.values())
    return out
if __name__=='__main__':
    B=ayristirB(); json.dump(B,open('/tmp/ake-yeni/ham-B.json','w'),ensure_ascii=False,indent=1)
    from collections import Counter
    print(len(B),Counter((q['blok'],q['konu'],q['parti']) for q in B))
    print('cevapsız',sum(1 for q in B if 'dogru' not in q),'şık!=5',sum(1 for q in B if len(q['secenekler'])!=5))
    print(Counter(q.get('dogru') for q in B),Counter(q['zorluk'] for q in B if 'zorluk' in q))
