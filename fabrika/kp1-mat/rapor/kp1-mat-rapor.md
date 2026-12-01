# kp1 · TYT Matematik · SORU BAZINDA RAPOR

**Taslak · öğrenciye yayımlanmadı · D1'e aktarılmadı.** Zorluk: öğrenci verisi olmadığından d=3 “zor adayı”, d=2 “orta”, d=1 “kolay adayı” olarak kaydedilmiştir; etiketler yazar değerlendirmesidir, öğretmen onayı bekler.

Benzerlik: 3-gram Jaccard (ham metin), sayıları maskeleyen iskelet Jaccard'ı ve içerik kelimeleri Jaccard'ı; karşılaştırılan havuz: mevcut matematik bankası + PR #47 çıktıları (tekil 319 soru). Eşik: metin ya da iskelet ≥ 0,60 ise elenir. Ham benzerlik kavram kopyalarını tek başına yakalamaz (H2 örneği: ham 0,409 ile eşik altı kaldı); bu yüzden konu bazlı el ile kavram taraması da yapıldı.

## Soru 1 · kp1-mat-001 (taslak O1)

- **Konu:** Olasılık
- **Ölçülen beceri:** sıralı çiftlerde koşullu sayma (geri koymadan çekiliş)
- **Kurgu:** numaralı kartlar; ilk kart 3'ün katı, ikinci kart ilkinden küçük
- **Zorluk:** d=2 (orta) — İki koşulun birlikte izlenmesi ve 'ikinci kart küçük' olma sayısının ilk karta göre değişmesi gerekir; ama tek aşamalı sayma olduğundan orta.
- **Doğru cevap (yazım):** D) 5/24
- **İkinci çözüm yöntemi (yazımdan bağımsız):** Python: 1–9 arası tüm sıralı (i, j), i≠j çiftlerinin tam taraması.
  - Bağımsız sonuç: **5/24** → işaretli cevapla aynı; not: 15/72
- **Benzerlik denetimi (en yakın 3):**
  - metin 0,322 · iskelet 0,346 · kelime 0,333 — banka:r01.json:f1-mat-035
  - metin 0,309 · iskelet 0,332 · kelime 0,259 — banka:mevcut_ozet(gömülü özet):None
  - metin 0,283 · iskelet 0,294 · kelime 0,139 — banka:pilot-100.json:AKE-YKS-PILOT-01-TYT-MAT-012
- **Kavram taraması:** Bankadaki geri koymadan çekilişler (f1-mat-035, PILOT-012) renk sayımıdır; burada ‘ikinci kart < birinci kart’ koşulu birinci kartın değerine bağlıdır. Kavram farklı.
- **Çeldirici hata kaynakları:** A) 1/8; B) 1/6; C) 5/27; E) 5/12 (ayrıntı: çözüm dosyası)

## Soru 2 · kp1-mat-002 (taslak P1)

- **Konu:** Permütasyon ve Kombinasyon
- **Ölçülen beceri:** bölünebilme koşuluyla rakam sayma
- **Kurgu:** 1–6 rakamlarıyla, rakamları farklı üç basamaklı sayılar; 4'e bölünebilme
- **Zorluk:** d=2 (orta) — 4'e bölünebilme için son iki basamak çiftleri bulunup ilk basamak seçilir; bilinen tek kalıp, koşullar ardışık uygulanır. Kalıp bilindiğinde rutin olduğundan orta. (İlk yazımda zor adayı etiketliydi; ‘şablon dışı içgörü veya birbirini etkileyen koşul’ ölçütüne uymadığı için düşürüldü.)
- **Doğru cevap (yazım):** A) 32
- **İkinci çözüm yöntemi (yazımdan bağımsız):** Python: 100–999 arası her sayının rakam kümesi, farklılık ve 4'e bölünebilme açısından taranması.
  - Bağımsız sonuç: **32** → işaretli cevapla aynı
- **Benzerlik denetimi (en yakın 3):**
  - metin 0,455 · iskelet 0,469 · kelime 0,429 — banka:r01.json:f1-mat-033
  - metin 0,319 · iskelet 0,364 · kelime 0,167 — banka:cikti/r02-zor60.json:z1-mat-020
  - metin 0,332 · iskelet 0,361 · kelime 0,263 — banka:cikti/r03-zor60.json:z2-mat-002
- **Kavram taraması:** f1-mat-033 (rakamları farklı çift sayılar, tek koşul) rakam sayma ailesindendir; burada 4'e bölünebilme için son iki basamak çiftleri bulunur. Mekanizma farklı.
- **Çeldirici hata kaynakları:** B) 36; C) 40; D) 48; E) 60 (ayrıntı: çözüm dosyası)

## Soru 3 · kp1-mat-003 (taslak F1)

- **Konu:** Fonksiyonlar
- **Ölçülen beceri:** özyinelemeli tanımı adım adım uygulamak
- **Kurgu:** f(x+1)=2f(x)−3, f(1)=5; f(4)
- **Zorluk:** d=1 (kolay adayı) — Üç ardışık mekanik adım; kavramsal içgörü ve tuzak yok, yalnızca adım sayısı hatası olası. Kolay. (İlk etiket orta; ölçüte göre kolay adayı.)
- **Doğru cevap (yazım):** B) 19
- **İkinci çözüm yöntemi (yazımdan bağımsız):** Python: özyinelemeyi döngüyle çalıştırma ve kapalı biçim f(n)=2^n+3 ile ayrı denetleme.
  - Bağımsız sonuç: **19** → işaretli cevapla aynı; not: kapalı biçim 2^4+3=19
