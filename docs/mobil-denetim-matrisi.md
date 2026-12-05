# Mobil denetim matrisi (PR #44, `mobil/magaza-sandbox`)

**Test ortamı kodları** (birbirine karıştırılmaz):
- **W** = Flutter widget testi, SAHTE sunucu ve sahte mağaza (`mobile/test/`). Gerçek ağ, gerçek cihaz yok.
- **N** = Node testi: GERÇEK sunucu kodu, `node:sqlite` bellek veritabanı, sahte Google/Apple/AI.
- **A** = Android emülatörü (CI), `integration_test/ekranlar_test.dart`; veri uygulama içi sahte sunucudandır.
- **I** = iOS simülatörü (CI, macOS), aynı yürüyüş; veri sahte.
- **P** = GERÇEK Preview API (`mobil-magaza-sandbox.akeakademi.pages.dev`, test D1 `akeakademi-preview-test`), **doğrudan HTTP çağrısı + D1 sorgusu**. Bu, mobil uygulamanın Preview'a karşı çalışması DEĞİLDİR.
- **T** = gerçek telefon. **Hiçbir satırda T yoktur;** hiç gerçek cihaz denemesi yapılmadı.

| Ekran / işlem | Beklenen | Gözlenen | Ortam | Kanıt | Açık kusur |
|---|---|---|---|---|---|
| Açılış ve tekrar açılış | Geçerli oturumda doğrudan uygulama; süresi dolmuşsa "oturum süresi doldu"; açılış animasyonu her çalıştırmada bir kez, "Geç" ve hareketi-azalt çalışır | Geçti | W, A, I | `akis_test` (süresi dolmuş oturum), açılış testleri, emülatör/iOS yürüyüşü | Gerçek telefonda soğuk açılış süresi ölçülmedi |
| E-posta koduyla giriş | Kod iste → 8 hane gir → giriş; yanlış kodda anlaşılır hata, anahtar saklanmaz | Geçti (sahte sunucu) | W | `akis_test` ilk akış, `api_test` (yanlış kod), `denetim_test` giriş akışı (320/390 px × yazı ×1.5/×2.0 × açık/koyu) | **Gerçek e-posta teslimi (Resend) ve gerçek kodla giriş Preview'da denenmedi** |
| Oturum bitişi | Açık ekranlar kapanır, giriş ekranı gelir (liste yüklenirken bitse de) | Geçti | W | `akis_test` 2 test, `api_test` (401'de anahtar silinir) | — |
| Hesap değiştirme | Eski hesabın bekleyen cevabı/yanıtı yeni hesaba yazılmaz; menü ve plan bilgisi sıfırlanır | Geçti | W | `akis_test` hesap değişimi, `premium_test` P11/P12, `beklenenHesap` koruması | — |
| Ana sayfa | Hedef, zayıf konu, bugünkü plan görevi, mini deneme | Geçti | W, A, I | `ozellik_test`, `tasarim_test`, yürüyüş | — |
| Soru çöz (ders/konu/zorluk/ara/Paragraf) | İstek sunucuya doğru alanlarla gider; kayıp yanıtta aynı istek kimliğiyle tekrar, çift kota yok | Geçti | W | `akis_test`, `ozellik_test` | Preview'da gerçek soru bankası ince (mat/Sayılar'da 5 uygun soru), uzun görevlerde aynı sorular tekrar gelir (aşağıya bak) |
| Cevap ve açıklama | Doğru şık + açıklama yalnız cevaptan sonra; deneme cevabı bitene kadar gizli | Geçti | W, N, **P** | `soru-v2` Node testleri; P: gerçek `/cevap` ve `/bitir` yanıtları D1'deki satırlarla eşleşti (57 cevap/20 doğru/37 yanlış) | — |
| Ücretsiz hak bitişi | Limit ekranı, ödeme bağlantısı yok; yarın devam seçeneği | Geçti | W, N | `akis_test`, `ozellik_test` | — |
| Deneme (bölümlü, süreli, mini) | Bölüm tablosu, süre, net; geçmiş denemeler listelenir | Geçti | W, **P** | `ozellik_test`; P: gerçek exam oturumu aç/cevapla/bitir → 1 doğru 3 yanlış 2 boş, net 0,25 (D1 ile aynı) | — |
| AI öğretmen | Paket yoksa çağrı yok; kod kapısı; 429 kotada açık mesaj | Geçti (sahte `/api/ai`) | W | `ozellik_test` AI testleri | **Gerçek AI yanıtı doğrulanmadı**: Preview'da `ANTHROPIC_API_KEY` yok. Başlıktaki rozet büyük yazıda taşıyordu → düzeltildi |
| Plan | Görev ekle/işaretle/sil, koşullu yazma, bilinmeyen alanlar korunur | Geçti | W | `ozellik_test` | — |
| Odak odası | Sayaç, mola, arka plan, çevrimdışı tur sonradan yazılır | Geçti | W | `odak_sayac_test`, `ozellik_test` | — |
| Gelişim | Haftalık grafik, konu başarısı; menüye dönüşte hata yok | Geçti | W, A, I | `ozellik_test`, yürüyüş | Grafik eksenleri büyük yazıda taşıyordu → düzeltildi |
| Paketler (satış kapalı) | Yalnız Atılım fiyat + satın alma; Premium yalnız TANITIM (fiyat/düğme yok, "20 cevap" şartı yazılı) | Geçti | W | `odeme_test` 33, 34, 35 | — |
| Paketler (Atılım aboneliği varken) | İkinci abonelik başlatılamaz; Premium geçişinin henüz kurulmadığı yazılı | Geçti | W | `odeme_test` 34 (mağaza çağrısı sayısı 0) | Premium'a yükseltme akışı bilerek YOK |
| Mağaza doğrulama (sunucu) | Yalnız sunucu mağazadan doğrulayınca erişim; kapalı ürün `urun_kapali` | Geçti (sahte Google/Apple) | N | `tests/magaza-dogrulama.test.mjs` | **Gerçek Play/App Store sandbox işlemi yok** |
| Preview mağaza durumu | `AKE_MAGAZA` kapalı → `503 kapali` | Gözlendi | **P** | `/api/hesap/magaza` ücretsiz ve Atılım hesaplarıyla 503 | — |
| Premium rota ve analiz (mobil ekran) | Her durum: yükleniyor, veri yok, hata+tekrar dene, 403, eski yanıt, hesap ayrımı | Geçti | W | `premium_test` P1–P20 | Ekranlar gerçek cihazda ve Preview'a karşı çalıştırılmadı (emülatör/iOS yürüyüşü sahte sunucuyla, aşağıdaki "Premium ekran yürüyüşü" bölümü) |
| Premium rota ve analiz (sunucu) | Premium dışı 403; <20 cevap 422; zayıf konu → rota; sonradan çözülen sorular görevi tamamlar; hesap ayrımı | Geçti | N, **P** | Aşağıdaki "Preview kanıtı" | — |
| Ayarlar | Profil/hedef yazılır, bilinmeyen alan korunur, tema | Geçti | W, A, I | `ozellik_test`, yürüyüş | Premium menüsü uzayınca Ayarlar kıvrım altında kalabiliyordu (emülatör yürüyüşü kırıldı) → yürüyüş kaydırır |
| Çıkış | Ağ yoksa bile yerel oturum silinir; Premium girişi yeni hesaba miras kalmaz | Geçti | W | `api_test`, `premium_test` P12 | — |
| Hesap silme | "SİL" yazılmadan istek gitmez; sunucuda her şey silinir | Geçti | W, N, **P** | `ozellik_test`; P: gerçek `/api/hesap/sil` sonrası kullanıcı, oturum, kod, soru oturumları ve `premium_rota` satırı SIFIR, diğer hesaplar duruyor | — |
| Dar ekran, klavye, büyük yazı, açık/koyu, hareketi azalt | Hiçbir ekran taşmaz | 16 kombinasyon geçti | W | `denetim_test` | — |
| K amblemi, renk, Türkçe metin | Siteyle aynı | Amblem oranı (52:54) testli | W | `tasarim_test` | **Renk ve Türkçe metnin siteyle satır satır karşılaştırması yapılmadı** |
| Bağlantı kesilmesi / başarısız istek | "Bağlantı yok" + Tekrar dene, çökme yok | Geçti | W | `akis_test`, `premium_test` P5 | Gerçek ağ kopması (uçak modu) denenmedi |
| Gerçek telefon (Android ve iPhone) | — | **Yapılmadı** | T | — | Tüm gerçek-cihaz maddeleri açık |

