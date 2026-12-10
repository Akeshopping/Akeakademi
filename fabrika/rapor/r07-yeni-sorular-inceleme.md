# r07 · yeni Sayılar soruları (z6-mat-001…004) · soru bazlı inceleme

Her soru için: metin, şıklar, bağımsız çözüm, çeldiricilerin kaynağı, zorluk gerekçesi ve kurgu benzerliği. Kurgu benzerliği iki yoldan değerlendirildi: (1) sözcük benzerliği, 1.470 soruluk bankaya karşı `kopya-denetimi-r07.mjs` ile (eşik 0,5; en yüksek 0,26); (2) kavram taraması ve elle okuma (aşağıda her soruda). Sözcük benzerliği düşük olsa da aynı kurgunun başka sözcüklerle yazılmış hâlini kaçırabilir; bu yüzden elle okuma ayrıca yapıldı.

## z6-mat-001

**Soru:** Tahtaya 1, 2, 3, …, 10 sayıları yazılmıştır. Her adımda tahtadan herhangi iki sayı silinip yerine bu iki sayının farkının mutlak değeri yazılıyor. Tahtada tek bir sayı kalana kadar bu işlem sürdürülüyor. Tahtada son kalan sayı kaç farklı değer alabilir?

A) 4  
B) 5  
C) 9  
D) 10  
E) 11

**Doğru şık:** B) 5

**Çözüm (açıklama metni):** Her işlemde |a − b| ≤ en büyük(a, b) olduğundan tahtadaki en büyük sayı hiç artmaz; son sayı en çok 10 olabilir. Ayrıca |a − b| ile a + b aynı pariteli olduğundan tahtadaki sayıların toplamının paritesi hiç değişmez: 1 + 2 + … + 10 = 55 tek olduğundan son sayı tektir. Böylece son sayı 1, 3, 5, 7 ya da 9'dur (10 çift olduğundan olamaz). Beş değerin hepsi elde edilir; örneğin 9 için işlemler sırasıyla (1,2 → 1), (3,4 → 1), (5,7 → 2), (6,9 → 3), (8,1 → 7), (1,7 → 6), (2,6 → 4), (3,4 → 1), (10,1 → 9) biçimindedir; öteki dört değer için de işlem dizileri vardır (tüm olasılıklar kodla taranmıştır). Farklı değer sayısı 5.

**Çeldiricilerin kaynağı:** 11 — yalnız "en çok 10" düşünülüp 0'dan 10'a her değer sayılmıştır; 10 — 0 elenmiş ama parite kullanılmadan 1'den 10'a her değer sayılmıştır; 9 — 1'den 9'a her değer sayılmıştır (10 elenmiş, parite yine unutulmuştur); 4 — 9'un elde edilemeyeceği sanılıp yalnız 1, 3, 5, 7 sayılmıştır.

**Bağımsız çözüm:** Tahtadaki çoklu küme katman katman (BFS) genişletilir; 9 işlem sonunda kalan tek sayıların farklı değerleri {1, 3, 5, 7, 9} → 5. Her değer için örnek işlem dizisi var (aşağıda).

**Yapıcı örnekler:** 1 için: |1−2|, |3−4|, |5−6|, |7−8|, |9−10| (beş tane 1) → |1−1|, |1−1| → |1−0|, |0−1| ile 1. · 3 için: (1,2→1), (3,4→1), (5,6→1), (7,8→1), (9,1→8), (10,1→9), (1,8→7), (1,7→6), (9,6→3). · 5 için: (1,2→1), (3,4→1), (5,6→1), (7,8→1), (9,1→8), (1,8→7), (1,7→6), (1,6→5), (10,5→5). · 7 için: (1,2→1), (3,4→1), (5,6→1), (7,9→2), (8,1→7), (1,7→6), (1,6→5), (2,5→3), (10,3→7). · 9 için: (1,2→1), (3,4→1), (5,7→2), (6,9→3), (8,1→7), (1,7→6), (2,6→4), (3,4→1), (10,1→9). (Parantezde silinen iki sayı → yazılan fark; her dizi betikte aranarak bulundu.)

**Neden zor / orta:** İki ayrı değişmezi birlikte kullanmak: farkın büyüğü aşamayacağı (en çok 10) ve toplamın paritesinin korunduğu (55 tek). Öğrenci parite çıkarımını yapmadan 9 ya da 10 değerinde takılır (çeldiriciler tam bu iki eksikten türedi). Ek olarak beş değerin hepsinin elde edilebildiğini göstermesi gerekir.

