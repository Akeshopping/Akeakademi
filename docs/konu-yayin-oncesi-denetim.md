# Konu Anlatımı · yayın öncesi denetim (taslak dalı) — 2026-12-16

## A) Ücretli içerik ve herkese açık depo (ayrıntı: `docs/konu-ozel-depo.md`)
- Depo **public**; üç pilot taslak **#84 Git geçmişinde `ec0fa225` ile açıkça görünür**. Silmek geçmişi kaldırmaz.
- Üç taslak ücretli/korunan içerik **değildir** (yapay zekâ taslağı, onaysız, yayında değil). **Ücretli konular** için özel D1 deposu tasarlandı ve sentetik içerikle test edildi; izlenen konu JSON'ları yalnız taslak/incelemede olabilir (test 12).
- **Yayın engeli devam ediyor:** özel depo + 0006 göçü Preview'da uygulanıp doğrulanmadan ve eğitmen onaylı ilk ücretli konu gelmeden hiçbir ücretli metin depoya konmaz.

### A2) Depo akışı denetimi (bu tur, kod değişti, yeni özellik yok)
- Katalog yalnız üst veri okur (`icerik` sütunu yok); tek konu isteği yalnız o konunun etkin sürümünü; içerik erişim kararından SONRA (anonim/ücretsiz `tam` → içerik sorgusu 0). Test tablosu: `tests/konu-depo.test.mjs` test 3. Ölçüm (sentetik, yerel SQLite; D1 gecikmesi yok): 301 konu, 7,3 MB; katalog 1 sorgu, içerik okunmaz; tek konu 2 sorgu.
- `AKE_KONU_DEPO=1` iken tablo yok / özet uyuşmaz / bozuk JSON / üst veri uyuşmaz / etkin sürüm eksik → 503, yanıtta ve günlükte içerik yok; gömülü onaylı/yayında kopya sunulmaz.
- SQL üretici ekrana metin basmaz; yalnız git'in yok saydığı ya da depo dışı çıktı yoluna yazar. `git grep`/`git ls-files` denetimi **yalnız izlenen dosyaları** kapsar; izlenmeyen/yok sayılan dosyaları, artefaktları, geçmişi görmez. Üç pilotun Git geçmişindeki görünürlüğü değişmedi.

## B) Anonim erişim denetimi (yerel kanıt; canlı sayfalara kabuktan erişim yok)
| Yol | Sonuç |
|---|---|
| `/api/konu/*` bayraksız | 404, DB'ye dokunulmaz (test 1) |
| `/lib/konu-icerik`, `/fabrika/konu/taslak/*.json`, `/docs`, `/tests` | `yol-koruma` → 404 (test: yol-koruma 9/9, konu-icerik test 10) |
| `index.html` / JS | bölüm gövdesi yok (web testi 2d); kaynak harita (.map) izlenen dosyada yok |
| Service worker (`sw.js`) | `/api/` isteklerini önbelleğe almaz (satır 40) |
| CI artefaktları | `kanit` klasörleri **ekran görüntüleri**; sahte arka uç konu metni gösterebilir → **yayın öncesi** artefakt görüntüleri elle tarama listesine alındı (public depoda artefakt giriş yapmış GitHub kullanıcılarınca indirilebilir) |
| Taslak görünürlüğü | `AKE_KONU_TASLAK=1` iken bile **yalnız yönetici ve `AKE_KONU_ONIZLEYEN` listesindeki oturumlar** taslak görür; oturumsuz ve sıradan öğrenci 404 (API testi 3, web testi 4a). Bayrak Production'da tanımlı değil. |
| API yanıtları | anonim: özet; ücretsiz giriş: yalnız `UCRETSIZ_TAM_KONU`; Atılım: tüm tam; Premium: + kişisel (testler 4–6) |
| CSRF | Bearer'lı mobil POST kabul; çerezli, Origin'siz POST 403 (test 11) |

Canlı (Preview/Production) yanıtları **ben ölçemedim** (ağ erişimi yok); bunlar yayın öncesi sizin/CI'nin yapacağı kontroldür.

