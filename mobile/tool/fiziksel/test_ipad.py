"""iPad (BrowserStack) güvenceleri: python3 -m unittest discover -s mobile/tool/fiziksel   (ağ ve gerçek hesap kullanmaz)"""
import json, os, pathlib, sys, tempfile, unittest, urllib.request
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import browserstack as bs, ipad, kos
from kota import Defter, Durdu
from test_fiziksel import Saat, SahteGit, safari_paketi

IPAD = [{'os': 'ios', 'os_version': '27', 'device': 'iPad 10th', 'realMobile': True}, {'os': 'ios', 'os_version': '26', 'device': 'iPad Air 5', 'realMobile': True}, {'os': 'ios', 'os_version': '26', 'device': 'iPad Pro 11 2025', 'realMobile': True},
        {'os': 'ios', 'os_version': '26', 'device': 'iPhone 17', 'realMobile': True}, {'os': 'ios', 'os_version': '18', 'device': 'iPad 9th', 'realMobile': True}]


class Api:
    def __init__(self, plan='Free Trial', sure=(), durum='passed', cihaz=IPAD, gunluk=b'AKE_MADDE|A1|GECTI|1 sn|', safari_sure=()): self.p, self.sure, self.durum, self.cihaz, self.gunluk, self.safari_sure, self.istek = plan, list(sure), durum, cihaz, gunluk, list(safari_sure), []
    def __call__(self, yol, govde=None, tur='', ham=False, sure=0):
        self.istek.append(yol)
        if yol == '/plan.json': return {'automate_plan': self.p} if self.p is not None else {}
        if yol == '/devices.json': return self.cihaz
        if yol.endswith('limit=100'): return [{'id': f'e{i}'} for i in range(len(self.safari_sure if '/xcuitest/' in yol else self.sure))]
        if '/builds/e' in yol: return {'duration': (self.safari_sure if '/xcuitest/' in yol else self.sure)[int(yol[-1])]}
        if yol.endswith('/xcuitest/v2/app'): self.uyg = govde; return {'app_url': 'bs://uygulama'}
        if yol.endswith('/xcuitest/v2/test-suite'): self.takim = govde; return {'test_suite_url': 'bs://takim'}
        if yol.endswith('/test-package'): self.paket = govde; return {'test_package_url': 'bs://1'}
        if yol.endswith('/build'): self.g = json.loads(govde); return {'build_id': 'b1'}
        if yol.endswith('/builds/b1'): return {'status': self.durum, 'duration': 300, 'devices': [{'sessions': [{'id': 's1'}]}]}
        if yol.endswith('/sessions/s1'): return {'testcases': {'data': [{'testcases': [{'status': self.durum, 'device_log': 'https://api.browserstack.com/g', 'instrumentation_log': 'https://api.browserstack.com/i', 'video': 'https://api.browserstack.com/v#t=0,5'}]}]}}
        if ham: return self.gunluk
        raise AssertionError(yol)


def sg(**k): a = Api(**k); return bs.BrowserStack(cagir=a, uyu=lambda s: None), a


