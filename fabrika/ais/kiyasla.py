#!/usr/bin/env python3
"""Bağımsız çözümcünün harfleri (cevaplar-*.json) ile aday anahtarlarını karşılaştırır.
Kullanım: kiyasla.py cevaplar-M01.json  -> uyuşmayanları ve çözüm metni uyarılarını yazar.
Çözüm yapılırken anahtar GÖRÜLMEZ (goster.py yalnız soru+şık basar)."""
import json,sys,re
h=json.load(open('/tmp/ake-yeni/hazir.json')); byid={r['id']:r for r,m in h}
c=json.load(open(sys.argv[1]))
ok=bad=0
for k,(harf,*_) in c.items():
    i='AKE-AIS1-'+k if not k.startswith('AKE') else k
    r=byid[i]; an='ABCDE'[r['a']]
    if harf==an: ok+=1
    else:
        bad+=1; print('UYUŞMAZ',k,'çözümcü',harf,'anahtar',an,'|',r['o'][r['a']],'/',r['o']['ABCDE'.index(harf)] if harf in 'ABCDE' else harf)
print('uyuşan',ok,'uyuşmayan',bad)
