# Eğitmen onay listesi — ake-mat-200 etiketleri (12 soru)

Durum: **hiçbir etiket için eğitmen kararı YOKTUR.** Site ve uygulama bu soruları "eğitmen onaylı" diye göstermez ve göstermemelidir. Kararlar bu form doldurulana kadar *geçici* kabul edilir.

Karar geri alma: yalnız `s` (mat/amat) ve `t` (konu) alanı değişir; metin, şık, cevap ve çözüm değişmez. Resmî ÖSYM/MEB kazanım listesiyle karşılaştırma yapılmadı.

## Bölüm 1 — Orta güvenli 5 YKS sorusu

### AKE-MAT-200-YKS-001
- **Dalda verilen etiket:** TYT Matematik · Bölme ve bölünebilme
- **Verilen etiket:** TYT · Bölme ve bölünebilme — Asal çarpanlı bölen toplamı. Alternatif: AYT değil; karar "TYT mi, yoksa bölen-toplamı formülü nedeniyle ileri düzey mi" sorusu.
- **Eğitmen kararı:** ☐ Mevcut doğru  ☐ Önerilen doğru  ☐ Başka: ____________  İmza/tarih: ________

**Soru:** n pozitif tam sayısı için T(n), "n sayısının tüm pozitif tam sayı bölenlerinin toplamı" olarak tanımlanıyor.  
p ve q birbirinden farklı iki asal sayı olmak üzere, A = p^{2} · q biçimindeki bir doğal sayı için:
* T(A) sayısı tek sayıdır.
* T(A) sayısı 9'a tam bölünmektedir.
* A < 800

**Buna göre, bu koşulları sağlayan tüm A sayılarının toplamı kaçtır?**

- A) 436
- B) 820
- C) 1158
- D) 1280
- E) 1536

**Cevap anahtarı:** C

**Çözüm:** A = p^{2} · q (p ≠ q asal) sayısının pozitif bölenleri toplamı:

T(A) = (1 + p + p^{2})(1 + q)

• p(p+1) her tam sayı için çift olduğundan 1 + p + p^{2} = 1 + p(p+1) daima **tek**tir.
• T(A) tek olduğundan 1 + q da tek olmalıdır; yani q çift asal olmak zorundadır ⟹ q = 2 (p ≠ 2).
• Bu durumda T(A) = 3(1 + p + p^{2}) olur. 9 ∣ T(A) olması için 3 ∣ (1 + p + p^{2}) gereklidir.
• Mod 3'te incelersek yalnızca p ≡ 1 (mod 3) asal sayıları koşulu sağlar (1 + 1 + 1 = 3 ≡ 0 (mod 3)).
• A = 2p^{2} < 800 ⟹ p^{2} < 400 ⟹ p < 20.
• 20'den küçük ve 3'e bölümünden kalan 1 olan asallar: 7, 13, 19.
• A değerleri: 2· 7^{2} = 98, 2· 13^{2} = 338, 2· 19^{2} = 722.
• Toplam: 98 + 338 + 722 = **1158**.

---

### AKE-MAT-200-YKS-003
- **Dalda verilen etiket:** AYT Matematik · Üstel fonksiyon
- **Verilen etiket:** AYT · Üstel fonksiyon — Gerçel üslü 2^x, 4^y; üstel fonksiyonun birebirliği. Alternatif: TYT · Üslü sayılar.
- **Eğitmen kararı:** ☐ Mevcut doğru  ☐ Önerilen doğru  ☐ Başka: ____________  İmza/tarih: ________

**Soru:** x ve y gerçel sayıları için

2^{x} + 2^{-x} = 3    ve    4^{y} + 4^{-y} = 47

eşitlikleri sağlanmaktadır.

**Buna göre, 2^{x+y} + 2^{-(x+y)} ifadesinin alabileceği farklı değerlerin toplamı kaçtır?**

- A) 15
- B) 18
- C) 19
- D) 21
- E) 24

