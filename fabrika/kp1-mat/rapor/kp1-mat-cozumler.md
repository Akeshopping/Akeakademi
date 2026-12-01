# kp1 · TYT Matematik · AYRINTILI ÇÖZÜMLER

**Taslak · öğrenciye yayımlanmadı · D1'e aktarılmadı.** Her çözümdeki sayılar kodla hesaplanmıştır; yanlış şıkların her biri adlandırılmış bir öğrenci hatasının sonucudur.

## Soru 1 · kp1-mat-001

Bir torbada 1'den 9'a kadar numaralandırılmış 9 özdeş kart vardır. Torbadan rastgele ve geri koymadan ard arda iki kart çekiliyor. Birinci kartın numarasının 3'ün katı olması ve ikinci kartın numarasının birinci kartın numarasından küçük olması olasılığı kaçtır?

**Doğru cevap:** D) 5/24

**Çözüm:**

1. Sıralı çiftlerin sayısı 9·8 = 72.
2. Birinci kart 3 ise ikinci kart 1 ya da 2 olabilir: 2 durum; 6 ise 5 durum; 9 ise 8 durum.
3. İstenen durum sayısı 2 + 5 + 8 = 15.
4. Olasılık = 15/72 = 5/24.

**Yanlış şıklar ve öğrenci hatası:**

| Şık | Değer | Kaynak hata |
|---|---|---|
| A | 1/8 | 'Küçük' yerine 'büyük' koşulunu saymak |
| B | 1/6 | İkinci kartın küçük olma olasılığını her zaman 1/2 sanmak (kartın sayısı değiştikçe seçenek sayısı da değişir) |
| C | 5/27 | Kartları geri koyarak çekilmiş gibi 9·9 = 81 sıralı çift almak |
| E | 5/12 | Paydada sıralı çift yerine sırasız çift sayısı C(9,2) = 36 almak |

## Soru 2 · kp1-mat-002

Rakamları birbirinden farklı olan ve yalnızca 1, 2, 3, 4, 5, 6 rakamları kullanılarak yazılabilen üç basamaklı doğal sayılardan kaç tanesi 4 ile tam bölünebilir?

**Doğru cevap:** A) 32

**Çözüm:**

1. Bir sayı, son iki basamağından oluşan sayı 4'ün katıysa 4'e bölünür.
2. Rakamları farklı ve 1–6 rakamlarından oluşan 4'ün katı çiftler: 12, 16, 24, 32, 36, 52, 56, 64 → 8 çift.
3. Her çift için yüzler basamağına kalan 4 rakamdan biri gelir: 8·4 = 32.

**Yanlış şıklar ve öğrenci hatası:**

| Şık | Değer | Kaynak hata |
|---|---|---|
| B | 36 | Son iki basamak olarak 44 gibi rakamı tekrarlı çifti de saymak |
| C | 40 | İlk basamağı seçerken yalnızca son basamaktaki rakamı dışlayıp ikinci basamaktakini unutmak (8·5) |
| D | 48 | Rakamların farklı olması koşulunu ilk basamak için uygulamamak (8·6) |
| E | 60 | 4'e bölünmeyi 'çift sayı olma' ile karıştırmak: son rakam çift ise 3·5·4 |

## Soru 3 · kp1-mat-003

Bir f fonksiyonu için f(x + 1) = 2·f(x) − 3 bağıntısı veriliyor. f(1) = 5 olduğuna göre f(4) kaçtır?

**Doğru cevap:** B) 19

**Çözüm:**

1. f(2) = 2·5 − 3 = 7.
2. f(3) = 2·7 − 3 = 11.
3. f(4) = 2·11 − 3 = 19.

**Yanlış şıklar ve öğrenci hatası:**

| Şık | Değer | Kaynak hata |
|---|---|---|
| A | 11 | Bir adım eksik uygulamak (f(3) değerini vermek); fonksiyonu doğrusal sanıp aynı farkla (+2) ilerlemek de aynı sonucu verir |
| C | 22 | Son adımda 3'ü çıkarmayı unutmak |
| D | 35 | Bir adım fazla uygulamak (f(5) değerini vermek) |
| E | 37 | −3'ü yalnız bir kez çıkarmak: 2³·5 − 3 |