## C) Preview bayrak planı (UYGULANMADI, yetkim yok)
1. Etki: `AKE_KONU_TASLAK=1` → `/api/konu/*` yalnız yönetici + `AKE_KONU_ONIZLEYEN` e-postalarına taslak gösterir; diğer herkese 404/boş katalog. `konu_ilerleme` tablosu artık **hiçbir GET'te oluşmaz** (D); tablo yoksa okumalar boş döner, yazan uçlar 503 `hazir_degil` verir. Yine de 0006 uygulanmadan bayrak açılmamalı.
2. Açma sırası (onayınızla): önce 0006'yı Preview D1'e uygula → `AKE_KONU_ONIZLEYEN=<yalnız yönetici e-postası>` → `AKE_KONU_TASLAK=1` → anonim/ücretsiz/Atılım/Premium dört hesapla yanıt tablosu.
3. Geri alma: bayrakları sil (anında 404); yalnız Preview'da hedefli `DROP TABLE` (üç tablo). Somut komutlar, başlangıç sayımları (konu%=0, tablo=46, soru=1429) ve beklenen sonuçlar: `docs/konu-0006-preview-plani.md`. Cloudflare yedek/Time Travel süresi doğrulanmadı, süre yazılmadı.

## D) `konu_ilerleme` — testle gösterildi (`tests/konu-ilerleme-get.test.mjs`)
Önceki HEAD `482d844c` davranışı: `GET ilerleme`, `GET <id>/kisisel`, `GET <id>/tam` tabloyu **oluşturuyor**; `GET <id>/tam` ayrıca **satır yazıyordu**. `katalog`, `kisa`, `ilgili` yazmıyordu.
Taslak değişiklik (bu HEAD): tembel `CREATE TABLE` kaldırıldı; **hiçbir GET yazmaz/oluşturmaz** (test: SQL kaydı); açılış kaydı açık eylemle `POST <id>/ac`; tablo yoksa GET'ler boş döner, yazan uçlar 503 `hazir_degil`. Şema `migrations/taslak/0006_konu.sql` (**uygulanmadı**; `migrations/` altında olmadığı için göç çalıştırıcısı almaz). Geri alma satırı dosyada. Preview/Production D1'e uygulama **yok**; web ve mobil POST `ac`'yi çağırır, bu yüzden 0006 uygulanmadan "açılış zamanı" kaydı tutulmaz (ekran etkilenmez).

## E) Platform eşliği: web ↔ mobil
| Davranış | Web | Mobil (Flutter) |
|---|---|---|
| Dört erişim sınırı metni (özet / bir tam konu / Atılım / Premium) | var | **eklendi (bu HEAD)**; widget testi var, CI sonucu bekleniyor |
| Satın alma eylemi | yok (kapalı) | yok |
| Açılış kaydı `POST ac` | var | **eklendi** (aynı uç) |
| İncelenen ilgili soru etiketi ("Önerilen sorular — eğitmen incelemesi bekliyor") | var | **eklendi (bu HEAD)**: `ilgili` ucu çağrılır; etiket HER ZAMAN "eğitmen incelemesi bekliyor" (sunucu başka etiket dese bile); onaylı etiket mobilde yok; incelenmiş kimlik yoksa hiçbir etiket/sayı yok. Widget testi var; **CI sonucu bekleniyor** |
| **Tekrarı plana ekle** | var (web planına görev) | **eklendi (bu HEAD)**: yalnız düğmeye dokununca yazar (konu açmak/GET yazmaz); web ile aynı gün/metin kuralı; önce okur, aynı metin+gün+yapılmamış görev varsa HİÇ yazmaz; 409'da yeniden okuyup dener; yazım sürerken düğme kapalı. Widget testleri var (tek yazma, tekrar dokunuş, hızlı çift dokunuş, 409, başka cihazda zaten var); **CI sonucu bekleniyor, gerçek cihazda denenmedi** |

Not: simülatör/emülatör ekran yürüyüşleri bu turda GÜNCELLENMEDİ (konu ekranını gezen bir yürüyüş yok; yeni davranış yalnız widget testiyle kapsanıyor). Flutter bu ortamda kurulu değil: mobil değişiklik yalnız CI ile doğrulanır.

### E2) Tekrar planı sözü ve açılış kaydı (sonraki HEAD)
- Düğme **"İlk tekrarı planıma ekle"** (web + Flutter); yalnız ilk tekrar (bugün + `aralikGun[0]`) eklenir, 3./7. gün için tarihli tekrar YOK ve ekranda yazıyor. Tarihli tekrar tasarımı: `docs/konu-tekrar-plani-onerisi.md` (plan şeması değişmedi).
- Açılış kaydı (`POST ac`) hatası artık yutulmuyor: ağ kesilince veya sunucu 503 verince "Bu konunun açılışı ilerlemene kaydedilemedi" uyarısı + "Kaydı tekrar dene"; başarıda ayrıca "kaydedildi" denmez. Okuma engellenmez. Web Chromium testi 35/35 (ağ kesintisi ve 503 dahil); Flutter widget testleri CI ile doğrulanır.