## Preview kanıtı (P): Premium sunucu, yalnız test D1'de sentetik hesaplarla

Tarayıcıdan `fetch` ile gerçek Preview API'sine, sentetik hesapların (`zz-p0-…`, test D1'e eklenmiş oturum anahtarlarıyla) isteği; her adımda D1 sorgusuyla eşleştirildi. Mobil uygulama Preview'a karşı ÇALIŞTIRILMADI.

| Durum | API yanıtı | D1 |
|---|---|---|
| Oturumsuz | 401 | — |
| Ücretsiz ve Atılım: analiz, rota, rota-yenile | 403 `premium_gerekli` | `premium_rota` satırı oluşmadı |
| Premium, veri yok | analiz 0 cevap `yeterli:false`; rota `null`; yenile 422 `veri_yetersiz` | satır yok |
| Premium, 12 cevap (<20) | `yeterli:false`; yenile 422 (cevap 12) | satır yok |
| Premium, 25 cevap, zayıf konu yok (%72) | `yeterli:false`; yenile 422 | satır yok |
| Premium, 43 cevap (20 doğru/23 yanlış), 1 bitmiş deneme | zayıf: mat/Sayılar (9D/13Y), afizik/Atışlar (3D/8Y); deneme 5D/3Y/2B net 4,25 | aynı sayılar |
| Rota üretme | 8 görev, her birinin nedeni var | `premium_rota` 1 satır, 8 görev |
| Sonradan 14 soru çözme | 1. görev 14/14 tamamlandı (5+5+4 cevap, 3 oturum) | 57 cevap, rota sonrası 14 |
| Yeni bitmiş deneme | 2 deneme, değişim −4 net (4,25 → 0,25) | doğru |
| Yenileme | görevler 0/8, `onceki` 1/8 | tek satır |
| Aynı anda 3 yenileme | 3'ü de 200, tek tutarlı satır | 1 satır |
| Premium hakkı bitince | `paket:null`, 403; veri ve rota durur | satırlar duruyor |
| Hak geri gelince | aynı rota, önceki sonuç korunmuş | — |
| Hesap ayrımı | her hesap yalnız kendi verisini görür (p2 12, p4 25, p3 43+) | — |
| Hesap silme | `{ok:true}`, sonra 401 | p3'ün tüm satırları sıfır, diğerleri duruyor |