**Kurgu benzerliği:** Sözcük benzerliği en yüksek 0,13. Elle: bankada tahta/silip-yaz/değişmez (invariant) türünden hiçbir soru yok; en yakın sayma soruları (z2-mat-017 n! sıfırları) tamamen farklı mekanizma.

**Karar:** Zor.

## z6-mat-002

**Soru:** Toplamları 20 olan, birbirinden farklı pozitif tam sayıların çarpımı hesaplanıyor. Bu çarpımın alabileceği en büyük değer kaçtır?

A) 240  
B) 264  
C) 480  
D) 720  
E) 1458

**Doğru şık:** D) 720

**Çözüm (açıklama metni):** Çarpımı büyütmek için sayıların birbirine yakın olması gerekir; 1 çarpımı değiştirmediğinden kullanılmaz (1'i başka bir sayıya eklemek çarpımı artırır). Farklı sayılarla en yakın seçim ardışık sayılardır ve 2 + 3 + 4 + 5 + 6 = 20 toplamı tam yakalar: çarpım 2·3·4·5·6 = 720. Başka ayrılışın bunu aşamadığının ispatı (k = sayı adedi): k ≥ 6 olamaz, çünkü birbirinden farklı 6 pozitif tam sayının toplamı en az 1 + 2 + 3 + 4 + 5 + 6 = 21 > 20'dir. k ≤ 4 için aritmetik-geometrik ortalama eşitsizliğinden çarpım ≤ (20/k)^k olur: k = 1 için 20, k = 2 için 100, k = 3 için (20/3)³ ≈ 296.3, k = 4 için 5⁴ = 625; hepsi 720'den küçüktür, yani dört veya daha az sayıyla çarpım 720'yi geçemez. k = 5 için sayılar a < b < c < d < e olsun. a = 1 ise çarpım b·c·d·e ve b + c + d + e = 19 olduğundan çarpım ≤ (19/4)⁴ ≈ 509.1 < 720 olur. a ≥ 2 ise b ≥ 3, c ≥ 4, d ≥ 5, e ≥ 6 olduğundan toplam en az 2 + 3 + 4 + 5 + 6 = 20'dir; toplam tam 20 olduğundan sayılar yalnız 2, 3, 4, 5, 6 olabilir ve çarpım 720 bulunur. Böylece en büyük değer 720'dir (tüm ayrılışlar ayrıca kodla taranmıştır).

**Çeldiricilerin kaynağı:** 1458 — "farklı" koşulu unutulup 3'lerden oluşan ayrılış (3·3·3·3·3·3·2) alınmıştır; 240 — 1'den başlayıp kalan fazlalık en büyük sayıya eklenmiştir (1, 2, 3, 4, 10); 264 — dört sayı alınıp fazlalık en büyüğe eklenmiştir (2, 3, 4, 11); 480 — dört sayı birbirine yakın seçilmiştir (3, 4, 5, 8) ama beş sayı daha iyi sonuç verir.

**Bağımsız çözüm:** 1…20 sayılarının tüm 2^20 alt kümesi taranır; toplamı 20 olanlar içinde en büyük çarpım 720 (tek alt küme: {2, 3, 4, 5, 6}).

**Neden zor / orta:** Öğrenci parçaların birbirine yakın olması gerektiğini, 1'in kullanılmayacağını ve farklılık koşuluyla 2+3+4+5+6'nın tam 20 ettiğini görmeden çözemez; denemeyle çözmek için 64 farklı ayrışım var. Çeldiriciler tekrarlı parçalar, 1'le başlama, dört parça seçmekten doğdu.

**Kurgu benzerliği:** Sözcük benzerliği en yüksek 0,26 (ilgisiz bir ikinci dereceden denklem sorusu). Elle: 'en büyük çarpım' ailesinden z1-mat-010 (3x + 5y = 100, x·y en büyük) ve z2-mat-015 var; ikisinde sabit doğrusal kısıt ve iki değişken var, burada parça sayısı değişken ve parçalar farklı olmak zorunda. Aynı amaç, farklı mekanizma: tekrar saymadım, ama aile yakınlığı not edildi.

**Karar:** Zor.

## z6-mat-003

**Soru:** 8/21 ile 13/34 kesirleri arasında bulunan (bu iki kesir dahil değil) bütün kesirler içinde paydası en küçük olanın pay ile paydasının toplamı kaçtır?

A) 29  
B) 47  
C) 76  
D) 123  
E) 1973

**Doğru şık:** C) 76

