### simulator-iPad
**27 geçti, 0 kaldı, 7 yapılmadı, 0 koşmadı**
- D1 {paket: dikey-bakir, bitis: tamam, hazir_ms: 55, toplam_ms: 5626, cizilen: 79, atlanan: 18, cozme_ort_ms: 31.1, cozme_en_cok_ms: 348.2, bellekte_en_cok_kare: 5, kare_bellek_mb: 20.6, rss_artis_mb: 10.4}
- D1 {paket: dikey-lavanta, bitis: tamam, hazir_ms: 42, toplam_ms: 5619, cizilen: 77, atlanan: 20, cozme_ort_ms: 34.0, cozme_en_cok_ms: 379.5, bellekte_en_cok_kare: 5, kare_bellek_mb: 20.6, rss_artis_mb: 51.2}
- D1 {paket: dikey-mercan, bitis: tamam, hazir_ms: 125, toplam_ms: 5700, cizilen: 60, atlanan: 37, cozme_ort_ms: 47.8, cozme_en_cok_ms: 496.0, bellekte_en_cok_kare: 5, kare_bellek_mb: 20.6, rss_artis_mb: 25.0}
- D1 {paket: dikey-zumrut, bitis: tamam, hazir_ms: 96, toplam_ms: 5649, cizilen: 79, atlanan: 18, cozme_ort_ms: 32.9, cozme_en_cok_ms: 429.8, bellekte_en_cok_kare: 5, kare_bellek_mb: 20.6, rss_artis_mb: 23.3}
- D2 {paket: dikey-mercan, bitis: tamam, hazir_ms: 34, toplam_ms: 5636, cizilen: 92, atlanan: 5, cozme_ort_ms: 28.8, cozme_en_cok_ms: 137.5, bellekte_en_cok_kare: 5, kare_bellek_mb: 20.6, rss_artis_mb: 8.6} ekran_karesi=262 ortanca_ms=38.6 p95_ms=85.6 33ms_ustu=162
- D7 okuma süresi 8549 ms
- D7 çevrimdışı Türkçe ses: Yelda
- SIMULATOR iPad (A16) (B162E23C-3E15-4C71-AEEE-BEE2161DE1D6) (Booted) 
- cihaz=SIMULATOR iPad iOS 26.5
- ekran=820x1180 dp @2.0
- sistem=ios Version 26.5 (Build 23F77)|commit=7dbf8529db7fefa651250f3562aea77cea5d8d17|surucu=false
- çalışma: https://github.com/Akeshopping/Akeakademi/actions/runs/51832111557

| Kod | Madde | Sonuç | Ayrıntı |
|---|---|---|---|
| A1 | Uygulama kurulur ve açılır | GECTI |  |
| A2 | E-posta koduyla giriş; yanlış kod girmez; oturum bu cihazın güvenli deposunda kalır | GECTI |  |
| A3 | Soru cevaplanınca ana sayfadaki kapı açılır; şık, cevap ve çözüm aynı soruya ait | GECTI |  |
| A4 | Plan görevi düzenlenir: gün ve metin kaydedilir, öbür görev ve "yapıldı" işareti kalır | GECTI |  |
| A5 | Odak Odası: ekran kilitlenip açılınca süre gerçek saatle doğru | YAPILMADI | bu ortamda cihaz sürücüsü yok (kilit|15) |
| A6 | Tema, kontrast, hareket ve açılış seçimleri uygulama kapanıp açılınca durur (cihazın güvenli deposu) | GECTI |  |
| A7 | Uçak modu: gerçek ağ isteği hata verir, uygulama kapanmaz; bağlantı gelince aynı istek çalışır | YAPILMADI | bu ortamda cihaz sürücüsü yok (ucak|1) |
| A7b | Bağlantı kesikken soru cevaplanır: anlaşılır hata, seçim durur; bağlantı gelince aynı cevap bir kez kaydedilir | GECTI |  |
| A8 | Sistem yazı boyutu en büyük: hiçbir ekran taşmaz | YAPILMADI | bu ortamda cihaz sürücüsü yok (yazi|2.0) |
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
| D9 | Döndürme: açılış oynarken ve Kartlar, Gelişim, Ayarlar ekranlarında taşma yok; metin çentik ve sistem çubuğu altında kalmaz | YAPILMADI | ekran dönmedi (820x1180) |
| D10 | Eski kullanıcının kayıtlı tercihleri cihazın güvenli deposunda aynen kalır ve açılışı değişmez; yeni kullanıcı Eşik Kapısı ile başlar | GECTI |  |
| D11 | Aynı hesap iki oturumda aynı anda: kartlar ve yanlış defteri birleşir, hiçbir kayıt kaybolmaz ve iki kez yazılmaz | GECTI |  |
| D12 | Erişilebilirlik: Kartlar, Gelişim ve Ayarlar ekranlarında dokunma alanları yeterli ve her düğmenin adı var | GECTI |  |
| C1 | Yarım kalan deneme: arka plana alınıp dönünce cevap, soru ve süre doğru; bitişte puan doğru | YAPILMADI | puan doğru; arka plana alma için sürücü yok |
| C2 | Döndürme: soru seçiliyken yatay ve dikeyde taşma yok, seçim kaybolmaz | YAPILMADI | ekran dönmedi (820x1180) |
| C3 | Bölünmüş ekran: soru ve plan taşmaz, seçim durur | YAPILMADI | bu ortamda cihaz sürücüsü yok (bol|1) |
| C4 | Oturum başka yerde kapanınca giriş istenir, önceki öğrencinin adı kalmaz | GECTI |  |
