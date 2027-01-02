# Google Play ve App Store başvuru metinleri · 1.0.0

İlk hedef Android kapalı testi ve iOS TestFlight. Yükleme, hesap açma ve ödeme Alfa'nın kararını bekler. Satış kapalıdır.

## Ortak bilgiler

| Alan | Değer |
|---|---|
| Ad | AKE Akademi |
| Android / iOS kimliği | `com.akeakademi.ake_akademi` / `com.akeakademi.akeAkademi` |
| Sürüm | 1.0.0 (derleme numarası her pakette artar) |
| Kategori · dil | Eğitim · Türkçe |
| Gizlilik | https://akeakademi.com/gizlilik/ |
| Hesap silme | https://akeakademi.com/hesap-silme/ (uygulamada: Menü, Ayarlar, Hesabımı sil) |
| Destek | info@akeakademi.com |
| Reklam · takip | Yok · yok |
| Uygulama içi satın alma | İlk testte kapalı |

İki adres de #147 yayınlanınca açılır. Mağaza formu, adresler açıldıktan sonra doldurulur.

## Metinler

**Kısa açıklama (Play, en çok 80 karakter)**
YKS soruları, deneme, yanlış defteri ve çalışma planı tek uygulamada.

**Alt başlık (App Store, en çok 30 karakter)**
YKS soru, deneme ve plan

**Tanıtım metni (App Store, en çok 170 karakter)**
Bugün hangi konuyu çözeceğini aç ve gör. Yanlışların deftere kendiliğinden yazılır, günü gelince yeniden karşına çıkar.

**Uzun açıklama**
AKE Akademi, YKS'ye hazırlanan öğrenciler için bir çalışma uygulamasıdır.

Soru çöz: TYT ve AYT derslerinden konu seç ya da karışık teste başla. Cevabından sonra çözümü oku.

Deneme çöz: Süreyi ve soru sayısını seç. Bitince netini, ders ders sonucunu ve boş bıraktıklarını gör.

Yanlış defteri: Yanlışların ve boşların kaydedilir. Tekrar günü gelen soruyu yeniden çözer, öğrendiklerini ayırırsın.

Plan: Haftalık görevlerini ekle, bitirdikçe işaretle. Ana sayfa sıradaki adımı gösterir.

Gelişim: Konu başarını, çalışma günlerini ve deneme netlerini izle.

Odak Odası: Süre tutarak çalış.

Site ile aynı hesap: akeakademi.com'daki ilerlemen telefonda ve tablette de görünür.

Bilmen gerekenler
• Ücretsiz hesapta günde 20 soru ve ayda 1 deneme hakkın var.
• Çalışmak için internet bağlantısı gerekir.
• Bazı konularda henüz soru yok. Konu listesi her konudaki soru sayısını gösterir.
• Sorular AKE Akademi için hazırlanır ve otomatik tutarlılık denetiminden geçer. Her soru tek tek öğretmen onayından geçmiş değildir. Hatalı bulduğun soruyu uygulamadan bildirebilirsin.
• AKE Akademi bağımsızdır; ÖSYM veya MEB ile bağlantısı yoktur.

**Anahtar kelimeler (App Store, en çok 100 karakter)**
yks,tyt,ayt,soru bankası,deneme,net hesaplama,çalışma planı,yanlış defteri,matematik

**Sürüm notu**
İlk test sürümü. Soru çözme, deneme, yanlış defteri, plan ve gelişim ekranları.

## İnceleme notu (iki mağaza)

> AKE Akademi is a study app for the Turkish university entrance exam (YKS). The interface is in Turkish.
> Sign-in: tap "Ücretsiz başla", enter the review e-mail address, tap "Giriş kodu gönder", then enter the 8-digit code given in the sign-in fields of this form. The code for this address is fixed during review; no mailbox is needed.
> Main flow: "Soru Çöz" → choose a subject → answer → the solution appears after answering. "Deneme" runs a timed mock exam. "Menü" → "Yanlış defteri", "Plan", "Gelişim".
> Account deletion: "Menü" → "Ayarlar" → "Hesabımı sil".
> In-app purchases are not offered in this build. The "AI öğretmen" tab is limited to accounts with a plan and shows an information screen for other accounts.
> An internet connection is required.

