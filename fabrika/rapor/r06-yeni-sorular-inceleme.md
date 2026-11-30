# r06 · yeni Problemler soruları (z5-mat-001…004) · soru bazlı inceleme

Her soru için: metin, şıklar, bağımsız çözüm, çeldiricilerin kaynağı, zorluk gerekçesi ve kurgu tekrarı kontrolü. Kurgu tekrarı: tüm bankaya (1.466 soru) karşı sözcük benzerliği `kopya-denetimi-r06.mjs` ile ölçüldü; en yüksek 0,19 (eşik 0,5).

**Atılan taslak:** "40 soruluk sınav, doğru +4 / yanlış −1, toplam 91 puan, boş sayılarının toplamı". Denetimde eski `z1-mat-039` (40 soru, +4/−1, 8 boş → 88 puan) ile aynı kurgu çıktı; daha zor görünse de kurgu tekrarı sayıldığı için soru bankaya alınmadı.

## z5-mat-001

**Soru:** Birinci zil 12 saniyede bir, ikinci zil 18 saniyede bir, üçüncü zil 30 saniyede bir çalmaktadır. Üç zil t = 0 anında birlikte çalıyor ve bundan sonra aynı düzende çalmaya devam ediyor. t = 0 anı hariç, sonraki 3600 saniye içinde (3600. saniye dahil) tam olarak iki zilin aynı anda çaldığı kaç an vardır?

A) 120  
B) 140  
C) 160  
D) 180  
E) 200

**Doğru şık:** B) 140

**Çözüm (açıklama metni):** İkili ortak çalma anları: 12 ile 18 için EKOK 36, 12 ile 30 için 60, 18 ile 30 için 90 saniyedir; üçü birlikte için EKOK(12, 18, 30) = 180 saniyedir. 3600 saniyede bu anların sayıları sırasıyla 100, 60, 40 ve 20'dir. Üçlü ortak anlar her ikili sayıma da girdiğinden (180'in katı 36, 60 ve 90'ın da katıdır) her ikili sayımdan 20 çıkarılmalıdır: (100 − 20) + (60 − 20) + (40 − 20) = 140.

**Çeldiricilerin kaynağı:** 200 — üçlü anlar çıkarılmadan ikili sayımlar toplanmıştır; 180 — üçlü anlar yalnız bir kez çıkarılmıştır; 160 — "en az iki zil" sayılmıştır (üçlü anlar iki kez çıkarılmıştır, o anlar da içeride kalır); 120 — üçlü anlar fazladan bir kez daha çıkarılmıştır.

**Bağımsız çözüm:** Saniye saniye 1…3600 taranır; 12, 18, 30'dan tam ikisinin katı olan saniyeler sayılır → 140 (betik: dogrula-bagimsiz-r06.mjs).

**Neden zor (öğrenci hangi ek çıkarımı yapmadan çözemez):** Üç ikili EKOK'u ayrı ayrı bulmak, üçlü EKOK'un her ikiliye de dahil olduğunu görmek ve üçlü anları dışlamak (ikili toplamı − 3·üçlü). Öğrenci 'üçlü anlar ikililere de girer' çıkarımını yapmadan 140'a ulaşamaz.

**Kurgu tekrarı:** Bankada zil/periyodik olay sorusu yok; en benzer: z3-mat-019 (Jaccard 0,13).

**Karar:** Zor.

## z5-mat-002

**Soru:** Bir kitabın sayfaları 1'den başlayarak ardışık olarak numaralanmıştır. Her yaprağın ön yüzü tek, arka yüzü çift numaralıdır ve kitabın son yaprağının iki yüzü de numaralıdır. Bu kitaptan bir yaprak tamamen sökülüyor ve kitapta kalan sayfa numaralarının toplamı 2970 oluyor. Sökülen yaprağın ön yüzündeki (tek) numara kaçtır?

A) 16  
B) 28  
C) 55  
D) 56  
E) 111

**Doğru şık:** C) 55

**Çözüm (açıklama metni):** Sayfa sayısı n ise tüm numaraların toplamı n(n + 1)/2'dir; sökülen yaprağın numaraları 2k − 1 ve 2k olduğundan toplamları 4k − 1'dir. Her yüz numaralı olduğundan n çifttir. n(n + 1)/2 ≥ 2970 + 3 olması için n ≥ 77 gerekir (76·77/2 = 2926 yetmez). Sökülen yaprağın numara toplamı en çok (n − 1) + n = 2n − 1 olabilir; n = 80 için 3240 − 2970 = 270 > 159 olduğundan n ≥ 80 olamaz. Çift n yalnız 78 kalır: 78·79/2 = 3081 ve 3081 − 2970 = 111 = 4k − 1 ⇒ k = 28. Sökülen yaprağın numaraları 55 ve 56'dır.

