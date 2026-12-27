# PR #86 ile yayın adayının (PR #87) karşılaştırması

22 Aralık 2026, son denetim 23 Aralık 2026. Karar bekliyor: PR #85 ve #86 kapatılmadı. Ölçümler yerelde, aynı senaryolar üç ağaçta çalıştırılarak alındı: `main` (`f390054`), PR #86 (`b7c710a`), aday (`bc65c16`). Kalıcı kanıt: `tests/pr86-koruma-esligi.test.mjs` (10/10) ve `tests/web-anahtar-tarayici.mjs`.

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

## Son denetim: #86'nın her işlevi nerede

| #85 / #86'daki parça | Yayın adayındaki karşılığı | Kanıt |
|---|---|---|
| `GET /api/soru/web-banka` (cevapsız liste) | `GET /api/sorular` (cevapsız) | E1 |
| `web-cevap`: alıştırmada cevaptan sonra yalnız o sorunun çözümü | aynı uç | E2, E10 |
| Tekrar gönderim ikinci hak harcamaz | aynı | E6 |
| `web-bitir`: denemede çözüm yalnız bitişten sonra | aynı uç | E3, E9 |
| Bitişten sonra cevap 409 | aynı | E3, E9 |
| Başka hesap, olmayan çalışma, kötü girdi | aynı | E5 |
| Cevaplı `/sorular/*.json` 404, saklanmaz | `lib/yol-koruma.js`, bayraktan bağımsız | E7 |
| Service worker `ake-s3` | aynı | E8 |
| `fabrika/surum-defteri.mjs` | bu dalda, aynen alındı | `surum-defteri.test.mjs` |
| `fabrika/sizinti-olcum.mjs` | bu dalda; artık kaynak metnine değil gerçek davranışa bakıyor | `surum-defteri.test.mjs` |
| `docs/merkezi-havuz-sizinti-ve-surum.md` | bu dalda, güncel sayılarla | belge |
| `AKE_ESKI_ANAHTARLI_UC=1` (cevaplı eski yola dönüş) | **bilerek yok**: cevap sızdıran geri dönüştür | E1 |

### Testler korumayı gerçekten yakalıyor mu

Her koruma tek tek bozuldu ve testler yeniden çalıştırıldı; altısı da yakalandı. İlk denemede iki veritabanı koşulu (deneme bittikten sonra cevap, verilmiş cevabın değişmesi) yakalanmadı: ön kontrol onları gizliyordu. Koruma vardı, testi eksikti. E9 ve E10 bu yarışları kesin sırayla kurar.

| Bozulan koruma | Yakalayan test sayısı |
|---|---:|
| Soru listesinden cevabın çıkarılması | 2 |
| Soru dosyalarının kapatılması | 3 |
| Service worker sürümü | 1 |
| Biten denemeye cevap yazılmaması | 1 |
| Verilmiş alıştırma cevabının kilidi | 1 |
| Hak kaydı olmayan çalışmanın reddi | 2 |

## Kalıcılık denetimi

Araçlar bugün yalnız taslak dallarda; **main'de henüz yok**. `tests/koruma-demirbas.test.mjs` main'e girdikten sonra da korumaları tutar:

- araç, belge ya da test silinirse, test sayısı azalırsa ya da test atlanırsa kalır;
- yedi korumayı geçici kopyada tek tek bozar; testler yakalamazsa kalır;
- CI'da ayrı adımdır: dosyanın kendisi silinirse adım kalır.

Bir eksik GitHub ayarında: `main-koruma` kuralı PR'ı zorunlu tutuyor ve main'in silinmesini, geçmişinin değişmesini engelliyor, ama testlerin geçmesini **zorunlu tutmuyor**. Kırmızı testle de birleştirme düğmesine basılabilir. "Testler" işleri zorunlu kontrol yapılana kadar koruma uyarı düzeyindedir.

#85 ve #86 şu dört koşul sağlanmadan kapatılmaz:

1. #87, #91 ve #97 main'de.
2. `koruma-demirbas` main'in son commit'inde geçti.
3. "Testler" işleri main için zorunlu kontrol.
4. Sahibin ayrı onayı.

## Sonuç

Kaybolan işlev ya da zayıflayan koruma bulunmadı. #85 ve #86 yukarıdaki dört koşula kadar açık kalır. Kapatılsalar da dalları silinmez.
