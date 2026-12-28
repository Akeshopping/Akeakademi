-- Defterdeki geçerli kabulleri sorulara bağlar. Onay ÜRETMEZ: yalnız soru_onay tablosundaki, şu anki içerikle birebir aynı içeriğe verilmiş SON kararı kabul olan sorular açılır.
-- 2-gecis.sql sonrasında ve her geri yüklemeden sonra çalışır. İkinci kez çalıştırılabilir. Defter boşsa hiçbir satır değişmez.
UPDATE soru SET onay = (SELECT k.id FROM soru_onay k WHERE k.soru_id = soru.id ORDER BY k.rowid DESC LIMIT 1)
WHERE onay IS NULL AND EXISTS (SELECT 1 FROM soru_onay k WHERE k.rowid = (SELECT MAX(z.rowid) FROM soru_onay z WHERE z.soru_id = soru.id) AND k.karar = 'kabul' AND k.s IS soru.s AND k.t IS soru.t AND k.d IS soru.d AND k.govde IS soru.govde AND k.a IS soru.a AND k.x IS soru.x);
