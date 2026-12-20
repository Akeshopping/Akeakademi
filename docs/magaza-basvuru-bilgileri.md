# Google Play ve App Store başvuru bilgileri (hazır metin)

Kaynak gerçekler: `/gizlilik/`, `/hesap-silme/`, `mobile/pubspec.yaml`, `docs/magaza-odeme-kurulum.md`. Yayın/gönderim ayrı onayla yapılır; bu belge yalnız hazırlıktır.

## Ortak bilgiler
| Alan | Değer |
|---|---|
| Uygulama adı | AKE Akademi |
| Android paket / iOS paket | `com.akeakademi.ake_akademi` / `com.akeakademi.akeAkademi` |
| Sürüm | 0.1.0 (build 1) — yayın öncesi sürüm numarası kararı sende |
| Kategori | Eğitim |
| Dil | Türkçe |
| Gizlilik politikası URL | https://akeakademi.com/gizlilik/ |
| Hesap silme URL (Play zorunlu) | https://akeakademi.com/hesap-silme/ |
| Destek e-postası | info@akeakademi.com |
| Geliştirici/satıcı | Ali Kaan Eren (AKE Akademi), Adapazarı/Sakarya |
| Hedef kitle | YKS'ye hazırlanan lise/mezun öğrenciler; yaş grubu ve çocuklara yönelik olup olmadığı mağaza anketinde SENİN beyanınla belirlenir (tahmin edilmedi) |
| Reklam | Yok |
| Ücretli içerik | Yalnız mağaza abonelikleri: `atilim_aylik`, `atilim_yillik`, `premium_aylik`, `premium_yillik` |