## Soru 4 · kp1-mat-004

x ve y gerçek sayıları için |x − 3| = 5 ve |y + 2| = 4 olduğuna göre x·y çarpımının alabileceği farklı değerlerin toplamı kaçtır?

**Doğru cevap:** B) −24

**Çözüm:**

1. |x − 3| = 5 → x = 8 ya da x = −2; |y + 2| = 4 → y = 2 ya da y = −6.
2. Çarpımlar: 8·2 = 16, 8·(−6) = −48, (−2)·2 = −4, (−2)·(−6) = 12 (dördü de farklı).
3. Toplam: 16 − 48 − 4 + 12 = -24.

**Yanlış şıklar ve öğrenci hatası:**

| Şık | Değer | Kaynak hata |
|---|---|---|
| A | −32 | x için yalnız x = 8 değerini almak |
| C | 12 | y için yalnız y = 2 değerini almak |
| D | 24 | \|y + 2\| = 4 için y = −2 ± 4 yerine y = 2 ± 4 almak (işaret hatası): (8 − 2)(6 − 2) |
| E | 28 | Negatif çarpımları unutup yalnız pozitif olanları toplamak |

## Soru 5 · kp1-mat-005

Boyları 120 m ve 180 m olan iki tren, paralel raylarda zıt yönde birbirine doğru giderken karşılaşmalarından tamamen geçmelerine kadar 12 saniye geçiyor. Aynı yönde giderken ise hızlı olan tren yavaş olan treni tamamen 60 saniyede geçiyor. Buna göre yavaş trenin hızı saatte kaç kilometredir?

**Doğru cevap:** C) 36

**Çözüm:**

1. Her iki durumda alınan yol, iki trenin boyları toplamı olan 300 m'dir.
2. Zıt yönde: v₁ + v₂ = 300/12 = 25 m/s. Aynı yönde: v₁ − v₂ = 300/60 = 5 m/s.
3. v₁ = 15 m/s, v₂ = 10 m/s. Yavaş trenin hızı 10·3,6 = 36 km/sa.

**Yanlış şıklar ve öğrenci hatası:**

| Şık | Değer | Kaynak hata |
|---|---|---|
| A | 10 | Hızı m/s olarak bırakıp km/sa'ye çevirmemek |
| B | 18 | Hızlar farkını vermek |
| D | 54 | Yavaş yerine hızlı trenin hızını vermek |
| E | 90 | İki trenin hızları toplamını (zıt yön hızını) vermek |

## Soru 6 · kp1-mat-006

Bir işi A işçisi tek başına 20 günde, B işçisi tek başına 30 günde bitirebiliyor. İkisi birlikte çalışmaya başlıyor; bir süre sonra A işten ayrılıyor ve işin geri kalanını B tek başına 10 günde bitiriyor. Buna göre A işçisi kaç gün çalışmıştır?

**Doğru cevap:** A) 8

**Çözüm:**

1. A'nın hızı 1/20, B'nin hızı 1/30; birlikte 1/12 iş/gün.
2. B'nin son 10 günde yaptığı iş 10/30 = 1/3; birlikte yapılan iş 1 − 1/3 = 2/3.
3. A'nın çalıştığı süre: (2/3) ÷ (1/12) = 8 gün.

**Yanlış şıklar ve öğrenci hatası:**

| Şık | Değer | Kaynak hata |
|---|---|---|
| B | 10 | A'nın da B'nin kalan çalıştığı kadar (10 gün) çalıştığını sanmak |
| C | 12 | A ve B'nin işi birlikte bitirme süresini (12 gün) vermek |
| D | 40/3 | Birlikte yapılan işi yalnız A'nın hızına bölmek |
| E | 20 | Birlikte yapılan işi yalnız B'nin hızına bölmek |

## Soru 7 · kp1-mat-007

Sekiz öğrencinin bir sınavdan aldığı puanların aritmetik ortalaması 62'dir. En yüksek ve en düşük puanlar çıkarıldığında kalan altı puanın aritmetik ortalaması 60 olmaktadır. En yüksek puan, en düşük puandan 24 fazla olduğuna göre en düşük puan kaçtır?

