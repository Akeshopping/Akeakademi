# Kapasite ve maliyet

28 Aralık 2026. Ölçümler yalıtılmış ortamda (Cloudflare'in yerel çalışma zamanı `workerd` ve yerel D1, 2 çekirdek) sentetik veriyle yapıldı. Canlı siteye yük gönderilmedi. **Satır sayıları** Cloudflare'de de aynıdır. **Süreler** bu makineye aittir; Cloudflare için garanti değildir.

## Düzeltilen darboğazlar (300.000 soru, 100.000 öğrenci)

| İşlem | Önce okunan satır | Sonra |
|---|---|---|
| Soru havuzu listesi | 600.000, her istekte | Bölge başına 2 dakikada bir |
| Konu ve ders özeti | 600.000, her istekte | Bölge başına 2 dakikada bir |
| Derssiz pratik başlatma | 628.939 | 93 |
| Canlı denemeyi açma | 300.123 | 363 |
| Canlı deneme sonucu (10.000 katılım) | 11.069 | 3.047 |
| Konulu pratik başlatma | 93 | 93 |

Ortak önbelleğe yalnız herkese aynı olan yanıt girer (`lib/onbellek.js`); hesap, kota ya da cevap anahtarı girmez.

## Kademeli yük

Her sanal öğrenci 10 saniyede bir işlem yapar. Zaman aşımı 10 saniye.

| Eşzamanlı öğrenci | İstek/sn | p50 | p95 | p99 | Zaman aşımı | Sonuç |
|---|---|---|---|---|---|---|
| 100 | 10 | 15 ms | 20 ms | 63 ms | %0 | Geçti |
| 500 | 50 | 13 ms | 28 ms | 249 ms | %0 | Geçti |
| 1.000 | 100 | 9 ms | 106 ms | 147 ms | %0 | Geçti |
| 2.000 | 200 (ulaşılan 149) | 2,2 sn | 6,7 sn | 7,1 sn | %6 | Bu makinenin sınırı |
| 5.000 | 500 | – | – | – | %65 | **Doğrulanamadı** |
| 10.000 | 1.000 | – | – | – | %94 | **Doğrulanamadı** |

2.000 ve üstünde tek `workerd` süreci doyuyor (işlemci yaklaşık %87). Cloudflare'de Worker katmanı çok sayıda örneğe yayılır, bu yüzden bu sonuç Cloudflare'in sınırı değildir; 5.000 ve 10.000 için başarılı da sayılmaz.

Canlı deneme, 10 saniyede toplu giriş ve gönderim: 100, 500 ve 1.000 öğrencide hata yok. 1.000 öğrencide giriş p95 251 ms, gönderim p95 20 ms. Gönderilen her cevap tek kez kaydedildi.

## Asıl sınır: D1

D1 veritabanı aynı anda tek sorgu işler. Ortalama 1 ms süren sorguda üst sınır saniyede yaklaşık 1.000 sorgudur (Cloudflare belgesi). Ölçülen karışımda istek başına 5,4 sorgu var.

| Eşzamanlı öğrenci | Gereken sorgu/sn | Tek D1 ile |
|---|---|---|
| 1.000 | 540 | Uygun |
| 1.850 | 1.000 | Hesaplanan sınır |
| 5.000 | 2.700 | Yetmez |
| 10.000 | 5.400 | Yetmez |

Bu hesap ölçüm değil tahmindir. 5.000 eşzamanlı öğrenci için sırasıyla: oturum ve paket sorgularını tek sorguda birleştirme, soru içeriğini ayrı salt okunur veritabanına alma, öğrenci kayıtlarını hesap kimliğine göre birkaç veritabanına bölme.

## Plan ve maliyet

Etkin öğrenci günde 74 istek yapar, 1.782 satır okur, 239 satır yazar (varsayım: 40 soru, 4 oturum, 10 veri kaydı, 1 lig ekranı).

| Günlük etkin öğrenci | Yazılan satır/gün | Ücretsiz plan (100.000 yazma, 100.000 istek) | Workers Paid, aylık tahmin |
|---|---|---|---|
| 100 | 23.900 | Yeter | 5 $ |
| 420 | 100.000 | **Sınır** | 5 $ |
| 1.000 | 239.000 | Yetmez | 5 $ |
| 5.000 | 1.195.000 | Yetmez | yaklaşık 6 $ |
| 10.000 | 2.390.000 | Yetmez | yaklaşık 32 $ |

Ücretsiz planda günlük D1 sınırı dolunca sorgular hata verir, yani site o gün çalışmaz. AI, e-posta ve depolama bu tabloda yok. Hiçbir plan satın alınmadı.

## Milyonlarca soru için

1. Tarayıcı bütün havuzu indirmeyecek: ders ve konu seçilince o konunun soruları sayfa sayfa gelecek. Bugünkü liste ucu 5.000 soruyla sınırlıdır; bu sınır aşılmadan önce geçiş yapılmalıdır.
2. Seçim zaten `(ders, konu, rastgele sıra)` indeksiyle yapılıyor; havuz büyüse de 10 soru için yaklaşık 93 satır okunur.
3. Metin araması bütün dersi tarıyor (50.000 soruda 20.009 satır). FTS5 tam metin indeksi gerekir.
4. Bir D1 veritabanı ücretli planda 10 GB'tır. Soru başına 1,5 KB ile yaklaşık 5 milyon soru sığar; indeksler payı düşürür.
5. Cevap anahtarı ayrı sütundadır ve ortak önbelleğe hiçbir zaman girmez.

## Yapılmayanlar

- Cloudflare üzerinde yük testi yok. Ücretsiz günlük 100.000 istek, 5.000 öğrencilik testte yaklaşık 3 dakikada biter.
- Yavaş internet ve bağlantı kopması tarayıcı testlerinde işlev olarak deneniyor; yük altında ölçülmedi.
- Mobil ağda ve düşük donanımlı gerçek cihazda ölçüm yok.

Yeniden çalıştırma: `YUK_PAKET=<miniflare ve esbuild kurulu node_modules> node tests/yuk/satir.mjs 300000 100000` ve `node tests/yuk/yuk.mjs 100,500,1000 15`.
