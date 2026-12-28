-- Yalnız okur. Listede şu sekiz sütun olmalı: kaynak, rk, h, govde, a, x, grup, kopya_of. Eksikse 1b-sutunlar.sql'den YALNIZ eksik satırlar çalıştırılır.
PRAGMA table_info(soru);
-- Geçişten önceki sayılar (kaydedilir, sonrasıyla karşılaştırılır)
SELECT (SELECT COUNT(*) FROM kullanici) AS kullanici, (SELECT COUNT(*) FROM veri) AS veri, (SELECT COUNT(*) FROM kod) AS kod, (SELECT COUNT(*) FROM siparis) AS siparis, (SELECT COUNT(*) FROM soru) AS soru, (SELECT COUNT(*) FROM soru WHERE durum = 'onayli') AS onayli;
