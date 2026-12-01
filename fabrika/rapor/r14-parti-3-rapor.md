# r14 · parti 3 · kalan sözel sorulardan 8'i (z2-turkce-020 … z3-turkce-010)

Durum: **İNSAN İNCELEMESİ BEKLİYOR.** Hiçbir soru yayıma hazır değil; D1'e aktarılmadı, öğrenciye yayımlanmadı; PR #47 taslak. r13 dosyaları değişmedi; `cikti/r14-*.json` yalnız bu partide değişen soruların şıklarını, cevap konumunu ve açıklamasını farklı üretir. Etiketler (zor/orta) **değişmedi**.

**Bu partinin üç ayrı sorusu ve üç ayrı bölümü var:** (1) ANLAM: soru doğru ve tek cevaplı mı, çeldiriciler makul mü; (2) İKİNCİ CEVAP: parçaya göre doğru sayılabilecek başka bir şık var mı; (3) YÜZEY İPUÇLARI: uzunluk, biçim, aşırı sözcük, metni birebir tekrar, konum. Yüzey ölçümünün iyi çıkması anlam ya da ikinci cevap hakkında bir şey söylemez.

**Sınırlar:** Yazan ve ölçen aynı modeldir (ben). Yeni ya da değişen şıkları kimse kör çözmedi; "ikinci cevap yok" ve "anlam sağlam" değerlendirmeleri benim okumamdır, bağımsız doğrulama değildir. Şık uzunluklarını eşitlemek kalite kanıtı değildir. Otomatik doğrulayıcıların ve testlerin geçmesi editör onayı değildir.

## 1. ANLAM incelemesi
| Soru | Etiket | Doğru şık | Şık değişti mi | Anlam değerlendirmesi |
|---|---|---|---|---|
| z2-turkce-020 | ORTA | A | evet | Anlam sağlam (varsayım). Eski çeldiricilerden biri 'her durumda' sözcüğüyle aşırıydı, biri görüşle açıkça çelişiyordu ('ödev yapmayanlar daha başarılı'), ikisi (denetim, okul saatleri) görüşle ilgisizdi; ödevle ilgili ama derneğin gerekçesinde bulunmayan şıklara çevrildi. Not: 'ders çalışmanın yararlı olduğu' görüşün örtük bir değer öncülüdür; bu öncülü şıklara koymadım, çünkü ikinci cevap riski taşırdı. |
| z3-turkce-001 | ORTA | A | evet | Anlam sağlam (örneklem yanlılığı). Eski doğru şık 83 karakterdi ve tek başına en uzundu; eski çeldiricilerden biri ('sonucun yüzdeyle ifade edilmesi') konu dışı ve çok kısaydı. 'Anketin yalnızca ana sayfada yayımlanması' gibi doğru şıkkın bir parçası olan şıklar bilerek konmadı (ikinci cevap olurdu). |
| z3-turkce-003 | ORTA | C | evet | Anlam sağlam (birliktelik ≠ neden). Eski çeldiricilerden ikisi ('hasta olmayan çalışanlar daha çok spor yapmaktadır', 'spor yapmayan çalışanlar daha sık hastalanmaktadır') parçadaki 'daha az hastalık izni' bilgisinin simetrik ya da yakın bir yeniden ifadesi gibi okunabildiği için ikinci cevap riski taşıyordu; açık neden-sonuç ya da ölçülmemiş yatkınlık iddialarına çevrildi. |
| z3-turkce-004 | ORTA | A | evet | Anlam sağlam (iki görüşün ayrıldığı nokta). Eski doğru şık 75 karakterdi ve tek başına en uzundu; eski çeldiricilerden biri 'tümüyle yararsız' diyerek aşırıydı, biri kısa ve açıkça tersti. Daha makul okumalara çevrildi. |
| z3-turkce-005 | ORTA | E | evet | Anlam sağlam (ironi). Eski doğru şık 65 karakterdi ve tek başına en uzundu (oran 1,38); eski çeldiricilerden ikisi çok kısa ve zayıftı. Dört yanlış benzer uzunlukta, makul okumalara çevrildi. |
| z3-turkce-007 | ORTA | B | evet | Anlam sağlam (örneğin amacı). Eski çeldiricilerin üçü 'hiçbir zaman', 'tek nedeni', 'hiç önem vermediğini' gibi aşırı sözcükler içeriyordu; eski doğru şık 93 karakterdi (oran 1,41). Aşırı sözcük içermeyen, makul yanlış okumalara çevrildi. |
| z3-turkce-009 | ORTA | C | evet | Anlam sağlam (cümle yerleştirme). Eski son şık ('Hiçbirinden sonra getirilemez, cümle parçanın dışında kalmalıdır') uzundu, öteki şıklardan biçimce ayrılıyordu ve 'hiçbirinden' mutlak sözcüğüyle kolayca eleniyordu. Beş şık aynı kalıpta ('… cümleden sonra') yeniden yazıldı; son şık 'Parçanın en başında' oldu. Şıklar I'den IV'e sırayla, 'Parçanın en başında' son şık olarak dizildi. |
| z3-turkce-010 | ORTA | E | evet | Anlam sağlam (yazarın tutumu). Eski doğru şıkta virgül yalnız o şıktaydı (yüzey ipucu); eski çeldiricilerden ikisi 'hiçbir sorun', 'bütünüyle' gibi aşırı sözcükler içeriyordu. Yazarın kendi görüşüyle karışabilecek bir şık ('meslek dönüşür ama bitmez') bilerek konmadı: ikinci cevap olurdu. |

