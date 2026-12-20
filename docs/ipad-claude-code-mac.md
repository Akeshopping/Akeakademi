# MacBook'ta Claude Code ile iPad kurulumu

Önkoşul (yalnız bunlar senin elinde olmalı): MacBook'ta Claude Code, Xcode (App Store), Xcode → Settings → Accounts'ta Apple kimliğin (ücretsiz hesap yeter), iPad USB ile bağlı + "Bu bilgisayara güven" + Geliştirici Modu AÇIK. Şifre/anahtar Claude'a verilmez.

## Claude Code'a yapıştıracağın istem
> Depo: Akeshopping/Akeakademi, dal `icerik/konu-anlatimi` (klonla; GitHub girişini ben yaparım). `mobile/` klasöründe önce `./tool/ipad_mac_otomatik.sh --kontrol` çalıştır, eksik ön koşulları (Flutter, CocoaPods vb.) brew ile kurabildiklerini kur, kuramadıklarını (Xcode, Apple hesabı girişi, iPad güveni) bana söyle. Sonra `./tool/ipad_mac_otomatik.sh` ile iPad'e kur. SADECE izole test adresini kullan (`https://icerik-konu-anlatimi.akeakademi-test.pages.dev`). Production/main/canlı D1'e dokunma, kod değiştirme, push etme. Hata olursa çıktıyı olduğu gibi göster, tahminle düzeltme yapma.

## Betik ne yapar
`mobile/tool/ipad_mac_otomatik.sh`: ön koşul denetimi (macOS, Xcode, Flutter, CocoaPods, bağlı iPad, Xcode takımı) → `ipad_xcode_hazirla.sh` (benzersiz paket kimliği, bağımlılıklar, imzasız derleme) → takım kimliğini projeye yazar → `flutter run -d <iPad>` ile kurar. Production benzeri adresi reddeder.
`--kontrol` hiçbir şey kurmaz/derlemez.

## Senin kalan adımların (otomatikleşemez)
1. iPad ilk açılış: Ayarlar → Genel → VPN ve Aygıt Yönetimi → geliştirici → Güven.
2. Giriş kodu: gerçek e-posta (Resend) açıldıysa uygulamadan kod iste; açılmadıysa bana "yeni kod" yaz.
3. `docs/gercek-cihaz-isaretlenebilir-liste.md` C ve D bölümünü işaretle.

## Sınırlar
- Ücretsiz hesap: 7 gün imza, In-App Purchase yok. Betik Mac'te denenmedi (Linux'ta yalnız sözdizimi ve `--kontrol` mantığı doğrulandı); ilk gerçek koşuda hata çıkabilir, çıktıyı bana ilet.
