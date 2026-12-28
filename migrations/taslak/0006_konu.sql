-- TASLAK (UYGULANMADI) · Konu Anlatımı: ilerleme tablosu + özel içerik deposu. Önce Preview D1'de, eğitmen/sahip onayıyla; Production ayrı karar.
-- Bu dosya migrations/ klasöründe DEĞİL, migrations/taslak/ altındadır: göç çalıştırıcıları (wrangler d1 migrations) yalnız migrations/*.sql dosyalarını alır.
-- GERİ ALMA (yalnız Preview, YALNIZ üç tablo da BOŞSA — önce SELECT COUNT(*) ile doğrula, bkz. docs/konu-0006-preview-plani.md; doluysa DROP YOK): DROP TABLE konu_ilerleme; DROP TABLE konu_icerik_aktif; DROP TABLE konu_icerik;

CREATE TABLE IF NOT EXISTS konu_ilerleme (
  kid TEXT NOT NULL, konu TEXT NOT NULL, ilk_acilis INTEGER, skor INTEGER, toplam INTEGER, yanlis TEXT, bitis INTEGER, guncelleme INTEGER NOT NULL,
  PRIMARY KEY (kid, konu)) WITHOUT ROWID;

-- Özel içerik deposu: tam metin / cevap anahtarı / kontrol blokları YALNIZ burada (D1), herkese açık Git deposunda değil.
CREATE TABLE IF NOT EXISTS konu_icerik (
  id TEXT NOT NULL, surum INTEGER NOT NULL, icerik TEXT NOT NULL, sha256 TEXT NOT NULL, olusturma INTEGER NOT NULL, kim TEXT NOT NULL, not_ TEXT,
  -- ÜST VERİ (katalog ve erişim kararı bunlardan okunur; `icerik` sütunu katalog sorgularına girmez). Ekleme anında içerikten kopyalanır, okumada içerikle karşılaştırılır.
  ders TEXT NOT NULL, sinav TEXT NOT NULL, konu TEXT NOT NULL, alt_konu TEXT, sira INTEGER NOT NULL, durum TEXT NOT NULL, kazanim_durumu TEXT NOT NULL, guncelle2027 INTEGER NOT NULL DEFAULT 0, icerik_surum INTEGER,
  PRIMARY KEY (id, surum)) WITHOUT ROWID;
-- Etkin sürüm göstergesi: geri alma = bu satırı önceki sürüme çevirmek (içerik satırları silinmez, eklemeli).
CREATE TABLE IF NOT EXISTS konu_icerik_aktif (
  id TEXT PRIMARY KEY, surum INTEGER NOT NULL, guncelleme INTEGER NOT NULL) WITHOUT ROWID;
