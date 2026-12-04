# r11 · sözel şık kalitesi · 8 soruluk örnek düzeltme

Durum: **İNSAN İNCELEMESİ BEKLİYOR.** Hiçbir soru yayıma hazır değil; D1'e aktarılmadı, öğrenciye yayımlanmadı. r10 dosyaları değişmedi; r11 dosyaları (`cikti/r11-*.json`) yalnız şıkları, cevap konumunu ve açıklamayı farklı üretir. Etiketler (zor/orta) **değişmedi**; hiçbir soru yükseltilmedi.

Yazım ve ölçüm aynı modelin (benim) işidir; otomatik ölçüm yalnız uzunluk/biçim ipuçlarına bakar. Şıkların gerçekten ipucusuz olup olmadığını **insan kör çözümü** gösterir (`r11-sozel-kor-inceleme.md`); bu rapor onun yerine geçmez. Otomatik doğrulayıcıların ve testlerin geçmesi editör onayı değildir.

## İkinci tur: kör çözüm geri bildirimi

Bağımsız kör çözüm: 8 sorunun 8'i anahtarla uyuştu, ikinci doğru şık bulunmadı. **Bu, şıkların iyi olduğunu kanıtlamaz**: yanlışlar konu dışı ya da açıkça ters olunca da 8/8 çıkar; K7 ve K8'de tam bu durum vardı. K numaraları (kör dosyadaki sıra): K1 z4-turkce-007, K2 z4-turkce-006, K3 z3-turkce-013, K4 z3-turkce-008, K5 z4-turkce-008, K6 z2-turkce-016, K7 z2-turkce-013, K8 z3-turkce-006

Yapılan düzeltmeler:
- **K1 (z4-turkce-007):** anahtarda 'ikinci cevap' metni şık harflerini elle yazıyordu ve eski sıraya göre yanlıştı ('B ayrıntı'; B doğru şıktı, ayrıntı olan A). Taramada aynı hatanın başka yerlerde de olduğu görüldü: z4-turkce-006'nın değişiklik notu (ikna/saklama harfleri), z4-turkce-008'in ikinci-cevap ve değişiklik notları ('B şıkkı süre ölçütü'; doğrusu C). Bütün serbest metinlerde harfler artık yer tutucuyla (doğru şıkkın harfi, n. yanlışın harfi) son sıraya göre otomatik üretiliyor; denetim betiği ham metinde elle yazılmış harf arıyor.
- **K4 (z3-turkce-008):** E şıkkının 'kovuklu ağaç sayısı artamaz, eski ağaçların kesilmesiyle azalır' gerekçesi kesin değildi (kesilmeyen daha genç ağaçlar kırk yaşına ulaşabilir). Şık, metinden kesin elenebilen biçimde değiştirildi: 'yuvaların yeni dikilen fidanların kovuklarına kurulması' (fidanlar en fazla yirmi yaşında, kovuk için kırk yaş gerekir).
- **K7 (z2-turkce-013):** açıkça ters ('kilitli saklanma') ve konu dışı ('sessizlik') şıklar, benzetmenin makul yanlış okumalarıyla değiştirildi: anahtar = dışarıdan rehberlik; kapalı kapı = zor anlaşılan kitap.
- **K8 (z3-turkce-006):** konudan ve çelişkiden uzak iki şık ('dumandan rahatsız olan', 'spor yapıp iyi hisseden') uyumsuzlukla ilgili iki çeldiriciyle değiştirildi: rahatsızlığı dikkat dağıtarak bastırma; çelişkiyi fark edip suçluluk duyma (giderilmeyen uyumsuzluk).
- Üç gerekçe yumuşatıldı, çünkü kesinlikten fazlasını söylüyordu: z4-turkce-006 D ('kaçınılmaz'), z4-turkce-008 D ('yazar önemsiz saymaz'), z3-turkce-013 B ('tersini söyler').
- **Doğrudan tekrar** her soru için işaretlendi (aşağıdaki tablo; rapor ve anahtarda da var).

**K4, K7 ve K8'in şıkları değişti: önceki 8/8 sonucu bu üç soru için artık geçerli değil, yeniden çözülmeleri gerekir.** K1, K2, K3, K5 ve K6'nın şıkları aynı kaldı; yalnız anahtar/rapor metinleri düzeldi.

## Üçüncü tur (K4 zaman açığı)

K4'te E şıkkı süre sınırı olmadan yazılmıştı; soru 'önümüzdeki yıllarda' dediği için fidanlar ileride kırk yaşına ulaşabilir ve şık bu kadar geniş bir ufukta yanlış sayılamazdı. E şıkkı 'önümüzdeki on yıl içinde' ile sınırlandı ve gerekçe buna göre yeniden yazıldı (fidanlar bugün en fazla yirmi yaşında; on yıl sonra en fazla otuz; kırk yaş şartı sağlanmaz). A şıkkı da on yıllık pencereyle sınırlıydı. İki şık yalnız on yıllık pencere için yanlıştır; bu bilinçli bir sınırdır.

K7 ve K8'in yeni şıkları ekibin içerik incelemesinde daha iyi bulundu; ancak inceleyenler önceki anahtarı gördüğü için bu inceleme **yeni bir kör çözüm olarak kaydedilmedi**. K4, K7 ve K8 için kör çözüm hâlâ bekliyor.

