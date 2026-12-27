"""GERÇEK iPad Safari'sinde site testi (BrowserStack Automate, WebDriver). Paket kurulmaz: cihazdaki Safari doğrudan açılır.
Neden App Automate/XCUITest değil: test koşucusu o uçta üç kez kurulamadı (f410c260, 468f7f85, 5513f566: App Install Failed). Sınanan sayfa ve beklentiler aynıdır (cihaz-testi/senaryolar.js).
Ücret güvencesi browserstack.py ile aynıdır ve bu ürünün KENDİ planından okunur: açıkça ücretsiz/deneme değilse oturum açılmaz."""
import base64, json, os, time
import browserstack
from browserstack import BrowserStack
from kota import Durdu

API, HUB = 'https://api.browserstack.com/automate', 'https://hub-cloud.browserstack.com/wd/hub/session'
OKU = "return [!!window.__CIHAZ, !!(window.__CIHAZ && __CIHAZ.bitti), (window.__CIHAZ && __CIHAZ.istek) || '', location.href]"


class SafariAutomate(BrowserStack):
    ad = 'browserstack-web'

    def __init__(self, ayar=None, cagir=browserstack.cagir, uyu=time.sleep, adres=None):
        super().__init__(ayar, cagir, uyu); self.adres = adres or os.environ.get('AKE_AG_ADRESI', '')

    def plan(self):
        p = self.cagir(API + '/plan.json'); ad = p.get('automate_plan') if isinstance(p, dict) else None
        if not isinstance(ad, str) or not ad.strip(): raise Durdu('Automate planı okunamadı, oturum açılmadı')
        return ad.strip()

    def _kosular(self):
        l = self.cagir(API + '/builds.json?limit=100')
        if not isinstance(l, list) or any(not isinstance(x, dict) or not isinstance(x.get('automation_build'), dict) for x in l): raise Durdu('Automate koşu listesi okunamadı')
        return [x['automation_build'] for x in l]

    def dakika(self):
        s = [b.get('duration') for b in self._kosular()]
        if any(not isinstance(x, (int, float)) for x in s): raise Durdu('Automate koşu süresi okunamadı')
        return sum(s) / 60

    def ipadler(self):
        l = self.cagir(API + '/browsers.json')
        if not isinstance(l, list): raise Durdu('Automate cihaz listesi okunamadı')
        return [{'device': d['device'], 'os_version': d['os_version']} for d in l if isinstance(d, dict) and str(d.get('device') or '').startswith('iPad') and str(d.get('os', '')).lower() == 'ios' and d.get('real_mobile') is True]

    def paket_uygun(self, is_, cihaz):
        if not self.adres.startswith('https://') or not self.adres.split('/')[2].endswith('.akeakademi-test.pages.dev'): raise Durdu('site adresi yalıtılmış test adresi değil; oturum açılmadı')

    def kos(self, is_, cihaz, dizin):
        no, adres, satir, metin, bitti = None, None, [], '', False
        wd = lambda y, g=None, m='POST', sure=120: self.cagir(f'{HUB}/{no}{y}' if no else HUB, json.dumps(g).encode() if g is not None else None, sure=sure, yontem=m).get('value')
        def yaz(s): satir.append(s); (dizin / 'safari.txt').write_text('\n'.join(satir) + '\n', encoding='utf-8')
        def resim(ad):
            try: (dizin / f'{ad}.png').write_bytes(base64.b64decode(wd('/screenshot', m='GET')))
            except (Durdu, TypeError, ValueError) as e: yaz(f'görüntü alınamadı ({ad}): {e}')
        def hareket(ad, *adimlar):
            for y, g in adimlar:
                try: wd(y, g)
                except Durdu as e: yaz(f'hareket yapılamadı ({ad}): {e}'); return
            yaz('hareket yapıldı: ' + ad)
        try:
            v = wd('', {'capabilities': {'alwaysMatch': {'browserName': 'safari', 'bstack:options': {'deviceName': cihaz['ad'], 'osVersion': cihaz['surum'], 'realMobile': 'true', 'projectName': 'ake-akademi', 'buildName': (os.environ.get('AKE_COMMIT') or 'yerel')[:8], 'sessionName': 'cihaz testi', 'video': 'true', 'networkLogs': 'false'}}}}, sure=400)
            no = v['sessionId']; adres = f'https://automate.browserstack.com/dashboard/v2/sessions/{no}'; c = v.get('capabilities') or {}
            yaz(f"oturum: {c.get('deviceName') or cihaz['ad']} · iOS {c.get('platformVersion') or cihaz['surum']} · {c.get('browserName')}")
            wd('/url', {'url': self.adres + '/cihaz-testi/?sn=40'}); yapilan, son = set(), 0
            for i in range(300):                                              # en çok 15 dakika
                self.uyu(3); var, bitti, istek, yer = wd('/execute/sync', {'script': OKU, 'args': []})
                if bitti: break
                if not var and i > 30: raise Durdu(f'test sayfası açılmadı; Safari\'nin adresi: {yer}')
                if istek and istek not in yapilan:
                    yapilan.add(istek)
                    if istek == 'yatay ve dikey': hareket(istek, ('/orientation', {'orientation': 'LANDSCAPE'})); self.uyu(2); resim('safari-yatay')
                    elif istek == 'arka plana alma': hareket(istek, ('/execute/sync', {'script': 'mobile: backgroundApp', 'args': [{'seconds': 6}]}))
                elif i % 15 == 5 and son < 8: resim(f'safari-{son}'); son += 1
            metin = wd('/execute/sync', {'script': "return (window.__CIHAZ && __CIHAZ.metin) || ''", 'args': []}) or ''
            resim('safari-sonuc'); ozet = next((x for x in metin.splitlines() if x.startswith('gecti=')), '')
            for x in metin.splitlines(): yaz('AKE_SAFARI|' + x)
            if bitti and ozet: yaz('AKE_SAFARI|CIHAZ_SONUC ' + ozet)
            return {'matris': no, 'sonuc': 'GECTI' if bitti and 'kaldi=0' in ozet else 'KALDI', 'adres': adres}
        except (Durdu, KeyError, TypeError, ValueError) as e:
            yaz(f'HATA {e}'); return {'matris': no, 'sonuc': 'KALDI', 'adres': adres}
        finally:
            if no:
                try: wd('', m='DELETE')
                except Durdu as e: yaz(f'oturum kapatılamadı: {e}')
                self.uyu(8)
                try: (dizin / 'syslog.txt').write_bytes(self.cagir(f'{API}/sessions/{no}/logs', ham=True))      # hizmetin kendi oturum günlüğü
                except Durdu as e: yaz(f'oturum günlüğü alınamadı: {e}')
