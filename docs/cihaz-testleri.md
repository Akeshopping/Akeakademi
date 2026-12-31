# Otomatik cihaz testleri

24 Aralık 2026. Gerçek öğrenci verisi, gerçek hesap ve Production kullanılmaz. Emülatör, simülatör ve masaüstü tarayıcı sonucu **fiziksel cihaz sonucu değildir**.

## Ne nerede koşar

| Test | Dosya | Koştuğu yer |
| --- | --- | --- |
| Uygulama (22 madde) | `mobile/integration_test/cihaz_listesi_test.dart` | Android: Instrumentation (`mobile/cihaz_paketi/android`), iOS: XCTest (`mobile/cihaz_paketi/ios/RunnerTests.m`) |
| Site | `cihaz-testi/` (kendi kendini sınayan sayfa) | Her tarayıcı. Sürücüler: `tests/cihaz-testi-web.mjs` (Chromium, Chrome, Edge, Firefox, WebKit), `cihaz-testi-safari.mjs` (macOS Safari), `cihaz-testi-android.mjs` (Android Chrome), `SafariTesti.swift` (iPhone ve iPad Safari) |
| Uçtan uca | `tests/uctan-uca/`, `mobile/integration_test/uctan_uca_test.dart` | Android emülatörü + Chromium + yalıtılmış gerçek sunucu kodu |
| Fiziksel cihaz | `mobile/tool/fiziksel/` | Firebase Test Lab, yalnız fiziksel model seçer |

İş akışı `.github/workflows/cihaz-lab.yml`: PR'a `cihaz-testi` etiketi koyunca emülatör, simülatör ve tarayıcılar koşar. Fiziksel cihazlar ayrı iş akışındadır.

Sonuç satırları `GECTI`, `KALDI`, `YAPILMADI` ya da `KOSMADI` yazar; `KALDI` ve `KOSMADI` işi kırmızı yapar. Her özet cihaz modelini, işletim sistemini, commit'i ve koşu adresini taşır; ekran görüntüleriyle birlikte `kanit/cihaz-*` dalına yazılır.

## 29 maddelik liste

| Liste | Otomatik karşılığı |
| --- | --- |
| iPhone Safari 1-8 | Site testi: açılış, alt çubuk, Cevapla akışı, yenileme, plan ekleme ve düzenleme, Odak Odası, tema ve hareket seçenekleri, döndürme |
| iPad Safari 1-5 | Aynı test. Ekranı bölme sürücüyle yapılamıyor: sayfa ister, yapılmazsa `YAPILMADI` yazar. Odak Odası tam ekranı tarayıcı gerçek dokunuş istediği için `YAPILMADI` |
| Android uygulama 1-9 | A1-A9; uçak modu, ekran kilidi, sistem yazı boyutu ve geri tuşu cihazda gerçekten yapılır |
| Android yeni ekranlar 1-7 | B1-B7. 4. madde (site ile uygulama aynı kayıt) araya giren yazmayla sınanır; sunucu tarafı `tests/eski-sekme*.mjs` içinde |
| Ek senaryolar | C1 yarım deneme ve arka plan, C2 döndürme, C3 bölünmüş ekran, C4 oturum düşmesi; sitede soru tutarlılığı, iki sekme, çevrimdışı, dört palet, büyük yazı, yüksek kontrast |

E-posta koduyla giriş sahte sunucuyla sınanır; gerçek e-posta gönderimi bu testin dışındadır. Test sayfasında gerçek cevap anahtarı yoktur; doğru şık soru kimliğinden uydurulur ve yalnız eşleşme sınanır.

## Fiziksel cihaz hattı

Ayrı iş akışı: `.github/workflows/fiziksel-cihaz.yml`. PR #104'e `fiziksel-test` etiketi koyunca ya da main'de elle başlar; başka etikete ve işe bağlı değildir, paketlerini kendisi derler. Sağlayıcı bağlı değilse iş **kırmızı** olur ve "hiçbir gerçek cihazda test yapılmadı" yazar.

| Güvence | Nasıl sağlanıyor |
| --- | --- |
| Anahtar yok | GitHub OIDC + Google Workload Identity Federation (`mobile/tool/fiziksel/kimlik.sh`). Kalıcı JSON anahtarı ve GitHub gizlisi kullanılmaz |
| Kim girebilir | Google tarafında koşul: depo numarası 1443551907, sahip numarası 342397059, yalnız `fiziksel-cihaz.yml`, yalnız PR #104 ya da main, yalnız depo sahibinin başlattığı koşu, yalnız GitHub'ın makinesi. Çatal PR kimlik alamaz |
| Ücret oluşmaz | Her koşudan hemen önce faturalandırma okunur. Yalnız açıkça "kapalı" okunursa devam eder; hata, yetkisizlik, eksik yanıt ya da açık = hiçbir koşu başlamaz |
| Günde en çok 5 koşu | Tek iş, tek sıra. Ayrıca her koşudan önce `refs/tags/fiziksel-kota/...` altında atomik yer ayrılır ve Google'ın kendi koşu kaydı sayılır; büyük olan esas alınır. "Gün" son 24 saattir, çünkü sıfırlanma saati belgede yazmıyor. Okunamıyorsa durur |
| Yineleme yok | Başarısız koşu kendiliğinden yinelenmez; aynı commit'te koşulmuş iş yeniden koşmaz |
| Kanıt | Her koşu: cihaz modeli, sistem, commit, matris kimliği, günlük, ekran görüntüsü (`kosu.json`, `FIZIKSEL.md`, `kanit/cihaz-fiziksel-*`). Biri eksikse sonuç KALDI yazılır |