**Doğru cevap:** A) 56

**Çözüm:**

1. Tüm puanların toplamı 8·62 = 496; ortadaki altı puanın toplamı 6·60 = 360.
2. İki ucun toplamı 496 − 360 = 136.
3. En düşük x ise en yüksek x + 24: 2x + 24 = 136 → x = 56.

**Yanlış şıklar ve öğrenci hatası:**

| Şık | Değer | Kaynak hata |
|---|---|---|
| B | 62 | Genel ortalamayı en düşük puan sanmak |
| C | 68 | İki ucun ortalamasını (en düşük puan sanmak) |
| D | 80 | En düşük yerine en yüksek puanı vermek |
| E | 112 | (Toplam − fark) değerini ikiye bölmeyi unutmak |

## Soru 8 · kp1-mat-008

A = {1, 2, 3, 4, 5, 6, 7, 8} kümesinin 4 elemanlı alt kümelerinden kaç tanesi 1 elemanını içerir, 8 elemanını içermez?

**Doğru cevap:** C) 20

**Çözüm:**

1. 1 mutlaka içeride, 8 mutlaka dışarıda; geriye {2, 3, 4, 5, 6, 7} kalan 6 eleman var.
2. Alt kümede 3 eleman daha gerekir: C(6,3) = 20.

**Yanlış şıklar ve öğrenci hatası:**

| Şık | Değer | Kaynak hata |
|---|---|---|
| A | 10 | Kalan eleman sayısını 5 sanmak (2 eleman daha dışlamak) |
| B | 15 | Kalan 6 elemandan 3 yerine 4 eleman seçmek |
| D | 35 | 8'i dışlama koşulunu dikkate almadan kalan 7 elemandan 3 seçmek |
| E | 56 | 1'in içerilmesini sayıp kalan 8 elemandan 3 seçmek |

## Soru 9 · kp1-mat-009

Birbirinden bağımsız çalışan üç cihazdan birincisi 1/2, ikincisi 2/3, üçüncüsü 3/4 olasılıkla çalışmaktadır. Bu cihazlardan en az ikisinin çalışma olasılığı kaçtır?

**Doğru cevap:** D) 17/24

**Çözüm:**

1. Üç cihaz için çalışma olasılıkları 1/2, 2/3, 3/4; çalışmama olasılıkları 1/2, 1/3, 1/4.
2. Üçü de çalışır: 1/4.
3. Tam ikisi çalışır: (1/2·2/3·1/4) + (1/2·1/3·3/4) + (1/2·2/3·3/4) = 1/12 + 1/8 + 1/4 = 11/24.
4. En az iki: 1/4 + 11/24 = 17/24.

**Yanlış şıklar ve öğrenci hatası:**

| Şık | Değer | Kaynak hata |
|---|---|---|
| A | 1/4 | Yalnız üç cihazın birden çalışma olasılığını vermek |
| B | 11/24 | 'En az iki' yerine yalnız 'tam iki cihaz çalışır' durumunu hesaplamak (üçünün de çalıştığı durumu unutmak) |
| C | 23/36 | Olasılıkların aritmetik ortalamasını almak |
| E | 23/24 | 'En az bir cihaz çalışır' olasılığını hesaplamak (1 − hiçbiri) |

## Soru 10 · kp1-mat-010

n bir pozitif tam sayıdır. 20^n sayısının 2^15 · 5^9 sayısına tam bölünebilmesi için n en az kaç olmalıdır?

**Doğru cevap:** C) 9

**Çözüm:**

1. 20^n = (2²·5)^n = 2^(2n)·5^n.
2. 2'nin üssü için 2n ≥ 15 → n ≥ 7,5 → n ≥ 8; 5'in üssü için n ≥ 9.
3. İki koşul birlikte sağlanmalı: n ≥ 9; en küçük n = 9.

**Yanlış şıklar ve öğrenci hatası:**

| Şık | Değer | Kaynak hata |
|---|---|---|
| A | 7 | Yalnız 2'nin üssünü dikkate alıp 7,5'i aşağı yuvarlamak |
| B | 8 | Yalnız 2'nin üssünü dikkate almak (7,5 yukarı yuvarlanır → 8) |
| D | 15 | Üslerden en büyüğünü (15) doğrudan n sanmak |
| E | 24 | İki üssü toplamak |

