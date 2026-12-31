-- Güvenlik güncellemesi 2027-01 · D1 geçişi. OTOMATİK ÇALIŞMAZ; canlıda yalnız ayrı onayla uygulanır (docs/yayin/guvenlik-2027-01.md).
-- Yalnız en çok 6 yeni tablo ve 2 indeks ekler. Var olan hiçbir tabloya, sütuna ya da satıra dokunmaz; soru tablosu değişmez. İkinci kez çalıştırılabilir.

-- 0001_hiz_siniri.sql
CREATE TABLE IF NOT EXISTS hiz ( anahtar TEXT PRIMARY KEY, pencere INTEGER NOT NULL, adet INTEGER NOT NULL, bitis INTEGER NOT NULL ) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS hiz_bitis ON hiz (bitis);

-- 0002_canli_acilis.sql
CREATE TABLE IF NOT EXISTS canli_acilis ( canli TEXT NOT NULL, kid TEXT NOT NULL, acilis INTEGER NOT NULL, PRIMARY KEY (canli, kid) ) WITHOUT ROWID;

-- 0007_ai_sayac.sql
CREATE TABLE IF NOT EXISTS ai_sayac ( anahtar TEXT NOT NULL, donem TEXT NOT NULL, deger INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (anahtar, donem) ) WITHOUT ROWID;

-- 0008_guvenlik.sql
CREATE TABLE IF NOT EXISTS yonetici_2fa (kid TEXT PRIMARY KEY, sir TEXT NOT NULL, acik INTEGER NOT NULL DEFAULT 0, son_adim INTEGER NOT NULL DEFAULT 0, kurtarma TEXT NOT NULL DEFAULT '[]', tarih INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS yonetici_onay (hash TEXT PRIMARY KEY, kid TEXT NOT NULL, zaman INTEGER NOT NULL) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS guvenlik_olay (id INTEGER PRIMARY KEY, zaman INTEGER NOT NULL, tur TEXT NOT NULL, onem TEXT NOT NULL, kid TEXT, ip TEXT, ayrinti TEXT);
CREATE INDEX IF NOT EXISTS guvenlik_olay_zaman ON guvenlik_olay (zaman);
