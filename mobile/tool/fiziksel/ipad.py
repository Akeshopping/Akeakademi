#!/usr/bin/env python3
"""GERÇEK iPad koşusu (BrowserStack ücretsiz deneme). Kullanım: ipad.py prova | ipad.py kos     (cd mobile)
prova: hiçbir test başlatmadan hesabı, planı, kalan süreyi ve gerçek iPad listesini doğrular. kos: uygulama listesini ve Safari'de siteyi TEK iPad'de birer kez koşar. Aynı commit yeniden koşmaz."""
import json, os, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import kos
from browserstack import DAKIKA_SINIRI, BrowserStack
from kota import Defter, Durdu

ISLER = [i for i in kos.ISLER if i['ad'] in ('ipad', 'ipad-safari') and os.environ.get('AKE_YALNIZ', '') in ('', i['ad'])]          # uygulama, sonra gerçek Safari'de site


def prova(sg):
    s, tamam = [], True
    def dene(ad, f):
        nonlocal tamam
        try: s.append(f'- TAMAM {ad}: {f()}')
        except Durdu as e: tamam = False; s.append(f'- DURDU {ad}: {e}')
    dene('hesap planı', lambda: (sg.maliyet_denetimi(), sg.plan())[1])
    dene('kullanılan deneme süresi', lambda: f'{sg.dakika():.0f} dakika (kendi sınırımız {DAKIKA_SINIRI}, denemede 100)')
    def sec():
        c = sg.cihaz_sec('ipad')
        if not c: raise Durdu('uygun gerçek iPad yok')
        return f"{c['ad']} · iPadOS {c['surum']}"
    dene('gerçek iPad', sec)
    if tamam: s += sg.katalog()
    return s, tamam


def main(k):
    sg, commit, oz = BrowserStack(), os.environ.get('AKE_COMMIT', ''), os.environ.get('GITHUB_STEP_SUMMARY')
    if k == 'prova': s, tamam = prova(sg); m = '## iPad bağlantı provası (HİÇBİR TEST KOŞMADI)\n' + '\n'.join(s) + '\n'
    else:
        # İki iş ayrı uçlardan koşar: birinin paketi hiç çalışmazsa öteki yine denenir
        satir = [x for i in ISLER for x in kos.yurut(sg, Defter(os.environ['GITHUB_REPOSITORY'], sg.ad, commit), isler=[i], commit=commit)]; m, tamam = kos.tablo(satir), all(x['sonuc'] == 'GECTI' for x in satir)
        pathlib.Path('kanit-cihaz/FIZIKSEL.md').write_text(m, encoding='utf-8'); pathlib.Path('kanit-cihaz/fiziksel.json').write_text(json.dumps(satir, ensure_ascii=False, indent=1), encoding='utf-8')
    print(m)
    if oz: open(oz, 'a', encoding='utf-8').write(m)
    return 0 if tamam else 1


if __name__ == '__main__': sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else 'prova'))
