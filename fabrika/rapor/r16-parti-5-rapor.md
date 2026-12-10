# r16 · parti 5 · kalan sözel sorulardan 2'i (z4-turkce-009 … z4-turkce-010)

Durum: **İNSAN İNCELEMESİ BEKLİYOR.** Hiçbir soru yayıma hazır değil; D1'e aktarılmadı, öğrenciye yayımlanmadı; PR #47 taslak. r15 dosyaları değişmedi; `cikti/r16-*.json` yalnız bu partide değişen soruların şıklarını, cevap konumunu ve açıklamasını farklı üretir. Etiketler (zor/orta) **değişmedi**.

**Bu partinin üç ayrı sorusu ve üç ayrı bölümü var:** (1) ANLAM: soru doğru ve tek cevaplı mı, çeldiriciler makul mü; (2) İKİNCİ CEVAP: parçaya göre doğru sayılabilecek başka bir şık var mı; (3) YÜZEY İPUÇLARI: uzunluk, biçim, aşırı sözcük, metni birebir tekrar, konum. Yüzey ölçümünün iyi çıkması anlam ya da ikinci cevap hakkında bir şey söylemez.

**Sınırlar:** Yazan ve ölçen aynı modeldir (ben). Yeni ya da değişen şıkları kimse kör çözmedi; "ikinci cevap yok" ve "anlam sağlam" değerlendirmeleri benim okumamdır, bağımsız doğrulama değildir. Şık uzunluklarını eşitlemek kalite kanıtı değildir. Otomatik doğrulayıcıların ve testlerin geçmesi editör onayı değildir.

## 1. ANLAM incelemesi
| Soru | Etiket | Doğru şık | Şık değişti mi | Anlam değerlendirmesi |
|---|---|---|---|---|
| z4-turkce-009 | ORTA | E | evet | Anlam sağlam (benzetmeden eleştirilen tutum). Eski doğru şık 57 karakterdi, virgüllüydü ve tek başına en uzundu (oran ~1,35); bir yanlış mutlak sözcük taşıyordu ('hiç'). Yeni şıklar 49–61 karakter, virgülsüz. Doğru şık benzetmeyi çözmeyi ister ('taş = taslak', 'yontmak = işlemek'): sözcük eşleştirmesiyle değil anlamla bulunur. |
| z4-turkce-010 | ORTA | E | evet | Anlam sağlam (iki bilgiyi birleştirme). Eski doğru şık 76 karakterdi, virgüllüydü ve tek başına en uzundu (oran ~1,3); 'görece yavaşlamıştır' ifadesinde karşılaştırma grubu belli değildi. Yeni doğru şıkta karşılaştırma grubu 'diğer ilçeler' diye açık verildi (parçada 'uygulama olmayan ilçelere göre' denir). Doğru şık nedensellik iddiası taşımaz; nedensellik iddiası taşıyan şıklar ('azaltmıştır', 'ortadan kalkmıştır') yanlış tutuldu. |

## 2. İKİNCİ CEVAP değerlendirmesi
| Soru | Risk | Değerlendirme |
|---|---|---|
| z4-turkce-009 | düşük | Düşük. Eleştirilen tutum parçada tek cümleyle verilir. B ('çok düzeltmek') tam tersidir; A, C ve D parçada yoktur. |
| z4-turkce-010 | düşük | Düşük. A ve C parçanın tersini ya da abartısını söyler, D 'daha az arttı' bilgisini 'artmadı'ya çevirir; B parçada olmayan bir bilgidir. Parça yalnızca gözlem verdiği için neden-sonuç içeren hiçbir şık doğru değildir. |

Risk düzeyi benim değerlendirmemdir. "Düşük" bile olsa ikinci cevabı yalnız insan kör çözümü sınar.

## 3. YÜZEY İPUÇLARI (otomatik ölçüm, yalnız biçim)
| Soru | Doğru şık konumu | Uzunluk önce: doğru / yanlış ort. (oran) | Uzunluk sonra | Doğru tek başına en uzun (önce → sonra) | Biçim ipucu (sonra) | Aşırı sözcüklü şık, doğru/yanlış (önce → sonra) |
|---|---|---|---|---|---|---|
| z4-turkce-009 | E (değişmedi) | 57 / 40.5 (1.41) | 57 / 54.5 (1.05) | evet → hayır | yok | 0/1 → 0/0 |
| z4-turkce-010 | D → E | 76 / 56.8 (1.34) | 77 / 75.3 (1.02) | evet → hayır | yok | 0/0 → 0/0 |