**Cevap anahtarı:** D

**Çözüm:** • a = 2^{x} > 0 ve b = 2^{y} > 0 diyelim. a + 1/a = 3 ve b^{2} + 1/b^{2} = 47 ⟹ (b + 1/b)^{2} = 49 ⟹ b + 1/b = 7.
• Dikkat edilirse 2^{x} + 2^{-x} = 3 ⟹ 4^{x} + 4^{-x} = 7 ⟹ 16^{x} + 16^{-x} = 47, yani 4^{2x} + 4^{-2x} = 47 = 4^{y} + 4^{-y}. Buradan y = 2x veya y = -2x olabilir!
• y = 2x ise: 2^{3x} + 2^{-3x} = (2^{x} + 2^{-x})^{3} - 3(2^{x} + 2^{-x}) = 3^{3} - 3(3) = 18.
• y = -2x ise: 2^{-x} + 2^{x} = 3.
• (Alternatif olarak a - 1/a = ±√{5} ve b - 1/b = ± 3√{5} kullanılarak 2(ab + 1/ab) = (a+1/a)(b+1/b) + (a-1/a)(b-1/b) = 21 ± 15 ⟹ 18 ve 3 bulunur.)
• Değerler toplamı: 18 + 3 = **21**.

---

### AKE-MAT-200-YKS-005
- **Dalda verilen etiket:** TYT Matematik · Özdeşlikler
- **Verilen etiket:** TYT · Özdeşlikler — a+b+c=0 özdeşliği; çözümde polinom kökü dili var. Alternatif: AYT · Polinomlar.
- **Eğitmen kararı:** ☐ Mevcut doğru  ☐ Önerilen doğru  ☐ Başka: ____________  İmza/tarih: ________

**Soru:** Sıfırdan farklı a, b, c gerçel sayıları için

a + b + c = 0    ve    a^{2} + b^{2} + c^{2} = 10

eşitlikleri sağlanmaktadır.

**Buna göre, (a^{5} + b^{5} + c^{5})/(a · b · c) ifadesinin değeri kaçtır?**

- A) 10
- B) 12
- C) 15
- D) 20
- E) 25

**Cevap anahtarı:** E

**Çözüm:** • e_{1} = a+b+c = 0. (a+b+c)^{2} = a^{2}+b^{2}+c^{2} + 2(ab+bc+ca) ⟹ 0 = 10 + 2e_{2} ⟹ e_{2} = -5.
• a, b, c sayıları t^{3} - 5t - abc = 0 denkleminin kökleridir; dolayısıyla t^{3} = 5t + abc eşitliğini sağlarlar.
• Üç kök için toplanırsa: a^{3} + b^{3} + c^{3} = 5(a+b+c) + 3abc = 3abc.
• Denklemi t^{2} ile çarpalım: t^{5} = 5t^{3} + abc · t^{2}.
• Üç kök için toplanırsa:

a^{5} + b^{5} + c^{5} = 5(a^{3} + b^{3} + c^{3}) + abc(a^{2} + b^{2} + c^{2}) = 5(3abc) + abc(10) = 25abc

• Oran: 25abc/abc = **25**.

---

### AKE-MAT-200-YKS-009
- **Dalda verilen etiket:** TYT Matematik · Fonksiyonlar
- **Verilen etiket:** TYT · Fonksiyonlar — Parçalı fonksiyon bileşkesi + mutlak değer. Alternatif: AYT · Fonksiyonlar (ileri).
- **Eğitmen kararı:** ☐ Mevcut doğru  ☐ Önerilen doğru  ☐ Başka: ____________  İmza/tarih: ________

**Soru:** Gerçel sayılar kümesi üzerinde tanımlı f fonksiyonu, her x ∈ ℝ için

