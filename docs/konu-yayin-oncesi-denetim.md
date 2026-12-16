# Konu Anlatımı · yayın öncesi denetim (taslak dalı) — 2026-12-16

## A) 🚫 YAYIN ENGELİ: ücretli tam metin KAMUYA AÇIK depoda
- `Akeshopping/Akeakademi` deposu **public** (GitHub API: `private=false`).
- Tam anlatım, kontrol sorusu cevap anahtarı ve `kontrol` blokları şu izlenen dosyalarda düz metin: `lib/konu-icerik/index.js`, `fabrika/konu/taslak/*.json`. Site bu yolları 404'ler (`lib/yol-koruma.js`), ancak **GitHub üzerinden herkes okuyabilir**.
- Bugünkü 3 taslak yapay zekâ üretimi, ücretsiz önizleme niteliğinde ve onaysızdır; sorun **tasarımdadır**: ücretli (Atılım) tam metin bu yapıyla depoda tutulamaz.
- **Karar:** ücretli tam metin yayımlanmadan önce depodan çıkmalı. Yön: depoda yalnız şema + doğrulayıcı + içerik özeti (sha256) kalsın; metin D1 (Preview/Production ayrı) ya da özel depo/R2'den dağıtımda yüklensin. Bu PR'da **uygulanmadı**; yeni konu eklemek bu karar verilene dek durmalı. Ücretli konu eklenmeden önce otomatik test (`konu-icerik` test 10 yalnız site yollarını denetler) depo görünürlüğünü de denetleyecek şekilde genişletilmeli.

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

## D) `konu_ilerleme` — hangi GET yazıyor?
| İstek | Tabloyu oluşturur | Satır yazar |
|---|---|---|
| GET `katalog`, `<id>/kisa`, `<id>/ilgili` | hayır | hayır |
| GET `ilerleme` | **evet** (`CREATE TABLE IF NOT EXISTS`) | hayır |
| GET `<id>/kisisel` | **evet** | hayır |
| GET `<id>/tam` | **evet** | **evet** (ilk_acilis/guncelleme UPSERT) |
| POST `<id>/yoklama`, `<id>/bitir` | evet | evet (tasarım gereği) |

Sorun: GET'in yazması (önbellek/ön-yükleme/tarayıcı önceden getirme aynı kaydı değiştirir) ve çalışma anında şema değişikliği. **Kontrollü plan (uygulanmadı):**
```sql
-- 0006_konu_ilerleme.sql  (önce Preview, onayla)
CREATE TABLE IF NOT EXISTS konu_ilerleme (kid TEXT NOT NULL, konu TEXT NOT NULL, ilk_acilis INTEGER, skor INTEGER, toplam INTEGER, yanlis TEXT, bitis INTEGER, guncelleme INTEGER NOT NULL, PRIMARY KEY (kid, konu)) WITHOUT ROWID;
-- GERİ ALMA (yalnız Preview): DROP TABLE konu_ilerleme;
```
Kod değişikliği (göç uygulandıktan sonra ayrı PR): `sema()` kaldır; `GET <id>/tam` yazmasın (ilk açılış `POST <id>/ac` ile); tablo yoksa 503 + "hazır değil". Bu PR'da kodu değiştirmedim; yeni sürümü tabloyu sessizce oluşturmaya devam eder, bu yüzden bayrak kapalı kalmalıdır.

## E) Platform eşliği
Web: dört erişim sınırı paneli, tekrar adımını plana ekleme var. **Mobil (Flutter): panel ve "plana ekle" yok** — tam web/mobil eşlik **iddia edilmez**.
