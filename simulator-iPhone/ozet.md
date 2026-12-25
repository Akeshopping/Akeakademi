### simulator-iPhone
**24 geçti, 0 kaldı, 5 yapılmadı, 0 koşmadı**
- D1 {paket: dikey-bakir, bitis: tamam, hazir_ms: 62, toplam_ms: 5601, cizilen: 90, atlanan: 7, cozme_ort_ms: 12.1, cozme_en_cok_ms: 46.1, bellekte_en_cok_kare: 5, kare_bellek_mb: 20.6, rss_artis_mb: 10.9}
- D1 {paket: dikey-lavanta, bitis: tamam, hazir_ms: 42, toplam_ms: 5588, cizilen: 90, atlanan: 7, cozme_ort_ms: 10.2, cozme_en_cok_ms: 20.3, bellekte_en_cok_kare: 5, kare_bellek_mb: 20.6, rss_artis_mb: 10.2}
- D1 {paket: dikey-mercan, bitis: tamam, hazir_ms: 55, toplam_ms: 5597, cizilen: 91, atlanan: 6, cozme_ort_ms: 12.6, cozme_en_cok_ms: 47.9, bellekte_en_cok_kare: 5, kare_bellek_mb: 20.6, rss_artis_mb: 30.8}
- D1 {paket: dikey-zumrut, bitis: tamam, hazir_ms: 70, toplam_ms: 5616, cizilen: 91, atlanan: 6, cozme_ort_ms: 9.7, cozme_en_cok_ms: 30.0, bellekte_en_cok_kare: 5, kare_bellek_mb: 20.6, rss_artis_mb: 32.7}
- D2 {paket: dikey-mercan, bitis: tamam, hazir_ms: 84, toplam_ms: 5637, cizilen: 97, atlanan: 0, cozme_ort_ms: 12.2, cozme_en_cok_ms: 43.3, bellekte_en_cok_kare: 5, kare_bellek_mb: 20.6, rss_artis_mb: 21.3} ekran_karesi=359 ortanca_ms=20.8 p95_ms=32.2 33ms_ustu=15
- D7 okuma süresi 7842 ms
- D7 çevrimdışı Türkçe ses: Yelda
- SIMULATOR iPhone 17 (2842ADE0-EA39-4B18-B79F-3874B9EB5ECE) (Booted) 
- cihaz=SIMULATOR iPhone iOS 26.5
- ekran=402x874 dp @3.0
- sistem=ios Version 26.5 (Build 23F77)|commit=4226cb25d7fe72d5ffc49b47983e0f8443049378|surucu=false
- çalışma: https://github.com/Akeshopping/Akeakademi/actions/runs/51819236324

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
| C1 | Yarım kalan deneme: arka plana alınıp dönünce cevap, soru ve süre doğru; bitişte puan doğru | YAPILMADI | puan doğru; arka plana alma için sürücü yok |
| C2 | Döndürme: soru seçiliyken yatay ve dikeyde taşma yok, seçim kaybolmaz | GECTI |  |
| C3 | Bölünmüş ekran: soru ve plan taşmaz, seçim durur | YAPILMADI | bu ortamda cihaz sürücüsü yok (bol|1) |
| C4 | Oturum başka yerde kapanınca giriş istenir, önceki öğrencinin adı kalmaz | GECTI |  |