- **Benzerlik denetimi (en yakın 3):**
  - metin 0,292 · iskelet 0,364 · kelime 0,000 — banka:r01.json:f1-mat-044
  - metin 0,265 · iskelet 0,324 · kelime 0,000 — banka:r01.json:f1-mat-001
  - metin 0,247 · iskelet 0,324 · kelime 0,000 — banka:r01.json:f1-mat-004
- **Kavram taraması:** f1-mat-044 (f(x+2)=3x−1, tek yerine koyma) ile aynı aile değil: burada üç adımlık özyineleme.
- **Çeldirici hata kaynakları:** A) 11; C) 22; D) 35; E) 37 (ayrıntı: çözüm dosyası)

## Soru 4 · kp1-mat-004 (taslak M3)

- **Konu:** Mutlak değer
- **Ölçülen beceri:** iki mutlak değer koşulundan tüm değer çiftlerini sayma
- **Kurgu:** |x−3|=5, |y+2|=4; x·y değerlerinin toplamı
- **Zorluk:** d=2 (orta) — Her değişkenin iki değerinin dört çarpımı da bulunmalı; işlem sayısı çok ama kavram tek, bu yüzden orta.
- **Doğru cevap (yazım):** B) −24
- **İkinci çözüm yöntemi (yazımdan bağımsız):** Python: x ve y için −50…50 tam sayı taraması; tüm geçerli çiftlerin çarpımlarının toplanması.
  - Bağımsız sonuç: **−24** → işaretli cevapla aynı; not: x=[-2, 8], y=[-6, 2], çarpımlar=[-48, -4, 12, 16]
- **Benzerlik denetimi (en yakın 3):**
  - metin 0,320 · iskelet 0,356 · kelime 0,125 — banka:cikti/r02-zor60.json:z1-mat-010
  - metin 0,299 · iskelet 0,325 · kelime 0,125 — banka:cikti/r07-tum-sorular.json:z6-mat-002
  - metin 0,305 · iskelet 0,323 · kelime 0,111 — banka:cikti/r02-zor60.json:z1-mat-018
- **Kavram taraması:** Bankada iki ayrı mutlak değerden çarpım değerleri toplamı yok.
- **Çeldirici hata kaynakları:** A) −32; C) 12; D) 24; E) 28 (ayrıntı: çözüm dosyası)

## Soru 5 · kp1-mat-005 (taslak H1)

- **Konu:** Hareket Problemleri
- **Ölçülen beceri:** zıt ve aynı yönde geçiş süresi ve boy toplamı
- **Kurgu:** iki tren; zıt yönde 12 s, aynı yönde 60 s; yavaş trenin hızı (km/sa)
- **Zorluk:** d=2 (orta) — Her iki durumda yol olarak boyların toplamı alınmalı, iki denklem birlikte çözülmeli ve m/s ↔ km/sa dönüşümü yapılmalı; yine de standart iki denklemli kurgu olduğundan orta.
- **Doğru cevap (yazım):** C) 36
- **İkinci çözüm yöntemi (yazımdan bağımsız):** Python: tam sayı m/s hız çiftlerinin taranması (0–200).
  - Bağımsız sonuç: **36** → işaretli cevapla aynı; not: çözümler=[(15, 10)]
- **Benzerlik denetimi (en yakın 3):**
  - metin 0,227 · iskelet 0,251 · kelime 0,105 — banka:cikti/r04-zor.json:z3-mat-019
  - metin 0,216 · iskelet 0,240 · kelime 0,121 — banka:r01.json:f1-mat-023
  - metin 0,220 · iskelet 0,239 · kelime 0,079 — banka:cikti/r02-zor60.json:z1-mat-022
- **Kavram taraması:** z1-mat-034 tek trenin köprüden geçişidir; burada iki tren zıt ve aynı yönde geçer, boylar toplamı kullanılır.
- **Çeldirici hata kaynakları:** A) 10; B) 18; D) 54; E) 90 (ayrıntı: çözüm dosyası)

## Soru 6 · kp1-mat-006 (taslak I1)

- **Konu:** İş problemleri
- **Ölçülen beceri:** kısmi çalışma süresi ve kalan işi ayrı hesaplama
- **Kurgu:** A 20 gün, B 30 gün; birlikte başlayıp A ayrılıyor, B kalan işi 10 günde bitiriyor
- **Zorluk:** d=2 (orta) — İşin iki aşamaya ayrılması ve ortak çalışma hızının kullanılması gerekir; orta.
- **Doğru cevap (yazım):** A) 8
- **İkinci çözüm yöntemi (yazımdan bağımsız):** Python: A'nın çalıştığı gün sayısının 1/10 adımla kesin kesir taraması.
  - Bağımsız sonuç: **8** → işaretli cevapla aynı
- **Benzerlik denetimi (en yakın 3):**
  - metin 0,398 · iskelet 0,446 · kelime 0,250 — banka:r01.json:f1-mat-025
  - metin 0,395 · iskelet 0,445 · kelime 0,320 — banka:cikti/r03-zor60.json:z2-mat-024
  - metin 0,382 · iskelet 0,416 · kelime 0,194 — banka:cikti/r04-zor.json:z3-mat-014