## Soru 11 · kp1-mat-011

Bir düzlemde 9 nokta verilmiştir. Bu noktalardan 4'ü aynı bir doğru üzerindedir ve bunun dışında hiçbir üç nokta doğrusal değildir. Köşeleri bu 9 noktadan seçilen kaç farklı üçgen çizilebilir?

**Doğru cevap:** E) 80

**Çözüm:**

1. 9 noktadan 3 nokta seçmenin yolu C(9,3) = 84.
2. Aynı doğru üzerindeki 4 noktadan seçilen üçlüler üçgen oluşturmaz: C(4,3) = 4.
3. Üçgen sayısı 84 − 4 = 80.
4. (Doğrulama: C(5,3) + 4·C(5,2) + C(4,2)·5 = 10 + 40 + 30 = 80.)

**Yanlış şıklar ve öğrenci hatası:**

| Şık | Değer | Kaynak hata |
|---|---|---|
| A | 40 | Yalnız iki köşesi doğrusal dışı, biri doğrusal noktalardan olan üçgenleri saymak: C(5,2)·4 |
| B | 50 | Üçgenleri durumlara ayırırken iki köşesi doğrusal noktalardan olanları unutmak: C(5,3) + 4·C(5,2) |
| C | 70 | Üç köşesi de doğrusal dışı olan üçgenleri (C(5,3)) saymayı unutmak |
| D | 78 | Doğrusal dörtlüden C(4,3) yerine C(4,2) = 6 çıkarmak |

## Soru 12 · kp1-mat-012

f(x) = x + 4, x < 1 ise ve f(x) = 3x − 2, x ≥ 1 ise biçiminde tanımlanan f fonksiyonu için f(f(x)) = 7 denklemini sağlayan x gerçek sayılarının toplamı kaçtır?

**Doğru cevap:** C) 2/3

**Çözüm:**

1. f(y) = 7 için: y < 1 ise y + 4 = 7 → y = 3 (koşula uymaz); y ≥ 1 ise 3y − 2 = 7 → y = 3 (uyar). Yani f(x) = 3 olmalı.
2. f(x) = 3: x < 1 ise x + 4 = 3 → x = −1 (uyar); x ≥ 1 ise 3x − 2 = 3 → x = 5/3 (uyar).
3. Toplam: −1 + 5/3 = 2/3.

**Yanlış şıklar ve öğrenci hatası:**

| Şık | Değer | Kaynak hata |
|---|---|---|
| A | −5/3 | Toplam yerine çarpımı vermek |
| B | −1 | Yalnız alt kolu (x < 1) kullanmak: x + 8 = 7 |
| D | 5/3 | Yalnız üst kolu (x ≥ 1) kullanmak: 9x − 8 = 7 |
| E | 11/3 | Ara değer y = 3'ü de x çözümlerine eklemek |

## Soru 13 · kp1-mat-013

x bir gerçek sayı olmak üzere |x − 3| + |x + 5| + |x − 9| ifadesinin alabileceği en küçük değer kaçtır?

**Doğru cevap:** B) 14

**Çözüm:**

1. Kritik noktalar −5, 3, 9. Toplam her aralıkta doğrusaldır; eğim x < −5'te −3, −5 < x < 3'te −1, 3 < x < 9'da +1, x > 9'da +3.
2. Eğim işaret değiştirdiği nokta x = 3'tür (ortadaki kritik nokta): |3 − 3| + |3 + 5| + |3 − 9| = 0 + 8 + 6 = 14.
3. Karşılaştırma: x = −5'te 22, x = 9'da 20; en küçük değer 14.

**Yanlış şıklar ve öğrenci hatası:**

| Şık | Değer | Kaynak hata |
|---|---|---|
| A | 8 | Yalnız ilk iki terimin en küçük değerini (8) almak, üçüncü terimi unutmak |
| C | 50/3 | x'i üç kritik noktanın aritmetik ortalaması (1/3) alıp değeri hesaplamak |
| D | 20 | En sağdaki kritik nokta x = 9'da en küçük değerin oluştuğunu sanmak |
| E | 22 | En soldaki kritik nokta x = −5'te en küçük değerin oluştuğunu sanmak |

