-- Yalnız okur. Her satır bir ön koşuldur; "sonuc" sütununda DUR yazan varsa geçiş BAŞLAMAZ. Sonuçta soru metni, ad, e-posta ya da kod yoktur.
SELECT 'Doğru veritabanı ve onaylı soru sayısı (beklenen 166)' AS kontrol, COUNT(*) AS deger, CASE WHEN COUNT(*) = 166 THEN 'DEVAM' ELSE 'DUR' END AS sonuc FROM soru WHERE durum = 'onayli';
SELECT 'Biçimi bozuk onaylı soru (beklenen 0)' AS kontrol, COUNT(*) AS deger, CASE WHEN COUNT(*) = 0 THEN 'DEVAM' ELSE 'DUR' END AS sonuc FROM soru WHERE durum = 'onayli' AND NOT CASE WHEN json_valid(json) THEN json_type(json, '$.q') = 'text' AND trim(json_extract(json, '$.q')) != '' AND json_type(json, '$.o') = 'array' AND json_array_length(json, '$.o') = 5 AND json_type(json, '$.a') = 'integer' AND json_extract(json, '$.a') BETWEEN 0 AND 4 AND json_type(json, '$.x') = 'text' AND trim(json_extract(json, '$.x')) != '' ELSE 0 END;
SELECT 'Eksik temel tablo (beklenen 0)' AS kontrol, 8 - COUNT(*) AS deger, CASE WHEN COUNT(*) = 8 THEN 'DEVAM' ELSE 'DUR' END AS sonuc FROM sqlite_master WHERE type = 'table' AND name IN ('kullanici','oturum','veri','kod','siparis','soru','ayar','canli');
SELECT 'Eksik yeni soru sütunu (0 değilse önce 1b-sutunlar.sql)' AS kontrol, 8 - COUNT(*) AS deger, CASE WHEN COUNT(*) = 8 THEN 'DEVAM' ELSE 'ÖNCE 1b' END AS sonuc FROM pragma_table_info('soru') WHERE name IN ('kaynak','rk','h','govde','a','x','grup','kopya_of');
-- Hangi sütunların var olduğu (1b'den yalnız eksik satırlar çalıştırılır)
PRAGMA table_info(soru);
-- Geçişten önceki sayılar: kaydedilir, 3-dogrula.sql ile karşılaştırılır
SELECT (SELECT COUNT(*) FROM kullanici) AS kullanici, (SELECT COUNT(*) FROM veri) AS veri, (SELECT COUNT(*) FROM kod) AS kod, (SELECT COUNT(*) FROM siparis) AS siparis, (SELECT COUNT(*) FROM soru) AS soru, (SELECT COUNT(*) FROM soru WHERE durum = 'onayli') AS onayli;
-- Ders dağılımı: beklenen turkce 77, din 25, afizik 20, cografya2 19, abiyoloji 10, akimya 10, amat 5 (2026-12-28 16:03 canlı listesi)
SELECT s AS ders, COUNT(*) AS onayli_soru FROM soru WHERE durum = 'onayli' GROUP BY s ORDER BY 2 DESC;
-- Soru API'si daha önce açılmış mı? 0 = hiç açılmamış, 4 = açılmış. İki durumda da aynı 2-gecis.sql uygulanır; yalnız eksik olanlar eklenir.
SELECT 'Hazır olan soru oturumu tabloları (0 ya da 4)' AS kontrol, COUNT(*) AS deger, CASE WHEN COUNT(*) IN (0, 4) THEN 'DEVAM' ELSE 'DUR' END AS sonuc FROM sqlite_master WHERE type = 'table' AND name IN ('soru_oturum','soru_oturum_soru','ilerleme_olay','soru_rapor');
