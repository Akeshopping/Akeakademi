# Android tablet emülatörü: çökme nedeni ve kararlı yapılandırma

Tarih: 23 Aralık 2026. Bu belge yalnız **CI emülatörünü** anlatır; gerçek Android tablet sonucu değildir.

## Sonuç

Çöken uygulama değil, emülatörün **ekran kartını yazılımla taklit eden katmanıydı**. Bellek ve çekirdek sayısı neden değildir.

| | Eski | Yeni |
|---|---|---|
| Emülatör | her koşuda en yeni (37.3.10) | **36.1.9** (yapı 13823996), sabit |
| Grafik | `-gpu swiftshader_indirect` (eski SwiftShader GLES 4.0.0.1) | **`-gpu swangle_indirect`** (ANGLE + SwiftShader Vulkan) |
| Sistem | Android 14 (API 34) google_apis x86_64 | aynı |
| Ekran | 820×1180 / 1180×820 dp, 208 dpi | aynı |

İki ayrı hata vardı; yalnız birini düzeltmek yetmiyordu:

1. **Eski SwiftShader GLES motoru.** Çıkış 139 (SIGSEGV). Bütün dökümlerde çöküş, motorun çalışırken ürettiği kodun aynı noktasında (`…d3e`). 36.1.9 ve 37.3.10'da aynı.
2. **37.x emülatörünün GLES çözücüsü.** SwANGLE ile birkaç saniyede çıkış 132 (Illegal instruction); çekirdek dökümlerinde hep `libgfxstream_backend.so + 0x7e356b`. 36.1.9'da yok.

## Denemeler (her satır CI günlüğünden)

| Tur | Koşu | Emülatör · grafik | Sonuç |
|---|---|---|---|
| Önceki | (14 geçerli koşu) | 37.3.10 · swiftshader_indirect | 10 çöküş |
| 1 | 51167320174 | 37.3.10 · swangle, lavapipe, swiftshader (4 GB, 2 çekirdek) | 13/13 çöküş |
| 2 | 51170919565 | 36.1.9 · swiftshader_indirect | 9 işte 7 çöküş |
| 3 | 51173941090 | 36.1.9 · guest / swiftshader 160 dpi | 6 işte 5 çöküş |
| 4 | 51177069271 | 36.1.9 · **swangle_indirect** | **0 çöküş** (8 emülatör açıldı; 1 işte sistem imajı inmedi) |
| 5 | 51179952379 | 36.1.9 · **swangle_indirect** | **0 çöküş, 9/9 iş geçti** |
| 6 | 51183417444 | aynı ayar, asıl CI işinde (APK emülatör açıkken derleniyor) | Emülatör çökmedi; 1180 dp'lik 2 iş düştü: Gradle ~10 dk sürerken Android'in sistem servisi yanıt veremeyip kapandı (Watchdog), uygulama kurulamadı |
| 7 | 51191160843 | aynı ayar, asıl CI işinde, APK önceden derleniyor | **5/5 tablet işi geçti** (820/1180 × 1.0/1.5, döndürme ve bölünmüş ekran), iş süresi 12–21 dk |
| 8 | 51341521708 | aynı ayar, PR #94 | Emülatör çökmedi. 820 × 1.5, 1180 × 1.5 ve pencere işi geçti. 820 × 1.0 düştü, 1180 × 1.0 60 dakikada bitmedi: Android açılıştan hemen sonra uygulama penceresini yeniden kurdu, sürücü kapanan eski pencereye takıldı, test hiç başlamadı |
| 9 | 51355843647 | sakinleşme beklemesi + bağlantı sınırı, PR #94 | 820 ve 1180, × 1.0 ve × 1.5: dört iş de geçti, yineleme kullanılmadı. Pencere işi × 1.0'da düştü: bölünmüş ekrandan çıkış komutu sonuçsuz kaldı, pencere 553 dp'de kaldı; × 1.5 geçti |
| 10 | 51363243975 | çıkış doğrulaması, PR #94 | 820 ve 1180, × 1.0 ve × 1.5: dört iş yine geçti; telefon yürüyüşü ve iPhone simülatörü geçti. Pencere işi × 1.0'da geçti, × 1.5'te düştü: Ayarlar kapandı ama sistem bölmeyi kapatmadı (SystemUI: `mainChildren=0 sideChildren=1`) |
| 11 | 51371058291 | removeFromSideStage, PR #94 | 820 × 1.0, 820 × 1.5, 1180 × 1.0 ve telefon geçti. 1180 × 1.5 düştü: sürücü yine bağlanamadı, durdurulan flutter 0 ile kapandığı için yineleme devreye girmedi (betik hatası). Pencere işi asılı kaldı: yedek yol uygulamayı ana ekrana dönerek arka plana aldı, test dondu (betik hatası) |
| 12 | 51382202248 | ortak sürüş kodu, PR #94 | 820 ve 1180, × 1.0 ve × 1.5: dört iş yineleme olmadan geçti; telefon ve iPad simülatörü geçti. Pencere işi dondu: Ayarlar'ı yeniden açmak uygulamayı arka plana aldı (betik hatası), iş elle durduruldu |