**Parti özeti (2 soru):** doğru şık tek başına en kısa (ters ipucu): **0 → 0**; doğru şık tek başına en uzun: **2 → 0**; oran ≥ 1,30: **2 → 0**; biçim ipucu: **1 → 0**; metinle sözcük örtüşmesi en yüksek şıkkın doğru şık olduğu soru: **0 → 0** (örtüşme ipucu doğru şık metinden çıkarıldığı için kısmen doğaldır, giderilmedi).
Ölçüm yazımı etkiledi: yazarken bu ölçütlere bakıldı; "ipucu kalmadı" ile "iyi çeldirici" aynı şey değildir.

### Metni birebir tekrar (doğru şık parçadan ne kadar doğrudan alınıyor)
| Soru | Sınıf | Not | Otomatik ölçü (yüzeysel) |
|---|---|---|---|
| z4-turkce-009 | ÇIKARIM (benzetmenin çözülmesi) | Doğru şık, benzetmeyi (taş = taslak, yontmak = işlemek) açar; parçadaki cümleyi tekrar etmez. | doğru şıkkın sözcük köklerinin %14'i parçada geçiyor (5 şık arasında 4. sırada); parçayla en uzun ardışık ortak dizi 1 sözcük, yanlış şıklarda en çok 1 |
| z4-turkce-010 | YENİDEN İFADE (iki bilgi birleştirilir) | Doğru şık, parçanın iki bilgisini ('artmaya devam etti', 'daha az arttı') tek cümlede birleştirir; sözcükler parçada geçer, eşleştirmeyle bulunabilir. | doğru şıkkın sözcük köklerinin %56'i parçada geçiyor (5 şık arasında 5. sırada); parçayla en uzun ardışık ortak dizi 2 sözcük ("araç sahipliği"), yanlış şıklarda en çok 9 |

Otomatik ölçü yeniden ifadeyi yakalamaz; sınıflama elle yapıldı. DOĞRUDAN TEKRAR ve YENİDEN İFADE sınıfındaki sorularda doğru şık metin eşleştirmesiyle de bulunabilir.

## 4. ÇEŞİTLİLİK (soru tipi / kurgu tekrarı)
Aile = sorunun dayandığı kurgu. Aynı ailedeki sorular birbirinin benzeridir; tabloda bu partiye kadar yazılan sözel sorular (r12–r16) birlikte sayılır (r11'in 8 sorusu ve henüz işlenmeyen sorular bu tabloda yok).

| Soru | Aile | Kurgu | Aynı ailede başka soru |
|---|---|---|---|
| z4-turkce-009 | yazarın tutumu | Benzetmeden çıkan eleştirilen yazar tutumu | ⚠ TEKRAR: z2-turkce-003, z3-turkce-010, z3-turkce-016 |
| z4-turkce-010 | veri yorumu | İki gözlemi birleştirme; gözlemden neden çıkarma sınırı (ulaşım–trafik); nedensellik kurgusuna yakın akraba, aile olarak ayrı sayıldı (üç yanlış şık neden-sonuç iddiasıdır) | — |

**İşaretlenen tekrarlar:**
- **yazarın tutumu**: z2-turkce-003, z3-turkce-010, z3-turkce-016, z4-turkce-009 (4 soru)

Bu tekrarlar için soru değiştirilmedi; hangisinin tutulacağı ya da başka bir tiple değiştirileceği öğretmen kararıdır.

## Soru soru ayrıntı
---

### 1. z4-turkce-009 · ORTA · şıklar yeniden yazıldı

**Parça:** Bir yazar için ilk taslak, heykeltıraşın önündeki taş blok gibidir: henüz bir şey söylemez, ama içindeki biçimi kazıyarak çıkarmaya elverişlidir. Pek çok yazar, taşın kendisini sanat sanıp onu hiç yontmadan yayımlar.

**Soru:** Bu parçada eleştirilen yazar tutumu aşağıdakilerden hangisidir?

**ÖNCE** (işaretli cevap E):  
A) Taslağı hiç yazmadan işe başlamak _(33)_  
B) Taslağı gereğinden çok düzeltip sonunda bozmak _(46)_  
C) Heykeltıraşlığı yazarlıktan üstün görmek _(40)_  
D) Taslağını başkalarına göstermekten kaçınmak _(43)_  
E) Taslağı işlenecek bir ham madde değil, bitmiş eser saymak  ✅ _(57)_

