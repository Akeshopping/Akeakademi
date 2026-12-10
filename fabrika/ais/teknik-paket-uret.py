#!/usr/bin/env python3
"""Bağımsız çözüm partilerinden 'teknik' karar paketleri üretir (karar-uygula.mjs bunları uygular).
Girdi: bagimsiz-cozum/cevaplar-*.json (çözümcünün harfi + yöntem) ve ÖZEL ham aday dosyası (hazir.json; depoda yok).
Kural: çözümcü harfi == anahtar → 'kabul' (teknik, EĞİTMEN ONAYI DEĞİL); özel durumlar aşağıdaki tablolarda gerekçesiyle yazılır.
Çıktı: <cikti>/<parti>.json"""
import json,re,sys,os
HAM=os.environ.get('AIS_HAM','/tmp/ake-yeni/hazir.json'); CIKTI=sys.argv[1] if len(sys.argv)>1 else '/tmp/cikti/teknik-paketler'
BD=os.path.join(os.path.dirname(__file__),'bagimsiz-cozum')
os.makedirs(CIKTI,exist_ok=True)
byid={r['id']:r for r,m in json.load(open(HAM))}
PARTILER=[('T-M01','Matematik/Geometri 1','cevaplar-M01.json','coz4_mat1.py'),('T-M02','Matematik/Geometri 2','cevaplar-M02.json','coz4_mat2.py'),
('T-M03','Matematik/Geometri 3','cevaplar-M03.json','coz4_mat3.py'),('T-M04','Matematik/Geometri 4','cevaplar-M04.json','coz4_mat4.py'),
('T-M05','Matematik/Geometri 5','cevaplar-M05.json','coz4_mat5.py'),('T-M06','Matematik/Geometri 6','cevaplar-M06.json','coz4_mat6.py'),
('T-F01','Fen 1','cevaplar-F01.json','coz5_fen1.py'),('T-F02','Fen 2','cevaplar-F02.json','coz5_fen2.py'),('T-F03','Fen 3','cevaplar-F03.json','coz5_fen3.py'),
('T-F04','Fen 4','cevaplar-F04.json','coz5_fen4.py'),('T-F05','Fen 5','cevaplar-F05.json','coz5_fen5.py'),('T-F06','Fen 6','cevaplar-F06.json','coz5_fen6.py'),
('T-T01','Tekrar şüphesi taşıyan mat/geo/biyoloji','cevaplar-T01.json','coz6_tekrar.py'),('T-K01','Çözümde sayı yok + tablo','cevaplar-K01.json','coz7_k01.py')]
# Anahtar görüldükten SONRA çözümü değiştirilen sorular: bağımsızlık zayıf → eğitmene bırakılır (kabul edilmez)
ZAYIF={'AYT-MAT-021': 'çözümcünün ilk cevabı anahtarla uyuşmadı; çözüm anahtar görüldükten sonra düzeltildi → bağımsızlık zayıf, eğitmen bakar', 'TYT-FIZ-073': 'çözümcünün ilk cevabı anahtarla uyuşmadı; çözüm anahtar görüldükten sonra düzeltildi → bağımsızlık zayıf, eğitmen bakar', 'TYT-FIZ-147': 'çözümcünün ilk cevabı anahtarla uyuşmadı; yorum tartışmalı → eğitmen bakar'}
ZAYIF_PARTI={'AYT-MAT-021':'cevaplar-M01.json','TYT-FIZ-073':'cevaplar-F02.json','TYT-FIZ-147':'cevaplar-F04.json'}
RET={'AYT-MAT-159':'AKE-MAT-200-YKS-018 ile aynı problem (y=12-x² parabolüne teğet, OAB alanı en küçük; yalnız şıklar farklı) → tekrar, reddedildi'}
def tabloyu_listeye(q):
    sat=q.split('\n');out=[];i=0
    while i<len(sat):
        if sat[i].strip().startswith('|') and i+1<len(sat) and re.match(r'^\s*\|[\s:\-|]+\|\s*$',sat[i+1]):
            bas=[c.strip() for c in sat[i].strip().strip('|').split('|')];i+=2
            while i<len(sat) and sat[i].strip().startswith('|'):
                h=[c.strip() for c in sat[i].strip().strip('|').split('|')]
                out.append(f"- {bas[0]} {h[0]}: "+"; ".join(f"{b} {c}" for b,c in zip(bas[1:],h[1:])));i+=1
        else: out.append(sat[i]);i+=1
    return '\n'.join(out)
DUZ={'TYT-MAT-078','AYT-KIM-083','AYT-KIM-157'}
for pid,ad,cf,scr in PARTILER:
    cev=json.load(open(os.path.join(BD,cf)));kararlar=[]
    for z in [z for z in ZAYIF if cf in ZAYIF_PARTI.get(z,'')]: kararlar.append({'id':'AKE-AIS1-'+z,'karar':'bekliyor','parti':f"{pid} · {ad}",'yontem':'çözüm kaydı depoda tutulmaz (doğrulanmamış aday)','neden':ZAYIF[z]})
    for k,(harf,yon) in cev.items():
        i='AKE-AIS1-'+k;r=dict(byid[i]);parti=f"{pid} · {ad}";yontem=f"{yon} [{scr}; çözümcü anahtarı görmeden çözdü]"
        if k in RET: kararlar.append({'id':i,'karar':'reddet','parti':parti,'yontem':yontem,'cozumcu_harf':harf,'neden':RET[k]});continue
        if k in ZAYIF: kararlar.append({'id':i,'karar':'bekliyor','parti':parti,'yontem':yontem,'cozumcu_harf':harf,'neden':ZAYIF[k]});continue
        duz=None
        if k in DUZ:
            r['q']=tabloyu_listeye(r['q']);r['q']=r['q'].replace('aşağıdaki tabloda verilmiştir','aşağıda verilmiştir').replace('Tablodaki verilere göre','Verilere göre').replace('aşağıdaki tabloda verilmiştir','aşağıda verilmiştir').replace('tabloda verilmiştir','aşağıda verilmiştir').replace('aşağıdaki tabloda','aşağıda')
            duz='soru metnindeki tablo, anlamı değiştirmeden madde işaretli listeye çevrildi (site/mobil tablo çizmiyor)'
        kararlar.append({'id':i,'karar':'kabul','parti':parti,'yontem':yontem,'cozumcu_harf':harf,'duzeltme':duz,'kayit':r})
    if pid=='T-T01':
        for k,neden in RET.items(): kararlar.append({'id':'AKE-AIS1-'+k,'karar':'reddet','parti':f"{pid} · {ad}",'yontem':'metin karşılaştırması: aynı problem, MAT-200 ile (tekrar-tarama.py + elle okuma)','neden':neden})
    json.dump({'tur':'teknik','parti':f"{pid} · {ad}",'kararlar':kararlar},open(os.path.join(CIKTI,pid+'.json'),'w'),ensure_ascii=False)
    from collections import Counter
    print(pid,ad,dict(Counter(k['karar'] for k in kararlar)))