f(x) = 
{ |x - 2|, x < 4
{ 7 - x, x ≥ 4

biçiminde tanımlanıyor.

**Buna göre, (f ∘ f)(x) = 1 denklemini sağlayan farklı x gerçel sayılarının toplamı kaçtır?**

- A) 5
- B) 9
- C) 12
- D) 14
- E) 17

**Cevap anahtarı:** B

**Çözüm:** • u = f(x) diyelim. f(u) = 1 için:
• u < 4 ise |u - 2| = 1 ⟹ u ∈ {1, 3}.
• u ≥ 4 ise 7 - u = 1 ⟹ u = 6.
• Şimdi her u ∈ {1, 3, 6} için f(x) = u denklemini çözüp dal sınırlarını kontrol edelim:
• f(x) = 1: x < 4 için |x - 2| = 1 ⟹ x = 1, 3; x ≥ 4 için 7 - x = 1 ⟹ x = 6.
• f(x) = 3: x < 4 için |x - 2| = 3 ⟹ x = -1 (x = 5 /< 4 elenir); x ≥ 4 için 7 - x = 3 ⟹ x = 4.
• f(x) = 6: x < 4 için |x - 2| = 6 ⟹ x = -4 (x = 8 /< 4 elenir); x ≥ 4 için 7 - x = 6 ⟹ x = 1 (1 /≥ 4 elenir).
• Kökler: {-4, -1, 1, 3, 4, 6}. Toplam: -4 - 1 + 1 + 3 + 4 + 6 = **9**.

---

### AKE-MAT-200-YKS-015
- **Dalda verilen etiket:** TYT Matematik · Olasılık
- **Verilen etiket:** TYT · Olasılık — Alt küme sayma; koşullu olasılık formülü gerekmez. Alternatif: AYT · Koşullu olasılık.
- **Eğitmen kararı:** ☐ Mevcut doğru  ☐ Önerilen doğru  ☐ Başka: ____________  İmza/tarih: ________

**Soru:** A = {1, 2, 3, 4} kümesinin tüm alt kümeleri arasından bağımsız ve rastgele biçimde sırasıyla X ve Y alt kümeleri seçiliyor (X ve Y birbirine eşit ya da boş küme olabilir).

**Seçilen bu kümeler için X ∪ Y = A olduğu bilindiğine göre, X ∩ Y kümesinin iki elemanlı olma olasılığı kaçtır?**

- A) 2/27
- B) 4/27
- C) 8/27
- D) 1/3
- E) 10/27

**Cevap anahtarı:** C

**Çözüm:** • X ∪ Y = A koşulunda A'nın her bir elemanı için (x ∈ X, x ∉ Y), (x ∉ X, x ∈ Y) ve (x ∈ X, x ∈ Y) olmak üzere 3 eşit olasılıklı durum vardır. Tüm sıralı (X, Y) ikilisi sayısı 3^{4} = 81'dir.
• |X ∩ Y| = 2 olması için hem X'te hem Y'de bulunacak 2 eleman C(4, 2) = 6 biçimde seçilir; kalan 2 elemandan her biri yalnızca X'te ya da yalnızca Y'de bulunabileceğinden 2^{2} = 4 durum vardır.
• İstenen durum sayısı 6 · 4 = 24, olasılık ise 24/81 = **8/27**'dir.

---

## Bölüm 2 — Konu etiketi uyuşmazlığı olan 7 TYT sorusu (sınav doğru, konu adı tartışmalı)

### AKE-MAT-200-TYT-026
- **Dalda verilen etiket:** TYT Matematik · Ardışık sayılar
- **Önerilen konu:** Problemler (örüntü)
- **Eğitmen kararı:** ☐ Mevcut doğru  ☐ Önerilen doğru  ☐ Başka: ____________  İmza/tarih: ________

**Soru:** Bir tiyatro salonunda 1'den n'ye kadar numaralanmış koltuk sıraları bulunmaktadır. 1. sırada 10 koltuk vardır ve her bir sonraki sırada bir önceki sıradan 2 koltuk fazla yer almaktadır. Salondaki son 5 sıranın toplam koltuk sayısı, ilk 5 sıranın toplam koltuk sayısının 3 katıdır.
Buna göre, bu salonda toplam kaç sıra vardır?

