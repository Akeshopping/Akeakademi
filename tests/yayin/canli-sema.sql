-- Canlı akeakademi-db'nin YAPISI (30 Aralık 2026, salt okunur). Yalnız tablo, dizin ve tetikleyici tanımı; satır, sayı ya da kişisel bilgi yoktur. Provada üçüncü başlangıcı kurar.
CREATE TABLE ayar (k TEXT PRIMARY KEY, v TEXT);
CREATE TABLE canli (id TEXT PRIMARY KEY, baslik TEXT, tur TEXT, baslangic INTEGER, sure INTEGER, adet INTEGER, sorular TEXT, secs TEXT, tarih INTEGER);
CREATE TABLE canli_acilis (   canli TEXT NOT NULL,   kid TEXT NOT NULL,   acilis INTEGER NOT NULL,   PRIMARY KEY (canli, kid) ) WITHOUT ROWID;
CREATE TABLE canli_sonuc (canli TEXT NOT NULL, kid TEXT NOT NULL, cevap TEXT, d INTEGER, y INTEGER, b INTEGER, net REAL, sure INTEGER, tarih INTEGER, PRIMARY KEY (canli, kid));
CREATE TABLE fabrika_ayar (k TEXT PRIMARY KEY, v TEXT);
CREATE TABLE fabrika_cagri (id TEXT PRIMARY KEY, is_id TEXT, tur TEXT, soru_id TEXT, surum INTEGER, model TEXT, giris INTEGER, cikis INTEGER, sure_ms INTEGER, hata TEXT, tarih INTEGER, gun TEXT);
CREATE TABLE fabrika_cevrimdisi (id TEXT PRIMARY KEY, soru_id TEXT NOT NULL, surum INTEGER, icerik_h TEXT NOT NULL, tam_h TEXT NOT NULL,
    a INTEGER NOT NULL, x TEXT NOT NULL, d INTEGER NOT NULL,
    kaynak TEXT NOT NULL CHECK (kaynak = 'claude_sohbet_cevrimdisi'), arac TEXT NOT NULL CHECK (length(trim(arac)) >= 3), kapsam TEXT NOT NULL,
    sonuc TEXT NOT NULL CHECK (sonuc IN ('gecti','revizyon','ret')), bulgular TEXT,
    model_denetimi TEXT NOT NULL DEFAULT 'yapilmadi' CHECK (model_denetimi = 'yapilmadi'),
    kayit INTEGER NOT NULL, kaydeden TEXT NOT NULL CHECK (length(trim(kaydeden)) >= 1));
CREATE TABLE fabrika_geri_cekme (
    id TEXT PRIMARY KEY, soru_id TEXT NOT NULL, once_durum TEXT NOT NULL, icerik_h TEXT, gerekce TEXT NOT NULL, kaydeden TEXT NOT NULL, kayit INTEGER NOT NULL);
CREATE TABLE fabrika_is (id TEXT PRIMARY KEY, tur TEXT, soru_id TEXT, pilot_id TEXT, ders TEXT, konu TEXT, durum TEXT, deneme INTEGER DEFAULT 0, azami INTEGER, kilit_bitis INTEGER, kilit_kimlik TEXT, sonraki INTEGER, hata TEXT, olusturma INTEGER, guncelleme INTEGER);
CREATE TABLE fabrika_not (id TEXT PRIMARY KEY, soru_id TEXT, tur TEXT, mesaj TEXT, durum TEXT, olusturan TEXT, olusturma INTEGER, kapatan TEXT, kapanis INTEGER, kapanis_notu TEXT);
CREATE TABLE fabrika_pilot (id TEXT PRIMARY KEY, hedef INTEGER, durum TEXT, ders TEXT, konu TEXT, baslangic INTEGER, bitis INTEGER);
CREATE TABLE fabrika_sahip_kabul (
    id TEXT PRIMARY KEY, soru_id TEXT NOT NULL, surum INTEGER NOT NULL,
    icerik_h TEXT NOT NULL, tam_h TEXT NOT NULL, a INTEGER NOT NULL, x TEXT NOT NULL, d INTEGER NOT NULL, t TEXT NOT NULL,
    kaydeden TEXT NOT NULL, aciklama TEXT NOT NULL, kayit INTEGER NOT NULL);
