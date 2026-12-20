# Yayın adayı 2027-01 · entegrasyon kanıtı (2026-12-21)

Dal: `yayin-adayi/2027-01` (taslak PR #87, taban `main` = f390054). Tek commit; ağaç, #84 ucu `2ba02a3` ile **birebir aynı** (`git rev-parse HEAD^{tree}` eşit). Main birleştirmesi onay bekler.

## Kayıpsızlık kanıtı
- Main'e göre 222 dosya: 168 eklenen, 54 değişen, **0 silinen**. Main'deki hiçbir dosya kaybolmadı.
- 54 değişen dosyanın sunucu/güvenlik olanları tek tek okundu; hepsi sıkılaştırma ya da ek: `sorular/` klasörü web'den kapatıldı (cevap anahtarı), sw.js `ake-s3` (eski cevaplı önbellekler silinir), istemci saati sürüm sınırı (hesap verisi 409'a kilitlenmesin), karantina listeleri, CI `concurrency` + karantina engeli işi, göç aracı playwright'sız.
- Main'in kendi test dosyalarından değişmiş olanlar (soru-api, soru-yaz, soru-yaz-kapali, yol-koruma; 42 test) aday ağacına karşı koşuldu: 33 geçti, 9 kırmızı. Kırmızıların hepsi bilinçli davranış değişikliği: eğitmen onay kapısı (`banka` satırı artık sunulmaz), `/sorular/` artık korunur, yeni `web-bitir` ucu, sayı beklentileri. Hiçbiri güvenlik gerilemesi değil.
- Aday ağacında tam Node paketi: 805 test, 804 geçti, 0 hata, 1 todo.

