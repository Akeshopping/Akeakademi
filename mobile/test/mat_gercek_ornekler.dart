// OTOMATİK ÜRETİLDİ: sorular/ake-mat-200.json içinden alınan GERÇEK soru, şık ve çözüm metinleri (değiştirilmeden).
// Matematik gösterimi (MatMetin) testleri bunlarla çalışır; uydurma örnek değil.
class GercekSoru {
  final String id;
  final String metin;
  final List<String> secenekler;
  final String cozum;
  const GercekSoru(this.id, this.metin, this.secenekler, this.cozum);
}

const gercekMatSorulari = <GercekSoru>[
  GercekSoru(
    'AKE-MAT-200-YKS-005',
    r'''Sıfırdan farklı a, b, c gerçel sayıları için

a + b + c = 0    ve    a^{2} + b^{2} + c^{2} = 10

eşitlikleri sağlanmaktadır.

**Buna göre, (a^{5} + b^{5} + c^{5})/(a · b · c) ifadesinin değeri kaçtır?**''',
    [r'''10''', r'''12''', r'''15''', r'''20''', r'''25'''],
    r'''• e_{1} = a+b+c = 0. (a+b+c)^{2} = a^{2}+b^{2}+c^{2} + 2(ab+bc+ca) ⟹ 0 = 10 + 2e_{2} ⟹ e_{2} = -5.
• a, b, c sayıları t^{3} - 5t - abc = 0 denkleminin kökleridir; dolayısıyla t^{3} = 5t + abc eşitliğini sağlarlar.
• Üç kök için toplanırsa: a^{3} + b^{3} + c^{3} = 5(a+b+c) + 3abc = 3abc.
• Denklemi t^{2} ile çarpalım: t^{5} = 5t^{3} + abc · t^{2}.
• Üç kök için toplanırsa:

a^{5} + b^{5} + c^{5} = 5(a^{3} + b^{3} + c^{3}) + abc(a^{2} + b^{2} + c^{2}) = 5(3abc) + abc(10) = 25abc

• Oran: 25abc/abc = **25**.''',
  ),
  GercekSoru(
    'AKE-MAT-200-YKS-013',
    r'''log_{x/4}(x + 4) ≥ log_{x/4}(-x^{2} + 6x)

**eşitsizliğini sağlayan x tam sayı değerlerinin toplamı kaçtır?**''',
    [r'''6''', r'''8''', r'''10''', r'''11''', r'''15'''],
    r'''• Tanım kümesi: x/4 > 0, x/4 ≠ 1 ⟹ x > 0, x ≠ 4; x + 4 > 0 ⟹ x > -4; -x^{2} + 6x > 0 ⟹ 0 < x < 6. Dolayısıyla x ∈ (0, 4) ∪ (4, 6).
• **1. Durum (0 < x < 4):** Taban 1'den küçük olduğundan eşitsizlik yön değiştirir:

x + 4 ≤ -x^{2} + 6x ⟹ x^{2} - 5x + 4 ≤ 0 ⟹ 1 ≤ x ≤ 4

Aralıktaki tam sayılar: 1, 2, 3.
• **2. Durum (4 < x < 6):** Taban 1'den büyük olduğundan yön korunur:

x + 4 ≥ -x^{2} + 6x ⟹ x^{2} - 5x + 4 ≥ 0 ⟹ x ≤ 1  veya  x ≥ 4

(4, 6) aralığındaki tam sayı: 5.
• Toplam: 1 + 2 + 3 + 5 = **11**.''',
  ),
  GercekSoru(
    'AKE-MAT-200-YKS-016',
    r'''x ∈ [0, 2π) olmak üzere,

(sin(2x) + sin(x))/(1 + cos(x) + cos(2x)) = -√{3}

**denklemini sağlayan x değerlerinin toplamı kaç radyandır?**''',
    [r'''2π/3''', r'''π''', r'''4π/3''', r'''5π/3''', r'''7π/3'''],
    r'''• Pay: sin(2x) + sin(x) = sin(x)(2cos(x) + 1).
• Payda: 1 + cos(x) + (2cos^{2}(x) - 1) = cos(x)(2cos(x) + 1).
• Paydanın sıfır olmaması için cos(x) ≠ 0 ve cos(x) ≠ -1/2 olmalıdır.
• Sadeleştirildiğinde tan(x) = -√{3} elde edilir; [0, 2π) aralığındaki aday kökler 2π/3 ve 5π/3'tür.
• x = 2π/3 için cos(2π/3) = -1/2 olduğundan payda sıfır olur; bu kök elenir. Tek çözüm **5π/3**'tür.''',
  ),
  GercekSoru(
    'AKE-MAT-200-YKS-019',
    r'''Gerçel sayılar kümesi üzerinde birebir, örten, sürekli ve artan bir f fonksiyonu için f(1) = 2, f(4) = 8 ve

∫_{1}^{4} f(x) dx = 16

eşitlikleri verilmektedir.

**Buna göre, ∫_{2}^{8} f^{-1}(x) dx + ∫_{1}^{2} x · f(x^{2}) dx toplamının değeri kaçtır?**''',
    [r'''22''', r'''24''', r'''28''', r'''30''', r'''36'''],
    r'''• Ters fonksiyon integral özelliği gereği:

∫_{1}^{4} f(x) dx + ∫_{2}^{8} f^{-1}(x) dx = 4 · f(4) - 1 · f(1) = 4 · 8 - 1 · 2 = 30

Buradan ∫_{2}^{8} f^{-1}(x) dx = 30 - 16 = 14 elde edilir.
• İkinci integralde u = x^{2} ⟹ du = 2x dx dönüşümü yapılırsa (x=1 ⟹ u=1, x=2 ⟹ u=4):

∫_{1}^{2} x · f(x^{2}) dx = 1/2 ∫_{1}^{4} f(u) du = 1/2 · 16 = 8

• Toplam: 14 + 8 = **22**.''',
  ),
  GercekSoru(
    'AKE-MAT-200-YKS-003',
    r'''x ve y gerçel sayıları için

2^{x} + 2^{-x} = 3    ve    4^{y} + 4^{-y} = 47

eşitlikleri sağlanmaktadır.

**Buna göre, 2^{x+y} + 2^{-(x+y)} ifadesinin alabileceği farklı değerlerin toplamı kaçtır?**''',
    [r'''15''', r'''18''', r'''19''', r'''21''', r'''24'''],
    r'''• a = 2^{x} > 0 ve b = 2^{y} > 0 diyelim. a + 1/a = 3 ve b^{2} + 1/b^{2} = 47 ⟹ (b + 1/b)^{2} = 49 ⟹ b + 1/b = 7.
• Dikkat edilirse 2^{x} + 2^{-x} = 3 ⟹ 4^{x} + 4^{-x} = 7 ⟹ 16^{x} + 16^{-x} = 47, yani 4^{2x} + 4^{-2x} = 47 = 4^{y} + 4^{-y}. Buradan y = 2x veya y = -2x olabilir!
• y = 2x ise: 2^{3x} + 2^{-3x} = (2^{x} + 2^{-x})^{3} - 3(2^{x} + 2^{-x}) = 3^{3} - 3(3) = 18.
• y = -2x ise: 2^{-x} + 2^{x} = 3.
• (Alternatif olarak a - 1/a = ±√{5} ve b - 1/b = ± 3√{5} kullanılarak 2(ab + 1/ab) = (a+1/a)(b+1/b) + (a-1/a)(b-1/b) = 21 ± 15 ⟹ 18 ve 3 bulunur.)
• Değerler toplamı: 18 + 3 = **21**.''',
  ),
  GercekSoru(
    'AKE-MAT-200-YKS-018',
    r'''Dik koordinat düzleminde f(x) = 12 - x^{2} parabolüne, birinci bölgede yer alan bir P(a, 12 - a^{2}) noktasından (0 < a < 2√{3}) çizilen teğet doğrusu, koordinat eksenlerini A ve B noktalarında kesmektedir.

**Orijin O(0, 0) olmak üzere, OAB dik üçgeninin alanı en az kaç birimkaredir?**''',
    [r'''16''', r'''20''', r'''24''', r'''28''', r'''32'''],
    r'''• P(a, 12 - a^{2}) noktasındaki teğetin eğimi f'(a) = -2a'dır.
• Teğet denklemi: y - (12 - a^{2}) = -2a(x - a) ⟹ y = -2ax + (a^{2} + 12).
• Eksenleri kestiği noktalar: y_{0} = a^{2} + 12 ve x_{0} = (a^{2} + 12)/2a.
• Alan fonksiyonu: S(a) = 1/2 x_{0} y_{0} = ((a^{2} + 12)^{2})/4a, a ∈ (0, 2√{3}).
• Türev alınıp sıfıra eşitlenirse:

S'(a) = (2(a^{2} + 12)(2a)(4a) - (a^{2} + 12)^{2}(4))/16a^{2} = ((a^{2} + 12)(3a^{2} - 12))/4a^{2} = 0 ⟹ a = 2

• (0, 2) aralığında S'(a) < 0, (2, 2√{3}) aralığında S'(a) > 0 olduğundan minimum alan a = 2 için S(2) = ((4 + 12)^{2})/8 = **32** bulunur.''',
  ),
  GercekSoru(
    'AKE-MAT-200-TYT-002',
    r'''x ve y gerçel sayıları ile ilgili şunlar bilinmektedir:
* x irrasyonel bir sayıdır.
* x + y rasyonel bir sayıdır.
* x · y rasyonel bir sayıdır.

Buna göre;
I. x^{2} - y^{2} rasyonel bir sayıdır.
II. x - y irrasyonel bir sayıdır.
III. 1/x + 1/y rasyonel bir sayıdır.

ifadelerinden hangileri her zaman doğrudur?''',
    [r'''Yalnız I''', r'''Yalnız II''', r'''I ve II''', r'''I ve III''', r'''II ve III'''],
    r'''x + y = r ∈ ℚ ve x · y = s ∈ ℚ olsun. x ∉ ℚ olduğundan y = r - x ∉ ℚ'dur ve 0 ∈ ℚ olduğundan x ≠ 0, y ≠ 0'dır.
• I: x = 1 + √{2}, y = 1 - √{2} seçilirse x+y=2, xy=-1 olmasına karşın x^{2} - y^{2} = 4√{2} ∉ ℚ'dur (her zaman doğru değil).
• II: x - y ∈ ℚ olsaydı (x+y)+(x-y) = 2x ∈ ℚ ⟹ x ∈ ℚ olurdu; çelişki. O hâlde x - y daima irrasyoneldir.
• III: 1/x + 1/y = (x + y)/xy = r/s ∈ ℚ daima rasyoneldir. Doğru cevap II ve III'tür.

En güçlü yanlış seçenek: **D (I ve III)**; yalnızca x = √{2}, y = -√{2} örneğini deneyip x^{2} - y^{2} = 0 ∈ ℚ çıktığını görerek I'i her zaman doğru sanan öğrencilerin seçeceği şıktır.''',
  ),
];