- A) 15
- B) 16
- C) 17
- D) 18
- E) 19

**Cevap anahtarı:** E

**Çözüm:** k. sıradaki koltuk sayısı a_{k} = 10 + 2(k - 1) = 2k + 8'dir. İlk 5 sıra toplamı 10 + 12 + 14 + 16 + 18 = 70'tir. Son 5 sıra toplamı 3 · 70 = 210 olduğundan son 5 sıranın ortancası olan a_{n-2} = 210/5 = 42'dir. 2(n - 2) + 8 = 42 ⟹ 2n + 4 = 42 ⟹ n = 19.

En güçlü yanlış seçenek: **C (17)**; ortanca sıranın sıra numarasını 2k + 8 = 42 ⟹ k = 17 olarak bulup n'ye ulaşmak için 2 eklemeyi unutanların düştüğü çeldiricidir.

---

### AKE-MAT-200-TYT-056
- **Dalda verilen etiket:** TYT Matematik · Ardışık sayılar
- **Önerilen konu:** Problemler (örüntü)
- **Eğitmen kararı:** ☐ Mevcut doğru  ☐ Önerilen doğru  ☐ Başka: ____________  İmza/tarih: ________

**Soru:** İki arkadaş aynı kitabı farklı günlerde okuyup bitiriyor:
* Arda, ilk gün x sayfa okuyup sonraki her gün bir önceki günden 3 sayfa fazla okuyarak 7 günde kitabı tamamlıyor.
* Berk ise aynı kitabı ilk gün y sayfa okuyup sonraki her gün bir önceki günden 2 sayfa fazla okuyarak 9 günde tamamlıyor.

Arda'nın son gün okuduğu sayfa sayısı, Berk'in ilk gün okuduğu sayfa sayısının 2 katına eşit olduğuna göre, bu kitap kaç sayfadır?

- A) 315
- B) 324
- C) 333
- D) 342
- E) 360

**Cevap anahtarı:** A

**Çözüm:** Arda'nın 7 günde okuduğu sayfa sayıları x, x+3, …, x+18 olup toplamı 7(x+9)'dur. Berk'in 9 günde okuduğu sayfa sayıları y, y+2, …, y+16 olup toplamı 9(y+8)'dir. İki toplam eşit olduğundan 7x + 63 = 9y + 72 ⟹ 7x - 9y = 9. İkinci koşuldan x + 18 = 2y ⟹ x = 2y - 18 yazılırsa 7(2y - 18) - 9y = 9 ⟹ 5y = 135 ⟹ y = 27 ve x = 36 bulunur. Kitap 7(36 + 9) = 315 sayfadır.

En güçlü yanlış seçenek: **B (324)** veya **C (333)**; 7 günün son gününü x + 18 yerine x + 21 alarak denklemi yanlış kuranların düştüğü klasik aralık sayma hatasıdır.

---

### AKE-MAT-200-TYT-110
- **Dalda verilen etiket:** TYT Matematik · Ardışık sayılar
- **Önerilen konu:** Problemler (örüntü)
- **Eğitmen kararı:** ☐ Mevcut doğru  ☐ Önerilen doğru  ☐ Başka: ____________  İmza/tarih: ________

**Soru:** Bir sporcu 10 günlük antrenman programının ilk 5 gününde her gün bir önceki günden 4 dakika fazla, sonraki 5 gününde ise her gün bir önceki günden 6 dakika fazla koşmaktadır. Sporcunun ilk 5 günde koştuğu toplam süre, son 5 günde koştuğu toplam sürenin yarısına eşittir.
Buna göre, bu sporcu 10 günde toplam kaç dakika koşmuştur?

- A) 260
- B) 330
- C) 360
- D) 390
- E) 420

**Cevap anahtarı:** D

