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
| Premium rota ve analiz (mobil ekran) | Her durum: yükleniyor, veri yok, hata+tekrar dene, 403, eski yanıt, hesap ayrımı | Geçti | W | `premium_test` P1–P12 | Emülatör/iOS yürüyüşü Premium sayfalarını GEZMİYOR; ekranlar gerçek cihazda ve Preview'a karşı çalıştırılmadı |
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
- **P2 (açık):** Konuda az uygun soru varsa (Preview: 5) 14 soruluk görev aynı soruları tekrar çözdürerek tamamlanır. Gerçek soru bankası bu sınırı kaldırır; rotada görev adedi konunun soru sayısına göre sınırlanmadı.
- **Tasarım notu:** Deneme görevi, görevin GÜNÜNDE biten deneme ister (bugün biten deneme gün-7 görevini tamamlamaz).

### Gerçek ortam gerektiren, yapılmayanlar
Gerçek telefon; gerçek AI anahtarı; Play/App Store hesabı ve sandbox işlemi; Resend ile gerçek e-posta kodu; mobil uygulamanın Preview'a karşı çalıştırılması.