## Seçilen 8 soru
Zorunlu üçü: z4-turkce-006, z2-turkce-016, z3-turkce-008. Uzunluk ipucu en belirgin beş soru (doğru şık / dört yanlışın ortalaması): z4-turkce-007 (2,08), z3-turkce-006 (1,93), z4-turkce-008 (1,88), z3-turkce-013 (1,78), z2-turkce-013 (1,763). Sırada z2-turkce-012 vardı (1,761, ikisi arasındaki fark yok denecek kadar küçük; z2-turkce-013'ün şıkları ayrıca karışık biçimdeydi, bu yüzden onu seçtim). z4-turkce-002'yi almadım: şıkları sayı, uzunluk ipucu taşımaz.

## Özet tablo
| Soru | Etiket | Doğru şık konumu | Önce: doğru / yanlış ort. | Sonra: doğru / yanlış ort. | Doğru şık tek başına en uzun mu |
|---|---|---|---|---|---|
| z4-turkce-006 | ORTA | E → B (açıklamadaki harfler güncellendi) | 75 / 56.3 | 67 / 66 | evet → hayır |
| z2-turkce-016 | ORTA | C (değişmedi) | 120 / 80.8 | 112 / 111.3 | evet → hayır |
| z3-turkce-008 | ORTA | A → D (açıklamadaki harfler güncellendi) | 58 / 45 | 76 / 85.8 | evet → hayır |
| z4-turkce-007 | ORTA | A → B (açıklamadaki harfler güncellendi) | 106 / 51 | 84 / 83.3 | evet → hayır |
| z3-turkce-006 | ORTA | A → C (açıklamadaki harfler güncellendi) | 122 / 63.3 | 106 / 100.5 | evet → hayır |
| z4-turkce-008 | ORTA | D → A (açıklamadaki harfler güncellendi) | 84 / 44.8 | 84 / 83.5 | evet → hayır |
| z3-turkce-013 | ORTA | E → D (açıklamadaki harfler güncellendi) | 74 / 41.5 | 88 / 85.3 | evet → hayır |
| z2-turkce-013 | ORTA | B → C (açıklamadaki harfler güncellendi) | 67 / 38 | 67 / 65.5 | evet → hayır |

Ölçüm (ayrıntı: `r11-sik-olcum.md`): 8 soruda doğru şığın tek başına en uzun olduğu soru sayısı **8 → 0**; oran ≥ 1,30 olan soru **7 → 0**; biçim ipucu (tek şıkta nokta, virgül, tırnak, rakam ya da aşırılık deseni) **5 → 0**. Metinle sözcük örtüşmesi en yüksek şıkkın doğru şık olduğu soru sayısı **3 → 3** (beklenen rastgele sayı 1,6); doğru şık metinden çıkarıldığı için bir ölçüde doğaldır, bu ipucu giderilmedi. Kalan 34 sözel soruya dokunulmadı: onlarda ipucu aynen sürüyor.

**Şık uzunluklarını eşitlemek kalite kanıtı değildir.** Uzunluk/biçim dengesi yalnız bir ipucunu kaldırır; çeldiricilerin makul olup olmadığını, tek doğru cevap bulunup bulunmadığını göstermez. Bu ölçüt ancak insan kör çözümü ve çeldirici içeriğinin kendisi incelenerek yorumlanabilir.

## Doğrudan tekrar işaretleri
| Soru | Sınıf | Not |
|---|---|---|
| z4-turkce-006 | YENİDEN İFADE (tek adım) | Doğru şık, parçadaki 'görüntü… kurgu… müzik… yönetmenin kararlarıdır' cümlesinin kısa yeniden ifadesidir; cümle neredeyse aynen alınabilir. |
| z2-turkce-016 | UYGULAMA (tekrar yok) | Doğru şık parçadaki hiçbir cümleyi tekrar etmez; tanımı yeni bir senaryoya uygulamayı ister (ilgisiz sayı → tahminin o sayıya çekilmesi). |
| z3-turkce-008 | ÇIKARIM (tekrar yok) | Üç bilgi birleştirilir; doğru şık parçadaki hiçbir cümleyi tekrar etmez (yalnız 'kovuk' ve 'yuva' sözcükleri ortaktır). |
| z4-turkce-007 | DOĞRUDAN TEKRAR | Doğru şık, parçanın son cümlesindeki 'okunanın bir bölümünden vazgeçmek' ifadesini aynen taşır; ana düşünce metin eşleştirmesiyle de bulunabilir. (Yanlış şıklardan biri de parçanın ilk cümlesini aynen kopyalar; yani 'metinden birebir alınan şık' tek başına doğruyu göstermez.) |
| z3-turkce-006 | UYGULAMA (tekrar yok) | Doğru şık tanımı yeni bir senaryoya uygular; parçadaki 'yeni gerekçeler' ifadesi tekrar edilmez, 'dedesinin hasta olmaması' somut bir gerekçedir. |
| z4-turkce-008 | DOĞRUDAN YENİDEN İFADE | Doğru şık, 'ilk kez gelen kalabalık… ne ölçüde ilgi uyandırdığını değil, yalnızca ne ölçüde duyulduğunu gösterir' cümlesinin neredeyse sözcük sözcük yeniden ifadesidir ('duyulduğunu' → 'tanındığını'); çıkarım gerekmez. |
| z3-turkce-013 | YENİDEN İFADE (iki cümle) | Doğru şık, parçanın iki cümlesini ('bir ölçüye kadar' yarar, 'eşiği aştığında' güçleştirir) sözcükleri değiştirerek yan yana koyar; eşleştirmeyle de bulunabilir. |
| z2-turkce-013 | KISMEN TEKRAR + yorum | Doğru şık 'okurun merakı' ifadesini parçadan alır; ayrıca kapı = kitap, anahtar = merak eşlemesini çözmeyi ister. |

Doğrudan tekrar eden doğru şıklar (z4-turkce-007, z4-turkce-008; kısmen z3-turkce-013, z4-turkce-006, z2-turkce-013) metin eşleştirmesiyle de bulunabilir; bu, bu sorulardaki ORTA etiketiyle uyumludur. z2-turkce-016, z3-turkce-006 ve z3-turkce-008'de doğru cevap parçadan doğrudan alınamaz.

## Yöntem
Beş şık anlam ve biçim bakımından aynı tür yapıldı (hepsi isim öbeği ya da hepsi tam cümle). Yanlışlar uzatılmadı; metne yakın, ama metindeki belirli bir bilgiyle açıkça elenebilen senaryolar ya da genellemeler olarak yazıldı. Doğru şık konumu elle seçildi (B, C ve D az kullanıldığı için); açıklamadaki harfler son sıradan otomatik üretildi.

---

## 1. z4-turkce-006

**Etiket:** ORTA (değişmedi).

**Parça:** Bazı eleştirmenler, belgesel filmlerin gerçeği olduğu gibi yansıttığını söyler. Oysa hangi görüntünün çekileceği, hangisinin kurguda bırakılacağı ve sahnenin hangi müzikle verileceği yönetmenin kararlarıdır. Belgesel gerçeği göstermez; gerçeğe dair bir yorum sunar.

**Soru:** Yazar, eleştirmenlerin görüşüne hangi gerekçeyle karşı çıkmaktadır?

**ÖNCE** (işaretli cevap E; uzunluklar karakter):  
A) Belgesellerde kullanılan görüntülerin çoğunun gerçek dışı olması _(64)_  
B) Belgesellerin yalnızca müzik aracılığıyla etki yaratmaya çalışması _(66)_  
C) Yönetmenlerin gerçeği izleyiciden bilerek saklaması _(51)_  
D) Belgeselin izleyiciyi ikna etmeyi amaçlaması _(44)_  
E) Yönetmenin seçimleri, filmi gerçeğin olduğu gibi aktarımı olmaktan çıkarır.  ✅ _(75)_

