# Migration 0004 (`soru_oturum.sure_dk`) — Production'da tablo henüz yokken kurulum ve geri dönüş

**Durum: HİÇBİR ORTAMA UYGULANMADI. Bu belge plandır; Production'a yazma onayın olmadan yapılmaz.**

## Gerçek durum
- Production D1'de (`a91fc553-…`) `soru_oturum` tablosu **yok**. Tablo, kod ilk çalıştığında `lib/soru-api.js` içindeki `CREATE TABLE IF NOT EXISTS` ile **sütunsuz (sure_dk'siz)** oluşur.
- `migrations/0004_soru_oturum_sure.sql` yalnız `ALTER TABLE soru_oturum ADD COLUMN sure_dk` yapar → tablo yokken **"no such table" ile başarısız olur**. Bu yüzden sıra önemlidir.
- Kod `sure_dk` sütunu yokken de çalışır (süre yazılmaz/okunmaz; varsayılan süre kullanılır).

## Kurulum sırası (Production için, onay sonrası)
1. Yedek: `wrangler d1 export akeakademi-db --remote --output yedek-oncesi.sql`.
2. Sunucu kodunu dağıt (#60 ve bağımlıları, onayla). Kod çalışınca tabloyu ilk istekte kendisi oluşturur.
3. Tablonun oluştuğunu doğrula (salt okunur): `SELECT name FROM sqlite_master WHERE name='soru_oturum'` → 1 satır. Çıkmazsa bir kez oturum başlatan test isteği at ya da `SEMA_SQL` ifadelerini elle çalıştır (hepsi `IF NOT EXISTS`, güvenli).
4. Sütun yok mu bak: `PRAGMA table_info(soru_oturum)` içinde `sure_dk` yoksa:  
   `wrangler d1 execute akeakademi-db --remote --file migrations/0004_soru_oturum_sure.sql`
5. Doğrula: `PRAGMA table_info(soru_oturum)` → `sure_dk INTEGER`; eski satırlarda değer NULL.
6. Tekrar çalıştırılırsa "duplicate column name" verir; zararsızdır.

## Önce Preview'da
Aynı sırayı önce `akeakademi-preview-test` (`2b62c1d6-…`) üzerinde, `DB` bağlaması doğrulandıktan sonra uygula ve cihaz listesinin 6. adımıyla dene.

## Geri dönüş
- **Kod geri alınırsa:** sütun kalabilir; boş sütun zarar vermez.
- **Sütun kaldırmak istenirse:** `ALTER TABLE soru_oturum DROP COLUMN sure_dk;` (D1/SQLite ≥3.35). Önce adım 1'deki yedek alınmış olmalı.
- **Tablo hiç istenmezse (kodun tamamı geri):** önce yedek, sonra `DROP TABLE soru_oturum_soru; DROP TABLE soru_oturum; DROP TABLE ilerleme_olay;` — yalnız öğrenci kaydı olmadığı doğrulanınca ve açık onayla.
- Ters sıra (migration önce) denenirse hata verir, veriye dokunmaz; adım 2–3'ten devam edilir.

## 8 Aralık 2026 · Salt okunur durum kontrolü (yalnız SELECT, yazma yok)
| Ortam | `soru_oturum` | `sure_dk` kolonu | Sonuç |
|---|---|---|---|
| Preview `akeakademi-preview-test` | **var** (21 satır; kolonlar: id, kid, mod, durum, olusturma, sona_erme, bitis, adet, kota_tur, kota_verilen, istek, filtre) | **yok** | 0004 henüz uygulanmamış; sunucu kodu eski şemayla çalışır (`tests/soru-sure.test.mjs` 6/6: sunucu-önce güvenli). Preview'da 0004 uygulanabilir (tablo var). |
| Production `akeakademi-db` | **yok** (yalnız `oturum`; `d1_migrations` tablosu da yok) | — | **0004 Production'da ÇALIŞTIRILMAMALI**: `ALTER TABLE` "no such table" verir. Doğru sıra: sunucu dağıtımı → ilk soru oturumu tabloyu `CREATE TABLE IF NOT EXISTS` ile oluşturur → tablo doğrulanır → 0004. Şu an Production'a hiçbir şey uygulanmadı. |

Kanıt sınıfı: gerçek D1'den salt okunur sorgu + yerel Node testi. Preview'da sunucu→tablo→0004→uygulama sırasının uçtan uca çalıştırılması **yapılmadı** (0004 Preview'a uygulanmadı; bunun için sentetik hesap + `akeakademi-preview-test` bağlama doğrulaması gerekir).
