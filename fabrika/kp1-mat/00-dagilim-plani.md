# Kalite pilotu (kp1) · 25 TYT Matematik · konu ve beceri dağılımı PLANI

> **Bu plan soru üretilmeden ÖNCE yazıldı** (1 Aralık 2026, ilk sürüm). Kabul edilen son dağılım `rapor/` altındaki rapora yazılır; plandan sapma olursa orada gerekçesiyle belirtilir.
> Durum: taslak, öğrenciye yayımlanmadı. Amaç: 1000 soruya geçmeden önce üretim yöntemini sınamak.

## Kaynaklar (okunanlar)
- `fabrika/KURALLAR.md` (soru biçimi, kalite kuralları), `fabrika/lib.mjs`, `fabrika/dogrula.mjs`, `fabrika/mevcut_konular.json` (konu haritası), `fabrika/mevcut_ozet.json` (gömülü banka özeti), `docs/soru-bankasi-sema.md`, `docs/soru-bankasi-yazim.md`.
- Depoda `AGENTS.md` yok (aranıp bulunamadı); kurallar KURALLAR.md ve docs/ dosyalarından alındı.
- Mevcut matematik bankası (farklı soru, tekrarlar atılınca 267): `sorular/r01.json` (45), `pilot-100.json` (25), `ake-yks-02-200.json` (40), `mevcut_ozet.json` (40), ve PR #47/#46 dallarındaki `cikti/r02…r16` matematik soruları. Konu dağılımı: Sayılar 59, Problemler 75 (iki konu bankanın büyük kısmı); diğer konular 1–8 soru.
- Şema: `{ id, s, t, d, q, o[5], a, x, p? }`; `d` 1/2/3; sayısal şıklar artan sıralı; `t` konu adı `mevcut_konular.json` ile aynı.

## Seçilen konular (en az iki; bankanın az desteklediği, TYT kapsamındaki 10 konu)
Sayılar ve Problemler bankada zaten çok olduğu için bu pilotta **seçilmedi**; bankada az olan konulara yayıldı.

| Konu (`t`) | Bankada mevcut | Pilot (hedef) | Ölçülecek beceriler |
|---|---|---|---|
| Olasılık | 5 | 3 | koşullu sayma (sıralı çiftler), bağımsız olaylarda durum ayırma, tümleyen / kapsama-dışlama |
| Permütasyon ve Kombinasyon | 4 | 3 | koşul altında sayma (bölünebilme), aralarında sabit sayıda kişi olan sıralama, koşullu seçim (doğrusal noktalar) |
| Fonksiyonlar | 3 | 3 | özyinelemeli tanım, parçalı fonksiyonun bileşkesi, fonksiyonel denklemden denklem sistemi |
| Mutlak değer | 5 | 3 | parçalı denklem çözüp koşulu denetleme, parametreli eşitsizlik (tam sayı çözüm), değerlerin tüm durumlarını sayma |
| Hareket Problemleri | 4 | 2 | zıt/aynı yön ve boy toplamı, akıntı (iki yön verisinden hız bulma) |
| İş problemleri | 3 | 2 | kısmi çalışma süresi, açma-boşaltma ve araya giren değişiklik |
| Ortalama / Veri analizi | 4 | 3 | ortalamadan toplam, kısıtlı sıralı veri (medyan), frekans tablosu yorumu |
| Üslü sayılar | 8 | 2 | üslü denklem, üs özdeşliği (a^b=b^a) |
| Kümeler | 7 | 2 | üç kümede kapsama-dışlama, koşullu alt küme sayma |
| Köklü sayılar | 4 | 2 | iç içe kök açma, eşlenik ile sadeleştirme (teleskopik toplam) |

Toplam hedef: **25**. Çalışma bunun üzerinde **~28 taslak** yazar; kusurlu olanlar elenir (25'e tamamlamak için tutulmaz).

## Zorluk hedefi (etiketler öğrenci verisi olmadığından "adaydır")
- Hedef: yaklaşık 14 orta (d=2) + 11 zor adayı (d=3). Kolay (d=1) üretilmeyecek; bankada d=1 yok ve pilot orta/zor ölçümüne bakıyor.
- Zor adayı ölçütü: en az 3 ayrı durum/koşulun birlikte izlenmesi **ya da** doğrudan formülle çözülemeyen kurgu; sayı büyüklüğü tek başına zorluk sayılmaz.
- Kolay soruya "zor" etiketi verilmez; gerekçe soru bazında yazılır.

## Doğrulama yöntemi (soru yazımından ayrı)
- Yazım dosyası (JS) doğru şıkkı ve çeldiricileri formülle üretir. **Bağımsız doğrulama ayrı bir Python betiğidir** ve soru metninin PARAMETRELERİNDEN tam tarama / kesin kesir aritmetiği / ayrı yoldan hesapla sonucu bulur; yazım dosyasındaki formül yeniden çalıştırılmaz.
- Çeldiricilerin her biri, yazımda bir öğrenci hatasının KODLA hesaplanmış sonucudur; elle yazılmış sayı yoktur.
- Benzerlik: metin 3-gram Jaccard + sayıları maskeleyip kurgu iskeleti karşılaştırması; mevcut banka ve PR #47 dosyalarına karşı.
