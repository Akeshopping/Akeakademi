// GÖRSEL DOĞRULAMA VERİSİ — yalnız test/görüntü üretimi için (mobile/test altında; uygulama paketine GİRMEZ).
// sorular/ake-ais-01.json'dan (bağımsız doğrulanmış 37 soru) seçilen 6 örnek: kısa, uzun, kesirli, üst simgeli, kökülü, öncüllü. Üreten: fabrika/ais/kaynak-donusum/dart_veri.py

const aisSorular = <Map<String, dynamic>>[
  {
    'id': 'AKE-AIS1-TYT-MAT-124', 's': 'mat', 't': 'Rasyonel sayılar', 'd': 1,
    'q': '(2 - (1)/(3))/(1 + (2)/(3)) : ((3)/(4) - (1)/(2)) + 0,3̅\n\nişleminin sonucu kaçtır?',
    'o': ['(7)/(12)', '(23)/(6)', '(43)/(10)', '(13)/(3)', '(16)/(3)'],
    'a': 3, 'yanlis': '(7)/(12)', 'x': '(5/3)/(5/3) = 1, (3)/(4) - (1)/(2) = (1)/(4) olduğundan 1 : (1)/(4) = 4 ve 0,3̅ = (1)/(3) elde edilir; sonuç 4 + (1)/(3) = (13)/(3)\'tür.\n\nEn güçlü yanlış seçenek: **C ((43)/(10))** — Devirli 0,3̅ sayısını 0,3 = (3)/(10) olarak okuyan dikkatsizlik hatasıdır.', 'ad': 'kisa',
  },
  {
    'id': 'AKE-AIS1-TYT-MAT-010', 's': 'mat', 't': 'Yüzde problemleri', 'd': 3,
    'q': 'Bir giyim mağazası, maliyeti birbirine eşit olan bir grup gömleğin etiket fiyatını alış fiyatı üzerinden %x kârla belirlemiştir. Mağaza, elindeki tüm gömlekleri üç aşamada aşağıdaki gibi satarak bitirmiştir:\n- İlk aşamada gömleklerin %25\'ini etiket fiyatından satmıştır.\n- İkinci aşamada, kalan gömleklerin (2)/(3)\'ünü etiket fiyatı üzerinden %20 indirimle satmıştır.\n- Üçüncü aşamada ise geriye kalan son gömlekleri alış fiyatının %40 eksiğine satmıştır.\n\nMağazanın üç aşamanın tamamından elde ettiği toplam kâr, yalnızca ilk aşamadaki satıştan elde ettiği kâra eşit olduğuna göre x kaçtır?',
    'o': ['35', '40', '45', '50', '60'],
    'a': 3, 'yanlis': '35', 'x': 'Toplam 100 gömlek ve gömlek başı maliyet 100 birim olsun. Etiket fiyatı M = 100 + x\'tir. - 1. aşama: 25 gömlek M\'den satılır; kâr 25(M - 100). - 2. aşama: Kalan 75 gömleğin (2)/(3)\'ü (50 gömlek) 0,8M\'den satılır; kâr 50(0,8M - 100). - 3. aşama: Kalan 25 gömlek 60\'tan satılır; zarar 25(60 - 100) = -1000. Toplam kâr 1. aşama kârına eşitse, 2. ve 3. aşama kâr-zarar toplamı sıfır olmalıdır: 50(0,8M - 100) - 1000 = 0 ⇒ 40M = 6000 ⇒ M = 150 ⇒ x = 50.\n\nEn güçlü yanlış seçenek: **B (40)** — Etiket fiyatı üzerinden %20 indirimi, kâr oranından doğrudan 20 puan düşerek (x - 20)% kâr biçiminde hesaplayan [50(x - 20) - 1000 = 0 ⇒ x = 40] klasik yüzde hatasıdır.', 'ad': 'uzun',
  },
  {
    'id': 'AKE-AIS1-TYT-MAT-019', 's': 'mat', 't': 'Sayma ve olasılık', 'd': 3,
    'q': 'Bir torbada 1\'den 5\'e kadar numaralandırılmış 5 özdeş kart vardır. Defne ve Kerem sırayla aşağıdaki oyunu oynuyor:\n- Önce Defne torbadan rastgele iki kart çekiyor, bu kartların numaralarını topluyor ve kartları torbaya geri atmadan kenara koyuyor.\n- Ardından Kerem, torbada kalan üç karttan rastgele iki kart çekiyor ve bu kartların numaralarını topluyor.\n\nBuna göre, Kerem\'in bulduğu toplamın Defne\'nin bulduğu toplamdan **büyük** olma olasılığı kaçtır?',
    'o': ['(1)/(5)', '(1)/(3)', '(2)/(5)', '(7)/(15)', '(1)/(2)'],
    'a': 2, 'yanlis': '(1)/(5)', 'x': 'Seçim sonucunda Defne\'de 2 kart (toplamı D), Kerem\'de 2 kart (toplamı K) ve torbada 1 kart (R) kalır. Simetri gereği P(K > D) = P(D > K) olup 2 · P(K > D) + P(K = D) = 1\'dir. Tüm durum sayısı C(5, 2)C(3, 2) = 30\'dur. D = K olması için 2D + R = 15 sağlanmalıdır; dolayısıyla R ∈ {1, 3, 5} olmalıdır: - R = 1: {2,5} ve {3,4} (2 sıralı eşleşme) - R = 3: {1,5} ve {2,4} (2 sıralı eşleşme) - R = 5: {1,4} ve {2,3} (2 sıralı eşleşme) Böylece P(K = D) = (6)/(30) = (1)/(5), buradan P(K > D) = (1 - (1)/(5))/(2) = (2)/(5) bulunur.\n\nEn güçlü yanlış seçenek: **E (1/2)** — Defne ile Kerem arasındaki simetriyi görüp eşitlik (K = D) durumlarını düşmeyi unutan klasik olasılık hatasıdır. (**B: 1/3** ise üç durumun eşit olasılıklı olduğunu sanan öğrencilerin hatasıdır.)', 'ad': 'kesir',
  },
  {
    'id': 'AKE-AIS1-TYT-MAT-176', 's': 'mat', 't': 'Üslü ve köklü sayılar', 'd': 2,
    'q': 'Pozitif a, b ve c gerçel sayıları için\n\n2^{a} = 15, 3^{b} = 45, 5^{c} = 80\n\neşitlikleri verilmektedir.\nBuna göre a, b ve c sayılarının küçükten büyüğe doğru sıralanışı aşağıdakilerden hangisidir?',
    'o': ['a < b < c', 'a < c < b', 'b < c < a', 'c < a < b', 'c < b < a'],
    'a': 4, 'yanlis': 'a < b < c', 'x': '5^{c} = 80 < 125 = 5^{3} ⇒ c < 3, 2^{3} = 8 < 2^{a} = 15 ve 3^{3} = 27 < 3^{b} = 45 olduğundan a, b > 3\'tür. a ve b\'yi 3,5 = (7)/(2) ile kıyaslarsak: 2^{7/2} = √{128} < √{225} = 15 = 2^{a} ⇒ a > 3,5 ve 3^{7/2} = √{2187} > √{2025} = 45 = 3^{b} ⇒ b < 3,5 bulunur. Böylece c < b < a elde edilir.\n\nEn güçlü yanlış seçenek: **D (c < a < b)** veya **A (a < b < c)** — 15 < 45 < 80 sıralamasını doğrudan üslere taşımak a < b < c\'ye, 3,5 ara değerini kontrol etmeden tahmin etmek c < a < b\'ye götürür.', 'ad': 'ustsimge',
  },
  {
    'id': 'AKE-AIS1-TYT-MAT-062', 's': 'mat', 't': 'Üslü ve köklü sayılar', 'd': 3,
    'q': 'a ve b pozitif tam sayılar olmak üzere,\n\n√{a - 2√{b}} + √{a + 2√{b}} = 6\n\neşitliğini sağlayan kaç farklı (a, b) ikilisi vardır?',
    'o': ['3', '6', '8', '9', '10'],
    'a': 3, 'yanlis': '3', 'x': 'Denklemin karesi alındığında 2a + 2√{a^{2} - 4b} = 36 ⇒ √{a^{2} - 4b} = 18 - a bulunur. Sağ taraf negatif olamayacağından a ≤ 18 gerekir. Yeniden kare alınırsa a^{2} - 4b = 324 - 36a + a^{2} ⇒ b = 9(a - 9) olur. b ∈ ℤ^+ için a ≥ 10 sağlanmalıdır. a ∈ {10, 11, …, 18} için her (a, b) ikilisi √{9 + (a-9) ± 6√{a-9}} = 3 ± √{a-9} olduğundan toplamı 6 verir; böylece **9** ikili vardır.\n\nEn güçlü yanlış seçenek: **C (8)** veya **E (10)** — a - 2√{b} > 0 sanıp a = 18, b = 81 çözümünü elemek 8\'e; b = 0 (a = 9) durumunu katmak 10\'a götürür.', 'ad': 'kok',
  },
  {
    'id': 'AKE-AIS1-TYT-MAT-049', 's': 'mat', 't': 'Mantık', 'd': 1,
    'q': 'p, q ve r birer önerme olmak üzere,\n\n(p ⇒ q) ∨ (r\' ∧ q)\n\nbileşik önermesinin doğruluk değeri 0 olduğuna göre;\nI. p ≡ 1\nII. q ≡ 0\nIII. r ≡ 1\nifadelerinden hangileri **kesinlikle** doğrudur?',
    'o': ['Yalnız I', 'Yalnız II', 'I ve II', 'I ve III', 'I, II ve III'],
    'a': 2, 'yanlis': 'Yalnız I', 'x': 'Veya (∨) bağlacının sonucu 0 ise (p ⇒ q) ≡ 0 ve (r\' ∧ q) ≡ 0 olmalıdır. p ⇒ q ≡ 0 yalnızca p ≡ 1 ve q ≡ 0 iken sağlanır (**I ve II kesinlikle doğru**). q ≡ 0 olduğunda r\' ∧ 0 ≡ 0 zaten sağlandığından r önermesi 0 da 1 de olabilir (**III kesin değil**).\n\nEn güçlü yanlış seçenek: **E (I, II ve III)** — r\' ∧ q ≡ 0 ifadesinden r\' ≡ 0 (r ≡ 1) olması gerektiğini sanan öğrenci hatasıdır.', 'ad': 'oncul',
  },
];
