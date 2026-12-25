### simulator-iPad
**21 geçti, 1 kaldı, 4 yapılmadı, 3 koşmadı**
- D1 {paket: dikey-bakir, bitis: tamam, hazir_ms: 62, toplam_ms: 5599, cizilen: 91, atlanan: 6, cozme_ort_ms: 11.8, cozme_en_cok_ms: 36.7, bellekte_en_cok_kare: 5, kare_bellek_mb: 20.6, rss_artis_mb: 11.8}
- D1 {paket: dikey-lavanta, bitis: tamam, hazir_ms: 69, toplam_ms: 5620, cizilen: 91, atlanan: 6, cozme_ort_ms: 12.9, cozme_en_cok_ms: 41.8, bellekte_en_cok_kare: 5, kare_bellek_mb: 20.6, rss_artis_mb: 19.1}
- D1 {paket: dikey-mercan, bitis: tamam, hazir_ms: 189, toplam_ms: 5734, cizilen: 90, atlanan: 7, cozme_ort_ms: 22.4, cozme_en_cok_ms: 121.3, bellekte_en_cok_kare: 5, kare_bellek_mb: 20.6, rss_artis_mb: 14.9}
- D1 {paket: dikey-zumrut, bitis: tamam, hazir_ms: 148, toplam_ms: 5700, cizilen: 79, atlanan: 18, cozme_ort_ms: 39.1, cozme_en_cok_ms: 400.5, bellekte_en_cok_kare: 5, kare_bellek_mb: 20.6, rss_artis_mb: 19.4}
- D2 {paket: dikey-mercan, bitis: tamam, hazir_ms: 77, toplam_ms: 5635, cizilen: 94, atlanan: 3, cozme_ort_ms: 17.8, cozme_en_cok_ms: 143.9, bellekte_en_cok_kare: 5, kare_bellek_mb: 20.6, rss_artis_mb: 18.1} ekran_karesi=355 ortanca_ms=21.9 p95_ms=40.1 33ms_ustu=32
- D7 okuma süresi 7683 ms
- D7 çevrimdışı Türkçe ses: Yelda
- SIMULATOR iPad (A16) (B162E23C-3E15-4C71-AEEE-BEE2161DE1D6) (Booted) 
- cihaz=SIMULATOR iPad iOS 26.5
- ekran=820x1180 dp @2.0
- sistem=ios Version 26.5 (Build 23F77)|commit=81a3006fad447ed5883f89d8c1fb0bf7fed97d2b|surucu=false
- çalışma: https://github.com/Akeshopping/Akeakademi/actions/runs/51790437171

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
| D1 | Eşik Kapısı: dört palette oynar, uygulama açılır; süre ve bellek sınırın içinde | GECTI |  |
| D2 | Eşik Kapısı akıcılığı: 97 karenin en az 88'i çizilir, ilk kare 1 sn içinde gelir | GECTI |  |
| D3 | Öteki açılışlar (eski AKE, Işık İzi, Ders Yörüngesi, Sayfa Akışı) oynar ve kendiliğinden biter; hareket azaltmada hiçbiri oynamaz | GECTI |  |
| D4 | Tekrar kartı çalışılır, hesaba yazılır, uygulama kapanıp açılınca durur | KALDI | Null check operator used on a null value |
| D5 | Gelişim: seri, net tahmini, ısı haritası ve rozetler görünür; ısı karesinden soru açılır | GECTI |  |
| D6 | Yazı boyutu "Çok büyük" seçilir, kaydedilir, ana ekranlar taşmaz | GECTI |  |
| D7 | Sesli okuma: cihazda çevrimdışı Türkçe ses varsa soru okunur ve durdurulur; yoksa açıklama görünür | GECTI |  |
| C1 | Yarım kalan deneme: arka plana alınıp dönünce cevap, soru ve süre doğru; bitişte puan doğru | YAPILMADI | puan doğru; arka plana alma için sürücü yok |
| C2 | Döndürme: soru seçiliyken yatay ve dikeyde taşma yok, seçim kaybolmaz | KOSMADI |  |
| C3 | Bölünmüş ekran: soru ve plan taşmaz, seçim durur | KOSMADI |  |
| C4 | Oturum başka yerde kapanınca giriş istenir, önceki öğrencinin adı kalmaz | KOSMADI |  |
