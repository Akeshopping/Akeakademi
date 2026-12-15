-- AKE Akademi · web çalışma kaydının İLK İSTEĞİNİ saklar (soru_oturum.govde_imza, soru_oturum.yerel_idler). OTOMATİK ÇALIŞMAZ; onay olmadan hiçbir D1'e uygulanmaz.
-- TASLAK (PR #83). Production D1'e UYGULANMAZ; Preview planı docs/web-calisma-yerel-hak.md içindedir.
-- Neden: web-calisma'nın çalışma kimliği anlamı SABİT olmalı. Aynı hesap + aynı çalışma kimliğiyle gelen ikinci istek, ilkiyle (mod, sıralı soru listesi, basla) birebir aynı değilse
-- sunucu onu sessizce kabul edemez (409 calisma_degisti). Mevcut tabloda ilk isteği güvenle karşılaştıracak bilgi yok (yerel kimlikler için satır yazılmıyor).
--   govde_imza  : ilk isteğin SHA-256 özeti (mod + SIRALI soru listesi + basla). Soru metni/cevap değil.
--   yerel_idler : sunucunun ONAYLADIĞI yerel (yalnız-web) kimlikler, JSON dizi. Tekrarda aynen döner.
-- Yalnız boş (NULL) iki sütun ekler; mevcut satırlara/verilere dokunmaz.
-- Kod sütunlar YOKKEN GÜVENLİ KAPALI çalışır: yerel (yalnız-web) kimlikler onaylanmaz (#80 davranışı: hak ayırmaz, açmaz); sunucu soruları aynen çalışır.
-- Yani sıra: önce kod, sonra migration güvenlidir; yerel sorular migration uygulanana kadar kapalı kalır.
-- UYGULAMA (önce Preview test D1 akeakademi-preview-test; ayrı onayla): wrangler d1 execute <DB> --remote --file migrations/0005_web_calisma_imza.sql
-- Tekrar çalıştırılırsa "duplicate column name" verir (zararsız).
ALTER TABLE soru_oturum ADD COLUMN govde_imza TEXT;
ALTER TABLE soru_oturum ADD COLUMN yerel_idler TEXT;
-- GERİ DÖNÜŞ (kod sütunsuz da çalışır): ALTER TABLE soru_oturum DROP COLUMN yerel_idler; ALTER TABLE soru_oturum DROP COLUMN govde_imza;
-- Önce yedek: wrangler d1 export <DB> --remote --output yedek.sql
