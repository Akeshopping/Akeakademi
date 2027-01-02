"""Fiziksel koşu güvenceleri: python3 -m unittest discover -s mobile/tool/fiziksel   (ağ, gcloud ve gerçek hesap kullanmaz)"""
import base64, datetime as dt, json, pathlib, plistlib, sys, tempfile, threading, unittest, zipfile
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import kos
from firebase import Firebase
from kota import Defter, Durdu, KotaDoldu

ACIK = {'projectId': 'p1', 'billingAccountName': '', 'billingEnabled': False}


class SahteGit:
    def __init__(self): self.ref, self.tag, self.kilit, self.bozuk, self.n = {}, {}, threading.Lock(), None, 0
    def __call__(self, yol, girdi=None):
        if self.bozuk: raise Durdu(self.bozuk)
        with self.kilit:
            y = yol.split('/git/')[1]
            if y.startswith('matching-refs/'): return [{'ref': r, 'object': {'type': 'tag', 'sha': s}} for r, s in self.ref.items() if r.startswith('refs/' + y[14:])]
            if y.startswith('tags/'): return self.tag[y[5:]]
            if y == 'tags': self.n += 1; s = f's{self.n}'; self.tag[s] = {'tagger': girdi['tagger'], 'message': girdi['message']}; return {'sha': s}
            if girdi['ref'] in self.ref: raise FileExistsError('422')
            self.ref[girdi['ref']] = girdi['sha']; return {}


class Saat:
    def __init__(self, z='2026-12-24T20:00:00+00:00'): self.z = dt.datetime.fromisoformat(z)
    def __call__(self): return self.z
    def ileri(self, **k): self.z += dt.timedelta(**k)


class Kota(unittest.TestCase):
    def d(self, g, s, c='c1'): return Defter('o/r', 'firebase', c, api=g, simdi=s)
    def test_bes_kosudan_sonra_durur(self):
        g, s = SahteGit(), Saat(); d = self.d(g, s)
        for i in range(5): d.ayir({'is': str(i)}, lambda: 0)
        with self.assertRaises(KotaDoldu): d.ayir({'is': 'x'}, lambda: 0)
        self.assertEqual(len(g.ref), 5)
    def test_gece_yarisi_sinirlamayi_sifirlamaz(self):
        g, s = SahteGit(), Saat(); d = self.d(g, s)
        for i in range(5): d.ayir({}, lambda: 0)
        s.ileri(hours=5)                       # UTC'de ertesi gün
        with self.assertRaises(KotaDoldu): d.ayir({}, lambda: 0)
        s.ileri(hours=19, minutes=1); d.ayir({}, lambda: 0)
    def test_paralel_isler_birlikte_besi_asamaz(self):
        for _ in range(20):
            g, s, olan = SahteGit(), Saat(), []
            def calis(i):
                try: olan.append(self.d(g, s, f'c{i}').ayir({'is': str(i)}, lambda: 0))
                except Durdu: pass
            t = [threading.Thread(target=calis, args=(i,)) for i in range(12)]; [x.start() for x in t]; [x.join() for x in t]
            self.assertLessEqual(len(olan), 5); self.assertEqual(len(set(olan)), len(olan))
    def test_elle_baslatilan_kosular_da_sayilir(self):
        g, s = SahteGit(), Saat(); d = self.d(g, s); d.ayir({}, lambda: 4)
        with self.assertRaises(KotaDoldu): d.ayir({}, lambda: 5)
    def test_defter_ya_da_sayac_okunamazsa_durur(self):
        g, s = SahteGit(), Saat(); d = self.d(g, s)
        for kotu in (None, -1, '3'):
            with self.assertRaises(Durdu): d.ayir({}, lambda: kotu)
        g.bozuk = 'HTTP 500'
        with self.assertRaises(Durdu): d.ayir({}, lambda: 0)
        self.assertEqual(g.ref, {})
    def test_anlasilamayan_kayit_harcanmis_sayilir(self):
        g, s = SahteGit(), Saat(); d = self.d(g, s)
        for i in range(1, 6): g.ref[f'refs/tags/fiziksel-kota/firebase/20261224-{i}'] = 'b'
        g.tag['b'] = {'tagger': {'date': 'bozuk'}, 'message': '{'}
        with self.assertRaises(KotaDoldu): d.ayir({}, lambda: 0)
    def test_sinir_yukseltilemez(self): self.assertEqual(Defter('o/r', 'f', 'c', sinir=50).sinir, 5)


