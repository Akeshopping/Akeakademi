-- Web yayını 2027-01 · D1 geçişi. OTOMATİK ÇALIŞMAZ; canlıda yalnız ayrı onayla uygulanır (sıra: docs/yayin/web-2027-01-gecis.md).
-- Yalnız yeni tablo ve indeks ekler, onaylı eski soruların boş yeni sütunlarını kendi json kaydından doldurur. Satır silmez, dolu alanı değiştirmez.
-- İkinci kez çalıştırılabilir: ikinci koşuda hiçbir satır değişmez. ÖN KOŞUL: 1-on-kontrol.sql'deki dokuz sütun var olmalı; yoksa önce 1b-sutunlar.sql. Önce 2a-onay-defteri.sql çalışır.
-- Tablo tanımları koddakiyle birebir aynıdır (tests/yayin-gecis.test.mjs denetler).

-- 0001_hiz_siniri.sql
CREATE TABLE IF NOT EXISTS hiz ( anahtar TEXT PRIMARY KEY, pencere INTEGER NOT NULL, adet INTEGER NOT NULL, bitis INTEGER NOT NULL ) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS hiz_bitis ON hiz (bitis);

-- 0002_canli_acilis.sql
CREATE TABLE IF NOT EXISTS canli_acilis ( canli TEXT NOT NULL, kid TEXT NOT NULL, acilis INTEGER NOT NULL, PRIMARY KEY (canli, kid) ) WITHOUT ROWID;

-- 0005_lig_puan.sql
CREATE TABLE IF NOT EXISTS lig_puan ( kid TEXT NOT NULL, hafta TEXT NOT NULL, puan INTEGER NOT NULL, u INTEGER NOT NULL, PRIMARY KEY (kid, hafta) ) WITHOUT ROWID;

-- 0007_ai_sayac.sql
CREATE TABLE IF NOT EXISTS ai_sayac ( anahtar TEXT NOT NULL, donem TEXT NOT NULL, deger INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (anahtar, donem) ) WITHOUT ROWID;

-- 0008_guvenlik.sql
CREATE TABLE IF NOT EXISTS yonetici_2fa (kid TEXT PRIMARY KEY, sir TEXT NOT NULL, acik INTEGER NOT NULL DEFAULT 0, son_adim INTEGER NOT NULL DEFAULT 0, kurtarma TEXT NOT NULL DEFAULT '[]', tarih INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS yonetici_onay (hash TEXT PRIMARY KEY, kid TEXT NOT NULL, zaman INTEGER NOT NULL) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS guvenlik_olay (id INTEGER PRIMARY KEY, zaman INTEGER NOT NULL, tur TEXT NOT NULL, onem TEXT NOT NULL, kid TEXT, ip TEXT, ayrinti TEXT);
CREATE INDEX IF NOT EXISTS guvenlik_olay_zaman ON guvenlik_olay (zaman);

-- soru oturumları ve öğrenci bildirimleri (lib/soru-api.js › SEMA_SQL)
CREATE INDEX IF NOT EXISTS soru_h ON soru (h);
CREATE TABLE IF NOT EXISTS soru_oturum (id TEXT PRIMARY KEY, kid TEXT NOT NULL, mod TEXT NOT NULL, durum TEXT NOT NULL, olusturma INTEGER NOT NULL, sona_erme INTEGER NOT NULL, bitis INTEGER, adet INTEGER NOT NULL, kota_tur TEXT, kota_verilen INTEGER NOT NULL DEFAULT 0, istek TEXT NOT NULL, filtre TEXT, UNIQUE (kid, istek));
CREATE INDEX IF NOT EXISTS soru_oturum_kid ON soru_oturum (kid, durum, sona_erme);
CREATE TABLE IF NOT EXISTS ilerleme_olay (kid TEXT NOT NULL, oturum TEXT NOT NULL, soru_id TEXT NOT NULL, zaman INTEGER NOT NULL, PRIMARY KEY (kid, oturum, soru_id)) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS soru_oturum_soru (oturum TEXT NOT NULL, sira INTEGER NOT NULL, soru_id TEXT NOT NULL, secim INTEGER, cevap_zamani INTEGER, dogru INTEGER, PRIMARY KEY (oturum, sira), UNIQUE (oturum, soru_id));
CREATE INDEX IF NOT EXISTS soru_sec_belgeli_rk ON soru (rk) WHERE durum = 'onayli' AND kopya_of IS NULL AND govde IS NOT NULL AND a IS NOT NULL AND x IS NOT NULL AND onay IS NOT NULL;
CREATE INDEX IF NOT EXISTS soru_sec_belgeli_s_rk ON soru (s, rk) WHERE durum = 'onayli' AND kopya_of IS NULL AND govde IS NOT NULL AND a IS NOT NULL AND x IS NOT NULL AND onay IS NOT NULL;
CREATE INDEX IF NOT EXISTS soru_sec_belgeli_st_rk ON soru (s, t, rk) WHERE durum = 'onayli' AND kopya_of IS NULL AND govde IS NOT NULL AND a IS NOT NULL AND x IS NOT NULL AND onay IS NOT NULL;
CREATE TABLE IF NOT EXISTS web_bitis (oturum TEXT PRIMARY KEY, zaman INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS soru_rapor (kid TEXT NOT NULL, soru_id TEXT NOT NULL, neden TEXT NOT NULL, aciklama TEXT, tarih INTEGER NOT NULL, durum TEXT NOT NULL DEFAULT 'acik', PRIMARY KEY (kid, soru_id));

-- Onaylı eski sorular: gövde, cevap ve çözüm, satırın KENDİ json kaydından alınır. Yalnız biçimi sağlam (5 şık, 0-4 arası cevap, dolu çözüm) ve boş alanlı satırlar.
UPDATE soru SET kaynak = COALESCE(kaynak, 'ai'), rk = COALESCE(rk, abs(random()) % 2147483648),
  govde = COALESCE(govde, CASE WHEN trim(COALESCE(json_extract(json, '$.p'), '')) != ''
    THEN json_object('p', trim(json_extract(json, '$.p')), 'q', trim(json_extract(json, '$.q')), 'o', json((SELECT json_group_array(trim(j.value)) FROM json_each(soru.json, '$.o') j)))
    ELSE json_object('q', trim(json_extract(json, '$.q')), 'o', json((SELECT json_group_array(trim(j.value)) FROM json_each(soru.json, '$.o') j))) END),
  a = COALESCE(a, json_extract(json, '$.a')), x = COALESCE(x, json_extract(json, '$.x'))
WHERE durum = 'onayli' AND kopya_of IS NULL AND (govde IS NULL OR a IS NULL OR x IS NULL OR rk IS NULL OR kaynak IS NULL)
  AND CASE WHEN json_valid(json) THEN json_type(json, '$.q') = 'text' AND trim(json_extract(json, '$.q')) != '' AND json_type(json, '$.o') = 'array' AND json_array_length(json, '$.o') = 5
    AND json_type(json, '$.a') = 'integer' AND json_extract(json, '$.a') BETWEEN 0 AND 4 AND json_type(json, '$.x') = 'text' AND trim(json_extract(json, '$.x')) != '' ELSE 0 END;
