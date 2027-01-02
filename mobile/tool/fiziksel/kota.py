"""Günlük fiziksel koşu defteri. Her koşudan ÖNCE GitHub'da bir etiket (refs/tags/fiziksel-kota/<sağlayıcı>/<UTC gün>-<n>) açılır.
Etiket açmak atomiktir: aynı sırayı iki iş alamaz (paralel iş, yeniden çalıştırma, başka PR fark etmez). Yer ayrılmışsa koşu başlamasa bile harcanmış sayılır.
Sıfırlanma saati resmi belgede yazmadığından "gün" son 24 saattir: hangi saat dilimi kullanılırsa kullanılsın takvim gününde sınır aşılmaz.
Defter ya da sağlayıcının kendi sayacı okunamıyorsa koşu başlatılmaz."""
import datetime as dt, json, subprocess

GUNLUK = 5


class Durdu(Exception):
    """Koşu başlatılmadan durulması gereken durum."""


class KotaDoldu(Durdu):
    """Günlük ücretsiz koşu hakkı bitti."""


def gh(*a, girdi=None):
    r = subprocess.run(['gh', 'api', *a, *(['--input', '-'] if girdi is not None else [])], input=json.dumps(girdi) if girdi is not None else None, capture_output=True, text=True)
    if r.returncode:
        if 'HTTP 422' in r.stderr: raise FileExistsError(r.stderr[-300:])
        raise Durdu('koşu defteri okunamadı ya da yazılamadı: ' + r.stderr[-300:].strip())
    try: return json.loads(r.stdout)
    except ValueError: raise Durdu('koşu defteri yanıtı anlaşılamadı')


class Defter:
    def __init__(self, depo, saglayici, commit, api=gh, simdi=lambda: dt.datetime.now(dt.timezone.utc), sinir=GUNLUK):
        self.depo, self.ad, self.commit, self.api, self.simdi, self.sinir = depo, saglayici, commit, api, simdi, min(sinir, GUNLUK)

    def _yol(self, gun): return f'tags/fiziksel-kota/{self.ad}/{gun:%Y%m%d}-'

    def son24(self):
        """Son 24 saatte ayrılmış yerler: [(ad, zaman, bilgi)]"""
        return [x for x in self._oku(1) if self.simdi() - x[1] < dt.timedelta(hours=24)]

    def commit_kosulari(self, gun=21):
        """Bu commit için daha önce ayrılmış yerler: {iş: bilgi}. Ertesi gün kalan işler buradan bulunur."""
        return {b['is']: b for _, _, b in sorted(self._oku(gun), key=lambda x: x[1]) if b.get('commit') == self.commit and b.get('is')}

    def _oku(self, gun):
        s, simdi = [], self.simdi()
        for g in (simdi - dt.timedelta(days=i) for i in range(gun, -1, -1)):
            for r in self.api(f'repos/{self.depo}/git/matching-refs/{self._yol(g)}'):
                try:
                    if r['object']['type'] != 'tag': raise KeyError
                    e = self.api(f"repos/{self.depo}/git/tags/{r['object']['sha']}"); z = dt.datetime.fromisoformat(e['tagger']['date'].replace('Z', '+00:00')); b = json.loads(e['message'])
                except (KeyError, TypeError, ValueError): z, b = simdi, {}      # anlaşılamayan kayıt harcanmış sayılır
                s.append((r['ref'], z, b if isinstance(b, dict) else {}))
        return s

    def kalan(self, disaridan=0):
        """disaridan: sağlayıcının kendi sayacı (elle başlatılan koşular dahil). İkisinden büyüğü esas alınır."""
        if not isinstance(disaridan, int) or disaridan < 0: raise Durdu('sağlayıcının koşu sayısı okunamadı')
        return max(0, self.sinir - max(len(self.son24()), disaridan))

    def ayir(self, bilgi, sayac):
        for _ in range(self.sinir + 1):
            if self.kalan(sayac()) < 1: raise KotaDoldu(f'günlük {self.sinir} fiziksel koşu doldu; 24 saat sonra kaldığı yerden sürer')
            simdi = self.simdi(); gun = self._yol(simdi); dolu = {r['ref'] for r in self.api(f'repos/{self.depo}/git/matching-refs/{gun}')}
            n = next((i for i in range(1, self.sinir + 1) if f'refs/{gun}{i}' not in dolu), None)
            if n is None: raise KotaDoldu(f'günlük {self.sinir} fiziksel koşu doldu')
            t = self.api(f'repos/{self.depo}/git/tags', girdi={'tag': f'{gun[5:]}{n}', 'message': json.dumps(bilgi, ensure_ascii=False), 'object': self.commit, 'type': 'commit', 'tagger': {'name': 'cihaz-testi', 'email': 'cihaz-testi@users.noreply.github.com', 'date': simdi.strftime('%Y-%m-%dT%H:%M:%SZ')}})
            try: self.api(f'repos/{self.depo}/git/refs', girdi={'ref': f'refs/{gun}{n}', 'sha': t['sha']})
            except FileExistsError: continue                                   # yarışı başka iş kazandı: baştan say
            if len(self.son24()) > self.sinir: raise KotaDoldu('günlük sınır başka bir işle birlikte doldu; ayrılan yer harcanmış sayıldı, koşu başlatılmadı')
            return f'{gun[5:]}{n}'
        raise Durdu('koşu yeri ayrılamadı')