CREATE TABLE fabrika_soru (soru_id TEXT PRIMARY KEY, pilot_id TEXT, surum INTEGER, asama TEXT, model_durum TEXT, denetim_tam INTEGER DEFAULT 0, tekrar INTEGER DEFAULT 0, sayisal TEXT DEFAULT 'yapilmadi', denetim_json TEXT, olusturma INTEGER, guncelleme INTEGER, yayim_durum TEXT DEFAULT 'yok', yayim_kim TEXT, yayim_tarih INTEGER);
CREATE TABLE fabrika_surum (id TEXT PRIMARY KEY, soru_id TEXT NOT NULL, surum INTEGER NOT NULL, eski_json TEXT, yeni_json TEXT NOT NULL, neden TEXT NOT NULL CHECK (length(trim(neden)) >= 5), kaydeden TEXT NOT NULL, kayit INTEGER NOT NULL);
CREATE TABLE fabrika_uzman (id TEXT PRIMARY KEY, soru_id TEXT NOT NULL, surum INTEGER, icerik_h TEXT,
    karar TEXT NOT NULL CHECK (karar IN ('kabul','red')), uzman_ad TEXT NOT NULL CHECK (length(trim(uzman_ad)) >= 2), brans TEXT NOT NULL CHECK (length(trim(brans)) >= 1),
    gerekce TEXT NOT NULL CHECK (length(trim(gerekce)) >= 1), tarih INTEGER NOT NULL CHECK (tarih > 0), kayit INTEGER NOT NULL, kaydeden TEXT NOT NULL CHECK (length(trim(kaydeden)) >= 1));
CREATE TABLE fabrika_uzman_baglam (uzman_id TEXT PRIMARY KEY, soru_id TEXT NOT NULL, icerik_h TEXT NOT NULL, tam_h TEXT NOT NULL, a INTEGER NOT NULL, x TEXT NOT NULL, d INTEGER NOT NULL, kayit INTEGER NOT NULL);
CREATE TABLE fabrika_yeniden_yayim (
    id TEXT PRIMARY KEY, soru_id TEXT NOT NULL, geri_cekme_id TEXT NOT NULL, icerik_h TEXT NOT NULL, gerekce TEXT NOT NULL, kaydeden TEXT NOT NULL, kayit INTEGER NOT NULL);
