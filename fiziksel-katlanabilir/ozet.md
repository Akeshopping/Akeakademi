### fiziksel-katlanabilir
**35 geçti, 0 kaldı, 0 yapılmadı, 0 koşmadı**
- A9b Menü → Ana sayfa 1. denemede
- A9b Plan → Menü 1. denemede
- A9b hareketle gezinme: acikti
- C2 dikey iki yarılı düzen=false
- C2 soru solu=97 şık solu=97
- C2 yatay iki yarılı düzen=true
- C3 pencere boyları (dp)=852x883, 421x883, 852x883
- D1 {paket: dikey-bakir, bitis: tamam, hazir_ms: 109, toplam_ms: 5622, cizilen: 97, atlanan: 0, cozme_ort_ms: 16.9, cozme_en_cok_ms: 39.9, bellekte_en_cok_kare: 5, kare_bellek_mb: 20.6, rss_artis_mb: 9.5}
- D1 {paket: dikey-lavanta, bitis: tamam, hazir_ms: 128, toplam_ms: 5639, cizilen: 97, atlanan: 0, cozme_ort_ms: 16.3, cozme_en_cok_ms: 44.3, bellekte_en_cok_kare: 5, kare_bellek_mb: 20.6, rss_artis_mb: 2.2}
- D1 {paket: dikey-mercan, bitis: tamam, hazir_ms: 115, toplam_ms: 5623, cizilen: 97, atlanan: 0, cozme_ort_ms: 18.6, cozme_en_cok_ms: 49.4, bellekte_en_cok_kare: 5, kare_bellek_mb: 20.6, rss_artis_mb: 63.3}
- D1 {paket: dikey-zumrut, bitis: tamam, hazir_ms: 108, toplam_ms: 5610, cizilen: 97, atlanan: 0, cozme_ort_ms: 16.9, cozme_en_cok_ms: 40.4, bellekte_en_cok_kare: 5, kare_bellek_mb: 20.6, rss_artis_mb: 8.5}
- D2 {paket: dikey-mercan, bitis: tamam, hazir_ms: 85, toplam_ms: 5594, cizilen: 97, atlanan: 0, cozme_ort_ms: 17.0, cozme_en_cok_ms: 36.8, bellekte_en_cok_kare: 5, kare_bellek_mb: 20.6, rss_artis_mb: 1.9} ekran_karesi=694 ortanca_ms=6.0 p95_ms=16.1 33ms_ustu=16
- D7 okuma süresi 8329 ms
- D7 çevrimdışı Türkçe ses: tr-TR-language
- FIZIKSEL (firebase) Pixel 9 Pro Fold [comet] Android API 36
- cihaz=FIZIKSEL Google Pixel 9 Pro Fold Android 16 (google/comet/comet:16/CP1A.260305.018/14887507:user/release-keys)
- commit 10e35ef9842a2feda0188f5a342cf114c8f8da5c · matris matrix-1aphg4s5wvi4v · https://console.firebase.google.com/project/ake-akademi-cihaz-testleri/testlab/histories/bh.9e9fad2550387f8a/matrices/6455198416850974371
- ekran=852x883 dp @2.4375
- sistem animasyonu: tamam, önce 0/0
- sistem=android CP1A.260305.018|commit=10e35ef9842a2feda0188f5a342cf114c8f8da5c|surucu=true
- çalışma: https://github.com/Akeshopping/Akeakademi/actions/runs/52188737885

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
| D1 | Eşik Kapısı: dört palette oynar, uygulama açılır; bellekte en çok 5 kare durur | GECTI |  |
| D2 | Eşik Kapısı süresi ve akıcılığı: 97 karenin en az 88'i çizilir, ilk kare 1 sn içinde gelir, toplam en çok 6,6 sn | GECTI |  |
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
