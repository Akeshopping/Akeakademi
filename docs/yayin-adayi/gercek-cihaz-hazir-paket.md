# Gerçek cihaz paketi · aday cc503a1 (21 Aralık 2026)

Her şey `yayin-adayi/2027-01` dalının **cc503a1** commit'inden: web = `https://yayin-adayi-2027-01.akeakademi-test.pages.dev` (beş dosyanın SHA-256 değeri cc503a1 ile aynı), APK/iOS/iPad derlemesi = CI koşusu 50695518705 (günlükte "İzole test adresi" aynı adres). Android tablet doğrulanmadı (tablet emülatör işi bilinçli atlandı).

## 1. Android APK (tek bağlantı)
Artefakt: `ake-akademi-android-debug-magaza-sandbox` (id 17394920142, 80,7 MB; 27 Aralık'ta süresi dolar).
Sayfa: https://github.com/Akeshopping/Akeakademi/actions/runs/50695518705 → Artifacts → indir → telefona aktar → kur ("bilinmeyen kaynak" izni).
Komut: `gh run download 50695518705 -R Akeshopping/Akeakademi -n ake-akademi-android-debug-magaza-sandbox -D ~/Downloads/ake-apk`

## 2. MacBook'ta Claude Code'a TEK yapıştırma istemi
> Depo `Akeshopping/Akeakademi`, dal `yayin-adayi/2027-01` (GitHub girişini ben yaparım). Klonla ve bu dala geç. `mobile/` içinde `AKE_TEST_API=https://yayin-adayi-2027-01.akeakademi-test.pages.dev ./tool/ipad_mac_otomatik.sh --kontrol` çalıştır; eksik ön koşulları (Flutter, CocoaPods) brew ile kur, Xcode ve Apple hesabı dışında bana sorma. Sonra aynı değişkenle betiği `--kontrol`'süz çalıştır, iPad'e kur. Yalnız şunlarda dur ve bana söyle: iPad USB bağlantısı/"Bu bilgisayara güven"/Geliştirici Modu, Xcode'da Apple hesabı girişi, iPad'de Ayarlar → Genel → VPN ve Aygıt Yönetimi → Güven, uygulamadaki e-posta kodu girişi. Production adresine ASLA bağlanma; adres `*.akeakademi-test.pages.dev` dışına çıkarsa dur. Hata çıkarsa tam çıktıyı özetle, tahmin yürütme. Şifre/anahtar isteme, günlüğe yazma.

Giriş e-postası (izole hesabın Apple gizli adresi) depoda tutulmaz; kod uygulamadan istenir, sohbette paylaşılmaz.

## 3. Kısa test listesi (GEÇTİ/KALDI/ENGELLİ yaz)
1. Web, Android ve iPad'de aynı adresle giriş yap.
2. Soru Çöz: yalnız "SENTETİK CİHAZ TESTİ" soruları çıkar; 5 soru çöz, 3'ü doğru.
3. Android'de aynı çözümler/yanlış defteri görünür; iPad'de 5 soru daha çöz (toplam 10, kalan hak 10).
4. Toplam 20'ye ulaş: 21. soruda üç cihazda aynı günlük sınır mesajı.
5. Bana "girdim" yaz: izole D1'den Premium veririm → üç cihazda yenile → rozet, sınır kalkar; geri alırım.
6. iPad'de Ayarlar → Hesabımı sil → diğer iki cihazda oturum geçersiz.
Ayrıntı: `docs/gercek-cihaz-uc-platform-eslesme.md`. Temizlik: `DELETE FROM soru WHERE id LIKE 'SENT-CIHAZ-%'` (yalnız izole D1).
