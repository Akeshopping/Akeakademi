-- Yalnız okur. "sonuc" sütununda DUR yazan varsa geçiş BAŞLAMAZ. Sonuçta ad, e-posta, kod ya da soru metni yoktur.
SELECT 'Eksik temel tablo (beklenen 0)' AS kontrol, 6 - COUNT(*) AS deger, CASE WHEN COUNT(*) = 6 THEN 'DEVAM' ELSE 'DUR' END AS sonuc FROM sqlite_master WHERE type = 'table' AND name IN ('kullanici','oturum','veri','kod','siparis','soru');
SELECT 'Soru tablosunun kanonik sütunları (beklenen 0 eksik)' AS kontrol, 7 - COUNT(*) AS deger, CASE WHEN COUNT(*) = 7 THEN 'DEVAM' ELSE 'DUR' END AS sonuc FROM pragma_table_info('soru') WHERE name IN ('kaynak','rk','h','govde','a','x','kopya_of');
-- Geçişten önceki sayılar: not edilir, 3-dogrula.sql ile karşılaştırılır
SELECT (SELECT COUNT(*) FROM kullanici) AS kullanici, (SELECT COUNT(*) FROM veri) AS veri, (SELECT COUNT(*) FROM kod) AS kod, (SELECT COUNT(*) FROM siparis) AS siparis, (SELECT COUNT(*) FROM soru) AS soru;
SELECT type, name AS zaten_var FROM sqlite_master WHERE name IN ('soru_oturum','soru_oturum_soru','ilerleme_olay','soru_rapor','net_kurtarma_neden','net_kurtarma_gorev','web_bitis','soru_sec_onayli_rk','soru_sec_onayli_s_rk','soru_sec_onayli_st_rk') ORDER BY 1, 2;
