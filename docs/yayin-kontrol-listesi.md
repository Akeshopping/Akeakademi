# AKE Akademi · tek yayın kontrol listesi (2026-12-20, hedef 1 Ocak 2027)

Kural: Main, Production, canlı D1, depo görünürlüğü, ücretli işlem ve mağaza yayını AYRI ONAY ister; bu listede hiçbiri yapılmadı. `[ ]` açık · `[x]` kanıtlı tamam. "Kanıt" sütunu bu turda salt okunur doğrulananı gösterir.

## 1. İçerik: 1511 soru ve eğitmen onayı
Durum: izole D1'de 1511 soru, hepsi `banka` (eğitmen onaylı 0). Canlı D1'de 166 soru, hepsi `onayli` (SELECT ile görüldü).
- [x] Yapısal kontrol: doğru şık aralığı, 5 şık, boş/yinelenen şık, çift içerik = 0 hata (10 Aralık); izole göçte eksik alan 0, kimlik çakışması 0.
- [x] 204 AIS sorusu teknik kabul (anahtar görülmeden bağımsız çözüm = anahtar). Bu EĞİTMEN ONAYI DEĞİLDİR.
- [ ] **Eğitmen onayı: 0.** 36 soruluk örneklem 0 olgusal hata verdi ama tam onay değil. Bekleyen: 252 sözel soru (Türkçe/Edebiyat/İngilizce), `ake-mat-200` 12 etiket (`docs/mat-200-egitmen-onay-listesi.md`), 3 konu anlatımı pilotu (`docs/konu-egitmen-karar-listesi.md`), MEB kazanım PDF'i (sende).
- [ ] **KARAR (sende):** `banka` durumu V2/mobilde öğrenciye AÇIKTIR. Göçten sonra 1511 sorunun hepsi eğitmen onayı olmadan görünür. Seçenekler: (a) eğitmen taraması bitene kadar yayını geciktir, (b) yalnız onaylı/teknik kabullü alt kümeyi aç, (c) "onaysız" rozetiyle aç.
- [ ] Gen (istemci üretimli) soruların kotası yalnız istemcide: yayın öncesi ürün kararı (Ocak sonrası bırakılabilir).