class Faturalandirma(unittest.TestCase):
    def fb(self, kod=0, cikti='', hata=''): return Firebase({'proje': 'p1'}, komut=lambda *a: (kod, cikti, hata))
    def test_yalniz_acikca_kapali_gecer(self): self.fb(cikti=json.dumps(ACIK)).maliyet_denetimi()
    def test_digerlerinin_hepsinde_durur(self):
        for ad, f in {'komut hatası': self.fb(1, '', 'PERMISSION_DENIED'), 'boş': self.fb(), 'bozuk': self.fb(cikti='<html>'), 'liste': self.fb(cikti='[]'), 'null': self.fb(cikti='null'), 'açık': self.fb(cikti=json.dumps({**ACIK, 'billingEnabled': True, 'billingAccountName': 'billingAccounts/1'})),
                      'alan yok': self.fb(cikti=json.dumps({k: v for k, v in ACIK.items() if k != 'billingEnabled'})), 'metin': self.fb(cikti=json.dumps({**ACIK, 'billingEnabled': 'false'})), 'hesap bağlı': self.fb(cikti=json.dumps({**ACIK, 'billingAccountName': 'billingAccounts/1'})), 'başka proje': self.fb(cikti=json.dumps({**ACIK, 'projectId': 'p2'}))}.items():
            with self.subTest(ad), self.assertRaises(Durdu): f.maliyet_denetimi()


def modeller():
    v = lambda *x: [{'versionId': i, 'deviceCapacity': 'DEVICE_CAPACITY_HIGH'} for i in x]
    return {'android': [dict(id='emu', name='Small Phone', form='VIRTUAL', formFactor='PHONE', supportedVersionIds=['36'], screenX=1080, screenY=2400, screenDensity=420, perVersionInfo=v('36')), dict(id='shiba', name='Pixel 8', form='PHYSICAL', formFactor='PHONE', supportedVersionIds=['34'], screenX=1080, screenY=2400, screenDensity=420, perVersionInfo=v('34')),
                        dict(id='tangorpro', name='Pixel Tablet', form='PHYSICAL', formFactor='TABLET', supportedVersionIds=['34'], screenX=1600, screenY=2560, screenDensity=320, perVersionInfo=v('34')), dict(id='felix', name='Pixel Fold', form='PHYSICAL', formFactor='PHONE', supportedVersionIds=['34'], screenX=2208, screenY=1840, screenDensity=420, perVersionInfo=v('34'))],
            'ios': [dict(id='iphone16pro', name='iPhone 16 Pro', supportedVersionIds=['18.0'], perVersionInfo=v('18.0')), dict(id='iphonese3', name='iPhone SE 3', supportedVersionIds=['16.6'], perVersionInfo=v('16.6'))]}


class Sahne:
    """Sahte gcloud: yalnız çağrıları kaydeder, istenen yanıtı verir."""
    def __init__(self, fatura=(0, json.dumps(ACIK), ''), kod=0, kanit=True, xcode=('26.5',), gunluk='AKE_MADDE|A1|GECTI|1|'): self.gunluk = gunluk; self.cagri, self.fatura, self.kod, self.kanit, self.xcode, self.sayi = [], fatura, kod, kanit, xcode, 0
    def komut(self, *a):
        self.cagri.append(a); m = modeller()
        if a[0] == 'billing': return self.fatura
        if a[:2] == ('auth', 'print-access-token'): return 0, 'x', ''
        if 'models' in a: return 0, json.dumps(m[a[2]]), ''
        if 'versions' in a: return 0, json.dumps([{'id': i, 'supportedXcodeVersionIds': list(self.xcode)} for i in ('18.0', '16.6')]), ''
        if a[0] == 'storage':
            d = pathlib.Path(a[-1])
            if self.kanit: (d / 'logcat').write_text(self.gunluk); (d / 'a.png').write_bytes(b'x')
            return 0, '', ''
        self.sayi += 1; return self.kod, '', f'Test [matrix-abc{self.sayi}] has been created\nstorage/browser/k/{self.sayi}/]'
    def baslayan(self): return [a for a in self.cagri if a[:2] == ('firebase', 'test') and a[3] == 'run']


