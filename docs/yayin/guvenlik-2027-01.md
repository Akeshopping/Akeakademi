# Güvenlik güncellemesi 2027-01 · kapsam, sıra ve geri dönüş

Hiçbir adım bu belgeyle başlamaz. D1 geçişi ve canlı yayın ayrı ayrı, bu sırayla onay ister. `main`'e birleştirmek canlı yayını kendiliğinden başlatır.

## Kapsam

| Bölüm | Değişen | Öğrenciye etkisi |
|---|---|---|
| Yönetici girişi | İkinci adım (telefon uygulaması kodu), kurtarma kodları, kritik işlemde yeniden kod, olay kaydı, acil durdurma | Yok |
| AI gideri | Tutar çağrıdan önce ayrılır; günde 10 $, ayda 100 $ üst sınır (`AKE_AI_GUNLUK_USD`, `AKE_AI_AYLIK_USD`) | Sınır dolarsa AI kısa ileti verir, mesaj hakkı düşmez |
| Ödeme | Aynı ödeme bir üyelik açar; iade yalnız ilgili siparişi kapatır; web'de yeni satış kapalı gelir | Var olan üyelik ve ödenmiş sipariş sürer |
| Canlı deneme | Kapalı gelir; planlı olanlar "Ertelendi" görünür | Başlamış öğrencinin cevabı kabul edilir, bitmiş sonuçlar durur |
| Arkadaş ligi | Kapalı gelir | Ligler ve puanlar durur |
| Not | Paketler, giriş, tanıtım ve SSS'de "Canlı deneme ve arkadaş ligi geçici olarak kapalı" yazar | Sunucu kararını izler (`/api/sorular` › `kapali`); `AKE_ACIK` ile açılan bölüm en geç 5 dakikada nottan düşer |
| Yazılan metin | Yavaş bağlantıda giriş ve plan alanındaki yazı silinmez | Düzeltme |

Soru havuzu, denemeler, yanlış defteri, plan ve ilerleme akışı değişmez. Kapalı gelen bölüm yalnız Cloudflare ayarı `AKE_ACIK=lig` (ya da `canli`) ile açılır.

## Kapsam dışı

- Soruların eğitmen onayı kapısı ve cevapların sunucudan verilmesi: PR #142.
- Sınıfım ve veli raporu bugünkü hâliyle kalır; istenirse `AKE_KAPALI=sinif` ile kayıt silmeden kapanır.

## D1

Veritabanı `akeakademi-db` (`a91fc553…`). Geçiş en çok 6 boş tablo ekler: `hiz`, `canli_acilis`, `ai_sayac`, `yonetici_2fa`, `yonetici_onay`, `guvenlik_olay`. Var olan hiçbir tabloya, sütuna ya da satıra dokunmaz.

| # | İşlem | Durma koşulu |
|---|---|---|
| 1 | Panelde `akeakademi` › Settings › Bindings › Production › `DB` = `akeakademi-db`; Time Travel yer imi not edilir | Başka veritabanı görünüyorsa |
| 2 | `wrangler d1 export akeakademi-db --remote --output onceki.sql`, sonra `node docs/guvenlik/yedek-dogrula.mjs onceki.sql` | "YEDEK SAĞLAM" yazmıyorsa |
| 3 | `migrations/guvenlik-2027-01/1-on-kontrol.sql` | Bir satır `DUR` derse |
| 4 | `2-gecis.sql` | Hata olursa |
| 5 | `3-dogrula.sql` ve sonuç raporu | `DUR` derse, soru sayısı değiştiyse ya da kullanıcı, veri, kod, sipariş azaldıysa |
| 6 | **Yayın onayı ayrıca istenir** | Onay yoksa bugünkü site sürer |
| 7 | Taslak PR hazır yapılır, "Squash and merge" | — |
| 8 | 15 dakika içinde yönetici yeniden girer, ikinci adımı kurar, kurtarma kodlarını saklar | Kurulmadan panel açılmaz |
| 9 | Kısa canlı deneme: giriş, 1 soru, 1 deneme, plan, Premium hesap, lig ve canlı deneme iletisi, Paketler'de satış kapalı | Biri kalırsa geri dönüş |

## Geri dönüş

1. Cloudflare Pages › Deployments › önceki yayın › Rollback. Veritabanına dokunulmaz; bugünkü sürüm yeni tablolarla çalışır (provada denendi). Sonradan gelen öğrenci ve sipariş kayıtları durur.
2. Geçiş yalnız boş tablo eklediği için veritabanını geri sarmak gerekmez. Başka bir nedenle gerekirse: `AKE_BAKIM=1` → `sonraki.sql` yedeği → Time Travel → `geri.mjs ogrenci sonraki.sql ogrenci-geri.sql` → 4 ve 5. adım. Geri sarılan aralıktaki kayıtlar bu dosyadan geri konur.

## Prova

`tests/yayin/d1-prova.mjs`, yerel Cloudflare ortamı ve gerçek `wrangler d1`, sentetik veriler: sonuç `docs/yayin/guvenlik-2027-01-prova.json`. Canlı D1'e bağlanmaz.