6. turdan sonra asıl işte de APK, emülatör açılmadan derlenir (4. ve 5. turdaki sıra).

4. turda çöküş bitince önceden görünmeyen üç konu ortaya çıktı ve 5. turdan önce düzeltildi:

- Yürüyüş testi, klavye açılıp kapanırken kayan düğmeye dokunuyordu (2 iş). Test artık yerleşimin oturmasını bekliyor; hiçbir denetim kaldırılmadı, düğme bulunamazsa test yine düşer.
- Döndürme isteği cihazda etkisiz kalıyordu. Betik artık ekranın döndüğünü sistemden okuyor, dönmediyse başka yol deniyor; pencere ölçüsü değişmezse test düşer.
- Sistem imajı indirmesi bir kez yarıda kesildi; indirme en çok 3 kez denenir.

## 5. ve 7. turda doğrulananlar (emülatör)

- Ekran yürüyüşü: 820 ve 1180 dp × yazı 1.0 ve 1.5, 5. turda her biri iki ayrı işte, 7. turda bir kez.
- Döndürme ve gerçek bölünmüş ekran (yanında Ayarlar): dikey 820×1120, yatay 1180×760, bölünmüş 553×760 dp; yazı 1.0 ve 1.5. Soru seçimi, çözüm, süren deneme ve cevap sayısı pencere değişince korunuyor; cevap ikinci kez gönderilmiyor.

## Sınırlar

- Yazılım grafikli emülatördür: akıcılık, dokunma hissi, kalem ve üretici arayüzleri (Samsung vb.) ölçülmez. Gerçek tablet testi ayrıca gerekir.
- Telefon emülatörü işi değiştirilmedi (en yeni emülatör, swiftshader_indirect); bugüne dek çökmedi.
- Emülatör sürümü yükseltilecekse önce bu iş yeni sürümle denenmeli.
- Yayın adayı dalında tablet işi hâlâ atlanıyor (`mobil.yml`, gerekçesi eski çökme). Gerekçe ortadan kalktı; yeniden açmak ayrı karardır.
- 8. turdan sonra: uygulama açılmadan önce sistem yapılandırmasının 45 saniye değişmemesi beklenir (`SISTEM_SAKIN`). Sürücü 300 saniyede bağlanamazsa sürüş durdurulur ve yalnız bir kez yinelenir (`TABLET_BAGLANTI_TEKRAR`). Sürücü bağlandıysa test başlamıştır; hiçbir test hatası, eksik görüntü ya da ölçü hatası yinelenmez (`tests/emulator-tablet.test.mjs`).
- 9. turdan sonra: bölünmüş ekrandan çıkıldığı sistemden okunur, çıkılmadıysa komut en çok üç kez denenir (`BIRLESTIRME`). Testin pencere ölçüsü denetimi aynıdır.
- 10. turdan sonra denenen `removeFromSideStage` ve ana ekrana dönme yolları işe yaramadı, kaldırıldı.
- 11. turdan sonra: süresi dolan sürüş her zaman hata sayılır ve bir kez yinelenir; pencere işi de aynı ortak kodu kullanır (`tool/emulator_surus.sh`). Pencereyi yeniden kuran sistem ayarı günlüğe yazılır.
- 12. turdan sonra: bölme açık kalırsa ekran döndürülerek kapatılır, uygulama hiç arka plana alınmaz. Başladıktan sonra 8 dakika günlük yazmayan test donmuş sayılır ve işi düşürür; yinelenmez.
