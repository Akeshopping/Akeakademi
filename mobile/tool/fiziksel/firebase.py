"""Firebase Test Lab sağlayıcısı (gcloud ile). Kimlik: GitHub OIDC (Workload Identity Federation); anahtar dosyası yoktur."""
import datetime as dt, json, os, pathlib, plistlib, re, subprocess, urllib.error, urllib.request, zipfile
from kota import Durdu
from saglayici import Saglayici

ORTAM = {**os.environ, 'CLOUDSDK_CORE_DISABLE_PROMPTS': '1'}


def arayuz_hedefi(zip_yolu):
    """Test Lab, arayüz testinin (XCUITest) paketinde hedef uygulama ister; yoksa koşu doğrulamada düşer ve bir hak boşa gider. Kota ayrılmadan önce bakılır."""
    try:
        with zipfile.ZipFile(zip_yolu) as z:
            adlar = z.namelist(); kosu = [plistlib.loads(z.read(a)) for a in adlar if a.endswith('.xctestrun') and '/' not in a]
    except (zipfile.BadZipFile, plistlib.InvalidFileException, OSError) as e: raise Durdu(f'test paketi okunamadı: {e}; kota harcanmadı')
    hedefler = [t for k in kosu for t in ([t for c in k.get('TestConfigurations', []) for t in c.get('TestTargets', [])] or [v for a, v in k.items() if isinstance(v, dict) and not a.startswith('__')])]
    if not hedefler: raise Durdu('test paketinde test hedefi yok; kota harcanmadı')
    for t in hedefler:
        y = (t.get('UITargetAppPath') or '').replace('__TESTROOT__/', '')
        if not y or not any(a.startswith(y + '/') for a in adlar): raise Durdu(f"arayüz testinin hedef uygulaması pakette yok (UITargetAppPath={y or 'boş'}); kota harcanmadı")


def komut(*a):
    try: r = subprocess.run(['gcloud', *a], capture_output=True, text=True, env=ORTAM, timeout=6600 if a[:2] == ('firebase', 'test') and 'run' in a[:4] else 900)   # koşu: cihaz sırası + 30 dk test
    except subprocess.TimeoutExpired as e:                                 # matris kimliği o ana kadarki çıktıdadır; kaybolursa sonuç da bulunamaz (koşu 52021546430)
        m = lambda x: x.decode('utf-8', 'replace') if isinstance(x, bytes) else x or ''
        return 1, m(e.stdout), m(e.stderr) + f'\nZAMAN AŞIMI: {e.timeout} sn içinde bitmedi'
    except OSError as e: return 1, '', str(e)
    return r.returncode, r.stdout, r.stderr


def getir(adres, anahtar):
    try:
        with urllib.request.urlopen(urllib.request.Request(adres, headers={'authorization': 'Bearer ' + anahtar}), timeout=60) as r: return json.load(r)
    except (urllib.error.URLError, ValueError, OSError) as e: raise Durdu(f'Test Lab koşu sayısı okunamadı: {e}')


