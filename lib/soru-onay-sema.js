// AKE Akademi · belgelenmiş eğitmen onayı · tablo ve tetikleyiciler (bağımlılıksız; kanonik şema kurulumu ve göç dosyası buradan beslenir)
// Kural: soru öğrenciye YALNIZ soru.onay dolu ise sunulur; soru.onay'ı dolduran tek şey, sorunun ŞU ANKİ içeriğiyle birebir aynı içeriğe verilmiş 'kabul' kaydıdır.
//  - Kayıt değiştirilemez ve silinemez. Yeni karar yeni satırdır; son karar geçerlidir.
//  - İçerik (gövde, cevap, çözüm, ders, konu, zorluk) değişirse onay kendiliğinden düşer.
//  - 'duzelt' ya da 'red' kararı soruyu aynı anda yayından çeker.
//  - soru.onay elle (doğrudan SQL ile) doldurulamaz: uyan kabul kaydı yoksa yazma reddedilir.
/* Öğrenciye sunulabilir soru. 'onayli' etiketi tek başına yetmez; belgelenmiş eğitmen onayı (onay) da dolu olmalıdır. */
export const UYGUN = "durum = 'onayli' AND kopya_of IS NULL AND govde IS NOT NULL AND a IS NOT NULL AND x IS NOT NULL AND onay IS NOT NULL";
const ALAN = ["s", "t", "d", "govde", "a", "x"];
export const AYNI = (k, q) => ALAN.map(c => `${k}.${c} IS ${q}.${c}`).join(" AND ");
const KABUL = q => `EXISTS (SELECT 1 FROM soru_onay k WHERE k.id = ${q}.onay AND k.soru_id = ${q}.id AND k.karar = 'kabul' AND ${AYNI("k", q)} AND NOT EXISTS (SELECT 1 FROM soru_onay z WHERE z.soru_id = k.soru_id AND z.rowid > k.rowid))`;
export const ONAY_SQL = [
  "CREATE TABLE IF NOT EXISTS soru_onay (id TEXT PRIMARY KEY, soru_id TEXT NOT NULL, surum TEXT NOT NULL, s TEXT NOT NULL, t TEXT NOT NULL, d INTEGER NOT NULL, govde TEXT NOT NULL, a INTEGER NOT NULL, x TEXT NOT NULL, karar TEXT NOT NULL CHECK (karar IN ('kabul','duzelt','red')), egitmen TEXT NOT NULL CHECK (length(trim(egitmen)) >= 5), brans TEXT NOT NULL CHECK (length(trim(brans)) >= 2), inceleme TEXT NOT NULL CHECK (inceleme GLOB '20[0-9][0-9]-[01][0-9]-[0-3][0-9]'), aciklama TEXT NOT NULL, kaydeden TEXT NOT NULL, kayit INTEGER NOT NULL)",
  "CREATE INDEX IF NOT EXISTS soru_onay_soru ON soru_onay (soru_id)",
  "CREATE TRIGGER IF NOT EXISTS soru_onay_degismez BEFORE UPDATE ON soru_onay BEGIN SELECT RAISE(ABORT, 'onay_kaydi_degistirilemez'); END",
  "CREATE TRIGGER IF NOT EXISTS soru_onay_silinmez BEFORE DELETE ON soru_onay BEGIN SELECT RAISE(ABORT, 'onay_kaydi_degistirilemez'); END",
  `CREATE TRIGGER IF NOT EXISTS soru_onay_yaz BEFORE UPDATE OF onay ON soru WHEN NEW.onay IS NOT NULL AND NOT ${KABUL("NEW")} BEGIN SELECT RAISE(ABORT, 'egitmen_onayi_yok'); END`,
  `CREATE TRIGGER IF NOT EXISTS soru_onay_ekle BEFORE INSERT ON soru WHEN NEW.onay IS NOT NULL AND NOT ${KABUL("NEW")} BEGIN SELECT RAISE(ABORT, 'egitmen_onayi_yok'); END`,
  `CREATE TRIGGER IF NOT EXISTS soru_onay_dustu AFTER UPDATE OF ${ALAN.join(", ")} ON soru WHEN NEW.onay IS NOT NULL AND NOT (${AYNI("OLD", "NEW")}) BEGIN UPDATE soru SET onay = NULL WHERE id = NEW.id; END`,
  `CREATE TRIGGER IF NOT EXISTS soru_onay_isle AFTER INSERT ON soru_onay BEGIN UPDATE soru SET onay = CASE WHEN NEW.karar = 'kabul' AND ${AYNI("NEW", "soru")} THEN NEW.id END WHERE id = NEW.soru_id; END`
];