**SONRA** (işaretli cevap B; uzunluklar karakter):  
A) Belgesellerde kullanılan görüntülerin çoğunun gerçek dışı olması _(64)_  
B) Çekim, kurgu ve müzik seçimlerinin yönetmenin kararına bağlı olması  ✅ _(67)_  
C) Belgesellerin, yalnızca müzik aracılığıyla etki yaratmaya çalışması _(67)_  
D) Yönetmenlerin, gerçeği izleyiciden bilerek saklamaya çalışması _(62)_  
E) Belgesellerin gerçeği anlatmaktan çok izleyiciyi ikna etmeyi amaçlaması _(71)_

**Doğru şık konumu:** E → B (açıklamadaki harfler güncellendi).

**Uzunluk:** önce doğru 75, yanlış ortalaması 56.3 (oran 1.33); sonra doğru 67, yanlış ortalaması 66 (oran 1.02).

**Doğru şık neden doğru:** Yazarın gerekçesi, çekim, kurgu ve müzik seçimlerinin yönetmene ait olmasıdır; seçim varsa gerçek 'olduğu gibi' yansımaz.  
Metin dayanağı: 'Hangi görüntünün çekileceği, hangisinin kurguda bırakılacağı ve sahnenin hangi müzikle verileceği yönetmenin kararlarıdır' ve 'gerçeğe dair bir yorum sunar'.

**Dört yanlış neden elendi (SONRA):**
- A) Metinde görüntülerin gerçek dışı olduğundan söz edilmez; sorun sahtelik değil seçimdir.
- C) Müzik, sayılan üç karardan yalnız biridir; 'yalnızca' aşırılığı metinde yoktur.
- D) Yazar kasıt ya da gizleme ileri sürmez; yalnızca seçimlerin bir yorum ortaya çıkardığını söyler.
- E) İkna amacı metinde geçmez; yazarın karşı çıkış gerekçesi amaç değil, seçimdir.

**Doğru şık metni parçadan doğrudan alıyor mu:** YENİDEN İFADE (tek adım). Doğru şık, parçadaki 'görüntü… kurgu… müzik… yönetmenin kararlarıdır' cümlesinin kısa yeniden ifadesidir; cümle neredeyse aynen alınabilir.

**Olası ikinci cevap değerlendirmesi:** Düşük. A, 'Belgesel gerçeği göstermez' cümlesine dayanarak seçilebilir gibi görünür; ama metin görüntülerin sahte olduğunu değil, seçilmiş olduğunu söyler. Beş şık da aynı biçimde (-ma/-me isim öbeği) olduğundan doğru şık biçimle ayrılmaz.

**Ne değişti:** Eski sürümde yalnız doğru şık tam cümleydi (nokta ile bitiyordu), dört yanlış isim öbeğiydi. Beşi de aynı biçime (-ması/-mesi ile biten isim öbeği) getirildi; doğru şık artık en uzun değil. E, 'ikna' fikrini koruyarak daha dolgun yazıldı; D şıkkındaki 'bilerek saklama' (kasıt) fikri aynı kaldı.

**Öğretmen kararı:** ☐ yayıma uygun  ☐ düzeltilmeli  ☐ elenmeli · Not: ________

---

## 2. z2-turkce-016

**Etiket:** ORTA (değişmedi).

**Parça:** Çıpalama, bir karar verirken karşılaşılan ilk sayısal değerin, sonraki tahmin ve yargıları kendine yaklaştırmasıdır. Kişi, bu ilk değerin kararla gerçek bir ilgisi olmasa bile ona yakın bir sonuca varır.

**Soru:** Aşağıdakilerden hangisi çıpalamaya örnektir?

**ÖNCE** (işaretli cevap C; uzunluklar karakter):  
A) Hava durumu raporunda yağmur görüp yanına şemsiye alan kişinin ıslanmaktan kurtulması _(85)_  
B) Arkadaşının önerisi üzerine bir romanı okuyan kişinin kitabı beğenmesi _(70)_  
C) Bir ceketin etiketinde önce 900 TL yazılı olduğunu görüp sonra 600 TL'ye satıldığını öğrenen kişinin ceketi ucuz bulması  ✅ _(120)_  
D) Sınav stresi yüzünden bildiği bir bilgiyi hatırlayamayan öğrencinin düşük not alması _(84)_  
E) Tanıdığı markaya güvendiği için yeni bir markayı denemeyen kişinin eski ürünü alması _(84)_

**SONRA** (işaretli cevap C; uzunluklar karakter):  
A) Hava durumu raporunda yağış olasılığının yüzde 90 olduğunu görüp yanına şemsiye alan kişinin ıslanmaktan kurtulması _(115)_  
B) Arkadaşının güçlü önerisi üzerine bir romanı okuyan kişinin, kitabı beğenip yazarın diğer kitaplarını da araması _(112)_  
C) Şans çarkında 65 çıkan kişinin, ardından bir kentin nüfusunu tahmin ederken 65 bin dolayında bir değer söylemesi  ✅ _(112)_  
D) Sınav stresi yüzünden bildiği bir bilgiyi hatırlayamayan öğrencinin, sınavdan beklediğinden düşük not alması _(108)_  
E) Yıllardır kullandığı markaya güvendiği için yeni bir markayı denemeyen kişinin her seferinde aynı ürünü alması _(110)_

**Doğru şık konumu:** C (değişmedi).

**Uzunluk:** önce doğru 120, yanlış ortalaması 80.8 (oran 1.49); sonra doğru 112, yanlış ortalaması 111.3 (oran 1.01).

**Doğru şık neden doğru:** Çarkta çıkan sayının nüfusla hiçbir ilgisi yoktur; buna rağmen sonraki tahmin ona yaklaşmıştır. Tanımdaki 'gerçek bir ilgisi olmasa bile' koşulu tam budur.  
Metin dayanağı: 'Çıpalama, karşılaşılan ilk sayısal değerin sonraki tahmin ve yargıları kendine yaklaştırmasıdır' ve 'ilk değerin kararla gerçek bir ilgisi olmasa bile'.