Temizlik: yalnız `zz-p0-` önekli satırlar silindi (kullanıcı, oturum, kod, soru oturumları ve cevapları, `premium_rota`). Sonrası sayımlar başlangıçla aynı: kullanıcı 7, oturum 30, soru oturumu 17.

### Bu turda bulunan kusurlar
- **P2 (düzeltildi):** Art arda yenileme, gerçek önceki rotanın sonucunu "0/8"le eziyordu; artık aynı gün ilerlemesiz rota geçmiş sayılmaz (`lib/premium.js`, Node testi 3).
- **P1 (ücretli ürün, düzeltildi): Tekrarla ilerleme şişirme.** Önce Preview'da görüldü: 5 uygun soruluk konuda (mat/Sayılar) aynı soruları 5+5+4 kez çözmek 14/14 görevi tamamladı. Düzeltmeden önce başarısız Node testi yazıldı (test 9–13: kırmızı görüldü), sonra `lib/premium.js` düzeltildi. Kurallar aşağıda.
- **Tasarım notu:** Deneme görevi, görevin GÜNÜNDE biten deneme ister (bugün biten deneme gün-7 görevini tamamlamaz).

### Premium rota sayım kuralları (sunucu, `lib/premium.js`)
- **Aynı gün, aynı görev, aynı soru = 1 kez.** Sayım "gün + ders + konu" başına FARKLI soru kimliğidir; kaç kez cevaplandığı önemsizdir.
- **Başka günün bilinçli tekrarı:** O günün görevinde yeniden 1 kez sayılır (dünkü soruyu bugün yeniden çözmek bugünün görevine yazılır, dünün sayısını değiştirmez). Böylece aralıklı tekrar mümkün, ama aynı gün tekrarla şişirme yok.
- **Hedef havuzu aşmaz:** Hedef = min(görev adedi, bankada o konuda çözülebilir farklı soru). Havuz 5'ten küçük konu rotaya hiç girmez; yeni rotada hiç konu kalmazsa `422 havuz_yetersiz` ("henüz yeterli farklı soru yok").
- **Rota eşiği:** 20 cevap ve bunların en az **15'i farklı soru**; konunun "zayıf" sayılması için en az 4 cevap ve **3 farklı soru**. Gerekçe: 20 cevabın en çok 5'i tekrar olabilir; 3-4 soruyu döndürerek rota açılamaz. 1-2 soruya bakıp konu hakkında karar verilmez. Değerler `MIN_FARKLI`, `MIN_KONU_FARKLI`, `MIN_HAVUZ` sabitleridir.
- **Geçiş:** Eski kayıtlı rotalar silinmez/yeniden yazılmaz; okunurken hedef havuza göre sınırlanır, havuzu yetmeyen görev `yeterliSoruYok` olur ve toplama girmez. Mobil: "Yeterli soru yok" etiketi, Başla yok.

