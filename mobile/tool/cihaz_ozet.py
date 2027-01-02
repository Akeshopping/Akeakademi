#!/usr/bin/env python3
"""logcat.txt / xcodebuild.txt içinden AKE_ORTAM ve AKE_MADDE satırlarını toplar, ozet.md yazar. Bir madde KALDI ise ya da beklenen madde hiç koşmadıysa çıkış kodu 1."""
import os, pathlib, re, sys
d = pathlib.Path(sys.argv[1])
kaynak = pathlib.Path(__file__).resolve().parent.parent / 'integration_test/cihaz_listesi_test.dart'
beklenen = re.findall(r"_madde\('([A-Z0-9a-z]+)', '((?:[^'\\]|\\.)*)'", kaynak.read_text(encoding='utf-8'))
metin = ''.join(f.read_text(encoding='utf-8', errors='replace') for f in d.glob('*.txt'))
ortam = sorted(set(re.findall(r'AKE_ORTAM\|(.*)', metin)))
# Sistem ayarı değişince Android uygulamayı yeniden kurar ve liste baştan koşabilir (matrix-2314uz87e52yd: B7 ilk turda kaldı, ikincide geçti). Herhangi bir turda KALDI yazan madde KALDI'dır.
son, tur = {}, {}
for kod, durum, ad, ek in re.findall(r'AKE_MADDE\|(\w+)\|(\w+)\|([^|\n]*)\|(.*)', metin):
    tur[kod] = tur.get(kod, 0) + 1
    if son.get(kod, ('',))[0] != 'KALDI': son[kod] = (durum, ad, ek)
# Test çerçevesi (XCTest / JUnit) bir maddeyi düşürdüyse, madde kendi satırında geçmiş görünse bile KALDI sayılır
for m in re.findall(r"RunnerTests test([A-D]\d+[AB]?)\w*\]' failed", metin):
    k = next((x for x, _ in beklenen if x.lower() == m.lower()), None) or next((x for x, _ in beklenen if x.lower() == re.match(r'[A-D]\d+', m)[0].lower()), None)
    if k and son.get(k, ('KOSMADI',))[0] == 'GECTI': son[k] = ('KALDI', '', 'test çerçevesi hatası; ayrıntı xcresult.json')
s = [f'### {d.name}', *(f'- {o}' for o in ortam), f"- çalışma: {os.environ.get('GITHUB_SERVER_URL','')}/{os.environ.get('GITHUB_REPOSITORY','')}/actions/runs/{os.environ.get('GITHUB_RUN_ID','yerel')}", '', '| Kod | Madde | Sonuç | Ayrıntı |', '|---|---|---|---|']
kalan = 0
for kod, ad in beklenen:
    durum, _, ek = son.get(kod, ('KOSMADI', '', ''))
    kalan += durum in ('KALDI', 'KOSMADI')
    s.append(f"| {kod} | {ad.replace(chr(92), '')} | {durum} | {ek.strip()[:300]} |")
say = {x: sum(1 for k, _ in beklenen if son.get(k, ('KOSMADI',))[0] == x) for x in ('GECTI', 'KALDI', 'YAPILMADI', 'KOSMADI')}
if any((d / x).exists() for x in ('logcat.txt',)) and max(tur.values(), default=0) > 1: s.insert(1, f'- liste {max(tur.values())} tur koştu; bir turda bile kalan madde KALDI sayılır')
s.insert(1, f"**{say['GECTI']} geçti, {say['KALDI']} kaldı, {say['YAPILMADI']} yapılmadı, {say['KOSMADI']} koşmadı**")
m = '\n'.join(s) + '\n'
(d / 'ozet.md').write_text(m, encoding='utf-8')
if os.environ.get('GITHUB_STEP_SUMMARY'): open(os.environ['GITHUB_STEP_SUMMARY'], 'a', encoding='utf-8').write(m + '\n')
print(m)
sys.exit(1 if kalan else 0)