## Soru 14 · kp1-mat-014

A ve B kentleri arasındaki yolu aynı sabit hızla giden otobüsler her iki kentten de 20 dakikada bir kalkıyor; bir otobüs bu yolu 3 saatte alıyor; seferler gün boyu kesintisiz sürüyor. İki kentten kalkışlar eş zamanlıdır: A'dan her otobüs kalktığında B'den de bir otobüs kalkıyor. A'dan hareket eden bir yolcu, yolculuğu boyunca B'den A'ya doğru gelen kaç otobüsle karşılaşır? (Kalkış ve varış kentlerindeki buluşmalar karşılaşma sayılmaz.)

**Doğru cevap:** D) 17

**Çözüm:**

1. Yolculuk 180 dakika sürer. B'den kalkış anı 20k dakika (yolcunun kalkışı t = 0) olan otobüs, yolcuyla t = 90 + 10k dakikada karşılaşır (iki araç birlikte 180 dakikalık yolu kat eder).
2. Karşılaşma yolculuk sırasında (0 < t < 180) olmalı: −9 < k < 9 → k = −8, −7, …, 8. Bu aralıkta otobüs de yoldadır.
3. k = ±9 değerlerinde karşılaşma terminalde (kalkış veya varış kentinde) olur ve sayılmaz. Toplam 17 otobüs.

**Yanlış şıklar ve öğrenci hatası:**

| Şık | Değer | Kaynak hata |
|---|---|---|
| A | 9 | Yalnız yolculuk süresince kalkan otobüsleri sayıp (180 ÷ 20) yolda zaten bulunanları unutmak |
| B | 10 | Yolculuk süresince kalkan 9 otobüse kalkış anındakini ekleyip (10) yolda zaten bulunanları yine unutmak |
| C | 16 | İki yandaki 8'er otobüsü sayıp tam karşılaşma anında kalkan otobüsü unutmak |
| E | 18 | Bir kentteki buluşmayı (terminalde) da karşılaşma saymak |

## Soru 15 · kp1-mat-015

Küçükten büyüğe a < b < c < d < e biçiminde sıralanan beş farklı pozitif tam sayının aritmetik ortalaması 12, medyanı 11 ve en büyüğü 20'dir. Buna göre en küçük sayı olan a en çok kaç olabilir?

**Doğru cevap:** C) 8

**Çözüm:**

1. Toplam 5·12 = 60; c = 11, e = 20 → a + b + d = 29.
2. Kısıtlar: a < b < 11, 11 < d < 20 (tam sayı), hepsi pozitif.
3. a'yı büyütmek için b = a + 1 alınır: 2a + 1 + d = 29 → d = 28 − 2a ve d ≥ 12 → a ≤ 8. a = 8, b = 9, d = 12 sağlar (8 < 9 < 11 < 12 < 20).
4. a = 9 ise b = 10 olur, d = 10 çıkar ve d > 11 koşulu bozulur. En büyük a = 8.

**Yanlış şıklar ve öğrenci hatası:**

| Şık | Değer | Kaynak hata |
|---|---|---|
| A | 5 | Toplamı 5·12 yerine medyanla 5·11 = 55 almak (ortalama–medyan karışıklığı) |
| B | 7 | Ayrık ve geçerli bir çözümü (a = 7) en büyük sanmak |
| D | 9 | d > 11 koşulunu unutup a = 9, b = 10 almak (d = 10 çıkar, medyandan küçük) |
| E | 10 | a'yı yalnız c = 11'den küçük olacak şekilde 10 sanmak |

## Soru 16 · kp1-mat-016

Bir okulda yalnız 9, 10, 11 ve 12. sınıflar bulunmaktadır ve okulda toplam 720 öğrenci vardır. Öğrencilerin sınıflara göre dağılımı gösteren daire grafiğinde 9. sınıfın merkez açısı 120°, 10. sınıfın merkez açısı 90°'dir. 11. sınıfta bulunan öğrenci sayısı 12. sınıftakinin 2 katı olduğuna göre 12. sınıftaki öğrenci sayısı kaçtır?

