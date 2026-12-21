# Konu Anlatımı · eğitmen karar listesi (3 pilot) — 2026-12-16 (güncel: HEAD sonrası düzeltmelerle)

> **Bu turda düzeltilenler (otomatik/elle):** Üslü: "farklı"→"fark biçimindeki"; ilgili soru artık konu adı sayacı değil, **elle incelenen 6 kimlik** (mat-28, PILOT-021 ve iki "köklü" soru dışarıda). Ses Olayları: yumuşama kuralı "çoğunda" + istisna (devlet/sanat/millet); `ağzı'nda` düzeltildi; ölçülmeyen **daralma ve ikizleşme bölümleri taslaktan çıkarıldı**; ilgili 5 soru işaretli. Tarih: 16 sorudan yalnız **7 kimlik** hazırlık dönemiyle ilişkili görüldü. Aşağıdaki "kimlikler" yapay zekâ önerisidir (`ai-onerisi`); **eğitmen onayı 0**. Aşağıdaki eski maddelerden düzeltilenler "→ düzeltildi" diye işaretlidir; **tarih ve kazanım eşlemesi eğitmene bırakıldı.**

Durum: **387 aday konu adı · 3 taslak · 0 eğitmen onaylı · 0 yayımlanmış.** Bu liste onay DEĞİLDİR; otomatik doğrulamanın yakalayamadığı kararları eğitmene bırakır. Soru kuyruğu sayaçları (204 teknik kabul · 395 eğitmen bekleyen · 1 ret · 0 eğitmen onayı) ayrıdır, karıştırılmaz.

Otomatik doğrulayıcı şunu yakalar: şema, üs işlemlerinin yeniden hesabı, metindeki yılların `kontrol.tarihler`de olması, birim listesi, ses olayı kuralı örnekleri, 12 kelimelik kopya, onay kapısı. **Yakalamaz:** anlatımın eksik/yanlış genellemesi, soru–kazanım uyumu, sınav seviyesi, resmî kazanım ifadesi.

## 1) Üslü sayılar (TYT Matematik) — `tyt-mat-uslu-sayilar`
Doğrulananlar (otomatik): 2⁴=16 · (3²)³÷3⁴=9 · 5²·5³=3125 · (−3)²−3²=0 · 2⁻³=1/8 hesapları yeniden hesaplandı.
Örnek 1 (2ˣ⁺¹−2ˣ=16): adım 1 `2ˣ⁺¹=2·2ˣ` ✔, adım 2 ortak çarpan ✔, adım 3 x=4 ✔ (elle kontrol). Örnek 2: (3²)³=3⁶, 3⁶÷3⁴=9 ✔.
Kontrol soruları: y1 → 5⁵ (doğru, şık 0) ✔; y2 → 0 (şık 0) ✔, çeldiriciler (−18, 18, −9, 9) tipik işaret hatalarıdır ✔; y3 → 1/8 (şık 2) ✔.
Eğitmen kararı gereken noktalar:
1. **Eksik kapsam:** anlatımda `aˣ=b` tipi denklem tek örnekle var; **birler basamağı (devir)**, **kare/küp sayma**, **üslü ifadeyi karşılaştırma** yok. Bunlar sınavda "Üslü sayılar" altında sorulur → konu bölünmeli mi, bölüm eklenmeli mi?
2. Bölüm 5 ("Toplam ya da farklı olan üslü terimlerde…") cümlesinde "farklı" sözcüğü büyük olasılıkla "fark" olmalı → metin düzeltmesi.
3. **İlgili sorular gerçekten aynı kazanımı mı ölçüyor?** Preview D1'de "Üslü sayılar" 8 uygun soru; ör. mat-28 (7¹⁰⁰ birler basamağı) ve PILOT-021 (kare/küp sayma) anlatımda **işlenmeyen** becerileri ölçüyor. "Üslü ve köklü sayılar" altındaki 2 soru (AIS1-062 iç içe kök, AIS1-176 üstel/karşılaştırma) **bu konudan daha geniş/zor** → öneri: `ilgiliSoru.konular`ından çıkar ya da eğitmen soru soru seçsin. Alt konu alanı soru bankasında 0 olduğundan otomatik eşleme yapılamaz.
4. Seviye: sorular TYT temel düzeyine uygun mu (özellikle y2 çeldirici seti)?