CREATE TABLE gider (gun TEXT NOT NULL, kaynak TEXT NOT NULL, model TEXT NOT NULL, adet INTEGER DEFAULT 0, giris INTEGER DEFAULT 0, cikis INTEGER DEFAULT 0, PRIMARY KEY (gun, kaynak, model));
CREATE TABLE giris (eposta TEXT PRIMARY KEY, hash TEXT, bitis INTEGER, deneme INTEGER, son_gonderim INTEGER, pencere INTEGER, sayac INTEGER);
CREATE TABLE hata (anahtar TEXT PRIMARY KEY, mesaj TEXT, kaynak TEXT, sayfa TEXT, cihaz TEXT, sayi INTEGER, ilk INTEGER, son INTEGER);
CREATE TABLE hiz (   anahtar TEXT PRIMARY KEY,   pencere INTEGER NOT NULL,   adet INTEGER NOT NULL,   bitis INTEGER NOT NULL ) WITHOUT ROWID;
CREATE TABLE kod (anahtar TEXT PRIMARY KEY, kid TEXT, plan TEXT, bitis TEXT, tarih INTEGER, siparis TEXT);
CREATE TABLE kullanici (id TEXT PRIMARY KEY, eposta TEXT UNIQUE, ad TEXT, google TEXT UNIQUE, olusturma INTEGER, son INTEGER);
CREATE TABLE kullanim (kid TEXT NOT NULL, ay TEXT NOT NULL, mesaj INTEGER DEFAULT 0, guclu INTEGER DEFAULT 0, PRIMARY KEY (kid, ay));
CREATE TABLE lig (id TEXT PRIMARY KEY, ad TEXT, sahip TEXT, kod TEXT UNIQUE, tarih INTEGER);
CREATE TABLE lig_uye (lig TEXT NOT NULL, kid TEXT NOT NULL, takma TEXT, tarih INTEGER, PRIMARY KEY (lig, kid));
CREATE TABLE nabiz (id TEXT PRIMARY KEY, t INTEGER);
CREATE TABLE oturum (hash TEXT PRIMARY KEY, kid TEXT NOT NULL, bitis INTEGER NOT NULL);
CREATE TABLE ozet (kid TEXT PRIMARY KEY, json TEXT, u INTEGER);
CREATE TABLE push (endpoint TEXT PRIMARY KEY, kid TEXT, p256dh TEXT, auth TEXT, slots TEXT, tarih INTEGER);
CREATE TABLE sinif (id TEXT PRIMARY KEY, ad TEXT, ogretmen TEXT, kod TEXT UNIQUE, tarih INTEGER);
CREATE TABLE sinif_uye (sinif TEXT NOT NULL, kid TEXT NOT NULL, tarih INTEGER, PRIMARY KEY (sinif, kid));
CREATE TABLE siparis (id TEXT PRIMARY KEY, eposta TEXT, ad TEXT, paket TEXT, anahtar TEXT, tutar TEXT, tarih INTEGER, durum TEXT, ham TEXT);
CREATE TABLE soru (id TEXT PRIMARY KEY, s TEXT, t TEXT, d INTEGER, json TEXT, durum TEXT, tarih INTEGER, karar INTEGER, kaynak TEXT, rk INTEGER, h TEXT, govde TEXT, a INTEGER, x TEXT, grup TEXT, kopya_of TEXT);
CREATE TABLE takma (kid TEXT PRIMARY KEY, ad TEXT);
CREATE TABLE ucretsiz (kid TEXT NOT NULL, donem TEXT NOT NULL, tur TEXT NOT NULL, adet INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (kid, donem, tur));
CREATE TABLE ucretsiz_kimlik (kimlik TEXT NOT NULL, donem TEXT NOT NULL, tur TEXT NOT NULL, adet INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (kimlik, donem, tur));
CREATE TABLE veri (kid TEXT NOT NULL, alan TEXT NOT NULL, json TEXT NOT NULL, u INTEGER, PRIMARY KEY (kid, alan));
CREATE TABLE xp (kid TEXT NOT NULL, hafta TEXT NOT NULL, xp INTEGER DEFAULT 0, gun TEXT, gunxp INTEGER DEFAULT 0, PRIMARY KEY (kid, hafta));
CREATE INDEX canli_bas ON canli (baslangic);
CREATE INDEX canli_sonuc_net ON canli_sonuc (canli, net);
CREATE INDEX fabrika_cagri_gun ON fabrika_cagri (gun);
CREATE INDEX fabrika_cevrimdisi_soru ON fabrika_cevrimdisi (soru_id, kayit);
CREATE INDEX fabrika_is_durum ON fabrika_is (durum, sonraki);
CREATE INDEX fabrika_not_soru ON fabrika_not (soru_id, durum);
CREATE INDEX fabrika_sahip_soru ON fabrika_sahip_kabul (soru_id, kayit);
CREATE INDEX fabrika_uzman_soru ON fabrika_uzman (soru_id, karar);
CREATE INDEX hiz_bitis ON hiz (bitis);
CREATE INDEX kod_kid ON kod (kid);
CREATE INDEX lig_uye_kid ON lig_uye (kid);
CREATE INDEX oturum_kid ON oturum (kid);
CREATE INDEX push_kid ON push (kid);
CREATE INDEX sinif_ogretmen ON sinif (ogretmen);
CREATE INDEX sinif_uye_kid ON sinif_uye (kid);
CREATE INDEX siparis_eposta ON siparis (eposta);
CREATE INDEX soru_durum ON soru (durum, karar);
CREATE INDEX soru_h ON soru (h);
CREATE TRIGGER fabrika_cevrimdisi_degistirme BEFORE UPDATE ON fabrika_cevrimdisi BEGIN SELECT RAISE(ABORT, 'fabrika_cevrimdisi_degistirilemez'); END;
CREATE TRIGGER fabrika_cevrimdisi_silme BEFORE DELETE ON fabrika_cevrimdisi BEGIN SELECT RAISE(ABORT, 'fabrika_cevrimdisi_degistirilemez'); END;
CREATE TRIGGER fabrika_geri_cekme_degistirme BEFORE UPDATE ON fabrika_geri_cekme BEGIN SELECT RAISE(ABORT, 'geri_cekme_degistirilemez'); END;
CREATE TRIGGER fabrika_geri_cekme_silme BEFORE DELETE ON fabrika_geri_cekme BEGIN SELECT RAISE(ABORT, 'geri_cekme_degistirilemez'); END;
CREATE TRIGGER fabrika_sahip_degistirme BEFORE UPDATE ON fabrika_sahip_kabul BEGIN SELECT RAISE(ABORT, 'sahip_kabulu_degistirilemez'); END;
CREATE TRIGGER fabrika_sahip_silme BEFORE DELETE ON fabrika_sahip_kabul BEGIN SELECT RAISE(ABORT, 'sahip_kabulu_degistirilemez'); END;
CREATE TRIGGER fabrika_surum_degistirme BEFORE UPDATE ON fabrika_surum BEGIN SELECT RAISE(ABORT, 'fabrika_surum_degistirilemez'); END;
CREATE TRIGGER fabrika_surum_silme BEFORE DELETE ON fabrika_surum BEGIN SELECT RAISE(ABORT, 'fabrika_surum_degistirilemez'); END;
CREATE TRIGGER fabrika_uzman_baglam_degistirme BEFORE UPDATE ON fabrika_uzman_baglam BEGIN SELECT RAISE(ABORT, 'fabrika_uzman_baglam_degistirilemez'); END;
CREATE TRIGGER fabrika_uzman_baglam_silme BEFORE DELETE ON fabrika_uzman_baglam BEGIN SELECT RAISE(ABORT, 'fabrika_uzman_baglam_degistirilemez'); END;
CREATE TRIGGER fabrika_uzman_degistirme BEFORE UPDATE ON fabrika_uzman BEGIN SELECT RAISE(ABORT, 'fabrika_uzman_degistirilemez'); END;
CREATE TRIGGER fabrika_uzman_silme BEFORE DELETE ON fabrika_uzman BEGIN SELECT RAISE(ABORT, 'fabrika_uzman_degistirilemez'); END;
CREATE TRIGGER fabrika_uzman_yayim_kapisi BEFORE UPDATE OF durum ON soru
      WHEN NEW.durum = 'onayli' AND OLD.durum != 'onayli'
        AND EXISTS (SELECT 1 FROM fabrika_soru f WHERE f.soru_id = NEW.id AND f.pilot_id IS NOT NULL)
        AND NOT ((EXISTS (SELECT 1 FROM fabrika_uzman u WHERE u.soru_id = NEW.id AND u.karar = 'kabul' AND u.icerik_h = NEW.h)
  AND NOT EXISTS (SELECT 1 FROM fabrika_uzman u WHERE u.soru_id = NEW.id AND u.karar = 'red')
  AND NOT EXISTS (SELECT 1 FROM fabrika_not n WHERE n.soru_id = NEW.id AND n.tur = 'uzman_bekliyor' AND n.durum = 'acik')) OR (EXISTS (SELECT 1 FROM fabrika_sahip_kabul k
  WHERE k.soru_id = NEW.id AND k.icerik_h = NEW.h AND k.a = NEW.a AND k.x = NEW.x AND k.d = NEW.d AND k.t = NEW.t)
  AND NOT EXISTS (SELECT 1 FROM fabrika_uzman u WHERE u.soru_id = NEW.id AND u.karar = 'red')
  AND NOT EXISTS (SELECT 1 FROM fabrika_not n WHERE n.soru_id = NEW.id AND n.tur = 'uzman_bekliyor' AND n.durum = 'acik')))
      BEGIN SELECT RAISE(ABORT, 'uzman_veya_sahip_kabulu_yok'); END;
CREATE TRIGGER fabrika_yeniden_yayim_degistirme BEFORE UPDATE ON fabrika_yeniden_yayim BEGIN SELECT RAISE(ABORT, 'yeniden_yayim_degistirilemez'); END;
CREATE TRIGGER fabrika_yeniden_yayim_silme BEFORE DELETE ON fabrika_yeniden_yayim BEGIN SELECT RAISE(ABORT, 'yeniden_yayim_degistirilemez'); END;
