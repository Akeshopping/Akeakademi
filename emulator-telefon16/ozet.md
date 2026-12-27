### emulator-telefon16
**32 geçti, 1 kaldı, 2 yapılmadı, 0 koşmadı**
- A9b Menü → Ana sayfa 1. denemede
- A9b Plan → Menü 1. denemede
- A9b hareketle gezinme: acikti
- C2 dikey iki yarılı düzen=false
- C2 yatay iki yarılı düzen=false
- C3 pencere boyları (dp)=411x914, 411x452, 411x914
- D1 {paket: dikey-bakir, bitis: tamam, hazir_ms: 832, toplam_ms: 6472, cizilen: 11, atlanan: 86, cozme_ort_ms: 359.8, cozme_en_cok_ms: 1202.6, bellekte_en_cok_kare: 4, kare_bellek_mb: 16.5, rss_artis_mb: 2.9}
- D1 {paket: dikey-lavanta, bitis: tamam, hazir_ms: 509, toplam_ms: 6498, cizilen: 13, atlanan: 84, cozme_ort_ms: 279.0, cozme_en_cok_ms: 767.1, bellekte_en_cok_kare: 3, kare_bellek_mb: 12.4, rss_artis_mb: 9.5}
- D1 {paket: dikey-mercan, bitis: tamam, hazir_ms: 459, toplam_ms: 6392, cizilen: 11, atlanan: 86, cozme_ort_ms: 215.0, cozme_en_cok_ms: 527.4, bellekte_en_cok_kare: 5, kare_bellek_mb: 20.6, rss_artis_mb: 0.0}
- D1 {paket: dikey-zumrut, bitis: tamam, hazir_ms: 1109, toplam_ms: 6230, cizilen: 11, atlanan: 86, cozme_ort_ms: 370.4, cozme_en_cok_ms: 586.1, bellekte_en_cok_kare: 3, kare_bellek_mb: 12.4, rss_artis_mb: 23.7}
- D2 {paket: dikey-mercan, bitis: tamam, hazir_ms: 763, toplam_ms: 6461, cizilen: 10, atlanan: 87, cozme_ort_ms: 344.8, cozme_en_cok_ms: 541.5, bellekte_en_cok_kare: 3, kare_bellek_mb: 12.4, rss_artis_mb: 1.4} ekran_karesi=36 ortanca_ms=539.2 p95_ms=746.9 33ms_ustu=36
- D7 çevrimdışı Türkçe ses: yok
- cihaz=EMULATOR Google sdk_gphone64_x86_64 Android 16 (google/sdk_gphone64_x86_64/emu64xa:16/BE2A.250530.026.F3/13894323:userdebug/dev-keys)
- ekran=411x914 dp @1.75
- sistem animasyonu: tamam, önce 0/0
- sistem=android sdk_gphone64_x86_64-userdebug 16 BE2A.250530.026.F3 13894323 dev-keys|commit=bc0ce1bd9fb6a886934464e50edd5149a67e634c|surucu=true
- çalışma: https://github.com/Akeshopping/Akeakademi/actions/runs/52035989506

| Kod | Madde | Sonuç | Ayrıntı |
|---|---|---|---|
| A1 | Uygulama kurulur ve açılır | GECTI |  |
| A2 | E-posta koduyla giriş; yanlış kod girmez; oturum bu cihazın güvenli deposunda kalır | GECTI |  |
| A3 | Soru cevaplanınca ana sayfadaki kapı açılır; şık, cevap ve çözüm aynı soruya ait | GECTI |  |
| A4 | Plan görevi düzenlenir: gün ve metin kaydedilir, öbür görev ve "yapıldı" işareti kalır | GECTI |  |
| A5 | Odak Odası: ekran kilitlenip açılınca süre gerçek saatle doğru | GECTI |  |
| A6 | Tema, kontrast, hareket ve açılış seçimleri uygulama kapanıp açılınca durur (cihazın güvenli deposu) | GECTI |  |
| A7 | Uçak modu: gerçek ağ isteği hata verir, uygulama kapanmaz; bağlantı gelince aynı istek çalışır | KALDI | Expected: <0>   Actual: <401> uçak modunda istek yanıt almamalı |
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
| D2 | Eşik Kapısı süresi ve akıcılığı: 97 karenin en az 88'i çizilir, ilk kare 1 sn içinde gelir, toplam en çok 6,6 sn | YAPILMADI | sanal cihazın ekran kartı yazılımdır, akıcılık ölçümü sayılmaz: {paket: dikey-mercan, bitis: tamam, hazir_ms: 763, toplam_ms: 6461, cizilen: 10, atlanan: 87, cozme_ort_ms: 344.8, cozme_en_cok_ms: 541.5, bellekte_en_cok_kare: 3, kare_bellek_mb: 12.4, rss_artis_mb: 1.4} ekran_karesi=36 ortanca_ms=539. |
| D3 | Öteki açılışlar (eski AKE, Işık İzi, Ders Yörüngesi, Sayfa Akışı) oynar ve kendiliğinden biter; hareket azaltmada hiçbiri oynamaz | GECTI |  |
| D4 | Tekrar kartı çalışılır, hesaba yazılır, uygulama kapanıp açılınca durur | GECTI |  |
| D5 | Gelişim: seri, net tahmini, ısı haritası ve rozetler görünür; ısı karesinden soru açılır | GECTI |  |
| D6 | Yazı boyutu "Çok büyük" seçilir, kaydedilir, ana ekranlar taşmaz | GECTI |  |
| D7 | Sesli okuma: cihazda çevrimdışı Türkçe ses varsa soru okunur ve durdurulur; yoksa açıklama görünür | YAPILMADI | cihazda çevrimdışı Türkçe ses yok; ses duyulması sınanamadı |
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
