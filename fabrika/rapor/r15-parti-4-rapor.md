# r15 · parti 4 · kalan sözel sorulardan 8'i (z3-turkce-011 … z4-turkce-005)

Durum: **İNSAN İNCELEMESİ BEKLİYOR.** Hiçbir soru yayıma hazır değil; D1'e aktarılmadı, öğrenciye yayımlanmadı; PR #47 taslak. r14 dosyaları değişmedi; `cikti/r15-*.json` yalnız bu partide değişen soruların şıklarını, cevap konumunu ve açıklamasını farklı üretir. Etiketler (zor/orta) **değişmedi**.

**Bu partinin üç ayrı sorusu ve üç ayrı bölümü var:** (1) ANLAM: soru doğru ve tek cevaplı mı, çeldiriciler makul mü; (2) İKİNCİ CEVAP: parçaya göre doğru sayılabilecek başka bir şık var mı; (3) YÜZEY İPUÇLARI: uzunluk, biçim, aşırı sözcük, metni birebir tekrar, konum. Yüzey ölçümünün iyi çıkması anlam ya da ikinci cevap hakkında bir şey söylemez.

**Sınırlar:** Yazan ve ölçen aynı modeldir (ben). Yeni ya da değişen şıkları kimse kör çözmedi; "ikinci cevap yok" ve "anlam sağlam" değerlendirmeleri benim okumamdır, bağımsız doğrulama değildir. Şık uzunluklarını eşitlemek kalite kanıtı değildir. Otomatik doğrulayıcıların ve testlerin geçmesi editör onayı değildir.

## 1. ANLAM incelemesi
| Soru | Etiket | Doğru şık | Şık değişti mi | Anlam değerlendirmesi |
|---|---|---|---|---|
| z3-turkce-011 | ORTA | B | evet | Anlam sağlam (tanımı örneğe uygulama). Eski doğru şık 96 karakterdi ve tek başına en uzundu (oran ~1,5); eski iki şık ('fark etmeyen ve umursamayan', 'hiçbir fikri olmayan') aynı kayıtsızlık fikrindeydi, yani dört şıktan yalnız üçü çeşit sağlıyordu. İkincisi 'yüksek sesli karşılık veren' şıkla değiştirildi. Doğru şık tanımdaki sözcükleri ('rahatsızlık duyulduğu hâlde karşı çıkılmadığı') kopyalamaz; aynı koşulları başka sözcüklerle ('içten içe sinirlense de ses çıkarmayan') kurar. |
| z3-turkce-015 | ORTA | A | evet | Anlam sağlam (ana düşünce). Eski doğru şık 56 karakterdi, virgüllü ve tek başına en uzundu (oran ~1,34); eski çeldiricilerden biri mutlaktı ('hiç okumamaktadır') ve 32 karakterle çok kısaydı. Yeni yanlışlar 55–66 karakter, mutlak sözcüksüz; ikisi parçanın karşı çıktığı görüşün makul biçimleri, ikisi parçada hiç geçmeyen bilgi ya da öneri. 'Gençler kitap okumuyor' türü bir şık bilerek konmadı: parçadan çıkarılabildiği için ana düşünce olmasa da ikinci cevap sayılabilirdi. |
| z3-turkce-016 | ORTA | A | evet | Anlam sağlam (eleştirilen anlayış). Eski doğru şık 46 karakterdi ve tek başına en uzundu (oran ~1,5); iki yanlış çok kısaydı, ikisi mutlaktı ('hiçbir', 'tümüyle'). Şimdi hepsi 42–50 karakter, mutlak sözcüksüz ve aynı kalıpta ('…-an'). Yazarın önerdiği tutum ('zanaatkârları ve pazarları koruyan') korundu, çünkü 'eleştirilen değil önerilen' ayrımını sınıyor. |
| z4-turkce-001 | ORTA | E | evet | Anlam sağlam ('çıkarılamaz' kurgusu: dört şık çıkarılabilir, biri çıkarılamaz). Eski çıkarılamayan şık 'Fabrika çalışma koşulları işçilerin boyunu kısaltmıştır' idi; parçadaki 'bir bölümü' ifadesi kalan kısmın fabrikadan gelebileceğini düşündürdüğü için bu şık parçayla kısmen örtüşür gibi okunabilirdi (ikinci cevap riski). Yeni şık parçada hiç geçmeyen 'çalışma süresi' bilgisine dayanır, çıkarılamaz. Etiket orta kaldı; yükseltilmedi. |
| z4-turkce-002 | ORTA | C | hayır | Anlam sağlam (anlatım bütünlüğü). Şıklar yalnızca cümle numaralarıdır (I–V); uzunluk ya da biçim ipucu yoktur. III konu dışıdır (çobanlığın kuşaktan kuşağa aktarılan bir meslek olması); öteki dört cümle 'sürü stresi → çobanın dikkati → telaşın yayılması' zincirini kurar. Değişiklik gerekmedi. Uzunluk ölçümünde 'III' en uzun şık görünür; bu romen rakamlarının doğal uzunluğudur ve ipucu sayılmaz. |
| z4-turkce-003 | ORTA | A | evet | Anlam sağlam (ters nedensellik, alternatif açıklama). Eski doğru şık 76 karakterdi, virgüllü ve tek başına en uzundu (oran ~1,5); üç yanlış mutlak ya da kesin ifade taşıyordu ('kanıtlar', 'kesin olarak', 'hiçbir'). Eski doğru şık sorunun kökünü ('nasıl etkiler') doğrudan yanıtlamıyor, bir açıklama veriyordu; yeni doğru şık etkiyi ('zayıflatır') ve gerekçesini söylüyor. Yeni yanlışlar mutlak sözcüksüz, hepsi 'etki + çünkü' kalıbında. |
| z4-turkce-004 | ZOR | A | evet | Anlam sağlam (ana düşünce: iki koşulun birlikte aranması). Etiket zor kaldı; zorluk, parçadaki iki yarım doğru şıktan (yalnız kültür, yalnız sözcük dağarcığı) gelir ve bilerek korundu. Eski doğru şık 88 karakterdi ve tek başına en uzundu (oran ~1,4); bir yanlış mutlak sözcük taşıyordu ('herkes'). Şimdi hepsi 64–70 karakter, mutlak sözcüksüz. |
| z4-turkce-005 | ORTA | B | evet | Anlam sağlam (karşılaştırmanın vurgusu). Eski doğru şık 86 karakterdi ve tek başına en uzundu (oran ~1,7); iki yanlış mutlak ifade taşıyordu ('her koşulda', 'hiç kimse'), ikisi çok kısaydı. Yeni yanlışlar 55–69 karakter, mutlak sözcüksüz; ikisi parçanın tersini, ikisi parçada hiç geçmeyen bilgiyi (zahmet, gölge değeri) söyler. |

