# Konu Anlatımı · yayın öncesi denetim (taslak dalı) — 2026-12-16

## A) Ücretli içerik ve herkese açık depo (ayrıntı: `docs/konu-ozel-depo.md`)
- Depo **public**; üç pilot taslak **#84 Git geçmişinde `ec0fa225` ile açıkça görünür**. Silmek geçmişi kaldırmaz.
- Üç taslak ücretli/korunan içerik **değildir** (yapay zekâ taslağı, onaysız, yayında değil). **Ücretli konular** için özel D1 deposu tasarlandı ve sentetik içerikle test edildi; izlenen konu JSON'ları yalnız taslak/incelemede olabilir (test 12).
- **Yayın engeli devam ediyor:** özel depo + 0006 göçü Preview'da uygulanıp doğrulanmadan ve eğitmen onaylı ilk ücretli konu gelmeden hiçbir ücretli metin depoya konmaz.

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
1. Etki: `AKE_KONU_TASLAK=1` → `/api/konu/*` yalnız yönetici + `AKE_KONU_ONIZLEYEN` e-postalarına taslak gösterir; diğer herkese 404/boş katalog. `konu_ilerleme` tablosu **ilk okumada otomatik oluşur** (aşağıda D) → bu yüzden 0006 göçü uygulanana kadar bayrak açılmamalı.
2. Açma sırası (onayınızla): önce 0006'yı Preview D1'e uygula → `AKE_KONU_ONIZLEYEN=<yalnız yönetici e-postası>` → `AKE_KONU_TASLAK=1` → anonim/ücretsiz/Atılım/Premium dört hesapla yanıt tablosu.
3. Geri alma: bayrakları sil (anında 404); `DROP TABLE konu_ilerleme` yalnız Preview'da.

## D) `konu_ilerleme` — testle gösterildi (`tests/konu-ilerleme-get.test.mjs`)
Önceki HEAD `482d844c` davranışı: `GET ilerleme`, `GET <id>/kisisel`, `GET <id>/tam` tabloyu **oluşturuyor**; `GET <id>/tam` ayrıca **satır yazıyordu**. `katalog`, `kisa`, `ilgili` yazmıyordu.
Taslak değişiklik (bu HEAD): tembel `CREATE TABLE` kaldırıldı; **hiçbir GET yazmaz/oluşturmaz** (test: SQL kaydı); açılış kaydı açık eylemle `POST <id>/ac`; tablo yoksa GET'ler boş döner, yazan uçlar 503 `hazir_degil`. Şema `migrations/taslak/0006_konu.sql` (**uygulanmadı**; `migrations/` altında olmadığı için göç çalıştırıcısı almaz). Geri alma satırı dosyada. Preview/Production D1'e uygulama **yok**; web ve mobil POST `ac`'yi çağırır, bu yüzden 0006 uygulanmadan "açılış zamanı" kaydı tutulmaz (ekran etkilenmez).

## E) Platform eşliği: web ↔ mobil
| Davranış | Web | Mobil (Flutter) |
|---|---|---|
| Dört erişim sınırı metni (özet / bir tam konu / Atılım / Premium) | var | **eklendi (bu HEAD)**; widget testi var, CI sonucu bekleniyor |
| Satın alma eylemi | yok (kapalı) | yok |
| Açılış kaydı `POST ac` | var | **eklendi** (aynı uç) |
| İncelenen ilgili soru etiketi ("eğitmen incelemesi bekliyor") | var | **YOK** (mobil `ilgili` ucunu çağırmıyor) |
| **Tekrarı plana ekle** | var (web planına görev) | **YOK** — mobil plan yazımı (`plan.dart`/hesap verisi) için ayrı iş; ekran bunu açıkça söylüyor |
