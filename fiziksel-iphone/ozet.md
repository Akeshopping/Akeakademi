### fiziksel-iphone
**13 geçti, 3 kaldı, 6 yapılmadı, 0 koşmadı**
- FIZIKSEL (firebase) iPhone SE 3 [iphonese3] iOS 26.3
- commit db1eca8e3f468f7eb81fb4981b685560a37511db · matris matrix-2bhcroaq5okp6 · https://console.firebase.google.com/project/ake-akademi-cihaz-testleri/testlab/histories/bh.ec7593049b34425/matrices/8946718301629370515
- ekran=375x667 dp @2.0
- sistem=ios Version 26.3.1 (Build 23D8133)|commit=db1eca8e3f468f7eb81fb4981b685560a37511db|surucu=false
- çalışma: https://github.com/Akeshopping/Akeakademi/actions/runs/51657515610

| Kod | Madde | Sonuç | Ayrıntı |
|---|---|---|---|
| A1 | Uygulama kurulur ve açılır | GECTI |  |
| A2 | E-posta koduyla giriş; yanlış kod girmez; oturum bu cihazın güvenli deposunda kalır | KALDI | Expected: 'cihaz@ornek.com'   Actual: ''    Which: is different. Both strings start the same, but the actual value is missing the following trailing characters: cihaz@orne ... giris-eposta alan\M-D\M-1na yaz\M-D\M-1lan metin durmal\M-D\M-1 |
| A3 | Soru cevaplanınca ana sayfadaki kapı açılır; şık, cevap ve çözüm aynı soruya ait | GECTI |  |
| A4 | Plan görevi düzenlenir: gün ve metin kaydedilir, öbür görev ve "yapıldı" işareti kalır | KALDI | Expected: 'Turev15soru'   Actual: '\M-D\M-0kinci'    Which: is different.           Expected: Turev15sor ...             Actual: \M-D\M-0kinci                     ^            Differ at offset 0 gorev-metin alan\M-D\M-1na yaz\M-D\M-1lan metin durmal\M-D\M-1 |
| A5 | Odak Odası: ekran kilitlenip açılınca süre gerçek saatle doğru | YAPILMADI | bu ortamda cihaz s\M-C\M-<r\M-C\M-<c\M-C\M-<s\M-C\M-< yok (kilit|15) |
| A6 | Tema, kontrast, hareket ve açılış seçimleri uygulama kapanıp açılınca durur (cihazın güvenli deposu) | GECTI |  |
| A7 | Uçak modu: gerçek ağ isteği hata verir, uygulama kapanmaz; bağlantı gelince aynı istek çalışır | YAPILMADI | bu ortamda cihaz s\M-C\M-<r\M-C\M-<c\M-C\M-<s\M-C\M-< yok (ucak|1) |
| A7b | Bağlantı kesikken soru cevaplanır: anlaşılır hata, seçim durur; bağlantı gelince aynı cevap bir kez kaydedilir | GECTI |  |
| A8 | Sistem yazı boyutu en büyük: hiçbir ekran taşmaz | YAPILMADI | bu ortamda cihaz s\M-C\M-<r\M-C\M-<c\M-C\M-<s\M-C\M-< yok (yazi|2.0) |
| A8b | Yazı 2 kat (uygulama içi benzetim), yüksek kontrast, dört palet × açık/koyu: taşma yok | GECTI |  |
| A9 | Geri tuşu bir önceki ekrana döner, uygulamadan atmaz | GECTI |  |
| B1 | Tanışma: ad, alan, hedef puan ve günlük hedef kaydedilir, Menü'de aynı görünür | KALDI | Expected: 'Ece \M-E\M^^a\M-D\M^_l\M-D\M-1'   Actual: ''    Which: is different. Both strings start the same, but the actual value is missing the following trailing characters: Ece \M-E\M^^a\M-D\M^_l\M-D\M-1 tanisma-ad alan\M-D\M-1na yaz\M-D\M-1lan metin durmal\M-D\M-1 |
| B2 | Yanlış yapılan soru Yanlış defterim'de çıkar | GECTI |  |
| B3 | Defterde Çöz ve Benzerini çöz soru açar; Öğrendim taşır; öbür kayıt değişmez | GECTI |  |
| B4 | Eşitleme: araya başka cihazın yazması girince kayıt ezilmez ve iki kez yazılmaz | GECTI |  |
| B5 | Günün sorusu cevaplanır; uygulama kapanıp açılınca hatırlanır (cihazın güvenli deposu) | GECTI |  |
| B6 | Deneme biter, sonuç paylaşım kartı 1080×1920 çizilir; öğrencinin adı yok; sistem paylaşım penceresi açılır | YAPILMADI | kart ve gizlilik metni do\M-D\M^_ru; sistem payla\M-E\M^_\M-D\M-1m penceresini kapatacak s\M-C\M-<r\M-C\M-<c\M-C\M-< yok |
| B7 | Gelişim'de haftalık hata analizi görünür ve yanlış defterini açar | GECTI |  |
| C1 | Yarım kalan deneme: arka plana alınıp dönünce cevap, soru ve süre doğru; bitişte puan doğru | YAPILMADI | puan do\M-D\M^_ru; arka plana alma i\M-C\M-'in s\M-C\M-<r\M-C\M-<c\M-C\M-< yok |
| C2 | Döndürme: soru seçiliyken yatay ve dikeyde taşma yok, seçim kaybolmaz | GECTI |  |
| C3 | Bölünmüş ekran: soru ve plan taşmaz, seçim durur | YAPILMADI | bu ortamda cihaz s\M-C\M-<r\M-C\M-<c\M-C\M-<s\M-C\M-< yok (bol|1) |
| C4 | Oturum başka yerde kapanınca giriş istenir, önceki öğrencinin adı kalmaz | GECTI |  |