## 2. İKİNCİ CEVAP değerlendirmesi
| Soru | Risk | Değerlendirme |
|---|---|---|
| z3-turkce-011 | düşük | Düşük. Hoşgörünün iki koşulu (rahatsızlık, karşı çıkmama) parçada açıkça verilir. A kayıtsızlıktır, C zevktir, D ve E karşı çıkmadır; hiçbiri hoşgörü sayılamaz. Küçük nokta: D için öğrencinin 'karşılık vermek karşı çıkmaktır' bağını kurması gerekir. |
| z3-turkce-015 | düşük | Düşük. B yazarın karşı çıktığı görüştür; C, D ve E parçada geçmez ya da söylenmez. Hiçbir yanlış şık parçadan çıkarılamaz. |
| z3-turkce-016 | düşük | Düşük. B ve C yapıya yönelik başka tutumlardır; parça bunları eleştirmez. D yazarın önerdiği anlayıştır. E parçada geçmez. Doğru şıkla D yalnızca yaşamı gözetip gözetmemeyle ayrılır; parçada bu açıkça söylenir. |
| z4-turkce-001 | düşük–orta | Düşük–orta. Dört 'çıkarılabilir' şıktan A bir çıkarımdır ('tek neden değil'); öğrenci bunu 'parçada yazmıyor' diye çıkarılamaz sanabilir. Öteki üçü parçadaki cümlelerin neredeyse aynısıdır. Doğru şık parçadaki hiçbir cümleyle desteklenmez. |
| z4-turkce-002 | düşük–orta | Düşük–orta. IV çıkarılırsa III yine konu dışı kalır; V çıkarılırsa da öyle. I ya da II çıkarılırsa 'stres' ve 'Bu yüzden' bağı kopar. Tek zayıf nokta: III'teki 'çobanlık', IV'teki 'çobanlar'a hazırlık gibi okunabilir; ama IV'ün 'Bu yüzden' bağı III'e değil II'deki strese dayanır. |
| z4-turkce-003 | düşük–orta | Düşük–orta. Asıl ince nokta 'zayıflatır' ile 'çürütür' arasındaki farktır: C ilk bakışta doğru gibi görünebilir, ama ikinci bilgi erken maruz kalmanın etkisini ortadan kaldırmaz. Öteki üç şık ya ilişkinin yönünü yok sayar (B, D) ya da parçada olmayan bir iddia taşır (E). |
| z4-turkce-004 | düşük–orta | Düşük–orta. B ve C parçada yazan birer doğru cümledir ama ana düşünce değil, yarım düşüncedir; ana düşünce sorusunda doğru şık ikisini birleştirendir. Bu ayrımı yapamayan öğrenci için B ya da C ikinci cevap gibi görünebilir; bu, zor etiketinin parçasıdır ve öğretmen kararı gerektirir. D ve E parçayla çelişir. |
| z4-turkce-005 | düşük | Düşük. C ve E parçanın tersini söyler; A ve D parçada olmayan bir karşılaştırmadır. Hiçbir yanlış şık parçadan çıkarılamaz. |

Risk düzeyi benim değerlendirmemdir. "Düşük" bile olsa ikinci cevabı yalnız insan kör çözümü sınar.