**Dört yanlış neden elendi (SONRA):**
- A) Sayı kararla doğrudan ilgilidir (yağış olasılığı); kişi bilgiye dayanarak akılcı karar verir, ilgisiz bir sayıya yaklaşan bir tahmin yoktur.
- B) Öneriye ve beğeniye dayanır; ilk sayısal değer yoktur.
- D) Kaygının belleğe etkisidir; ilk sayısal değerin yargıyı çekmesi söz konusu değildir.
- E) Aşinalık ve alışkanlıktır; sayısal bir çıpa yoktur.

**Doğru şık metni parçadan doğrudan alıyor mu:** UYGULAMA (tekrar yok). Doğru şık parçadaki hiçbir cümleyi tekrar etmez; tanımı yeni bir senaryoya uygulamayı ister (ilgisiz sayı → tahminin o sayıya çekilmesi).

**Olası ikinci cevap değerlendirmesi:** Düşük. A şıkkında da sayı geçer (yüzde 90), ama bu sayı karara gerçekten ilişkindir ve tahmin ona çekilmemiştir; tanımın 'gerçek bir ilgisi olmasa bile' ölçütü bu iki durumu ayırır. Bu şık bilerek sayılı bırakıldı: 'sayı geçiyorsa çıpalamadır' kestirmesini kapatır.

**Ne değişti:** Eski örnek (etikette 900 TL, 600 TL'ye satış) gerçek bir fiyat düşüşüydü; 900 TL gerçek bilgi sayılabileceğinden 'gerçek indirim' ile çıpalama karışıyordu ve 'ilgisi olmasa bile' koşulu sınanmıyordu. İndirim senaryosu tamamen çıkarıldı; çıpa, karara hiç ilgisi olmayan bir sayı (şans çarkı) yapıldı. Yanlışlar eşit ayrıntıda somut senaryolar olarak yazıldı.

**Öğretmen kararı:** ☐ yayıma uygun  ☐ düzeltilmeli  ☐ elenmeli · Not: ________

---

## 3. z3-turkce-008

**Etiket:** ORTA (değişmedi). ORTA (değişmedi). Çeldiriciler güçlendi, A şıkkı iki sayıyı birlikte kullandırıyor; 'zor' için öğretmen kararı gerekir. Otomatik yükseltme yapılmadı.

**Parça:** Kentteki kuş türlerinin çoğu ağaç kovuklarında yuva yapar. Bir ağaçta kovuk oluşması için ağacın en az kırk yaşında olması gerekir. Kentte son yirmi yılda eski ağaçların büyük bölümü kesildi ve yerlerine fidan dikildi.

**Soru:** Bu parçaya göre önümüzdeki yıllarda kentte aşağıdakilerden hangisinin görülmesi beklenir?

**ÖNCE** (işaretli cevap A; uzunluklar karakter):  
A) Kovukta yuva yapan kuş türlerinin yuva bulmakta zorlanması  ✅ _(58)_  
B) Dikilen fidanlar nedeniyle kuş türlerinin hemen artması _(55)_  
C) Kuşların yuvalarını yere yapmaya başlaması _(42)_  
D) Ağaçlarda kovuk oluşumunun hızlanması _(37)_  
E) Bütün kuş türlerinin kentten tümüyle ayrılması _(46)_

**SONRA** (işaretli cevap D; uzunluklar karakter):  
A) Dikilen fidanlar büyüdükçe kovukta yuva yapan türlerin önümüzdeki on yıl içinde eski sayısına ulaşması _(102)_  
B) Kovukta yuva yapmayan türlerin de yuva sıkıntısı yaşayarak kentten ayrılması _(76)_  
C) Kentteki kuş türlerinin tamamının yuva bulmakta zorlanması _(58)_  
D) Kovukta yuva yapan kuş türlerinin kentte uygun yuva yeri bulmakta zorlanması  ✅ _(76)_  
E) Kovukta yuva yapan türlerin yuvalarını önümüzdeki on yıl içinde yeni dikilen fidanların kovuklarına kurması _(107)_

**Doğru şık konumu:** A → D (açıklamadaki harfler güncellendi).

**Uzunluk:** önce doğru 58, yanlış ortalaması 45 (oran 1.29); sonra doğru 76, yanlış ortalaması 85.8 (oran 0.89).

**Doğru şık neden doğru:** Fidanların en fazla yirmi yaşında olması ve kovuk için kırk yaş gerekmesi nedeniyle kovuklu yeni ağaç uzun süre oluşmayacaktır; eski ağaçlar da kesildiğinden kovukta yuva yapan türler zorlanır.  
Metin dayanağı: Üç bilgi: kuşların çoğu kovukta yuva yapar; kovuk için ağaç en az kırk yaşında olmalı; son yirmi yılda eski ağaçlar kesilip yerine fidan dikilmiştir.

**Dört yanlış neden elendi (SONRA):**
- A) Fidanlar son yirmi yılda dikildi, yani en fazla yirmi yaşındadır; on yıl sonra en fazla otuz yaşında olurlar, kırk yaşa ulaşmazlar. Üç bilgiyi birlikte kullanınca elenir.
- B) Metin kovukta yuva yapmayan türler hakkında bilgi vermez; onların yuva sıkıntısı yaşayacağı ya da kentten ayrılacağı çıkarılamaz.
- C) Metin 'çoğu' der; kovukta yuva yapmayan türlerin durumu bilinmez. 'Tamamı' metinden çıkarılamaz.
- E) Kovuk oluşması için en az kırk yaş gerekir. Fidanlar son yirmi yılda dikildi, bugün en fazla yirmi yaşındadır; on yıl sonra en fazla otuz yaşında olurlar, kırk yaşa ulaşmazlar. (Bugünden sonra dikilecek fidanlar daha da gençtir.) Bu süre içinde fidanlarda kovuk bulunmaz.

**Doğru şık metni parçadan doğrudan alıyor mu:** ÇIKARIM (tekrar yok). Üç bilgi birleştirilir; doğru şık parçadaki hiçbir cümleyi tekrar etmez (yalnız 'kovuk' ve 'yuva' sözcükleri ortaktır).

**Olası ikinci cevap değerlendirmesi:** Düşük–orta. C ('tamamı'), doğru şıkla aynı kalıbı taşıdığı için dikkatsiz okuyanı çeker; ama yalnız 'çoğu' bilgisiyle desteklenemez. Bu şık bilerek güçlü bırakıldı; öğretmen çok sert bulursa 'tamamı' yerine daha hafif bir genelleme yazılabilir.

