# ake-mat-200 → D1 kuru çalışma (YAZIM YAPILMADI)

Araç: `fabrika/mat200-kuru-calisma.mjs` (saf hesap; ağ/token/D1 yok). Mevcut `planla()` çatışma mantığını kullanır.
`manifest.json`: 200 soru için kimlik, sınav, konu, zorluk, doğru şık, kanonik hash, cevap hash, tam içerik hash, matematik gösterim işareti, çözüm var mı, geçerlilik.

## Salt okunur sayım (2026-12-07 ~19:00, yalnız SELECT; `changes:0, rows_written:0`)
| Veritabanı | `AKE-MAT-200-%` kimlik | Aynı kanonik hash'li satır | Not |
|---|---|---|---|
| Preview `akeakademi-preview-test` (2b62c1d6…, 1225 soru) | **0 / 200** | **0** (198 farklı hash sorgulandı) | Preview'daki `AKE-*` 300 satır pilot-100 + ake-yks-02-200'dür, mat-200 değil |
| Production `akeakademi-db` (a91fc553…, 166 soru) | **0 / 200** | sorgulanmadı | Yalnız kimlik kalıbı sayıldı; satırlar onaylı AI soruları |

Sonuç: 200 sorunun hiçbiri mobil sunucu bankasında yok; mobil şu an bu soruları görmez. Planlanan ekleme: 200, çatışma 0, kopya 0.
Sınırlar: (1) Preview bağlaması Cloudflare Pages ayarından değil, D1 kimliğiyle doğrulandı; Pages ayarına buradan erişimim yok. (2) "Yalnız soru kökü aynı" (q-only) kontrolü hedefte yalnız hash eşleşen satırlarla yapıldı, yani fiilen boş kümeyle; gerçek uygulama öncesi tam tablo okumalı `fabrika/soru-d1-migrate.mjs` preflight'ı koşulmalı. (3) `BEKLENEN` sabiti `ake-mat-200`'ü bilmez; göç hattına eklenmesi ayrı PR.

## Uygulama (yapılmadı; onay gerekir)
1. `soru-d1-migrate.mjs` preflight + yedek, Preview'a `--apply` (kapılar orada). Satırlar `durum='banka'`: web listesinde görünmez, `AKE_SORU_V2` açıkken mobil seçime girer (öğrenciye görünür olur → ayrı karar).
2. Geri dönüş: `DELETE FROM soru WHERE id LIKE 'AKE-MAT-200-%' AND kaynak='statik' AND durum='banka'` (oturum geçmişi yoksa); yedek dosyası önce alınır.
Production'a aktarım bu çalışmada YOK.