## 2) Ses Olayları (TYT Türkçe) — `tyt-turkce-ses-olaylari`
Otomatik: 11 dil örneği kural motoruyla kontrol edildi (kitabı, ağacı, kanadı, çiçeği, atı[yok], sokakta, çiçekçi, burnu, ağzı, ağlıyor, hakkı).
Kontrol soruları: y1 kitap→kitabı = ünsüz yumuşaması ✔; y2 burnu = ünlü düşmesi ✔ (çeldiriciler: kitabı, sokakta, ağlıyor, affı → hiçbiri ünlü düşmesi değil ✔); y3 çiçekçi = benzeşme ✔ (ağacı yumuşama, omzu düşme, hakkı ikizleşme, diyor daralma).
Eğitmen kararı gereken noktalar:
1. **Aşırı genelleme:** Bölüm 1 "Çok heceli sözcüklerin sonundaki p, ç, t, k … yumuşar" diyor; **devlet→devleti, sanat→sanatı, millet→milleti, hukuk→hukuku** gibi çok heceli sözcükler yumuşamaz. "Çoğunlukla" + istisna notu gerekir. "Tek heceli sözcüklerin çoğunda yumuşama olmaz" da kesin ifade değildir (ör. "kap/kabı" yumuşar? — eğitmen kontrol etsin).
2. Ünsüz benzeşmesi tanımı yalnız **ek başı** kuralını veriyor (sokak+da→sokakta, kitap+cı→kitapçı). Eğitmen, sınav seviyesi için başka biçimlerin eklenip eklenmeyeceğine karar versin.
3. Yaygın hata kutusu 2 metni: "'ağzı'nda ünlü düşmüştür" ifadesi bozuk ("ağzı'nda" yerine "ağzı sözcüğünde") → düzeltme.
4. "ağla+yor→ağlıyor" **ünlü daralması** örneği "de→diyor" ile de veriliyor; kontrol sorusu **ünlü daralması** ve **ikizleşmeyi** doğru-şık olarak hiç ölçmüyor (yalnız çeldirici). Soru dağılımı yeterli mi?
5. **İlgili sorular:** "Ses Olayları" 5 uygun soru (turkce-8, 8-81, 8-82, 9, 10); hepsi yumuşama/düşme/benzeşme; daralma/ikizleşme yok → anlatımın 5 bölümünün 2'sini ölçen soru yok. turkce-8-81'de "ünsüz benzeşmesi değil" ifadesi kafa karıştırıcı olabilir.

## 3) Kurtuluş Savaşı · Hazırlık dönemi (TYT Tarih) — `tyt-tarih-milli-mucadele-hazirlik`
Tüm tarihler `dogrulandi: false` (otomatik doğrulayıcı yalnız "metindeki yıl listede var mı"ya bakar, doğruluğa değil).
Eğitmenin kaynakla doğrulayacağı iddialar: Mondros 30 Ekim 1918 · Samsun 19 Mayıs 1919 · Amasya Genelgesi 22 Haziran 1919 · Erzurum 23 Temmuz–7 Ağustos 1919 · Sivas 4–11 Eylül 1919. (Kendi bilgimle tutarlı görünüyor; **doğrulanmış sayılmaz**.)
Kontrol soruları: y1 → 1919 ✔; y2 → Samsun ✔; y3 → Heyet-i Temsiliye (Erzurum'da seçildi) ✔; diğer şıklar sonraki yıllara ait ✔.
Eğitmen kararı gereken noktalar:
1. Amasya Genelgesi özeti: "doğu illerinden temsilcilerin Erzurum'da toplanması" ve "Sivas'ta ulusal kongre" ifadeleri **belge metniyle** karşılaştırılmalı; genelgenin maddeleri (4 temel ilke) yerine paraphrase var.
2. "Erzurum bölgesel / Sivas ulusal" nitelemesi ders kitabı kalıbı; **mandacı/bağımsızlıkçı karar**, "Misak-ı Millî'nin temeli", **Heyet-i Temsiliye'nin Erzurum'da seçilmesi** gibi sınav favorileri eksik: Erzurum'un "manda ve himaye reddi, ulusal sınırlar" kararları yok.
3. Konu adı "Hazırlık dönemi" iken **ilgili sorular** "Kurtuluş Savaşı" etiketindeki 16 sorunun tamamı: bunların **yalnız ~8'i** (tarih-4, 5, 17, 18, 34, 71, 72, 13-80) hazırlık dönemiyle ilgili; Mudanya, Lozan, Sakarya, Başkomutanlık, Misak-ı Millî sorular **başka kazanıma** ait → ilgili soru sayısı şu hâliyle yanıltıcı. Çözüm: alt konu etiketi ya da soru kimliği listesi (eğitmen seçimi).
4. Cumhuriyet'in ilanı (29 Ekim 1923) yaygın hata kutusunda geçiyor; bu pilot kapsamı dışında bir yıl → kalsın mı?
5. Kazanım sınırı: "Mustafa Kemal'in Samsun'a çıkışı" 1919 öncesi/sonrası ünite ayrımı resmî belgeye göre netleşmeli (MEB PDF gelince).

## Hepsi için ortak karar
- Kazanım kimliği ve belge sayfası (MEB PDF gelmedi) — `fabrika/konu/kaynak/MEB-ERISIM-NOTU.md`.
- Ücretsiz tam konu seçimi: şu an üç pilot **geçici** olarak ücretsiz tam konudur (`lib/konu-ucretsiz.js`); eğitmen/sahip hangi konunun ücretsiz olacağına karar verince bu dosya değişir (kayıt satırı eklenir).
- Onay: bu belge hiçbir konuyu onaylamaz; `egitmen_onayli` sayısı **0** kalır.
