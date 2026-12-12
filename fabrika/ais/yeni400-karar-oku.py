#!/usr/bin/env python3
"""Eğitmenin doldurduğu ÖZEL karar xlsx'ini okur; yalnız kimlik + karar sayılarını yazar (soru metni/anahtar ÇIKMAZ).
Kullanım: python3 fabrika/ais/yeni400-karar-oku.py <karar.xlsx> [çıktı.json]
Kural: yalnız kabul|düzelt|ret geçerli; boş = bekleyen. 'düzelt' → öneri sütunu dolu olmalı; düzeltilmiş soru yeniden bağımsız doğrulamadan geçmeden öğrenciye açılmaz.
Bu betik hiçbir yere soru YAZMAZ (ne depo, ne D1, ne web/mobil)."""
import json, sys
from openpyxl import load_workbook
GECERLI = {'kabul', 'düzelt', 'ret'}
def oku(yol):
    ws = load_workbook(yol, data_only=True)['Karar']
    baslik = [c.value for c in ws[1]]
    ix = {b: i for i, b in enumerate(baslik)}
    k, oneri, bayrak = ix['EĞİTMEN KARARI'], ix['Düzeltme önerisi (karar=düzelt ise)'], ix['GÖSTERİM BAYRAĞI']
    kim, uy, ben = ix['Kimlik'], ix['ANAHTAR UYUŞMAZLIĞI'], ix['BENZERLİK ŞÜPHESİ']
    sonuc = {'kabul': [], 'düzelt': [], 'ret': [], 'bekleyen': [], 'hatali': []}
    for r in ws.iter_rows(min_row=2, values_only=True):
        if not r[kim]: continue
        d = (r[k] or '').strip().lower()
        if d == '': sonuc['bekleyen'].append(r[kim])
        elif d not in GECERLI: sonuc['hatali'].append([r[kim], 'geçersiz karar'])
        elif d == 'düzelt' and not (r[oneri] or '').strip(): sonuc['hatali'].append([r[kim], 'düzelt ama öneri boş'])
        elif d == 'kabul' and (r[uy] == 'EVET'): sonuc['kabul'].append(r[kim])  # uyuşmazlıklı soruda kabul de geçerli (eğitmen anahtarı doğruladı) ama ayrıca listelenir
        else: sonuc[d].append(r[kim])
    ozet = {a: len(b) for a, b in sonuc.items()}
    ozet['toplam'] = sum(ozet.values())
    return ozet, sonuc
if __name__ == '__main__':
    o, s = oku(sys.argv[1])
    print(json.dumps(o, ensure_ascii=False))
    if len(sys.argv) > 2: json.dump({'ozet': o, 'kimlikler': s}, open(sys.argv[2], 'w'), ensure_ascii=False, indent=1)
    sys.exit(1 if s['hatali'] else 0)