def safari_paketi(yol, hedef='__TESTROOT__/Debug-iphoneos/AkeBos.app', icerik=('Debug-iphoneos/AkeBos.app/Info.plist',)):
    t = {'BlueprintName': 'AkeSafari', 'IsUITestBundle': True, **({'UITargetAppPath': hedef} if hedef else {})}
    with zipfile.ZipFile(yol, 'w') as z:
        z.writestr('AkeSafari_iphoneos-arm64.xctestrun', plistlib.dumps({'TestConfigurations': [{'TestTargets': [t]}], '__xctestrun_metadata__': {'FormatVersion': 2}}))
        for i in icerik: z.writestr(i, 'x')


class Ozet(unittest.TestCase):
    def test_liste_iki_kez_kosarsa_ilk_turda_kalan_madde_gizlenmez(self):
        import subprocess, sys
        d = pathlib.Path(tempfile.mkdtemp()) / 'k'; d.mkdir(); (d / 'logcat.txt').write_text('AKE_MADDE|B7|KALDI|Analiz|defter-q1 gelmedi\nAKE_MADDE|B2|GECTI|Yanlis|\nAKE_MADDE|B7|GECTI|Analiz|\n', encoding='utf-8')
        r = subprocess.run([sys.executable, str(pathlib.Path(__file__).resolve().parent.parent / 'cihaz_ozet.py'), str(d)], capture_output=True, text=True, cwd=pathlib.Path(__file__).resolve().parent.parent.parent)
        o = (d / 'ozet.md').read_text(encoding='utf-8'); self.assertRegex(o, r'\| B7 \|.*\| KALDI \|'); self.assertRegex(o, r'\| B2 \|.*\| GECTI \|'); self.assertEqual(r.returncode, 1)

class Bekleme(unittest.TestCase):
    def test_zaman_asiminda_matris_kimligi_kaybolmaz(self):
        import subprocess, firebase
        def asim(a, **k): self.sure = k['timeout']; raise subprocess.TimeoutExpired(a, k['timeout'], output=b'', stderr=b'Test [matrix-abc1] has been created')
        eski = firebase.subprocess.run; firebase.subprocess.run = asim
        try: r = Firebase({'proje': 'p1'}).kos({'ad': 't', 'tur': 'android', 'paket': 'a', 'test': 'b'}, {'model': 'm', 'surum': '1'}, pathlib.Path(tempfile.mkdtemp()))
        finally: firebase.subprocess.run = eski
        self.assertEqual((r['matris'], r['sonuc']), ('matrix-abc1', 'KALDI')); self.assertGreaterEqual(self.sure, 6600)
    def test_kurtarma_yeni_kosu_baslatmaz(self):
        c = []
        def komut(*a): c.append(a); return 0, 'anahtar', ''
        s = Firebase({'proje': 'p1'}, komut=komut, getir=lambda y, k: {'histories': [{'historyId': 'h'}]} if y.endswith('histories?pageSize=100') else {'executions': [{'testExecutionMatrixId': 'matrix-x', 'state': 'complete', 'creationTime': {'seconds': '4000000000'}}]}).kurtar('kova', 'tablet-1-1', pathlib.Path(tempfile.mkdtemp()))
        self.assertIn('matrix-x', s[0]); self.assertFalse([a for a in c if a[0] == 'firebase']); self.assertIn(('storage', 'cp', '-r', 'gs://kova/tablet-1-1/*'), [a[:4] for a in c])


