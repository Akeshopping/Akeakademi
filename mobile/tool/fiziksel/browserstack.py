"""BrowserStack App Automate sağlayıcısı (yalnız gerçek iPad; ücretsiz deneme). Uygulama: flutter-integration-tests/v2/ios; paket Firebase'dekinin aynısıdır (cihaz-ios/paket.zip). Site: safari_automate.py.
Kimlik iki GitHub gizlisinden gelir: BROWSERSTACK_KULLANICI, BROWSERSTACK_ANAHTAR. Koda, günlüğe, kanıta ve komut satırına yazılmaz; hata iletilerinde de geçmez.
Ücret güvencesi: hesap planı her koşudan önce okunur, açıkça ücretsiz/deneme değilse koşu başlamaz. Bu dosya hiçbir satın alma ya da plan değiştirme ucu çağırmaz."""
import base64, json, os, pathlib, re, time, urllib.error, urllib.request, uuid
from kota import Durdu
from saglayici import Saglayici

KOK = 'https://api-cloud.browserstack.com/app-automate'
UC, SAFARI_UC = '/flutter-integration-tests/v2/ios', '/xcuitest/v2'
IZINLI = ('api-cloud.browserstack.com', 'api.browserstack.com', 'hub-cloud.browserstack.com')          # kimlik yalnız bu adreslere gönderilir
DAKIKA_SINIRI = 60                                                        # denemede 100 dakika var; bir koşu en çok 30 dakika sürer, 60 dakikadan sonra yeni koşu başlamaz


class Yonlendirme(urllib.request.HTTPRedirectHandler):
    """Video ve günlükler başka bir depoya yönlenebilir: kimlik başlığı oraya taşınmaz."""
    def redirect_request(self, *a):
        r = super().redirect_request(*a)
        if r is not None and r.host not in IZINLI: r.headers.pop('Authorization', None); r.unredirected_hdrs.pop('Authorization', None)
        return r


def cagir(yol, govde=None, tur='application/json', ham=False, sure=120, yontem=None):
    adres = yol if yol.startswith('https://') else KOK + yol
    if adres.split('/')[2] not in IZINLI: raise Durdu('beklenmeyen adres')
    k, a = os.environ.get('BROWSERSTACK_KULLANICI', ''), os.environ.get('BROWSERSTACK_ANAHTAR', '')
    if not k or not a: raise Durdu('BROWSERSTACK BAĞLI DEĞİL: GitHub gizlileri girilmemiş; hiçbir gerçek iPad\'de test yapılmadı')
    b = {'Authorization': 'Basic ' + base64.b64encode(f'{k}:{a}'.encode()).decode()}
    if govde is not None: b['Content-Type'] = tur
    try:
        with urllib.request.build_opener(Yonlendirme).open(urllib.request.Request(adres, data=govde, headers=b, method=yontem), timeout=sure) as r: v = r.read()
        return v if ham else json.loads(v)
    except urllib.error.HTTPError as e:
        m = e.read()[:300].decode('utf-8', 'replace').replace(a, '***').replace(k, '***')
        raise Durdu(f'BrowserStack {adres.split("?")[0].rsplit("/", 1)[-1]}: HTTP {e.code} {m}')
    except (urllib.error.URLError, ValueError, OSError) as e: raise Durdu(f'BrowserStack yanıtı okunamadı: {type(e).__name__}')


