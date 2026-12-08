-- AKE Akademi · deneme süresinin SUNUCUDA saklanması (soru_oturum.sure_dk). OTOMATİK ÇALIŞMAZ; onay olmadan hiçbir D1'e uygulanmaz.
-- Yalnız boş (NULL) bir sütun ekler; mevcut satırlara/verilere dokunmaz. Kod sütun YOKKEN de çalışır (süre yazılmaz/okunmaz), yani sıra serbesttir:
-- önce kod, sonra migration ya da tersi güvenlidir. Sütun yokken uygulama yeniden kurulursa süre varsayılana döner (bugünkü davranış).
-- UYGULAMA (önce Preview test D1 akeakademi-preview-test): wrangler d1 execute <DB> --remote --file migrations/0004_soru_oturum_sure.sql
-- Tekrar çalıştırılırsa "duplicate column name" verir (zararsız; ikinci kez ALTER yapılmaz).
ALTER TABLE soru_oturum ADD COLUMN sure_dk INTEGER;
-- GERİ DÖNÜŞ: kod sütunsuz da çalıştığı için geri dönüş KOD tarafında gerekmez. Sütunu kaldırmak istenirse (SQLite ≥ 3.35 / D1):
--   ALTER TABLE soru_oturum DROP COLUMN sure_dk;
-- Önce yedek: wrangler d1 export <DB> --remote --output yedek.sql