class Yurutme(unittest.TestCase):
    def kur(self, sahne, commit='c' * 40, git=None, saat=None):
        import os; t = pathlib.Path(tempfile.mkdtemp()); self.addCleanup(os.chdir, os.getcwd()); os.chdir(t)
        for p in ('cihaz-apk/app-debug.apk', 'cihaz-ios/paket.zip', 'cihaz-ios/safari.zip'): (t / p).parent.mkdir(exist_ok=True); (t / p).write_text('x')
        safari_paketi(t / 'cihaz-ios/safari.zip')
        (t / 'cihaz-ios/xcode.txt').write_text('26.5\n'); g, s = git or SahteGit(), saat or Saat()
        sg = Firebase({'proje': 'p1'}, komut=sahne.komut, getir=lambda *a: {}, simdi=s)
        return g, s, lambda **k: kos.yurut(sg, Defter('o/r', 'firebase', commit, api=g, simdi=s), kok=t / 'kanit', commit=commit, ozetle=k.pop('ozetle', lambda *a: 0), goruntu=lambda d: None, bugun=dt.date(2026, 12, 24), onceki=k.pop('onceki', lambda b: {'sonuc': 'GECTI'}))
    def test_bir_gunde_bes_kosu_kalani_ertesi_gun(self):
        S = Sahne(); g, s, y = self.kur(S); r = y(); self.assertEqual([x['sonuc'] for x in r], ['GECTI'] * 5 + ['KOTA'] * 4); self.assertEqual(len(S.baslayan()), 5)
        y(); self.assertEqual(len(S.baslayan()), 5, 'yeniden çalıştırma kota aşmaz, koşuyu yinelemez')
        s.ileri(hours=25); r = y(); self.assertEqual(len(S.baslayan()), 7); self.assertEqual([x['sonuc'] for x in r], ['GECTI'] * 7 + ['CIHAZ_YOK'] * 2, 'iPad katalogda yok: iPhone sonucu yerine geçmez')
    def test_yalniz_fiziksel_cihaz_ve_kanit_alanlari(self):
        S = Sahne(); r = self.kur(S)[2](); modeller = [next(x for x in a if x.startswith('model=')).split(',')[0] for a in S.baslayan()]
        self.assertEqual(modeller, ['model=shiba', 'model=iphone16pro', 'model=tangorpro', 'model=iphonese3', 'model=felix'])
        for x in r[:5]: self.assertTrue(x['matris'].startswith('matrix-') and x['cihaz'] and x['isletim_sistemi'] and x['commit'] and x['tur'] == 'FIZIKSEL')
        for a in S.baslayan(): self.assertEqual(a[a.index('--num-flaky-test-attempts') + 1], '0')
    def test_faturalandirma_okunamazsa_hicbir_kosu_baslamaz(self):
        for f in ((1, '', 'yetki yok'), (0, '', ''), (0, json.dumps({**ACIK, 'billingEnabled': True}), '')):
            S = Sahne(fatura=f); g, _, y = self.kur(S); r = y(); self.assertEqual({x['sonuc'] for x in r}, {'DURDU'}); self.assertEqual((S.baslayan(), g.ref), ([], {}))
    def test_kosular_arasinda_faturalandirma_acilirsa_kalan_durur(self):
        S = Sahne(); y = self.kur(S)[2]
        def oz(*a): S.fatura = (0, json.dumps({**ACIK, 'billingEnabled': True}), ''); return 0
        r = y(ozetle=oz); self.assertEqual([x['sonuc'] for x in r], ['GECTI'] + ['DURDU'] * 8); self.assertEqual(len(S.baslayan()), 1)
    def test_kapanistan_sonra_baslamaz(self):
        with self.assertRaises(Durdu): Firebase({'proje': 'p1'}).acik_mi(dt.date(2027, 9, 30))
        Firebase({'proje': 'p1'}).acik_mi(dt.date(2027, 9, 29))
    def test_eksik_kanit_ya_da_kalan_test_gecti_sayilmaz(self):
        r = self.kur(Sahne(kanit=False))[2](); self.assertEqual([x['sonuc'] for x in r[:3]], ['KALDI', 'KALDI', 'ALTYAPI']); self.assertIn('ekran görüntüsü', r[0]['eksik_kanit'])
        self.assertEqual({x['sonuc'] for x in self.kur(Sahne())[2](ozetle=lambda *a: 1)[:5]}, {'KALDI'}); self.assertEqual({x['sonuc'] for x in self.kur(Sahne(kod=1))[2]()[:5]}, {'KALDI'})
    def test_ios_goruntusu_sonuc_paketinden_cikar_ve_paketler_kanita_girmez(self):
        import shutil, subprocess; t = pathlib.Path(tempfile.mkdtemp()); v = t / 'x/T.xcresult/Data'; v.mkdir(parents=True); png = b'\x89PNG\r\n\x1a\n' + b'0' * 50
        (v / 'data.0~a').write_bytes(png + b'AKE_AD|A1-ana'); (v / 'data.0~b').write_bytes(b'metin')
        if shutil.which('zstd'): (v / 'data.0~c').write_bytes(subprocess.run(['zstd', '-cq'], input=png + b'AKE_AD|B1-profil', capture_output=True, check=True).stdout)
        kos.goruntu_cikar(t); self.assertEqual(sorted(f.name for f in (t / 'ekran').iterdir()), ['A1-ana.png'] + (['B1-profil.png'] if shutil.which('zstd') else []))
        d = t / 'k'; (d / 'y').mkdir(parents=True); (d / 'y/app-debug.apk').write_text('x'); (d / 'y/paket.zip').write_text('x'); (d / 'y/kalsin.txt').write_text('x')
        Firebase({'proje': 'p1'}, komut=lambda *a: (0, '', 'storage/browser/k/1/]')).kos({'ad': 'i', 'tur': 'ios', 'paket': 'p', 'xcode': '1'}, {'model': 'm', 'surum': '1'}, d); self.assertEqual([f.name for f in (d / 'y').iterdir()], ['kalsin.txt'])
    def test_paket_hic_calismazsa_ayni_turun_kalani_kota_harcamaz(self):
        S = Sahne(gunluk='INSTALL_FAILED'); g, _, y = self.kur(S); r = y(); self.assertEqual([x['sonuc'] for x in r], ['KALDI', 'KALDI'] + ['ALTYAPI'] * 7); self.assertEqual(len(g.ref), 2)
    def test_hedef_uygulamasi_olmayan_safari_paketi_kota_harcamaz(self):
        # Gerçek koşu 51860152399, matrix-mapm1itbfe9ca: MALFORMED_XC_TEST_ZIP, "Key 'UITargetAppPath' not in dictionary"; bir hak boşa gitti
        for eksik in ({'hedef': None}, {'icerik': ()}):
            S = Sahne(); g, _, y = self.kur(S); safari_paketi('cihaz-ios/safari.zip', **eksik); r = y()
            self.assertEqual([x['sonuc'] for x in r], ['GECTI', 'GECTI', 'GECTI', 'PAKET_UYGUN_DEGIL', 'GECTI', 'GECTI', 'PAKET_UYGUN_DEGIL', 'CIHAZ_YOK', 'CIHAZ_YOK']); self.assertEqual(len(g.ref), 5)
    def test_desteklenmeyen_xcode_kota_harcamaz(self):
        S = Sahne(xcode=('15.0',)); g, _, y = self.kur(S); r = y(); self.assertEqual([x['sonuc'] for x in r], ['GECTI', 'PAKET_UYGUN_DEGIL', 'GECTI', 'PAKET_UYGUN_DEGIL', 'GECTI', 'PAKET_UYGUN_DEGIL', 'PAKET_UYGUN_DEGIL', 'CIHAZ_YOK', 'CIHAZ_YOK']); self.assertEqual(len(g.ref), 3)
    def test_onceki_sonuc_kanittan_okunur(self):
        import os; os.environ['GITHUB_REPOSITORY'] = 'o/r'; b = {'is': 'telefon', 'commit': 'c' * 40, 'kosu': '7', 'deneme': '1'}
        api = lambda y: {'content': base64.b64encode(json.dumps([{'is': 'telefon', 'sonuc': 'KALDI', 'matris': 'matrix-a'}]).encode()).decode()}
        self.assertEqual(kos.onceki_sonuc(b, api)['sonuc'], 'KALDI')
        def yok(y): raise Durdu('404')
        self.assertEqual(kos.onceki_sonuc(b, yok)['sonuc'], 'ONCEKI_BILINMIYOR')


    def test_prova_hicbir_kosu_baslatmaz_ve_kota_harcamaz(self):
        S = Sahne(); g, s, _ = self.kur(S); sg = Firebase({'proje': 'p1'}, komut=S.komut, getir=lambda *a: {}, simdi=s)
        l, tamam = kos.prova(sg, Defter('o/r', 'firebase', 'c', api=g, simdi=s), bugun=dt.date(2026, 12, 24)); self.assertTrue(tamam, l); self.assertEqual((S.baslayan(), g.ref), ([], {})); self.assertIn('Xcode: 26.5', ' '.join(l))
        S.fatura = (1, '', 'yok'); self.assertFalse(kos.prova(sg, Defter('o/r', 'firebase', 'c', api=g, simdi=s), bugun=dt.date(2026, 12, 24))[1])