## 2. İKİNCİ CEVAP değerlendirmesi
| Soru | Risk | Değerlendirme |
|---|---|---|
| z2-turkce-020 | düşük–orta | Düşük–orta. Parçanın 'çalışmanın yararlı olduğu' gibi bir değer öncülü de vardır, ama şıklarda yok. C doğru şıkkın tersidir; ikisi birlikte varsayım olamaz. B, D ve E derneğin gerekçesinde geçmez. |
| z3-turkce-001 | düşük–orta | Düşük–orta. E 'çalışanların büyük çoğunluğu' genellemesini zayıflatıyormuş gibi okunabilir, ama evden çalışma isteğini değil uygulanabilirliği ilgilendirir; parçada geçmez. Diğer üç şık sonucun genellenmesini etkileyen bir neden göstermez. |
| z3-turkce-003 | düşük | Düşük. Dört yanlıştan ikisi neden-sonuç, biri ölçülmemiş yatkınlık, biri birlikteliği yok sayma iddiasıdır; hiçbiri parçadan çıkarılamaz. |
| z3-turkce-004 | düşük | Düşük. B ve C yakındır; ikisi de iki görüşün ortak kabulünü ya da yönünü bozar. D yalnız ikinci görüşe ait bir ögeyi iki görüşe yükler. |
| z3-turkce-005 | düşük | Düşük. A düz anlam okumasıdır ve parçadaki 'tek cümlelik, ertelenen karar'la çelişir. B, C ve D metinde yoktur. |
| z3-turkce-007 | düşük–orta | Düşük–orta. E 'ekonomistler yanlış' okumasıdır ve örnekten kısmen çıkarılabilir gibi görünür; ama parça ekonomistlerin hangi verileri kullandığını söylemez, yalnız yargının her yerde geçerli olmadığını gösterir. |
| z3-turkce-009 | düşük–orta | Düşük–orta. II. cümleden sonra getirmek akış açısından tamamen imkânsız değildir; ama 'Bunun nedeni' ifadesi II'nin 'yüzmek zorunda kalırlar' sonucunu değil, III'ün enerji sonucunu açıklar. Bu ayrımı yapamayan öğrenci için II. ikinci cevap gibi görünebilir. |
| z3-turkce-010 | düşük | Düşük. Dört yanlıştan biri yazarın görüşünün tersidir, biri örneklerin tersini söyler; ikisi parçada hiç geçmeyen bir iddiadır. |

Risk düzeyi benim değerlendirmemdir. "Düşük" bile olsa ikinci cevabı yalnız insan kör çözümü sınar.

## 3. YÜZEY İPUÇLARI (otomatik ölçüm, yalnız biçim)
| Soru | Doğru şık konumu | Uzunluk önce: doğru / yanlış ort. (oran) | Uzunluk sonra | Doğru tek başına en uzun (önce → sonra) | Biçim ipucu (sonra) | Aşırı sözcüklü şık, doğru/yanlış (önce → sonra) |
|---|---|---|---|---|---|---|
| z2-turkce-020 | E → A | 76 / 47.5 (1.6) | 65 / 59.3 (1.1) | evet → hayır | yok | 0/0 → 0/0 |
| z3-turkce-001 | E → A | 83 / 50.3 (1.65) | 62 / 58.5 (1.06) | evet → hayır | yok | 1/1 → 1/1 |
| z3-turkce-003 | E → C | 54 / 54.5 (0.99) | 53 / 56.8 (0.93) | hayır → hayır | yok | 0/0 → 0/0 |
| z3-turkce-004 | A (değişmedi) | 75 / 57.3 (1.31) | 69 / 66.8 (1.03) | evet → hayır | yok | 0/0 → 0/0 |
| z3-turkce-005 | E (değişmedi) | 65 / 47 (1.38) | 59 / 58.8 (1) | evet → hayır | yok | 0/0 → 0/0 |
| z3-turkce-007 | E → B | 93 / 66 (1.41) | 74 / 70.5 (1.05) | evet → hayır | yok | 0/2 → 0/0 |
| z3-turkce-009 | C (değişmedi) | 3 / 17.3 (0.17) | 19 / 18 (1.06) | hayır → hayır | yok | 0/0 → 0/0 |
| z3-turkce-010 | A → E | 84 / 57.8 (1.45) | 78 / 76.8 (1.02) | hayır → hayır | yok | 0/2 → 0/0 |

