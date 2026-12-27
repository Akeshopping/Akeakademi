### fiziksel-telefon
**33 geçti, 2 kaldı, 0 yapılmadı, 0 koşmadı**
- A9b Menü → Ana sayfa 1. denemede
- A9b Plan → Menü 1. denemede
- A9b hareketle gezinme: acikti
- C2 dikey iki yarılı düzen=false
- C2 yatay iki yarılı düzen=false
- C3 pencere boyları (dp)=360x780, 360x378, 360x780
- C3 pencere boyları (dp)=360x780, 360x395, 360x780
- D1 {paket: , bitis: hareket_azalt, hazir_ms: 0, toplam_ms: 0, cizilen: 0, atlanan: 0, cozme_ort_ms: 0.0, cozme_en_cok_ms: 0.0, bellekte_en_cok_kare: 0, kare_bellek_mb: 0.0, rss_artis_mb: 545.0}
- D1 {paket: , bitis: hareket_azalt, hazir_ms: 0, toplam_ms: 0, cizilen: 0, atlanan: 0, cozme_ort_ms: 0.0, cozme_en_cok_ms: 0.0, bellekte_en_cok_kare: 0, kare_bellek_mb: 0.0, rss_artis_mb: 546.1}
- D2 {paket: , bitis: hareket_azalt, hazir_ms: 0, toplam_ms: 0, cizilen: 0, atlanan: 0, cozme_ort_ms: 0.0, cozme_en_cok_ms: 0.0, bellekte_en_cok_kare: 0, kare_bellek_mb: 0.0, rss_artis_mb: 512.0} ekran_karesi=23 ortanca_ms=1.4 p95_ms=14.3 33ms_ustu=0
- D2 {paket: , bitis: hareket_azalt, hazir_ms: 0, toplam_ms: 0, cizilen: 0, atlanan: 0, cozme_ort_ms: 0.0, cozme_en_cok_ms: 0.0, bellekte_en_cok_kare: 0, kare_bellek_mb: 0.0, rss_artis_mb: 515.2} ekran_karesi=23 ortanca_ms=1.5 p95_ms=15.5 33ms_ustu=0
- D7 okuma süresi 7246 ms
- D7 okuma süresi 7747 ms
- D7 çevrimdışı Türkçe ses: tr-TR-language
- FIZIKSEL (firebase) Galaxy S25 [pa1q] Android API 36
- cihaz=FIZIKSEL samsung SM-S931U1 Android 16 (samsung/pa1quew/pa1q:16/BP2A.250605.031.A3/S931U1UEU5BYI3_OYM5BYI3:user/release-keys)
- commit 1068a1eca1a08665471c90447b2815cb0df5cac9 · matris matrix-27cq6yy0brwn6 · https://console.firebase.google.com/project/ake-akademi-cihaz-testleri/testlab/histories/bh.9e9fad2550387f8a/matrices/7758840274397057960
- ekran=360x780 dp @3.0
- sistem=android BP2A.250605.031.A3.S931U1UEU5BYI3|commit=1068a1eca1a08665471c90447b2815cb0df5cac9|surucu=true
- çalışma: https://github.com/Akeshopping/Akeakademi/actions/runs/52021546430