## 3. YÜZEY İPUÇLARI (otomatik ölçüm, yalnız biçim)
| Soru | Doğru şık konumu | Uzunluk önce: doğru / yanlış ort. (oran) | Uzunluk sonra | Doğru tek başına en uzun (önce → sonra) | Biçim ipucu (sonra) | Aşırı sözcüklü şık, doğru/yanlış (önce → sonra) |
|---|---|---|---|---|---|---|
| z3-turkce-011 | E → B | 96 / 64.8 (1.48) | 73 / 66.8 (1.09) | evet → hayır | yok | 0/2 → 0/0 |
| z3-turkce-015 | A (değişmedi) | 56 / 41.8 (1.34) | 58 / 62 (0.94) | evet → hayır | yok | 0/1 → 0/0 |
| z3-turkce-016 | E → A | 46 / 29.8 (1.55) | 49 / 48.3 (1.02) | evet → hayır | yok | 0/1 → 0/0 |
| z4-turkce-001 | E (değişmedi) | 56 / 51.3 (1.09) | 68 / 61.3 (1.11) | hayır → hayır | yok | 0/0 → 0/0 |
| z4-turkce-002 | C (değişmedi) | 3 / 1.5 (2) | 3 / 1.5 (2) | evet → evet | yok | 0/0 → 0/0 |
| z4-turkce-003 | A (değişmedi) | 76 / 49.8 (1.53) | 61 / 62.3 (0.98) | evet → hayır | yok | 0/1 → 0/0 |
| z4-turkce-004 | D → A | 88 / 56.5 (1.56) | 68 / 67.5 (1.01) | evet → hayır | yok | 0/0 → 0/0 |
| z4-turkce-005 | B (değişmedi) | 86 / 50 (1.72) | 69 / 62 (1.11) | evet → hayır | yok | 0/1 → 0/0 |

**Parti özeti (8 soru):** doğru şık tek başına en kısa (ters ipucu): **0 → 0**; doğru şık tek başına en uzun: **7 → 1**; oran ≥ 1,30: **7 → 1**; biçim ipucu: **3 → 0**; metinle sözcük örtüşmesi en yüksek şıkkın doğru şık olduğu soru: **2 → 1** (örtüşme ipucu doğru şık metinden çıkarıldığı için kısmen doğaldır, giderilmedi).
Ölçüm yazımı etkiledi: yazarken bu ölçütlere bakıldı; "ipucu kalmadı" ile "iyi çeldirici" aynı şey değildir.

### Metni birebir tekrar (doğru şık parçadan ne kadar doğrudan alınıyor)
| Soru | Sınıf | Not | Otomatik ölçü (yüzeysel) |
|---|---|---|---|
| z3-turkce-011 | ÇIKARIM (örneğe uygulama) | Doğru şık, tanımdaki iki koşulu bir duruma uygular; tanımın sözcüklerini ('rahatsızlık duyulduğu hâlde karşı çıkılmadığı') tekrar etmez. Öğrenci yine de 'rahatsız olup ses çıkarmama' ile tanım arasındaki bağı kurarak bulur. | doğru şıkkın sözcük köklerinin %0'i parçada geçiyor (5 şık arasında 4. sırada); parçayla en uzun ardışık ortak dizi 0 sözcük, yanlış şıklarda en çok 1 |
| z3-turkce-015 | YENİDEN İFADE (tek adım) | Doğru şık, parçanın son cümlesini ('okumanın azalması değil, biçim değiştirmesi') kısaltır; sözcükler parçada geçer, eşleştirmeyle bulunabilir. | doğru şıkkın sözcük köklerinin %83'i parçada geçiyor (5 şık arasında 1. sırada); parçayla en uzun ardışık ortak dizi 3 sözcük ("okuma biçimi değişmiştir"), yanlış şıklarda en çok 2 |
| z3-turkce-016 | YENİDEN İFADE (tek adım) | Doğru şık, parçadaki 'binaları onarıp insanları ve alışkanlıkları dışarı atan' ifadesini 'onarırken yaşamı gözetmeyen' diye yakın sözcüklerle verir; eşleştirmeyle bulunabilir. | doğru şıkkın sözcük köklerinin %40'i parçada geçiyor (5 şık arasında 2. sırada); parçayla en uzun ardışık ortak dizi 1 sözcük, yanlış şıklarda en çok 1 |
| z4-turkce-001 | DOĞRUDAN TEKRAR (yanlış şıklar) | 'Çıkarılamaz' sorusunda dört yanlış şık parçadaki cümlelerin kopyası ya da yakın yeniden ifadesidir (bu soru tipinde böyle olur); doğru şık parçada olmayan bilgiyi içerir. Öğrenci 'parçada geçmeyen şıkkı bul' diye eşleştirmeyle çözebilir. | doğru şıkkın sözcük köklerinin %25'i parçada geçiyor (5 şık arasında 5. sırada); parçayla en uzun ardışık ortak dizi 1 sözcük, yanlış şıklarda en çok 6 |
| z4-turkce-002 | ÇIKARIM (tekrar yok) | Şıklar yalnızca cümle numarasıdır; tekrar söz konusu değildir. | doğru şıkkın sözcük köklerinin %0'i parçada geçiyor (5 şık arasında 1. sırada); parçayla en uzun ardışık ortak dizi 1 sözcük, yanlış şıklarda en çok 1 |
| z4-turkce-003 | YENİDEN İFADE (tek adım) | Doğru şık, ikinci cümledeki bilgiyi ('ailelerin hayvan beslemekten kaçınması') ilk yorumla ilişkilendirir ve etkisini söyler; parçadaki cümleyi tekrar etmez. | doğru şıkkın sözcük köklerinin %14'i parçada geçiyor (5 şık arasında 5. sırada); parçayla en uzun ardışık ortak dizi 0 sözcük, yanlış şıklarda en çok 1 |
| z4-turkce-004 | ÇIKARIM (tekrar yok; iki yanlış şık parça cümlesi) | Doğru şık iki bölümün birleşimidir ve parçadaki bir cümleyi tekrar etmez. İki yanlış şık ise parçadaki cümlelerin yakın yeniden ifadesidir; eşleştirmeyle bulunan şık burada yanlıştır (ters ipucu). | doğru şıkkın sözcük köklerinin %60'i parçada geçiyor (5 şık arasında 4. sırada); parçayla en uzun ardışık ortak dizi 2 sözcük ("iyi çeviri"), yanlış şıklarda en çok 6 |
| z4-turkce-005 | YENİDEN İFADE (iki cümle birleştirilir) | Doğru şık, parçanın iki cümlesini ('kendinden sonrakilere verilmiş sessiz bir söz', 'ancak getirisini kendimiz göreceksek') tek karşılaştırmada özetler; sözcükler parçada geçer ama eşleştirme tek başına yetmez. | doğru şıkkın sözcük köklerinin %56'i parçada geçiyor (5 şık arasında 2. sırada); parçayla en uzun ardışık ortak dizi 1 sözcük, yanlış şıklarda en çok 2 |