**Parti özeti (8 soru):** doğru şık tek başına en kısa (ters ipucu): **0 → 0**; doğru şık tek başına en uzun: **5 → 0**; oran ≥ 1,30: **6 → 0**; biçim ipucu: **2 → 0**; metinle sözcük örtüşmesi en yüksek şıkkın doğru şık olduğu soru: **2 → 2** (örtüşme ipucu doğru şık metinden çıkarıldığı için kısmen doğaldır, giderilmedi).
Ölçüm yazımı etkiledi: yazarken bu ölçütlere bakıldı; "ipucu kalmadı" ile "iyi çeldirici" aynı şey değildir.

### Metni birebir tekrar (doğru şık parçadan ne kadar doğrudan alınıyor)
| Soru | Sınıf | Not | Otomatik ölçü (yüzeysel) |
|---|---|---|---|
| z2-turkce-020 | ÇIKARIM (tekrar yok) | Doğru şık, derneğin 'hiç ders çalışmayacağını' düşüncesinin ardındaki örtük öncülü açık eder; parçadaki cümleyi tekrar etmez. | doğru şıkkın sözcük köklerinin %50'i parçada geçiyor (5 şık arasında 2. sırada); parçayla en uzun ardışık ortak dizi 2 sözcük ("ders çalışma"), yanlış şıklarda en çok 2 |
| z3-turkce-001 | DOĞRUDAN TEKRAR | Doğru şık, parçadaki 'yalnızca sitenin ana sayfasında ... gönüllüydü' ifadesini birebir yakın sözcüklerle verir ('siteyi okuyan', 'gönüllü'); eşleştirmeyle bulunabilir. | doğru şıkkın sözcük köklerinin %29'i parçada geçiyor (5 şık arasında 4. sırada); parçayla en uzun ardışık ortak dizi 1 sözcük, yanlış şıklarda en çok 3 |
| z3-turkce-003 | YENİDEN İFADE (tek adım) | Doğru şık, parçanın 'yalnızca iki durumun birlikte görülme sıklığını kaydetti' ve 'incelemedi' ifadelerini kısaltır. | doğru şıkkın sözcük köklerinin %40'i parçada geçiyor (5 şık arasında 5. sırada); parçayla en uzun ardışık ortak dizi 1 sözcük, yanlış şıklarda en çok 2 |
| z3-turkce-004 | YENİDEN İFADE (tek adım) | Doğru şık, iki görüşün 'çokluğu kabul edip farklı nedene bağlamasını' tek ifadeyle özetler; 'alıntı sözcüklerin çokluğu' sözcükleri parçada geçer. | doğru şıkkın sözcük köklerinin %57'i parçada geçiyor (5 şık arasında 1. sırada); parçayla en uzun ardışık ortak dizi 3 sözcük ("alıntı sözcüklerin çokluğunu"), yanlış şıklarda en çok 2 |
| z3-turkce-005 | ÇIKARIM (tekrar yok) | Doğru şık, ironiyi adlandırır ('alaycı bir dille eleştirmek'); parçadaki sözcükleri ('verimli', 'doyum') tekrar etmez. | doğru şıkkın sözcük köklerinin %14'i parçada geçiyor (5 şık arasında 4. sırada); parçayla en uzun ardışık ortak dizi 1 sözcük, yanlış şıklarda en çok 1 |
| z3-turkce-007 | YENİDEN İFADE (tek adım) | Doğru şık, parçadaki 'artarsa işsizlik artar' yargısını ve 'oysa' ile gelen örneği 'istisna' olarak özetler; sözcükler parçada geçer. | doğru şıkkın sözcük köklerinin %63'i parçada geçiyor (5 şık arasında 1. sırada); parçayla en uzun ardışık ortak dizi 2 sözcük ("asgari ücret"), yanlış şıklarda en çok 2 |
| z3-turkce-009 | ÇIKARIM (tekrar yok) | Doğru şık yalnız bir konumdur; parçadaki cümleyi tekrar etmez. | doğru şıkkın sözcük köklerinin %100'i parçada geçiyor (5 şık arasında 1. sırada); parçayla en uzun ardışık ortak dizi 1 sözcük, yanlış şıklarda en çok 1 |
| z3-turkce-010 | YENİDEN İFADE (tek adım) | Doğru şık, parçadaki 'geçmişte ... bitirmediğini göz ardı ediyor' ifadesini 'eksik bulma' düzeyinde özetler; parça yalnız örneklerin göz ardı edildiğini söyler, 'dayanaksız' demez. | doğru şıkkın sözcük köklerinin %22'i parçada geçiyor (5 şık arasında 5. sırada); parçayla en uzun ardışık ortak dizi 2 sözcük ("göz ardı"), yanlış şıklarda en çok 3 |