## Açık PR sınıflandırması (44 açık; aday üstünde `git merge-tree` + dosya karşılaştırması)
- **Yığın zinciri (rotasi tabanlı), aday içinde:** #74, #77, #84 (+ #73, #75 üst/yan dallar). Birleştirilmez; içerikleri adaydadır. Kapatma kararı sende.
- **Aday içeriği zaten var (eklenen dosyaların tamamı adayda):** #71, #68, #67, #69 (temiz), #59, #53, #49, #43, #41 (düzeltme farklı biçimde var), #40 (yalnız test). Kapatılabilir/arşivlenebilir; kapatma = senin kararın.
- **Aday dışı içerik, yeni özellik/içerik (Ocak'a alınmaz):** #86 (web anahtarsız merkezi akış), #85 (merkezi havuz sürüm defteri) — yeni mimari; #47, #48, #45 (soru fabrikası inceleme içeriği/pilot; temiz birleşir ama onaysız içerik), #33 (fabrika robotu), #10, #1 (eski dosya yüklemesi).
- **Eski yığın zincirleri (tabanı main dışı):** #56–#58, #60–#65, #62, #44, #46, #70, #72, #76, #78–#83: ara dallara bağlı; içerikleri #59/#66 ve rotasi zincirinde. Tek tek birleştirilmez.
- Not: #59'un tek eksik dosyası `docs/mat-200-sinav-etiket.md` (belge).

## Göç provası (tests/gocu-prova-1677.test.mjs, 4 test, hepsi geçti)
Canlıya BAĞLANMADAN: canlıya benzer yerel D1 (166 legacy onaylı satır: 89 `ok-*` yalnız json, 77 `ake-tyt-trk-*`; 2 hesap, 1 Premium, ilerleme verisi) + gerçek repo kaynakları (1511). Legacy metinler sentetiktir (canlı veri dışa aktarılmadı).
- Dry-run yazmaz; beklenen 166 + 1511 = **1677**; onay/freeze/ön sayım/yedek/kurtarma manifesti eksikse apply RED (yazma 0); yanlış DB kimliği reddedilir.
- Apply: 1677 benzersiz kimlik; 166 orijinal satır sütun sütun aynı; 1511 yeni `banka`; 89 gövde (`govde.q`, `govde.o`) json'dan eksiksiz; `h/rk/kaynak/a/x` boş 0; kullanıcı/Premium/veri/oturum tabloları özet (sha256) olarak aynı.
- İkinci apply no-op (yeni 0, backfill 0, hiçbir satır değişmedi). 0004 iki kez: ikinci kez "duplicate column" (zararsız); 0006 iki kez uygulanabilir; oturum kayıtları aynı.
- Parça hatası: yarım durumda da onaylı küme 166; yeniden deneme 1677'ye tamamlar, mükerrer 0. Geri dönüş (yerel eşdeğer): yedek 166 kimlik; eklenen 1511 satırın hepsi `banka` (öğrenciye hiç sunulmadı) → yalnız-ekleme izi.
- Göçten sonra gerçek uygulama kodu: giriş aynı hesap kimliğiyle, Premium durur, soru oturumu açılır, 166 onaylı satırın tamamı sunulabilir (89 dahil), 1511 banka sunulmaz.
- **Kanıtlanmayan:** Cloudflare Time Travel bookmark ve REST sürücüsü gerçek D1'e karşı (yalnız sahte fetch ile sınandı). Canlıda bugün (salt okunur, 21 Aralık): soru 166 / onayli 166 / gövde NULL 89 / kullanıcı 10 / V2 tabloları yok → **0004 canlıda şimdilik uygulanamaz** (`soru_oturum` yok); V2 tabloları kurulunca uygulanır. Canlı göç ve Time Travel provası ayrı onay + API belirteci ister.

## Tablet emülatörü ve iPad simülatörü: günlük kanıtı (koşu 50617923864, commit 941236a; yeniden koşulmadı)
- **Tablet emülatörü (3 iş: 820×1,5 · 1180×1,0 · 1180×1,5):** üçünde de `emulator.gercek … Segmentation fault (core dumped)` (ör. 1180×1,5, 11:32:08Z) ve ardından `adb: device 'emulator-5554' not found`. Çöken süreç **emülatörün kendisi** (qemu, runner üzerinde `kvm_amd`, soğuk açılış 38 sn sonra); uygulama kodu bu iş akışında emülatör içinde çalışır, ana makine sürecini düşürmesi beklenmez. Çekirdek günlüğünde OOM/segfault satırı yok, grafik hata sayacı boş. Sonuç: **altyapı kaynaklı olduğu güçlü biçimde olası, ama kanıtlanmış değil** (uygulama hatası tamamen elenmedi). Aynı yapılandırmayı değiştirmeden yeniden koşmak yeni bilgi vermez; yapılmadı.
- **iPad simülatörü (AI Studio kabul sürüşü):** simülatör açıldı (iPad Pro 13" M5), Xcode derlemesi 11:25:09Z'de bitti, `flutter drive` 11:34:33Z'de 15 dk iş sınırında zaman aşımıyla kesildi; derlemeden sonra 9 dk hiç çıktı yok (sürücü uygulamayı başlatıp rapor alamadı). Neden kanıtlanmadı. Bilinen: test, gerçek sunucuya değil bellek içi sahte sunucuya bağlı; iş sınırı derleme+kurulumla 15 dk'ya sıkışık.
- **Yan etki (yeni):** o test `ake-ais-01` kabul sorularını sahte sunucudan kullanır; gerçek sunucuda bu sorular artık onay kapısıyla `banka` (öğrenciye kapalı). Test sunucuya bağlanmadığı için etkilenmez; ama "AI Studio soruları öğrenciye açık" izlenimi vermesin.
- **Önerilen kanıt yolu (tekrar yerine):** (1) gerçek iPad + Android telefon (senaryo: `docs/gercek-cihaz-uc-platform-eslesme.md`); (2) tablet düzeni için CI'ın geçen "Flutter widget görüntüleri" işi (820/1180/390 dp, açık/koyu, 1×/2×) yazı/yerleşim kanıtıdır, emülatör DEĞİL; (3) Android tablet fiziksel cihaz olmadan "doğrulanmadı" kalır. İş akışında zaman aşımı/maliyet değişikliği ancak onayınla.
- **2ba02a3 CI'ı:** "Testler" ve "Mobil" başarılı; ama bu koşuda iPad, iOS, emülatör ve tablet emülatör işleri **atlandı** (maliyet kapısı: `skipped`). Yani yeşil, o işlerin geçtiği anlamına gelmez.
