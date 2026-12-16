# Resmî kaynak (MEB TTKB) kaynak notu — güncelleme 2026-12-16

**Durum: resmî belge OKUNDU, üç pilot EŞLENDİ — inceleme bekliyor.** Bu "birebir doğrulandı" değildir ve eğitmen onayı yerine geçmez (eğitmen onayı 0). Ayrıntı ve bölüm eşlemesi: `meb-eslesme.json`.

## Belge
- Dosya: `26164023_2026_yks.pdf` (sahibinin sohbete eklediği kopya), 581 sayfa, SHA-256 `f52502743b6372e5df7de42d741b02a0b18eec087eac785b50a1fe3dd4a6d536`.
- Kapak: "Ortak derslere ait kazanım ve açıklamalar", 2026'da TYT, AYT ve YDT sınavlarına esas. Hangi kazanımın hangi oturumda olduğu belgede yazmaz. Ders programı kapaklarında 2018 yazar. **Belgede 2027'ye dair ifade yok; 2027 kapsamı iddia edilmez** (`kaynakSurumu: 2026`, `guncelle2027: true` kalır).
- Kazanım numaraları (9.3.4.1, 2.1, 1.4) **belgenin kendi numaralarıdır**, sınav/ÖSYM kodu değil; taslaktaki `kazanimKimligi` alanına işlenmedi.
- **Sayfa numarası:** "PDF s." = dosyadaki sıra, "basılı s." = sayfanın altındaki rakam. Burada ikisi aynı çıktı (103, 104, 128) ama ayrı alanlarda tutulur.

## Pilot başına kayıt
| Pilot konu | Durum | Belgedeki kazanım (belge numarası) | PDF s. | Basılı s. | Kapsam sınırı (kendi cümlemizle) |
|---|---|---|---|---|---|
| Üslü sayılar (TYT Mat) | eşlendi · inceleme bekliyor (bölüm bölüm kapsam incelenecek) | Matematik 9. sınıf, 9.3.4.1 "Üslü ifadeleri içeren denklemleri çözer." | 128 | 128 | Üslü ifade kavramı, gerçek sayının tam sayı kuvveti, özellikleri. Köklü/rasyonel kuvvet ayrı kazanım (9.3.4.2). |
| Ses Olayları (TYT Türkçe) | belgede bulunamadı · inceleme bekliyor | **Bu belgede kazanım bulunamadı.** (YKS kapsamı dışı olduğu sonucu ÇIKARILMAZ.) | — | — | Türk Dili ve Edebiyatı s.4–50 tarandı; yalnız genel "Dil Bilgisi Konuları" satırları var. |
| Millî Mücadele · hazırlık | eşlendi · inceleme bekliyor (kısmi) | İnkılap Tarihi ve Atatürkçülük, 2. Ünite, **2.1** "Kuvay-ı Millîye hareketinin oluşumundan Büyük Millet Meclisinin açılışına kadar olan süreçte meydana gelen gelişmeleri açıklar." | 104 | 104 | İzmir işgali, Samsun, cemiyetler, Havza-Amasya genelgeleri, yerel kongreler, Erzurum-Sivas, Bristol-Harbord, Amasya Görüşmeleri, Misak-ı Millî. |
| (aynı pilot, AYRI referans) Mondros | ayrı kazanım | 1. Ünite, **1.4** "I. Dünya Savaşı’nın sonuçlarını Osmanlı Devleti ve Batılı devletler açısından değerlendirir." | 103 | 103 | Mondros Ateşkes Antlaşması ve uygulanması, tutumlar, işgaller, Paris Barış Konferansı. |

## Taslakla uyuşmayanlar (özet; ayrıntı json'da)
- **Üslü:** belge başlığı "üslü ifadeler ve denklemler"; sıfır/negatif üs, taban eşitleme, ortak çarpan adımları belgede açıkça yazılı değil (eğitmen yorumu).
- **Ses Olayları:** üç bölümün hiçbiri için karşılık yok.
- **Millî Mücadele:** uygulamadaki ders "tarih"; belgede içerik İnkılap Tarihi programında (Tarih programı PDF s.75–100'de Samsun/Amasya/Erzurum/Sivas geçmez). **Ders adı yalnız PDF başlığına bakılarak değiştirilmedi.** Havza, yerel kongreler, İzmir işgali, Kuvay-ı Millîye, Bristol-Harbord, Amasya Görüşmeleri ve Misak-ı Millî taslakta yok; taslağın "Misak-ı Millî başka kazanım" notu belgeyle çelişir (2.1'in parçası); taslaktaki tarihler belgede yok.

## Ne DEĞİŞMEDİ
Taslaklar `kazanimDurumu: kaynak_bekliyor`, `kazanimKimligi: null`, eğitmen onayı 0, durum `taslak` olarak kalır. `okundu: true` yalnızca PDF'in incelendiğini söyler, eğitmen onayı değildir. Eşlemenin taslağa işlenmesi (`meb-isle.mjs --yaz` + modül üretimi) ayrı ve açık bir adımdır; API'deki eşleme notu "henüz eğitmen tarafından doğrulanmadı" biçiminde güncellendi.

## Etiket kuralları
- "387" sayısı **soru bankası konu adı adayı**dır; resmî müfredat sayısı değildir (alt konu 0, kazanım 0).
