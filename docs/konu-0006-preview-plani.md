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

## Hedefli geri dönüş — YALNIZ üç tablo da boşsa (koşullu)
`DROP TABLE` veriyi geri getirilemez biçimde siler. Bu yüzden **önce boşluk koşulu** okunur; koşul sağlanmazsa DROP **çalıştırılmaz**.
```bash
# 1) KOŞUL (yalnız SELECT). Üç sayı da 0 olmalı:
npx wrangler d1 execute akeakademi-preview-test --remote --command "SELECT (SELECT COUNT(*) FROM konu_ilerleme) AS ilerleme, (SELECT COUNT(*) FROM konu_icerik) AS icerik, (SELECT COUNT(*) FROM konu_icerik_aktif) AS aktif"
# 2) YALNIZ ilerleme=0 VE icerik=0 VE aktif=0 ise, komutu çalıştıran kişi sonucu gözle doğruladıktan sonra:
npx wrangler d1 execute akeakademi-preview-test --remote --command "DROP TABLE konu_ilerleme; DROP TABLE konu_icerik_aktif; DROP TABLE konu_icerik;"
# Beklenen: konu_tablo=0, tablo_toplam=46, soru=1429 (başlangıçla aynı)
```
Koşul **betikle de zorlanabilir** (ör. sayıların toplamı 0 değilse çıkış kodu ≠ 0 ile dur); bu planda elle doğrulama esas alınır. Eşzamanlı yazma ihtimaline karşı bayraklar (`AKE_KONU_TASLAK`, `AKE_KONU_DEPO`) kapalıyken yapılır: bayrak kapalıyken yazan uç yoktur (`konu_ilerleme` yazımı `ac/yoklama/bitir` uçları, bunlar da bayrak kapalıyken 404).

### Bir tabloda veri varsa (DROP YASAK) — veri koruyan geri dönüş gereksinimi
- **İlerleme dolu** (`konu_ilerleme` > 0): önce `SELECT * FROM konu_ilerleme` ile dışa aktar (Preview verisi, kişisel olabilir → depo dışı, git'e girmez), sonra yalnız kendi yaptığımız test satırlarını `DELETE ... WHERE kid IN (<test hesapları>)` ile sil; gerçek kullanıcı satırı varsa tablo **bırakılır**, bayrak kapatılır.
- **İçerik dolu** (`konu_icerik` / `konu_icerik_aktif` > 0): içerik satırları **append-only** sürümlüdür; geri alma `DROP` değil, etkin göstergeyi önceki sürüme almaktır (`depoGeriAl`: `UPDATE konu_icerik_aktif SET surum = <önceki>`), yeni konu için gösterge satırı silinir. Satırlar silinmeden önce sahibin yazılı onayı ve özel (depo dışı) bir dışa aktarım şarttır.
- **Tüm veritabanını Time Travel ile geri sarmak** son çaredir (başka yazmaları da geri alır); saklama süresi ve geri dönüş süresi bu oturumda doğrulanmadı, süre yazılmadı. Kullanılacaksa önce `time-travel info` ile geri dönüş noktası kaydedilir.
- Bu gereksinimin **uygulaması ve provası yazılmadı**; yalnız koşul ve ilke bu belgededir. Veri içeren Preview geri dönüşü, o duruma gelmeden önce ayrıca tasarlanıp sahip onayına sunulur.

## Kanıt sınıfları (ayrı raporlanır)
| | Durum |
|---|---|
| **Yerel prova** (`tests/konu-0006-prova.test.mjs`, yerel SQLite) | YAPILDI: önce → uygula → tekrar uygula → geri al → sonra == önce. Boş-olmayan tabloda geri alma koşulunun reddi de burada test edilir. |
| **Gerçek D1 doğrulaması** (Preview) | YAPILMADI. Yalnız başlangıç SELECT'i okundu (yukarıdaki tablo). Uygulama, uzak yürütme ve D1'e özgü davranış doğrulanmadı. |
| Production D1 | Dokunulmadı (yalnız SELECT yetkisi; bu plan için hiç sorgu atılmadı). |

## Sonrasında (ayrı onay)
`AKE_KONU_DEPO` ve `AKE_KONU_TASLAK` bayrakları **açılmaz**; açma planı `docs/konu-yayin-oncesi-denetim.md` C bölümünde. Şema uygulanmadan bu bayraklar açılırsa API 503 `depo_hazir_degil` verir (güvenli kapalı).