**Doğru cevap:** A) 100

**Çözüm:**

1. Okulda yalnız bu dört sınıf var; tam daire 360°: 11. ve 12. sınıfa kalan açı 360 − 120 − 90 = 150°.
2. 12. sınıfın açısı x ise 11. sınıfınki 2x: 3x = 150 → x = 50°.
3. 720 öğrenci 360°'ye karşılık gelir: 1° = 2 öğrenci. 12. sınıf 50·2 = 100 öğrenci.

**Yanlış şıklar ve öğrenci hatası:**

| Şık | Değer | Kaynak hata |
|---|---|---|
| B | 150 | Kalan açıyı iki sınıfa eşit (75°) bölmek |
| C | 180 | 10. sınıfın öğrenci sayısını vermek |
| D | 200 | 12. sınıf yerine 11. sınıfın öğrenci sayısını vermek |
| E | 300 | 11. ve 12. sınıfın toplamını (150°'ye karşılık gelen sayıyı) vermek |

## Soru 17 · kp1-mat-017

A, B ve C kümeleri için s(A) = 20, s(B) = 18, s(C) = 15, s(A ∩ B) = 6, s(B ∩ C) = 5, s(A ∩ C) = 4 ve s(A ∩ B ∩ C) = 2'dir. Buna göre bu kümelerden yalnız birine ait olan eleman sayısı kaçtır?

**Doğru cevap:** D) 29

**Çözüm:**

1. Yalnız A: 20 − 6 − 4 + 2 = 12; yalnız B: 18 − 6 − 5 + 2 = 9; yalnız C: 15 − 5 − 4 + 2 = 8.
2. Toplam: 12 + 9 + 8 = 29.
3. (Doğrulama: tam iki kümede 4 + 3 + 2 = 9, üçünde 2; birleşim 40.)

**Yanlış şıklar ve öğrenci hatası:**

| Şık | Değer | Kaynak hata |
|---|---|---|
| A | 9 | 'Tam iki kümede olanları' sayıp yalnız birde olanlarla karıştırmak |
| B | 15 | İkili kesişimlerin toplamını (6 + 5 + 4) vermek |
| C | 23 | İkili kesişimleri iki kez çıkarıp üçlü kesişimi eklememek |
| E | 40 | Yalnız bir kümedekiler yerine A ∪ B ∪ C'nin eleman sayısını vermek |

## Soru 18 · kp1-mat-018

1/(√1 + √2) + 1/(√2 + √3) + 1/(√3 + √4) + … + 1/(√15 + √16) toplamının değeri kaçtır?

**Doğru cevap:** A) 3

**Çözüm:**

1. 1/(√k + √(k+1)) = √(k+1) − √k (eşlenikle).
2. Terimler ardışık sadeleşir: (√2 − √1) + (√3 − √2) + … + (√16 − √15) = √16 − √1.
3. Toplam 4 − 1 = 3.

**Yanlış şıklar ve öğrenci hatası:**

| Şık | Değer | Kaynak hata |
|---|---|---|
| B | 4 | İlk terimin katkısı olan −√1'i unutup yalnız √16'yı almak |
| C | 5 | Eşlenik farkı yerine toplam alıp √16 + √1 bulmak |
| D | 15/2 | Her terimi 1/2 sanıp 15 terimi toplamak |
| E | 15 | Her terimi 1 sanıp terim sayısını vermek |

## Soru 19 · kp1-mat-019

1'den 40'a kadar (40 dahil) numaralandırılmış 40 özdeş karttan rastgele biri çekiliyor. Çekilen kartın numarasının 4'ün katı da 9'un katı da olmaması (ne 4'ün ne de 9'un katı olması) olasılığı kaçtır?

**Doğru cevap:** E) 27/40

**Çözüm:**