class Kurulum(unittest.TestCase):
    """firebase_kur.sh ve firebase_kaldir.sh, sahte gcloud ile: yetki yalnız bütün denetimler geçerse verilir."""
    def kos(self, betik='firebase_kur.sh', cevap='EVET', proje='ake-cihaz-1', **o):
        import os, subprocess; t = pathlib.Path(tempfile.mkdtemp()); g = t / 'gcloud'
        yeni = dt.datetime.now(dt.timezone.utc).strftime('%Y-%m-%dT%H:%M:%S.000Z')
        g.write_text(f"""#!/usr/bin/env bash
echo "$*" >> {t}/cagri
case "$*" in
 "billing projects describe"*) {o.get('fatura', 'echo False,')};;
 "projects describe"*) echo "77,{o.get('acilis', yeni)}";;
 "iam service-accounts keys list"*) echo -n "{o.get('anahtar', '')}";;
 "iam service-accounts describe"*disabled*|"iam workload-identity-pools providers describe"*disabled*) echo True;;
 "projects get-iam-policy"*) echo -n "{o.get('rol', '')}";;
 "services enable"*) {o.get('hizmet', 'true')};;
esac
"""); g.chmod(0o755)
        r = subprocess.run(['bash', str(pathlib.Path(__file__).parent / betik), proje], input=cevap + '\n', capture_output=True, text=True, env={**os.environ, 'PATH': f"{t}:{os.environ['PATH']}", 'BEKLE': '0'})
        return r, (t / 'cagri').read_text() if (t / 'cagri').exists() else ''
    def test_basarili_kurulum(self):
        r, c = self.kos(); self.assertEqual(r.returncode, 0, r.stdout + r.stderr); j = json.loads(r.stdout.strip().splitlines()[-1]); self.assertEqual((j['saglayici'], j['proje'], j['hizmet_hesabi']), ('firebase', 'ake-cihaz-1', 'cihaz-testi@ake-cihaz-1.iam.gserviceaccount.com'))
        self.assertIn('--role roles/editor', c); self.assertRegex(c, r'request\.time < timestamp\("20\d\d-'); self.assertIn("assertion.actor_id == '342397059'", c); self.assertNotIn('keys create', c); self.assertNotIn('billing projects link', c); self.assertGreaterEqual(c.count('billing projects describe'), 3)
    def test_supheli_her_durumda_yetki_verilmez(self):
        for ad, o in {'faturalandırma açık': dict(fatura='echo True,billingAccounts/1'), 'okunamıyor': dict(fatura='exit 1'), 'boş yanıt': dict(fatura='true'), 'hesap bağlı': dict(fatura='echo False,billingAccounts/1'), 'eski proje': dict(acilis='2025-01-01T00:00:00Z'), 'ödeme isteyen hizmet': dict(hizmet='exit 1'), 'onay yok': dict(cevap='hayır'), 'geçersiz kimlik': dict(proje='A;x')}.items():
            with self.subTest(ad): r, c = self.kos(**o); self.assertNotEqual(r.returncode, 0); self.assertNotIn('add-iam-policy-binding', c)
    def test_kalici_anahtar_varsa_tamam_demez(self): r, _ = self.kos(anahtar='k1'); self.assertNotEqual(r.returncode, 0); self.assertNotIn('TAMAM.', r.stdout)
    def test_kaldirma(self):
        r, c = self.kos('firebase_kaldir.sh', fatura='echo False'); self.assertEqual(r.returncode, 0, r.stdout + r.stderr); self.assertIn('TAMAM', r.stdout); self.assertLess(c.index('--disabled'), c.index('remove-iam-policy-binding')); self.assertNotIn('delete', c)
        self.assertEqual(self.kos('firebase_kaldir.sh', fatura='echo False', rol='roles/editor')[0].returncode, 1); self.assertNotIn('remove-iam', self.kos('firebase_kaldir.sh', cevap='h')[1])


