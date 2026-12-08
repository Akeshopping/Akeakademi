# Mağaza paketleri · ürün ve yetki tablosu

Mobilde ücretli paket **yalnızca Google Play (Android) ve App Store (iPhone)** aboneliğiyle alınır. Web/Shopier ödeme bağlantısı uygulamada yoktur.
Erişimi **sunucu** verir: uygulama mağazadan aldığı işlem kimliğini sunucuya yollar, sunucu mağazaya kendisi sorar (`lib/magaza.js`). Uygulamanın "satın aldım" demesi tek başına hiçbir şey açmaz.

Mobil uygulama mağaza olaylarını giriş yapılmış hesap boyunca dinler; Paketler ekranından ayrılmak dinlemeyi durdurmaz. Çıkışta veya hesap değişiminde eski dinleyici kapanır. Doğrulanamayan mağaza işlemi tamamlanmaz; kullanıcı Paketler'deki Geri yükle ile yeniden deneyebilir.

Paketler ekranı her açılışta ve ekran açıkken uygulama arka plandan dönünce abonelik durumunu sunucudan tazeler (`OdemeModeli.tazele`). Eşzamanlı okumalarda yalnız en son başlayan yanıt uygulanır; süren satın alma, bekleyen onay ve "Yeniden dene" korunur. Ağ hatasında eski bilgi "eski olabilir" uyarısıyla ve Tekrar dene düğmesiyle gösterilir. Hesap değişince/çıkışta eski hesabın yanıtı atılır.

Yeni satın alma, ekrandaki bilgi eskiyken (son tazeleme başarısız) ya da doğrulanamamış bir mağaza işlemi varken kapalıdır (arayüzde ve `OdemeModeli.satinAl` içinde). Doğrulanamamış işlem kaydı yeni satın almayla, tazelemeyle ya da boş bir "Geri yükle" ile silinmez; yalnız sunucu o işlemi doğrulayınca kalkar. Başarılı tazelemeden ve çözülmemiş işlem kalmayınca satın alma yeniden açılır.

Etkin bir **mağaza** aboneliği varken ikinci ürünü satın alma da kapalıdır; ayrı ürünler arasında değişim bu sürümde uygulanmadı. Böylece Atılım → Premium gibi bir seçim yanlışlıkla iki ayrı yenilenen abonelik başlatmaz. Yalnız erişim kodu ile paketli olmak bu kısıtı tetiklemez; kullanıcı isterse mağaza aboneliği başlatabilir. Paket değiştirme işlemi için mağazaların geçiş/yenileme akışı ayrıca uygulanıp gerçek sandbox'ta denenmelidir.

Ücretsiz soru veya deneme hakkı bittiğinde ve AI öğretmen kapısında "Paketleri gör" bağlantısı bulunur. Paket satın alma kapalıyken bile özellik karşılaştırması gösterilir; fiyat ve satın alma düğmesi yalnız mağaza/sunucu hazırsa görünür. Mağaza fiyatının yanında aylık/yıllık faturalama dönemi belirtilir.

## 1) Paketler ve yetkiler

| | Ücretsiz | Atılım | Premium |
|---|---|---|---|
| Soru çözme | günde 20 | sınırsız | sınırsız |
| Deneme | ayda 1 | sınırsız | sınırsız |
| AI öğretmen mesajı (aylık) | yok | 200 | 500 |
| Gelişmiş çözüm sunucu hakkı (aylık) | yok | 20 | 60 |
| Çalışma planı, odak odası, gelişim | var | var | var |
| Sunucudaki plan adı | – | `orta` | `premium` |

Sayılar sunucudaki mevcut ayarlardır (`limitler()`, `ucretsizLimit()`; ortam değişkeniyle değişir). Paketler ekranındaki hak rakamları SABİT değildir: `GET /api/hesap/magaza` yanıtındaki `haklar` alanından yazılır; sunucu göndermezse ekran rakam yazmaz.
Mobil AI ekranı bu turda yalnız hızlı sohbet çağrısını kullanır; gelişmiş çözüm seçicisi henüz yok. Paketler ekranı bu hakkı satın alma vaadi olarak göstermez.

