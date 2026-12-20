# Gerçek cihaz · aynı hesapla web + Android + iPad eşleşme senaryosu (21 Aralık 2026)

Ortam: yalnız **izole test ortamı** `https://icerik-konu-anlatimi.akeakademi-test.pages.dev` (Production ve eski Preview'a dokunmaz). APK de bu adrese bağlı (CI günlüğü: "İzole test adresi"). Gerçek cihazlar paylaşılan eski Preview D1'e yazmaz.

## Hazır veri (izole D1 `akeakademi-preview-izole-1219`)
- 1511 gerçek içerik soru **`banka` olarak aynen duruyor** (onay durumu DEĞİŞMEDİ, öğrenciye sunulmuyor).
- Yalnız test için **60 sentetik onaylı soru**: kimlik `SENT-CIHAZ-001…060`, ders mat/turkce/fizik (20'şer), metin "SENTETİK CİHAZ TESTİ n: doğru şık X olan test sorusu". Doğru şık metinde yazar → cihazda doğru/yanlış cevap bilinçli verilebilir. Sunucu `/api/sorular` 60 soru + 60 izinli döndürüyor, cevap anahtarı (`a`,`x`) sızmıyor (tarayıcıdan doğrulandı).
- Temizlik (test bitince): `DELETE FROM soru WHERE id LIKE 'SENT-CIHAZ-%'` (yalnız izole D1).
- Ücretsiz hak: günde 20 soru, ayda 1 deneme (60 soru ≥ 3 günlük kota; kota senaryosu için yeterli).

## Hesap
Tek sentetik hesap: giriş e-postası, izole Resend hesabının Apple gizli adresi (`v4tsvm6d2m@privaterelay.appleid.com`; resend.dev gönderici yalnız bu adrese yollayabilir). Kod normal e-posta akışıyla gelir; sohbette paylaşma. Üç cihazda da **aynı** adresle gir. Premium'u ben izole D1'den veririm/alırım (hesap ilk girişten sonra oluşur; giriş yapınca haber ver).

## Adımlar ve beklenen sonuç (her satır GEÇTİ/KALDI/ENGELLİ)
1. **Web (MacBook Safari/Chrome)** → giriş. Hesabım: ücretsiz plan, Premium yok. Soru Çöz → ders mat → 5 soru çöz, 3'ünü doğru işaretle. Beklenen: yalnız `SENTETİK CİHAZ TESTİ` soruları çıkar, gerçek (banka) soru ASLA çıkmaz; 1 yanlışta yanlış defterine düşer.
2. **Android** → giriş. Beklenen: web'deki 5 çözüm/3 doğru ve yanlış defteri görünür; kalan günlük hak 15.
3. **iPad** → giriş. Android'de 5 soru daha çöz (toplam 10). iPad: 10 çözüm, kalan hak **10**, çift sayım yok.
4. **Kota ortak havuz:** üç cihazdan toplam 20'ye ulaş → 21. soruda üç platformda da aynı "günlük sınır" mesajı. (Sınır sunucuda; cihazda yerel sayaç yok.)
5. **Premium:** ben izole D1'de hesaba Premium veririm → üç cihazda uygulamayı yenile/aç: Premium rozeti, sınır kalkar; geri aldığımda ücretsiz plana döner.
6. **Soru verisi:** her cihazda aynı soru kimliği için aynı metin/şık sırası kuralı (şık sırası oturum başına karışabilir; doğru şık metni aynı).
7. **Onay kapısı canlı kanıtı:** hiçbir cihazda `SENT-CIHAZ` dışında soru yok. Bende SQL: `UPDATE soru SET durum='banka' WHERE id='SENT-CIHAZ-001'` → web/Android/iPad'de o soru bir sonraki açılışta kaybolur (öğrenci ilerlemesi satırı durur).
8. **Çıkış / hesap silme:** iPad'de Ayarlar → Hesabımı sil → diğer iki cihazda oturum geçersiz; sayfa `/hesap-silme/` ile aynı davranışı anlatır.

## Kurulum komutları (güncel paket: 2ba02a3 = CI koşusu 50636360904)
**Android APK** (artefakt `ake-akademi-android-debug-magaza-sandbox`, 80,7 MB; **27 Aralık'ta silinir** — telefona şimdi kur):
```
gh run download 50636360904 -R Akeshopping/Akeakademi -n ake-akademi-android-debug-magaza-sandbox -D ~/Downloads/ake-apk
adb install -r ~/Downloads/ake-apk/*.apk
```
(gh yoksa: github.com/Akeshopping/Akeakademi/actions/runs/50636360904 → Artifacts → indir → telefona AirDrop/USB ile aktar.)

**iPad (MacBook'tan, Xcode + Flutter kurulu; iPad USB'de, "Geliştirici Modu" açık):**
```
git clone https://github.com/Akeshopping/Akeakademi.git && cd Akeakademi && git checkout icerik/konu-anlatimi
cd mobile && flutter pub get && flutter devices
flutter run -d <iPad-kimliği> --dart-define=AKE_API=https://icerik-konu-anlatimi.akeakademi-test.pages.dev
```
İlk çalıştırmada Xcode → Runner → Signing & Capabilities → kendi Apple kimliğin (Personal Team). Bu iş fiziksel iPad + Apple girişi gerektirir (otomatikleştirilemez).

**Not:** "Success" CI işaretleri (Testler + Mobil) yalnız hafif işleri kapsar: iPad simülatörü, iOS derleme, emülatör ve tablet emülatör işleri bu koşuda ATLANDI (maliyet kapısı). Android tablet doğrulanmadı.
