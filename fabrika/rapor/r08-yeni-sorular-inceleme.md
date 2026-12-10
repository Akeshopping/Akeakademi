# r08 · yeni Problemler soruları (z7-mat-001…003) · soru bazlı inceleme

Her soru için: metin, şıklar, bağımsız çözüm, çeldiricilerin kaynağı, zorluk gerekçesi ve kurgu benzerliği. Kurgu benzerliği iki yoldan değerlendirildi: (1) sözcük benzerliği, 1.477 soruluk bankaya karşı `kopya-denetimi-r08.mjs` ile (eşik 0,5; en yüksek 0,09); (2) kavram taraması ve elle okuma (aşağıda her soruda). Sözcük benzerliği düşük olsa da aynı kurgunun başka sözcüklerle yazılmış hâlini kaçırabilir; bu yüzden elle okuma ayrıca yapıldı. Etiketler öğrenci verisine değil benim ölçütüme dayanır.

## z7-mat-001

**Soru:** 6 takımın katıldığı bir ligde her takım diğer takımların her biriyle bir kez oynamıştır. Galibiyet 3, beraberlik 1, mağlubiyet 0 puandır. Lig sonunda takımların puanlarının hepsi birbirinden farklı çıkmıştır. Puan sıralamasında son sırada yer alan takım en çok kaç puan almış olabilir?

A) 0  
B) 3  
C) 4  
D) 5  
E) 7

**Doğru şık:** C) 4

**Çözüm (açıklama metni):** Toplam 15 maç oynanır; her maçta en çok 3 puan dağıtıldığından bütün takımların puanları toplamı en çok 45'tir. Son sıradaki takımın puanı x ise ötekilerin puanları farklı olduğundan en az x + 1, x + 2, x + 3, x + 4, x + 5'tir; toplam en az x + (x + 1) + … + (x + 5) = 6x + 15 olur. 6x + 15 ≤ 45 ise x ≤ 5. x = 5 olabilir mi? Olsaydı toplam tam 6·5 + 15 = 45 olurdu; bu da ancak 15 maçın hepsi galibiyetle bitmişse mümkündür (bir beraberlik toplamı 2 puan azaltır). O zaman her takımın puanı 3'ün katı olurdu, oysa son sıradaki 5 puanlıdır: çelişki. Yani x = 5 olamaz, x ≥ 6 da olamaz. x = 4 olur mu? Evet: A, B, C, D, E, F takımlarının oynadığı 15 maç şöyle bitmiş olsun: A–B: A kazandı; A–C: A kazandı; A–D: A kazandı; A–E: A kazandı; F–A: F kazandı; B–C: B kazandı; B–D: B kazandı; B–E: B kazandı; F–B: F kazandı; C–D: C kazandı; E–C: E kazandı; C–F: C kazandı; D–E: berabere; D–F: D kazandı; E–F: berabere. Puanlar A = 12, B = 9, C = 6, D = 4, E = 5, F = 7 olur; hepsi farklıdır ve en düşüğü 4'tür. Son sıradaki en çok 4 puan alır.

**Çeldiricilerin kaynağı:** 5 — yalnız toplam sınırı (6x + 15 ≤ 45) kullanılmış, 45 puanın bütün maçların galibiyetle bitmesi ve puanların 3'ün katı olması anlamına geldiği görülmemiştir; 3 — 5 takımlı ligin cevabı alınmıştır; 7 — puanların farklı olması koşulu yok sayılmıştır (6 takımın hepsi 7 puan alabilir, en düşük 7 olur); 0 — bütün maçların galibiyetle bittiği sanılıp puanların 0, 3, 6, … olması gerektiği düşünülmüştür.

**Bağımsız çözüm:** 6 takım, 15 maç; her maç 3 olası sonuç: 3^15 = 14.348.907 sonucun tamamı taranır (dogrula-bagimsiz-r08.mjs). Puanları farklı olan 2.852.640 sonuçta son sıradaki en çok 4 puan alır. Ayrıca çözüm metnindeki çizelge metinden ayrıştırılıp puanlar yeniden hesaplanır.

**Yapıcı örnek (15 maçlık sonuç çizelgesi, puanlar yeniden hesaplandı):**

| Maç | Sonuç | Dağıtılan puan |
|---|---|---|
| A–B | A kazandı | A +3, B +0 |
| A–C | A kazandı | A +3, C +0 |
| A–D | A kazandı | A +3, D +0 |
| A–E | A kazandı | A +3, E +0 |
| F–A | F kazandı | F +3, A +0 |
| B–C | B kazandı | B +3, C +0 |
| B–D | B kazandı | B +3, D +0 |
| B–E | B kazandı | B +3, E +0 |
| F–B | F kazandı | F +3, B +0 |
| C–D | C kazandı | C +3, D +0 |
| E–C | E kazandı | E +3, C +0 |
| C–F | C kazandı | C +3, F +0 |
| D–E | berabere | D +1, E +1 |
| D–F | D kazandı | D +3, F +0 |
| E–F | berabere | E +1, F +1 |

