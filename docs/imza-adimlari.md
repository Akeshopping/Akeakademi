# İmza: hesap sahibinin yapacakları

Anahtar, parola ve kimlik bilgisi sohbete, koda ya da PR'a yazılmaz; yalnız GitHub › Settings › Secrets and variables › Actions ekranına girilir. Yükleme ayrı karardır.

## Android: ücret gerekmez, Play hesabından önce yapılabilir

1. `docs/imza/android-anahtar.mjs` dosyasını bilgisayara indir ve PowerShell'de çalıştır: `node android-anahtar.mjs`. Java gerekmez; Node.js 20 ya da yenisi yeter.
2. Araç anahtarı ve parolayı bilgisayarda üretir (`AKE-Android-Anahtari` klasörü), GitHub sayfasını açar ve dört kaydın adını, sonra değerini sırayla panoya koyar. Değerleri ekrana yazmaz.
3. Klasörü iki ayrı güvenli yere yedekle.

| Ad | Değer |
|---|---|
| `ANDROID_UPLOAD_KEYSTORE_BASE64` | Anahtar dosyası |
| `ANDROID_UPLOAD_STORE_PASSWORD` | Parola |
| `ANDROID_UPLOAD_KEY_ALIAS` | `upload` |
| `ANDROID_UPLOAD_KEY_PASSWORD` | Aynı parola |

Kayıtlar girildikten sonra "Mağaza paketleri" koşusu AAB'yi kendisi imzalar. Güncel paket: koşu 53207744283, `cc9715b7`, 1.0.0, sürüm kodu 27. Bu PR'daki `android-imzala` etiketi o paketi yeniden doğrular (kimlik, sürüm, izin, adres, sır taraması) ve sertifikanın parmak izini ilk imzalı paketinkiyle karşılaştırır. İmzalamaz, yüklemez. İlk AAB, Play Console ekranından elle yüklenir; bu ayrı onaydır.

## iOS: Apple Developer üyeliği gerekir

1. Üyeliği aç. Mac gerekmez.
2. developer.apple.com › Identifiers › App ID ekle: `com.akeakademi.akeAkademi`. In-App Purchase açık kalsın.
3. App Store Connect › Apps › yeni uygulama: ad AKE Akademi, dil Türkçe, aynı kimlik.
4. App Store Connect › Users and Access › Integrations › App Store Connect API: **Admin** rolünde bir Team Key üret. Dağıtım imzasını bulutta oluşturmak bu rolü ister. `.p8` dosyası yalnız bir kez iner.
5. Dört Secret ekle:

| Ad | Değer |
|---|---|
| `APPLE_TEAM_ID` | Üyelik sayfasındaki Team ID |
| `ASC_KEY_ID` | Anahtarın Key ID'si |
| `ASC_ISSUER_ID` | Aynı ekrandaki Issuer ID |
| `ASC_KEY_P8_BASE64` | `.p8` dosyasının Base64 hâli (PowerShell: `[Convert]::ToBase64String([IO.File]::ReadAllBytes("$PWD\AuthKey_XXXX.p8")) \| Set-Clipboard`) |

Sonra bu PR'a `ios-imzala` etiketi eklenir. Doğrulanmış arşiv imzalanır, `.ipa` üretilir, yüklenmez. Sır yokken kuru deneme koşar: arşiv Xcode'a verilir, yalnız Apple hesabı eksik olduğu için durması beklenir. Gerçek imzalama üyelik olmadan denenemez.

Yükleme ayrı onaydır: `testflight-yukle` etiketi imzalı `.ipa` dosyasını Apple'a denetletir ve TestFlight'a gönderir. İnceleme başlatmaz, testçi eklemez, satış açmaz.

## TestFlight ekranına girilecekler

| Alan | Değer |
|---|---|
| Beta açıklaması | Soru çözme, deneme, yanlış defteri, plan ve gelişim ekranlarının ilk test sürümü. İnternet bağlantısı gerekir. |
| Denenecekler | Giriş yap, bir konudan 10 soru çöz, testi yarıda bırakıp geri dön, mini deneme bitir, aynı hesapla siteyi aç ve ilerlemeyi karşılaştır. |
| Geri bildirim adresi | info@akeakademi.com |
| Şifreleme sorusu | Yalnız işletim sisteminin HTTPS'i; paket bunu zaten bildiriyor |

İç testçi (App Store Connect kullanıcısı) için Apple incelemesi gerekmez; dışarıdan testçi için ilk derleme beta incelemesine girer. İnceleme notu ve öteki metinler: `docs/magaza-basvuru-bilgileri.md`.

İş bitince Admin anahtarını App Store Connect'ten iptal et ya da güvenle sakla.
