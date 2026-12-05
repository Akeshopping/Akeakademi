# Gerçek Android testi planı (Premium rota/analiz) — HAZIRLIK, henüz yapılmadı

**Durum:** Bu belge bir plandır. Gerçek telefon testi yapılmadan `docs/mobil-denetim-matrisi.md` içine "T geçti" yazılmaz.

## Sınırlar (değişmez)
- Yalnız Preview test D1 (`akeakademi-preview-test`, `2b62c1d6-63a1-4abe-8d5a-4313af30e789`). Production D1 (`akeakademi-db`), `main`, Production, gerçek öğrenci hesabı: dokunulmaz.
- CI'a D1 sırrı/yetkisi eklenmez. Uygulamaya test arka kapısı yazılmaz (uygulama kodu değişmez; veri sunucu tarafında, test D1'de hazırlanır).
- PR #44 taslak; Premium satışı ve `AKE_MAGAZA` kapalı kalır.
- Test hesabı TEK ve yeni: kullanıcının kendi test e-posta adresi. Hiçbir gerçek öğrenci verisi kopyalanmaz.

## Ön kontroller (yalnız okuma, yapıldı: 2026-11-30)
- Test D1 var ve ayrı: Production'dan farklı kimlik. Tablolar mevcut (`kullanici`, `giris`, `kod`, `soru_oturum`, `soru_oturum_soru`, `premium_rota` …).
- Başlangıç sayımları (temizlik hedefi): kullanici 7, giris 8, oturum 30, kod 1, kullanim 0, ozet 0, premium_rota 0, push 0, takma 0, ucretsiz 0, ucretsiz_kimlik 4, veri 11, xp 1, soru_oturum 17, soru_oturum_soru 105, ilerleme_olay 0, canli_acilis 1, canli_sonuc 1, lig_uye 0, sinif_uye 0, bekleme 1. (`hiz` hız-sınır satırları süresi dolunca kendiliğinden temizlenir; sayıma katılmaz.)
- Soru bankası (test D1): `tarih / Kurtuluş Savaşı` 16, `turkce / Paragraf` 28 uygun soru. Rota için havuz ≥ 5 şartı sağlanır.
- E-posta kodu yolu (kod): `POST /api/hesap/kod-gonder` → Resend ile e-posta; `POST /api/hesap/kod-dogrula` (mobil `istemci:"mobil"`). **Preview'da `RESEND_API_KEY` tanımlı mı, buradan GÖRÜLEMEZ** (gizli değer; ayrıca bilinmeyen bir adrese e-posta atmamak için denenmedi). Tanımsızsa uç `502 yapilandirma` döner; o durumda test durur, gizli anahtar kullanıcı onayı olmadan eklenmez.
- Sunucu kuralları: rota için ≥ 20 cevap, ≥ 15 farklı soru, ≥ 1 zayıf konu (konuda ≥ 4 cevap, ≥ 3 farklı soru, doğru < %70); konu havuzu ≥ 5.

## Hazırlık sırası (kullanıcı "giriş yaptım" dedikten sonra; her yazma öncesi kullanıcı onayı)
1. **Kimlik bul** (okuma): `SELECT id FROM kullanici WHERE eposta = ?` (kullanıcının kendi test adresi). Tek satır beklenir; birden fazla veya hiç yoksa dur.
2. **Başlangıç sayımlarını yeniden oku** (yukarıdaki liste); farklıysa not et (temizlik hedefi güncellenir).
3. **Bir günlük Premium erişim (verme):**
   `INSERT INTO kod (anahtar, kid, plan, bitis, tarih, siparis) VALUES ('zz-test-<kid>', '<kid>', 'premium', date('now','+1 day'), <şimdi ms>, 'zz-test-premium');`
   (`bitis` gün düzeyindedir: en çok ~48 saat geçerli olur; temizlik zorunludur.)
4. **Başlangıç verisi (20 cevap / 20 farklı soru / 1 zayıf konu):** `docs/` altındaki tohum, tek hesap için iki bitmiş çalışma oturumu yazar: 10 cevap `tarih/Kurtuluş Savaşı` (3 doğru, 7 yanlış = %30, zayıf konu) + 10 cevap `turkce/Paragraf` (8 doğru, 2 yanlış). Oturum kimlikleri `zz-seed-<kid>-1/2`; `{T0}` = şimdi−2 gün, `{T1}` = şimdi−1 gün (ms). Bellek içi veritabanında gerçek `analizHesapla` ile sınandı: 20 cevap, 20 farklı soru, `yeterli: true`, zayıf konu `tarih/Kurtuluş Savaşı %30`, rota oluşuyor (görevler `Kurtuluş Savaşı`).