Yedi iş vardır: uygulama telefonda, tablette, katlanabilirde, iPhone'da, iPad'de; gerçek Safari iPhone'da ve iPad'de. İlk gün beşi, ertesi gün kalan ikisi koşar.

### Bağlamak (bir kez)

Betik dal adresinden değil **sabit commit** `7382e00` üzerinden indirilir; özeti tutmazsa hiç çalışmaz.

1. console.firebase.google.com > yeni proje. Analytics kapalı, plan Spark, ödeme yöntemi yok. Bu proje yalnız test içindir.
2. console.cloud.google.com'da o projeyi seç, **Cloud Shell**'i aç ve çalıştır:

```
curl -fsSL -o firebase_kur.sh https://raw.githubusercontent.com/Akeshopping/Akeakademi/7382e007710dd9578bc48b3b7d8b47971767c858/mobile/tool/fiziksel/firebase_kur.sh
echo "8837614277fa44e03bcfd8da70d16e0e92c596a93d236d81721b421cb35bd19d  firebase_kur.sh" | sha256sum -c - && bash firebase_kur.sh PROJE_KIMLIGI
```

3. Betiğin yazdığı tek satır gizli değildir; `mobile/cihaz_paketi/fiziksel.json` dosyasına konur.
4. PR #104'e `fiziksel-prova` etiketi: hiçbir test koşmadan kimlik, faturalandırma, kota ve cihaz listesi doğrulanır. Prova yeşil olmadan `fiziksel-test` etiketi konmaz.

Betik 14 günden eski projeyi, faturalandırması açık ya da okunamayan projeyi reddeder; faturalandırmayı yetkiden önce, hemen önce ve sonra okur. GitHub'ın hesabı kullanma izni 14 gün sonra kendiliğinden biter.

### OIDC Spark planında faturalandırma olmadan çalışıyor mu

Resmi belge bu soruyu açıkça yanıtlamıyor: Google'ın GitHub kılavuzunda "faturalandırmanın açık olduğunu doğrula" diye bir adım var. Bağımsız bir projede (trost-systems/emotely #242) ödeme hesabı olmayan Spark projesinde anahtarsız giriş çalışmış, dar roller yüklemede 403 almış. Kesin kanıt bizim projemizdeki provadır; ödeme istenirse betik durur ve bağlantı kurulmaz.

### Testler bitince yetkiyi kaldırma planı

| Ne zaman | Ne yapılır | Kim |
| --- | --- | --- |
| Testler sürerken | Editor yalnız test projesinde; GitHub izni 14 gün süreli; kota ve faturalandırma her koşudan önce okunur | otomatik |
| Son gerekli koşu bitince | `fiziksel.json` boşaltılır: iş akışı koşu başlatamaz | Claude, ayrı commit |
| Aynı gün | `firebase_kaldir.sh`: GitHub girişi kapanır, Editor kaldırılır, hesap devre dışı kalır; beş maddeyi okuyup doğrular | Alfa, Cloud Shell |
| Yeniden test gerekirse | `firebase_kur.sh` yeniden çalıştırılır (14 günden eski proje kabul edilmediğinden yeni boş proje açılır) | Alfa |
| Artık hiç gerekmezse | Proje Google Cloud'dan kapatılabilir. Sonuçlar GitHub'daki kanıt dallarında kalır | Alfa, isteğe bağlı |

```
curl -fsSL -o firebase_kaldir.sh https://raw.githubusercontent.com/Akeshopping/Akeakademi/7382e007710dd9578bc48b3b7d8b47971767c858/mobile/tool/fiziksel/firebase_kaldir.sh
echo "65f37f4804252b2e3067d38d44d6f34d740eee20fa332f2610da354e8e3ce513  firebase_kaldir.sh" | sha256sum -c - && bash firebase_kaldir.sh PROJE_KIMLIGI
```

Editor'u süreli ya da koşullu yapmak mümkün değil: Google temel rollerde koşula izin vermiyor. Bu yüzden süre, GitHub'ın hesabı kullanma iznine konur. Daha dar rol (Test Lab Admin + Analytics Viewer) ancak ödeme yöntemi isteyen ayrı bir depolama alanıyla çalıştığından seçilmedi. Unutulursa: 14. günden sonra GitHub giremez, ama Editor rolü kullanılamaz halde hesapta kalır; betik yine de çalıştırılmalıdır.

