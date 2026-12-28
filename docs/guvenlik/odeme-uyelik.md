# Ortak üyelik kuralları

Tek hesap, üç satış kanalı: web'de Shopier, Android'de Google Play Billing, iOS'ta Apple In-App Purchase. Erişimi yalnız sunucu açar.

| Kural | Nerede | Test |
|---|---|---|
| Her kanal ayrı kayıt tutar; en yüksek etkin plan geçerlidir | `aktifPaket` | odeme-butunluk |
| Bir kanalın iadesi, iptali ya da bitişi öbürünü kapatmaz | `iadeIsle`, `magaza_islem` | odeme-butunluk |
| İmza, ödeme durumu, para birimi, ürün, adet ve kuruşu kuruşuna tutar tutmadan kod üretilmez | `siparisIsle` | odeme-butunluk, shopier-webhook |
| Aynı bildirim kaç kez gelirse gelsin tek üyelik açılır; iadeden sonra yeniden oynatılan bildirim işe yaramaz | `siparis` birincil anahtarı | odeme-butunluk |
| Mağaza işlemi Google ya da Apple'a sorulmadan kabul edilmez; hesap takma adı eşleşmelidir | `lib/magaza.js` | magaza-dogrulama |
| Etkin mağaza aboneliği varken ikinci satın alma kapalıdır; web koduyla üyeyse önce sorulur | `uyelikCakisma`, `paket.dart` | odeme-cakisma-web, odeme_test |
| Kart, adres, telefon alanları kayda girmez | `siparisHam` | odeme-butunluk |

## Bilinen sınırlar

- Shopier iade bildirimi resmî belgeden doğrulanamadı. İmzalı iade bildirimi gelirse sipariş incelemeye düşer; üyeliği yönetici kapatır. Bildirim aboneliği şu an yalnız `order.created` içindir, yani iadeler elle işlenir.
- Shopier paketi süre bitince kendiliğinden yenilenmez. Erken alınan ikinci paketin süresi, sözleşmede yazdığı gibi alındığı gün başlar; kalan günler eklenmez.
- Google Play ve App Store akışları gerçek mağaza sandbox'ında denenmedi. Mağaza hesapları ve ürün tanımları gerekiyor.
- Kart verisi Shopier, Google ve Apple sayfalarında girilir. PCI DSS sorumluluğunun kapsamı Shopier'den yazılı alınmalıdır.

## Mağaza kuralları (28 Aralık 2026'da okundu)

- Apple 3.1.3(b): web'den alınan üyelik iOS'ta kullanılabilir, ancak aynı paket uygulama içinden de satılmalıdır. Türkiye mağazasında uygulama içinden web ödemesine yönlendirme yapılmaz.
- Google Play: uygulama içi dijital üyelik Play Billing ile satılır. Google, Türkiye için seçenekli ödemeyi 31 Aralık 2026'ya aldığını duyurdu; Play Console'da programa kayıt ve şartlar görülmeden kullanılmayacak.
- Mobil uygulamada Shopier bağlantısı ya da web fiyatı yoktur (`odeme_test.dart`, madde 11).