Otomatik ölçü yeniden ifadeyi yakalamaz; sınıflama elle yapıldı. DOĞRUDAN TEKRAR ve YENİDEN İFADE sınıfındaki sorularda doğru şık metin eşleştirmesiyle de bulunabilir.

## 4. ÇEŞİTLİLİK (soru tipi / kurgu tekrarı)
Aile = sorunun dayandığı kurgu. Aynı ailedeki sorular birbirinin benzeridir; tabloda bu partiye kadar yazılan sözel sorular (r12–r15) birlikte sayılır (r11'in 8 sorusu ve henüz işlenmeyen sorular bu tabloda yok).

| Soru | Aile | Kurgu | Aynı ailede başka soru |
|---|---|---|---|
| z3-turkce-011 | tanım uygulama | Verilen tanımı bir duruma uygulama (hoşgörü–kayıtsızlık) | — |
| z3-turkce-015 | ana düşünce | Yazarın asıl vurgusu (okumanın azalması değil biçim değişimi) | ⚠ TEKRAR: z2-turkce-001, z4-turkce-004 |
| z3-turkce-016 | yazarın tutumu | Parçada eleştirilen koruma anlayışı | ⚠ TEKRAR: z2-turkce-003, z3-turkce-010 |
| z4-turkce-001 | çıkarılamaz | Parçadan çıkarılamayan yargı (boy farkı) | ⚠ TEKRAR: z2-turkce-009 |
| z4-turkce-002 | anlatım bütünlüğü | Anlatım bütünlüğünü bozan cümle | — |
| z4-turkce-003 | nedensellik | Ters nedensellik: ilişkinin yönü (hayvan beslemek–alerji) | ⚠ TEKRAR: z2-turkce-004, z2-turkce-010, z2-turkce-017, z3-turkce-003 |
| z4-turkce-004 | ana düşünce | İki koşulun birlikte aranması (kültür bilgisi + dil yeterliliği); iki görüş kurgusuna (z2-turkce-012, z3-turkce-004) yakın akraba, aile olarak ayrı sayıldı | ⚠ TEKRAR: z2-turkce-001, z3-turkce-015 |
| z4-turkce-005 | karşılaştırma | İki dönemin karşılaştırılması (ceviz ağacı–yatırım) | ⚠ TEKRAR: z2-turkce-006 |

**İşaretlenen tekrarlar:**
- **ana düşünce**: z2-turkce-001, z3-turkce-015, z4-turkce-004 (3 soru; bunlardan 2 tanesi bu partide)
- **yazarın tutumu**: z2-turkce-003, z3-turkce-010, z3-turkce-016 (3 soru)
- **nedensellik**: z2-turkce-004, z2-turkce-010, z2-turkce-017, z3-turkce-003, z4-turkce-003 (5 soru)
- **karşılaştırma**: z2-turkce-006, z4-turkce-005 (2 soru)
- **çıkarılamaz**: z2-turkce-009, z4-turkce-001 (2 soru)

Bu tekrarlar için soru değiştirilmedi; hangisinin tutulacağı ya da başka bir tiple değiştirileceği öğretmen kararıdır.

## Soru soru ayrıntı
---

### 1. z3-turkce-011 · ORTA · şıklar yeniden yazıldı

**Parça:** Hoşgörü, katlanılan şeyin önemsendiği, rahatsızlık duyulduğu hâlde karşı çıkılmadığı durumdur. Kayıtsızlıkta ise ortada rahatsızlık yoktur; şey, önemsenmediği için kimseyi uğraştırmaz.

**Soru:** Aşağıdakilerden hangisi hoşgörüye örnektir?

**ÖNCE** (işaretli cevap E):  
A) Komşusunun müziğini hiç fark etmeyen ve umursamayan kişinin tutumu _(66)_  
B) Komşusunun müziği için yönetime şikâyette bulunan kişinin tutumu _(64)_  
C) Komşusunun müziğini kendisi de sevdiği için dinleyen kişinin tutumu _(67)_  
D) Komşusunun müziği hakkında hiçbir fikri olmayan kişinin tutumu _(62)_  
E) Komşusunun yüksek sesli müziğinden rahatsız olduğu hâlde bunu söylemeden katlanan kişinin tutumu  ✅ _(96)_

