# Gerçek cihaz test senaryoları (Ocak 2027 yayını)

Cihazlar: Android telefon, iPad, MacBook (Safari/Chrome web). Her senaryo: **Sonuç** (GEÇTİ / KALDI / ENGELLİ) + not + ekran görüntüsü. Başarısız adımı atlama; KALDI yaz.
Önkoşul: mağaza **sandbox** modu, test hesabı A ve B (farklı e-posta), Atılım ürünü açık, Premium kapalı. Canlı tahsilat yok.

## 1. Hesap izolasyonu
1. A ile telefonda giriş, 5 soru çöz. B ile iPad'de giriş: A'nın ilerlemesi, hatası, Premium'u B'de görünmemeli.
2. Aynı cihazda A çıkış → B giriş: A'nın yerel verisi B'de görünmemeli (ilerleme, hata defteri, soru oturumu).
3. Çıkış yapmışken eski sekme/uygulama açık kalmışsa soru çözme isteği reddedilmeli, veri başka hesaba yazılmamalı.
4. Hesap silme: A sil → aynı e-postayla giriş boş hesap açmalı; eski ilerleme/Premium geri gelmemeli.

## 2. Ödeme / Premium (yalnız sandbox)
1. Android: Atılım aylık satın al → ücretli özellikler açılır; uygulama kapat-aç, hâlâ açık.
2. iPad: aynı hesapla giriş → Premium otomatik görünür (satın alma geri yükleme gerekmeden ya da "Geri yükle" ile).
3. Başka hesap (B) aynı mağaza hesabıyla "Geri yükle": B'ye Premium geçmemeli (hesap_eslesmedi / baska_hesap).
4. İptal et: süre bitene dek erişim; süre bitince kapanmalı. İade: erişim kapanmalı.
5. Uygulamada web ödeme/dış bağlantı görünmemeli (yalnız mağaza ödemesi).
6. Ağ kesilince satın alma ekranı hata göstermeli; erişim kendiliğinden açılmamalı.

## 3. Senkron (web ⇄ Android ⇄ iOS)
1. Telefonda 10 soru çöz → iPad ve web'de ilerleme/istatistik aynı (çift sayım yok).
2. Uçak modunda çöz → ağ gelince tek kez işlenir; kayıp ya da çift yok.
3. İki cihazda aynı anda çöz → ikisinin de ilerlemesi korunur (biri diğerini ezmez).
4. Cihaz saati bir gün ileri/geri alınınca veri kilitlenmemeli, ilerleme yazılabilmeli.

## 4. Cevap sızıntısı
1. Pratik: seçmeden önce cevap/açıklama görünmemeli; seçince görünür; ikinci kez değiştirilemez.
2. Deneme: bitirmeden cevap/doğru-yanlış görünmemeli; geri/yeniden aç ile de görünmemeli.
3. Uygulama kapat-aç sonrası açık oturum devam eder, cevaplar önceden açılmamış olmalı.
4. Web: tarayıcı ağ sekmesinde soru yanıtlarında `a`/`x` alanı var mı bak, sonucu KAYDET (bilinen risk, bkz. denetim notu).

## 5. Tablet emülatöründe çözülemeyen üç senaryo (açık doğrulama maddesi)
CI emülatörü çöktü (çıkış 139): **820 dp ×1,5**, **1180 dp ×1,0**, **1180 dp ×1,5**. Bunlar iPad/Android tablet gerçek cihazda elle doğrulanacak:
yazı boyutu büyük; yan menü kaydırılabilir; Ayarlar'da "Hesabımı sil" görünür ve dokunulabilir; klavye açıkken giriş alanı ve "Giriş kodu gönder" erişilebilir; taşma (sarı-siyah şerit) yok; koyu tema.
Sonuç KALDI ise uygulama hatası olarak ele al; GEÇTİ ise emülatör çökmesi altyapı sorunu olarak kalır (kanıtlanmadı).
