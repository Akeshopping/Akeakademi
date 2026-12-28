-- Yalnız okur. "sonuc" sütununda DUR yazan varsa birleştirmeye GEÇİLMEZ; bugünkü site çalışmaya devam eder.
SELECT 'Eksik yeni tablo (beklenen 0)' AS kontrol, 6 - COUNT(*) AS deger, CASE WHEN COUNT(*) = 6 THEN 'DEVAM' ELSE 'DUR' END AS sonuc FROM sqlite_master WHERE type = 'table' AND name IN ('hiz','canli_acilis','ai_sayac','yonetici_2fa','yonetici_onay','guvenlik_olay');
-- 1-on-kontrol.sql ile karşılaştırılır: soru aynı kalmalı; kullanici, veri, kod, siparis AZALMAMALI (site açıkken artabilir)
SELECT (SELECT COUNT(*) FROM kullanici) AS kullanici, (SELECT COUNT(*) FROM veri) AS veri, (SELECT COUNT(*) FROM kod) AS kod, (SELECT COUNT(*) FROM siparis) AS siparis, (SELECT COUNT(*) FROM soru) AS soru;