**SONRA** (işaretli cevap B):  
A) Komşusunun müziğini fark etmeyen ve umursamayan kişinin tutumu _(62)_  
B) Komşusunun müziğine içten içe sinirlense de ses çıkarmayan kişinin tutumu  ✅ _(73)_  
C) Komşusunun müziğini kendisi de sevdiği için dinleyen kişinin tutumu _(67)_  
D) Komşusunun müziğine yüksek sesli bir karşılıkla karşı çıkan kişinin tutumu _(74)_  
E) Komşusunun müziği için yönetime şikâyette bulunan kişinin tutumu _(64)_

**Dört yanlış neden elendi (SONRA):**
- A) Burada rahatsızlık yoktur, kayıtsızlık vardır; parça kayıtsızlıkta rahatsızlığın bulunmadığını söyler, hoşgörüde ise rahatsızlık duyulur.
- C) Burada rahatsızlık yok, zevk var; hoşgörü rahatsızlığa katlanmayı gerektirir.
- D) Rahatsızlık duyulmuş ama karşı çıkılmıştır; parçaya göre hoşgörüde karşı çıkılmaz.
- E) Şikâyet etmek karşı çıkmaktır; hoşgörü değildir.

**Ne değişti / neden değişmedi:** Eski sürümde doğru şık 96, yanlışlar 62–67 karakterdi (oran ~1,5). Doğru şık 70 karakter, yanlışlar 62–73; 'hiçbir fikri olmayan' şık 'yüksek sesli karşılık veren' şıkla değiştirildi. Doğru şık eski konumundan B konumuna taşındı.

**Öğretmen kararı:** ☐ yayıma uygun  ☐ düzeltilmeli  ☐ elenmeli · Not: ________

---

### 2. z3-turkce-015 · ORTA · şıklar yeniden yazıldı

**Parça:** Bazıları gençlerin artık okumadığını söyler. Oysa gençler her gün saatlerce okuyor; yalnızca okudukları şey kitap değil, ekrandaki yazılardır. Sorun okumanın azalması değil, okumanın biçim değiştirmesidir.

**Soru:** Yazarın asıl vurgulamak istediği aşağıdakilerden hangisidir?

**ÖNCE** (işaretli cevap A):  
A) Gençler okumayı bırakmamış, okuma biçimleri değişmiştir.  ✅ _(56)_  
B) Gençler artık hiç okumamaktadır. _(32)_  
C) Ekrandan okumak kitap okumaktan daha yararlıdır. _(48)_  
D) Gençlerin okuma süresi giderek azalmaktadır. _(44)_  
E) Okuma alışkanlığı gençler için gereksizdir. _(43)_

**SONRA** (işaretli cevap A):  
A) Gençlerin okuması azalmamış olup okuma biçimi değişmiştir.  ✅ _(58)_  
B) Gençlerin okuma süresi son yıllarda giderek kısalmaktadır. _(58)_  
C) Ekrandaki yazıları okumak kitap okumaktan daha yararlıdır. _(58)_  
D) Okuma alışkanlığı gençler için eskisi kadar önemli görülmemektedir. _(67)_  
E) Gençlere okumayı sevdirmek için ekrandaki yazılar bırakılmalıdır. _(65)_

**Dört yanlış neden elendi (SONRA):**
- B) Parçanın karşı çıktığı görüştür; yazar gençlerin okumasının azalmadığını söyler.
- C) Parça ekrandaki yazılarla kitabı yararlılık yönünden karşılaştırmaz.
- D) Önem derecesi parçada geçmez; yazar okumanın sürdüğünü söyler.
- E) Parça öneri getirmez; yalnız okumanın biçim değiştirdiğini söyler.

**Ne değişti / neden değişmedi:** Eski sürümde doğru şık 56, yanlışlar 32–48 karakterdi; doğru şıkta virgül vardı ve bir yanlış mutlak sözcük taşıyordu. Doğru şık 58, yanlışlar 55–66; hepsi aynı biçimde (nokta ile biten, virgülsüz). Doğru şık aynı konumda (A) kaldı.

**Öğretmen kararı:** ☐ yayıma uygun  ☐ düzeltilmeli  ☐ elenmeli · Not: ________