**Ne değişti:** Eski çeldiriciler ('hemen artması', 'yere yuva', 'tümüyle ayrılması', 'kovuk oluşumunun hızlanması') kolayca elenen uç ifadelerdi. Yeni çeldiriciler metindeki sayıları (kırk yaş, yirmi yıl) ve 'çoğu' bilgisini kullanır; A ve E şıkları ('önümüzdeki on yıl içinde') aritmetik bir adım gerektirir ve süreyle sınırlıdır, çünkü 'önümüzdeki yıllarda' ifadesi uzun vadeyi de kapsar (fidanlar daha sonra kırk yaşına ulaşır); bu iki şık yalnız on yıllık pencere için yanlıştır. Etiket ORTA kalır; çeldiriciler güçlendiği için zor adayı sayılıp sayılmayacağı öğretmen kararına bırakıldı.

**Öğretmen kararı:** ☐ yayıma uygun  ☐ düzeltilmeli  ☐ elenmeli · Not: ________

---

## 4. z4-turkce-007

**Etiket:** ORTA (değişmedi).

**Parça:** Hızlı okuma teknikleri, göz hareketlerini azaltarak okuma süresini kısalttığını vaat eder. Yapılan çalışmalar, bu tekniklerle okunan metinlerde sözcüklerin atlandığını ve anlama düzeyinin belirgin biçimde düştüğünü gösteriyor. Hızı artıran şey okumanın kendisi değil, okunanın bir bölümünden vazgeçmektir.

**Soru:** Bu parçanın ana düşüncesi aşağıdakilerden hangisidir?

**ÖNCE** (işaretli cevap A; uzunluklar karakter):  
A) Hızlı okuma teknikleri, anlamdan vazgeçirerek hız kazandırdığı için gerçek bir okuma hızı artışı sağlamaz.  ✅ _(106)_  
B) Hızlı okuma teknikleri göz hareketlerini azaltır. _(49)_  
C) Okuma hızı arttıkça anlama düzeyi düşer. _(40)_  
D) Hızlı okuma teknikleri herkes için zararlıdır. _(46)_  
E) Çalışmalar, okuma tekniklerinin hiçbir işe yaramadığını göstermiştir. _(69)_

**SONRA** (işaretli cevap B; uzunluklar karakter):  
A) Hızlı okuma teknikleri, göz hareketlerini azaltarak okuma süresini kısaltmayı vaat eder. _(88)_  
B) Hızlı okuma tekniklerindeki hız kazancı, okunanın bir bölümünden vazgeçmekten gelir.  ✅ _(84)_  
C) Okuma hızı arttıkça anlama düzeyi düşer; bu yüzden okumada yavaşlık yeğlenmelidir. _(82)_  
D) Hızlı okuma teknikleri tüm okuyucular için zararlı olduğundan kullanılmamalıdır. _(80)_  
E) Yapılan çalışmalar, hızlı okuma tekniklerinin hiçbir işe yaramadığını göstermiştir. _(83)_

**Doğru şık konumu:** A → B (açıklamadaki harfler güncellendi).

**Uzunluk:** önce doğru 106, yanlış ortalaması 51 (oran 2.08); sonra doğru 84, yanlış ortalaması 83.3 (oran 1.01).

**Doğru şık neden doğru:** Parça, bu tekniklerdeki hız kazancının okunanın bir kısmından vazgeçmekten geldiğini, dolayısıyla gerçek bir okuma hızı artışı olmadığını savunur.  
Metin dayanağı: Son cümle: 'Hızı artıran şey okumanın kendisi değil, okunanın bir bölümünden vazgeçmektir'; önceki cümle sözcüklerin atlandığını ve anlamanın düştüğünü söyler.

**Dört yanlış neden elendi (SONRA):**
- A) Parçanın ilk cümlesindeki bir ayrıntıdır; yazarın asıl savı değil, eleştirdiği vaattir.
- C) Parça yalnız bu tekniklerle okunan metinlerden söz eder; 'yavaş okuma yeğlenmeli' önerisi metinde yoktur, genel bir sonuca vardırılmıştır.
- D) 'Tüm okuyucular için zararlı' ve 'kullanılmamalı' metinde yoktur; yazar hız kazancının niteliğini sorgular.
- E) Metin 'hiçbir işe yaramama' demez; hız kazancının anlamdan vazgeçmekle elde edildiğini söyler.

**Doğru şık metni parçadan doğrudan alıyor mu:** DOĞRUDAN TEKRAR. Doğru şık, parçanın son cümlesindeki 'okunanın bir bölümünden vazgeçmek' ifadesini aynen taşır; ana düşünce metin eşleştirmesiyle de bulunabilir. (Yanlış şıklardan biri de parçanın ilk cümlesini aynen kopyalar; yani 'metinden birebir alınan şık' tek başına doğruyu göstermez.)

**Olası ikinci cevap değerlendirmesi:** Düşük. Ana düşünce sorusunda tek şık parçanın son cümlesindeki sonucu taşır; A parçanın ilk cümlesindeki bir ayrıntı (eleştirilen vaat), C metinde olmayan bir öneri ekleyen genelleme, D metinde olmayan bir yargı, E metinde olmayan bir bulgudur.

**Ne değişti:** Eski sürümde doğru şık 106 karakterlik tam cümle, yanlışlar 40–50 karakterlik kısa parçalardı. Beş şık da tam cümle ve benzer uzunlukta yazıldı. Aşırılık sözcüğü iki yanlışta (D, E) kaldı; 'çoğu yanlışta aşırılık var' kalıbı kırıldı: C, aşırılık sözcüğü yerine metinde olmayan bir öneriyi ('yavaşlık yeğlenmeli') ekleyen genelleme olarak yazıldı.

**Öğretmen kararı:** ☐ yayıma uygun  ☐ düzeltilmeli  ☐ elenmeli · Not: ________

---

## 5. z3-turkce-006

**Etiket:** ORTA (değişmedi).

**Parça:** Bilişsel uyumsuzluk, kişinin inançlarıyla davranışları çeliştiğinde duyduğu rahatsızlıktır. Kişi bu rahatsızlığı davranışını değiştirmek yerine, davranışına yeni gerekçeler bularak da giderebilir.

**Soru:** Aşağıdakilerden hangisi bilişsel uyumsuzluğun davranışa yeni gerekçeler bulunarak giderilmesine örnektir?

