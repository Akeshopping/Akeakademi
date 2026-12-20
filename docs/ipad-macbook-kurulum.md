# iPad ücretsiz test kurulumu (MacBook + Xcode)

Yalnız izole test adresi: `https://icerik-konu-anlatimi.akeakademi-test.pages.dev` (Production ve paylaşımlı Preview değil; betik Production benzeri adresi zaten reddeder).
Kapsam: ücretsiz Apple hesabı ("Personal Team"). Uygulama 7 gün sonra imzası bitince yeniden kurulur. In-App Purchase yeteneği YOKTUR: satın alma bu kurulumda test edilemez (mağaza testi ayrı iş: `docs/magaza-yayin-bagimliliklari.md`). TestFlight/mağaza paketi DEĞİLDİR.

## Bir kez (MacBook)
1. Xcode (App Store) kur, aç, lisansı kabul et: `sudo xcodebuild -license accept`.
2. Flutter SDK (≥3.22, CI 3.50.3 kullanıyor): https://docs.flutter.dev/get-started/install/macos ; `flutter doctor` içinde Xcode satırı ✓ olmalı.
3. CocoaPods: `sudo gem install cocoapods` (ya da `brew install cocoapods`).
4. Depoyu klonla (Private/Public fark etmez; GitHub girişini sen yaparsın): `git clone -b icerik/konu-anlatimi https://github.com/Akeshopping/Akeakademi.git && cd Akeakademi/mobile`
5. iPad'i USB ile bağla, "Bu bilgisayara güven" de; iPad'de Ayarlar → Gizlilik ve Güvenlik → Geliştirici Modu → Açık (yeniden başlatır).
6. Xcode → Settings → Accounts → Apple kimliğini ekle (ücretsiz hesap yeter).

## Derleme
```
cd mobile
./tool/ipad_xcode_hazirla.sh https://icerik-konu-anlatimi.akeakademi-test.pages.dev
open ios/Runner.xcworkspace
```
Xcode: Runner → Signing & Capabilities → Team = Personal Team (otomatik imza açık) → üst çubukta iPad'ini seç → ▶ Run.
(Betik paket kimliğini benzersiz yapar: `com.akeakademi.test.<kullanıcı>`; aynı kimlik başkasında kayıtlıysa betiğe 2. argüman ver.)
İlk açılışta iPad: Ayarlar → Genel → VPN ve Aygıt Yönetimi → geliştirici → Güven.
Xcode Run yerine terminalden: `flutter run -d <iPad-adı> --dart-define=AKE_API=https://icerik-konu-anlatimi.akeakademi-test.pages.dev`

## Doğrulama (uygulama içinde)
- Giriş: `ipad-test@example.com` + sana iletilen tek kullanımlık 8 haneli kod (7 gün geçerli). Kodu sohbetten/benden iste; yeniden üretilebilir.
- Çıktıyı sat: Ayarlar'da sürüm/adres gösteriyorsa `icerik-konu-anlatimi.akeakademi-test.pages.dev` olmalı. Production adresi görürsen DUR.
- Sonra `docs/gercek-cihaz-isaretlenebilir-liste.md` C ve D bölümü.

## Ortak hesapla üç platform eşitleme (D bölümü için tek hesap)
Aynı e-postayla üç platforma giriş istiyorsan tek e-posta + ayrı kod gerekir (kod tek kullanımlık): önce web, sonra Android, sonra iPad için sırayla üç ayrı kod üretilir. Hazır: `web-test@`, `android-test@`, `ipad-test@example.com` AYRI hesaplardır; aynı hesap için "ortak-test@example.com" ile üç kod üretilmesini iste.

## Bilinen sınırlar
- CI'daki iOS derleme/test işi yeşil (imzasız); iPad simülatör sürüşü (AI Studio) zaman aşımında kırmızı — gerçek iPad bu yüzden önemli.
- iOS taşma riskleri: hesap-sil ~182 px, ai-sohbet ~26 px (önceki turlardan açık not).
