import json,re,sys,unicodedata,glob
sys.path.insert(0,'/tmp/ake-yeni')
from latex import sade
HARITA={('TYT','Matematik'):'mat',('TYT','Geometri'):'geo',('TYT','Fizik'):'fizik',('TYT','Kimya'):'kimya',('TYT','Biyoloji'):'biyoloji',
('AYT','Matematik'):'amat',('AYT','Geometri'):'geo',('AYT','Fizik'):'afizik',('AYT','Kimya'):'akimya',('AYT','Biyoloji'):'abiyoloji',('YDT','İngilizce'):'ingilizce',
('TYT','Türkçe'):'turkce',('AYT','Türk Dili ve Edebiyatı'):'edebiyat'}
KOD={'mat':'MAT','geo':'GEO','fizik':'FIZ','kimya':'KIM','biyoloji':'BIY','amat':'MAT','afizik':'FIZ','akimya':'KIM','abiyoloji':'BIY','ingilizce':'ING','turkce':'TRK','edebiyat':'EDB'}
ZOR={'Kolay':1,'Orta':2,'Zor':3}
def temiz(s): return re.sub(r'\n?§?-{3,}\s*$','',re.sub(r'\s*§---\s*$','',s)).strip()
def passage_ayir(kok,ders):
    if ders!='ingilizce' or '\n\n' not in kok: return None,kok
    par=[x for x in kok.split('\n\n') if x.strip()]
    son=par[-1].strip(); onceki='\n\n'.join(par[:-1]).strip()
    if len(par)>=2 and len(onceki)>200 and len(son)<260 and ('?' in son) and '----' not in onceki:
        return onceki,son
    return None,kok
def hazirla():
    out=[]
    for f in('ham-A.json','ham-B.json'):
        for q in json.load(open('/tmp/ake-yeni/'+f)):
            s=HARITA[(q['sinav'],q['ders'])]
            kok=sade(temiz(q['kok']))
            p,kq=passage_ayir(kok,s)
            sec=[sade(q['secenekler'][k]) for k in 'ABCDE']
            kimlik='AKE-AIS%s-%s-%s-%03d'%('1' if q['kaynak']=='A' else '2',q['sinav'],KOD[s],q['no']) if q['kaynak']=='A' else 'AKE-AIS2-%s-%02d-%03d'%(q['sinav'],q['blok'],q['no'])
            rec=dict(id=kimlik,s=s,t=q['konu'] if q['kaynak']=='A' else (q.get('altkonu') or q['konu']),d=ZOR.get(q.get('zorluk'),0),q=kq,o=sec,a='ABCDE'.index(q['dogru']) if q.get('dogru') else -1,x=sade(q.get('coz','')))
            if p: rec['p']=p
            meta=dict(kaynak=q['kaynak'],blok=q['blok'],parti=q['parti'],no=q['no'],sinav=q['sinav'],konu_ana=q['konu'],altkonu=q.get('altkonu',''),puan=q.get('puan'),celdirici=sade(q.get('celdirici','')),zorluk=q.get('zorluk',''),satir=q.get('satir'))
            out.append((rec,meta))
    return out
if __name__=='__main__':
    H=hazirla(); json.dump(H,open('/tmp/ake-yeni/hazir.json','w'),ensure_ascii=False)
    from collections import Counter
    print(len(H),len({r['id'] for r,_ in H}),Counter(r['s'] for r,_ in H),sum(1 for r,_ in H if 'p' in r))