E-posta ve kod bu belgeye yazılmaz; yalnız mağaza formuna ve Cloudflare'e Alfa girer (`docs/yayin/mobil-sunucu-2027-01.md`, "Mağaza inceleme hesabı"). İnceleme bitince üç ayar silinir.

## Veri beyanı için kod gerçekleri

Formun resmî cevabını Alfa verir. Tablo, uygulamanın bugün gerçekten gönderdiği verilerdir. iOS paketindeki `PrivacyInfo.xcprivacy` aynı listeyi taşır.

| Veri | Nerede | Zorunlu mu | Amaç |
|---|---|---|---|
| E-posta | Giriş | Evet | Hesap |
| Ad | Ayarlar, "Adın" | Hayır | Ekranda hitap |
| Hesap kimliği | Sunucu | Evet | Hesap |
| Cevaplar, denemeler, plan, hedef | Bütün çalışma ekranları | Evet | Uygulamanın çalışması |
| Tekrar kartı ve görev metni, soru bildirimi, AI sorusu | Kullanıcı yazarsa | Hayır | Uygulamanın çalışması |
| Mağaza işlem kaydı | Satış açılınca | Hayır | Üyelik |

- Konum, kişiler, fotoğraf, kamera, mikrofon, reklam kimliği istenmez. Analitik ve çökme kütüphanesi yoktur.
- Aktarım HTTPS iledir. Kullanıcı hesabını ve verisini uygulamadan silebilir.
- AI sorusu ve çalışma özeti cevap için Anthropic'e gider; ad, e-posta ve hesap kimliği gitmez. AI sekmesi paketli hesaplara açıktır.
- Şifreleme: yalnız işletim sisteminin HTTPS'i (`ITSAppUsesNonExemptEncryption` = false).

**Yalnız Alfa'nın cevaplayacağı alanlar:** hedef yaş grubu, içerik derecelendirme anketi, satıcı adı ve adresi, ülke seçimi, veri "paylaşımı" tanımının hukuki yorumu.

## Görseller

| Dosya | Ölçü |
|---|---|
| `mobile/magaza/play-simge-512.png` | 512 × 512 |
| `mobile/magaza/play-one-cikan-1024x500.png` | 1024 × 500 |
| `mobile/assets/simge/ios-1024.png` | 1024 × 1024, saydamsız |
| Ekran görüntüleri | iPhone 6,9 inç · iPad 13 inç · Android telefon 1080 × 1920 · 7 inç 1200 × 1920 · 10 inç 1600 × 2560 |

Görüntüler `magaza-paketi` koşusunda emülatör ve simülatörde, uydurma bir öğrencinin verisiyle alınır.

## Paketler

| Dosya | Durum |
|---|---|
| Android AAB | Yükleme anahtarı GitHub Secrets'ta yoksa adı `IMZASIZ` ile başlar ve Play'e yüklenemez. Anahtar adımları: `docs/android-kapali-test.md` |
| iOS `.xcarchive` | Her zaman imzasızdır. App Store Connect için Apple Developer üyeliği, App ID, dağıtım sertifikası ve profil gerekir |

## Hesap ve ödeme gerektiren adımlar

1. **Google Play Console hesabı.** Kişisel hesap 13 Kasım 2023'ten sonra açıldıysa üretime geçmeden önce en az 12 kişiyle 14 gün kesintisiz kapalı test gerekir.
2. **Android yükleme anahtarı** ve dört GitHub Secret.
3. **Apple Developer üyeliği.** Sonra App ID, dağıtım imzası, App Store Connect kaydı.
4. **Cloudflare:** inceleme hesabının üç ayarı.

## Satış açılmadan önce

- Play lisans testçisi ve Apple sandbox ile satın alma, geri yükleme, iade: `docs/magaza-test-listesi.md` (A1–A16, I1–I12). Hiçbiri henüz gerçek mağazada koşmadı.
- AI ekranında Anthropic'e gönderim için ilk kullanımda açık izin (Apple 5.1.2).
- Paketler ekranında abonelik süresi, fiyatı, yenileme ve iptal bilgisi ile kullanım koşulları bağlantısı.
- Mağaza açıklamasına abonelik metni.
