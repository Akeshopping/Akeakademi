#!/usr/bin/env python3
"""FİZİKSEL cihaz koşuları. Kullanım: kos.py denetle | kos.py prova | kos.py kos | kos.py kurtar      (cd mobile; ayar: cihaz_paketi/fiziksel.json)
İşler sırayla koşar (uygulama: telefon, tablet, katlanabilir, iki iPhone, iPad; gerçek Safari: iki iPhone, iPad). Paket bir cihazda hiç çalışmadıysa (sonuç satırı yok) aynı türün kalanları kota harcamadan ALTYAPI diye durur. Günde en çok 5 koşu olduğundan kalanlar "KOTA" diye yazılır ve ertesi gün aynı commit'te
kaldığı yerden sürer. Başarısız koşu kendiliğinden yinelenmez. Her koşudan hemen önce faturalandırma ve kota yeniden okunur; biri bile okunamazsa kalan hiçbir koşu başlamaz.
Emülatör ve simülatör sonuçları buraya hiçbir zaman yazılmaz (onlar cihaz-lab.yml'de)."""
import base64, datetime as dt, json, os, pathlib, subprocess, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from kota import Defter, Durdu, KotaDoldu, gh
from firebase import Firebase
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from xcresult_goruntu import cikar as xcresult_cikar

SAGLAYICILAR = {'firebase': Firebase}
APK = dict(tur='android', paket='cihaz-apk/app-debug.apk', test='cihaz-apk/app-debug-androidTest.apk')
IOS, SAF = dict(tur='ios', paket='cihaz-ios/paket.zip'), dict(tur='ios', paket='cihaz-ios/safari.zip', safari=True)
ISLER = [dict(ad='telefon', grup='telefon', **APK), dict(ad='iphone-2', grup='iphone-2', **IOS), dict(ad='tablet', grup='tablet', **APK), dict(ad='iphone-safari', grup='iphone', **SAF), dict(ad='katlanabilir', grup='katlanabilir', **APK),
         dict(ad='iphone', grup='iphone', **IOS), dict(ad='iphone-2-safari', grup='iphone-2', **SAF),
         dict(ad='ipad', grup='ipad', **IOS), dict(ad='ipad-safari', grup='ipad', **SAF)]   # iPad: sağlayıcının kataloğunda yoksa CIHAZ_YOK yazılır; iPhone sonucu iPad yerine geçmez

# Yalnız adıyla istenince koşar: açılış ölçümü, önceden derlenmiş (profile) paketle. Ayrı paket klasörü, ayrı koşu adı.
OLCUM = [dict(ad=a + '-olcum', grup=a, tur='android', paket='cihaz-apk-olcum/app-debug.apk', test='cihaz-apk-olcum/app-debug-androidTest.apk', olcum=True) for a in ('telefon', 'tablet')]


# Yalnız adıyla istenince koşar: listenin TAMAMI yayın hızına yakın (profile) paketle. Süre ve akıcılık burada gerçek değerine yakındır; taşma yerleşimden ölçülür (integration_test/tasma.dart).
YAYIN = [dict(ad=a + '-yayin', grup=a, tur='android', paket='cihaz-apk-yayin/app-debug.apk', test='cihaz-apk-yayin/app-debug-androidTest.apk') for a in ('telefon', 'tablet')]


def is_sec(istenen, isler=ISLER):
    """AKE_ISLER: virgülle ayrılmış iş adları, yazılan sırayla. Boşsa hepsi. Bilinmeyen ad kota harcamadan durdurur."""
    adlar = [x.strip() for x in (istenen or '').split(',') if x.strip()]
    hepsi = [*isler, *OLCUM, *YAYIN]; yok = [a for a in adlar if a not in {i['ad'] for i in hepsi}]
    if yok: raise Durdu('bilinmeyen iş: ' + ', '.join(yok))
    return [next(i for i in hepsi if i['ad'] == a) for a in adlar] or isler


def video_kucult(d):
    """Koşunun ekran kaydı kanıt dalına sığacak boya iner (kare sayısı korunur). Olmazsa asıl dosya kalır."""
    for v in [x for x in d.rglob('*.mp4') if not x.name.startswith('kayit-')]:
        y = d / f'kayit-{v.stem}.mp4'
        r = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(v), '-an', '-vf', 'scale=-2:1100', '-c:v', 'libx264', '-crf', '30', '-preset', 'veryfast', '-fps_mode', 'passthrough', str(y)], capture_output=True)
        if r.returncode == 0 and y.stat().st_size: v.unlink()


