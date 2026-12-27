### emulator-katlanabilir
**33 geçti, 0 kaldı, 2 yapılmadı, 0 koşmadı**
- A9b Menü → Ana sayfa 1. denemede
- A9b Plan → Menü 1. denemede
- A9b hareketle gezinme: acikti
- C2 dikey iki yarılı düzen=false
- C2 yatay iki yarılı düzen=false
- C3 pencere boyları (dp)=841x641, 415x641, 841x641
- D1 {paket: yatay-bakir, bitis: tamam, hazir_ms: 239, toplam_ms: 6207, cizilen: 14, atlanan: 83, cozme_ort_ms: 201.6, cozme_en_cok_ms: 328.1, bellekte_en_cok_kare: 4, kare_bellek_mb: 27.2, rss_artis_mb: 7.1}
- D1 {paket: yatay-lavanta, bitis: tamam, hazir_ms: 491, toplam_ms: 6035, cizilen: 13, atlanan: 84, cozme_ort_ms: 243.9, cozme_en_cok_ms: 445.1, bellekte_en_cok_kare: 4, kare_bellek_mb: 27.2, rss_artis_mb: 6.8}
- D1 {paket: yatay-mercan, bitis: tamam, hazir_ms: 262, toplam_ms: 6343, cizilen: 14, atlanan: 83, cozme_ort_ms: 245.1, cozme_en_cok_ms: 485.1, bellekte_en_cok_kare: 3, kare_bellek_mb: 20.4, rss_artis_mb: 6.7}
- D1 {paket: yatay-zumrut, bitis: tamam, hazir_ms: 491, toplam_ms: 6493, cizilen: 13, atlanan: 84, cozme_ort_ms: 225.8, cozme_en_cok_ms: 300.3, bellekte_en_cok_kare: 5, kare_bellek_mb: 34.0, rss_artis_mb: 22.0}
- D2 {paket: yatay-mercan, bitis: tamam, hazir_ms: 242, toplam_ms: 6137, cizilen: 15, atlanan: 82, cozme_ort_ms: 202.0, cozme_en_cok_ms: 310.7, bellekte_en_cok_kare: 4, kare_bellek_mb: 27.2, rss_artis_mb: 2.6} ekran_karesi=33 ortanca_ms=463.6 p95_ms=854.2 33ms_ustu=33
- D7 çevrimdışı Türkçe ses: yok
- cihaz=EMULATOR Google sdk_gphone64_x86_64 Android 14 (google/sdk_gphone64_x86_64/emu64xa:14/UE1A.230829.050/12077443:userdebug/dev-keys)
- ekran=841x641 dp @1.3125
- sistem animasyonu: tamam, önce 0/0
- sistem=android sdk_gphone64_x86_64-userdebug 14 UE1A.230829.050 12077443 dev-keys|commit=51f5d5bd4f84d1b376c33ea28943393eff8a2a65|surucu=true
- çalışma: https://github.com/Akeshopping/Akeakademi/actions/runs/52117494391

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
| D2 | Eşik Kapısı süresi ve akıcılığı: 97 karenin en az 88'i çizilir, ilk kare 1 sn içinde gelir, toplam en çok 6,6 sn | YAPILMADI | sanal cihazın ekran kartı yazılımdır, akıcılık ölçümü sayılmaz: {paket: yatay-mercan, bitis: tamam, hazir_ms: 242, toplam_ms: 6137, cizilen: 15, atlanan: 82, cozme_ort_ms: 202.0, cozme_en_cok_ms: 310.7, bellekte_en_cok_kare: 4, kare_bellek_mb: 27.2, rss_artis_mb: 2.6} ekran_karesi=33 ortanca_ms=463. |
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