class Sayac(unittest.TestCase):
    def test_test_lab_kaydindan_sayar(self):
        s = Saat(); z = int(s().timestamp())
        def getir(adres, _):
            if '/steps' in adres: return {'steps': [{}, {}]} if '/e1/' in adres else {}
            if '/executions' in adres: return {'executions': [{'executionId': 'e1', 'creationTime': {'seconds': str(z - 60)}}, {'executionId': 'e2', 'creationTime': {'seconds': str(z - 90000)}}, {'executionId': 'e3'}]}
            return {'histories': [{'historyId': 'h'}]}
        self.assertEqual(Firebase({'proje': 'p1'}, komut=lambda *a: (0, 'x', ''), getir=getir, simdi=s).son24_kosu(), 3)
        with self.assertRaises(Durdu): Firebase({'proje': 'p1'}, komut=lambda *a: (1, '', 'x'), simdi=s).son24_kosu()


class Ayar(unittest.TestCase):
    def test_baglanti_yoksa_basari_yazilmaz(self):
        import os; t = pathlib.Path(tempfile.mkdtemp()); self.addCleanup(os.chdir, os.getcwd()); os.chdir(t); (t / 'cihaz_paketi').mkdir(); (t / 'cihaz_paketi/fiziksel.json').write_text('{"saglayici": ""}')
        self.assertEqual(kos.main('kos'), 1); r = json.loads((t / 'kanit-cihaz/fiziksel.json').read_text()); self.assertEqual({x['sonuc'] for x in r}, {'DURDU'}); self.assertEqual(len(r), 9)


class IsSecimi(unittest.TestCase):
    def test_secim_ve_sira(self):
        self.assertEqual([i['ad'] for i in kos.is_sec('iphone, telefon')], ['iphone', 'telefon'])
        self.assertEqual([i['paket'] for i in kos.is_sec('tablet-olcum')], ['cihaz-apk-olcum/app-debug.apk'])
        self.assertNotIn('tablet-olcum', [i['ad'] for i in kos.ISLER])
        y = kos.is_sec('tablet-yayin')[0]; self.assertEqual((y['paket'], y['grup'], y.get('olcum')), ('cihaz-apk-yayin/app-debug.apk', 'tablet', None))   # tam liste: ölçüm kaydı değil, madde tablosu beklenir
        self.assertNotIn('tablet-yayin', [i['ad'] for i in kos.ISLER])
        self.assertIs(kos.is_sec(''), kos.ISLER)
        self.assertIs(kos.is_sec(None), kos.ISLER)
        with self.assertRaises(kos.Durdu): kos.is_sec('telefon,yok')


if __name__ == '__main__': unittest.main()