1. 4'ün katları: 10 tane; 9'un katları: 4 tane; her ikisinin de katı (36'nın katı): 1 tane.
2. 4'ün ya da 9'un katı olan: 10 + 4 − 1 = 13 tane.
3. İstenen: 27 tane; olasılık 27/40.

**Yanlış şıklar ve öğrenci hatası:**

| Şık | Değer | Kaynak hata |
|---|---|---|
| A | 1/40 | Yalnız hem 4'ün hem 9'un katı olan kartın (36) olasılığını vermek |
| B | 13/40 | Olasılık yerine 'en az birinin katı olma' olasılığını vermek |
| C | 7/20 | Birleşimi sayarken kesişimi çıkarmamak |
| D | 13/20 | Ortak eleman 36'yı iki kez çıkarmak (kesişimi eklememek) |

## Soru 20 · kp1-mat-020

Ayşe ve Burak'ın da aralarında bulunduğu 8 kişi bir sıraya diziliyor. Ayşe ile Burak'ın arasında tam olarak iki kişi bulunduğuna göre bu 8 kişi kaç farklı biçimde sıralanabilir?

**Doğru cevap:** D) 7200

**Çözüm:**

1. Ayşe ve Burak arasında 2 kişi varsa konumları arasındaki fark 3'tür: (1,4), (2,5), (3,6), (4,7), (5,8) → 5 konum çifti.
2. Her konum çiftinde Ayşe ile Burak 2 biçimde yer değiştirir.
3. Kalan 6 kişi kalan 6 yere 6! = 720 biçimde sıralanır.
4. Toplam 5·2·720 = 7200.

**Yanlış şıklar ve öğrenci hatası:**

| Şık | Değer | Kaynak hata |
|---|---|---|
| A | 10 | Yalnız konum çiftini ve yer değiştirmeyi sayıp kalan altı kişinin sıralanışını unutmak |
| B | 240 | Kalan altı kişiyi 6! yerine 4! ile sıralamak |
| C | 3600 | Ayşe ile Burak'ın kendi aralarındaki sırayı (2!) unutmak |
| E | 8640 | 'Arada iki kişi' yerine 'arada bir kişi' gibi konum çifti saymak (6 konum çifti) |

## Soru 21 · kp1-mat-021

f: R → R fonksiyonu her x gerçek sayısı için f(x) + 2·f(1 − x) = 3x + 1 eşitliğini sağladığına göre f(0) kaçtır?

**Doğru cevap:** E) 7/3

**Çözüm:**

1. x = 0 için f(0) + 2f(1) = 1; x = 1 için f(1) + 2f(0) = 4.
2. İkinci denklemden f(1) = 4 − 2f(0); birincide yerine yazılırsa f(0) + 8 − 4f(0) = 1 → f(0) = 7/3.
3. (Doğrulama: f(1) = −2/3.)

**Yanlış şıklar ve öğrenci hatası:**

| Şık | Değer | Kaynak hata |
|---|---|---|
| A | −7/3 | Denklem sistemini çözerken işaret hatası yapmak |
| B | −2/3 | Sorulan f(0) yerine f(1) değerini vermek |
| C | 1/3 | f(0) = f(1) sanıp x = 0 denkleminden 3·f(0) = 1 bulmak |
| D | 4/3 | f(0) = f(1) sanıp x = 1 denkleminden 3·f(0) = 4 bulmak |

## Soru 22 · kp1-mat-022

m bir tam sayı ve −7 < m < 12 olmak üzere |2x − m| < 7 eşitsizliğinin çözüm kümesinde tam olarak 7 tam sayı bulunduğuna göre m'nin alabileceği değerlerin toplamı kaçtır?

**Doğru cevap:** A) 18

**Çözüm:**

1. |2x − m| < 7 ⇔ (m − 7)/2 < x < (m + 7)/2; aralığın uzunluğu 7.
2. m tek ise uç noktalar tam sayıdır ve açık aralıkta 6 tam sayı bulunur; m çift ise uç noktalar yarım tam sayıdır ve 7 tam sayı bulunur.
3. Bu yüzden m çift olmalı: -6, -4, -2, 0, 2, 4, 6, 8, 10.
4. Toplam 18.

**Yanlış şıklar ve öğrenci hatası:**