class Ipad(unittest.TestCase):
    def kos(self, s, g=None, commit='c1', no=0, paket=None):
        self.t = tempfile.TemporaryDirectory(); k = pathlib.Path(self.t.name); ad = 'safari.zip' if no else 'paket.zip'
        if no: safari_paketi(k / 'paket.zip', icerik=('Release-iphoneos/Runner.app/Info.plist',))
        else: (k / 'paket.zip').write_bytes(b'zip')
        if no: safari_paketi(k / ad, icerik=('Debug-iphoneos/AkeBos.app/Info.plist', 'Debug-iphoneos/AkeSafari-Runner.app/Info.plist')) if paket is None else safari_paketi(k / ad, **paket)
        def goruntu(d): (d / 'kare-01.jpg').write_bytes(b'x')
        return kos.yurut(s, Defter('o/r', 'browserstack', commit, api=g or SahteGit(), simdi=Saat()), isler=[{**ipad.ISLER[no], 'paket': str(k / ad)}], kok=k / 'kanit', commit=commit, ozetle=lambda i, d: 0, goruntu=goruntu, onceki=lambda b: {'sonuc': 'GECTI'})
    def test_yalniz_gercek_ipad_secilir(self):
        s, _ = sg(); self.assertEqual(s.cihaz_sec('ipad')['model'], 'iPad Pro 11 2025-26'); self.assertIsNone(s.cihaz_sec('iphone'))
        self.assertIsNone(sg(cihaz=[IPAD[3]])[0].cihaz_sec('ipad')); self.assertIsNone(sg(cihaz=[{**IPAD[2], 'realMobile': False}])[0].cihaz_sec('ipad'))
    def test_plan_ucretsiz_degilse_ya_da_okunamazsa_hicbir_sey_baslamaz(self):
        for p in ('App Automate Pro', 'Device Cloud', '', None, 'Freelancer'):
            s, a = sg(plan=p); r = self.kos(s); self.assertEqual(r[0]['sonuc'], 'DURDU'); self.assertFalse([x for x in a.istek if x.endswith(('/build', '/test-package'))], p)
    def test_deneme_suresi_azalinca_durur(self):
        s, a = sg(sure=[1800, 1800]); self.assertEqual(self.kos(s)[0]['sonuc'], 'DURDU'); self.assertEqual(self.kos(sg(sure=[1800, 1700])[0])[0]['sonuc'], 'GECTI')
        self.assertEqual(self.kos(sg(sure=[None])[0])[0]['sonuc'], 'DURDU')
    def test_gecen_kosu_kanitiyla_yazilir(self):
        s, a = sg(); r = self.kos(s)[0]; self.assertEqual((r['sonuc'], r['tur'], r['cihaz'], r['matris']), ('GECTI', 'FIZIKSEL', 'iPad Pro 11 2025', 'b1')); self.assertEqual(a.g['devices'], ['iPad Pro 11 2025-26']); self.assertIn(b'zip', a.paket)
    def test_safari_xcuitest_ucundan_kosar(self):
        s, a = sg(gunluk=b'AKE_SAFARI|CIHAZ_SONUC gecti=80 kaldi=0'); r = self.kos(s, no=1)[0]
        self.assertEqual((r['sonuc'], r['is'], r['cihaz'], r['matris']), ('GECTI', 'ipad-safari', 'iPad Pro 11 2025', 'b1'))
        self.assertEqual((a.g['app'], a.g['testSuite'], a.g['devices'], a.g['enableResultBundle']), ('bs://uygulama', 'bs://takim', ['iPad Pro 11 2025-26'], True))
        self.assertIn(b'Payload/Runner.app/Info.plist', a.uyg); self.assertNotIn(b'AkeBos', a.uyg); self.assertIn(b'AkeSafari-Runner.app/Info.plist', a.takim); self.assertNotIn(b'Debug-iphoneos', a.takim)
        self.assertFalse([x for x in a.istek if x.endswith('/test-package')])
    def test_eksik_safari_paketi_deneme_suresi_harcamaz(self):
        for p in (dict(hedef=None), dict(icerik=()), dict(), dict(icerik=('Debug-iphoneos/AkeBos.app/Info.plist', 'Debug-iphoneos/AkeSafari-Runner.app/PlugIns/AkeSafari.xctest.dSYM/Contents/Info.plist'))):   # üçüncü: test koşucusu (Runner) yok; dördüncü: imzalı paketin içinde hata ayıklama klasörü
            s, a = sg(); self.assertEqual(self.kos(s, no=1, paket=p)[0]['sonuc'], 'PAKET_UYGUN_DEGIL'); self.assertFalse([x for x in a.istek if x.endswith(('/build', '/app', '/test-suite'))])
    def test_deneme_suresi_iki_ucun_toplamidir(self):
        s, a = sg(sure=[1800], safari_sure=[1800]); self.assertEqual(s.dakika(), 60); self.assertEqual(self.kos(s)[0]['sonuc'], 'DURDU')
    def test_kalan_ya_da_hic_calismayan_kosu_gecti_sayilmaz(self):
        for k in (dict(durum='failed'), dict(durum='timedout'), dict(gunluk=b'bos')): self.assertEqual(self.kos(sg(**k)[0])[0]['sonuc'], 'KALDI')
    def test_ayni_commit_yeniden_kosmaz(self):
        g = SahteGit(); self.kos(sg()[0], g); s, a = sg(); self.kos(s, g); self.assertFalse([x for x in a.istek if x.endswith('/build')])
    def test_firebase_kotasina_dokunmaz(self):
        g = SahteGit(); self.kos(sg()[0], g); self.assertTrue(all('/browserstack/' in r for r in g.ref))
    def test_prova_hicbir_sey_baslatmaz(self):
        s, a = sg(); m, t = ipad.prova(s); self.assertTrue(t); self.assertFalse([x for x in a.istek if x.endswith(('/build', '/test-package'))]); self.assertFalse(ipad.prova(sg(plan='Pro')[0])[1])
    def test_kimlik_yoksa_durur_ve_yalniz_browserstacke_gider(self):
        for x in ('BROWSERSTACK_KULLANICI', 'BROWSERSTACK_ANAHTAR'): os.environ.pop(x, None)
        with self.assertRaisesRegex(Durdu, 'BAĞLI DEĞİL'): bs.cagir('/plan.json')
        with self.assertRaisesRegex(Durdu, 'beklenmeyen adres'): bs.cagir('https://ornek.com/x')
        r = urllib.request.Request('https://api.browserstack.com/v', headers={'Authorization': 'Basic x'})
        y = bs.Yonlendirme().redirect_request(r, None, 302, '', {}, 'https://depo.ornek.com/v'); self.assertNotIn('Authorization', y.headers)


if __name__ == '__main__': unittest.main()
