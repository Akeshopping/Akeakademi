-- Yalnız okur. sunulabilir = onayli ve eksik_tablo = 0 olmalı; kullanici, veri, kod, siparis, soru geçişten önceki sayılarla aynı olmalı.
SELECT (SELECT COUNT(*) FROM soru WHERE durum = 'onayli') AS onayli,
  (SELECT COUNT(*) FROM soru WHERE durum = 'onayli' AND kopya_of IS NULL AND govde IS NOT NULL AND a IS NOT NULL AND x IS NOT NULL AND rk IS NOT NULL) AS sunulabilir,
  14 - (SELECT COUNT(*) FROM sqlite_master WHERE type = 'table' AND name IN ('hiz','canli_acilis','lig_puan','ai_sayac','yonetici_2fa','yonetici_onay','guvenlik_olay','soru_oturum','ilerleme_olay','soru_oturum_soru','web_bitis','soru_rapor','soru','ayar')) AS eksik_tablo;
SELECT (SELECT COUNT(*) FROM kullanici) AS kullanici, (SELECT COUNT(*) FROM veri) AS veri, (SELECT COUNT(*) FROM kod) AS kod, (SELECT COUNT(*) FROM siparis) AS siparis, (SELECT COUNT(*) FROM soru) AS soru;
-- Ders dağılımı: yayın kararı için (deneme kurulabilir mi)
SELECT s AS ders, COUNT(*) AS onayli_soru FROM soru WHERE durum = 'onayli' GROUP BY s ORDER BY 2 DESC;
