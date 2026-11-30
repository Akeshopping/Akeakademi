# r08 · yeni Problemler soruları (z7-mat-001…003) · soru bazlı inceleme

Her soru için: metin, şıklar, bağımsız çözüm, çeldiricilerin kaynağı, zorluk gerekçesi ve kurgu benzerliği. Kurgu benzerliği iki yoldan değerlendirildi: (1) sözcük benzerliği, 1.477 soruluk bankaya karşı `kopya-denetimi-r08.mjs` ile (eşik 0,5; en yüksek 0,09); (2) kavram taraması ve elle okuma (aşağıda her soruda). Sözcük benzerliği düşük olsa da aynı kurgunun başka sözcüklerle yazılmış hâlini kaçırabilir; bu yüzden elle okuma ayrıca yapıldı. Etiketler öğrenci verisine değil benim ölçütüme dayanır.

## z7-mat-001

**Soru:** 6 takımın katıldığı bir ligde her takım diğer takımların her biriyle bir kez oynamıştır. Galibiyet 3, beraberlik 1, mağlubiyet 0 puandır. Lig sonunda takımların puanlarının hepsi birbirinden farklı çıkmıştır. Puan sıralamasında son sırada yer alan takım en çok kaç puan almış olabilir?

A) 0  
B) 2  
C) 3  
D) 4  
E) 5

**Doğru şık:** D) 4

**Çözüm (açıklama metni):** Toplam 15 maç oynanır; maç başına en çok 3 puan dağıtıldığından bütün takımların puan toplamı en çok 45'tir. Son sıradaki takımın puanı x ise ötekiler en az x + 1, x + 2, …, x + 5 puandadır; toplam en az 6x + 15 olur. x = 5 için bu en az değer tam 45 eder: toplam 45 olabilmesi için 15 maçın hepsi galibiyetle bitmelidir (beraberlik toplamı 2 puana düşürür), bu durumda her takımın puanı 3'ün katıdır; oysa son sıradaki 5 puanlıdır, 3'ün katı değildir. Çelişki: x = 5 olamaz (x ≥ 6 için 6x + 15 > 45 olduğundan zaten olamaz). x = 4 olabilir: örneğin puanları 4, 5, 6, 7, 9, 12 olan bir sonuç tablosu vardır (kodla bulundu). Son sıradaki en çok 4 puan alır.

**Çeldiricilerin kaynağı:** 5 — yalnız toplam sınırı (6x + 15 ≤ 45) kullanılıp "toplam 45 ise bütün sonuçlar galibiyettir, puanlar 3'ün katıdır" çelişkisi görülmemiştir; 3 — 5 takımlı ligin cevabı alınmıştır; 2 — 4 takımlı ligin cevabı alınmıştır; 0 — "en çok" yerine "en az" sanılmıştır (son sıra hiç puan alamayabilir).

**Bağımsız çözüm:** 6 takım, 15 maç; her maç 3 olası sonuç (iki galibiyet, beraberlik): 3^15 = 14.348.907 sonucun tamamı taranır. Puanlar farklı olan 2.852.640 sonuçta son sıradaki en çok 4 puan alır.

**Yapıcı örnekler:** Son sıra 4 puanlıyken puanların hepsi farklı olan bir sonuç tablosu vardır (kod bir örnek bulur ve çözümde yazar).

**Neden zor / orta:** Öğrenci 'toplam puan en çok 45' ve 'son sıra x ise toplam ≥ 6x + 15' sınırından x ≤ 5 çıkarır; x = 5'in neden olamayacağını (eşitlikte bütün maçlar galibiyet, puanlar 3'ün katı) görmeden 5'i işaretler. Ek çıkarım: toplamın tam 45 olmasının beraberliği dışladığı. Bu fikir bir kez görülünce kısa; bu yüzden sınırda sayılabilir. Çeldiricilerden 3 ve 2 küçük takım sayılarının sonuçları (5 ve 4 takım), 0 'en az' yanlış okumasıdır; ikisi zayıf çeldirici.

