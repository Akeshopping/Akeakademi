#!/usr/bin/env python3
"""GERÇEK iPad koşusu (BrowserStack ücretsiz deneme). Kullanım: ipad.py prova | ipad.py kos     (cd mobile)
prova: hiçbir test başlatmadan hesabı, planı, kalan süreyi ve gerçek iPad listesini doğrular. kos: uygulama listesini ve Safari'de siteyi TEK iPad'de birer kez koşar. Aynı commit yeniden koşmaz."""
import json, os, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import kos
from browserstack import DAKIKA_SINIRI, BrowserStack
from kota import Defter, Durdu, gh
from safari_automate import SafariAutomate

TUM = [i for i in kos.ISLER if i['ad'] in ('ipad', 'ipad-safari')]            # uygulama, sonra gerçek Safari'de site
TUM.append({**TUM[0], 'ad': 'ipad-yatay', 'yatay': True})                     # aynı uygulama listesi, iPad baştan yatay tutulurken


def sec(yalniz=''): return [i for i in TUM if (i['ad'] == yalniz if yalniz else i['ad'] != 'ipad-yatay')]


ISLER = sec(os.environ.get('AKE_YALNIZ', ''))


SAGLAYICI = {'ipad': BrowserStack, 'ipad-safari': SafariAutomate, 'ipad-yatay': BrowserStack}      # her ürünün planı, süresi ve koşu defteri ayrıdır


def prova(sg):
    s, tamam = [], True
    def dene(ad, f):
        nonlocal tamam
        try: s.append(f'- TAMAM {ad}: {f()}')
        except Durdu as e: tamam = False; s.append(f'- DURDU {ad}: {e}')
    dene('hesap planı', lambda: (sg.maliyet_denetimi(), sg.plan())[1])
    dene('kullanılan deneme süresi', lambda: f'{sg.dakika():.0f} dakika (kendi sınırımız {DAKIKA_SINIRI}, denemede 100)')
    def cihaz():
        c = sg.cihaz_sec('ipad')
        if not c: raise Durdu('uygun gerçek iPad yok')
        return f"{c['ad']} · iPadOS {c['surum']}"
    dene('gerçek iPad', cihaz)
    if tamam: s += sg.katalog()
    return s, tamam


def main(k):
    commit, oz = os.environ.get('AKE_COMMIT', ''), os.environ.get('GITHUB_STEP_SUMMARY')
    if k == 'prova': p = {ad: prova(S()) for ad, S in SAGLAYICI.items() if ad != 'ipad-yatay'}; tamam = p['ipad'][1]; m = '## iPad bağlantı provası (HİÇBİR TEST KOŞMADI)\n' + ''.join(f'### {ad}\n' + '\n'.join(s) + '\n' for ad, (s, _) in p.items())
    else:
        # İki iş ayrı uçlardan koşar: birinin paketi hiç çalışmazsa öteki yine denenir
        satir = [x for i in ISLER for sg in [SAGLAYICI[i['ad']]()] for x in kos.yurut(sg, Defter(os.environ['GITHUB_REPOSITORY'], sg.ad, commit), isler=[i], commit=commit, onceki=lambda b: kos.onceki_sonuc(b, gh, 'ipad'))]; m, tamam = kos.tablo(satir), all(x['sonuc'] == 'GECTI' for x in satir)
        pathlib.Path('kanit-cihaz/FIZIKSEL.md').write_text(m, encoding='utf-8'); pathlib.Path('kanit-cihaz/fiziksel.json').write_text(json.dumps(satir, ensure_ascii=False, indent=1), encoding='utf-8')
    print(m)
    if oz: open(oz, 'a', encoding='utf-8').write(m)
    return 0 if tamam else 1


if __name__ == '__main__': sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else 'prova'))