- **Kavram taraması:** f1-mat-025 yalnız birlikte çalışma süresidir; burada kısmi çalışma ve kalan iş var.
- **Çeldirici hata kaynakları:** B) 10; C) 12; D) 40/3; E) 20 (ayrıntı: çözüm dosyası)

## Soru 7 · kp1-mat-007 (taslak A1)

- **Konu:** Ortalama
- **Ölçülen beceri:** ortalamadan toplam bulup uç değerleri ayırmak
- **Kurgu:** 8 puan, ortalama 62; uçlar çıkınca ortalama 60; fark 24; en düşük puan
- **Zorluk:** d=2 (orta) — Toplamlardan iki ucun toplamı bulunup farkla birleştirilmeli; iki adım, orta.
- **Doğru cevap (yazım):** A) 56
- **İkinci çözüm yöntemi (yazımdan bağımsız):** Python: en düşük puanın 0–100 taranması; ortadaki altı puanın tümü 60 alınarak ortalama koşullarının denetlenmesi.
  - Bağımsız sonuç: **56** → işaretli cevapla aynı; not: çözümler=[56]
- **Benzerlik denetimi (en yakın 3):**
  - metin 0,278 · iskelet 0,320 · kelime 0,115 — banka:cikti/r02-zor60.json:z1-mat-026
  - metin 0,244 · iskelet 0,280 · kelime 0,065 — banka:pilot-100.json:AKE-YKS-PILOT-01-TYT-MAT-018
  - metin 0,234 · iskelet 0,273 · kelime 0,125 — banka:r01.json:f1-mat-039
- **Kavram taraması:** f1-mat-039 tek değer çıkarır; burada en büyük ve en küçük birlikte çıkar, aralarındaki fark verilir.
- **Çeldirici hata kaynakları:** B) 62; C) 68; D) 80; E) 112 (ayrıntı: çözüm dosyası)

## Soru 8 · kp1-mat-008 (taslak K2)

- **Konu:** Kümeler
- **Ölçülen beceri:** belirli elemanı içeren ve içermeyen alt kümeleri saymak
- **Kurgu:** A={1,…,8}; 4 elemanlı alt kümelerden 1'i içeren, 8'i içermeyenler
- **Zorluk:** d=1 (kolay adayı) — Bir eleman içeride, biri dışarıda; kalan elemanlardan seçim tek adım. Kolay. (İlk etiket orta; ölçüte göre kolay adayı.)
- **Doğru cevap (yazım):** C) 20
- **İkinci çözüm yöntemi (yazımdan bağımsız):** Python: 8 elemanlı kümenin 70 tane 4 elemanlı alt kümesinin tek tek incelenmesi.
  - Bağımsız sonuç: **20** → işaretli cevapla aynı
- **Benzerlik denetimi (en yakın 3):**
  - metin 0,268 · iskelet 0,344 · kelime 0,200 — banka:r01.json:f1-mat-042
  - metin 0,184 · iskelet 0,226 · kelime 0,077 — banka:cikti/r02-zor60.json:z1-mat-011
  - metin 0,181 · iskelet 0,224 · kelime 0,000 — banka:r01.json:f1-mat-007
- **Kavram taraması:** f1-mat-042 alt küme sayısından n bulur; burada belirli bir elemanı içeren ve bir elemanı dışlayan seçim sayılır.
- **Çeldirici hata kaynakları:** A) 10; B) 15; D) 35; E) 56 (ayrıntı: çözüm dosyası)

## Soru 9 · kp1-mat-009 (taslak O2)

- **Konu:** Olasılık
- **Ölçülen beceri:** bağımsız olaylarda 'en az iki' için durum ayırma
- **Kurgu:** üç cihaz farklı çalışma olasılıkları; en az ikisi çalışıyor
- **Zorluk:** d=2 (orta) — Üç bağımsız olayda dört durumun (tam iki için üç kol + üçü birden) çarpım toplamı; bilinen kalıp, içgörü gerekmez, yalnız dikkatli sayım. Orta. (İlk etiket zor adayıydı; ölçüte uymadığı için düşürüldü.)
- **Doğru cevap (yazım):** D) 17/24
- **İkinci çözüm yöntemi (yazımdan bağımsız):** Python: 2³ = 8 çalışma/çalışmama sonucunun kesin kesirlerle tam taraması.
  - Bağımsız sonuç: **17/24** → işaretli cevapla aynı
- **Benzerlik denetimi (en yakın 3):**
  - metin 0,163 · iskelet 0,186 · kelime 0,000 — banka:cikti/r06-tum-sorular.json:z5-mat-001
  - metin 0,174 · iskelet 0,176 · kelime 0,042 — banka:r01.json:f1-mat-035
  - metin 0,170 · iskelet 0,172 · kelime 0,038 — banka:mevcut_ozet(gömülü özet):None
- **Kavram taraması:** Bankada bağımsız cihazlar / ‘en az iki çalışır’ kurgusu yok.
- **Çeldirici hata kaynakları:** A) 1/4; B) 11/24; C) 23/36; E) 23/24 (ayrıntı: çözüm dosyası)

## Soru 10 · kp1-mat-010 (taslak U2)

