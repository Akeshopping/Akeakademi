-- Soru API'si ve karışık test 2027-01 · D1 geçişi. OTOMATİK ÇALIŞMAZ; canlıda yalnız ayrı onayla uygulanır (docs/yayin/karisik-2027-01.md). #143'ün geçişinden bağımsızdır.
-- Yalnız yeni tablo ve dizin ekler; var olan tabloya, sütuna ya da satıra dokunmaz. İkinci kez çalıştırılabilir. Tanımlar koddakiyle aynıdır (tests/karisik-gecis.test.mjs).
-- Soru API'si canlıda daha önce açıldıysa yalnız web_bitis ve soru_sec_onayli_* eklenir; öbürleri zaten vardır.

CREATE TABLE IF NOT EXISTS soru_oturum (id TEXT PRIMARY KEY, kid TEXT NOT NULL, mod TEXT NOT NULL, durum TEXT NOT NULL, olusturma INTEGER NOT NULL, sona_erme INTEGER NOT NULL, bitis INTEGER, adet INTEGER NOT NULL, kota_tur TEXT, kota_verilen INTEGER NOT NULL DEFAULT 0, istek TEXT NOT NULL, filtre TEXT, UNIQUE (kid, istek));
CREATE INDEX IF NOT EXISTS soru_oturum_kid ON soru_oturum (kid, durum, sona_erme);
CREATE TABLE IF NOT EXISTS ilerleme_olay (kid TEXT NOT NULL, oturum TEXT NOT NULL, soru_id TEXT NOT NULL, zaman INTEGER NOT NULL, PRIMARY KEY (kid, oturum, soru_id)) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS soru_oturum_soru (oturum TEXT NOT NULL, sira INTEGER NOT NULL, soru_id TEXT NOT NULL, secim INTEGER, cevap_zamani INTEGER, dogru INTEGER, PRIMARY KEY (oturum, sira), UNIQUE (oturum, soru_id));
CREATE INDEX IF NOT EXISTS soru_sec_onayli_rk ON soru (rk) WHERE durum = 'onayli' AND kopya_of IS NULL AND govde IS NOT NULL AND a IS NOT NULL AND x IS NOT NULL;
CREATE INDEX IF NOT EXISTS soru_sec_onayli_s_rk ON soru (s, rk) WHERE durum = 'onayli' AND kopya_of IS NULL AND govde IS NOT NULL AND a IS NOT NULL AND x IS NOT NULL;
CREATE INDEX IF NOT EXISTS soru_sec_onayli_st_rk ON soru (s, t, rk) WHERE durum = 'onayli' AND kopya_of IS NULL AND govde IS NOT NULL AND a IS NOT NULL AND x IS NOT NULL;
CREATE TABLE IF NOT EXISTS web_bitis (oturum TEXT PRIMARY KEY, zaman INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS soru_rapor (kid TEXT NOT NULL, soru_id TEXT NOT NULL, neden TEXT NOT NULL, aciklama TEXT, tarih INTEGER NOT NULL, durum TEXT NOT NULL DEFAULT 'acik', PRIMARY KEY (kid, soru_id));
CREATE TABLE IF NOT EXISTS net_kurtarma_neden (kid TEXT NOT NULL, oturum TEXT NOT NULL, ders TEXT NOT NULL, konu TEXT NOT NULL, neden TEXT NOT NULL, tarih INTEGER NOT NULL, PRIMARY KEY (kid, oturum, ders, konu));
CREATE TABLE IF NOT EXISTS net_kurtarma_gorev (id TEXT PRIMARY KEY, kid TEXT NOT NULL, ders TEXT NOT NULL, konu TEXT NOT NULL, gun TEXT NOT NULL, baslangic INTEGER NOT NULL, onceki_cevap INTEGER NOT NULL, onceki_dogru INTEGER NOT NULL, onceki_farkli INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS net_kurtarma_gorev_kid ON net_kurtarma_gorev (kid, baslangic);
CREATE INDEX IF NOT EXISTS soru_h ON soru (h);