## 2. Canlı veritabanı göçü ve geri dönüş
Runbook: `docs/soru-bankasi-production-migration.md` (kilit → yedek/dry-run → apply → doğrulama → onay → V2 → smoke → kilit kaldır).
- [x] İzole D1'de 1511 satır göçü, tekrar = değişiklik yok; Production (166) ve eski Preview (1429) önce/sonra aynı.
- [x] Canlı ön durum (salt okunur): 166 soru, 89'unda `govde` boş (V2'de görünmez), V2 tabloları yok, kullanıcı 9. Production'da `AKE_SORU_V2`, `AKE_SORU_MIGRATION_LOCK`, `AKE_MAGAZA` tanımlı DEĞİL.
- [ ] **Kanıtlanmayan:** izole göç aracın production kapılarıyla değil geçici bir yürütücüyle yapıldı. `soru-d1-migrate.mjs` apply yolu (kapılar, kurtarma manifesti, Time Travel bookmark) gerçek D1'e karşı DENENMEDİ; bookmark ucu yalnız sahte `fetch` ile test edildi. Canlıdan önce: canlı kopyada yedek + dry-run + bookmark okuma (salt okuma) → bunları onayına sunarım.
- [ ] Canlı 166 satırla dry-run: çakışma/geçersiz/sapma 0 olmalı (1511 provası canlı veriyi içermiyordu).
- [ ] Geri dönüş hazır mı: yedek dosyası (repo dışı) + bookmark + manifest; kod için önceki Production dağıtımına geri alma; V2 için bayrağı kaldırma (D1'e dokunmaz). Time Travel geri yüklemesi son çare (sonraki TÜM yazmaları siler).
- [ ] Bekleyen şema işleri (ayrı onay): `0004` (`soru_oturum.sure_dk`), `0006` konu deposu (hiçbir ortamda uygulanmadı).
- [ ] Onay: Production göçü + V2 açma + kilit kaldırma.

## 3. GitHub deposunu gizliye alma hazırlığı
Durum: depo PUBLIC. Değiştirilmedi.
- [x] CI maliyet politikası uygulandı (`docs/ci-maliyet-politikasi.md`): macOS/emülatör işleri taslak PR'da kapalı.
- [ ] (sende) Settings → Billing: kalan Actions dakikası, harcama limiti $0.
- [ ] (sende) Artefakt/önbellek temizliği: ~611 MB vs ücretsiz private depolama 500 MB.
- [ ] (sende) Cloudflare Pages GitHub bağlantısı bu depoyu "selected repositories"te içeriyor mu (buradan görülemiyor; private sonrası dağıtımlar kesilebilir).
- [ ] Açık 30 PR taşınır; public'e özel ücretsiz özellikler kapanır.
- [ ] Bilinen sınır: cevap anahtarları Git geçmişinde ve `sorular/*.json`'da. Gizliye almak eski klonları/önbellekleri geri almaz; geçmiş silinmeyecek (karar). Anahtarlar yeni soru üretilmeden güvenli sayılmaz.
- [ ] Onay: görünürlük değişikliği (tek yönlü etki).

## 4. Mağaza hesapları, imzalama, ödeme
Ayrıntı: `docs/magaza-yayin-bagimliliklari.md`. Mağaza süreleri bizde değil.
- [ ] Google Play: geliştirici hesabı + kapalı test (kişisel hesapta en az 12 test kullanıcısı, 14 gün; güncel şartı Console'dan doğrula). Başlamadıysa 1 Ocak mağaza yayını gerçekçi değil.
- [ ] Android imza: CI'daki AAB İMZASIZ, Play'e yüklenemez. `mobil.yml` 4 `ANDROID_UPLOAD_*` Secret bekliyor; varlığı buradan doğrulanamadı. Anahtar sende kalır.
- [ ] Apple: Developer Program (ücretli), App ID + In-App Purchase, App Store Connect, TestFlight. Ücretsiz hesap yalnız 7 günlük kendi cihaz kurulumu verir. Repoda `DEVELOPMENT_TEAM`/yükleme iş akışı yok.
- [ ] Ödeme: yalnız mağaza faturalaması. Production'da `AKE_MAGAZA` ve mağaza sunucu anahtarları YOK; ürünler (`atilim_aylik/yillik`), sandbox testi yalnız imzalı kanalda (debug APK ile olmaz).
- [ ] Herkese açık gizlilik politikası ve hesap silme web adresi: repoda ayrı sayfa dosyası bulunamadı (`index.html`'de "gizlilik" yalnız 2 geçiş; yeterliliği doğrulanmadı). Mağazalar bu adresi ister.
- [ ] Mağaza metinleri, yaş/veri güvenliği formları, gerçek cihaz ekran görüntüleri (sahte önizleme olmaz).
- [ ] Gerçek cihaz testi: `docs/gercek-cihaz-isaretlenebilir-liste.md` (Android telefon, iPad, D1–D4 senkron). Android tablet doğrulanmadı.
- [ ] Onay: mağaza gönderimi ve ücretli hesaplar.

## 5. Genel kullanıcılara e-posta
Ayrıntı: `docs/eposta-yayin-kontrol-listesi.md`.
- [x] İzole testte kod gönderimi/doğrulama çalışıyor (yalnız Resend test hesabının kendi adresine).
- [ ] Canlı Resend'de `akeakademi.com` "Verified" mı (sende bakılır; DKIM DNS'te var), DMARC YOK, yanıt adresi (`AKE_YANIT`) yok, canlı Preview ortamında gerçek Resend anahtarı var, plan sınırı, Gmail/Outlook/iCloud/Yahoo gelen kutusu testi.
- [ ] Onay: DNS (DMARC), canlı değişken, ücretli plan.

## 6. CI (en güncel)
- [x] `ecc9e86`: Mobil + Testler başarılı. `c6834c9`: Mobil başarılı (Testler yeni push'la iptal). `c77b128`: çalışıyor (sonucu okunmadı).
- [x] Tam CI (`941236a`): Node, yan gezinme, widget, debug APK, iOS derleme+test, AAB (imzasız), telefon emülatörü 320/390, tablet 820×1.5 başarılı.
- [ ] **Kırmızı:** tablet emülatörü 820×1.0, 1180×1.0, 1180×1.5 (qemu çökmesi, exit 139) ve iPad simülatörü "AI Studio kabul soruları" (15 dk zaman aşımı). Neden kanıtsız: altyapı mı uygulama mı bilinmiyor; başarı sayılmaz, aynı koşu değişiklik yapmadan tekrarlanmadı.
- [ ] Yayın öncesi ZORUNLU tam koşu yeşil olmadan main'e birleştirme yok. PR #84 taslak, taban `tasarim/ake-rotasi`; main'de `required_linear_history` (yalnız squash/rebase).

## Ek açıklar
- Cloudflare panelinde 5 dolarlık gecikmiş bakiye uyarısı var (ödenmedi; ödeme = ücretli işlem, onayın).
- Üç platform senkron testi, imzalı/gerçek cihaz kanıtı olmadan "tamam" sayılmaz.