| Şık | Değer | Kaynak hata |
|---|---|---|
| B | 24 | Alt sınıra yakın m = −6 değerini dışarıda bırakmak |
| C | 27 | Uç noktalar tam sayıyken (m tek) 7 çözüm bulunduğunu sanmak: tek m değerlerini toplamak |
| D | 30 | m < 12 koşulunu gözden kaçırıp m = 12'yi de eklemek |
| E | 45 | Çözüm sayısı koşulunu hiç kullanmayıp aralıktaki tüm m değerlerini toplamak |

## Soru 23 · kp1-mat-023

Bir işi A işçisi tek başına 6 günde, B işçisi tek başına 20 günde bitirebiliyor. İşe A başlıyor ve iki işçi, her gün yalnız biri çalışmak üzere sırayla çalışıyor: birinci gün A, ikinci gün B, üçüncü gün yine A ve bu böyle sürüyor. Buna göre iş kaçıncı gün biter?

**Doğru cevap:** E) 9

**Çözüm:**

1. A'nın günlük işi 1/6, B'nin 1/20. İki günlük tur: 1/6 + 1/20 = 13/60.
2. 4 tur (8 gün) sonunda 4·13/60 = 13/15 yapılır; kalan 2/15.
3. 9. gün A çalışır ve 1/6 ≥ 2/15 olduğundan iş 9. günde biter. (B ile başlansaydı 9. günde yalnız 1/20 yapılır ve iş 10. günde biterdi.)

**Yanlış şıklar ve öğrenci hatası:**

| Şık | Değer | Kaynak hata |
|---|---|---|
| A | 4 | Ortak çalışma süresi 60/13 ≈ 4,6 günü aşağı yuvarlayıp 4 gün sanmak |
| B | 5 | Ortak çalışma süresi 60/13 ≈ 4,6 günü yukarı yuvarlayıp gün sayısı sanmak |
| C | 6 | Yalnız A'nın tek başına bitirme süresini (6 gün) vermek |
| D | 8 | Yalnız tam turları (iki günlük) sayıp kalan işi unutmak |

## Soru 24 · kp1-mat-024

4^x − 5·2^(x+1) + 16 = 0 denkleminin gerçek kökleri x₁ ve x₂ olduğuna göre x₁ + x₂ toplamı kaçtır?

**Doğru cevap:** B) 4

**Çözüm:**

1. 2^(x+1) = 2·2^x; t = 2^x > 0 alınırsa t² − 10t + 16 = 0 → (t − 2)(t − 8) = 0 → t = 2 ya da t = 8.
2. 2^x = 2 → x = 1; 2^x = 8 → x = 3.
3. x₁ + x₂ = 4. (Doğrulama: 2^(x₁+x₂) = t₁·t₂ = 16 → x₁ + x₂ = 4.)

**Yanlış şıklar ve öğrenci hatası:**

| Şık | Değer | Kaynak hata |
|---|---|---|
| A | 3 | Kökler toplamı yerine çarpımını vermek |
| C | 8 | Yalnız büyük 2^x değerini (8) almak |
| D | 10 | 2^x değerlerinin toplamını (10) x kökleri toplamı sanmak |
| E | 16 | 2^x değerlerinin çarpımını (16) x kökleri toplamı sanmak |

## Soru 25 · kp1-mat-025

n pozitif tam sayı ve n < 100 olmak üzere √(12n) ifadesinin değeri bir tam sayı olacak şekilde kaç farklı n değeri vardır?

**Doğru cevap:** B) 5

**Çözüm:**

1. 12n = 4·3·n; tam kare olması için n = 3k² olmalıdır (k pozitif tam sayı).
2. 3k² < 100 → k² < 33,3 → k = 1, 2, 3, 4, 5 (n = 3, 12, 27, 48, 75).
3. k = 6 için n = 108 ≥ 100 olduğundan sayılmaz. Toplam 5 değer.

**Yanlış şıklar ve öğrenci hatası:**

| Şık | Değer | Kaynak hata |
|---|---|---|
| A | 2 | n = 12k² alıp yalnız 12 ve 48'i bulmak |
| C | 6 | Sınırı aşan n = 108 değerini de saymak (n < 100 koşulunu denetlememek) |
| D | 9 | √n'nin tam sayı olması gerektiğini sanıp n = k² (k = 1…9) saymak |
| E | 33 | n'nin 3'ün katı olmasının yeterli olduğunu sanmak |