class BrowserStack(Saglayici):
    ad = 'browserstack'
    TERCIH = ['iPad Pro 11 2025', 'iPad Air 11 2026', 'iPad Air 13 2025', 'iPad Pro 13 2025', 'iPad Air 5']

    def __init__(self, ayar=None, cagir=cagir, uyu=time.sleep):
        super().__init__(ayar or {}); self.cagir, self.uyu = cagir, uyu

    def plan(self):
        p = self.cagir('/plan.json'); ad = p.get('automate_plan') if isinstance(p, dict) else None
        if not isinstance(ad, str) or not ad.strip(): raise Durdu('hesap planı okunamadı, hiçbir koşu başlatılmadı')
        return ad.strip()

    def maliyet_denetimi(self):
        ad = self.plan()
        if not re.search(r'\b(free|trial)\b', ad, re.I): raise Durdu(f'hesap planı ücretsiz deneme olarak DOĞRULANAMADI ("{ad[:60]}"), hiçbir koşu başlatılmadı')
        d = self.dakika()
        if d >= DAKIKA_SINIRI: raise Durdu(f'denemenin {d:.0f} dakikası kullanıldı (sınır {DAKIKA_SINIRI}); yeni koşu başlatılmadı')

    def _kosular(self):
        t = []
        for uc in (UC, SAFARI_UC):                                        # deneme süresi iki uçta ortaktır
            l = self.cagir(uc + '/builds?limit=100')
            if not isinstance(l, list) or any(not isinstance(x, dict) or not x.get('id') for x in l): raise Durdu('koşu listesi okunamadı')
            t += [f"{uc}/builds/{x['id']}" for x in l]
        return t

    def dakika(self):
        t = 0
        for x in self._kosular():
            s = self.cagir(x).get('duration')
            if not isinstance(s, (int, float)): raise Durdu('koşu süresi okunamadı')
            t += s
        return t / 60

    def son24_kosu(self): return min(len(self._kosular()), 5)             # deneme hesabında bütün koşular sayılır: beş koşu bitince durur

    def ipadler(self):
        l = self.cagir('/devices.json')
        if not isinstance(l, list): raise Durdu('cihaz listesi okunamadı')
        return [d for d in l if isinstance(d, dict) and str(d.get('device', '')).startswith('iPad') and str(d.get('os', '')).lower() == 'ios' and d.get('realMobile') is True]

    def cihaz_sec(self, grup):
        if grup != 'ipad': return None                                    # bu hesap yalnız iPad içindir; iPhone sonucu iPad yerine geçmez
        n = lambda d: [int(x) for x in re.findall(r'\d+', str(d.get('os_version', '')))] or [0]
        # Paket Xcode 26.2 ile derlenir: iOS 26 en güvenli eşleşme. Daha yeni ana sürümlerin uyumu belgede yazmadığından seçilmez.
        l = [d for d in self.ipadler() if 16 <= n(d)[0] <= 26]
        l.sort(key=lambda d: ([-x for x in n(d)], (self.TERCIH + [d['device']]).index(d['device'])))
        return {'model': f"{l[0]['device']}-{l[0]['os_version']}", 'ad': l[0]['device'], 'surum': str(l[0]['os_version'])} if l else None

    def xcode_destegi(self, surum): return []                             # belgede yazmıyor; ilk koşuda anlaşılır

    def katalog(self): return ['', 'Gerçek iPad listesi:'] + [f"- {d['device']} · iPadOS {d['os_version']}" for d in self.ipadler()]

    def paket_uygun(self, is_, cihaz):
        if is_['tur'] != 'ios': raise Durdu('bu hesap yalnız iPad içindir')
        if not pathlib.Path(is_['paket']).exists(): raise Durdu(f"test paketi yok: {is_['paket']}")

    def _yukle(self, yol, uc=UC + '/test-package', alan='test_package_url', ad='paket.zip'):
        s = uuid.uuid4().hex
        g = f'--{s}\r\nContent-Disposition: form-data; name="file"; filename="{ad}"\r\nContent-Type: application/zip\r\n\r\n'.encode() + pathlib.Path(yol).read_bytes() + f'\r\n--{s}--\r\n'.encode()
        u = self.cagir(uc, g, 'multipart/form-data; boundary=' + s, sure=900).get(alan)
        if not u: raise Durdu('paket yüklenemedi')
        return u

    def kos(self, is_, cihaz, dizin):
        no, adres, uc = None, None, UC
        try:
            g = dict(devices=[cihaz['model']], testPackage=self._yukle(is_['paket']), project='ake-akademi', deviceLogs=True, networkLogs=False, video=True, language='tr', locale='tr_TR', **({'deviceOrientation': 'landscape'} if is_.get('yatay') else {}))
            no = self.cagir(uc + '/build', json.dumps(g).encode()).get('build_id')
            if not no: raise Durdu('koşu başlamadı')
            adres, d = f'https://app-automate.browserstack.com/builds/{no}', {}
            for _ in range(70):                                           # en çok 35 dakika
                self.uyu(30); d = self.cagir(f'{uc}/builds/{no}')
                if d.get('status') not in ('running', 'queued', None): break
            else: self.cagir(f'{uc}/builds/{no}/stop', b'{}')              # takılan koşu deneme süresini bitirmesin
            (dizin / 'kosu-browserstack.json').write_text(json.dumps({k: d.get(k) for k in ('id', 'status', 'duration', 'start_time', 'devices')}, ensure_ascii=False, indent=1), encoding='utf-8')
            oturum = [s['id'] for x in d.get('devices', []) for s in x.get('sessions', [])]
            testler = [t for o in oturum for c in self.cagir(f'{uc}/builds/{no}/sessions/{o}')['testcases']['data'] for t in c['testcases']]
            for alan, ad in (('device_log', 'syslog.txt'), ('instrumentation_log', 'xcodebuild.txt')):
                (dizin / ad).write_bytes(b'\n'.join(self.cagir(u, ham=True) for u in dict.fromkeys(t.get(alan) for t in testler) if u))
            v = next((t['video'].split('#')[0] for t in testler if t.get('video')), None)
            if v: (dizin / 'video.mp4').write_bytes(self.cagir(v, ham=True, sure=600))
            return {'matris': no, 'sonuc': 'GECTI' if d.get('status') == 'passed' and testler and all(t.get('status') == 'passed' for t in testler) else 'KALDI', 'adres': adres}
        except (Durdu, KeyError, TypeError) as e:
            (dizin / 'hata.txt').write_text(str(e), encoding='utf-8'); return {'matris': no, 'sonuc': 'KALDI', 'adres': adres}