Otomatik ölçü yeniden ifadeyi yakalamaz; sınıflama elle yapıldı. DOĞRUDAN TEKRAR ve YENİDEN İFADE sınıfındaki sorularda doğru şık metin eşleştirmesiyle de bulunabilir.

## 4. ÇEŞİTLİLİK (soru tipi / kurgu tekrarı)
Aile = sorunun dayandığı kurgu. Aynı ailedeki sorular birbirinin benzeridir; tabloda bu partiye kadar yazılan sözel sorular (r12–r14) birlikte sayılır (r11'in 8 sorusu ve henüz işlenmeyen sorular bu tabloda yok).

| Soru | Aile | Kurgu | Aynı ailede başka soru |
|---|---|---|---|
| z2-turkce-020 | varsayım | Bir görüşün dayandığı örtük varsayım | — |
| z3-turkce-001 | veri güvenilirliği | Anket sonucunun örneklem yanlılığı nedeniyle güvenilirliği | — |
| z3-turkce-003 | nedensellik | Birliktelik ≠ neden: araştırmanın göstermediği sonucu ayırt etme (spor–hastalık izni) | ⚠ TEKRAR: z2-turkce-004, z2-turkce-010, z2-turkce-017 |
| z3-turkce-004 | iki görüş | İki görüşün ayrıldığı nokta | ⚠ TEKRAR: z2-turkce-012 |
| z3-turkce-005 | anlatım: ironi | Yazarın alaycı anlatımındaki amaç | — |
| z3-turkce-007 | örneğin amacı | Karşı örneğin parçadaki işlevi | — |
| z3-turkce-009 | cümle yerleştirme | Verilen cümlenin numaralı cümlelerden hangisinden sonra geleceği | — |
| z3-turkce-010 | yazarın tutumu | Yazarın bir görüşe karşı tutumu | ⚠ TEKRAR: z2-turkce-003 |

**İşaretlenen tekrarlar:**
- **yazarın tutumu**: z2-turkce-003, z3-turkce-010 (2 soru)
- **nedensellik**: z2-turkce-004, z2-turkce-010, z2-turkce-017, z3-turkce-003 (4 soru)
- **iki görüş**: z2-turkce-012, z3-turkce-004 (2 soru)

Bu tekrarlar için soru değiştirilmedi; hangisinin tutulacağı ya da başka bir tiple değiştirileceği öğretmen kararıdır.

## Soru soru ayrıntı
---

### 1. z2-turkce-020 · ORTA · şıklar yeniden yazıldı

**Parça:** Bir veli derneği, okulların ödevi kaldırmasına karşı çıkıyor; çünkü ödev verilmezse öğrencilerin evde hiç ders çalışmayacağını düşünüyor.

**Soru:** Veli derneğinin bu görüşü aşağıdaki varsayımlardan hangisine dayanır?

**ÖNCE** (işaretli cevap E):  
A) Ödev, sınav başarısını her durumda yükseltir. _(45)_  
B) Ödev yapmayan öğrenciler okulda daha başarılıdır. _(49)_  
C) Öğretmenler ödevleri düzenli denetleyemez. _(42)_  
D) Öğrenciler ödevi okul saatlerinde yapmayı tercih eder. _(54)_  
E) Öğrenciler, ödev dışında kendi başlarına ders çalışmaya yeterli güdü duymaz.  ✅ _(76)_

**SONRA** (işaretli cevap A):  
A) Öğrenciler ödev olmadan kendiliğinden ders çalışma isteği duymaz.  ✅ _(65)_  
B) Ödev yükü arttıkça öğrencilerin sınav başarısı da artar. _(56)_  
C) Ödev verilmese de öğrenciler evde düzenli ders çalışmaya devam eder. _(68)_  
D) Öğretmenler ödevi öğrencilerin düzeyine uygun biçimde verir. _(60)_  
E) Ödev yapmak öğrencilerin okula olan ilgisini artırır. _(53)_

**Dört yanlış neden elendi (SONRA):**
- B) Derneğin kaygısı sınav başarısı değil, ödev verilmezse öğrencilerin hiç çalışmama ihtimalidir; görüşün dayandığı varsayım bu değildir.
- C) Görüşün tersidir: dernek, ödev verilmezse öğrencilerin hiç çalışmayacağını düşünür.
- D) Ödevin niteliği derneğin gerekçesinde geçmez; görüşün dayanağı değildir.
- E) Okula ilgi derneğin gerekçesinde geçmez; kaygı çalışmanın hiç olmamasıdır.

**Ne değişti / neden değişmedi:** Eski sürümde doğru şık 76 karakter, yanlışlar 42–54 (oran 1,60) ve doğru şık tek başına en uzundu. Doğru şık 63 karakter (virgülsüz), yanlışlar 53–68 (oran ~1,1); yanlışlar ödevle ilgili ama derneğin gerekçesinde bulunmayan şıklara çevrildi. Doğru şık eski konumundan A konumuna taşındı.