**Çözüm:** İlk gün x dk koşsun. İlk 5 gün x, x+4, x+8, x+12, x+16 olup toplamı 5(x + 8) = 5x + 40'tır. 6. gün (x + 16) + 6 = x + 22 ile başlar ve son 5 gün x+22, x+28, x+34, x+40, x+46 olup toplamı 5(x + 34) = 5x + 170'tir. 2(5x + 40) = 5x + 170 ⟹ 5x = 90 ⟹ x = 18. İlk 5 gün 130, son 5 gün 260 dakika olup 10 günlük toplam 390 dakikadır.

En güçlü yanlış seçenek: **C (360)**; 6. günkü süreyi 5. günden 6 dakika fazla yerine 4 dakika fazla (x + 20) başlatarak x = 16 ve toplamı 360 bulanların çeldiricisidir.

---

### AKE-MAT-200-TYT-178
- **Dalda verilen etiket:** TYT Matematik · Ardışık sayılar
- **Önerilen konu:** Ortalama / Kümeler
- **Eğitmen kararı:** ☐ Mevcut doğru  ☐ Önerilen doğru  ☐ Başka: ____________  İmza/tarih: ________

**Soru:** n pozitif çift tam sayı olmak üzere, {1, 2, 3, …, n} kümesi eleman sayıları eşit olan ayrık A ve B kümelerine ayrılıyor (A ∪ B = {1, 2, …, n}).
* A kümesindeki elemanların aritmetik ortalaması, B kümesindeki elemanların aritmetik ortalamasından 3 fazladır.
* A kümesindeki elemanların toplamı 143'tür.

Buna göre, n sayısı kaçtır?

- A) 11
- B) 18
- C) 20
- D) 22
- E) 24

**Cevap anahtarı:** D

**Çözüm:** n = 2k diyelim (|A| = |B| = k). 1'den 2k'ya tüm sayıların ortalaması (2k + 1)/2 olduğundan eşit elemanlı iki alt kümenin ortalamaları M_{A} ve M_{B} için (M_{A} + M_{B})/2 = (2k + 1)/2 ⟹ M_{A} + M_{B} = 2k + 1'dir. M_{A} - M_{B} = 3 ile toplanırsa 2M_{A} = 2k + 4 ⟹ M_{A} = k + 2 bulunur. S_{A} = k · M_{A} = k(k + 2) = 143 ⟹ k = 11 ve n = 2k = 22'dir (ör. B = {5, …, 15}, A = {1, 2, 3, 4, 16, …, 22}).

En güçlü yanlış seçenek: **A (11)**; k(k + 2) = 143 denkleminden k = 11'i bulup başlangıçtaki n = 2k yerine A'nın eleman sayısı olan 11'i işaretleyenlerin çeldiricisidir.

---

### AKE-MAT-200-TYT-107
- **Dalda verilen etiket:** TYT Matematik · Sayı kümeleri
- **Önerilen konu:** Basamak analizi / Denklemler
- **Eğitmen kararı:** ☐ Mevcut doğru  ☐ Önerilen doğru  ☐ Başka: ____________  İmza/tarih: ________

**Soru:** a, b ve c sıfırdan farklı birer rakam olmak üzere,

a + 2b + 3c = 25

eşitliği sağlanmaktadır.
Buna göre, a · b · c çarpımının alabileceği en küçük değer kaçtır?

- A) 14
- B) 16
- C) 18
- D) 24
- E) 30

**Cevap anahtarı:** A

**Çözüm:** a, b, c ∈ {1, …, 9} için a · b · c çarpımını küçültmek adına en küçük rakamları denediğimizde: a = 1 alınırsa 2b + 3c = 24 denkleminden (b, c) ∈ {(9, 2), (6, 4), (3, 6)} ile en küçük çarpım 1 · 9 · 2 = 18 gelir. Ancak b = 1, c = 7 seçilirse a = 25 - 2 - 21 = 2 bulunur ve a · b · c = 2 · 1 · 7 = 14 elde edilir. En küçük çarpım 14'tür.

