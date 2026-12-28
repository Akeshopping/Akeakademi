-- Yalnız okur. "sonuc" sütununda DUR yazan varsa geçiş BAŞLAMAZ. Sonuçta ad, e-posta, kod ya da soru metni yoktur.
SELECT 'Eksik temel tablo (beklenen 0)' AS kontrol, 8 - COUNT(*) AS deger, CASE WHEN COUNT(*) = 8 THEN 'DEVAM' ELSE 'DUR' END AS sonuc FROM sqlite_master WHERE type = 'table' AND name IN ('kullanici','oturum','veri','kod','siparis','soru','ayar','canli');
SELECT 'Doğru veritabanı: öğrenci ve onaylı etiketli soru var' AS kontrol, (SELECT COUNT(*) FROM kullanici) AS kullanici, (SELECT COUNT(*) FROM soru WHERE durum = 'onayli') AS onayli, CASE WHEN (SELECT COUNT(*) FROM kullanici) > 0 AND (SELECT COUNT(*) FROM soru WHERE durum = 'onayli') > 0 THEN 'DEVAM' ELSE 'DUR' END AS sonuc;
-- Geçişten önceki sayılar: not edilir, 3-dogrula.sql ile karşılaştırılır
SELECT (SELECT COUNT(*) FROM kullanici) AS kullanici, (SELECT COUNT(*) FROM veri) AS veri, (SELECT COUNT(*) FROM kod) AS kod, (SELECT COUNT(*) FROM siparis) AS siparis, (SELECT COUNT(*) FROM soru) AS soru;
SELECT name AS zaten_var FROM sqlite_master WHERE type = 'table' AND name IN ('hiz','canli_acilis','ai_sayac','yonetici_2fa','yonetici_onay','guvenlik_olay') ORDER BY name;
