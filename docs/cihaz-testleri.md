# Otomatik cihaz testleri

24 Aralık 2026. Gerçek öğrenci verisi, gerçek hesap ve Production kullanılmaz. Emülatör, simülatör ve masaüstü tarayıcı sonucu **fiziksel cihaz sonucu değildir**.

## Ne nerede koşar

| Test | Dosya | Koştuğu yer |
| --- | --- | --- |
| Uygulama (22 madde) | `mobile/integration_test/cihaz_listesi_test.dart` | Android: Instrumentation (`mobile/cihaz_paketi/android`), iOS: XCTest (`mobile/cihaz_paketi/ios/RunnerTests.m`) |
| Site | `cihaz-testi/` (kendi kendini sınayan sayfa) | Her tarayıcı. Sürücüler: `tests/cihaz-testi-web.mjs` (Chromium, Chrome, Edge, Firefox, WebKit), `cihaz-testi-safari.mjs` (macOS Safari), `cihaz-testi-android.mjs` (Android Chrome), `SafariTesti.swift` (iPhone ve iPad Safari) |
| Fiziksel cihaz | `mobile/tool/firebase_cihaz.py` | Firebase Test Lab, yalnız fiziksel model seçer |

İş akışı `.github/workflows/cihaz-lab.yml`: PR'a `cihaz-testi` etiketi koyunca emülatör, simülatör ve tarayıcılar; `fiziksel-test` etiketi koyunca Firebase koşar. Firebase bağlı değilse fiziksel iş **atlandı** (gri) görünür, geçti sayılmaz.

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

## Firebase'i bağlamak (bir kez, ücretsiz)

1. console.firebase.google.com > **Create a project**. Analytics kapalı. Plan **Spark** kalsın, ödeme yöntemi ekleme.
2. Aynı projede console.cloud.google.com > APIs & Services > Library: **Cloud Testing API** ve **Cloud Tool Results API** > Enable.
3. IAM & Admin > Service Accounts > **Create service account** (ad: `cihaz-testi`), rol **Editor**. Test Lab'ın kendi sonuç klasörü bu rolü istiyor; proje yalnız bu test için açıldığından başka veriye erişmez.
4. Hesabı aç > Keys > Add key > **JSON**. İnen dosyayı kimseye gönderme.
5. GitHub > Settings > Secrets and variables > Actions: **Secrets** > `FIREBASE_ANAHTAR` = dosyanın içeriği; **Variables** > `FIREBASE_PROJE` = proje kimliği. Dosyayı sil.
6. Cihaz testi PR'ına `fiziksel-test` etiketini koy.

Kota: Spark'ta günde 5 fiziksel koşu. Betik 3 Android ve 2 iOS koşusu açar, başarısız koşuyu kendiliğinden yinelemez, projede faturalandırma açıksa hiç başlamaz.

iOS'ta belirsizlik: Test Lab paketi kendi profiliyle yeniden imzalıyor, ama imzasız ("ad-hoc") paketi kabul edip etmediği ancak denenince görülecek. Kabul etmezse ücretli Apple hesabı gerekir; o durumda uygulama iOS'ta fiziksel cihazda sınanamaz, Safari testi yine çalışır.

## Test sayfası neden Production'da açılmaz

`cihaz-testi/` ve `cihaz-bos.html` yalnız `*.akeakademi-test.pages.dev` ve yerelde açılır; başka adreste sunucu 404 döner (`lib/yol-koruma.js`, `tests/yol-koruma.test.mjs`).