**ÖNCE** (işaretli cevap A; uzunluklar karakter):  
A) Sigaranın zararlı olduğuna inanan birinin, içmeyi sürdürürken 'dedem de içti, bir şey olmadı' diyerek kendini rahatlatması  ✅ _(122)_  
B) Sigaranın zararlarını öğrenen birinin sigarayı bırakması _(56)_  
C) Sigara içmeyen birinin sigara dumanından rahatsız olması _(56)_  
D) Sigaranın zararlı olduğunu bilmeyen birinin sigara içmesi _(57)_  
E) Zararlı olduğuna inandığı bir ürünü hiç satın almayan birinin kendini iyi hissetmesi _(84)_

**SONRA** (işaretli cevap C; uzunluklar karakter):  
A) Sigaranın zararlı olduğuna inanan birinin, duyduğu rahatsızlığı unutmak için sigara içerken müzik dinlemesi _(107)_  
B) Sigaranın zararlı olduğuna inanan birinin, duyduğu rahatsızlıktan kurtulmak için sigarayı tamamen bırakması _(107)_  
C) Sigaranın zararlı olduğuna inanan birinin, içmeyi sürdürürken dedesinin hasta olmadığına bakıp rahatlaması  ✅ _(106)_  
D) Sigaranın zararlı olduğunu bilmeyen birinin, arkadaşlarının etkisiyle sigara içmeye başlaması _(93)_  
E) Sigaranın zararlı olduğuna inandığı hâlde içen birinin, bu çelişkiyi fark edip suçluluk duyması _(95)_

**Doğru şık konumu:** A → C (açıklamadaki harfler güncellendi).

**Uzunluk:** önce doğru 122, yanlış ortalaması 63.3 (oran 1.93); sonra doğru 106, yanlış ortalaması 100.5 (oran 1.05).

**Doğru şık neden doğru:** Kişi zararlı olduğuna inandığı hâlde içer (çelişki); davranışını değiştirmez, 'dedem de içti, hasta olmadı' gerekçesini bularak rahatlar.  
Metin dayanağı: Tanım: inançla davranış çeliştiğinde duyulan rahatsızlık; ikinci cümle: rahatsızlık 'davranışını değiştirmek yerine, davranışına yeni gerekçeler bularak' da giderilebilir.

**Dört yanlış neden elendi (SONRA):**
- A) Rahatsızlık, yeni bir gerekçe bulunarak değil, dikkat başka yöne çekilerek bastırılır; parçadaki 'yeni gerekçe' yolu burada yoktur.
- B) Rahatsızlık davranış değiştirilerek giderilir; parça tam tersini ('değiştirmek yerine') söyler.
- D) Kişi zararı bilmediği için inanç–davranış çelişkisi doğmaz.
- E) Burada yalnız uyumsuzluğun kendisi (rahatsızlık) anlatılır; rahatsızlığın giderilmesi ya da yeni bir gerekçe bulunması yoktur.

**Doğru şık metni parçadan doğrudan alıyor mu:** UYGULAMA (tekrar yok). Doğru şık tanımı yeni bir senaryoya uygular; parçadaki 'yeni gerekçeler' ifadesi tekrar edilmez, 'dedesinin hasta olmaması' somut bir gerekçedir.

**Olası ikinci cevap değerlendirmesi:** Düşük. B, parçanın karşı karşıya koyduğu iki yoldan 'davranışı değiştirme' yoludur; soru ise gerekçe bulma yolunu sorar. E uyumsuzluğun kendisini anlatır, giderilmesini değil; A üçüncü bir yol (dikkat dağıtma) gösterir. Doğru şık ve B aynı cümleyle başlar; ayırt edici olan yalnız çözüm yoludur.

**Ne değişti:** Eski sürümde doğru şık 122 karakter ve tırnak içinde bir söz içeriyordu (yalnız o şıkta tırnak vardı); dört yanlış 56–84 karakterdi. Tırnak kaldırıldı. İkinci turda (kör çözüm geri bildirimi üzerine) 'sigara içmeyen biri dumandan rahatsız olur' ve 'spor yapan biri kendini iyi hisseder' şıkları, konudan ve çelişkiden uzak oldukları için, uyumsuzlukla ilgili daha makul iki çeldiriciyle değiştirildi (A: dikkat dağıtma, E: uyumsuzluğu fark edip suçluluk duyma). B doğru şıkla aynı başlangıcı taşır (en güçlü çeldirici).

**Öğretmen kararı:** ☐ yayıma uygun  ☐ düzeltilmeli  ☐ elenmeli · Not: ________

---

## 6. z4-turkce-008

**Etiket:** ORTA (değişmedi).

**Parça:** Bir müzenin başarısı, ziyaretçi sayısından çok ziyaretçilerin müzede geçirdiği süreyle ve yeniden gelme oranıyla ölçülmelidir. Çünkü ilk kez gelen kalabalık, müzenin ne ölçüde ilgi uyandırdığını değil, yalnızca ne ölçüde duyulduğunu gösterir.

**Soru:** Yazar, ziyaretçi sayısını neden yetersiz bir ölçüt saymaktadır?

**ÖNCE** (işaretli cevap D; uzunluklar karakter):  
A) Bilet gelirleri ziyaretçi sayısıyla orantılı değildir. _(54)_  
B) İlk kez gelen ziyaretçiler müzeye zarar verir. _(46)_  
C) Müzenin tanınması hiç önemli değildir. _(38)_  
D) Kalabalık, müzenin tanındığını gösterse de ilgi uyandırıp uyandırmadığını göstermez.  ✅ _(84)_  
E) Yeniden gelen ziyaretçi sayısı çok azdır. _(41)_

**SONRA** (işaretli cevap A; uzunluklar karakter):  
A) Kalabalık, müzenin tanındığını gösterse de ilgi uyandırıp uyandırmadığını göstermez.  ✅ _(84)_  
B) Bilet gelirleri, ziyaretçi sayısıyla her zaman orantılı olmadığı için sayı güvenilmezdir. _(89)_  
C) İlk kez gelen ziyaretçiler, müzede çok kısa süre kaldıkları için sayıya katılmamalıdır. _(87)_  
D) Müzenin tanınması başarı açısından hiçbir önem taşımadığı için sayı anlamsızdır. _(80)_  
E) Yeniden gelen ziyaretçilerin sayısı, ilk kez gelenlerin sayısından daha azdır. _(78)_

**Doğru şık konumu:** D → A (açıklamadaki harfler güncellendi).

