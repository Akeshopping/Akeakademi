-- Yalnız okur. Canlıda "onaylı" etiketli soruların hangi kaydı olduğunu sayar. Soru metni, cevap, ad ve e-posta döndürmez.
-- fabrika_* tablolarından biri yoksa ilgili sorgu "no such table" der; bu, o türden hiç kayıt olmadığı anlamına gelir.
SELECT CASE WHEN id LIKE 'ok-%' THEN 'panel' ELSE 'fabrika' END AS yol, COUNT(*) AS etiketli, MIN(date(karar / 1000, 'unixepoch', '+3 hours')) AS ilk_etiket, MAX(date(karar / 1000, 'unixepoch', '+3 hours')) AS son_etiket FROM soru WHERE durum = 'onayli' GROUP BY 1;
SELECT COUNT(DISTINCT s.id) AS proje_sahibi_kabullu FROM soru s JOIN fabrika_sahip_kabul k ON k.soru_id = s.id AND k.icerik_h = s.h WHERE s.durum = 'onayli';
SELECT u.karar, COUNT(DISTINCT s.id) AS soru, SUM(CASE WHEN u.icerik_h = s.h THEN 1 ELSE 0 END) AS su_anki_icerige FROM soru s JOIN fabrika_uzman u ON u.soru_id = s.id WHERE s.durum = 'onayli' GROUP BY u.karar;