- **Konu:** Üslü sayılar
- **Ölçülen beceri:** çarpanlara ayırıp iki üs koşulunu birlikte sağlamak (yukarı yuvarlama)
- **Kurgu:** 20^n sayısı 2^15·5^9 ile bölünebilir; en küçük n
- **Zorluk:** d=2 (orta) — İki ayrı üs koşulundan birinin tam sayı olmayan alt sınır vermesi (7,5) ve diğerinin baskın çıkması izlenmeli; orta.
- **Doğru cevap (yazım):** C) 9
- **İkinci çözüm yöntemi (yazımdan bağımsız):** Python: n = 1…40 için 20^n sayısının 2^15·5^9'a bölünebilirliğinin büyük tam sayıyla denetlenmesi.
  - Bağımsız sonuç: **9** → işaretli cevapla aynı; not: n≥9 hepsi bölünür=True
- **Benzerlik denetimi (en yakın 3):**
  - metin 0,260 · iskelet 0,301 · kelime 0,286 — banka:mevcut_ozet(gömülü özet):None
  - metin 0,254 · iskelet 0,289 · kelime 0,182 — banka:cikti/r02-zor60.json:z1-mat-011
  - metin 0,241 · iskelet 0,275 · kelime 0,222 — banka:cikti/r03-zor60.json:z2-mat-010
- **Kavram taraması:** Bankada üs bölünebilirlik koşulu (20^n, 2^15·5^9) yok.
- **Çeldirici hata kaynakları:** A) 7; B) 8; D) 15; E) 24 (ayrıntı: çözüm dosyası)

## Soru 11 · kp1-mat-011 (taslak P3)

- **Konu:** Permütasyon ve Kombinasyon
- **Ölçülen beceri:** koşullu seçimde doğrusal noktaları dışlama
- **Kurgu:** 9 nokta, 4'ü doğrusal; oluşan üçgen sayısı
- **Zorluk:** d=1 (kolay adayı) — Tek fikir: doğrusal üçlüler üçgen vermez, C(9,3) − C(4,3). Kolay. (İlk etiket orta; ölçüte göre kolay adayı.)
- **Doğru cevap (yazım):** E) 80
- **İkinci çözüm yöntemi (yazımdan bağımsız):** Python: koordinatlı 9 nokta kurulup 84 üçlünün alanının tek tek hesaplanması (varlık denetimi dahil).
  - Bağımsız sonuç: **80** → işaretli cevapla aynı; not: doğrusal üçlü sayısı=4, yalnız ilk 4 noktadan=True
- **Benzerlik denetimi (en yakın 3):**
  - metin 0,168 · iskelet 0,191 · kelime 0,053 — banka:ake-yks-02-200.json:AKE-YKS-02-MAT-GRF-009
  - metin 0,153 · iskelet 0,167 · kelime 0,045 — banka:pilot-100.json:AKE-YKS-PILOT-01-TYT-MAT-009
  - metin 0,150 · iskelet 0,165 · kelime 0,043 — banka:r01.json:f1-mat-031
- **Kavram taraması:** Bankada doğrusal noktalar dışlanarak üçgen sayısı yok.
- **Çeldirici hata kaynakları:** A) 40; B) 50; C) 70; D) 78 (ayrıntı: çözüm dosyası)

## Soru 12 · kp1-mat-012 (taslak F2)

- **Konu:** Fonksiyonlar
- **Ölçülen beceri:** parçalı fonksiyonun bileşkesi ve dal koşulu denetimi
- **Kurgu:** iki kollu f; f(f(x))=7 köklerinin toplamı
- **Zorluk:** d=3 (zor adayı) — İç ve dış fonksiyonda hangi kolun geçerli olduğu iki aşamada denetlenmeli; ara değerin (3) hangi kola düştüğü ve her iki iç değerin kendi koşulunu sağlaması gerekir.
- **Doğru cevap (yazım):** C) 2/3
- **İkinci çözüm yöntemi (yazımdan bağımsız):** Python: x değerlerinin ince ızgarada (1/6 adım) kesin kesirle taranması.
  - Bağımsız sonuç: **2/3** → işaretli cevapla aynı; not: ızgara kökleri=['-1', '5/3'], dört kol=['-1', '5/3'], eşit=True
- **Benzerlik denetimi (en yakın 3):**
  - metin 0,291 · iskelet 0,336 · kelime 0,333 — banka:mevcut_ozet(gömülü özet):None
  - metin 0,293 · iskelet 0,336 · kelime 0,333 — banka:mevcut_ozet(gömülü özet):None
  - metin 0,242 · iskelet 0,270 · kelime 0,273 — banka:cikti/r02-zor60.json:z1-mat-019
- **Kavram taraması:** Bankada parçalı fonksiyonun bileşkesi ve dal koşulu denetimi yok.
- **Çeldirici hata kaynakları:** A) −5/3; B) −1; D) 5/3; E) 11/3 (ayrıntı: çözüm dosyası)

## Soru 13 · kp1-mat-013 (taslak M4)

- **Konu:** Mutlak değer
- **Ölçülen beceri:** mutlak değerlerin toplamının en küçük değerini kritik noktaların konumuyla bulmak
- **Kurgu:** |x−3|+|x+5|+|x−9| en küçük değeri; ortadaki kritik noktada minimum
- **Zorluk:** d=2 (orta) — Üç terimli toplamda minimumun üç kritik noktanın ortancasında olduğu görülmeli; aralık aralık açmadan da, açarak da çözülebildiği için orta.
- **Doğru cevap (yazım):** B) 14
- **İkinci çözüm yöntemi (yazımdan bağımsız):** Python: x'in [−20, 20] aralığında 1/6 adımlı kesin kesir taraması ve her aralıkta doğrusal parçaların uç değerlerinin ayrı hesabı.
  - Bağımsız sonuç: **14** → işaretli cevapla aynı; not: kritik nokta uçları min=14, eşit=True