### Neden Editor rolü gerekiyor

Google'ın IAM sayfasına göre ücretsiz (varsayılan) sonuç deposunu kullanan hesap **Editor** olmalı. Daha dar rol (Test Lab Admin + Analytics Viewer) yalnız kendi depo alanınla yetiyor; Spark planında depo alanı açılamıyor, ödeme yöntemi istiyor. Editor yalnız bu boş test projesinde geçerli olur. Proje sahibi onaylamadan betik rol vermez.

Editor istenmezse ücretsiz seçenekler (24 Aralık 2026'da bakıldı):

| Seçenek | Ne verir | Sınırı |
| --- | --- | --- |
| TestingBot deneme hesabı | Kart istemeden 100 dakika, 28 gün; gerçek iPhone, iPad ve Android; Safari otomasyonu; iOS paketini kendisi imzalıyor | Bir kerelik. Ücretsiz planda hangi gerçek cihazların açık olduğu yazmıyor. API anahtarı ister (OIDC yok) |
| BrowserStack denemesi | Otomasyonda 60 dakika site, 100 dakika uygulama | Bir kerelik; kart gerekip gerekmediği resmi sayfada yazmıyor |
| Android Device Streaming | Ayda 30 dakika gerçek Android (Pixel 9 Pro Fold dahil) | iPhone yok; komut satırı kişisel Google girişi istiyor, CI için uygun değil |
| Kendi telefonun | `https://test-cihaz-otomasyonu.akeakademi-test.pages.dev/cihaz-testi/` sayfasını Safari'de aç, bir düğmeye bas | Elle, cihaz başına birkaç dakika |

### iOS imzası

Google'ın XCTest sayfası: paketteki uygulama ve testlerin hepsi imzalı olmalı, `codesign --verify --deep --verbose` "valid on disk" demeli; Test Lab sonra kendi profiliyle yeniden imzalar. `mobile/tool/cihaz_ios_paket.sh` bunu her derlemede denetler, geçersizse durur. İmza ücretsiz "ad-hoc" imzadır. Ad-hoc imzanın kabul edildiği belgede yazmıyor; ilk gerçek koşuda anlaşılır.

### Sağlayıcı değişirse

Test Lab 30 Eylül 2027'de kapanıyor; o tarihten sonra betik koşu başlatmaz. Yerine geçen Developer Device Platform ödeme yöntemi istiyor. Yeni sağlayıcı için yalnız `mobile/tool/fiziksel/saglayici.py` arayüzünü uygulayan bir dosya yazılır ve `kos.py` içindeki `SAGLAYICILAR` listesine eklenir; kota, kanıt, iş listesi ve test paketleri aynı kalır.

## Gerçek uçtan uca test

`tests/uctan-uca/sunucu.mjs` sitenin kendisini ve gerçek sunucu kodunu (`functions/`) bellekteki boş bir veritabanıyla çalıştırır. Yapay olan iki şey: veritabanı bellektedir, giriş e-postası gönderilmez (kodu test okur). `tests/uctan-uca/web.mjs` siteyi, `mobile/integration_test/uctan_uca_test.dart` uygulamayı aynı yapay hesapta çalıştırır; ikisi aşamalarda buluşur. Dış ağ kapalıdır, `@ornek.com` dışındaki adres reddedilir, uygulama testi yalnız yerel adreste açılır.

Yerelde yalnız site yarısı: `node --import ./tests/yardim/izinli-onyukle.mjs tests/uctan-uca/web.mjs` (uygulama adımları `YAPILMADI` yazılır). İkisi birlikte: `.github/workflows/uctan-uca.yml` (etiket: `cihaz-testi` ya da `uctan-uca`), Android emülatörü ve iPhone simülatörü.

Karışık test ayrı bir senaryodur (`tests/uctan-uca/karisik.mjs`, `mobile/integration_test/karisik_uctan_uca_test.dart`): beş alanda ders dağılımı, az stok, hak, yarım test ve çift dokunuş, sonuçlar veritabanından okunur. `surum-uyumu` etiketi önceki uygulamayı bu sunucuyla, bu uygulamayı önceki sunucuyla da koşturur (`mobile/tool/uctan_uca_sira.sh`). Aynı etiket yayın sırasını da prova eder: tek test veritabanında eski uygulama + eski sunucu, sonra yeni sunucu, sonra üstüne kurulan yeni uygulama.

## Test sayfası neden Production'da açılmaz

`cihaz-testi/` ve `cihaz-bos.html` yalnız `*.akeakademi-test.pages.dev` ve yerelde açılır; başka adreste sunucu 404 döner (`lib/yol-koruma.js`, `tests/yol-koruma.test.mjs`).