---

### 3. z3-turkce-016 · ORTA · şıklar yeniden yazıldı

**Parça:** Bir şehrin tarihî dokusu yalnızca binalardan oluşmaz; o binaların çevresinde yaşayan zanaatkârlar, bayramlarda kurulan pazarlar ve kuşaktan kuşağa aktarılan dükkân adları da bu dokunun parçasıdır. Binaları onarıp insanları ve alışkanlıkları dışarı atan bir koruma anlayışı, kabuğu koruyup canlıyı yitirir.

**Soru:** Bu parçada eleştirilen koruma anlayışı aşağıdakilerden hangisidir?

**ÖNCE** (işaretli cevap E):  
A) Hiçbir yapıyı onarmayan _(23)_  
B) Yapıları yıkıp yenilerini yapan _(31)_  
C) Zanaatkârları ve pazarları koruyan _(34)_  
D) Tarihî dokuyu tümüyle yok sayan _(31)_  
E) Yapıları onarıp çevresindeki yaşamı gözetmeyen  ✅ _(46)_

**SONRA** (işaretli cevap A):  
A) Yapıları onarırken çevresindeki yaşamı gözetmeyen  ✅ _(49)_  
B) Eski yapıları bakımsız bırakıp çürümeye terk eden _(49)_  
C) Eski yapıları yıkıp yerine yenilerini yapan _(43)_  
D) Zanaatkârları ve pazarları da koruma kapsamına alan _(51)_  
E) Eski yapıların çevresinde yeni konut alanları açan _(50)_

**Dört yanlış neden elendi (SONRA):**
- B) Parçada eleştirilen yapıları ihmal etmek değil, onarıp yaşamı dışarıda bırakmaktır.
- C) Parça yıkmaktan söz etmez; eleştirilen, yapıyı onarıp yaşamı gözetmemektir.
- D) Bu, yazarın önerdiği anlayıştır; eleştirilen değildir.
- E) Parçada yeni konut alanlarından söz edilmez.

**Ne değişti / neden değişmedi:** Eski sürümde doğru şık 46, yanlışlar 23–34 karakterdi ve iki yanlış mutlak sözcük taşıyordu. Doğru şık 48, yanlışlar 42–50. Doğru şık eski konumundan A konumuna taşındı.

**Öğretmen kararı:** ☐ yayıma uygun  ☐ düzeltilmeli  ☐ elenmeli · Not: ________

---

### 4. z4-turkce-001 · ORTA · şıklar yeniden yazıldı

**Parça:** Sanayi Devrimi'nin ilk yıllarında fabrika işçilerinin boy ortalamasının kırsaldaki yaşıtlarından kısa olduğu saptanmıştır. Tarihçilerin çoğu bu farkı çocukluktaki yetersiz beslenmeye bağlar. Ancak kentlere göç edenlerin ailelerinin kırsalda da yoksul olduğu bilinmektedir; yani farkın bir bölümü göçten önce başlamıştır.

**Soru:** Bu parçadan aşağıdakilerden hangisi çıkarılamaz?

**ÖNCE** (işaretli cevap E):  
A) Boy farkının tek nedeni fabrika yaşamı değildir. _(48)_  
B) Tarihçilerin çoğuna göre beslenme boy farkında etkili olmuştur. _(63)_  
C) Göç edenlerin aileleri kırsalda yoksuldu. _(41)_  
D) Boy farkının bir bölümü göçten önce ortaya çıkmıştır. _(53)_  
E) Fabrika çalışma koşulları işçilerin boyunu kısaltmıştır.  ✅ _(56)_

**SONRA** (işaretli cevap E):  
A) Boy farkının nedeni fabrika yaşamıyla sınırlı değildir. _(55)_  
B) Tarihçilerin çoğuna göre beslenme boy farkında etkili olmuştur. _(63)_  
C) Kente göç edenlerin aileleri kırsalda da yoksul bir yaşam sürüyordu. _(68)_  
D) Boy farkının bir bölümü kente göçten önce ortaya çıkmıştır. _(59)_  
E) Boy farkı fabrikada geçen çalışma süresi uzadıkça daha da artmıştır.  ✅ _(68)_

**Dört yanlış neden elendi (SONRA):**
- A) Parçadan çıkarılabilir: farkın bir bölümü göçten önce başladığı için fabrika tek neden olamaz.
- B) Parçada doğrudan söylenir: çoğu tarihçi farkı çocukluktaki yetersiz beslenmeye bağlar.
- C) Parçada doğrudan söylenir: ailelerin kırsalda da yoksul olduğu bilinmektedir.
- D) Parçada doğrudan söylenir: farkın bir bölümü göçten önce başlamıştır.

**Ne değişti / neden değişmedi:** Eski sürümde doğru (çıkarılamayan) şık 56, yanlışlar 41–63 karakterdi ve doğru şık parçayla kısmen örtüşebiliyordu. Şimdi doğru şık 66, yanlışlar 54–66; üç yanlış parçadaki cümlelere yakın bırakıldı. Doğru şık aynı konumda (E) kaldı.