- **Benzerlik denetimi (en yakın 3):**
  - metin 0,342 · iskelet 0,396 · kelime 0,417 — banka:cikti/r04-zor.json:z3-mat-001
  - metin 0,287 · iskelet 0,309 · kelime 0,286 — banka:cikti/r02-zor60.json:z1-mat-010
  - metin 0,275 · iskelet 0,297 · kelime 0,308 — banka:cikti/r02-zor60.json:z1-mat-017
- **Kavram taraması:** Bankada üç terimli mutlak değer toplamının en küçük değeri yok.
- **Çeldirici hata kaynakları:** A) 8; C) 50/3; D) 20; E) 22 (ayrıntı: çözüm dosyası)

## Soru 14 · kp1-mat-014 (taslak H3)

- **Konu:** Hareket Problemleri
- **Ölçülen beceri:** periyodik kalkışlarda karşılaşma sayısını uç durumları dışlayarak saymak
- **Kurgu:** A–B hattında her 20 dakikada kalkan otobüsler; 3 saatlik yolculukta karşıdan gelenlerle karşılaşma sayısı (terminaller hariç)
- **Zorluk:** d=3 (zor adayı) — Karşılaşılan otobüslerin kalkış zamanı aralığı (−180, +180) dakika olarak kurulmalı, uç noktalar (terminalde buluşma) dışlanmalı ve aralıktaki 20'nin katları doğru sayılmalıdır; formül yok, uç durum denetimi gerekir.
- **Doğru cevap (yazım):** D) 17
- **İkinci çözüm yöntemi (yazımdan bağımsız):** Python: kalkış zamanı 20k dakika olan otobüsler için karşılaşma anının kesin kesirle bulunup 0 < an < 180 ve otobüsün yolda olma koşulunun denetlenmesi (k = −100…100).
  - Bağımsız sonuç: **17** → işaretli cevapla aynı; not: karşılaşma sayısı=17
- **Benzerlik denetimi (en yakın 3):**
  - metin 0,306 · iskelet 0,313 · kelime 0,092 — banka:cikti/r06-tum-sorular.json:z5-mat-004
  - metin 0,268 · iskelet 0,281 · kelime 0,059 — banka:cikti/r02-zor60.json:z1-mat-022
  - metin 0,249 · iskelet 0,265 · kelime 0,103 — banka:pilot-100.json:AKE-YKS-PILOT-01-TYT-MAT-009
- **Kavram taraması:** Bankada periyodik kalkışlı otobüsle karşılaşma sayımı yok; z5-mat-004 (A'dan karşılaşma noktası) farklı kavramdır.
- **Çeldirici hata kaynakları:** A) 9; B) 10; C) 16; E) 18 (ayrıntı: çözüm dosyası)

## Soru 15 · kp1-mat-015 (taslak A2)

- **Konu:** Ortalama
- **Ölçülen beceri:** ortalama, medyan ve sıralama kısıtlarını birlikte kullanarak uç değer bulmak
- **Kurgu:** farklı 5 pozitif tam sayı; ortalama 12, medyan 11, en büyük 20; en küçük sayı en çok
- **Zorluk:** d=3 (zor adayı) — Ortalama toplam kısıtı, medyan ve farklı pozitif tam sayı koşulları ile sıra kısıtları (b<11<d<20) birlikte yönetilmeli; en büyük a'yı bulmak için diğerlerinin sınırları ayarlanmalı.
- **Doğru cevap (yazım):** C) 8
- **İkinci çözüm yöntemi (yazımdan bağımsız):** Python: a<b<c<d<e sıralı tüm tam sayı beşlilerinin (e=20, c=11, toplam 60) taranması.
  - Bağımsız sonuç: **8** → işaretli cevapla aynı; not: çözüm sayısı=27; max a=8
- **Benzerlik denetimi (en yakın 3):**
  - metin 0,443 · iskelet 0,469 · kelime 0,273 — banka:cikti/r04-zor.json:z3-mat-020
  - metin 0,342 · iskelet 0,361 · kelime 0,250 — banka:cikti/r02-zor60.json:z1-mat-026
  - metin 0,249 · iskelet 0,265 · kelime 0,150 — banka:cikti/r03-zor60.json:z2-mat-007
- **Kavram taraması:** z3-mat-020 (ort. 12, medyan 10, mod 8, e'nin en küçüğü) aynı beş sayı ailesindendir; kısıtlar (farklı sayılar, en büyük 20 verilmiş) ve sorulan nicelik (a'nın en büyüğü) farklıdır.
- **Çeldirici hata kaynakları:** A) 5; B) 7; D) 9; E) 10 (ayrıntı: çözüm dosyası)

## Soru 16 · kp1-mat-016 (taslak V1)

- **Konu:** Veri analizi
- **Ölçülen beceri:** daire grafiğinin merkez açılarından sayıya geçmek
- **Kurgu:** 720 öğrenci; 9. sınıf 120°, 10. sınıf 90°; 11. sınıf 12. sınıfın 2 katı; 12. sınıf sayısı
- **Zorluk:** d=1 (kolay adayı) — Açıdan öğrenci sayısına geçiş ve oranla paylaştırma; üç basit adım. Kolay. (İlk etiket orta; ölçüte göre kolay adayı.)
- **Doğru cevap (yazım):** A) 100
- **İkinci çözüm yöntemi (yazımdan bağımsız):** Python: 12. sınıfın merkez açısının 0–150 tam sayı taraması.
  - Bağımsız sonuç: **100** → işaretli cevapla aynı; not: açı=[50]
