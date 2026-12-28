-- AKE Akademi · arkadaş ligi · sunucuda hesaplanan haftalık puanın önbelleği
-- Yalnızca YENİ bir tablo ekler; mevcut tablolara ve eski xp satırlarına dokunmaz. Tekrar çalıştırılabilir (IF NOT EXISTS).
-- puan, cevap kayıtlarından her zaman yeniden üretilebilir; u = hesaplama anı (ms).
CREATE TABLE IF NOT EXISTS lig_puan (
  kid    TEXT NOT NULL,
  hafta  TEXT NOT NULL,
  puan   INTEGER NOT NULL,
  u      INTEGER NOT NULL,
  PRIMARY KEY (kid, hafta)
) WITHOUT ROWID;
