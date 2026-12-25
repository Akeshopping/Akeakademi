# Gerçek iPad testi (BrowserStack ücretsiz deneme)

25 Aralık 2026. Durum: **henüz hiçbir gerçek iPad'de uygulama testi yapılmadı.** Hesap bağlanınca `ipad-prova`, sonra `ipad-test` etiketiyle koşar.

| Soru | Belgelerde yazan | Hesapta doğrulanacak |
| --- | --- | --- |
| Gerçek iPad var mı | App Automate cihaz listesinde iPad modelleri var | Deneme hesabına hangi iPad'lerin açık olduğu |
| XCTest paketimiz uygun mu | Flutter iOS ucu `Release-iphoneos` + `.xctestrun` zip'i ister; Firebase'e gönderdiğimiz paketin aynısı | Xcode 26.2 paketinin iPadOS 26'da çalışması (belgede yazmıyor) |
| İmza | Kurumsal imzası olmayan uygulama BrowserStack'in profiliyle yeniden imzalanır | Ad-hoc imzanın kabulü |
| Ücret | Denemede 100 dakika App Automate | Kart istenip istenmediği (resmi sayfada yazmıyor). **İstenirse durulur** |

## Güvenceler

- Plan açıkça "free" ya da "trial" okunmazsa hiçbir koşu başlamaz. 60 dakikadan sonra yeni koşu başlamaz. Aynı commit yeniden koşmaz.
- Kullanıcı adı ve anahtar yalnız GitHub gizlisidir: `BROWSERSTACK_KULLANICI`, `BROWSERSTACK_ANAHTAR`. Koda, PR'a, sohbete, günlüğe yazılmaz.
- Test sahte verilerle çalışır; gerçek öğrenci verisi ve Production kullanılmaz.
- Firebase koşularından ve kotasından bağımsızdır.
- Yalnız uygulama sınanır. Site testi iPad'in Safari'sinde `cihaz-testi/` sayfasıyla yapılır.
- Ekran görüntüleri koşu videosundan alınır; bu uçta xcresult indirilemiyor.

## Testler bitince

GitHub'da iki gizli silinir, BrowserStack'te erişim anahtarı yenilenir (Reset) ya da hesap kapatılır.