- **Benzerlik denetimi (en yakın 3):**
  - metin 0,245 · iskelet 0,269 · kelime 0,081 — banka:ake-yks-02-200.json:AKE-YKS-02-MAT-GRF-006
  - metin 0,209 · iskelet 0,260 · kelime 0,100 — banka:cikti/r03-zor60.json:z2-mat-032
  - metin 0,192 · iskelet 0,232 · kelime 0,056 — banka:pilot-100.json:AKE-YKS-PILOT-01-TYT-MAT-011
- **Kavram taraması:** AKE-YKS-02-MAT-GRF-007/010 iki ayrı daire grafiğini karşılaştırır; burada tek grafik, merkez açı ve oran.
- **Çeldirici hata kaynakları:** B) 150; C) 180; D) 200; E) 300 (ayrıntı: çözüm dosyası)

## Soru 17 · kp1-mat-017 (taslak K1)

- **Konu:** Kümeler
- **Ölçülen beceri:** üç kümede kapsama-dışlama ve yalnız-bir-kümede sayısı
- **Kurgu:** s(A)=20, s(B)=18, s(C)=15; ikili ve üçlü kesişimler; yalnız bir kümede olanlar
- **Zorluk:** d=2 (orta) — Üç kümede yedi bölgenin standart Venn çözümü; bilinen kalıp, işlem sayısı çok ama içgörü yok. Orta. (İlk etiket zor adayıydı; düşürüldü.)
- **Doğru cevap (yazım):** D) 29
- **İkinci çözüm yöntemi (yazımdan bağımsız):** Python: yedi bölge büyüklüklerinin tam taraması (yalnız A, yalnız B, yalnız C, AB, BC, AC, ABC) ve verilen yedi sayıyla tutarlılık denetimi.
  - Bağımsız sonuç: **29** → işaretli cevapla aynı; not: çözüm sayısı=1: [(12, 9, 8, 4, 3, 2, 2)]
- **Benzerlik denetimi (en yakın 3):**
  - metin 0,346 · iskelet 0,400 · kelime 0,222 — banka:r01.json:f1-mat-042
  - metin 0,180 · iskelet 0,260 · kelime 0,000 — banka:r01.json:f1-mat-040
  - metin 0,226 · iskelet 0,258 · kelime 0,000 — banka:cikti/r02-zor60.json:z1-mat-018
- **Kavram taraması:** Bankada üç kümede ‘yalnız birine ait’ sayısı yok (f1-mat-040 iki küme birleşimidir).
- **Çeldirici hata kaynakları:** A) 9; B) 15; C) 23; E) 40 (ayrıntı: çözüm dosyası)

## Soru 18 · kp1-mat-018 (taslak R2)

- **Konu:** Köklü sayılar
- **Ölçülen beceri:** eşlenikle sadeleştirilen terimlerin teleskopik toplamı
- **Kurgu:** 1/(√1+√2)+…+1/(√15+√16)
- **Zorluk:** d=2 (orta) — Eşlenikle sadeleştirip teleskopik toplama bağlama tek bilinen hile; hile görüldüğünde bir adımda çözülür. Orta. (İlk etiket zor adayıydı; tek şablon-hile olduğu için düşürüldü.)
- **Doğru cevap (yazım):** A) 3
- **İkinci çözüm yöntemi (yazımdan bağımsız):** Python: 50 basamaklı ondalık aritmetikle 15 terimin sayısal toplamı ve kesin değerle karşılaştırma.
  - Bağımsız sonuç: **3** → işaretli cevapla aynı; not: toplam=3.00000000000000000000000000000000000000000000000000000000000
- **Benzerlik denetimi (en yakın 3):**
  - metin 0,350 · iskelet 0,462 · kelime 0,333 — banka:cikti/r04-zor.json:z3-mat-011
  - metin 0,227 · iskelet 0,310 · kelime 0,000 — banka:mevcut_ozet(gömülü özet):None
  - metin 0,227 · iskelet 0,286 · kelime 0,000 — banka:r01.json:f1-mat-044
- **Kavram taraması:** Bankada eşlenikle teleskopik toplam yok.
- **Çeldirici hata kaynakları:** B) 4; C) 5; D) 15/2; E) 15 (ayrıntı: çözüm dosyası)

## Soru 19 · kp1-mat-019 (taslak O3)

- **Konu:** Olasılık
- **Ölçülen beceri:** kapsama-dışlama ile tümleyen olasılığı
- **Kurgu:** 1–40 kartlar; 4'ün katı ya da 9'un katı olmama
- **Zorluk:** d=2 (orta) — Ortak elemanın (36) iki kez sayılmaması gerekir; ancak tek adımlı kapsama-dışlama olduğundan orta.
- **Doğru cevap (yazım):** E) 27/40
- **İkinci çözüm yöntemi (yazımdan bağımsız):** Python: 1–40 sayılarının tek tek taranması.
  - Bağımsız sonuç: **27/40** → işaretli cevapla aynı
- **Benzerlik denetimi (en yakın 3):**
  - metin 0,232 · iskelet 0,244 · kelime 0,129 — banka:pilot-100.json:AKE-YKS-PILOT-01-TYT-MAT-012
  - metin 0,191 · iskelet 0,212 · kelime 0,083 — banka:r01.json:f1-mat-035
  - metin 0,187 · iskelet 0,207 · kelime 0,077 — banka:mevcut_ozet(gömülü özet):None
