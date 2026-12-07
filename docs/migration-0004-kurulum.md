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