| Takım | Galibiyet | Beraberlik | Mağlubiyet | Puan |
|---|---|---|---|---|
| A | 4 | 0 | 1 | 12 |
| B | 3 | 0 | 2 | 9 |
| C | 2 | 0 | 3 | 6 |
| D | 1 | 1 | 3 | 4 |
| E | 1 | 2 | 2 | 5 |
| F | 2 | 1 | 2 | 7 |

Toplam puan 43 = 3·13 galibiyet + 2·2 beraberlik; puanlar 12, 9, 6, 4, 5, 7 hepsi farklı, en düşüğü 4. Maç sayısı 15, her takımın maç sayısı 5.

**Neden zor / orta:** Öğrenci 'toplam puan en çok 45' ve 'son sıra x ise toplam ≥ 6x + 15' sınırından x ≤ 5 çıkarır; x = 5'in neden olamayacağını (eşitlikte bütün maçlar galibiyet, puanlar 3'ün katı) görmeden 5'i işaretler. Ek çıkarım: toplamın tam 45 olmasının beraberliği dışladığı. Bu fikir bir kez görülünce kısa; bu yüzden sınırda sayılabilir. ÇELDİRİCİ DEĞERLENDİRMESİ (yeniden): 0, 2 ve 3 şıkları zayıftı. 2 (4 takım sonucu) atıldı. Yeni şıklar: 5 (asıl tuzak: yalnız toplam sınırı), 7 (puanların farklı olması koşulu yok sayılırsa 6 takımın hepsi 7 puan alabilir; kodla yapıcı olarak gösterildi), 0 (bütün maçlar galibiyet sanılırsa puanlar 3'ün katı, en düşük 0; kodla hesaplandı), 3 (5 takımlı ligin sonucu). Bunların 5, 7 ve 0 gerçekçi öğrenci hatalarına karşılık gelir; 3 hâlâ en zayıf çeldirici (bir hata modeli değil, küçük takım sayısından örüntü taşıma). Dördüncü bir güçlü çeldirici bulamadım; bu nedenle 3 bırakıldı ve zayıf olduğu açıkça yazıldı.

**Kurgu benzerliği:** Sözcük benzerliği en yüksek 0,07. Elle: bankada lig/puan tablosu/galibiyet-beraberlik kurgusu yok (taradım: 'takım', 'beraberlik', 'lig', 'turnuva', 'maç oyna' eşleşmesi 0; 'galibiyet' yalnız bağımsız olay olasılığı sorusunda geçiyor, ilgisiz).

**Karar:** Zor adayı (sınırda olabilir; öğretmen incelemesinde okunmalı).

## z7-mat-002

**Soru:** Kolları eşit uzunlukta olmayan bir terazide kefelerin kütlesi önemsizdir. Bir kavun sol kefeye konulduğunda, dengenin sağlanması için sağ kefeye 9 kg'lık ağırlık konuluyor. Aynı kavun sağ kefeye konulduğunda ise dengenin sağlanması için sol kefeye 16 kg'lık ağırlık konuluyor. Her iki ölçümde de 9 kg ve 16 kg'lık ağırlıklar kavunun karşı kefesindedir. Kavunun gerçek kütlesi kaç kilogramdır?

A) 7  
B) 12  
C) 12,5  
D) 25  
E) 144

**Doğru şık:** B) 12

**Çözüm (açıklama metni):** Sol kolun uzunluğu L, sağ kolun uzunluğu R, kavunun kütlesi m olsun. Denge koşulu (kütle × kol) her iki yanda eşittir. Kavun solda, 9 kg sağda iken m·L = 9·R; kavun sağda, 16 kg solda iken m·R = 16·L olur. Kol oranını yok etmek için birinci eşitlikten L/R = 9/m, ikinciden L/R = m/16 yazılır; bu ikisi eşit olduğundan m² = 9·16 = 144 ve m = 12.

**Çeldiricilerin kaynağı:** 12,5 — iki okumanın aritmetik ortalaması alınmıştır; 144 — iki okuma çarpılıp karekök alınmamıştır; 25 — iki okuma toplanmıştır; 7 — iki okumanın farkı alınmıştır.

**Bağımsız çözüm:** Kol uzunlukları L ve R için 1…60 tam sayı oranları taranır; kavun solda m·L = 9·R, sağda 16·L = m·R koşulları birlikte yalnız m = 12 için sağlanır.

**Neden zor / orta:** (Orta'ya ayrıldı.) İki eşitlikten kol oranını yok etmek klasik kalıp; ek çıkarım gerekmiyor, tek kısa kalıp.

**Kurgu benzerliği:** Sözcük benzerliği en yüksek 0,05. Elle: bankada 'kolları eşit olmayan terazi' yok (taradım: 'terazi', 'kefe', 'kolları', 'kaldıraç' 0). 'Denge' sorularının hepsi fizik tipi çubuk/kalas torku; farklı kurgu.

**Karar:** ORTA (r08-orta-banka.json içinde).

## z7-mat-003

**Soru:** Hiç ölçeği olmayan 13 litrelik ve 8 litrelik iki kap ile bir musluk vardır; başlangıçta iki kap da boştur. Şu üç işlemin her biri birer işlem sayılır: bir kabı musluktan tamamen doldurmak, bir kabı tamamen boşaltmak, bir kaptan ötekine ya kaynak kap boşalana ya da hedef kap dolana kadar su aktarmak. Kaplardan birinde tam 9 litre su elde etmek için en az kaç işlem gerekir?

A) 9  
B) 15  
C) 17  
D) 18  
E) 22

