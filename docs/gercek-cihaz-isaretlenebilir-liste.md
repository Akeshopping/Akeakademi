# Gerçek cihaz test listesi (işaretle: [x] geçti · [!] kaldı + ekran görüntüsü)

Ortam: yalnız izole test adresi (`docs/izole-test-ortami-kurulum.md`). Test e-postası: kendi kullanımın için ayrı bir adres. Başlamadan: APK'nin/ iPad uygulamasının adresi `akeakademi-test.pages.dev` olmalı. Simülatör/emülatör başarısı gerçek cihaz yerine SAYILMAZ; iPad sonucu Android tablet yerine SAYILMAZ.

## A · Android telefon
- [ ] A1 APK kurulur, açılır (debug APK, "bilinmeyen kaynak" izni)
- [ ] A2 Giriş: e-posta → 8 haneli kod → giriş olur
- [ ] A3 Ücretsiz hak: Soru çöz ekranında günlük hak **20**
- [ ] A4 Test başlatma uyarısı: "hakkından düşer" kutusu; Vazgeç hakkı değiştirmez; Başla düşürür
- [ ] A5 Soru çözme: 5 soru cevapla, çözüm/şık doğruluğu gösterilir
- [ ] A6 Bitir → Gelişim ekranında sayılar **bir kez** artar
- [ ] A7 Klavye: giriş alanında klavye açılınca alan/düğme örtülmez; kapanınca düzen döner
- [ ] A8 Açık / koyu tema: ikisinde de metin okunur, kontrast yeterli
- [ ] A9 Bağlantı kaybı: soru çözerken uçak modu → anlaşılır hata, yarım kayıt/çift sayım yok; ağ gelince devam
- [ ] A10 Uygulamayı kapat-aç: oturum ve ilerleme korunur
- [ ] A11 Hesap silme: Ayarlar → Hesabımı sil; giriş ekranına dönülür; aynı e-posta yeni hesap açar
## B · Android tablet (1180 dp'e yakın; iPad yerine geçmez)
- [ ] B1 Yatay/dikey düzen bozulmaz, yan gezinme çalışır
- [ ] B2 A2–A9 maddelerinin kısa tekrarı (giriş, çözme, tema, klavye)
## C · iPad (Xcode, ücretsiz Apple hesabı; 7 gün imza)
- [ ] C1 Betikle derleme, iPad'e kurulum, ilk açılış ("güvenilir geliştirici" onayı)
- [ ] C2 A2, A3, A5, A6 (giriş, hak, çözme, ilerleme)
- [ ] C3 Klavye (yazılım + varsa harici), bölünmüş görünüm/döndürme
- [ ] C4 Açık/koyu tema
- [ ] C5 Bağlantı kaybı (Wi-Fi kapat)
- [ ] C6 Hesap silme
## D · Üç platform senkronu (aynı hesapla)
- [ ] D1 Web'de 5 soru çöz → Android'de ilerleme/hak aynı
- [ ] D2 Android'de çöz → iPad'de ve web'de aynı sayı
- [ ] D3 Hak: bir platformda harcanan hak diğerlerinde düşer (20 − toplam)
- [ ] D4 Hesap silme tüm platformlarda oturumu geçersiz kılar
## E · Yayın öncesi ayrı zorunlu madde (bu liste kapsamı dışı)
- [ ] E1 Mağaza ödeme sandbox testleri (Play lisans test hesabı, App Store sandbox) — `docs/magaza-yayin-bagimliliklari.md`

## Giriş yöntemi (kodlar sohbette paylaşılmaz)
Ortak hesap: Resend test hesabının Apple gizli adresi. Üç platformda AYNI adresle giriş yap.
1. Uygulamada/webde o adresi yaz → "kod gönder". Kod normal e-posta akışıyla gelir.
2. Kod telefona/iPad'e ulaşmazsa (Apple yönlendirmesi gecikebilir): bilgisayarda Resend paneli → Emails → son e-postayı aç → kodu oku. Kod 10 dk geçerli, tek kullanımlıktır.
3. Üç platform için ayrı kod gerekir (her istekte yeni kod). Çok sık isteme: hız sınırı vardır.
4. Test bitince Ayarlar → Hesabımı sil (A11/D4).