- **Kavram taraması:** Bankada kapsama–dışlamalı tümleyen olasılığı yok; en yakın olasılık soruları zar toplamı ve renk sayımıdır.
- **Çeldirici hata kaynakları:** A) 1/40; B) 13/40; C) 7/20; D) 13/20 (ayrıntı: çözüm dosyası)

## Soru 20 · kp1-mat-020 (taslak P2)

- **Konu:** Permütasyon ve Kombinasyon
- **Ölçülen beceri:** aralarında sabit sayıda kişi bulunan sıralama
- **Kurgu:** 8 kişi bir sıra; Ayşe ile Burak arasında tam iki kişi
- **Zorluk:** d=2 (orta) — Aradaki kişi sayısı sabit sıralama için bilinen kalıp: konum çifti × yer değiştirme × kalanların sıralanışı. Orta. (İlk etiket zor adayıydı; düşürüldü.)
- **Doğru cevap (yazım):** D) 7200
- **İkinci çözüm yöntemi (yazımdan bağımsız):** Python: 8 kişinin 40.320 permütasyonunun tamamının taranması.
  - Bağımsız sonuç: **7200** → işaretli cevapla aynı
- **Benzerlik denetimi (en yakın 3):**
  - metin 0,497 · iskelet 0,527 · kelime 0,316 — banka:mevcut_ozet(gömülü özet):None
  - metin 0,231 · iskelet 0,246 · kelime 0,071 — banka:ake-yks-02-200.json:AKE-YKS-02-MAT-ABC-001
  - metin 0,225 · iskelet 0,225 · kelime 0,056 — banka:pilot-100.json:AKE-YKS-PILOT-01-TYT-MAT-013
- **Kavram taraması:** Özet bankadaki ‘5 kişi yan yana’ ve PILOT-013 sıralama kısıtlarından farklı: aradaki kişi sayısı sabit, konum çifti sayılır.
- **Çeldirici hata kaynakları:** A) 10; B) 240; C) 3600; E) 8640 (ayrıntı: çözüm dosyası)

## Soru 21 · kp1-mat-021 (taslak F3)

- **Konu:** Fonksiyonlar
- **Ölçülen beceri:** fonksiyonel denklemden denklem sistemi kurmak
- **Kurgu:** f(x)+2f(1−x)=3x+1; f(0)
- **Zorluk:** d=2 (orta) — x yerine 1−x yazma hilesi tek bilinen kalıptır; iki denklemli sistem kurulur. Orta. (İlk etiket zor adayıydı; tek hile olduğu için düşürüldü.)
- **Doğru cevap (yazım):** E) 7/3
- **İkinci çözüm yöntemi (yazımdan bağımsız):** Python: f(x) = 7/3 − 3x kapalı biçiminin birçok x değerinde denklemi sağladığının kesin kesirle denetlenmesi ve (f(0), f(1)) ikilisinin ızgara taraması.
  - Bağımsız sonuç: **7/3** → işaretli cevapla aynı; not: fonksiyon her x için sağlıyor=True; ızgara çözümleri=[('7/3', '-2/3')]
- **Benzerlik denetimi (en yakın 3):**
  - metin 0,193 · iskelet 0,258 · kelime 0,200 — banka:r01.json:f1-mat-002
  - metin 0,175 · iskelet 0,219 · kelime 0,000 — banka:cikti/r02-zor60.json:z1-mat-004
  - metin 0,167 · iskelet 0,216 · kelime 0,000 — banka:mevcut_ozet(gömülü özet):None
- **Kavram taraması:** Bankada f(x) ve f(1−x) içeren fonksiyonel denklem sistemi yok.
- **Çeldirici hata kaynakları:** A) −7/3; B) −2/3; C) 1/3; D) 4/3 (ayrıntı: çözüm dosyası)

## Soru 22 · kp1-mat-022 (taslak M2)

- **Konu:** Mutlak değer
- **Ölçülen beceri:** parametreli eşitsizlikte tam sayı çözüm sayısı ve uç noktaların tam sayı olması
- **Kurgu:** |2x−m|<7 ve tam 7 tam sayı çözüm; m çift değerleri
- **Zorluk:** d=3 (zor adayı) — Açık aralığın uç noktalarının tam sayı olup olmamasına göre çözüm sayısının değiştiği fark edilmeli (m tek ise 6, m çift ise 7 tam sayı); koşulu sağlayan m değerleri sayılmalı.
- **Doğru cevap (yazım):** A) 18
- **İkinci çözüm yöntemi (yazımdan bağımsız):** Python: −7 < m < 12 aralığındaki her tam sayı m için tam sayı çözümlerin tek tek sayılması.
  - Bağımsız sonuç: **18** → işaretli cevapla aynı; not: m=[-6, -4, -2, 0, 2, 4, 6, 8, 10]; tek m için sayılar=[6]
- **Benzerlik denetimi (en yakın 3):**
  - metin 0,321 · iskelet 0,346 · kelime 0,176 — banka:cikti/r02-zor60.json:z1-mat-017
  - metin 0,276 · iskelet 0,319 · kelime 0,167 — banka:cikti/r02-zor60.json:z1-mat-010
  - metin 0,262 · iskelet 0,283 · kelime 0,176 — banka:cikti/r04-zor.json:z3-mat-001
