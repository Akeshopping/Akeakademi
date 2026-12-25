### emulator-telefon
**27 geçti, 0 kaldı, 2 yapılmadı, 0 koşmadı**
- D1 {paket: dikey-bakir, bitis: tamam, hazir_ms: 465, toplam_ms: 6304, cizilen: 13, atlanan: 84, cozme_ort_ms: 241.1, cozme_en_cok_ms: 364.1, bellekte_en_cok_kare: 4, kare_bellek_mb: 16.5, rss_artis_mb: 4.1}
- D1 {paket: dikey-lavanta, bitis: tamam, hazir_ms: 315, toplam_ms: 6164, cizilen: 14, atlanan: 83, cozme_ort_ms: 197.9, cozme_en_cok_ms: 280.5, bellekte_en_cok_kare: 4, kare_bellek_mb: 16.5, rss_artis_mb: 0.9}
- D1 {paket: dikey-mercan, bitis: tamam, hazir_ms: 501, toplam_ms: 6346, cizilen: 15, atlanan: 82, cozme_ort_ms: 217.3, cozme_en_cok_ms: 319.4, bellekte_en_cok_kare: 3, kare_bellek_mb: 12.4, rss_artis_mb: 14.2}
- D1 {paket: dikey-zumrut, bitis: tamam, hazir_ms: 307, toplam_ms: 6066, cizilen: 14, atlanan: 83, cozme_ort_ms: 242.9, cozme_en_cok_ms: 450.2, bellekte_en_cok_kare: 3, kare_bellek_mb: 12.4, rss_artis_mb: 26.8}
- D2 {paket: dikey-mercan, bitis: tamam, hazir_ms: 353, toplam_ms: 6111, cizilen: 15, atlanan: 82, cozme_ort_ms: 202.6, cozme_en_cok_ms: 264.9, bellekte_en_cok_kare: 3, kare_bellek_mb: 12.4, rss_artis_mb: 8.7} ekran_karesi=31 ortanca_ms=468.6 p95_ms=707.0 33ms_ustu=31
- D7 çevrimdışı Türkçe ses: yok
- cihaz=EMULATOR Google sdk_gphone64_x86_64 Android 14 (google/sdk_gphone64_x86_64/emu64xa:14/UE1A.230829.050/12077443:userdebug/dev-keys)
- ekran=411x890 dp @1.75
- sistem=android sdk_gphone64_x86_64-userdebug 14 UE1A.230829.050 12077443 dev-keys|commit=012d85cdbd98f964d194cec19ce3080709fb55a6|surucu=true
- çalışma: https://github.com/Akeshopping/Akeakademi/actions/runs/51800462391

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
| D2 | Eşik Kapısı süresi ve akıcılığı: 97 karenin en az 88'i çizilir, ilk kare 1 sn içinde gelir, toplam en çok 6,6 sn | YAPILMADI | sanal cihazın ekran kartı yazılımdır, akıcılık ölçümü sayılmaz: {paket: dikey-mercan, bitis: tamam, hazir_ms: 353, toplam_ms: 6111, cizilen: 15, atlanan: 82, cozme_ort_ms: 202.6, cozme_en_cok_ms: 264.9, bellekte_en_cok_kare: 3, kare_bellek_mb: 12.4, rss_artis_mb: 8.7} ekran_karesi=31 ortanca_ms=468. |
| D3 | Öteki açılışlar (eski AKE, Işık İzi, Ders Yörüngesi, Sayfa Akışı) oynar ve kendiliğinden biter; hareket azaltmada hiçbiri oynamaz | GECTI |  |
| D4 | Tekrar kartı çalışılır, hesaba yazılır, uygulama kapanıp açılınca durur | GECTI |  |
| D5 | Gelişim: seri, net tahmini, ısı haritası ve rozetler görünür; ısı karesinden soru açılır | GECTI |  |
| D6 | Yazı boyutu "Çok büyük" seçilir, kaydedilir, ana ekranlar taşmaz | GECTI |  |
| D7 | Sesli okuma: cihazda çevrimdışı Türkçe ses varsa soru okunur ve durdurulur; yoksa açıklama görünür | YAPILMADI | cihazda çevrimdışı Türkçe ses yok; ses duyulması sınanamadı |
| C1 | Yarım kalan deneme: arka plana alınıp dönünce cevap, soru ve süre doğru; bitişte puan doğru | GECTI |  |
| C2 | Döndürme: soru seçiliyken yatay ve dikeyde taşma yok, seçim kaybolmaz | GECTI |  |
| C3 | Bölünmüş ekran: soru ve plan taşmaz, seçim durur | GECTI |  |
| C4 | Oturum başka yerde kapanınca giriş istenir, önceki öğrencinin adı kalmaz | GECTI |  |