def ayar_oku(yol='cihaz_paketi/fiziksel.json'):
    a = json.loads(pathlib.Path(yol).read_text(encoding='utf-8')); s = a.get('saglayici')
    if not s: raise Durdu('FİZİKSEL SAĞLAYICI BAĞLI DEĞİL: hiçbir gerçek cihazda test yapılmadı (docs/cihaz-testleri.md)')
    if s not in SAGLAYICILAR: raise Durdu(f'bilinmeyen sağlayıcı: {s}')
    return a


def kanit_denetle(d, k):
    """Bir gerçek koşunun kanıtı eksikse sonuç geçti sayılmaz."""
    e = [ad for ad, var in (('matris kimliği', k.get('matris')), ('günlük', any((d / x).exists() for x in ('logcat.txt', 'syslog.txt', 'xcodebuild.txt'))), ('ekran görüntüsü', any(d.rglob('*.png')) or any(d.rglob('*.jpg')))) if not var]
    return e


def calisti(d): return any(x in f.read_text(encoding='utf-8', errors='replace') for f in d.glob('*.txt') if f.name != 'cihaz.txt' for x in ('AKE_MADDE|', 'AKE_SAFARI|', 'AKE_OLCUM|'))


def goruntu_cikar(d):
    """iOS'ta görüntüler xcresult içindedir (tool/xcresult_goruntu.py); orada yoksa koşunun videosundan kare alınır."""
    if any(d.rglob('*.png')) or xcresult_cikar(d, d / 'ekran'): return
    for v in d.rglob('*.mp4'):
        subprocess.run(['ffmpeg', '-v', 'error', '-i', str(v), '-vf', 'fps=1/15,scale=-2:1100', '-frames:v', '24', str(d / 'kare-%02d.jpg')], capture_output=True)
        break


def ozetle(is_, d):
    if is_.get('safari'):
        m = ''.join(f.read_text(encoding='utf-8', errors='replace') for f in d.glob('*.txt')); s = sorted({x.split('AKE_SAFARI|', 1)[1].strip() for x in m.splitlines() if 'AKE_SAFARI|' in x})
        (d / 'ozet.md').write_text('\n'.join(['### ' + d.name, *('- ' + x for x in s)]) + '\n', encoding='utf-8'); return 0 if any('kaldi=0' in x for x in s) else 1
    if is_.get('olcum'):
        s = list(dict.fromkeys(x.split('AKE_OLCUM|', 1)[1].strip() for f in d.glob('*.txt') for x in f.read_text(encoding='utf-8', errors='replace').splitlines() if 'AKE_OLCUM|' in x))
        (d / 'ozet.md').write_text('\n'.join(['### ' + d.name + ' (açılış ölçümü; önceden derlenmiş paket)', *('- ' + x for x in s)]) + '\n', encoding='utf-8'); return 0 if 'BITTI' in s else 1
    return subprocess.run([sys.executable, 'tool/cihaz_ozet.py', str(d)]).returncode


def onceki_sonuc(b, api=gh):
    """Bu commit'te daha önce koşmuş işin sonucu, o koşunun kanıt dalından okunur. Okunamıyorsa geçti sayılmaz."""
    dal = f"kanit/cihaz-fiziksel-{b['commit'][:7]}-{b.get('kosu')}-d{b.get('deneme')}"
    try: l = json.loads(base64.b64decode(api(f"repos/{os.environ['GITHUB_REPOSITORY']}/contents/fiziksel.json?ref={dal}")['content'])); return {**next(x for x in l if x['is'] == b['is'] and x.get('matris')), 'neden': 'önceki koşu: ' + dal}
    except (Durdu, KeyError, ValueError, StopIteration, FileExistsError): return {'sonuc': 'ONCEKI_BILINMIYOR', 'neden': f'daha önce koştu, kanıtı okunamadı ({dal}); kota korunduğu için yinelenmedi'}


