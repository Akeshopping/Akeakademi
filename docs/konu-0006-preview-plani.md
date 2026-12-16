# 0006 · Preview uygulama planı (UYGULANMADI) — 2026-12-16

Kapsam: `migrations/taslak/0006_konu.sql` → üç tablo: `konu_ilerleme`, `konu_icerik`, `konu_icerik_aktif`. **Yalnız Preview D1** (`akeakademi-preview-test`, id `2b62c1d6-63a1-4abe-8d5a-4313af30e789`). Production D1'e hiçbir adım yok. Bu belge sahibin onayı gelene kadar **çalıştırılmaz**.

## Yerel prova (yapıldı — `tests/konu-0006-prova.test.mjs`, yerel SQLite kopyası)
Önce: üç tablo yok · uygula: üç tablo var, hepsi 0 satır, kolonlar beklenen · tekrar uygula: hata yok, şema aynı (`IF NOT EXISTS`) · geri al (dosyadaki satır): şema başlangıçla birebir aynı, mevcut tablo sayımları değişmedi.
Bu, **yerel SQLite** ile yapılmış provadır; D1'in kendi davranışı (ör. `WITHOUT ROWID`, uzak yürütme) Preview'da ayrıca doğrulanacak.

## Başlangıç sayımları (Preview, SELECT ile okundu, 2026-12-16)
| Ölçü | Değer |
|---|---|
| `konu%` tablo sayısı | **0** |
| Toplam tablo (sqlite_*/_cf_* hariç) | **46** |
| `soru` satırı | **1429** (uygun durum banka/onayli: 1331) |

## Adımlar (onay sonrası, sırayla; her adım sonrası sayım)
```bash
# 0) Geri dönüş noktası: Time Travel bookmark'ı kaydet (komut belgeden; bu oturumda ÇALIŞTIRILMADI, saklama süresi DOĞRULANMADI)
npx wrangler d1 time-travel info akeakademi-preview-test
# 1) ÖNCE (beklenen: konu_tablo=0, tablo_toplam=46, soru=1429)
npx wrangler d1 execute akeakademi-preview-test --remote --command "SELECT (SELECT COUNT(*) FROM sqlite_master WHERE type='table' AND name LIKE 'konu%') AS konu_tablo, (SELECT COUNT(*) FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%') AS tablo_toplam, (SELECT COUNT(*) FROM soru) AS soru"
# 2) UYGULA
npx wrangler d1 execute akeakademi-preview-test --remote --file migrations/taslak/0006_konu.sql
# 3) SONRA (beklenen: konu_tablo=3, tablo_toplam=49, soru=1429; üç tablo 0 satır)
npx wrangler d1 execute akeakademi-preview-test --remote --command "SELECT (SELECT COUNT(*) FROM sqlite_master WHERE type='table' AND name LIKE 'konu%') AS konu_tablo, (SELECT COUNT(*) FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%') AS tablo_toplam, (SELECT COUNT(*) FROM soru) AS soru, (SELECT COUNT(*) FROM konu_ilerleme) AS ilerleme, (SELECT COUNT(*) FROM konu_icerik) AS icerik, (SELECT COUNT(*) FROM konu_icerik_aktif) AS aktif"
```
Not: `wrangler d1 execute --file` D1'e göç tablosu (`d1_migrations`) yazmaz; Preview'da bu tablo yok. Uygulama bir göç olarak değil, tek seferlik dosya olarak çalışır.

## Hedefli geri dönüş (yalnız Preview, yalnız bu üç tablo)
```bash
npx wrangler d1 execute akeakademi-preview-test --remote --command "DROP TABLE konu_ilerleme; DROP TABLE konu_icerik_aktif; DROP TABLE konu_icerik;"
# Beklenen: konu_tablo=0, tablo_toplam=46, soru=1429 (başlangıçla aynı)
```
Başka tabloya dokunulmaz. Time Travel ile tüm veritabanını geri sarmak **son çare** (başka yazmaları da geri alır); saklama süresi bu oturumda doğrulanmadı, kesin süre yazılmadı.

## Sonrasında (ayrı onay)
`AKE_KONU_DEPO` ve `AKE_KONU_TASLAK` bayrakları **açılmaz**; açma planı `docs/konu-yayin-oncesi-denetim.md` C bölümünde. Şema uygulanmadan bu bayraklar açılırsa API 503 `depo_hazir_degil` verir (güvenli kapalı).
