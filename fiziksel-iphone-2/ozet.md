### fiziksel-iphone-2
**29 geçti, 0 kaldı, 6 yapılmadı, 0 koşmadı**
- C2 dikey iki yar\M-D\M-1l\M-D\M-1 d\M-C\M-<zen=false
- C2 dikey iki yarılı düzen=false
- C2 yatay iki yar\M-D\M-1l\M-D\M-1 d\M-C\M-<zen=false
- C2 yatay iki yarılı düzen=false
- D1 {paket: dikey-bakir, bitis: tamam, hazir_ms: 41, toplam_ms: 5572, cizilen: 95, atlanan: 2, cozme_ort_ms: 9.2, cozme_en_cok_ms: 17.0, bellekte_en_cok_kare: 5, kare_bellek_mb: 20.6, rss_artis_mb: 10.8}
- D1 {paket: dikey-lavanta, bitis: tamam, hazir_ms: 29, toplam_ms: 5558, cizilen: 95, atlanan: 2, cozme_ort_ms: 9.9, cozme_en_cok_ms: 105.6, bellekte_en_cok_kare: 5, kare_bellek_mb: 20.6, rss_artis_mb: 7.4}
- D1 {paket: dikey-mercan, bitis: tamam, hazir_ms: 33, toplam_ms: 5564, cizilen: 96, atlanan: 1, cozme_ort_ms: 11.1, cozme_en_cok_ms: 91.8, bellekte_en_cok_kare: 5, kare_bellek_mb: 20.6, rss_artis_mb: 13.9}
- D1 {paket: dikey-zumrut, bitis: tamam, hazir_ms: 30, toplam_ms: 5557, cizilen: 95, atlanan: 2, cozme_ort_ms: 9.2, cozme_en_cok_ms: 13.9, bellekte_en_cok_kare: 5, kare_bellek_mb: 20.6, rss_artis_mb: 12.8}
- D2 {paket: dikey-mercan, bitis: tamam, hazir_ms: 33, toplam_ms: 5565, cizilen: 97, atlanan: 0, cozme_ort_ms: 10.6, cozme_en_cok_ms: 16.2, bellekte_en_cok_kare: 5, kare_bellek_mb: 20.6, rss_artis_mb: 11.9} ekran_karesi=726 ortanca_ms=2.4 p95_ms=4.5 33ms_ustu=0
- D7 \M-C\M-'evrimd\M-D\M-1\M-E\M^_\M-D\M-1 T\M-C\M-<rk\M-C\M-'e ses: Yelda
- D7 okuma s\M-C\M-<resi 5067 ms
- D7 okuma süresi 5067 ms
- D7 çevrimdışı Türkçe ses: Yelda
- FIZIKSEL (firebase) iPhone 16 Pro [iphone16pro] iOS 18.3
- cihaz=FIZIKSEL iPhone iOS 18.3.2
- commit 10e35ef9842a2feda0188f5a342cf114c8f8da5c · matris matrix-1l6v95kktpk5g · https://console.firebase.google.com/project/ake-akademi-cihaz-testleri/testlab/histories/bh.ec7593049b34425/matrices/6409134523150664970
- ekran=402x874 dp @3.0
- sistem=ios Version 18.3.2 (Build 22D82)|commit=10e35ef9842a2feda0188f5a342cf114c8f8da5c|surucu=false
- çalışma: https://github.com/Akeshopping/Akeakademi/actions/runs/52188737885

| Kod | Madde | Sonuç | Ayrıntı |
|---|---|---|---|
| A1 | Uygulama kurulur ve açılır | GECTI |  |
| A2 | E-posta koduyla giriş; yanlış kod girmez; oturum bu cihazın güvenli deposunda kalır | GECTI |  |
| A3 | Soru cevaplanınca ana sayfadaki kapı açılır; şık, cevap ve çözüm aynı soruya ait | GECTI |  |
| A4 | Plan görevi düzenlenir: gün ve metin kaydedilir, öbür görev ve "yapıldı" işareti kalır | GECTI |  |
| A5 | Odak Odası: ekran kilitlenip açılınca süre gerçek saatle doğru | YAPILMADI | bu ortamda cihaz s\M-C\M-<r\M-C\M-<c\M-C\M-<s\M-C\M-< yok (kilit|15) |
| A6 | Tema, kontrast, hareket ve açılış seçimleri uygulama kapanıp açılınca durur (cihazın güvenli deposu) | GECTI |  |
| A7 | Uçak modu: gerçek ağ isteği hata verir, uygulama kapanmaz; bağlantı gelince aynı istek çalışır | YAPILMADI | bu ortamda cihaz s\M-C\M-<r\M-C\M-<c\M-C\M-<s\M-C\M-< yok (ucak|1) |
| A7b | Bağlantı kesikken soru cevaplanır: anlaşılır hata, seçim durur; bağlantı gelince aynı cevap bir kez kaydedilir | GECTI |  |
| A8 | Sistem yazı boyutu en büyük: hiçbir ekran taşmaz | YAPILMADI | bu ortamda cihaz s\M-C\M-<r\M-C\M-<c\M-C\M-<s\M-C\M-< yok (yazi|2.0) |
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
| C1 | Yarım kalan deneme: arka plana alınıp dönünce cevap, soru ve süre doğru; bitişte puan doğru | YAPILMADI | puan do\M-D\M^_ru; arka plana alma i\M-C\M-'in s\M-C\M-<r\M-C\M-<c\M-C\M-< yok |
| C2 | Döndürme: soru seçiliyken yatay ve dikeyde taşma yok, seçim kaybolmaz | GECTI |  |
| C3 | Bölünmüş ekran: soru ve plan taşmaz, seçim durur | YAPILMADI | bu ortamda cihaz s\M-C\M-<r\M-C\M-<c\M-C\M-<s\M-C\M-< yok (bol|1) |
| C4 | Oturum başka yerde kapanınca giriş istenir, önceki öğrencinin adı kalmaz | GECTI |  |
| A9b | Ekranın kenarından geri kaydırma: Plan → Menü → Ana sayfa, uygulama kapanmaz | YAPILMADI | yaln\M-D\M-1z Android hareketi |