**Öğretmen kararı:** ☐ yayıma uygun  ☐ düzeltilmeli  ☐ elenmeli · Not: ________

---

### 5. z4-turkce-002 · ORTA · şıklar değişmedi

**Parça:** (I) Koyunlar sürüden ayrıldıklarında hızla strese girer. (II) Bu stres, kalp atışının hızlanmasından davranış bozukluklarına kadar uzanan belirtilerle kendini gösterir. (III) Çobanlık, kırsal kesimde yüzyıllardır kuşaktan kuşağa aktarılan bir meslektir. (IV) Bu yüzden çobanlar sürüyü yürütürken en arkadaki hayvanı özenle gözetir. (V) Sürüden kopan tek bir hayvanın telaşı, diğerlerine de yayılarak tüm grubu huzursuz edebilir.

**Soru:** Numaralanmış cümlelerden hangisi parçanın anlatım bütünlüğünü bozmaktadır?

**Şıklar (değişmedi, işaretli cevap C):**  
A) I _(1)_  
B) II _(2)_  
C) III  ✅ _(3)_  
D) IV _(2)_  
E) V _(1)_

**Ne değişti / neden değişmedi:** Değişmedi (şıklar numaralı cümlelerdir; konum cümle sırasından gelir).

**Öğretmen kararı:** ☐ yayıma uygun  ☐ düzeltilmeli  ☐ elenmeli · Not: ________

---

### 6. z4-turkce-003 · ORTA · şıklar yeniden yazıldı

**Parça:** Bir araştırmacı, evde hayvan besleyen çocukların daha az alerji geliştirdiğini görünce bunun hayvanlara erken yaşta maruz kalmaktan kaynaklandığını düşündü. Daha sonra, alerjik çocuğu olan ailelerin hayvan beslemekten çoğunlukla kaçındığını öğrendi.

**Soru:** Araştırmacının sonradan öğrendiği bilgi, ilk yorumunu nasıl etkiler?

**ÖNCE** (işaretli cevap A):  
A) İlişki, alerjik çocuklu ailelerin hayvan beslememesinden de kaynaklanabilir.  ✅ _(76)_  
B) Hayvan beslemenin alerjiyi artırdığını kanıtlar. _(48)_  
C) İlk yorumu kesin olarak doğrular. _(33)_  
D) Alerjik çocukların hayvanlardan hoşlanmadığını gösterir. _(56)_  
E) Hayvan beslemenin alerjiyle hiçbir ilgisi olmadığını gösterir. _(62)_

**SONRA** (işaretli cevap A):  
A) İlk yorumu zayıflatır çünkü ilişki ters yönde de işleyebilir.  ✅ _(61)_  
B) İlk yorumu güçlendirir çünkü ilişkinin yönünü doğrular. _(55)_  
C) İlk yorumu çürütür çünkü alerjiyle hayvan arasında ilişki yoktur. _(65)_  
D) İlk yorumu etkilemez çünkü iki bilgi birbiriyle ilgisizdir. _(59)_  
E) İlk yorumu değiştirir çünkü hayvanların alerjiye yol açtığı anlaşılır. _(70)_

**Dört yanlış neden elendi (SONRA):**
- B) İkinci bilgi ilişkinin ters yönde de işleyebileceğini gösterir; ilk yorumu güçlendirmez.
- C) İkinci bilgi ilk yorumu zayıflatır ama çürütmez: erken maruz kalmanın etkisi de olabilir.
- D) İkinci bilgi ilişkinin yönüyle ilgilidir; bu yüzden ilk yorumu etkiler.
- E) Parçada hayvanların alerjiye yol açtığına dair bir bilgi yoktur.

**Ne değişti / neden değişmedi:** Eski sürümde doğru şık 76, yanlışlar 33–62 karakterdi (oran ~1,5) ve doğru şıkta virgül vardı. Doğru şık 61, yanlışlar 54–66; hepsi 'etki + çünkü' kalıbında. Doğru şık aynı konumda (A) kaldı.

**Öğretmen kararı:** ☐ yayıma uygun  ☐ düzeltilmeli  ☐ elenmeli · Not: ________

---

### 7. z4-turkce-004 · ZOR · şıklar yeniden yazıldı

**Parça:** Çeviri, sözcüklerin bir dilden ötekine aktarılmasından ibaret değildir; çevirmen, metnin içinden çıktığı kültürün sezdirdiği anlamları da taşımak zorundadır. İki dili kusursuz bilen ama bu dillerin kültürlerini tanımayan biri bu yüzden iyi çevirmen sayılamaz. Öte yandan kültür bilgisi tek başına yetmez; sözcük dağarcığı dar olan bir çevirmen, kültürü ne kadar iyi bilirse bilsin, metni sakatlar.

**Soru:** Bu parçada asıl anlatılmak istenen aşağıdakilerden hangisidir?

