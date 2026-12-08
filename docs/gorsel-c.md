# C: görsel + erişilebilirlik ölçümü (web ve Flutter)

Yöntem: göz kararı değil, ölçüm. Yalnız ölçümle kanıtlanan kusur düzeltildi.

## Web (gerçek Chromium + gerçek `index.html`, SENTETİK arka uç, misafir)
`tests/gorsel-denetim-web.mjs`: 8 ekran (ana, deneme, plan, gelişim, paket, ayarlar, soru, çözüm) × 320/390/820/tablet-yatay (1180×820) × açık/koyu × normal/çok büyük yazı = **128 durum**.
Ölçülenler: yatay taşma, sayfa sonunda kaydırarak ulaşılamayan (sabit çubuğun altında kalan) düğme/seçenek, 24 px altı dokunma hedefi, sayfa hatası.

**Sonuç: 128 durumun hiçbirinde bu üç kusur çıkmadı** (`docs/gorsel-c/olcum-web.json`).
- Ölçüm aracı önce yanlış alarm verdi (kaydırma sırasında geçici örtme; kapalı "Daha fazla" panelindeki gizli düğmeler); araç düzeltildi, yanlış alarmlar kusur sayılmadı.
- Daha önce şüphelenilen "320 px'te sabit alt düğme şıkları örtüyor": **kanıtlanmadı**. Alt çubuk (Önceki / Bitir) ilk açılışta son şıkkın bir kısmını örter, ama sayfa sonuna kadar kaydırınca hiçbir öğe örtülü kalmıyor. Bu yüzden web'de kod değiştirilmedi.
- Ölçülmeyenler (henüz test edilmedi): metin kontrast oranı, yazı kırpılması (ör. 320 px'te "Adını yaz" kutusunun placeholder'ı kesik görünüyor, işlev bozulmuyor), ekran okuyucu, gerçek telefon.
- Gözlem (kusur değil): üst çubuktaki "194" sayısı, web'de etiketsiz bir rozet; ne olduğu ilk bakışta belli değil. Karar ister.
- İlk görev görünürlüğü: ana sayfada "Soru çöz" düğmesi 320 px / çok büyük yazıda bile ilk ekranda görünüyor (`ekranlar/ana-320-dark-xl.png`).

## Flutter (CI widget testi; emülatör/gerçek cihazda GÖRÜLMEDİ)
- Dar ekran, çok büyük yazı, koyu tema taşmaları zaten `mobile/test/denetim_test.dart` ve `ozellik_test.dart` ile CI'da korunuyor (geçiyor).
- **Kanıtlanan kusur:** tablette okuma satırı. 820 dp'de şık satırı 788 dp, yatay tablette 1148 dp (≈100–135 karakter/satır). CI'da test kırmızıydı (`gorsel_satir_genisligi_test.dart`).
- **Düzeltme:** `AkeSayfa` gövdesi 720 dp ile sınırlı ve ortalı; telefonlarda (≤720 dp) değişmez.
- Bilinen kalan: alt eylem çubuğundaki düğme tablette tam genişlikte kalıyor; Ana/Menü sekmeleri `AkeSayfa` kullanmıyor, onlara sınır uygulanmadı (ölçülmedi).