def yurut(sg, defter, isler=ISLER, kok=pathlib.Path('kanit-cihaz'), commit='', ozetle=ozetle, goruntu=goruntu_cikar, bugun=None, onceki=onceki_sonuc):
    kok.mkdir(exist_ok=True); satir, dur, bozuk = [], None, {}
    bitmis = defter.commit_kosulari()   # bu commit'te koşulmuş iş kendiliğinden yinelenmez
    for is_ in map(dict, isler):
        r = dict(tur='FIZIKSEL', saglayici=sg.ad, **{'is': is_['ad']}, commit=commit)
        try:
            if is_['ad'] in bitmis: satir.append({**onceki(bitmis[is_['ad']]), **r}); continue
            if dur: raise dur
            if is_['tur'] in bozuk: satir.append({**r, 'sonuc': 'ALTYAPI', 'neden': f"{bozuk[is_['tur']]} koşusunda test hiç çalışmadı; neden bulunmadan kota harcanmadı"}); continue
            sg.acik_mi(bugun); c = sg.cihaz_sec(is_['grup'])
            if not c: satir.append({**r, 'sonuc': 'CIHAZ_YOK', 'neden': 'sağlayıcıda uygun fiziksel cihaz yok'}); continue
            try: sg.paket_uygun(is_, c)
            except Durdu as e: satir.append({**r, 'sonuc': 'PAKET_UYGUN_DEGIL', 'neden': str(e)}); continue
            sg.maliyet_denetimi(); yer = defter.ayir({'is': is_['ad'], 'commit': commit, 'cihaz': c, 'kosu': os.environ.get('GITHUB_RUN_ID', 'yerel'), 'deneme': os.environ.get('GITHUB_RUN_ATTEMPT', '1')}, sg.son24_kosu)
        except Durdu as e: dur = e; satir.append({**r, 'sonuc': 'KOTA' if isinstance(e, KotaDoldu) else 'DURDU', 'neden': str(e)}); continue
        d = kok / f'fiziksel-{is_["ad"]}'; d.mkdir(parents=True, exist_ok=True); bas = dt.datetime.now(dt.timezone.utc)
        k = sg.kos(is_, c, d); goruntu(d); video_kucult(d)
        k = {**r, 'cihaz': c['ad'], 'model': c['model'], 'isletim_sistemi': ('iOS ' if is_['tur'] == 'ios' else 'Android API ') + c['surum'], 'kota_yeri': yer, 'baslangic': bas.isoformat(timespec='seconds'), 'bitis': dt.datetime.now(dt.timezone.utc).isoformat(timespec='seconds'), **k}
        (d / 'cihaz.txt').write_text(f"AKE_ORTAM|FIZIKSEL ({sg.ad}) {c['ad']} [{c['model']}] {k['isletim_sistemi']}\nAKE_ORTAM|commit {commit} · matris {k['matris']} · {k['adres'] or ''}\n", encoding='utf-8')
        if ozetle(is_, d): k['sonuc'] = 'KALDI'
        if not calisti(d): bozuk[is_['tur']] = is_['ad']; k['sonuc'], k['neden'] = 'KALDI', 'test paketi cihazda hiç çalışmadı'
        eksik = kanit_denetle(d, k)
        if eksik: k['sonuc'], k['eksik_kanit'] = 'KALDI', eksik
        (d / 'kosu.json').write_text(json.dumps(k, ensure_ascii=False, indent=1), encoding='utf-8'); satir.append(k)
    return satir


def prova(sg, defter, isler=ISLER, bugun=None):
    """Hiçbir test başlatmadan ve kota harcamadan bağlantıyı doğrular: kimlik, faturalandırma, kota sayaçları, cihaz seçimi, desteklenen Xcode. Dönen: (satırlar, tamam mı)"""
    s, tamam = [], True

    def dene(ad, f):
        nonlocal tamam
        try: s.append(f'- TAMAM {ad}: {f()}')
        except Durdu as e: tamam = tamam and ad == 'cihaz ipad'; s.append(f'- {"YOK" if ad == "cihaz ipad" else "DURDU"} {ad}: {e}')   # iPad'in katalogda olmaması öbür cihazları durdurmaz; sonuç tablosunda CIHAZ_YOK kalır
    dene('sağlayıcı açık', lambda: sg.acik_mi(bugun) or 'evet')
    dene('faturalandırma', lambda: sg.maliyet_denetimi() or 'açıkça kapalı')
    dene('kota', lambda: f'son 24 saatte defterde {len(defter.son24())}, Google kaydında {sg.son24_kosu()}; kalan {defter.kalan(sg.son24_kosu())}')

    def sec(g):
        c = sg.cihaz_sec(g)
        if not c: raise Durdu('uygun fiziksel cihaz yok')
        return f"{c['ad']} [{c['model']}] {c['surum']}" + (f" · Xcode: {', '.join(sg.xcode_destegi(c['surum'])) or 'yok'}" if g.startswith(('iphone', 'ipad')) else '')
    for g in dict.fromkeys(i['grup'] for i in isler): dene('cihaz ' + g, lambda: sec(g))
    s += sg.katalog()
    return s, tamam


