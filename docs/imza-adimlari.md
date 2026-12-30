# İmza: hesap sahibinin yapacakları

Anahtar, parola ve kimlik bilgisi sohbete, koda ya da PR'a yazılmaz; yalnız GitHub › Settings › Secrets and variables › Actions ekranına girilir. Yükleme ayrı karardır.

## Android: ücret gerekmez, Play hesabından önce yapılabilir

1. Bilgisayara JDK 17 kur (adoptium.net).
2. PowerShell'de, depo dışındaki bir klasörde:
   `keytool -genkeypair -v -keystore upload-keystore.jks -storetype PKCS12 -alias upload -keyalg RSA -keysize 2048 -validity 10000`
   Parolada yalnız harf ve rakam kullan.
3. Dosyayı ve parolayı iki ayrı güvenli yere yedekle.
4. `[Convert]::ToBase64String([IO.File]::ReadAllBytes("$PWD\upload-keystore.jks")) | Set-Clipboard`
5. Dört Secret ekle:

| Ad | Değer |
|---|---|
| `ANDROID_UPLOAD_KEYSTORE_BASE64` | Panodaki metin |
| `ANDROID_UPLOAD_STORE_PASSWORD` | Parola |
| `ANDROID_UPLOAD_KEY_ALIAS` | `upload` |
| `ANDROID_UPLOAD_KEY_PASSWORD` | Aynı parola |

Sonra koşu 52842594205'in Android işi yeniden çalıştırılır: aynı commit (`735f8631`), aynı sürüm, bu kez imzalı. Ekin adı `ake-akademi-play-yuklenebilir`, kayıtta `play_e_yuklenebilir: evet` olur.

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
| `ASC_KEY_P8_BASE64` | `.p8` dosyasının Base64 hâli (Android 4. adımdaki komut, dosya adını değiştir) |

Sonra bu PR'a `ios-imzala` etiketi eklenir. Doğrulanmış arşiv imzalanır, `.ipa` üretilir, yüklenmez. Bu adım üyelik olmadan denenemedi; bugün yalnız "eksik sır" yolu çalıştırıldı.

İmza bitince Admin anahtarını App Store Connect'ten iptal et ya da güvenle sakla.
