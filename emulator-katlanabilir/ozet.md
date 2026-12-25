### emulator-katlanabilir
**26 geçti, 1 kaldı, 2 yapılmadı, 0 koşmadı**
- D1 {paket: yatay-bakir, bitis: tamam, hazir_ms: 991, toplam_ms: 6637, cizilen: 14, atlanan: 83, cozme_ort_ms: 267.0, cozme_en_cok_ms: 787.6, bellekte_en_cok_kare: 3, kare_bellek_mb: 20.4, rss_artis_mb: 5.0}
- D1 {paket: yatay-lavanta, bitis: tamam, hazir_ms: 1028, toplam_ms: 7471, cizilen: 14, atlanan: 83, cozme_ort_ms: 274.1, cozme_en_cok_ms: 569.1, bellekte_en_cok_kare: 3, kare_bellek_mb: 20.4, rss_artis_mb: 9.8}
- D1 {paket: yatay-mercan, bitis: tamam, hazir_ms: 437, toplam_ms: 6207, cizilen: 12, atlanan: 85, cozme_ort_ms: 246.6, cozme_en_cok_ms: 613.1, bellekte_en_cok_kare: 3, kare_bellek_mb: 20.4, rss_artis_mb: 4.6}
- D1 {paket: yatay-zumrut, bitis: tamam, hazir_ms: 1328, toplam_ms: 7121, cizilen: 11, atlanan: 86, cozme_ort_ms: 367.6, cozme_en_cok_ms: 1143.3, bellekte_en_cok_kare: 3, kare_bellek_mb: 20.4, rss_artis_mb: 6.0}
- D2 {paket: yatay-mercan, bitis: tamam, hazir_ms: 1350, toplam_ms: 6930, cizilen: 18, atlanan: 79, cozme_ort_ms: 209.8, cozme_en_cok_ms: 1054.5, bellekte_en_cok_kare: 3, kare_bellek_mb: 20.4, rss_artis_mb: 0.0} ekran_karesi=44 ortanca_ms=319.3 p95_ms=592.0 33ms_ustu=44
- D7 çevrimdışı Türkçe ses: yok
- cihaz=EMULATOR Google sdk_gphone64_x86_64 Android 14 (google/sdk_gphone64_x86_64/emu64xa:14/UE1A.230829.050/12077443:userdebug/dev-keys)
- ekran=841x641 dp @1.3125
- sistem=android sdk_gphone64_x86_64-userdebug 14 UE1A.230829.050 12077443 dev-keys|commit=81a3006fad447ed5883f89d8c1fb0bf7fed97d2b|surucu=true
- çalışma: https://github.com/Akeshopping/Akeakademi/actions/runs/51790437171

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
| D1 | Eşik Kapısı: dört palette oynar, uygulama açılır; süre ve bellek sınırın içinde | GECTI |  |
| D2 | Eşik Kapısı akıcılığı: 97 karenin en az 88'i çizilir, ilk kare 1 sn içinde gelir | YAPILMADI | sanal cihazın ekran kartı yazılımdır, akıcılık ölçümü sayılmaz: {paket: yatay-mercan, bitis: tamam, hazir_ms: 1350, toplam_ms: 6930, cizilen: 18, atlanan: 79, cozme_ort_ms: 209.8, cozme_en_cok_ms: 1054.5, bellekte_en_cok_kare: 3, kare_bellek_mb: 20.4, rss_artis_mb: 0.0} ekran_karesi=44 ortanca_ms=31 |
| D3 | Öteki açılışlar (eski AKE, Işık İzi, Ders Yörüngesi, Sayfa Akışı) oynar ve kendiliğinden biter; hareket azaltmada hiçbiri oynamaz | GECTI |  |
| D4 | Tekrar kartı çalışılır, hesaba yazılır, uygulama kapanıp açılınca durur | KALDI | Null check operator used on a null value |
| D5 | Gelişim: seri, net tahmini, ısı haritası ve rozetler görünür; ısı karesinden soru açılır | GECTI |  |
| D6 | Yazı boyutu "Çok büyük" seçilir, kaydedilir, ana ekranlar taşmaz | GECTI |  |
| D7 | Sesli okuma: cihazda çevrimdışı Türkçe ses varsa soru okunur ve durdurulur; yoksa açıklama görünür | YAPILMADI | cihazda çevrimdışı Türkçe ses yok; ses duyulması sınanamadı |
| C1 | Yarım kalan deneme: arka plana alınıp dönünce cevap, soru ve süre doğru; bitişte puan doğru | GECTI |  |
| C2 | Döndürme: soru seçiliyken yatay ve dikeyde taşma yok, seçim kaybolmaz | GECTI |  |
| C3 | Bölünmüş ekran: soru ve plan taşmaz, seçim durur | GECTI |  |
| C4 | Oturum başka yerde kapanınca giriş istenir, önceki öğrencinin adı kalmaz | GECTI |  |