**ÖNCE** (işaretli cevap D):  
A) Çeviride kültür bilgisi, dil bilgisinden daha önemlidir. _(56)_  
B) İki dili kusursuz bilen herkes iyi çevirmen olur. _(49)_  
C) Çevirmen, metnin kültürünün sezdirdiği anlamları da taşımak zorundadır. _(71)_  
D) İyi bir çeviri, dil yeterliliğinin ve kültür bilgisinin birlikte bulunmasını gerektirir.  ✅ _(88)_  
E) Sözcük dağarcığı dar olan çevirmen metni sakatlar. _(50)_

**SONRA** (işaretli cevap A):  
A) İyi çeviri hem dil yeterliliğini hem de kültür bilgisini gerektirir.  ✅ _(68)_  
B) Çevirmen metnin kültürünün sezdirdiği anlamları da taşımak zorundadır. _(70)_  
C) Sözcük dağarcığı dar olan çevirmen kültürü bilse de metni sakatlar. _(67)_  
D) Çeviride kültür bilgisi dil bilgisinden daha önemli bir koşuldur. _(65)_  
E) İki dili iyi bilen kişi kültür bilgisi olmadan da iyi çevirmen olur. _(68)_

**Dört yanlış neden elendi (SONRA):**
- B) Parçanın yalnız ilk yarısını anlatır; parça 'kültür bilgisi tek başına yetmez' diyerek dil yeterliliğini de ister.
- C) Parçanın yalnız ikinci yarısını anlatır; parça kültür bilgisinin gerekliliğini de söyler.
- D) Parça iki koşulu karşılaştırıp sıralamaz; 'kültür bilgisi tek başına yetmez' der.
- E) Parçanın tersidir: iki dili kusursuz bilip kültürü tanımayan biri iyi çevirmen sayılamaz.

**Ne değişti / neden değişmedi:** Eski sürümde doğru şık 88, yanlışlar 49–71 karakterdi (oran ~1,4) ve bir yanlış mutlak sözcük taşıyordu. Doğru şık virgülsüz, 66 karakter; yanlışlar 64–70. Doğru şık eski konumundan A konumuna taşındı (konum dengesi için).

**Öğretmen kararı:** ☐ yayıma uygun  ☐ düzeltilmeli  ☐ elenmeli · Not: ________

---

### 8. z4-turkce-005 · ORTA · şıklar yeniden yazıldı

**Parça:** Eskiden köylerde ceviz ağacı dikenler, gölgesinden kendilerinin yararlanamayacağını bilirdi; yine de dikerlerdi, çünkü ağaç dikmek, kendinden sonrakilere verilmiş sessiz bir söz sayılırdı. Bugün ise yatırımı, ancak getirisini kendimiz göreceksek yapmaya değer buluyoruz.

**Soru:** Yazarın iki dönemi karşılaştırmasındaki asıl vurgusu aşağıdakilerden hangisidir?

**ÖNCE** (işaretli cevap B):  
A) Kısa vadeli yatırım her koşulda zararlıdır. _(43)_  
B) Bugünkü yatırım anlayışı, eskinin kuşaklar arası sorumluluk duygusundan uzaklaşmıştır.  ✅ _(86)_  
C) Eskiden köylerde ağaç dikmek bugünkünden daha kolaydı. _(54)_  
D) Bugün hiç kimse gelecek kuşaklar için bir şey yapmıyor. _(55)_  
E) Ceviz ağacı gölge bakımından en değerli ağaçtır. _(48)_

**SONRA** (işaretli cevap B):  
A) Eskiden ağaç dikmek bugün yatırım yapmaktan daha zahmetliydi. _(61)_  
B) Eskiden başkası için yapılan yatırım bugün kendi getirisine bağlıdır.  ✅ _(69)_  
C) Ağaç dikmek eskiden gölge elde etmek amacıyla yapılırdı. _(56)_  
D) Ceviz ağacı gölge bakımından diğer ağaçlardan daha değerlidir. _(62)_  
E) Kuşaklar arası sorumluluk duygusu günümüzde eskisinden daha güçlüdür. _(69)_

**Dört yanlış neden elendi (SONRA):**
- A) Parça iki dönemi zahmet yönünden karşılaştırmaz; karşılaştırılan, işin kimin yararına yapıldığıdır.
- C) Parçanın tersidir: ağaç dikenler gölgesinden yararlanamayacaklarını bilirdi.
- D) Parça ağaçları gölge yönünden kıyaslamaz; ceviz yalnız bir örnektir.
- E) Parçanın tersidir: eskiden sonrakilere söz verilirdi, bugün yatırım getiriye bağlanıyor.

**Ne değişti / neden değişmedi:** Eski sürümde doğru şık 86, yanlışlar 43–55 karakterdi (oran ~1,7). Doğru şık 68 karakter, yanlışlar 56–69. Doğru şık aynı konumda (B) kaldı.

**Öğretmen kararı:** ☐ yayıma uygun  ☐ düzeltilmeli  ☐ elenmeli · Not: ________

---

## Notlar
- Kalan sözel sorular (sonraki partiler) bu partide değişmedi; onlarda ipuçları aynen sürüyor.
- r11'deki K4, K7, K8 için bağımsız kör çözüm hâlâ bekliyor; ekibin anahtarı gördükten sonraki incelemesi kör çözüm olarak kaydedilmedi.
