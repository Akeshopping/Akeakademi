# Preview APK · gerçek cihaz kısa test listesi (7 Aralık 2026)

**Durum: HİÇBİRİ YAPILMADI.** Bu bir listedir. Yapılmadan "gerçek cihazda görüldü" yazılmaz. Yalnız Preview; Production'a ve gerçek öğrenci hesabına dokunulmaz.

## Önce bilmen gerekenler
- **Hangi APK:** #59'un (entegrasyon) en son geçen CI koşusunun `ake-akademi-android-debug-magaza-sandbox` çıktısı. Bu çıktı 7 Aralık'ta düzeltilmeden önce **yanlış sunucuya (#53'ün adresine)** bağlanıyordu; düzeltme (commit a52ad7b2) sonrası koşunun APK'sını kullan. Telefonda Ayarlar sayfasının en altındaki "test sürümü · sunucu: …" satırı `yayin-entegrasyon` adresini göstermeli; değilse testi durdur.
- **iPhone/iPad:** imzalı yapı ve TestFlight **yok** → gerçek iPhone/iPad testi **yapılamaz**. Elinde yalnız CI iOS simülatörü derlemesi var (ekranlarını göremedim). Tablet için Android tablet gerekir; yoksa "yapılmadı" kalır.
- **Mağaza sandbox (Play/App Store satın alma) ayrı bir testtir**, bu listede YOK; satış kapalı. Ayrı bölümde en altta.
- **Test hesabı:** yalnız kendi test e-postan (arkadaşının gerçek hesabı ve e-postası kullanılmaz). Giriş kodunu bana yazma; ben kod/şifre istemem. Preview'da e-posta gönderimi (Resend) çalışıyor mu bilmiyorum; kod gelmezse "bekliyor" yaz, başka yol deneme.

## Senin telefonunda yapacakların (S = sen, C = ben, telefonda yapamam)
| # | Adım | Beklenen | Sorumlu |
|---|---|---|---|
| 1 | APK'yı indir (GitHub Actions çıktısı, zip içinden), telefona kur | Açılır, "Yapılandırma hatası" çıkmaz | S |
| 1b | Ayarlar'ın en altındaki "sunucu:" satırına bak | Satır Preview adresini gösterir (ör. `yayin-entegrasyon.akeakademi.pages.dev`); `…-pr53…` veya Production adresi görünürse DUR, yanlış APK | S (ekran görüntüsü) |
| 2 | Misafir olarak aç; Ana ekran, Soru çöz, Ayarlar'a bak; ekranı yan çevir | Metin kesilmez, düğmeler görünür | S (ekran görüntüsü at) |
| 3 | Giriş: test e-postanla kod iste, kodu gir | Giriş olur; kod gelmezse "kod gelmedi" yaz | S |
| 4 | Soru çöz: 5 soru çöz, birini yanlış yap | "Doğru cevap / Senin cevabın" görünür; açıklama yalnız varsa | S |
| 5 | 3. soruda uygulamayı kapat (arka plandan at), tekrar aç | Ana ekranda "Kaldığın yerden devam et" kartı; devam edince 3. sorudan sürer, **yeni hak düşmez** | S |
| 6 | Deneme başlat (süreli), 1 dk sonra uygulamayı sil-yeniden kur, giriş yap, devam et | Süre sunucudaki değerden gelir **yalnız migration 0004 uygulanmışsa**; uygulanmamışsa varsayılan süre (beklenen, hata değil) | S; migration kararı sende |
| 7 | Süresi dolmuş/bitmiş bir oturumu devam ettirmeyi dene (24 saat sonra) | "Oturum devam ettirilemiyor" + "Geri dön"; boş "Tekrar dene" YOK | S |
| 8 | Hesap ayrımı: Çıkış yap → ikinci bir test e-postasıyla giriş | İkinci hesapta birinci hesabın devam kartı, ilerlemesi, yanlışları **görünmez** | S |
| 9 | Hesap silme: yalnız bu test hesabında Ayarlar → Hesabımı sil → onay yaz | Çıkış yapılır; aynı e-postayla yeni giriş boş hesap açar | S |
| 10 | Uçak modu: soru çözerken ağı kes | Anlaşılır hata, yarım kayıp yok | S |
| 11 | Büyük yazı (telefon ayarlarından yazı boyutu en büyük) ile Ana, Plan, Soru | Taşma/kesilme yok | S (ekran görüntüsü) |
| 12 | TalkBack açık: Ana ekran, bir soru, alt gezinme | Her düğme anlamlı okunur (ör. "194 gün, YKS 2027") | S |
| 13 | Her adımdan sonra veri doğrulaması | Test hesabı satırlarında beklenen değişiklik (oturum, silme sonrası satır yok); yalnız SELECT | C (sen "bitti" deyince) |

## Mağaza sandbox (ayrı, şimdilik YAPILAMAZ)
Play kapalı test kanalı ve lisans test hesabı + App Store sandbox hesabı gerekir; imzalı AAB/TestFlight yok. Satış kapalı kaldığı için bu test yayın engelleyicisi değil, **satış açılmadan önce** zorunlu.

## Sonuç yazma kuralı
Her satır için "geçti / kaldı / yapılmadı" + ekran görüntüsü. Cihaz modeli ve Android sürümünü yaz.