**Öğretmen kararı:** ☐ yayıma uygun  ☐ düzeltilmeli  ☐ elenmeli · Not: ________

---

### 2. z3-turkce-001 · ORTA · şıklar yeniden yazıldı

**Parça:** Bir haber sitesi, okurlarına sorduğu 'Evden çalışmayı tercih eder misiniz?' anketine katılanların %82'sinin 'evet' dediğini açıkladı ve çalışanların büyük çoğunluğunun evden çalışmak istediği sonucuna vardı. Anket yalnızca sitenin ana sayfasında yayımlandı ve katılım gönüllüydü.

**Soru:** Bu parçadaki sonucun güvenilirliğini en çok azaltan durum aşağıdakilerden hangisidir?

**ÖNCE** (işaretli cevap E):  
A) Sorunun yalnızca 'evet' ya da 'hayır' biçiminde yanıtlanabilmesi _(64)_  
B) Sonucun yüzdeyle ifade edilmiş olması _(37)_  
C) Anketin bir haber sitesi tarafından yapılmış olması _(51)_  
D) Evden çalışmanın bazı mesleklerde mümkün olmaması _(49)_  
E) Yanıtları yalnızca siteyi okuyan ve katılmayı kendi isteyen kişilerin vermiş olması  ✅ _(83)_

**SONRA** (işaretli cevap A):  
A) Yanıt verenlerin yalnızca siteyi okuyan gönüllülerden oluşması  ✅ _(62)_  
B) Soruya yalnızca 'evet' ya da 'hayır' biçiminde yanıt verilebilmesi _(66)_  
C) Sorunun, evden çalışmayı tercih etme biçiminde sorulmuş olması _(62)_  
D) Anketin bir haber sitesi tarafından düzenlenmiş olması _(54)_  
E) Evden çalışmanın bazı mesleklerde uygulanamaz olması _(52)_

**Dört yanlış neden elendi (SONRA):**
- B) İki seçenekli soru, sonucun çoğunluğa genellenmesindeki sorunun nedeni değildir; parçada da güvenilirliği azaltan neden olarak gösterilmez.
- C) Sorunun kalıbı sonucu çoğunluğa genellemeyi etkilemez; nötrdür.
- D) Tek başına örneklemi seçici yapmaz; sorun katılımcıların kendi kendini seçmesidir.
- E) Bu, evden çalışma isteğinin ölçülmesiyle değil uygulanabilirlikle ilgilidir; parçada da geçmez.

**Ne değişti / neden değişmedi:** Eski sürümde doğru şık 83, yanlışlar 37–64 karakterdi (oran 1,65). Doğru şık 61 karakter, yanlışlar 52–63. Doğru şık eski konumundan A konumuna taşındı.

**Öğretmen kararı:** ☐ yayıma uygun  ☐ düzeltilmeli  ☐ elenmeli · Not: ________

---

### 3. z3-turkce-003 · ORTA · şıklar yeniden yazıldı

**Parça:** Bir araştırmada haftada en az üç gün spor yapan çalışanların yıl içindeki hastalık izni gün sayısının daha az olduğu görüldü. Araştırmacılar, sporun çalışanları hastalıktan koruyup korumadığını incelemedi; yalnızca iki durumun birlikte görülme sıklığını kaydetti.

**Soru:** Bu parçaya göre aşağıdakilerden hangisi söylenebilir?

**ÖNCE** (işaretli cevap E):  
A) Spor yapmak çalışanları hastalıktan korumaktadır. _(49)_  
B) Hasta olmayan çalışanlar daha çok spor yapmaktadır. _(51)_  
C) Spor yapmayan çalışanlar daha sık hastalanmaktadır. _(51)_  
D) Spor yapma sıklığı ile hastalık izni arasında ilişki bulunmamıştır. _(67)_  
E) Birliktelik saptanmış, ancak nedeni araştırılmamıştır.  ✅ _(54)_

**SONRA** (işaretli cevap C):  
A) Spor yapmak çalışanları hastalıktan korumaktadır. _(49)_  
B) Çalışanlar sağlıklı oldukları için daha çok spor yapmaktadır. _(61)_  
C) Birliktelik saptanmış fakat nedeni araştırılmamıştır.  ✅ _(53)_  
D) Spor yapmayan çalışanlar hastalığa daha yatkındır. _(50)_  
E) Spor yapma sıklığı ile hastalık izni arasında ilişki bulunmamıştır. _(67)_

