-- AKE Akademi · AI gider sınırı sayaçları (lib/ai-butce.js)
-- Yalnızca YENİ bir tablo ekler; mevcut tablolara ve verilere dokunmaz. Tekrar çalıştırılabilir (IF NOT EXISTS).
-- deger: harcama satırlarında mikro dolar, 'x:' satırlarında adet. Geçmiş ayların satırları kendiliğinden silinir.
CREATE TABLE IF NOT EXISTS ai_sayac (
  anahtar TEXT NOT NULL,
  donem   TEXT NOT NULL,
  deger   INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (anahtar, donem)
) WITHOUT ROWID;
