# Gerçek cihaz kontrolü · hazırlık (2026-12-05; APK ve test planı 2026-12-07'de güncellendi, PR #53)

**Durum:** Aşağıdaki cihaz adımlarının HİÇBİRİ yapılmadı. Bu belge yalnız hazırlıktır; gerçek telefon veya mağaza sandbox kanıtı değildir.

## 1) Android APK (CI çıktısı, doğrulananlar) · GÜNCEL (2026-12-07, ağ hatası düzeltmesi)
- İş: `Mobil (Flutter) + sunucu testleri` koşusu 47812335808, kod commit'i `8922b29` (CI birleşme commit'i `576bb87` = `8922b29` + `main` tabanı `93c46c5`). Sonraki yalnız-belge commit'leri APK'yi değiştirmez.
- Artifact: `ake-akademi-android-debug-magaza-sandbox` (id 16055263592, zip 80.591.335 bayt, süresi 2026-12-21'de dolar). Bağlantı (GitHub girişi ister): https://github.com/Akeshopping/Akeakademi/actions/runs/47812335808/artifacts/16055263592
- APK: `app-debug.apk`, 159.658.692 bayt, SHA-256 `7838fa48ca1c7fb6f6b6f20b41e1d05e9204d0feb15fca0753e81b22365dffef` (CI günlüğünden okundu; indirilen dosyadan HESAPLANMADI).
- Gömülü API adresi: `https://yayin-oncesi-site-mobil.akeakademi.pages.dev`; derleme adımı adresi APK içinde arar, eski `ozellik-net-kurtarma` ya da `mobil-ake-ilk-surum` adresi varsa kırmızı olur; adım yeşil.
- **Kurulu APK kendiliğinden GÜNCELLENMEZ.** Bu bir mağaza sürümü değil, elle kurulan debug APK; telefonda eski sürüm yeni sürümle kendiliğinden yer değiştirmez. Yeni APK'yi elle kurmak gerekir. CI her çalışmada yeni bir debug anahtarı üretiyor olabilir; bu durumda Android eski uygulamanın üstüne kurmayı "imza çakışması" diye reddeder ve eskisini önce kaldırman gerekir (kaldırınca telefondaki oturum silinir, sunucudaki hesap silinmez). Bunu denemedim; iş akışında sabit bir debug anahtarı tanımlı değil.
- **Doğrulanamayan:** APK dosyasını buradan indiremedim (ağ izni yok); bağlantının tarayıcıda açıldığını ve zip'in indiğini görmedim.
- **Sınır:** Bu debug APK Play'den kurulmaz. Play faturalama (A1–A16) için Play kapalı test kanalına yüklenmiş imzalı AAB gerekir. `Release AAB` işi AAB üretiyor ama artifact adı `…-IMZASIZ-play-e-yuklenemez`: GitHub Secrets'ta Android yükleme anahtarı yok (sırlara bakamıyorum; artifact adı bunu gösteriyor).
- Önceki APK (2026-12-05, commit `2da40ec`, run 47553411801) ağ hatası düzeltmesinden ÖNCEKİ sürümdür; testte kullanma.

## 2) Telefonda senin yapacağın sıra (Android, debug APK, Preview)
Hazırlık (sen): bilgisayarda GitHub'a girip zip'i indir, içinden `app-debug.apk`'yı telefona aktar, "bilinmeyen kaynaklardan yüklemeye" izin ver, kur. Test için yeni sentetik adres kullan: `alikaaneren13+zz-p49-5@gmail.com`. Kodu e-postandan kendin gir, bana yazma.

1. **Giriş:** Uygulama → e-posta → kod. Beklenen: giriş olur, Ayarlar'da e-posta `-5`.
2. **Başlangıç hakkı:** Soru çöz ekranında günlük hak **20** görünmeli. Farklıysa dur, ekran görüntüsü al.
3. **Hak uyarısı:** Bir konudan test başlat. Beklenen: başlamadan "Bu test günlük hakkından düşer" kutusu, "Başla · N soru hakkı" ve "Vazgeç". Önce Vazgeç'e bas: hak 20 kalmalı. Tekrar aç, Başla'ya bas: soru ekranı açılır, hak testteki soru sayısı kadar düşer (özet: Başla'dan önce düşmez).
4. **Soru çözme:** 3–5 soru cevapla, bitir. Gelişim ekranında sayılar bir kez artmalı.
5. ~~Çevrimdışı kuyruk~~ **ÇIKARILDI: mobilde çevrimdışı cevap kuyruğu yok** (aşağıdaki "Açık eksik" bölümü). Yerine isteğe bağlı kısa hata davranışı denemesi: uçak modunda bir soruyu cevapla; beklenen: "İnternet bağlantına ulaşılamadı" (ya da "Sunucudan cevap alınamadı; işlem yapılmış olabilir") metni, cevap KAYDEDİLMEZ; uçak modunu kapatıp Cevapla'ya tekrar bas: cevap bir kez kaydedilir, ilerleme iki katına çıkmaz.
6. **Premium / Net Kurtarma:** Premium erişimi olan bir test hesabı gerekir; bu hesap yok. Bunun için Preview test D1'ine bir erişim kodu satırı yazılması gerekir; ben senin onayın olmadan yazmadım. İstersen sentetik bir Premium kodu üretip yazarım, sen Ayarlar → Erişim kodu'na gir. Sonra: Menü'de "7 günlük rota" ve "AKE Net Kurtarma" görünür, Net Kurtarma görevi yalnız çözülmemiş soru verir; ücretsiz hesapta bu girişler YOK.
7. **Hesap silme:** Ayarlar → Hesabımı sil → onay. Beklenen: giriş ekranına dönülür; aynı adresle yeniden giriş yeni hesap açar. Silme sonrası sunucu tarafını ben D1'de kimlikle kontrol ederim.

Her adımda ✅/❌ ve ekran görüntüsünü bana ilet.

### Açık eksik: mobilde çevrimdışı cevap kuyruğu yok (koddan doğrulandı, cihazda denenmedi)
- `mobile/lib/ui/soru.dart` her cevabı hemen `/api/soru/cevap` ile gönderir; ağ yoksa cevap kaydedilmeden hata gösterilir, cevap yerelde saklanmaz.
- `IlerlemeSenkron` (`mobile/lib/veri/ilerleme.dart`) bir cevap KUYRUĞU değil: "şu oturumu ilerlememe işle" listesidir, bellekte durur (diske yazılmaz) ve yalnız başarılı bir cevaptan sonra dolar. Uygulama kapanırsa liste kaybolur; sunucuda kayıtlı cevaplar bir sonraki girişte süpürmeyle toparlanır.
- Web'deki `ake.wq` kuyruğu mobilde YOKTUR; web testleri mobilin çevrimdışı davranışını kanıtlamaz.
- Bu yüzden "uçak modunda cevapla, bağlanınca tek sefer işlensin" testi mobil için geçerli değil. Gerekirse ayrı bir iş olarak tasarlanır (kalıcı kuyruk, aynı `oturum+soru` için tek kayıt).

## 3) iPhone: eksikler
- CI'daki iOS işi **imzasız** derliyor (`flutter build ios --no-codesign`) ve simülatörde sahte sunucuyla ekran yürüyor. Gerçek iPhone'a kurulabilir paket (IPA) üretmiyor.
- TestFlight için eksik olanlar (hepsi senin Apple hesabında): Apple Developer üyeliği; App ID `com.akeakademi.akeAkademi` ve In-App Purchase yeteneği; App Store Connect'te uygulama kaydı; imzalama sertifikası (Apple Distribution) ve App Store provisioning profili; derlemeyi imzalayıp yükleyecek Mac/Xcode ya da CI'a eklenecek Apple anahtarları (App Store Connect API anahtarı ya da sertifika + profil); dahili test grubuna kendi Apple Kimliğin.
- Repoda iOS imzalama için `DEVELOPMENT_TEAM`, entitlement dosyası ya da yükleme iş akışı YOK. `ios/` klasörü `kur.sh` ile üretiliyor; `kur.sh` yalnızca görünen adı ayarlıyor. Bu yüzden IPA'yı şimdi üretemem; Apple hesap bilgisi olmadan eklemem de doğru olmaz.

## 4) Mağaza satın alma sandbox hazırlığı
- Şema: `migrations/0003_magaza.sql` ile `lib/magaza.js` içindeki `CREATE TABLE IF NOT EXISTS magaza_islem` AYNI sütunlarla (platform, ana, kid, urun, plan, durum, bitis, test, son_islem, oto_yenile, olusturma, guncelleme; PK platform+ana) ve `magaza_islem_kid` dizini. Preview test D1'de `magaza_islem` tablosu şu an YOK (sorguyla doğrulandı); mağaza modu açıkken ilk kullanımda kendiliğinden oluşur. Üretim D1'ine dokunmadım.
- Preview'da `AKE_MAGAZA` ve mağaza anahtarlarının tanımlı olup olmadığını göremiyorum (Cloudflare ortam değişkenleri bu oturumdan okunamıyor). Mod kapalıysa mağaza uçları 503 `kapali` döner.
- Gerekenler (senin yapacakların, ayrıntı `docs/magaza-odeme-kurulum.md`): Play Console'da `atilim_aylik`, `atilim_yillik`, `premium_aylik`, `premium_yillik` abonelikleri ve etkin temel planlar; lisans testi Gmail adresi; kapalı test kanalına imzalı AAB; Google hizmet hesabı JSON anahtarı. Apple tarafında aynı 4 ürün, sandbox test kullanıcısı, App Store Server API anahtarı (`.p8`, Issuer ID, Key ID). Cloudflare'de yalnız **Preview** ortamına `AKE_MAGAZA=sandbox`, `GOOGLE_PLAY_HIZMET_HESABI`, `APPLE_IAP_ISSUER_ID`, `APPLE_IAP_KEY_ID`, `APPLE_IAP_PRIVATE_KEY`, `MAGAZA_BILDIRIM_SIRRI`. Production'a hiçbir şey ekleme.
- Premium varsayılan olarak satışa kapalı (`AKE_MAGAZA_PREMIUM=acik` olmadıkça yalnız Atılım listelenir); `premium_*` ürün testleri bu yüzden ayrıca açılmayı bekler.
- Test listesi: `docs/magaza-test-listesi.md` (A1–A16, I1–I12). Hiçbir satırı çalıştırmadım.