```sql
INSERT INTO soru_oturum (id,kid,mod,durum,olusturma,sona_erme,bitis,adet,kota_tur,kota_verilen,istek,filtre) VALUES
 ('zz-seed-{KID}-1','{KID}','practice','bitti',{T0},{T0}+3600000,{T0}+600000,10,NULL,0,'zz-seed-{KID}-1',NULL),
 ('zz-seed-{KID}-2','{KID}','practice','bitti',{T1},{T1}+3600000,{T1}+600000,10,NULL,0,'zz-seed-{KID}-2',NULL);
INSERT INTO soru_oturum_soru (oturum,sira,soru_id,secim,cevap_zamani,dogru,parca)
SELECT 'zz-seed-{KID}-1', rn-1, id, CASE WHEN rn<=3 THEN CAST(a AS INTEGER) ELSE (CAST(a AS INTEGER)+1)%4 END, {T0}+rn*20000, CASE WHEN rn<=3 THEN 1 ELSE 0 END, 0
FROM (SELECT id, a, ROW_NUMBER() OVER (ORDER BY id) AS rn FROM soru WHERE durum IN ('banka','onayli') AND kopya_of IS NULL AND govde IS NOT NULL AND a IS NOT NULL AND x IS NOT NULL AND s='tarih' AND t='Kurtuluş Savaşı' ORDER BY id LIMIT 10);
INSERT INTO soru_oturum_soru (oturum,sira,soru_id,secim,cevap_zamani,dogru,parca)
SELECT 'zz-seed-{KID}-2', rn-1, id, CASE WHEN rn<=8 THEN CAST(a AS INTEGER) ELSE (CAST(a AS INTEGER)+1)%4 END, {T1}+rn*20000, CASE WHEN rn<=8 THEN 1 ELSE 0 END, 0
FROM (SELECT id, a, ROW_NUMBER() OVER (ORDER BY id) AS rn FROM soru WHERE durum IN ('banka','onayli') AND kopya_of IS NULL AND govde IS NOT NULL AND a IS NOT NULL AND x IS NOT NULL AND s='turkce' AND t='Paragraf' ORDER BY id LIMIT 10);
```
5. **Yazma sonrası kontrol:** `kid` için `soru_oturum_soru` 20 satır, 20 ayrı `soru_id`; `kod` +1; başka hiçbir `kid`in satırı değişmedi (sayımlar: kullanici/kod/soru_oturum dışındakiler aynı).

## Geri alma ve tam temizlik
Sıra: (a) uygulamadan **Hesabı sil** ("SİL" yazarak) — sunucu `sosyal`, `soru_oturum(+soru)`, `ilerleme_olay`, `premium_rota`, `veri`, `oturum`, `kullanim`, `ucretsiz`, kullanıcı satırını siler; (b) kalanları kimlik ve e-posta ile elle sil:
```sql
DELETE FROM soru_oturum_soru WHERE oturum IN (SELECT id FROM soru_oturum WHERE kid = '{KID}');
DELETE FROM soru_oturum WHERE kid = '{KID}';
DELETE FROM kod WHERE kid = '{KID}' OR anahtar = 'zz-test-{KID}';
DELETE FROM premium_rota WHERE kid = '{KID}';
DELETE FROM ilerleme_olay WHERE kid = '{KID}';
DELETE FROM veri WHERE kid = '{KID}';  DELETE FROM oturum WHERE kid = '{KID}';
DELETE FROM kullanim WHERE kid = '{KID}'; DELETE FROM ucretsiz WHERE kid = '{KID}';
DELETE FROM ozet WHERE kid = '{KID}'; DELETE FROM xp WHERE kid = '{KID}'; DELETE FROM takma WHERE kid = '{KID}'; DELETE FROM push WHERE kid = '{KID}';
DELETE FROM kullanici WHERE id = '{KID}';
DELETE FROM giris WHERE eposta = '{TEST_EPOSTA}';  DELETE FROM bekleme WHERE eposta = '{TEST_EPOSTA}';
```
(Hesap silme, kötüye kullanım önleme için `ucretsiz_kimlik` tablosuna takma adlı bir kayıt yazar; yeni satır başlangıç sayısı 4'ü aşıyorsa yalnız bu testte eklenen satır silinir.)

**Tam temizlik koşulu:** başlangıç sayımlarının hepsi geri gelmiştir (kullanici 7, giris 8, oturum 30, kod 1, premium_rota 0, soru_oturum 17, soru_oturum_soru 105, veri 11, xp 1, ucretsiz_kimlik 4, …); `kid` ve test e-postası için hiçbir tabloda satır yok. Aksi hâlde test "temizlenmedi" diye raporlanır.

## Telefonda yapılacak kısa adımlar (kullanıcı)
1. GitHub Actions run 46415193745 → artefakt `ake-akademi-android-debug-magaza-sandbox` indir (zip), içindeki APK'yı kur (bu APK `282d451`, Preview adresine bağlı).
2. Uygulamayı aç → **normal e-posta girişi** (kendi test adresin) → e-postadaki kodu yaz. Giriş sonrası Premium menüsü henüz kilitli olmalı. "Giriş yaptım" de.
3. (Claude bu arada onayınla yukarıdaki 1–5. adımları test D1'de yapar.) Uygulamayı kapatıp aç ya da Menüden sekme değiştir → Menü → **7 günlük rota**: "Rotamı oluştur" görünmeli → oluştur → **Sıradaki adım** kartı: Tarih · Kurtuluş Savaşı ve **Başla**.
4. **Ayrıntılı analiz**: 20 cevap; zayıf konu Kurtuluş Savaşı; ekran görüntüsü al.
5. Rota → **Başla** → birkaç (3–5) soru çöz → **Rotaya dön**: görev ilerlemesi artmalı ("Bugün N / M farklı soru"); ekran görüntüsü al.
6. Analize bak: cevap sayısı artmış olmalı. Rota ekranının en altındaki **Rotayı yeniden hesapla** → onay penceresinde **Vazgeç** de (bir şey değişmemeli).
7. Uçak modunu aç → rota sayfasını yenile: "Rota getirilemedi / Tekrar dene"; kapat → Tekrar dene çalışmalı.
8. Bana ekran görüntülerini + telefon modeli ve Android sürümünü gönder. Sonra Claude temizler; istersen sen de uygulamadan **Hesabı sil** yaparsın.

## Sonuç kaydı
Telefon testi yapılıp kanıt gelirse matrise yeni satır "T" olarak, yalnız gerçekten görülen adımlarla yazılır. Yapılmazsa matriste "T yok" kalır.
