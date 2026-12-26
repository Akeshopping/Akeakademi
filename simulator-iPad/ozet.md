### simulator-iPad
**30 geçti, 0 kaldı, 4 yapılmadı, 0 koşmadı**
- D1 {paket: dikey-bakir, bitis: tamam, hazir_ms: 136, toplam_ms: 5695, cizilen: 80, atlanan: 17, cozme_ort_ms: 29.7, cozme_en_cok_ms: 559.3, bellekte_en_cok_kare: 5, kare_bellek_mb: 20.6, rss_artis_mb: 20.1}
- D1 {paket: dikey-lavanta, bitis: tamam, hazir_ms: 45, toplam_ms: 5642, cizilen: 81, atlanan: 16, cozme_ort_ms: 25.6, cozme_en_cok_ms: 475.4, bellekte_en_cok_kare: 5, kare_bellek_mb: 20.6, rss_artis_mb: 23.7}
- D1 {paket: dikey-mercan, bitis: tamam, hazir_ms: 276, toplam_ms: 5811, cizilen: 74, atlanan: 23, cozme_ort_ms: 30.2, cozme_en_cok_ms: 243.2, bellekte_en_cok_kare: 5, kare_bellek_mb: 20.6, rss_artis_mb: 34.8}
- D1 {paket: dikey-zumrut, bitis: tamam, hazir_ms: 99, toplam_ms: 5638, cizilen: 89, atlanan: 8, cozme_ort_ms: 23.0, cozme_en_cok_ms: 71.5, bellekte_en_cok_kare: 5, kare_bellek_mb: 20.6, rss_artis_mb: 24.5}
- D2 {paket: dikey-mercan, bitis: 2026-12-26 01:31:12.110464+0000 Runner[66689:205073]        CHHapticPattern.mm:487   +[CHHapticPattern patternForKey:error:]: Failed to read pattern library data: Error Domain=NSCocoaErrorDomain Code=260 "The file “hapticpatternlibrary.plist” couldn’t be opened because there is no such file." UserInfo={NSFilePath=/Library/Audio/Tunings/Generic/Haptics/Library/hapticpatternlibrary.plist, NSURL=file:///Library/Audio/Tunings/Generic/Haptics/Library/hapticpatternlibrary.plist, NSUnderlyingError=0x1317667f0 {Error Domain=NSPOSIXErrorDomain Code=2 "No such file or directory"}}
- D2 {paket: dikey-mercan, bitis: tamam, hazir_ms: 128, toplam_ms: 5667, cizilen: 92, atlanan: 5, cozme_ort_ms: 29.1, cozme_en_cok_ms: 132.7, bellekte_en_cok_kare: 5, kare_bellek_mb: 20.6, rss_artis_mb: 21.0} ekran_karesi=341 ortanca_ms=26.8 p95_ms=54.1 33ms_ustu=88
- D7 okuma süresi 7818 ms
- D7 çevrimdışı Türkçe ses: Yelda
- SIMULATOR iPad (A16) (B162E23C-3E15-4C71-AEEE-BEE2161DE1D6) (Booted) 
- cihaz=SIMULATOR iPad iOS 26.5
- ekran=820x1180 dp @2.0
- simülatör sürücüsü=true
- sistem=ios Version 26.5 (Build 23F77)|commit=d8f407fbe6f2c7d69c0dbc2ef7e9559bdf0c8ef9|surucu=false
- çalışma: https://github.com/Akeshopping/Akeakademi/actions/runs/51871393004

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
| D9 | Döndürme: açılış oynarken ve Kartlar, Gelişim, Ayarlar ekranlarında taşma yok; metin çentik ve sistem çubuğu altında kalmaz | YAPILMADI | sürücü 45 sn içinde yanıt vermedi (yon|1) |
| D10 | Eski kullanıcının kayıtlı tercihleri cihazın güvenli deposunda aynen kalır ve açılışı değişmez; yeni kullanıcı Eşik Kapısı ile başlar | GECTI |  |
| D11 | Aynı hesap iki oturumda aynı anda: kartlar ve yanlış defteri birleşir, hiçbir kayıt kaybolmaz ve iki kez yazılmaz | GECTI |  |
| D12 | Erişilebilirlik: Kartlar, Gelişim ve Ayarlar ekranlarında dokunma alanları yeterli ve her düğmenin adı var | GECTI |  |
| C1 | Yarım kalan deneme: arka plana alınıp dönünce cevap, soru ve süre doğru; bitişte puan doğru | GECTI |  |
| C2 | Döndürme: soru seçiliyken yatay ve dikeyde taşma yok, seçim kaybolmaz | GECTI |  |
| C3 | Bölünmüş ekran: soru ve plan taşmaz, seçim durur | YAPILMADI | bu ortamda cihaz sürücüsü yok (bol|1) |
| C4 | Oturum başka yerde kapanınca giriş istenir, önceki öğrencinin adı kalmaz | GECTI |  |
