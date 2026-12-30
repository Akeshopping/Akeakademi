# Google Play ve App Store · dış bağımlılıklar, eksikler, süreler

Yazılım geliştirme süresiyle MAĞAZA süreleri ayrıdır. Aşağıdakiler senin hesaplarında yapılacak, kod dışı işlerdir. Süreler tahmindir; mağaza kararı bizim elimizde değil, tarih garantisi veremem.

## Ortak
| Eksik | Kim | Not |
|---|---|---|
| Uygulama gizlilik politikası ve hesap silme web adresi (herkese açık) | Sen/ben | Hesap silme uygulama içinde var; mağazalar ayrıca web adresi ister |
| Destek e-postası, mağaza metinleri, ekran görüntüleri (telefon + tablet/iPad) | Sen/ben | Gerçek cihaz/emülatör ekran görüntüsü; sahte önizleme olmaz |
| Yaş/içerik derecelendirme, veri güvenliği formları | Sen | Soru çözümü + e-posta hesabı + satın alma verisi beyanı |
| Abonelik/ürün kimlikleri ve fiyatlar (`docs/magaza-odeme-kurulum.md`) | Sen | Sunucu doğrulaması için hizmet hesabı/anahtarlar yalnız Cloudflare Secret'a girer |

## Google Play
- **Eksik/kontrol:** Play Console geliştirici hesabı (tek seferlik ücret; kişisel hesap için **kapalı test şartı: en az 12 test kullanıcısı, 14 gün kesintisiz** — yeni kişisel hesaplarda zorunlu; güncel şartı Console'dan doğrula).
- **İmzalama:** Play Uygulama İmzalama + yükleme anahtarı (upload key) üretimi; CI'daki AAB şu an **imzasız**, Play'e yüklenemez. Anahtar sende kalır, GitHub'a Secret olarak girilir (bana gönderme).
- **Ödeme testi:** Play Console'da ürünler + lisans test hesapları + sunucu için hizmet hesabı (`GOOGLE_PLAY_HIZMET_HESABI`). Test, kapalı test kanalına yüklenmiş imzalı AAB ile yapılır (debug APK ile olmaz).
- **Süre:** Kapalı test en az ~14 gün (şart geçerliyse) + inceleme genelde günler. **1 Ocak'ta yayın, kapalı test zaten başlamadıysa gerçekçi değil.**

## App Store / iPad-iPhone
- **Eksik:** Apple Developer Program üyeliği (yıllık ücretli); ücretsiz Apple hesabı yalnız kendi cihazına 7 günlük kurulum verir, TestFlight/mağaza/uygulama içi satın alma testi vermez.
- **İmzalama:** App ID `com.akeakademi.akeAkademi`, In-App Purchase yeteneği, dağıtım sertifikası/profil, App Store Connect kaydı. Repoda `DEVELOPMENT_TEAM`/entitlement/yükleme iş akışı yok; üyelik sonrası ayrı iş.
- **Ödeme testi:** App Store Connect'te abonelik ürünleri + sandbox test kullanıcısı + sunucu doğrulaması için `APPLE_IAP_*` anahtarları (Cloudflare Secret). TestFlight sürümü gerekir.
- **Süre:** Üyelik onayı günler; TestFlight dış test ve mağaza incelemesi genelde 1–3 gün, ret olursa tekrar eder.

## Ücretli içerik kuralı
Ücretli satış yalnız mağaza faturalamasıyla (mevcut karar). Web üzerinden mobil için ödeme yönlendirmesi yok.

## Önerilen sıra (bağımlılıkları kaldırmak için)
1. Bugün: Play Console hesabı aç, kapalı test için 12+ test kullanıcısı bul (gün sayacı başlasın). Apple Developer üyeliğini başlat.
2. İzole test ortamı + gerçek cihaz listesi (yazılım tarafı).
3. İmza anahtarları → imzalı AAB/IPA → mağaza ödeme sandbox testi.
4. Gizlilik/hesap silme sayfaları, mağaza metinleri, ekran görüntüleri.
5. İnceleme gönderimi (senin onayınla).
