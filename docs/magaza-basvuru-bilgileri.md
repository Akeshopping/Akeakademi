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
| Hedef kitle | YKS'ye hazırlanan lise/mezun öğrenciler. 13–17 yaş kullanıcı olabilir → Play "Aileler" programına girmez; hedef yaş grubu 13+ seçilir, çocuklara yönelik DEĞİL |
| Reklam | Yok |
| Ücretli içerik | Yalnız mağaza abonelikleri: `atilim_aylik`, `atilim_yillik`, `premium_aylik`, `premium_yillik` |

## Mağaza metni (taslak)
- **Kısa açıklama (≤80):** YKS için soru çöz, deneme çöz, planını ve ilerlemeni takip et.
- **Uzun açıklama:** AKE Akademi, YKS'ye hazırlanan öğrenciler için soru bankası, deneme sınavları, yanlış defteri, çalışma planı ve ilerleme takibini tek yerde toplar. Ücretsiz planda günlük 20 soru ve ayda 1 deneme hakkın vardır. Premium planlarda sınırlar kalkar ve AI öğretmen kullanılabilir. Hesabın web sitesiyle ortaktır: telefonda, tablette ve bilgisayarda aynı ilerlemeyi görürsün. Soru havuzu yalnız eğitmen onayından geçen sorulardan oluşur.
- **Abonelik açıklaması (Apple zorunlu):** süre, fiyat, otomatik yenileme, iptalin mağaza hesabından yapıldığı; uygulama içinde gizlilik politikası ve kullanım koşulları bağlantısı (mevcut).
- Ekran görüntüleri: gerçek cihaz/emülatör görüntüsü gerekir; iPad ve Android tablet için ayrıca. **Şu an gerçek tablet/iPad görüntüsü yok** (emülatör/simülatör koşuları 941236a'da başarısız, bkz. `yayin-adayi-entegrasyon.md`).

## Google Play · Veri güvenliği formu (taslak cevaplar)
| Veri | Toplanıyor | Paylaşılıyor | Zorunlu | Amaç |
|---|---|---|---|---|
| E-posta adresi | Evet | Hayır* | Evet | Hesap yönetimi, giriş kodu |
| Ad (yalnız Google ile girişte) | Evet | Hayır | İsteğe bağlı | Hesap |
| Kullanıcı kimliği | Evet | Hayır | Evet | Hesap |
| Uygulama etkileşimi (çözülen sorular, denemeler, plan, ilerleme) | Evet | Hayır | Evet | Uygulama işlevi |
| Kullanıcı içeriği (AI öğretmene yazılan metin) | Evet | Evet (yapay zekâ sağlayıcısı, hizmet sağlayıcı olarak) | İsteğe bağlı | Uygulama işlevi |
| Satın alma geçmişi | Evet (mağaza işlem kimliği) | Hayır | İsteğe bağlı | Abonelik doğrulama |
| Cihaz/bildirim kaydı | Evet (izin verirsen) | Hayır | İsteğe bağlı | Bildirim |
| Konum, kişiler, fotoğraf, mikrofon, kamera | Hayır | — | — | — |
- Aktarım sırasında şifreleme: Evet (HTTPS). Silme talebi: Evet, uygulama içi + web adresi.
- *E-posta gönderim hizmeti ve barındırma "hizmet sağlayıcı" sayılır; Play tanımına göre "paylaşım" sayılmaz (hukuki teyit sende).

## Apple · Uygulama Gizliliği ("nutrition label") taslağı
- **Hesapla bağlı toplanan:** İletişim bilgisi (e-posta), Kimlik (kullanıcı kimliği), Kullanım verisi (ürün etkileşimi), Kullanıcı içeriği (AI metni), Satın alımlar.
- **Takip (tracking):** Yok. Reklam/analitik SDK'sı yok (pubspec'te yalnız `in_app_purchase`, `flutter_secure_storage`, `http`, `url_launcher`).
- Giriş yöntemi: e-posta kodu (+ web'de Google). **Önemli:** iOS uygulamasında Google ile giriş sunulursa Apple "Sign in with Apple" şartı tetiklenebilir; mobil uygulamada yalnız e-posta kodu varsa gerekmez — gönderimden önce mobil giriş ekranını doğrula.
- Hesap silme uygulama içinde mevcut (Ayarlar → Hesabımı sil), Apple 5.1.1(v) için gerekli.
- Yaş derecelendirmesi: şiddet/kumar/olgun içerik yok → 4+ beklenir; serbest metin AI sohbeti varsa soru formunda "kullanıcı üretimi/AI içerik" beyanı yapılır.
- İnceleme notu: test hesabı için sandbox e-posta ile giriş kodu gelir; inceleme ekibine kod okunabilen bir hesap vermek gerekir (hazırlanacak, senin onayınla).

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
