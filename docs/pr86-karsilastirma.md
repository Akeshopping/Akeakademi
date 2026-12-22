# PR #86 ile yayın adayının (PR #87) karşılaştırması

22 Aralık 2026. Karar bekliyor: PR #86 kapatılmadı. Ölçümler yerelde, aynı senaryolar üç ağaçta çalıştırılarak alındı: `main` (`f390054`), PR #86 (`b7c710a`), aday (`bc65c16`). Kalıcı kanıt: `tests/pr86-koruma-esligi.test.mjs` (8/8) ve `tests/web-anahtar-tarayici.mjs`.

## Koruma karşılaştırması

| Ölçüm | main (bugün canlıdaki kod) | PR #86 | Aday |
|---|---|---|---|
| Sayfaya gömülü 728 sorudan cevabı sayfada olan | 728 | 728 | **0** |
| `/api/sorular` cevap taşıyor mu (V2 açık) | evet | hayır | hayır |
| `/api/sorular` cevap taşıyor mu (V2 kapalı) | evet | evet | **hayır** |
| Cevaplı `/sorular/*.json` açık mı (V2 açık) | evet | hayır | hayır |
| Cevaplı `/sorular/*.json` açık mı (V2 kapalı) | evet | evet | **hayır** |
| Deneme sürerken anahtar | yok | yok | yok |
| Bitişten sonra yeni cevap | kabul ediliyor | 409 | 409 |
| Çözüm görüldükten sonra cevap değişiyor mu | hayır | hayır | hayır |
| Listede olmayan soruyla / başka hesapla anahtar | engelli | engelli | engelli |
| Ücretsiz günlük 20 soru, 4 eşzamanlı istek | 20 | 20 | 20 |
| Alıştırmada dakikalık toplu çekme sınırı | yok | yok | **var (429)** |
| Service worker | `ake-s2`, soru dosyasını saklar | `ake-s3`, saklamaz | `ake-s3`, saklamaz |

## Bilerek farklı olanlar

- #86 soruları `GET /api/soru/web-banka` ile (oturumlu, sayfa sayfa) verir; aday `/api/sorular` ile cevapsız ve herkese açık verir. Soru metni bugün de herkese açık; cevap iki yolda da çıkmaz.
- #86'da `AKE_ESKI_ANAHTARLI_UC=1` eski cevaplı yolları yeniden açar. Adayda böyle bir geri dönüş yok; geri dönüş yalnız önceki dağıtıma dönmektir.
- Deneme bitince #86 yalnız cevaplanan, aday bütün soruların çözümünü verir (uygulamayla aynı kural).

## PR #86 (ve içindeki #85) dışında bulunmayanlar

| Dosya | Yararı | Aday üstünde denendi mi |
|---|---|---|
| `fabrika/surum-defteri.mjs` | Soru içeriği değişince eski eğitmen kararının kendiliğinden taşınmasını önler; defterde metin ve cevap tutmaz | 5/5 test geçti |
| `fabrika/sizinti-olcum.mjs` | Cevaplı dosya ve uçları sayıyla ölçer | çalıştı |
| `docs/merkezi-havuz-sizinti-ve-surum.md` | Geçiş sırası ve eski sürüm notları | belge; tablo güncellenmeli |
| `/api/soru/web-banka` | Havuz çok büyürse sayfa sayfa yükleme | bugün gerekmiyor |

## #86 olduğu gibi birleştirilirse

`index.html`, `functions/api/sorular.js`, `lib/soru-api.js`, `sw.js` ve iki test çakışır. #86 tarafı seçilirse "seç, sonra Cevapla" akışı bozulur, gömülü cevaplar geri gelir ve deneme bitişi için ikinci bir tablo (`web_calisma_son`, adayda `web_bitis`) oluşur.

## İki sürümde de kalan sınır

Aynı soru, deneme sürerken ayrı bir alıştırmada çözülürse çözümü orada görülebilir. Alıştırma hakkı harcanır; #86 da bunu engellemez.

## Öneri

Yeni bir küçük PR'a yalnız `surum-defteri.mjs`, `sizinti-olcum.mjs` ve testi alınsın, geçiş notu güncellensin; ardından #86 ve #85 kapatılsın. İki adım da ayrı onay ister.
