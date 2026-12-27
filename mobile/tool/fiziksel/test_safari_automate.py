"""Gerçek iPad Safari (BrowserStack Automate) güvenceleri; ağ ve gerçek hesap kullanmaz."""
import base64, json, pathlib, sys, tempfile, unittest
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import ipad, kos
from kota import Defter, Durdu
from safari_automate import SafariAutomate
from test_fiziksel import Saat, SahteGit

IPAD = [{'os': 'ios', 'os_version': '26', 'device': 'iPad Pro 11 2025', 'browser': 'ipad', 'real_mobile': True}, {'os': 'ios', 'os_version': '26', 'device': 'iPhone 17', 'browser': 'iphone', 'real_mobile': True}]
TEST = 'https://test-ipad.akeakademi-test.pages.dev'


class Api:
    def __init__(self, plan='Free', kosu=(), ozet='gecti=80 kaldi=0 yapilmadi=1', cihaz=IPAD, acilir=True): self.p, self.kosu, self.ozet, self.cihaz, self.acilir, self.istek, self.n, self.hareket = plan, kosu, ozet, cihaz, acilir, [], 0, []
    def __call__(self, yol, govde=None, tur='', ham=False, sure=0, yontem=None):
        self.istek.append((yontem, yol)); g = json.loads(govde) if govde else {}
        if yol.endswith('/plan.json'): return {'automate_plan': self.p}
        if '/builds.json' in yol: return [{'automation_build': {'duration': s}} for s in self.kosu]
        if yol.endswith('/browsers.json'): return self.cihaz
        if yol.endswith('/logs'): return b'gunluk'
        if yol.endswith('/hub/session'):
            if not self.acilir: raise Durdu('BrowserStack session: HTTP 403 plan')
            self.g = g; return {'value': {'sessionId': 's1', 'capabilities': {'deviceName': 'iPad Pro 11 2025', 'platformVersion': '26.6'}}}
        if yol.endswith('/url'): self.url = g['url']; return {'value': None}
        if yol.endswith('/screenshot'): return {'value': base64.b64encode(b'png').decode()}
        if yol.endswith('/orientation') or 'backgroundApp' in str(g): self.hareket.append(g); return {'value': None}
        if 'metin' in str(g): return {'value': f'AKE CİHAZ TESTİ\n{self.ozet}\nGEÇTİ · a · b'}
        if '/execute/sync' in yol: self.n += 1; return {'value': [True, self.n > 3, {1: 'yatay ve dikey', 2: 'arka plana alma'}.get(self.n, ''), TEST]}
        return {'value': None}


class Safari(unittest.TestCase):
    def kos(self, a, adres=TEST, g=None):
        self.t = tempfile.TemporaryDirectory(); k = pathlib.Path(self.t.name)
        r = kos.yurut(SafariAutomate(cagir=a, uyu=lambda s: None, adres=adres), Defter('o/r', 'browserstack-web', 'c1', api=g or SahteGit(), simdi=Saat()), isler=[next(i for i in ipad.ISLER if i['ad'] == 'ipad-safari')], kok=k, commit='c1', goruntu=lambda d: None)
        return r[0], k / 'fiziksel-ipad-safari'
    def oturum(self, a): return [y for _, y in a.istek if '/wd/hub' in y]
    def test_gecen_kosu_kanitiyla_yazilir_ve_oturum_kapanir(self):
        a = Api(); r, d = self.kos(a); self.assertEqual((r['sonuc'], r['cihaz'], r['matris']), ('GECTI', 'iPad Pro 11 2025', 's1')); self.assertEqual(a.url, TEST + '/cihaz-testi/?sn=40')
        o = a.g['capabilities']['alwaysMatch']['bstack:options']; self.assertEqual((o['deviceName'], o['osVersion'], o['realMobile']), ('iPad Pro 11 2025', '26', 'true')); self.assertNotIn('accessKey', json.dumps(a.g))
        self.assertEqual(len(a.hareket), 2); self.assertIn(('DELETE', 'https://hub-cloud.browserstack.com/wd/hub/session/s1'), a.istek); self.assertTrue((d / 'syslog.txt').exists() and list(d.glob('*.png')))
    def test_kalan_kontrol_ve_acilmayan_oturum_gecti_sayilmaz(self):
        self.assertEqual(self.kos(Api(ozet='gecti=79 kaldi=1 yapilmadi=0'))[0]['sonuc'], 'KALDI'); self.assertEqual(self.kos(Api(ozet=''))[0]['sonuc'], 'KALDI'); self.assertEqual(self.kos(Api(acilir=False))[0]['sonuc'], 'KALDI')
    def test_plan_ucretsiz_degilse_ya_da_sure_bittiyse_oturum_acilmaz(self):
        for a in (Api(plan='Automate Mobile'), Api(plan=''), Api(plan=None), Api(kosu=[3600]), Api(kosu=[None]), Api(kosu=[1] * 5)): self.assertIn(self.kos(a)[0]['sonuc'], ('DURDU', 'KOTA')); self.assertFalse(self.oturum(a))
    def test_yalniz_yalitilmis_test_adresi_acilir(self):
        for y in ('https://akeakademi.com', 'https://akeakademi.pages.dev', 'http://x.akeakademi-test.pages.dev', 'https://kotu.com/x.akeakademi-test.pages.dev', ''):
            a = Api(); self.assertEqual(self.kos(a, adres=y or 'x')[0]['sonuc'], 'PAKET_UYGUN_DEGIL'); self.assertFalse(self.oturum(a))
    def test_yalniz_gercek_ipad_secilir(self): self.assertEqual(self.kos(Api(cihaz=[IPAD[1], {**IPAD[0], 'real_mobile': False}]))[0]['sonuc'], 'CIHAZ_YOK')


if __name__ == '__main__': unittest.main()