**Uzunluk:** önce doğru 84, yanlış ortalaması 44.8 (oran 1.88); sonra doğru 84, yanlış ortalaması 83.5 (oran 1.01).

**Doğru şık neden doğru:** Yazar, ziyaretçi sayısının müzenin duyulduğunu (tanınırlığı) gösterdiğini ama ilgiyi göstermediğini söyler.  
Metin dayanağı: 'İlk kez gelen kalabalık, müzenin ne ölçüde ilgi uyandırdığını değil, yalnızca ne ölçüde duyulduğunu gösterir.'

**Dört yanlış neden elendi (SONRA):**
- B) Bilet gelirinden söz edilmez.
- C) Süre, yazarın önerdiği bir ölçüttür; ama sayıyı yetersiz bulma gerekçesi kalış süresi değil, sayının yalnızca tanınırlığı göstermesidir.
- D) Metin tanınırlığın önemsiz olduğunu söylemez; yalnızca ziyaretçi sayısının ilgiyi göstermediğini söyler.
- E) Yeniden gelenlerin azlığı hakkında bilgi verilmez; yeniden gelme yalnızca önerilen bir ölçüttür.

**Doğru şık metni parçadan doğrudan alıyor mu:** DOĞRUDAN YENİDEN İFADE. Doğru şık, 'ilk kez gelen kalabalık… ne ölçüde ilgi uyandırdığını değil, yalnızca ne ölçüde duyulduğunu gösterir' cümlesinin neredeyse sözcük sözcük yeniden ifadesidir ('duyulduğunu' → 'tanındığını'); çıkarım gerekmez.

**Olası ikinci cevap değerlendirmesi:** Düşük. C şıkkı metindeki 'süre' ölçütünü kullandığı için yakın görünür, ama sayıyı yetersiz bulma nedeni olarak sunduğu gerekçe yazarın gerekçesi değildir.

**Ne değişti:** Eski sürümde doğru şık 84 karakter, yanlışlar 38–54 karakterdi (yaklaşık iki kat). Şıklar benzer uzunlukta tam cümleler yapıldı; doğru şık dolgusuz, metindeki cümlenin yeniden ifadesidir ve en uzun değildir. C şıkkı metindeki 'süre' ölçütüne dayanır.

**Öğretmen kararı:** ☐ yayıma uygun  ☐ düzeltilmeli  ☐ elenmeli · Not: ________

---

## 7. z3-turkce-013

**Etiket:** ORTA (değişmedi).

**Parça:** Sınav kaygısı, bir ölçüye kadar dikkati keskinleştirir ve çalışmayı güdüler. Ne var ki kaygı belli bir eşiği aştığında bellekteki bilgilere ulaşmayı güçleştirir; öğrenci bildiği soruda bile takılır.

**Soru:** Bu parçadan kaygı ile sınav başarısı arasındaki ilişki konusunda aşağıdakilerden hangisi çıkarılabilir?

**ÖNCE** (işaretli cevap E; uzunluklar karakter):  
A) Kaygı arttıkça başarı da sürekli artar. _(39)_  
B) Kaygının başarıya hiçbir etkisi yoktur. _(39)_  
C) Kaygısız öğrenciler her zaman daha başarılıdır. _(47)_  
D) Bilgisi eksik öğrenciler hiç kaygılanmaz. _(41)_  
E) Orta düzeydeki kaygı yararlı olabilirken aşırı kaygı başarıyı düşürebilir.  ✅ _(74)_

**SONRA** (işaretli cevap D; uzunluklar karakter):  
A) Kaygı düzeyi yükseldikçe dikkat ve çalışma isteği de artacağı için başarı da artar. _(83)_  
B) Kaygı, dikkati keskinleştirdiği için bellekteki bilgilere ulaşmayı da kolaylaştırır. _(84)_  
C) Kaygı, ne düzeyde olursa olsun çalışma isteğini azalttığı için başarıyı düşürür. _(80)_  
D) Kaygı belli bir düzeye kadar başarıya yarar, bu düzey aşılınca başarıyı olumsuz etkiler.  ✅ _(88)_  
E) Kaygısı en düşük öğrenciler, dikkatlerini en iyi koruduklarından en yüksek başarıyı elde eder. _(94)_

**Doğru şık konumu:** E → D (açıklamadaki harfler güncellendi).

**Uzunluk:** önce doğru 74, yanlış ortalaması 41.5 (oran 1.78); sonra doğru 88, yanlış ortalaması 85.3 (oran 1.03).

**Doğru şık neden doğru:** İlk cümle kaygının bir ölçüye kadar yararlı olduğunu, ikinci cümle eşik aşılınca zararlı olduğunu söyler.  
Metin dayanağı: İlk cümle: kaygı 'bir ölçüye kadar' dikkati keskinleştirir ve çalışmayı güdüler; 'Ne var ki' ile başlayan ikinci cümle: eşik aşılınca bilgilere ulaşmayı güçleştirir.

**Dört yanlış neden elendi (SONRA):**
- A) İlk cümlenin yalnız bir yanını (ölçüye kadar yarar) sürekli artış gibi okur; eşikten sonra düşüşü yok sayar.
- B) Parça bilgilere ulaşmanın kolaylaştığını söylemez; eşik aşılınca güçleştiğini söyler.
- C) İlk cümle kaygının çalışmayı güdülediğini söyler; her düzeyde zararlı değildir.
- E) Metin, kaygının bir ölçüye kadar yararlı olduğunu söyler; kaygısızlığın en iyi olduğu çıkarılamaz.

**Doğru şık metni parçadan doğrudan alıyor mu:** YENİDEN İFADE (iki cümle). Doğru şık, parçanın iki cümlesini ('bir ölçüye kadar' yarar, 'eşiği aştığında' güçleştirir) sözcükleri değiştirerek yan yana koyar; eşleştirmeyle de bulunabilir.

**Olası ikinci cevap değerlendirmesi:** Düşük. A ve C, parçanın iki cümlesinden yalnız birini kullanır (A ilkini sürekli artış gibi okur, C ikincisini her düzeye genişletir). Doğru şık iki cümleyi birlikte içeren tek şıktır.

**Ne değişti:** Eski sürümde yanlışlar 'sürekli', 'hiçbir', 'her zaman', 'hiç' gibi aşırı sözcüklerle yazılmış kısa cümlelerdi; doğru şık ise dengeli ve ölçülü tek şıktı (hem biçim hem uzunluk ipucu). Yanlışlar artık metindeki iki cümleden birini abartan, aynı uzunlukta ve ölçülü cümlelerdir.

