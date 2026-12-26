# Gerçek iPad testi (BrowserStack ücretsiz deneme)

26 Aralık 2026. Durum: **henüz hiçbir gerçek iPad'de test yapılmadı.** Hesap bağlanınca `ipad-prova`, sonra `ipad-test` etiketiyle koşar.

| Soru | Belgelerde yazan | Hesapta doğrulanacak |
| --- | --- | --- |
| Gerçek iPad var mı | App Automate cihaz listesinde iPad modelleri var | Deneme hesabına hangi iPad'lerin açık olduğu |
| XCTest paketimiz uygun mu | Flutter iOS ucu `Release-iphoneos` + `.xctestrun` zip'i ister; Firebase'e gönderdiğimiz paketin aynısı | Xcode 26.2 paketinin iPadOS 26'da çalışması (belgede yazmıyor) |
| Safari'de site | XCUITest ucu ayrı `.ipa` ve test koşucusu (`-Runner.app`) zip'i ister; Firebase'e giden `safari.zip` bu ikisine ayrılır | Testin iPad'de Safari'yi açabilmesi (belgede yazmıyor) |
| İmza | Kurumsal imzası olmayan uygulama BrowserStack'in profiliyle yeniden imzalanır | Ad-hoc imzanın kabulü |
| Ücret | Denemede 100 dakika App Automate | Kart istenip istenmediği (resmi sayfada yazmıyor). **İstenirse durulur** |

## Güvenceler

- Plan açıkça "free" ya da "trial" okunmazsa hiçbir koşu başlamaz. 60 dakikadan sonra yeni koşu başlamaz. Aynı commit yeniden koşmaz.
- Kullanıcı adı ve anahtar yalnız GitHub gizlisidir: `BROWSERSTACK_KULLANICI`, `BROWSERSTACK_ANAHTAR`. Koda, PR'a, sohbete, günlüğe yazılmaz.
- Test sahte verilerle çalışır; gerçek öğrenci verisi ve Production kullanılmaz.
- Firebase koşularından ve kotasından bağımsızdır.
- İki iş ayrı koşar: `ipad` (uygulama listesi) ve `ipad-safari` (gerçek Safari'de `cihaz-testi/` sayfası). Biri çalışmazsa öteki yine denenir.
- Sonuçlar `kanit/cihaz-ipad-*` dalında, Firebase sonuçlarından ayrı tutulur.
- Uygulama görüntüleri koşu videosundan, Safari görüntüleri xcresult'tan alınır.
- iPad'de kilit, uçak modu, sistem yazı boyutu, arka plan ve bölünmüş ekran maddeleri yapılamaz; "YAPILMADI" yazılır.

## Testler bitince

GitHub'da iki gizli silinir, BrowserStack'te erişim anahtarı yenilenir (Reset) ya da hesap kapatılır.
