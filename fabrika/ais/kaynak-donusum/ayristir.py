import re, json, sys
U='/mnt/user-data/uploads/'
def bloklar(yol):
    t=open(yol,encoding='utf-8').read().split('\n')
    out=[];cur=None
    for i,l in enumerate(t):
        if l.startswith('## AI Studio'): cur=[i+1,[]];out.append(cur);continue
        if l.startswith('## You'): cur=None;continue
        if cur: cur[1].append(l)
    return out
OPT=re.compile(r'^([A-E])\)\s*(.*)$')
def secenekler(satirlar):
    """satirlar: soru gövdesi satırları -> (kök, {A..E}) ; şık satırları birbirini izler"""
    kok=[];sec={};son=None
    for l in satirlar:
        m=OPT.match(l.strip())
        if m and (m.group(1)==chr(ord('A')+len(sec))):
            sec[m.group(1)]=m.group(2);son=m.group(1)
        elif son and l.strip() and len(sec)<5 and not OPT.match(l.strip()):
            sec[son]+=' '+l.strip()
        elif not sec: kok.append(l)
        else:
            if l.strip(): kok.append('§'+l)   # şıklardan sonra artık metin: işaretle
    return '\n'.join(kok).strip(),sec
def ayristirA():
    sor={}
    for no,(bas,ls) in enumerate(bloklar(U+'65273889-attachment.txt')):
        blk=ls
        if not any(re.match(r'^\d{3} \| ',l) for l in blk): continue
        baslik=next((l for l in blk if l.startswith('Parti ')),'')
        # sorular
        idx=[i for i,l in enumerate(blk) if re.match(r'^\d{3} \| (TYT|AYT|YDT) \| ',l)]
        ak=next((i for i,l in enumerate(blk) if l.strip().startswith('CEVAP ANAHTARI')),len(blk))
        for k,i in enumerate(idx):
            son=idx[k+1] if k+1<len(idx) else ak
            son=min(son,ak)
            h=blk[i].split(' | ')
            gov=blk[i+1:son]
            kok,sec=secenekler(gov)
            sor[(baslik,h[0])]=dict(kaynak='A',blok=no,parti=baslik,no=int(h[0]),sinav=h[1],ders=h[2],konu=h[3] if len(h)>3 else '',kok=kok,secenekler=sec,satir=bas+i)
        # anahtar
        kb=blk[ak:]
        j=0
        while j<len(kb):
            m=re.match(r'^\*\*(\d{3}) \| ([A-E])\*\*',kb[j])
            if m:
                no=int(m.group(1));ans=m.group(2);alt=[];j+=1
                while j<len(kb) and not re.match(r'^\*\*\d{3} \| ',kb[j]) and not kb[j].startswith('SERİ TAKİP'):
                    alt.append(kb[j]);j+=1
                d=dict(dogru=ans,coz='',celdirici='',zorluk='',puan=None)
                for a in alt:
                    if a.startswith('- **Kısa çözüm:**'): d['coz']=a.split(':**',1)[1].strip()
                    elif a.startswith('- **En güçlü yanlış'): d['celdirici']=a.split(':**',1)[1].strip()
                    elif a.startswith('- **Güçlük:**'):
                        mm=re.search(r'Güçlük:\*\*\s*(\w+)\s*\|\s*Tahmini puan:\s*(\d+)',a)
                        if mm: d['zorluk']=mm.group(1);d['puan']=int(mm.group(2))
                    elif d['coz'] and a.strip() and not a.startswith('- **'): d['coz']+=' '+a.strip()
                key=(baslik,'%03d'%no)
                if key in sor: sor[key].update(d)
            else: j+=1
    return list(sor.values())
if __name__=='__main__':
    A=ayristirA()
    json.dump(A,open('/tmp/ake-yeni/ham-A.json','w'),ensure_ascii=False,indent=1)
    from collections import Counter
    print(len(A),Counter(q['parti'] for q in A))
    print('cevapsız',sum(1 for q in A if 'dogru' not in q),'şık!=5',sum(1 for q in A if len(q['secenekler'])!=5),'metin şıksonrası',sum(1 for q in A if '§' in q['kok']))