**İlk satış: Atılım (Premium satışa kapalı).** Premium varsayılan olarak SATIŞA KAPALI; ücretsiz ve Atılım hakları aynen sürer, hiçbiri azaltılmadı. Sunucu `GET /api/hesap/magaza`'da Premium ürünleri listelemez, kullanıcı başlatımlı doğrulama/geri yüklemede Premium ürünü `urun_kapali` ile reddeder (mağaza bildirimleri mevcut satırları etkilemeye devam eder); Paketler ekranı Premium kartını yalnız sunucu listelediyse gösterir. Premium'u açmak için Preview/Production ortamına `AKE_MAGAZA_PREMIUM=acik` konur; bu karar (mobilde gelişmiş çözüm anahtarı dahil) ayrıca verilecek. Mağazada Premium ürünlerini AÇMA.

### Premium'da gerçekten çalışan ek faydalar (kodda ve testte doğrulanmış)

İkisi de sunucuda hesaplanır, **ücretli AI çağrısı yapmaz** (kayıtlı cevaplardan kural tabanlı hesap); her uç Premium hesabı ister (aksi `403 premium_gerekli`), her kullanıcı yalnız kendi verisini görür, hesap silinince rota da silinir.

- **7 günlük kişisel rota** (`GET /api/soru/rota`, `POST /api/soru/rota-yenile`): zayıf konulardan günlük görev üretir, her görevin NEDENİNİ yazar; görev tamamlanması çözülen sorulardan KENDİLİĞİNDEN hesaplanır (rota oluşturulduktan sonraki cevaplar). Yeterli veri yoksa (en az 20 cevap ve bir zayıf konu) rota uydurulmaz. Ücretsiz manuel Plan yerinde kalır.
- **Ayrıntılı analiz** (`GET /api/soru/analiz`): tekrar eden zayıf konular, ders bazında haftalık değişim (az veride karşılaştırma yazılmaz), son denemelerde ders ve en çok yanlış yapılan konular, nereden devam edileceği; "bu konudan soru çöz" ilgili soruya götürür. Temel sonuçlar (Gelişim, deneme sonucu) tüm paketlerde kalır.
- Mobilde Menü'de bu iki giriş yalnız sunucu hesabı Premium dediğinde görünür. Paketler ekranı satış kapalıyken Premium'u **yalnız tanıtır**: "Şu an satışa açık değil" rozeti, iki özelliğin ne sağladığı ve "en az 20 cevap ve bir zayıf konu sonrası oluşur" şartı; **fiyat ve satın alma düğmesi yok**. Etkin bir Atılım mağaza aboneliği varken kartta "Premium'a geçiş henüz kurulmadı; ikinci abonelik başlatılmaz" yazar (mevcut `satinAlmaEngelli` kuralı ikinci aboneliği zaten engeller). Premium'a YÜKSELTME akışı bilerek yoktur.
- Gerçek Preview kanıtı ve ortam ayrımı: `docs/mobil-denetim-matrisi.md`.

### Derin Çözüm Koçu — bilerek eklenmedi

Sunucuda güçlü çözüm hakkı vardır (Atılım 20 / Premium 60 aylık). Mobilde bu sürümde yalnız hızlı sohbet vardır; güçlü çözüm seçicisi YOKTUR ve Preview'da gerçek AI anahtarı (`ANTHROPIC_API_KEY`) tanımlı olmadığı için gerçek yanıt doğrulanamadı. Doğrulanmamış AI özelliği satış vaadi yapılmaz; Atılım'ın mevcut hakkı değişmedi. Anahtar ve sınırlı bir Preview denemesi sonrasında ayrıca değerlendirilir.

### 199 TL / 399 TL (yalnız taslak) — öğrenciye farkın somut değeri

Premium farkı: AI sohbet hakkı 200 yerine 500 (+300 mesaj/ay), güçlü çözüm 20 yerine 60, kişisel 7 günlük rota ve ayrıntılı analiz. Bu rakamlar sunucu ayarından gelir; "yüzde şu kadar başarı artışı" gibi ölçülmemiş vaat YAZILMAZ. Fiyat kararı gerçek kullanım verisi olmadan kesinleşmez.

## 2) Ürünler (iki mağazada AYNI kimlik)