**Çözüm (açıklama metni):** 8/21 < p/q < 13/34 olsun. 21p − 8q = m ve 13q − 34p = n pozitif tam sayılardır (m, n ≥ 1). Birinci eşitliği 34 ile, ikinciyi 21 ile çarpıp toplarsak q·(−272 + 273) = 34m + 21n ⇒ q = 34m + 21n ≥ 34 + 21 = 55 bulunur. m = n = 1 için q = 55 ve 21p = 8·55 + 1 = 441 ⇒ p = 21; 13·55 − 34·21 = 1 olduğundan n = 1 de sağlanır. Kesir 21/55 (yaklaşık 0,3810 < 0,3818 < 0,3824) ve pay + payda = 76.

**Çeldiricilerin kaynağı:** 29 — açık aralık unutulup sol uç 8/21 seçilmiştir; 47 — sağ uç 13/34 seçilmiştir; 123 — 21/55 bulunduktan sonra aralık yeniden bölünüp 34/89 alınmıştır; 1973 — iki kesrin ortalaması alınmıştır (545/1428).

**Bağımsız çözüm:** Paydayı 1'den artırarak 8/21 < p/q < 13/34 sağlayan ilk q aranır (tam sayı çapraz çarpımla): q = 55, tek pay p = 21 → 76.

**Neden zor / orta:** Tarama q = 55'e kadar uzar; kısa yol 21p − 8q ≥ 1 ve 13q − 34p ≥ 1 eşitsizliklerini 34 ve 21 ile çarpıp toplayarak q = 34m + 21n elde etmektir (komşu kesir fikri). Öğrenci bu birleştirmeyi yapmadan elle taramaya mahkûm kalır.

**Kurgu benzerliği:** Sözcük benzerliği en yüksek 0,15. Elle: bankada 'iki kesir arasındaki kesir' ya da 'en küçük paydalı kesir' sorusu yok (taradım: 'arasında … kesir', 'paydası en küçük' eşleşmesi 0). DURUM: YKS tarzı için öğretmen incelemesi bekliyor — matematik doğrulandı, ama bu kurgunun YKS tarzına uyup uymadığına öğretmen karar vermeli.

**Karar:** Zor (matematik doğrulandı) · YKS tarzı için öğretmen incelemesi BEKLİYOR; onaylanmadan öğrenci bankasına girmemeli.

## z6-mat-004

**Soru:** Bir pozitif gerçek sayının tam kısmı, o sayının ondalık yazılışında virgülden önceki kısımdır (örneğin 5,83 sayısının tam kısmı 5'tir). n = 1, 2, 3, …, 50 için √n sayılarının tam kısımlarının toplamı kaçtır?

A) 203  
B) 210  
C) 217  
D) 260  
E) 308

**Doğru şık:** C) 217

**Çözüm (açıklama metni):** √n'nin tam kısmı k olması için k² ≤ n ≤ k² + 2k, yani k değeri tam (2k + 1) tane n için alınır. n = 1…50 için: k = 1 için 3 sayı, k = 2 için 5, k = 3 için 7, k = 4 için 9, k = 5 için 11, k = 6 için 13 sayı (n = 36…48), k = 7 için yalnızca n = 49 ve 50 (2 sayı). Toplam = 1·3 + 2·5 + 3·7 + 4·9 + 5·11 + 6·13 + 7·2 = 3 + 10 + 21 + 36 + 55 + 78 + 14 = 217.

**Çeldiricilerin kaynağı:** 308 — son grup eksik bırakılmayıp tam sayılmıştır (7·15 = 105); 203 — 49 ve 50 hiç toplanmamıştır; 210 — yalnız 50 atlanmıştır; 260 — tam kare olmayan her n için tam kısım yerine bir üst tam sayı alınmıştır.

**Bağımsız çözüm:** n = 1…50 için en büyük k: k·k ≤ n tam sayı aritmetiğiyle bulunup toplanır → 217.

**Neden zor / orta:** (Orta'ya ayrıldığı için zor gerekçesi yok.) Gruplama ve (2k+1) sayma tanıdık kalıp; ek çıkarım gerektirmiyor, yalnız son kısmi grup (49, 50) dikkat ister.

**Kurgu benzerliği:** Sözcük benzerliği en yüksek 0,19. Elle: bankada 'tam kısım' / 'karekökün tam kısmı' sorusu yok (taradım: 'tam kısım', '⌊', '[√' eşleşmesi 0).

**Karar:** ORTA (r07-orta-banka.json içinde).