**Kurgu benzerliği:** Sözcük benzerliği en yüksek 0,07. Elle: bankada lig/puan tablosu/galibiyet-beraberlik kurgusu yok (taradım: 'takım', 'beraberlik', 'lig', 'turnuva', 'maç oyna' eşleşmesi 0; 'galibiyet' yalnız bağımsız olay olasılığı sorusunda geçiyor, ilgisiz).

**Karar:** Zor adayı (sınırda olabilir; öğretmen incelemesinde okunmalı).

## z7-mat-002

**Soru:** Kolları eşit uzunlukta olmayan bir terazide kefelerin kütlesi önemsizdir. Bir kavun sol kefeye konulduğunda 9 kg'lık ağırlıkla, sağ kefeye konulduğunda ise 16 kg'lık ağırlıkla dengeleniyor. Kavunun gerçek kütlesi kaç kilogramdır?

A) 7  
B) 12  
C) 12,5  
D) 25  
E) 144

**Doğru şık:** B) 12

**Çözüm (açıklama metni):** Sol kolun uzunluğu L, sağ kolun uzunluğu R, kavunun kütlesi m olsun. Kavun solda iken m·L = 9·R, sağda iken 16·L = m·R olur. Kol oranını yok etmek için birinci eşitlikten L/R = 9/m, ikinciden L/R = m/16 yazılır; bu ikisi eşit olduğundan m² = 9·16 = 144 ve m = 12.

**Çeldiricilerin kaynağı:** 12.5 — iki okumanın aritmetik ortalaması alınmıştır; 144 — iki okuma çarpılıp karekök alınmamıştır; 25 — iki okuma toplanmıştır; 7 — iki okumanın farkı alınmıştır.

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

**Çözüm (açıklama metni):** Durumlar (13'lük kapta a, 8'lik kapta b litre) olarak taranır; her işlem bir durumdan ötekine geçiştir ve en kısa yol aranır. Hep 13'lük kabı doldurup 8'likteki boşluğa aktarmak, 8'lik dolunca boşaltmak yönünde 22 işlemde, hep 8'lik kabı doldurup 13'lüğe aktarmak, 13'lük dolunca boşaltmak yönünde ise 18 işlemde 9 litreye ulaşılır; iki yönün kısası 18 işlemdir (tüm durumlar kodla taranmıştır; bu yoldaki işlemler: 6 doldurma, 3 boşaltma, 9 aktarma).

**Çeldiricilerin kaynağı:** 22 — yanlış yön seçilmiştir (hep 13'lük kabı doldurup 8'liğe aktarma yönü, 22 işlem); 9 — yalnız aktarma işlemleri sayılıp doldurma ve boşaltmalar sayılmamıştır; 17 — 9 litre iki kaptaki suyun toplamı sanılmıştır (en kısa yol o durumda 17); 15 — boşaltma işlemleri sayılmamıştır (yalnız doldurma + aktarma).

**Bağımsız çözüm:** Durum (13'lükteki, 8'likteki su) olarak katman katman tarama; 6 işlem türü; bir kapta tam 9 L bulunan ilk katman 18. işlem.

**Neden zor / orta:** (Orta'ya ayrıldı.) Tanıdık kova bulmacası; iki yönü sırayla simüle edip kısa olanı seçmek yeter, zor sayılmadı. 18 işlemin uzunluğu sıralı saymadır, yeni bir fikir istemez.

**Kurgu benzerliği:** Sözcük benzerliği en yüksek 0,09. Elle: bankada iki kapla ölçme bulmacası yok (taradım: 'litrelik', 'kova', 'damacana', 'aktar', 'en az kaç işlem'; eşleşenler karışım/seyreltme soruları, farklı kurgu).

**Karar:** ORTA (r08-orta-banka.json içinde).