| Ürün kimliği | Paket | Süre | Mağazada tür |
|---|---|---|---|
| `atilim_aylik` | Atılım | 1 ay, otomatik yenilenir | Abonelik |
| `atilim_yillik` | Atılım | 1 yıl, otomatik yenilenir | Abonelik |
| `premium_aylik` | Premium | 1 ay, otomatik yenilenir | Abonelik |
| `premium_yillik` | Premium | 1 yıl, otomatik yenilenir | Abonelik |

Fiyatı **mağaza** belirler ve uygulama ekranda mağazanın verdiği fiyatı gösterir (uygulama içinde fiyat yazılı değildir). Web listesindeki fiyatlar (199 / 2.189 / 399 / 4.389 TL) yalnızca referanstır; mağazada hangi fiyatı gireceğine sen karar verirsin.

## 3) Erişim kodlarıyla birlikte çalışma

- Mevcut erişim kodları aynen çalışır; hiçbiri değişmedi.
- Bir hesapta hem kod hem mağaza aboneliği olabilir. **En yüksek plan geçerli olur** (Premium > Atılım). Aynı planda bitişi en geç olan görünür.
- Mağaza aboneliği biterse (iptal + süre sonu, iade, ödeme sorunu) kod varsa kodun planı devam eder.
- Kod bağlama ekranı değişmedi; Ayarlar'da "Paketleri gör" düğmesi Paketler ekranına götürür.

## 4) Durumlar: erişim ne zaman var?

| Mağaza durumu | Erişim | Not |
|---|---|---|
| Aktif | Var | |
| Ek süre (ödeme alınamadı, mağaza süre tanıdı) | Var | Mağaza süreyi bitirirse kapanır |
| İptal edildi (yenilenmeyecek) | Süre bitene dek var | |
| Askıda / ödeme beklemede / duraklatılmış | Yok | Mağaza onaylayınca açılır |
| Süresi bitti | Yok | |
| İade / geri alma | Yok | Sunucu mağazayı tazelediğinde (en geç 6 saat, ya da bildirimle) kapanır |

## 5) Bir işlem ve bir hesap

- Her mağaza işlemi (Google satın alma belirteci, Apple özgün işlem kimliği) **tek bir AKE hesabına** bağlanır. Başka hesap aynı işlemi alamaz (`409`).
- Google: satın alma sırasında konan hesap takma adı sunucuda doğrulanır; uyuşmazsa işlem reddedilir.
- Apple: işlemde `appAccountToken` **zorunlu** ve bu hesabın takma adıyla eşleşmeli. Belirteçsiz işlem hiçbir hesaba bağlanmaz (reddedilir); böylece işlem kimliğini bilen biri başkasının satın almasını sahiplenemez. Flutter eklentisi belirteci koymazsa iPhone satın almaları bu yüzden doğrulanmaz; bu durum gerçek iPhone testinde (I3, I8) görülür.
- Aynı işlem tekrar gelirse sonuç aynıdır, ikinci satır oluşmaz.
- Hesap silinirse işlem satırı `silindi` olarak kalır: başka hesaba geçmez. **Mağaza aboneliği kendiliğinden iptal olmaz**; kullanıcı Google Play / App Store'dan iptal etmelidir.
- Hesap değiştirince (başka e-posta ile giriş) mağaza geri yüklemesi başka hesabın işlemini açmaz.

## 6) Kapalı varsayılan

Sunucuda `AKE_MAGAZA` tanımlı değilse bütün mağaza uçları `503 kapali` döner ve uygulamada Paketler ekranı "henüz açık değil" der.
`AKE_MAGAZA=sandbox` → yalnızca mağaza **test** işlemleri kabul edilir (gerçek tahsilatlı işlem reddedilir). `canli` → yayın sonrası için; bu turda kullanılmaz.

Paketler ekranında mağazanın döndürdüğü gerçek fiyat ve tahsilat dönemi (ay/yıl) yazar; mağazada henüz olmayan ürün için fiyat uydurulmaz. Etkin mağaza aboneliği varken otomatik yenileme/iptal bilgisi ve çalışan "Aboneliğimi yönet" düğmesi (Google Play / App Store abonelik sayfası, sabit https adresi; açılamazsa elle yol tarifi) gösterilir. Ödeme kapalıyken yalnız fayda özeti görünür.