**Dört yanlış neden elendi (SONRA):**
- A) Parça sporun koruyup korumadığını incelemediğini söyler; neden-sonuç söylenemez.
- B) Yönü tersine çevirir; nedenin yönü de incelenmemiştir, bu da söylenemez.
- D) Yatkınlık ölçülmemiştir; parça yalnız hastalık izni gün sayısını kaydeder.
- E) Parça 'daha az olduğu görüldü' diyerek birlikteliği kaydeder; ilişki yok demek bunu yok sayar.

**Ne değişti / neden değişmedi:** Eski sürümde doğru şıkta virgül tek başına ipucuydu ('Birliktelik saptanmış, ancak ...'); virgül kaldırıldı ('fakat'). İki çeldirici ikinci cevap riski nedeniyle değiştirildi. Doğru şık eski konumundan C konumuna taşındı.

**Öğretmen kararı:** ☐ yayıma uygun  ☐ düzeltilmeli  ☐ elenmeli · Not: ________

---

### 4. z3-turkce-004 · ORTA · şıklar yeniden yazıldı

**Parça:** Birinci görüş: Bir dilin sözcüklerinin büyük bölümü başka dillerden alınmışsa bu, o dilin kendi kaynaklarını yetersiz bıraktığını gösterir.
İkinci görüş: Alıntı sözcüklerin çokluğu bir dilin zayıflığını değil, zenginleşmesini gösterir; çünkü yalnızca yaşayan, başka dillerle etkileşen diller yeni sözcük alır.

**Soru:** Bu iki görüşün birbirinden ayrıldığı nokta aşağıdakilerden hangisidir?

**ÖNCE** (işaretli cevap A):  
A) Aynı olguya, yani alıntı sözcüklerin çokluğuna, farklı anlamlar yüklemeleri  ✅ _(75)_  
B) Alıntı sözcüklerin sayısının artıp artmadığı konusunda anlaşamamaları _(69)_  
C) Birincinin alıntıyı övüp ikincinin yermesi _(42)_  
D) İkisinin de alıntı sözcükleri tümüyle yararsız bulması _(54)_  
E) Birincinin sözcük sayısını, ikincinin dil bilgisini ölçüt alması _(64)_

**SONRA** (işaretli cevap A):  
A) Alıntı sözcüklerin çokluğunu birbirinden farklı biçimde yorumlamaları  ✅ _(69)_  
B) Alıntı sözcüklerin sayısının artıp artmadığı konusunda anlaşamamaları _(69)_  
C) Birincinin alıntıyı olumlu, ikincinin olumsuz değerlendirmesi _(61)_  
D) İkisinin de alıntı sözcüklerin dilin yaşadığını gösterdiğini kabul etmesi _(73)_  
E) Birincinin sözcük sayısını, ikincinin dil bilgisini ölçüt alması _(64)_

**Dört yanlış neden elendi (SONRA):**
- B) İki görüş de alıntı sözcüklerin çokluğunu kabul eder; tartışılan sayı değil, yorumdur.
- C) Yönleri tersine çevirir: birinci görüş alıntıyı yetersizlik, ikinci görüş zenginleşme sayar.
- D) Bunu yalnız ikinci görüş söyler; birinci görüş alıntıyı kaynakların yetersizliğine bağlar.
- E) Metinde olmayan bir karşılaştırmadır; ikisi de alıntı sözcüklerin çokluğunu ölçüt alır.

**Ne değişti / neden değişmedi:** Eski sürümde doğru şık 75, yanlışlar 42–69 karakterdi (oran 1,31). Doğru şık 68 karakter, yanlışlar 63–74. Doğru şıktaki iki virgül kaldırıldı. Doğru şık aynı konumda (A) kaldı.

**Öğretmen kararı:** ☐ yayıma uygun  ☐ düzeltilmeli  ☐ elenmeli · Not: ________

---

### 5. z3-turkce-005 · ORTA · şıklar yeniden yazıldı

**Parça:** Toplantı tam üç saat sürdü; alınan karar ise tek cümleydi: 'Konu bir sonraki toplantıda yeniden görüşülecek.' Katılanlar, böylesine verimli bir günün ardından büyük bir doyumla ayrıldı.

**Soru:** Yazarın 'verimli bir gün' ve 'büyük bir doyum' ifadelerindeki amacı aşağıdakilerden hangisidir?

**ÖNCE** (işaretli cevap E):  
A) Toplantının gerçekten başarılı geçtiğini belirtmek _(50)_  
B) Katılımcıların yorgunluğunu anlatmak _(36)_  
C) Kısa kararların uzun tartışmalardan üstün olduğunu savunmak _(59)_  
D) Toplantıya katılanların sayısını eleştirmek _(43)_  
E) Uzun sürüp sonuç üretmeyen toplantıyı alaycı bir dille eleştirmek  ✅ _(65)_