### Preview kanıtı (P) · tekrar sayımı düzeltmesi (sentetik `zz-q1`, `zz-q2`, yalnız test D1)
Doğrudan API çağrısıdır; mobil uygulama çalıştırılmadı.

| Durum | API yanıtı | D1 |
|---|---|---|
| 5 soruluk zayıf konu + geniş konular (27 cevap/27 farklı) → rota | 7 soru görevi, hepsi hedef 5 (14 değil) | `premium_rota` ilk görev adet 5 |
| Aynı 5 soruyu aynı gün 3 kez daha çözme (15 cevap) | g0-0: 5/5; toplam 1/8 (yalnız bu görev) | 42 satır, 27 farklı |
| 21 cevap yalnız 3 soru (Fonksiyonlar) | `yeterli:false`, `farkliSoru:3`; yenile 422 `veri_yetersiz`, gerekenFarkli 15 | 21 satır / 3 farklı, rota satırı yok |
| 43 cevap/25 farklı ama tek zayıf konu 3 soruluk | yenile 422 `havuz_yetersiz` | — |
| Eski biçim kayıtlı rota (adet 14) okuma | Sayılar adet 5; Fonksiyonlar `yeterliSoruYok`; toplam 2, tamam 1 | satır değişmedi |

Temizlik: yalnız `zz-q1`/`zz-q2` satırları silindi. Sonrası: kullanıcı 7, oturum 30, soru oturumu 17, `premium_rota` 0, yetim cevap 0 (başlangıçla aynı).