**Çeldiricilerin kaynağı:** 16 — sayfa sayısı 77 (tek) alınıp 33 toplamlı iki ardışık sayfa (16 + 17) sökülmüş sayılmıştır, oysa yaprağın iki yüzü tek-çift sırasındadır ve sayfa sayısı çifttir; 28 — yaprağın numarası yerine yaprağın sırası (k) verilmiştir; 56 — ön yüz yerine arka yüzün (çift) numarası verilmiştir; 111 — yaprağın iki yüzünün numara toplamı verilmiştir.

**Bağımsız çözüm:** Her çift n (2…1000) ve her yaprak k için kalan toplam hesaplanır; 2970 veren tek (n, k) = (78, 28) → ön yüz 55 (tek çözüm olduğu betikte denetlenir).

**Neden zor (öğrenci hangi ek çıkarımı yapmadan çözemez):** n'yi iki sınırdan sıkıştırmak (n(n+1)/2 ≥ 2973 ve yaprak toplamı ≤ 2n−1), n'nin çift olduğunu kullanmak, yaprak numaralarının 2k−1, 2k olduğunu bilmek. Öğrenci 'her yüz numaralı ⇒ n çift' ve 'yaprak = tek-çift çifti' çıkarımlarını yapmadan 16'ya (tek n varsayımı) düşer.

**Kurgu tekrarı:** Bankada sayfa/yaprak sorusu yok; en benzer: ake-yks-02-200 AMAT-POL-010 (Jaccard 0,13).

**Karar:** Zor.

## z5-mat-003

**Soru:** Bir kargo şirketinin kuryesi Alp, işe başladığı ilk gün 12 paket dağıtıyor ve sonraki her gün bir önceki günden 3 paket fazla dağıtıyor. Kurye Bora, Alp'ten 4 gün sonra işe başlıyor (Alp'in 5. günü Bora'nın 1. günüdür); Bora ilk gün 20 paket dağıtıyor ve sonraki her gün bir önceki günden 5 paket fazla dağıtıyor. İkisinin de işe başladıkları günden itibaren dağıttıkları toplam paket sayıları ilk kez eşit olduğunda, her birinin dağıttığı toplam paket sayısı kaçtır?

A) 147  
B) 297  
C) 495  
D) 552  
E) 825

**Doğru şık:** C) 495

**Çözüm (açıklama metni):** Alp'in n günde dağıttığı toplam n(24 + 3(n − 1))/2 = n(3n + 21)/2, Bora'nın m = n − 4 günde dağıttığı toplam m(5m + 35)/2'dir. Eşitlik: n(3n + 21) = (n − 4)(5(n − 4) + 35) = (n − 4)(5n + 15) ⇒ 2n² − 26n − 60 = 0 ⇒ n² − 13n − 30 = (n − 15)(n + 2) = 0 ⇒ n = 15 (Alp'in 15., Bora'nın 11. günü). Toplam: 15·66/2 = 11·90/2 = 495.

**Çeldiricilerin kaynağı:** 147 — günlük dağıtımların eşit olduğu gün (Alp'in 7. günü, ikisi de 30 paket) bulunup Alp'in o güne kadarki toplamı alınmıştır; 297 — Bora'nın gün sayısı (11) Alp'in gün sayısı sanılıp Alp'in 11 günlük toplamı alınmıştır; 552 — eşitlik anı yerine Bora'nın toplamının Alp'i ilk geçtiği gün (16) alınmıştır; 825 — gecikme unutulup Bora'ya da 15 gün verilmiştir.

**Bağımsız çözüm:** Gün gün ilerlenir (Alp 12'den +3; Bora 4 gün sonra 20'den +5); toplamların ilk eşit olduğu günde toplam okunur → 495.

**Neden zor (öğrenci hangi ek çıkarımı yapmadan çözemez):** (Orta'ya taşındığı için zor gerekçesi yok.) Kaydırılmış indisli iki dizi toplamı ve ikinci dereceden denklem; ek çıkarım gerekmez, standart araçlar.

**Kurgu tekrarı:** Bankada aritmetik dizi/iş-hız artışı sorusu yok; en benzer: z2-mat-039 (Jaccard 0,10), kurgu farklı.

**Karar:** ORTA'ya taşındı (2. tur): araçlar standart (dizi toplamı + ikinci dereceden denklem, kök kolay çarpanlanıyor). Soru, şıklar ve doğru şık değişmedi. r06-orta-banka.json içinde.

## z5-mat-004

**Soru:** A ve B kentleri arasındaki yolda iki araç, aynı anda biri A'dan biri B'den olmak üzere birbirine doğru sabit hızlarla yola çıkıyor. Her araç karşı kente varır varmaz beklemeden geri dönüyor ve aynı hızla yoluna devam ediyor. Araçlar ilk kez A'dan 60 km uzakta karşılaşıyor. Araçların karşılıklı gelerek ikinci kez karşılaştıkları nokta ile ilk karşılaştıkları nokta arasındaki uzaklık 40 km'dir (bir aracın ötekini arkadan yakalaması karşılaşma sayılmıyor). B'den çıkan aracın hızı, A'dan çıkan aracın hızından büyük olduğuna göre A ile B kentleri arası kaç km'dir?

A) 80  
B) 100  
C) 140  
D) 160  
E) 180