def tablo(satir):
    s = ['## FİZİKSEL cihaz sonuçları (emülatör ve simülatör DEĞİL)', '', '| İş | Sonuç | Cihaz | Sistem | Commit | Matris | Not |', '|---|---|---|---|---|---|---|']
    for k in satir: s.append(f"| {k['is']} | {k['sonuc']} | {k.get('cihaz') or '-'} | {k.get('isletim_sistemi') or '-'} | {k['commit'][:7]} | {k.get('matris') or '-'} | {(k.get('neden') or ', '.join(k.get('eksik_kanit', [])) or k.get('adres') or '')[:220]} |")
    n = sum(1 for k in satir if k.get('matris')); s.append(f'\nGerçek cihazda başlayan koşu: {n}. Geçen: {sum(1 for k in satir if k["sonuc"] == "GECTI")}. GECTI dışındaki hiçbir satır başarı değildir.'); return '\n'.join(s) + '\n'


def main(k):
    commit, oz = os.environ.get('AKE_COMMIT', ''), os.environ.get('GITHUB_STEP_SUMMARY')
    try:
        a = ayar_oku(); sg = SAGLAYICILAR[a['saglayici']](a); sg.acik_mi()
        if k == 'denetle': print('ayar tamam:', a['saglayici']); return 0
        if k == 'prova':
            s, tamam = prova(sg, Defter(os.environ['GITHUB_REPOSITORY'], sg.ad, commit)); m = '## Bağlantı provası (HİÇBİR TEST KOŞMADI, kota harcanmadı)\n' + '\n'.join(s) + '\n'; print(m)
            if oz: open(oz, 'a', encoding='utf-8').write(m)
            return 0 if tamam else 1
        if k == 'kurtar':
            ad = os.environ['AKE_KURTAR']; d = pathlib.Path('kanit-cihaz') / ('kurtarilan-' + ad); d.mkdir(parents=True, exist_ok=True)
            m = '## Kurtarılan koşu kaydı (YENİ TEST KOŞMADI, kota harcanmadı)\n' + '\n'.join('- ' + x for x in sg.kurtar(os.environ['AKE_KOVA'], ad, d)) + '\n'; print(m); (d / 'cihaz.txt').write_text(f'AKE_ORTAM|kurtarılan koşu {ad}\n', encoding='utf-8'); ozetle({}, d); print((d / 'ozet.md').read_text(encoding='utf-8') if (d / 'ozet.md').exists() else 'özet yok')
            if oz: open(oz, 'a', encoding='utf-8').write(m)
            return 0
        satir = yurut(sg, Defter(os.environ['GITHUB_REPOSITORY'], sg.ad, commit), commit=commit, isler=is_sec(os.environ.get('AKE_ISLER')))
    except Durdu as e:
        if k != 'kos': print('DURDU:', e); return 1
        satir = [dict(tur='FIZIKSEL', saglayici='-', commit=commit, sonuc='DURDU', neden=str(e), **{'is': i['ad']}) for i in ISLER]
    m = tablo(satir); print(m); pathlib.Path('kanit-cihaz').mkdir(exist_ok=True)
    pathlib.Path('kanit-cihaz/FIZIKSEL.md').write_text(m, encoding='utf-8'); pathlib.Path('kanit-cihaz/fiziksel.json').write_text(json.dumps(satir, ensure_ascii=False, indent=1), encoding='utf-8')
    if oz: open(oz, 'a', encoding='utf-8').write(m)
    return 0 if all(x['sonuc'] == 'GECTI' for x in satir) else 1


if __name__ == '__main__': sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else 'kos'))