**SONRA** (işaretli cevap E):  
A) Taslağı yazmaya başlamadan önce uzun süre beklemek _(50)_  
B) Taslağı gereğinden çok düzeltip aslından uzaklaştırmak _(54)_  
C) Heykeltıraşlığı yazarlıktan daha zor bir sanat saymak _(53)_  
D) Taslağını yayımlamadan önce başkalarına göstermekten kaçınmak _(61)_  
E) Taslağı işlenecek bir ham madde yerine bitmiş eser saymak  ✅ _(57)_

**Dört yanlış neden elendi (SONRA):**
- A) Eleştirilen beklemek değil, taşı yontmadan yayımlamaktır.
- B) Parça fazla düzeltmeyi değil, yontmamayı eleştirir; çok düzeltmek bunun tersidir.
- C) Heykeltıraş yalnız bir benzetmedir; parça iki sanatı kıyaslamaz.
- D) Parçada başkalarına gösterme konusu geçmez.

**Ne değişti / neden değişmedi:** Eski sürümde doğru şık 57, yanlışlar 33–46 karakterdi ve doğru şıkta virgül vardı ('ham madde değil, bitmiş eser'). Doğru şık 57 karakter, virgülsüz; yanlışlar 49–61. Doğru şık aynı konumda (E) kaldı.

**Öğretmen kararı:** ☐ yayıma uygun  ☐ düzeltilmeli  ☐ elenmeli · Not: ________

---

### 2. z4-turkce-010 · ORTA · şıklar yeniden yazıldı

**Parça:** Bir kentte ücretsiz toplu ulaşım uygulanan üç ilçede araç sahipliği son iki yılda artmaya devam etti; ancak aynı ilçelerde trafik yoğunluğu, uygulama olmayan ilçelere göre daha az arttı.

**Soru:** Bu parçaya göre aşağıdakilerden hangisi söylenebilir?

**ÖNCE** (işaretli cevap D):  
A) Ücretsiz ulaşım, araç sahipliğini azaltmıştır. _(46)_  
B) Uygulama olmayan ilçelerde araç sahipliği daha az artmıştır. _(60)_  
C) Ücretsiz ulaşım trafik yoğunluğunu ortadan kaldırmıştır. _(56)_  
D) Araç sahipliği artmaya devam etmiş, yoğunluktaki artış görece yavaşlamıştır.  ✅ _(76)_  
E) Ücretsiz ulaşım uygulanan ilçelerde trafik yoğunluğu artmamıştır. _(65)_

**SONRA** (işaretli cevap E):  
A) Ücretsiz ulaşım uygulanan üç ilçede araç sahipliği son iki yılda azalmıştır. _(76)_  
B) Uygulama olmayan ilçelerde araç sahipliği son iki yılda daha az artmıştır. _(74)_  
C) Ücretsiz ulaşım uygulanan ilçelerde trafik yoğunluğu ortadan kalkmıştır. _(72)_  
D) Ücretsiz ulaşım uygulanan ilçelerde trafik yoğunluğu son iki yılda artmamıştır. _(79)_  
E) Araç sahipliği artmayı sürdürmüş olup yoğunluk diğer ilçelerden az artmıştır.  ✅ _(77)_

**Dört yanlış neden elendi (SONRA):**
- A) Parça araç sahipliğinin artmaya devam ettiğini söyler; azalma yoktur.
- B) Parça uygulama olmayan ilçelerde araç sahipliğinden söz etmez.
- C) Parça yoğunluğun kalktığını değil, daha az arttığını söyler.
- D) Parça yoğunluğun arttığını söyler; yalnız artış uygulama olmayan ilçelerden azdır.

**Ne değişti / neden değişmedi:** Eski sürümde doğru şık 76, yanlışlar 46–65 karakterdi ve yalnız doğru şıkta virgül vardı. Yeni doğru şık virgülsüz, 75 karakter; yanlışlar 70–76; 'görece' yerine karşılaştırma grubu açık yazıldı. Doğru şık eski konumundan E konumuna taşındı.

**Öğretmen kararı:** ☐ yayıma uygun  ☐ düzeltilmeli  ☐ elenmeli · Not: ________

---

## Notlar
- Kalan sözel sorular (sonraki partiler) bu partide değişmedi; onlarda ipuçları aynen sürüyor.
- r11'deki K4, K7, K8 için bağımsız kör çözüm hâlâ bekliyor; ekibin anahtarı gördükten sonraki incelemesi kör çözüm olarak kaydedilmedi.