- **Kavram taraması:** PILOT-017 (tam sayı x, uzaklık koşulu) tam sayı çözüm sayma ailesindendir; burada parametreli |2x−m|<7 ve çözüm sayısı koşulundan m bulunur. Kurgu farklı.
- **Çeldirici hata kaynakları:** B) 24; C) 27; D) 30; E) 45 (ayrıntı: çözüm dosyası)

## Soru 23 · kp1-mat-023 (taslak I3)

- **Konu:** İş problemleri
- **Ölçülen beceri:** dönüşümlü çalışmada tam turları ve son günün kısmi katkısını ayırmak
- **Kurgu:** A 6 gün, B 20 gün; günlük dönüşümlü (A, B, A, …); işin biteceği gün
- **Zorluk:** d=3 (zor adayı) — Günlük iki günlük tur hızı, kalan işin hangi işçiye düştüğü ve son günde işin yalnız bir kısmının yapılması birlikte izlenmeli; sıra değişince sonuç değişir (A önce 9, B önce 10).
- **Doğru cevap (yazım):** E) 9
- **İkinci çözüm yöntemi (yazımdan bağımsız):** Python: gün gün kesin kesir simülasyonu; A önce ve B önce sonuçlarının ayrı hesaplanması.
  - Bağımsız sonuç: **9** → işaretli cevapla aynı; not: A önce=9, B önce=10
- **Benzerlik denetimi (en yakın 3):**
  - metin 0,285 · iskelet 0,311 · kelime 0,077 — banka:r01.json:f1-mat-026
  - metin 0,271 · iskelet 0,289 · kelime 0,111 — banka:cikti/r04-zor.json:z3-mat-014
  - metin 0,275 · iskelet 0,286 · kelime 0,120 — banka:r01.json:f1-mat-025
- **Kavram taraması:** Bankada dönüşümlü (günlük sırayla) çalışma yok; havuz soruları (z1-mat-031, z2-mat-029, z3-mat-012) farklı kurgu.
- **Çeldirici hata kaynakları:** A) 4; B) 5; C) 6; D) 8 (ayrıntı: çözüm dosyası)

## Soru 24 · kp1-mat-024 (taslak U3)

- **Konu:** Üslü sayılar
- **Ölçülen beceri:** üslü denklemi 2^x cinsinden ikinci dereceye indirip kök toplamını bulmak
- **Kurgu:** 4^x − 5·2^(x+1) + 16 = 0; köklerin toplamı
- **Zorluk:** d=2 (orta) — 2^(x+1) = 2·2^x yazımı, değişken değiştirme, ikinci derece çözümü ve t değerlerinden x'e dönüş gerekir; bilinen tek kalıp olduğundan orta.
- **Doğru cevap (yazım):** B) 4
- **İkinci çözüm yöntemi (yazımdan bağımsız):** Python: x tam sayı taraması + t² − 10t + 16 ayırtacı (kesin) ile kök sayısının üst sınırı denetimi; Vieta ile 2^(x₁+x₂) = 16.
  - Bağımsız sonuç: **4** → işaretli cevapla aynı; not: kökler=[1, 3], ayırtaç=36>0 ve iki kök bulundu → en fazla iki kök, eksik yok
- **Benzerlik denetimi (en yakın 3):**
  - metin 0,400 · iskelet 0,477 · kelime 0,167 — banka:r01.json:f1-mat-037
  - metin 0,402 · iskelet 0,432 · kelime 0,167 — banka:mevcut_ozet(gömülü özet):None
  - metin 0,371 · iskelet 0,400 · kelime 0,333 — banka:r01.json:f1-mat-038
- **Kavram taraması:** Bankadaki üslü denklemler ortak çarpan kalıbıdır (f1-mat-001/004, 2^(x+1)+2^x=48); burada değişken değiştirme ve ikinci derece denklem.
- **Çeldirici hata kaynakları:** A) 3; C) 8; D) 10; E) 16 (ayrıntı: çözüm dosyası)

## Soru 25 · kp1-mat-025 (taslak R3)

- **Konu:** Köklü sayılar
- **Ölçülen beceri:** kök içini tam kare yapan çarpan yapısını bulup sınır içinde saymak
- **Kurgu:** √(12n) tam sayı olan 100'den küçük n sayısı; n = 3k²
- **Zorluk:** d=2 (orta) — 12n'nin tam kare olması için n'nin 3·(tam kare) olması gerektiği çıkarılmalı ve sınır değer sayılmalı; tek ilişki, orta.
- **Doğru cevap (yazım):** B) 5
- **İkinci çözüm yöntemi (yazımdan bağımsız):** Python: n = 1…99 için 12n'nin tam kare olup olmadığının tek tek denetimi.
  - Bağımsız sonuç: **5** → işaretli cevapla aynı; not: n=[3, 12, 27, 48, 75]
- **Benzerlik denetimi (en yakın 3):**
  - metin 0,361 · iskelet 0,396 · kelime 0,417 — banka:cikti/r04-zor.json:z3-mat-002
  - metin 0,302 · iskelet 0,346 · kelime 0,167 — banka:cikti/r03-zor60.json:z2-mat-008
  - metin 0,329 · iskelet 0,340 · kelime 0,417 — banka:cikti/r03-zor60.json:z2-mat-011
- **Kavram taraması:** Bankada kök içi tam kare koşulundan sayma yok.
- **Çeldirici hata kaynakları:** A) 2; C) 6; D) 9; E) 33 (ayrıntı: çözüm dosyası)