### Premium ekran yürüyüşü (A + I, SAHTE sunucu) · kanıt `322bec2`, CI run 46313523929 (5/5 yeşil)
- **Ne yapıldı:** Menü → 7 günlük rota → konuya git → soru çöz → rotaya dön → ayrıntılı analiz. Android emülatör 320 ve 390 dp, iOS simülatör ~402 px; açık ve koyu tema. Altı durum görüntülendi: 20 cevabın altında, yeterli veriyle rota, ilerleyen görev, yeterli soru olmayan konu, analiz, bağlantı hatası (+ soru ve sonuç ekranları). Görüntüler kanıt dallarında: `kanit/pr43-322bec2` (emülatör), `kanit/pr43-ios-322bec2` (iOS).
- **Ortam (karıştırılmaz):** veri uygulamanın içindeki `test/sahte_sunucu.dart`'tan gelir; yanıtlar Preview'da gözlenenlerle uyumlu, kişisel veri yok. **Gerçek Preview'a bağlanmaz.** Gerçek Preview API'si yukarıdaki **P** bölümlerinde, doğrudan HTTP + test D1 ile, ayrı sınandı. Bu ikisi birleştirilip "mobil uçtan uca" diye raporlanmaz. **T (gerçek telefon) yapılmadı.**
- **Bulunup düzeltilenler:**

| Kusur | Nasıl görüldü | Düzeltme | Doğrulama |
|---|---|---|---|
| Erişilebilirlik: 6 dokunma alanı ekran okuyucuya etiketsizdi | `labeledTapTargetGuideline` testi (P16) | `MergeSemantics` + etiket (kabuk, menü, ortak, plan, ai) | W: dokunma boyutu, etiket, kontrast kılavuzları geçti |
| Geri dönüş: "Rotaya dön" sonrası rota 0/5 kalıyordu (`pushReplacement` ilk `push`'u erken tamamlıyor) | iOS yürüyüşü `Devam et` bulamadı | `SoruEkrani.donusBildir` + `PopScope`; dönüşte sessiz yeniden okuma | A + I yürüyüşü; W P17 |
| Saat dilimi: `tz` yoksa sunucu UTC'ye düşüyordu; 00:00–03:00 (İstanbul) rota "dünden" başlıyordu | Node testi 3 gece yarısı CI'da düştü (21:03 UTC) | `tzGecerli`: yok/boş/geçersiz → 180 | N test 14; tüm paket 389 geçti. Uygulama `tz` gönderdiği için canlı etki yoktu |
| Analiz: "karşılaştırma için az veri" 320 dp'de 3 satıra bölünüyor, üst kutular hizasız | 320 dp görüntüsü | Not satırın altında tam genişlik; kutular `IntrinsicHeight` | A 320/390 görüntüleri |
| Öğrenci sıradaki adımı bulamıyordu | Rota ekranı incelemesi | "Sıradaki adım" kartı + "Başla / Devam et" | W P13–P17; A + I |

- **Debug APK (322bec2 için):** artefakt `ake-akademi-android-debug-magaza-sandbox` (id 15330942758), run 46313523929; gömülü adres `https://mobil-magaza-sandbox.akeakademi.pages.dev`; sha256 `37f96b1313f945cb93721a5e25be8b291f4a0fd4fbb45fb1f455f910fccff45c`, 159 594 904 bayt. Derleme kaydındaki commit `7b8e8a9` PR birleşim referansıdır; PR başı `322bec2`. Bu belge commit'i yalnız dokümandır; kod değişmediği için APK `322bec2` için geçerli sayılır.

### Premium arayüz düzeltmeleri (A + I + W, SAHTE sunucu) · kanıt `282d451`, CI run 46415193745 (5/5 yeşil)
Sonuç: aşağıdaki üç düzeltme widget testlerinde (W), emülatörde 320/390 dp ve iOS simülatöründe (A, I; açık/koyu) doğrulandı. **Gerçek telefon (T) yapılmadı; bu satırlar "T geçti" anlamına gelmez.**

| Düzeltme | Ne değişti | Doğrulama |
|---|---|---|
| "Rotayı yeniden hesapla" ikincil eylem | Görev listesinin SONUNDA metin düğmesi; basınca vazgeçilebilir onay: mevcut ilerleme (ör. 1 / 3), sayacın 0'dan başlayacağı, önceki rotanın sonucunun kayıtta kalacağı, soruların/analizin silinmeyeceği yazar; Vazgeç istek göndermez. Süresi dolan rotada "Yeni rota oluştur" özette kalır | W P18; A + I görüntüleri `86-…-alt`, `86b-…-onay` |
| Metin | "Tekrarlar farklı soru sayısını artırmaz." (eski cümle kalktı) | W P19 |
| "Yeterli soru yok" | Nedeni ve bugünkü uygun adım ("Serbest soru çöz") ilk görünen "Sıradaki adım" kartında; sonraki günlerin görevi erken açılmaz | W P15; A + I görüntüleri `89-…`, `89b-…` |
| Büyük yazı ve ekran okuyucu | 320/390 dp × açık/koyu × yazı ×2: taşma yok; düğme/onay etiketleri okunur; dokunma hedefi ve kontrast kılavuzları geçti | W P20. **Gerçek TalkBack/VoiceOver denemesi yapılmadı** |

- **Testler:** Flutter 183/183, Node 389/389. Yeni testler önce kırmızı koşuldu (P15, P18, P19 beklenen nedenle düştü), sonra yeşil.
- **Görüntüler:** kanıt dalları `kanit/pr43-282d451` (emülatör), `kanit/pr43-ios-282d451` (iOS). Veri uygulama içi sahte sunucudandır; gerçek Preview'a bağlanmaz.
- **GÜNCEL debug APK = `282d451`:** artefakt `ake-akademi-android-debug-magaza-sandbox` (id 15377330482), run 46415193745; gömülü adres `https://mobil-magaza-sandbox.akeakademi.pages.dev`; sha256 `6327ca80f4a024f91636b11026a05b01a17bfcb3f444d65171cb8e2e49d60bf9`, 159 595 460 bayt; derleme kaydındaki commit `8e2323b` PR birleşim referansıdır. **Bu belge commit'i yalnız dokümandır, kod değişmedi; `282d451` kaynaklı APK geçerli kalır ve belge için yeniden derleme beklenmedi.** (Önceki bölümdeki `322bec2` APK'si eskidir.)