## Mağaza metni (taslak)
- **Kısa açıklama (≤80):** YKS için soru çöz, deneme çöz, planını ve ilerlemeni takip et.
- **Uzun açıklama:** AKE Akademi, YKS'ye hazırlanan öğrenciler için soru bankası, deneme sınavları, yanlış defteri, çalışma planı ve ilerleme takibini tek yerde toplar. Ücretsiz planda günlük 20 soru ve ayda 1 deneme hakkın vardır. Premium planlarda sınırlar kalkar ve AI öğretmen kullanılabilir. Hesabın web sitesiyle ortaktır: telefonda, tablette ve bilgisayarda aynı ilerlemeyi görürsün. Soru havuzu yalnız eğitmen onayından geçen sorulardan oluşur.
- **Abonelik açıklaması (Apple zorunlu):** süre, fiyat, otomatik yenileme, iptalin mağaza hesabından yapıldığı; uygulama içinde gizlilik politikası ve kullanım koşulları bağlantısı (mevcut).
- Ekran görüntüleri: gerçek cihaz/emülatör görüntüsü gerekir; iPad ve Android tablet için ayrıca. **Şu an gerçek tablet/iPad görüntüsü yok** (emülatör/simülatör koşuları 941236a'da başarısız, bkz. `yayin-adayi-entegrasyon.md`).

## Mağaza beyanları ↔ gerçek kod (21 Aralık; tahmin YOK, her satırda kod kanıtı)
Yaş derecelendirmesi ve Play "Veri güvenliği"/Apple "Gizlilik" anketlerinin resmî cevaplarını mağaza formunda SEN doldurursun; aşağıdakiler o formlara temel olacak, kodla doğrulanmış olgulardır. Derecelendirme sonucu burada tahmin edilmedi (anket sonucu belirler).

| Konu | Kodda ne var (kanıt) | Beyan notu |
|---|---|---|
| Hesap verisi | E-posta (kod ile giriş), web'de isteğe bağlı Google girişi (`functions/api/hesap/[[yol]].js`: google/google-donus); parola yok | Toplanan: e-posta, (Google'da ad + hesap kimliği) |
| Çalışma verisi | Çözülen sorular, denemeler, yanlış defteri, plan, ilerleme hesabına yazılır (`veri`, `ilerleme_olay`, `soru_oturum*`) | "Uygulama etkileşimi" |
| AI öğretmen (web + mobil) | `functions/api/ai.js` metni Anthropic API'ye (`api.anthropic.com`) iletir; sunucu içerik/görsel SAKLAMAZ (yalnız `gider` sayacı: gün/kaynak/model/adet/token). Web istemcisi: plan ve deneme yorumunda `studentCtx()` ile alan, hedef, günlük hedef, deneme sonucu, zayıf konular gider; ad/e-posta/hesap kimliği gönderilmez | Üçüncü tarafa aktarım: Anthropic, yalnız cevap üretimi |
| Görsel yükleme | YALNIZ web: soru fotoğrafı (`<input type=file>`, istemci 1600 px'e küçültüp JPEG yapar), `/api/ai` içinde imza doğrulamalı; D1/R2'ye yazılmaz. Mobil uygulamada kamera/galeri/dosya paketi YOK (`pubspec.yaml`) | Mobil beyanında kamera/foto toplanmaz; web gizlilik metninde görsel yazılı (düzeltildi) |
| Analitik/reklam/izleme | Kodda gtag/Sentry/Firebase/Crashlytics vb. yok (grep: index.html, sw.js, mobile/lib, pubspec) | "Takip yok"; reklam yok |
| Yazı tipi | Yazı tipleri gömülü (data URI / asset); `fonts.googleapis/gstatic` hiçbir yerde yok | Eski metindeki "Google Fonts" iddiası YANLIŞTI → kaldırıldı |
| Bildirim | Web: Web Push (izinle, `push` tablosu). Mobil: bildirim paketi/izni YOK (`odak.dart`: "süre dolunca bildirim gelmez") | Eski metin mobilde bildirim kaydı diyordu → düzeltildi |
| Abonelik | Mobil: yalnız `in_app_purchase` (Play/StoreKit) + sunucu doğrulaması (`/api/hesap/magaza/dogrula`); web ödemesi Shopier. Mağaza işlemi sunucuda `magaza_islem` | Apple/Google'a ödeme; kart verisi bizde yok |
| Hesap silme | Web "Hesabımı sil" + mobil Ayarlar; `POST /api/hesap/sil`: push, soru oturumları, ilerleme olayları, rota, net kurtarma, soru raporları, sosyal veri tek batch'te silinir; `magaza_islem.kid`='silindi' (kayıt kalır, hesap bağı kopar); ücretsiz kota için e-postadan türetilen takma adlı kayıt kalabilir | `/hesap-silme/` ve `/gizlilik/` bunu yazıyor; abonelik mağazadan ayrıca iptal edilir (sayfada yazılı) |
| Yaş | Kodda yaş kapısı/doğum tarihi alanı yok; politika "18 yaş altı veli bilgisiyle" diyor | Kullanıcı kitlesi 18 yaş altını kapsayabilir → mağaza çocuk/aile politikaları ve derecelendirme anketi dikkatle, senin hukuki teyidinle doldurulmalı |

**Düzeltilen yanlış beyanlar (kodla çelişiyordu):** (1) Google Fonts iddiası, (2) mobilde bildirim kaydı, (3) AI'ya yalnız soru metni gittiği (görsel + çalışma özeti de gidiyor). Testi: `tests/yasal-sayfalar.test.mjs`.

**Hâlâ senin kararın:** adres/ad bilgisi KVKK veri sorumlusu olarak `/gizlilik/` ve `ayar.js` içinde herkese açık (kaldırmadım; mağazalar satıcı adresi isteyebilir). İşlenen veri kategorilerinin hukuki sınıflandırması (ör. "paylaşım" tanımı) için hukuk teyidi.

## İmzalama ve sandbox ödeme: eksikler
| Eksik | Durum | Kim |
|---|---|---|
| Android yükleme anahtarı (Secrets: `ANDROID_UPLOAD_KEYSTORE_BASE64`, `_STORE_PASSWORD`, `_KEY_ALIAS`, `_KEY_PASSWORD`) | Secret'ların varlığı proxy'den okunamadı; CI'daki AAB adı hâlâ `IMZASIZ-play-e-yuklenemez`; son AAB (17363490668) imzasız | Sen: anahtar üret, Secret ekle |
| Play Console hesabı + kapalı test (kişisel hesapta 12 kişi/14 gün şartı güncel mi Console'dan doğrula) | Doğrulanmadı | Sen |
| Play abonelik ürünleri + lisans testçileri + hizmet hesabı | Yapılmadı | Sen (`magaza-odeme-kurulum.md` A) |
| Apple Developer üyeliği, App ID, sertifika/profil, TestFlight | Repoda `DEVELOPMENT_TEAM`/yükleme iş akışı yok; CI yalnız `--no-codesign` | Sen (üyelik), ben (iş akışı) |
| App Store IAP anahtarı (.p8, Issuer, Key ID) + sandbox kullanıcı | Yapılmadı | Sen (B) |
| Cloudflare Preview değişkenleri `AKE_MAGAZA=sandbox` ve IAP/Play anahtarları | İzole ortamda yok; Production'a EKLENMEZ | Sen (Secret), ben (doğrulama) |
| Gerçek cihazda sandbox satın alma | Yapılmadı; debug APK ile Play Billing test edilemez, imzalı AAB + kapalı test gerekir | Sen + ben |

**Dürüst takvim:** Play kapalı test şartı ve Apple üyelik/inceleme süreleri nedeniyle 1 Ocak'ta mağaza yayını, bu adımlar bugün başlamadıysa gerçekçi değildir. Web yayını bundan bağımsızdır.

## Private geçişinden önce silinebilecek eski artefaktlar (YALNIZ LİSTE, silinmedi)
Depo şu an **Public** (GitHub API: `private=false`). Public depoda Actions dakikası/depolama ücretsiz; **Private'a geçince** Free plandaki depolama (500 MB) ve dakika (2.000/ay, macOS ×10) kotası devreye girer.
- Süresi dolmamış artefakt: **1220 adet, 30,71 GB** (önceki "≈7,4 GB" yalnız ilk sayfaları sayıyordu; düzeltildi).
- Korunacak (her ad için en yeni + 2ba02a3 APK'sı 17369998734): **25 adet, 0,39 GB** → `docs/yayin-adayi/korunan-artefaktlar.tsv`.
- Silinebilir aday: **1195 adet, 30,32 GB** → `docs/yayin-adayi/silinebilir-artefakt-adaylari.tsv` (id, ad, boyut, tarih, sha, koşu).
- Koruma kuralı: 941236a'daki başarısız emülatör/iPad koşularının kanıtları ve 2ba02a3 sandbox APK korunur. Silme **senin onayınla** (`gh api -X DELETE repos/Akeshopping/Akeakademi/actions/artifacts/<id>`); onaydan önce silme yapılmadı.
- Not: 500 MB'a inmek için korunan 0,39 GB sınırın içinde; yeni CI koşuları yine kota yer.

## Maliyet kontrolü (hiçbir şey değiştirilmedi)
- **GitHub (faturalama sayfası, 21 Aralık):** Aralık brüt ölçülü kullanım **$470,31**, "included usage" indirimi **$470,31** → net $0; hepsi `Akeakademi` deposundan. Plan: GitHub Free. Bu indirim depo Public olduğu için; **Private'a geçişte aynı kullanım ücretlenir** (iOS/macOS koşuları dahil). Bütçe/uyarı ayarları değiştirilmedi.
- **Cloudflare:** daha önce panelde $5 gecikmiş bakiye penceresi görülmüştü; yalnız kapatıldı, ödeme yapılmadı. Bu turda yeniden okunmadı (yalnız salt okunur kaldı). Pages Git entegrasyonu `icerik/konu-anlatimi` dalını izole projede otomatik dağıtıyor; maliyet değişikliği yok.
