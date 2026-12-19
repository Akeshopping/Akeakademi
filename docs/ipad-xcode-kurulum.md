# iPad'e test kurulumu (MacBook + Xcode + ücretsiz Apple hesabı)

**Durum:** Bu belge hazırlıktır. iPad'e kurulum henüz YAPILMADI; simülatör sonuçları gerçek iPad başarısı sayılmaz.
Bu yol mağaza/TestFlight değildir. Ücretsiz hesapla: uygulama iPad'de **7 gün** çalışır (sonra yeniden Run gerekir), **satın alma (In-App Purchase) test edilemez**, Premium için test erişim kodu gerekir.

## Önce hazırla (bir kez)
1. MacBook'ta Xcode'u App Store'dan kur ve bir kez aç (ek bileşenleri yüklesin).
2. Flutter'ı kur: https://docs.flutter.dev/get-started/install/macos
3. Xcode → Settings → Accounts → ücretsiz Apple ID'ni ekle (Personal Team oluşur).
4. iPad'i kabloyla Mac'e bağla, iPad'de "Bu bilgisayara güven". iPad: Ayarlar → Gizlilik ve Güvenlik → **Geliştirici Modu** açık (iPad yeniden başlar).

## Kurulum
1. Depoyu indir, bu dalı al (`icerik/konu-anlatimi`).
2. Terminal: `cd mobile && ./tool/ipad_xcode_hazirla.sh https://icerik-konu-anlatimi.akeakademi.pages.dev`
   (Adres Preview'dur; Production adresini betik reddeder.)
3. `open ios/Runner.xcworkspace` → sol listeden **Runner** → **Signing & Capabilities** → Team: *Personal Team*.
   "Bundle Identifier already in use" derse betiği ikinci parametreyle benzersiz bir kimlikle yeniden çalıştır.
4. Üstte hedef cihaz olarak iPad'ini seç → ▶ Run.
5. iPad'de ilk açılışta: Ayarlar → Genel → VPN ve Aygıt Yönetimi → geliştirici profiline güven.

## Test akışı
`docs/gercek-cihaz-test-senaryolari.md` içindeki adımlar. Her adımı ✅/❌ + ekran görüntüsüyle bildir. Sentetik e-posta kullan, gerçek öğrenci hesabı kullanma.