**Doğru şık:** D) 18

**Çözüm (açıklama metni):** Durumu (13 L'lik kapta, 8 L'lik kapta) litre olarak yazalım. 18 işlemlik bir yol: 1) 8'liği doldur → (0, 8); 2) 8'likten 13'lüğe aktar → (8, 0); 3) 8'liği doldur → (8, 8); 4) 8'likten 13'lüğe aktar → (13, 3); 5) 13'lüğü boşalt → (0, 3); 6) 8'likten 13'lüğe aktar → (3, 0); 7) 8'liği doldur → (3, 8); 8) 8'likten 13'lüğe aktar → (11, 0); 9) 8'liği doldur → (11, 8); 10) 8'likten 13'lüğe aktar → (13, 6); 11) 13'lüğü boşalt → (0, 6); 12) 8'likten 13'lüğe aktar → (6, 0); 13) 8'liği doldur → (6, 8); 14) 8'likten 13'lüğe aktar → (13, 1); 15) 13'lüğü boşalt → (0, 1); 16) 8'likten 13'lüğe aktar → (1, 0); 17) 8'liği doldur → (1, 8); 18) 8'likten 13'lüğe aktar → (9, 0). Böylece 13 L'lik kapta tam 9 L olur. Daha kısa yol yoktur: başlangıçtan her işlemle ulaşılabilen bütün durumlar adım adım listelenirse, bir kapta tam 9 L bulunan ilk durum 18. işlemde ortaya çıkar; 17 işlemle ya da daha azıyla ulaşılan durumların hiçbirinde 9 L yoktur.

**Çeldiricilerin kaynağı:** 22 — yanlış yön seçilmiştir (hep 13'lük kabı doldurup 8'liğe aktarma yönü, 22 işlem); 9 — yalnız aktarma işlemleri sayılıp doldurma ve boşaltmalar sayılmamıştır; 17 — 9 litre iki kaptaki suyun toplamı sanılmıştır (en kısa yol o durumda 17); 15 — boşaltma işlemleri sayılmamıştır (yalnız doldurma + aktarma).

**Bağımsız çözüm:** En kısa yolun denetimi: durum (13'lükteki, 8'likteki su) olarak başlangıç (0,0) 0. katmandır. Her katmanda önceki katmanlardan görülmemiş durumlara 6 işlemle (13'lüğü doldur, 8'liği doldur, 13'lüğü boşalt, 8'liği boşalt, 13'ten 8'e aktar, 8'den 13'e aktar) gidilir. Yeni durum sayıları katman katman 1, 2, 3, 2, 2, …, 2 (toplam 42 ulaşılabilir durum, 20 katman). Bir kapta 9 L olan ilk durum 18. katmanda çıkar; 0–17. katmanların hiçbirinde 9 L yoktur, dolayısıyla 17 ya da daha az işlemle sonuç elde edilemez. Bu sayı bağımsız betikte (dogrula-bagimsiz-r08.mjs) yazım dosyasından bağımsız yeniden hesaplanır; ayrıca çözüm metnindeki 18 adım ayrıştırılıp her adımın geçerli bir işlem olduğu ve sonda 9 L bulunduğu denetlenir.

**Neden zor / orta:** YKS TARZI MI, AYRI BİR MANTIK BULMACASI MI? Bu soru bir su ölçme (kova) bulmacasıdır: çözüm formül ya da denklemle değil, durumları sırayla deneyip en kısa yolu aramakla bulunur. Müfredata özgü bir matematik konusu (denklem, oran, yüzde, hareket vb.) istemez; bu yüzden YKS/TYT problemleri gibi değil, ayrı bir mantık bulmacası gibi duruyor. Karar öğretmenindir: YKS tarzı için öğretmen incelemesi BEKLİYOR; mantık bulmacası sayılırsa Problemler konusundan çıkarılıp ayrı bir havuza taşınmalı. (Orta'ya ayrıldı.) Tanıdık kova bulmacası; iki yönü sırayla simüle edip kısa olanı seçmek yeter, zor sayılmadı. 18 işlemin uzunluğu sıralı saymadır, yeni bir fikir istemez.

**Kurgu benzerliği:** Sözcük benzerliği en yüksek 0,09. Elle: bankada iki kapla ölçme bulmacası yok (taradım: 'litrelik', 'kova', 'damacana', 'aktar', 'en az kaç işlem'; eşleşenler karışım/seyreltme soruları, farklı kurgu).

**Karar:** ORTA · YKS tarzı için öğretmen incelemesi BEKLİYOR (ayrı mantık bulmacası olabilir).