class Firebase(Saglayici):
    ad, kapanis = 'firebase', dt.date(2027, 9, 30)
    # 25 Aralık 2026 kataloğuna göre ilk seçimler (katalogda yoksa kendiliğinden seçilir): yaygın Samsung telefon, açılınca tablet genişliğine çıkan katlanabilir (kapaklı değil)
    TERCIH = {'telefon': ['pa1q'], 'tablet': ['TB370FU', 'gts8uwifi', 'tangorpro'], 'katlanabilir': ['comet', 'rango', 'felix'], 'iphone': ['iphonese3'], 'iphone-2': ['iphone16pro']}

    def __init__(self, ayar, komut=komut, getir=getir, simdi=lambda: dt.datetime.now(dt.timezone.utc)):
        super().__init__(ayar); self.proje, self.komut, self.getir, self.simdi, self._m = ayar['proje'], komut, getir, simdi, {}

    def _json(self, *a):
        k, o, e = self.komut(*a, '--project', self.proje, '--format=json')
        if k: raise Durdu(f'gcloud {" ".join(a[:5])}: {e[-400:].strip()}')
        try: return json.loads(o)
        except ValueError: raise Durdu(f'gcloud {" ".join(a[:5])}: yanıt anlaşılamadı')

    def maliyet_denetimi(self):
        """Yalnız "faturalandırma KAPALI" açıkça okunursa geçer. Hata, yetkisizlik, eksik ya da beklenmeyen yanıt = DUR."""
        k, o, e = self.komut('billing', 'projects', 'describe', self.proje, '--format=json')
        if k: raise Durdu('faturalandırma durumu okunamadı, hiçbir koşu başlatılmadı: ' + e[-300:].strip())
        try: j = json.loads(o)
        except ValueError: raise Durdu('faturalandırma yanıtı anlaşılamadı, hiçbir koşu başlatılmadı')
        if not isinstance(j, dict) or j.get('projectId') != self.proje: raise Durdu('faturalandırma yanıtı bu projeye ait değil, hiçbir koşu başlatılmadı')
        if j.get('billingEnabled') is not False or j.get('billingAccountName') not in ('', None): raise Durdu('projede faturalandırma kapalı olduğu DOĞRULANAMADI (açık ya da bilinmiyor), hiçbir koşu başlatılmadı')

    def son24_kosu(self):
        k, o, e = self.komut('auth', 'print-access-token')
        if k or not o.strip(): raise Durdu('Test Lab koşu sayısı için kimlik alınamadı')
        kok, sinir, n = f'https://toolresults.googleapis.com/toolresults/v1beta3/projects/{self.proje}/histories', self.simdi().timestamp() - 86400, 0

        def hepsi(adres, alan):
            sayfa = ''
            for _ in range(200):
                j = self.getir(f'{adres}?pageSize=100' + (f'&pageToken={sayfa}' if sayfa else ''), o.strip())
                if not isinstance(j, dict): raise Durdu('Test Lab koşu sayısı anlaşılamadı')
                yield from j.get(alan, []); sayfa = j.get('nextPageToken')
                if not sayfa: return
            raise Durdu('Test Lab koşu kaydı beklenenden uzun')
        for h in hepsi(kok, 'histories'):
            for x in hepsi(f"{kok}/{h['historyId']}/executions", 'executions'):
                if int((x.get('creationTime') or {}).get('seconds', 1 << 40)) < sinir: continue          # zamanı okunamayan koşu son 24 saatte sayılır
                n += max(1, sum(1 for _ in hepsi(f"{kok}/{h['historyId']}/executions/{x['executionId']}/steps", 'steps')))
        return n

    def kurtar(self, kova, ad, dizin):
        """Beklemesi yarıda kesilmiş bir koşunun sonucunu Google'dan geri okur. Yeni koşu BAŞLATMAZ, kota harcamaz. Dönen: son 24 saatteki koşuların kayıt satırları."""
        k, o, e = self.komut('auth', 'print-access-token')
        if k or not o.strip(): raise Durdu('kimlik alınamadı')
        kok, s = f'https://toolresults.googleapis.com/toolresults/v1beta3/projects/{self.proje}/histories', []
        for h in self.getir(kok + '?pageSize=100', o.strip()).get('histories', []):
            for x in self.getir(f"{kok}/{h['historyId']}/executions?pageSize=25", o.strip()).get('executions', []):
                z = int((x.get('creationTime') or {}).get('seconds', 0)); b = int((x.get('completionTime') or {}).get('seconds', 0))
                if z > self.simdi().timestamp() - 172800: s.append(f"{dt.datetime.fromtimestamp(z, dt.timezone.utc):%d.%m %H:%M:%S} {x.get('testExecutionMatrixId')} {x.get('state')} {(x.get('outcome') or {}).get('summary')} {b - z if b else '-'} sn")
        k, o, e = self.komut('storage', 'cp', '-r', f'gs://{kova}/{ad}/*', str(dizin))
        s.append(f'{ad}: ' + ('dosyalar alındı' if not k else 'dosya alınamadı: ' + e[-300:].strip()))
        for g in [x for x in dizin.rglob('*.apk') if x.is_file()]: g.unlink()
        for g in list(dizin.rglob('logcat')): (dizin / 'logcat.txt').write_bytes(g.read_bytes())
        return s

    def katalog(self):
        s = ['', 'Fiziksel cihaz kataloğu:']
        for tur in ('ios', 'android'):
            for m in self._modeller(tur): s.append(f"- {tur} {m.get('name')} [{m['id']}] {m.get('formFactor')} sürüm {','.join(m['supportedVersionIds'])} kapasite {','.join(str(v.get('versionId')) + ':' + str(v.get('deviceCapacity')).replace('DEVICE_CAPACITY_', '') for v in m.get('perVersionInfo', []))} {m.get('screenX')}x{m.get('screenY')}@{m.get('screenDensity')} {','.join(m.get('tags', []))}")
        for v in self._json('firebase', 'test', 'ios', 'versions', 'list'): s.append(f"- iOS {v.get('id')}: Xcode {', '.join(v.get('supportedXcodeVersionIds') or [])}")
        return s

    def _modeller(self, tur):
        if tur not in self._m: self._m[tur] = [m for m in self._json('firebase', 'test', tur, 'models', 'list') if not any('deprecated' in e for e in m.get('tags', [])) and (m.get('form') == 'PHYSICAL' or (tur == 'ios' and not m.get('form'))) and m.get('supportedVersionIds')]
        return self._m[tur]

    def cihaz_sec(self, grup):
        tur = 'ios' if grup in ('iphone', 'iphone-2', 'ipad') else 'android'
        katla, ad, L = re.compile(r'fold|flip', re.I), lambda m: m.get('name', ''), self._modeller(tur)
        en = lambda m: min(int(m.get('screenX', 0)), int(m.get('screenY', 0))) * 160 / int(m.get('screenDensity') or 1)
        sec = {'telefon': lambda m: m.get('formFactor') == 'PHONE' and not katla.search(ad(m)) and en(m) < 600, 'tablet': lambda m: not katla.search(ad(m)) and (m.get('formFactor') == 'TABLET' or en(m) >= 600), 'katlanabilir': lambda m: 'fold' in ad(m).lower(), 'iphone-2': lambda m: m['id'] in self.TERCIH['iphone-2'],
               'iphone': lambda m: 'iphone' in m['id'].lower(), 'ipad': lambda m: 'ipad' in m['id'].lower()}[grup]
        surum = lambda m: max(m['supportedVersionIds'], key=lambda v: [int(x) for x in re.findall(r'\d+', v)] or [0]); ana = lambda m: int(re.findall(r'\d+', surum(m))[0])
        kap = lambda m: max([{'HIGH': 3, 'MEDIUM': 2, 'LOW': 1}.get(v.get('deviceCapacity', '').replace('DEVICE_CAPACITY_', ''), 0) for v in m.get('perVersionInfo', []) if v.get('versionId') in (None, surum(m))] or [0])
        l = sorted((m for m in L if sec(m) and ana(m) >= (16 if tur == 'ios' else 26)), key=lambda m: (-kap(m), -ana(m), m['id']))
        l.sort(key=lambda m: (self.TERCIH.get(grup, []) + [m['id']]).index(m['id']))
        return {'model': l[0]['id'], 'ad': ad(l[0]), 'surum': surum(l[0])} if l else None

    def xcode_destegi(self, surum):
        return next((v for v in self._json('firebase', 'test', 'ios', 'versions', 'list') if v.get('id') == surum), {}).get('supportedXcodeVersionIds') or []

    def paket_uygun(self, is_, cihaz):
        p = pathlib.Path(is_['paket'])
        if not p.exists(): raise Durdu(f'test paketi yok: {p}')
        if is_['tur'] != 'ios': return
        if is_.get('safari'): arayuz_hedefi(p)
        x = p.parent / 'xcode.txt'; surum = x.read_text().strip() if x.exists() else ''
        d = self.xcode_destegi(cihaz['surum'])
        if not surum or surum not in d: raise Durdu(f'Test Lab iOS {cihaz["surum"]} için Xcode {surum or "?"} desteklemiyor (destekledikleri: {", ".join(d) or "okunamadı"}); kota harcanmadı')
        is_['xcode'] = surum

    def kos(self, is_, cihaz, dizin):
        ortak = ['--project', self.proje, '--device', f"model={cihaz['model']},version={cihaz['surum']},locale=tr,orientation=portrait", '--timeout', '40m', '--num-flaky-test-attempts', '0', '--results-dir', is_['ad'] + '-' + os.environ.get('GITHUB_RUN_ID', 'yerel') + '-' + os.environ.get('GITHUB_RUN_ATTEMPT', '1')]
        a = ['android', 'run', '--type', 'instrumentation', '--app', is_['paket'], '--test', is_['test'], '--directories-to-pull', '/sdcard/Download/ake', '--no-auto-google-login'] if is_['tur'] == 'android' else ['ios', 'run', '--type', 'xctest', '--test', is_['paket'], '--xcode-version', is_['xcode']]
        k, o, e = self.komut('firebase', 'test', *a, *ortak); (dizin / 'gcloud.log').write_text(o + e, encoding='utf-8')
        m, yer, adres = re.search(r'matrix-[a-z0-9]+', e + o), re.search(r'storage/browser/([^\]\s]+)', e), re.search(r'https://console\.firebase\.google\.com/\S+?(?=[\]\s])', e)
        if yer: self.komut('storage', 'cp', '-r', f'gs://{yer[1].rstrip("/")}/*', str(dizin))
        for g in [x for x in dizin.rglob('*') if x.is_file() and (x.suffix == '.apk' or x.name in ('paket.zip', 'safari.zip'))]: g.unlink()   # yüklenen paketler kanıt dalına konmaz (90 MB)
        for desen, ad in (('logcat', 'logcat.txt'), ('*syslog*', 'syslog.txt'), ('xcodebuild_output.log', 'xcodebuild.txt')):
            for g in list(dizin.rglob(desen)):
                if g.is_file() and g != dizin / ad: (dizin / ad).write_bytes(g.read_bytes())
        return {'matris': m[0] if m else None, 'sonuc': 'GECTI' if k == 0 else 'KALDI', 'adres': adres[0] if adres else None}
