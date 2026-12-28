-- AKE Security 2.0 · yönetici ikinci adımı ve güvenlik olay kaydı.
-- Uygulama aynı tabloları ilk kullanımda da kurar (lib/iki-adim.js, lib/olay.js); bu dosya elle/önceden kurmak içindir. Var olan hiçbir tabloya dokunmaz.
CREATE TABLE IF NOT EXISTS yonetici_2fa (kid TEXT PRIMARY KEY, sir TEXT NOT NULL, acik INTEGER NOT NULL DEFAULT 0, son_adim INTEGER NOT NULL DEFAULT 0, kurtarma TEXT NOT NULL DEFAULT '[]', tarih INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS yonetici_onay (hash TEXT PRIMARY KEY, kid TEXT NOT NULL, zaman INTEGER NOT NULL) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS guvenlik_olay (id INTEGER PRIMARY KEY, zaman INTEGER NOT NULL, tur TEXT NOT NULL, onem TEXT NOT NULL, kid TEXT, ip TEXT, ayrinti TEXT);
CREATE INDEX IF NOT EXISTS guvenlik_olay_zaman ON guvenlik_olay (zaman);