**SONRA** (işaretli cevap E):  
A) Toplantının gerçekten verimli ve doyurucu geçtiğini belirtmek _(61)_  
B) Katılımcıların uzun toplantıdan duyduğu yorgunluğu anlatmak _(59)_  
C) Kısa kararların uzun tartışmalardan üstün olduğunu savunmak _(59)_  
D) Toplantıya katılanların sayısının fazlalığını eleştirmek _(56)_  
E) Sonuç üretmeyen uzun toplantıyı alaycı bir dille eleştirmek  ✅ _(59)_

**Dört yanlış neden elendi (SONRA):**
- A) Sözcükleri düz anlamıyla okur; üç saatte tek cümlelik, ertelenmiş bir karar çıkmıştır, 'verimli' denemez.
- B) Metin yorgunluktan söz etmez; 'doyum' sözcüğü yorgunluğun tersini söyler.
- C) Yazar kararın kısalığını övmez; karar yalnızca bir ertelemedir.
- D) Katılımcı sayısı metinde geçmez.

**Ne değişti / neden değişmedi:** Eski sürümde doğru şık 65, yanlışlar 36–59 karakterdi (oran 1,38). Doğru şık 58 karakter, yanlışlar 55–60. Doğru şık aynı konumda (E) kaldı.

**Öğretmen kararı:** ☐ yayıma uygun  ☐ düzeltilmeli  ☐ elenmeli · Not: ________

---

### 6. z3-turkce-007 · ORTA · şıklar yeniden yazıldı

**Parça:** Ekonomistler genellikle asgari ücret arttığında işsizliğin de artacağını söyler. Oysa X bölgesinde asgari ücret iki yıl içinde %40 artırıldı ve işsizlik oranı değişmedi.

**Soru:** Parçada X bölgesi örneğinin verilmesindeki amaç aşağıdakilerden hangisidir?

**ÖNCE** (işaretli cevap E):  
A) Asgari ücretin hiçbir zaman artırılmaması gerektiğini örnekle savunmak _(70)_  
B) İşsizliğin tek nedeninin ücretler olduğunu bu örnekle kanıtlamak _(64)_  
C) X bölgesinin ekonomisinin başka bölgelerden güçlü olduğunu belirtmek _(68)_  
D) Ekonomistlerin verilere hiç önem vermediğini örnekle göstermek _(62)_  
E) Asgari ücret artışının işsizliği artıracağı yargısının her yerde geçerli olmadığını göstermek  ✅ _(93)_

**SONRA** (işaretli cevap B):  
A) Asgari ücret artışının işsizliği azalttığını bir örnekle savunmak _(65)_  
B) Asgari ücret artışı işsizliği artırır genellemesinin istisnasını göstermek  ✅ _(74)_  
C) X bölgesinin ekonomisinin diğer bölgelerden farklı olduğunu belirtmek _(69)_  
D) Asgari ücretin işsizlik oranından bağımsız belirlenmesi gerektiğini göstermek _(77)_  
E) Ekonomistlerin başka bölgelerdeki verileri hesaba katmadığını göstermek _(71)_

**Dört yanlış neden elendi (SONRA):**
- A) İşsizlik azalmamış, değişmemiştir; parça azalma iddiasında bulunmaz.
- C) Parça X bölgesinin ekonomisinden söz etmez; örnek genel yargıya karşı bir durumdur.
- D) Parça ne yapılması gerektiğini söylemez; örnek yalnız genel yargının sınırını gösterir.
- E) Parça ekonomistlerin hangi verileri kullandığını değerlendirmez; yalnız yargının her yerde geçerli olmadığını gösterir.

**Ne değişti / neden değişmedi:** Eski sürümde doğru şık 93, yanlışlar 62–70 karakterdi ve üç yanlış aşırı sözcük içeriyordu. Doğru şık 71 karakter, yanlışlar 62–74; aşırı sözcükler çıkarıldı. Doğru şık eski konumundan B konumuna taşındı.

**Öğretmen kararı:** ☐ yayıma uygun  ☐ düzeltilmeli  ☐ elenmeli · Not: ________

---

### 7. z3-turkce-009 · ORTA · şıklar yeniden yazıldı

**Parça:** (I) Kutup ayıları, kalın yağ tabakaları sayesinde soğuktan korunur. (II) Ancak buzlar eridiğinde avlanmak için uzun mesafe yüzmek zorunda kalırlar. (III) Bu durum, enerji harcamalarını önemli ölçüde artırır. (IV) Buzların her yıl daha erken erimesi, ayıların beslenme süresini kısaltmaktadır.

**Soru:** 'Bunun nedeni, buz üzerinde fok avlamanın yüzmekten çok daha az enerji gerektirmesidir.' cümlesi parçada hangi numaralı cümleden sonra getirilmelidir?

**ÖNCE** (işaretli cevap C):  
A) I _(1)_  
B) II _(2)_  
C) III  ✅ _(3)_  
D) IV _(2)_  
E) Hiçbirinden sonra getirilemez, cümle parçanın dışında kalmalıdır _(64)_