En güçlü yanlış seçenek: **C (18)**; katsayısı en küçük olan a harfine doğrudan 1 vererek en küçük çarpımın burada oluşacağını sanıp b = 1 durumunu kontrol etmeyenlerin düştüğü tuzaktır.

---

### AKE-MAT-200-TYT-157
- **Dalda verilen etiket:** TYT Matematik · Sayı kümeleri
- **Önerilen konu:** Denklemler / Tam sayı çözümleri
- **Eğitmen kararı:** ☐ Mevcut doğru  ☐ Önerilen doğru  ☐ Başka: ____________  İmza/tarih: ________

**Soru:** a, b ve c birbirinden farklı sayma sayıları olmak üzere,

a · b + b · c = 42

eşitliği sağlanmaktadır.
Buna göre, a + b + c toplamının alabileceği en büyük değer ile en küçük değer arasındaki fark kaçtır?

- A) 10
- B) 20
- C) 26
- D) 30
- E) 32

**Cevap anahtarı:** D

**Çözüm:** b(a + c) = 42 eşitliğinde a, b, c ≥ 1 birbirinden farklı sayma sayılarıdır (a + c ≥ 3). b bölenleri incelenirse:
• b = 1 ⟹ a + c = 42 (ör. a = 2, c = 40): a + b + c = 43 (en büyük).
• b = 6 ⟹ a + c = 7 (ör. a = 2, c = 5) ve b = 7 ⟹ a + c = 6 (ör. a = 1, c = 5): a + b + c = 13 (en küçük).
(b = 21 veya 42 için farklı sayma sayılarıyla a + c = 2 veya 1 sağlanamaz.) Fark: 43 - 13 = 30.

En güçlü yanlış seçenek: **C (26)**; en küçük toplam için b = 14, a + c = 3 ⟹ 17 değerini alıp b = 6 ve b = 7 çarpanlarında 13'ün oluştuğunu kaçırarak 43 - 17 = 26 bulanların çeldiricisidir.

---

### AKE-MAT-200-TYT-161
- **Dalda verilen etiket:** TYT Matematik · Sayı kümeleri
- **Önerilen konu:** Denklemler / Tam sayı çözümleri
- **Eğitmen kararı:** ☐ Mevcut doğru  ☐ Önerilen doğru  ☐ Başka: ____________  İmza/tarih: ________

**Soru:** a, b ve c birbirinden farklı sayma sayıları olmak üzere,

a/2 + b/3 + c/6 = 4

eşitliği sağlanmaktadır.
Buna göre, a + b + c toplamının alabileceği en küçük değer kaçtır?

- A) 10
- B) 11
- C) 12
- D) 13
- E) 15

**Cevap anahtarı:** A

**Çözüm:** Denklem 6 ile çarpılırsa 3a + 2b + c = 24 bulunur. a, b, c ≥ 1 ve birbirinden farklı olduğundan a + b + c = 24 - (2a + b) toplamını en küçük yapmak için 2a + b ifadesi en büyük yapılmalıdır. a = 7 ⟹ b = c = 1 (aynı, elenir). a = 6 ⟹ (6, 1, 4) → 11 (b = 2 ⟹ c = 2 elenir). a = 5 ⟹ 2b + c = 9 ⟹ b = 4, c = 1 alınırsa (5, 4, 1) üçlüsü için toplam 5 + 4 + 1 = 10 bulunur (2a + b ≥ 15 olması 2c + b ≤ 3 yani b = c = 1 gerektirir ki mümkün değildir). En küçük toplam 10'dur.

En güçlü yanlış seçenek: **B (11)**; a'yı mümkün olan en büyük değerde tutmaya odaklanıp a = 6 ⟹ (6, 1, 4) ile 11'i en küçük sananların düştüğü çeldiricidir.

---