**Doğru şık:** C) 140

**Çözüm (açıklama metni):** İlk karşılaşmaya kadar iki araç birlikte AB = d yolunu tamamlar ve A'dan çıkan 60 km gider. Karşılıklı gelerek ikinci karşılaşmaya kadar iki araç birlikte toplam 3d yol alır, dolayısıyla A'dan çıkan 3·60 = 180 km gitmiştir. B'den çıkan hızlı olduğundan ilk karşılaşmada B'nin yolu d − 60 > 60 ⇒ d > 120 olmalıdır. A'nın 180 km'si iki durumda değerlendirilir. (i) d ≥ 180: A henüz B'ye varmamıştır (d = 180 ise tam B'dedir), ikinci karşılaşma A'dan 180 km uzaktadır ve ilk karşılaşma noktasına uzaklığı 180 − 60 = 120 km olur; bu 40 km olamayacağından durum elenir. (ii) 120 < d < 180: A, B'ye varıp geri dönmüştür ve ikinci karşılaşma noktasının A'ya uzaklığı 2d − 180'dir. |(2d − 180) − 60| = 40 ⇒ 2d − 240 = ±40 ⇒ d = 140 veya d = 100. d = 100 hem 120 < d koşuluna hem hız koşuluna uymaz (B'nin ilk yolu 40 < 60'tır). d = 140: A 60, B 80 km gider (hız oranı 3 : 4), ikinci karşılaşma A'dan 100 km uzaktadır, 100 − 60 = 40 ✓.

**Çeldiricilerin kaynağı:** 100 — hız koşulu kullanılmadan |2d − 240| = 40'ın ikinci kökü alınmıştır (B yavaş); 80 — A'nın 180 km'sinin iki dönüş yaptığı durum (konum 180 − 2d = 20, B hızlı değil) alınmıştır, bu da hız koşuluna uymaz (B'nin ilk yolu 20 km); 160 — A'nın dönüşü hesaba katılmadan konum 180 − d alınıp |(180 − d) − 60| = 40 çözülmüştür; 180 — ikinci karşılaşmaya kadar A'nın aldığı toplam yol (3·60) mesafe sanılmıştır.

**Bağımsız çözüm:** Uzaklık 20…400, hız oranı p:q (q>p, küçük tam sayılar) için zaman adımlı benzetim: yalnız zıt yönlü karşılaşmalar sayılır; 1. karşılaşma A'dan 60 km, 2. karşılaşma 1.'den 40 km uzakta olanlar aranır → tek çözüm D = 140 (hız koşulu kaldırılırsa 80 ve 100 de çıkar).

**Neden zor (öğrenci hangi ek çıkarımı yapmadan çözemez):** İkinci karşılaşmada toplam yolun 3d olduğunu kullanmak, A'nın dönüşünü hesaba katıp konumu 2d−180 yazmak, mutlak değerin iki kökünü hız koşuluyla elemek. '3 kat yol' hilesi bilinen bir kalıp; ek zorluk iki kökün elenmesi.

**Kurgu tekrarı:** z3-mat-018/019 aynı 'iki araç karşılaşma' ailesi ama mekanizma farklı (geri dönüş, 3d); Jaccard 0,19.

**Karar:** Zor (bilinen '3 kat' hilesine dayandığı not edildi). 2. turda çözüme d ≥ 180 durumunun neden elendiği eklendi: A henüz B'ye varmadığından ikinci karşılaşma A'dan 180 km uzakta, ilk noktaya uzaklık hep 180 − 60 = 120 km (40 olamaz). Soru, şıklar ve doğru şık (140) değişmedi; yalnız açıklama metni genişledi.