| Kod | Madde | Sonuç | Ayrıntı |
|---|---|---|---|
| A1 | Uygulama kurulur ve açılır | GECTI |  |
| A2 | E-posta koduyla giriş; yanlış kod girmez; oturum bu cihazın güvenli deposunda kalır | GECTI |  |
| A3 | Soru cevaplanınca ana sayfadaki kapı açılır; şık, cevap ve çözüm aynı soruya ait | GECTI |  |
| A4 | Plan görevi düzenlenir: gün ve metin kaydedilir, öbür görev ve "yapıldı" işareti kalır | GECTI |  |
| A5 | Odak Odası: ekran kilitlenip açılınca süre gerçek saatle doğru | GECTI |  |
| A6 | Tema, kontrast, hareket ve açılış seçimleri uygulama kapanıp açılınca durur (cihazın güvenli deposu) | GECTI |  |
| A7 | Uçak modu: gerçek ağ isteği hata verir, uygulama kapanmaz; bağlantı gelince aynı istek çalışır | GECTI |  |
| A7b | Bağlantı kesikken soru cevaplanır: anlaşılır hata, seçim durur; bağlantı gelince aynı cevap bir kez kaydedilir | GECTI |  |
| A8 | Sistem yazı boyutu en büyük: hiçbir ekran taşmaz | GECTI |  |
| A8b | Yazı 2 kat (uygulama içi benzetim), yüksek kontrast, dört palet × açık/koyu: taşma yok | GECTI |  |
| A9 | Geri tuşu bir önceki ekrana döner, uygulamadan atmaz | GECTI |  |
| B1 | Tanışma: ad, alan, hedef puan ve günlük hedef kaydedilir, Menü'de aynı görünür | GECTI |  |
| B2 | Yanlış yapılan soru Yanlış defterim'de çıkar | GECTI |  |
| B3 | Defterde Çöz ve Benzerini çöz soru açar; Öğrendim taşır; öbür kayıt değişmez | GECTI |  |
| B4 | Eşitleme: araya başka cihazın yazması girince kayıt ezilmez ve iki kez yazılmaz | GECTI |  |
| B5 | Günün sorusu cevaplanır; uygulama kapanıp açılınca hatırlanır (cihazın güvenli deposu) | GECTI |  |
| B6 | Deneme biter, sonuç paylaşım kartı 1080×1920 çizilir; öğrencinin adı yok; sistem paylaşım penceresi açılır | GECTI |  |
| B7 | Gelişim'de haftalık hata analizi görünür ve yanlış defterini açar | GECTI |  |
| D1 | Eşik Kapısı: dört palette oynar, uygulama açılır; bellekte en çok 5 kare durur | KALDI | Expected: a string ending with 'mercan'   Actual: '' |
| D2 | Eşik Kapısı süresi ve akıcılığı: 97 karenin en az 88'i çizilir, ilk kare 1 sn içinde gelir, toplam en çok 6,6 sn | KALDI | Expected: be in range from 5300 (inclusive) to 6600 (inclusive)   Actual: <0> |
| D3 | Öteki açılışlar (eski AKE, Işık İzi, Ders Yörüngesi, Sayfa Akışı) oynar ve kendiliğinden biter; hareket azaltmada hiçbiri oynamaz | GECTI |  |
| D4 | Tekrar kartı çalışılır, hesaba yazılır, uygulama kapanıp açılınca durur | GECTI |  |
| D5 | Gelişim: seri, net tahmini, ısı haritası ve rozetler görünür; ısı karesinden soru açılır | GECTI |  |
| D6 | Yazı boyutu "Çok büyük" seçilir, kaydedilir, ana ekranlar taşmaz | GECTI |  |
| D7 | Sesli okuma: cihazda çevrimdışı Türkçe ses varsa soru okunur ve durdurulur; yoksa açıklama görünür | GECTI |  |
| D8 | Net tahmini az veriyle yanıltmaz: tek denemede tahmin yok, iki denemede sınav günü tahmini yok, dört deneme ve üç haftada var | GECTI |  |
| D9 | Döndürme: açılış oynarken ve Kartlar, Gelişim, Ayarlar ekranlarında taşma yok; metin çentik ve sistem çubuğu altında kalmaz | GECTI |  |
| D10 | Eski kullanıcının kayıtlı tercihleri cihazın güvenli deposunda aynen kalır ve açılışı değişmez; yeni kullanıcı Eşik Kapısı ile başlar | GECTI |  |
| D11 | Aynı hesap iki oturumda aynı anda: kartlar ve yanlış defteri birleşir, hiçbir kayıt kaybolmaz ve iki kez yazılmaz | GECTI |  |
| D12 | Erişilebilirlik: Kartlar, Gelişim ve Ayarlar ekranlarında dokunma alanları yeterli ve her düğmenin adı var | GECTI |  |
| C1 | Yarım kalan deneme: arka plana alınıp dönünce cevap, soru ve süre doğru; bitişte puan doğru | GECTI |  |
| C2 | Döndürme: soru seçiliyken yatay ve dikeyde taşma yok, seçim kaybolmaz | GECTI |  |
| C3 | Bölünmüş ekran: soru ve plan taşmaz, seçim durur | GECTI |  |
| C4 | Oturum başka yerde kapanınca giriş istenir, önceki öğrencinin adı kalmaz | GECTI |  |
| A9b | Ekranın kenarından geri kaydırma: Plan → Menü → Ana sayfa, uygulama kapanmaz | GECTI |  |