### Android emülatöründe gerçek Preview API'si ile Premium yürüyüşü: YAPILAMADI (teknik engel; durum değişmedi)
- Flutter bu çalışma ortamında kurulu değil; uygulama yalnız CI'da (GitHub Actions) derlenir/çalışır.
- CI emülatör işi uygulamayı uygulama içi SAHTE verilerle yürütür; gerçek Preview'a bağlanmaz. Bağlamak için Preview'da giriş anahtarı gerekir; gerçek hesap kullanılmaz, sentetik anahtarı CI'a gizli bilgi olarak koymak da test D1'ine CI'dan erişim açmak demektir (onay gerektirir).
- Bu çalışma ortamının kabuğu Preview'a ulaşamaz; yalnız yerleşik tarayıcıdan `fetch` ile erişilir. Bu bir mobil uçtan uca test DEĞİLDİR.
- Bunun yerine: sunucu Node testleri + Preview API kanıtı (yukarıda) + mobil widget testi P13 (havuz yetersiz durumu). Menü → Premium rota → soru çöz → analiz yürüyüşü yalnız sahte veriyle emülatörde ve iOS simülatöründe gösterilir (yukarıdaki bölüm).

### Gerçek ortam gerektiren, yapılmayanlar
Gerçek telefon (hazırlık planı: `docs/mobil-gercek-android-testi-plani.md`; henüz YAPILMADI); gerçek AI anahtarı; Play/App Store hesabı ve sandbox işlemi; Resend ile gerçek e-posta kodu; mobil uygulamanın Preview'a karşı çalıştırılması.