**Öğretmen kararı:** ☐ yayıma uygun  ☐ düzeltilmeli  ☐ elenmeli · Not: ________

---

## 8. z2-turkce-013

**Etiket:** ORTA (değişmedi).

**Parça:** Kütüphane, kitapların sessizce beklediği bir depo değildir; her kitap, doğru okuru bulana kadar çevrilmeyi bekleyen kapalı bir kapıdır. O kapının anahtarı ise okurun merakıdır.

**Soru:** Bu parçada 'kapalı kapı' benzetmesiyle anlatılmak istenen aşağıdakilerden hangisidir?

**ÖNCE** (işaretli cevap B; uzunluklar karakter):  
A) Kütüphanelerin okurlara kapalı tutulması _(40)_  
B) Bir kitabın anlam kazanması için okurun ilgisine gereksinim duyması  ✅ _(67)_  
C) Kitapların korunması için kilitli saklanması gerektiği _(54)_  
D) Kütüphanede sessizliğin önemi _(29)_  
E) Doğru okurun çok az bulunması _(29)_

**SONRA** (işaretli cevap C; uzunluklar karakter):  
A) Kütüphanelerin okurlara kapalı tutulması yüzünden kitaplara ulaşılamaması _(73)_  
B) Okurun bir kitabı anlayabilmek için dışarıdan rehberliğe ihtiyaç duyması _(72)_  
C) Bir kitabın anlam kazanması için okurun merakına gereksinim duyması  ✅ _(67)_  
D) Zor anlaşılan kitapların okur tarafından başlanmadan bırakılması _(64)_  
E) Doğru okuru bulabilen kitapların çok az sayıda olması _(53)_

**Doğru şık konumu:** B → C (açıklamadaki harfler güncellendi).

**Uzunluk:** önce doğru 67, yanlış ortalaması 38 (oran 1.76); sonra doğru 67, yanlış ortalaması 65.5 (oran 1.02).

**Doğru şık neden doğru:** Kapı kitabı, anahtar okurun merakını simgeler: kitap, merak edilip açılmadıkça kapalı kalır.  
Metin dayanağı: 'her kitap, doğru okuru bulana kadar çevrilmeyi bekleyen kapalı bir kapıdır. O kapının anahtarı ise okurun merakıdır.'

**Dört yanlış neden elendi (SONRA):**
- A) Benzetmeyi sözlük anlamıyla okur; parça kütüphanenin kapalı olduğunu değil, kitabın okurunu beklediğini anlatır.
- B) Parçada anahtar okurun kendi merakıdır; dışarıdan bir rehber ya da rehberlik anlatılmaz.
- D) Parça kitapların zorluğundan değil, okurun merakıyla açılmayı beklemesinden söz eder; 'kapalı' kapı anlaşılmazlığı anlatmaz.
- E) 'Doğru okuru bulana kadar' ifadesine dayanır ama kitapların azlığı söylenmez; bekleme, azlık değildir.

**Doğru şık metni parçadan doğrudan alıyor mu:** KISMEN TEKRAR + yorum. Doğru şık 'okurun merakı' ifadesini parçadan alır; ayrıca kapı = kitap, anahtar = merak eşlemesini çözmeyi ister.

**Olası ikinci cevap değerlendirmesi:** Düşük. E, parçanın 'doğru okuru bulana kadar' ifadesini yanlış yöne çeker; B anahtarı 'rehber' sayar, D kapalılığı 'zor anlaşılma' sayar; ama benzetmenin anlamı (kapı = kitap, anahtar = merak) yalnız doğru şıkta karşılanır.

**Ne değişti:** Eski sürümde şıklar karışık biçimdeydi (isim öbeği, 'gerektiği' kalıbı, kısa isim öbeği) ve doğru şık 67 karakter, yanlışlar 29–54 karakterdi. Beşi de aynı biçime (-ması/-mesi ile biten isim öbeği) ve benzer uzunluğa getirildi. İkinci turda (kör çözüm geri bildirimi üzerine) 'kilitli saklanma' ve 'sessizlik' şıkları, parçayla açıkça çeliştikleri ya da konu dışı kaldıkları için, benzetmenin makul yanlış okumalarıyla değiştirildi (B: anahtar = rehber, D: kapalı kapı = zor anlaşılma).

**Öğretmen kararı:** ☐ yayıma uygun  ☐ düzeltilmeli  ☐ elenmeli · Not: ________

---

## Notlar ve sınırlar
- z3-turkce-008: etiket ORTA kaldı. Çeldiriciler güçlendi ve A şıkkı iki sayıyı (kırk yaş, yirmi yıl) birlikte kullandırıyor; bu soruyu 'zor adayı' sayıp saymamak öğretmen kararıdır. Otomatik yükseltme yapılmadı.
- z2-turkce-016: örnek tamamen yenilendi (şans çarkı ve nüfus tahmini). İndirim senaryosu çıkarıldı. Yeni örnek ilgisiz bir sayının tahmini çektiğini gösterir; bu, tanımdaki 'gerçek bir ilgisi olmasa bile' koşuluyla birebir uyumlu. A şıkkı bilerek sayılı bırakıldı (ilgili bir sayı).
- z4-turkce-006: eski sürümde yalnız doğru şık tam cümleydi; beş şık da isim öbeği yapıldı.
- Doğru şık konumu dağılımı (42 sözel): önce E 13, A 11, D 7, C 6, B 5; sonra E 11, A 9, D 8, C 8, B 6. E hâlâ fazla; kalan 34 soruda ele alınacak.
- r05 incelemesindeki ve r10 inceleme paketlerindeki (r10-sozel-paket-1..5) bu sekiz soru için yazılmış metinler **eski şıklara** aittir (r10 anlık görüntüsü); r11 dosyaları bu rapordur.
- Biçim ölçümü virgül gibi küçük işaretleri de sayar. Doğru şıktaki doğal virgül yüzünden z4-turkce-006 ve z2-turkce-016'da iki yanlış şıkka da doğal virgül konuldu; z3-turkce-008'de doğru şıktan gereksiz virgül çıkarıldı. Yani bu üç soruda ölçüm yazımı etkiledi; bunu bilerek belirtiyorum.
- Bu sekiz sorunun şıklarını ben yazdım ve ben ölçtüm. Kör çözümü insan yapmadıkça 'ipucu gitti' denemez.