**SONRA** (işaretli cevap C):  
A) I. cümleden sonra _(17)_  
B) II. cümleden sonra _(18)_  
C) III. cümleden sonra  ✅ _(19)_  
D) IV. cümleden sonra _(18)_  
E) Parçanın en başında _(19)_

**Dört yanlış neden elendi (SONRA):**
- A) I soğuktan korunmayı bildirir; buz üzerinde avlanma ile yüzme arasındaki enerji farkı bu durumun nedeni değildir.
- B) II'den sonra cümle 'yüzmek zorunda kalırlar' ifadesinin nedeni gibi okunur; oysa cümle enerji gerekliliğini açıklar, zorunluluğun nedeni buzların erimesidir.
- D) IV beslenme süresinin kısalmasını bildirir; verilen cümle bunu değil, yüzmenin enerji maliyetini açıklar.
- E) 'Bunun nedeni' ifadesi öncesinde açıklanacak bir sonuç ister; parçanın başında önceki cümle yoktur.

**Ne değişti / neden değişmedi:** Yalnız son şık ve şıkların biçimi değişti: eski 'I / II / III / IV / Hiçbirinden…' yerine 'Parçanın en başında / I. / II. / III. / IV. cümleden sonra'. Doğru şık aynı konumda (C) kaldı. Uzunluk: doğru 19, yanlışlar 17–19 (doğru şık tek başına en uzun değil).

**Öğretmen kararı:** ☐ yayıma uygun  ☐ düzeltilmeli  ☐ elenmeli · Not: ________

---

### 8. z3-turkce-010 · ORTA · şıklar yeniden yazıldı

**Parça:** Yapay zekâ çevirilerinin hızla yaygınlaşmasına bakıp çevirmenlik mesleğinin biteceğini söyleyenler, geçmişte daktilonun yazarlığı, hesap makinesinin de matematikçiliği bitirmediğini göz ardı ediyor.

**Soru:** Yazarın, çevirmenlik mesleğinin biteceğini söyleyenlere karşı tutumu aşağıdakilerden hangisidir?

**ÖNCE** (işaretli cevap A):  
A) Görüşlerini, geçmişteki benzer örnekleri göz ardı ettikleri için dayanaksız buluyor.  ✅ _(84)_  
B) Yapay zekâ çevirilerinin hiçbir sorun taşımadığını savunuyor. _(61)_  
C) Yapay zekâ çevirilerini bütünüyle reddediyor. _(45)_  
D) Mesleğin yakında biteceğini kabul ediyor. _(41)_  
E) Daktilo ve hesap makinesinin yazarlığı ve matematikçiliği bitirdiğini ileri sürüyor. _(84)_

**SONRA** (işaretli cevap E):  
A) Yapay zekâ çevirilerinin kalitesinin insan çevirisine eşdeğer olduğunu savunuyor. _(81)_  
B) Mesleğin biteceği görüşünü çevirmen sayısındaki artışa dayanarak çürütüyor. _(75)_  
C) Çevirmenlik mesleğinin yakın gelecekte biteceği görüşüne katılıyor. _(67)_  
D) Daktilo ve hesap makinesinin yazarlığı ve matematikçiliği bitirdiğini ileri sürüyor. _(84)_  
E) Geçmişteki benzer örnekleri göz ardı ettikleri için görüşlerini eksik buluyor.  ✅ _(78)_

**Dört yanlış neden elendi (SONRA):**
- A) Parça çeviri kalitesinden söz etmez; yazar yalnız 'meslek biter' görüşünü eleştirir.
- B) Parça çevirmen sayısından söz etmez; yazar geçmişteki örneklere dayanır.
- C) Yazar bu görüşü eleştirir; katılmaz.
- D) Parça tersini söyler: ikisinin de mesleği bitirmediğini hatırlatır.

**Ne değişti / neden değişmedi:** Eski sürümde doğru şık 84, yanlışlar 41–84 karakterdi ve yalnız doğru şıkta virgül vardı; üç yanlış aşırı sözcük içeriyordu. Doğru şık virgülsüz; ilk sürümde 80, 'dayanaksız' → 'eksik' düzeltmesinden sonra 74 karakter, yanlışlar 64–84. Düzeltme gerekçesi: parça yalnız geçmiş örneklerin göz ardı edildiğini söyler, görüşü 'dayanaksız' ilan etmez. Doğru şık eski konumundan E konumuna taşındı.

**Öğretmen kararı:** ☐ yayıma uygun  ☐ düzeltilmeli  ☐ elenmeli · Not: ________

---

## Notlar
- Kalan sözel sorular (sonraki partiler) bu partide değişmedi; onlarda ipuçları aynen sürüyor.
- r11'deki K4, K7, K8 için bağımsız kör çözüm hâlâ bekliyor; ekibin anahtarı gördükten sonraki incelemesi kör çözüm olarak kaydedilmedi.
