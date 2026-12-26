"""Fiziksel cihaz sağlayıcısı arayüzü. Test paketi, kota defteri, kanıt ve özet sağlayıcıdan bağımsızdır; Firebase Test Lab kapanınca (30 Eylül 2027) yalnız bu arayüzü uygulayan yeni bir dosya eklenir."""
import datetime as dt
from kota import Durdu


class Saglayici:
    ad = ''
    kapanis = None                      # dt.date: bu tarihten sonra koşu başlatılmaz

    def __init__(self, ayar): self.ayar = ayar
    def acik_mi(self, bugun=None):
        if self.kapanis and (bugun or dt.date.today()) >= self.kapanis: raise Durdu(f'{self.ad} {self.kapanis:%d.%m.%Y} tarihinde kapandı; başka sağlayıcı seçilmeli (docs/cihaz-testleri.md)')
    def maliyet_denetimi(self): raise NotImplementedError      # ücret oluşabiliyorsa ya da bundan emin olunamıyorsa Durdu atar
    def son24_kosu(self): raise NotImplementedError            # sağlayıcının kendi kaydına göre son 24 saatteki cihaz koşusu (int); okunamıyorsa Durdu atar
    def cihaz_sec(self, grup): raise NotImplementedError       # {'model','ad','surum'} ya da None; YALNIZ fiziksel cihaz
    def katalog(self): return []                               # provada yazılacak ek bilgi: sağlayıcıdaki fiziksel cihazlar
    def paket_uygun(self, is_, cihaz): return None             # kota harcanmadan önce paket/sürüm uyumu; uygun değilse Durdu atar
    def kos(self, is_, cihaz, dizin): raise NotImplementedError   # {'matris','sonuc','adres'}; günlük ve görüntüleri dizin'e koyar
