// Parti 2 · Paragraf (turkce, d:3). Tüm metinler özgündür; doğru cevap metindeki bir cümleden KANITLANIR (x içinde gösterilir).
// Zorluk: yakın görünen şıklar arasında çıkarım. Metin uzunluğu/karmaşık dil/eksik bilgi ile zorluk yapılmaz.
import { soru } from "../lib.mjs";
const T = "turkce", K = "Paragraf";
const P = ({ p, q, o, a, x }) => soru({ on: "z1", s: T, t: K, d: 3, p, q, sirala: "sabit", secenekler: o, dogru: a, x });

P({ p: "Kasabadaki eski değirmen kapandıktan sonra çiftçiler unlarını yirmi kilometre ötedeki fabrikaya götürüyor. Bu durum ulaşım giderini artırsa da unun maliyetini yükseltmedi; çünkü çiftçiler yolculuğu ortak yapıp araç kiralama giderini paylaşıyor. Yine de yaşlı çiftçiler, eskiden sabah götürüp akşam geri aldıkları unu şimdi iki gün sonra alabildiklerinden yakınıyor.",
  q: "Bu parçadan aşağıdakilerden hangisi kesin olarak çıkarılabilir?",
  o: ["Ortak araç kullanımı, çiftçilerin un için beklediği süreyi kısaltmıştır.", "Fabrikaya gitmek, çiftçilerin un maliyetini yükseltmiştir.", "Un işlemenin çiftçi açısından tamamlanma süresi, değirmen döneminde daha kısaydı.", "Yaşlı çiftçiler, yolculuk giderinin paylaşılmasından memnun değildir.", "Fabrikanın ücretleri, eski değirmeninkiyle aynı düzeydedir."], a: 2,
  x: "Metne göre unu eskiden 'sabah götürüp akşam' alıyorlardı, şimdi 'iki gün sonra' alıyorlar; yani bekleme süresi uzamıştır (C). A süreyi kısaltıldığı için, B ise 'unun maliyetini yükseltmedi' cümlesiyle çelişir. D ve E metinde hiç geçmeyen bilgilerdir." });

P({ p: "Müzenin yeni düzenlemesinde eserler yapım tarihine göre değil, kullanıldıkları alana göre gruplandı: mutfak gereçleri bir salonda, silahlar başka bir salonda toplandı. Ziyaretçiler artık bir seramik kâsenin yüzyıllar içinde nasıl değiştiğini tek bakışta göremiyor; buna karşılık aynı işlevi gören nesneler arasındaki biçim farkını yan yana inceleyebiliyor. Yönetim, bu tercihin amacını 'zamanı değil, kullanımı anlatmak' diye özetledi.",
  q: "Bu parçaya göre yeni düzenlemenin sonuçlarından biri aşağıdakilerden hangisidir?",
  o: ["Ziyaretçiler, eserlerin yapım tarihini öğrenme olanağını tümüyle yitirmiştir.", "Aynı işlevdeki nesnelerin biçim farkları yan yana karşılaştırılabilmektedir.", "Eserlerin yüzyıllar içindeki değişimi artık daha kolay izlenebilmektedir.", "Müzedeki eser sayısı, kullanım alanlarına göre azaltılmıştır.", "Silahlar ile mutfak gereçleri aynı salonda sergilenmektedir."], a: 1,
  x: "Metin 'aynı işlevi gören nesneler arasındaki biçim farkını yan yana inceleyebiliyor' diyor (B). A aşırı genellemedir: yalnızca değişimi 'tek bakışta' göremedikleri söylenir. C bu cümlenin tersidir. D metinde yoktur; E 'başka bir salonda' ifadesiyle çelişir." });

P({ p: "Bir dilin sözcük dağarcığı yalnızca adlandırdığı şeylerle değil, adlandırmadığı şeylerle de bir toplumun nelere önem verdiğini gösterir. Kar için onlarca sözcüğü olan bir halk, karın çeşitliliğini gündelik hayatında ayırt etmek zorundadır; çölde yaşayan bir toplumun aynı ayrıntıyı atlaması ise yeteneksizliğinden değil, ihtiyaç duymamasından kaynaklanır.",
  q: "Bu parçanın ana düşüncesi aşağıdakilerden hangisidir?",
  o: ["Bir dildeki sözcük sayısı, o dili konuşan toplumun zekâsının ölçüsüdür.", "Bir toplumun önem verdiği şeyler, dilinde adlandırdığı kavramlardan ibarettir.", "Bir kavrama karşılık gelen sözcüğün olmaması, o toplumun yeteneksizliğini gösterir.", "Dildeki adlandırma çeşitliliği, toplumun yaşam koşullarına ve gereksinimlerine göre biçimlenir.", "Kar bölgelerinde yaşayan toplumların dili, çöl toplumlarının dilinden daha gelişmiştir."], a: 3,
  x: "Parça, adlandırma farkını yetenekle değil 'ihtiyaç duyma' ile açıklıyor (D). B yakın görünür ama metnin 'yalnızca ... değil, adlandırmadığı şeylerle de' vurgusunu yok sayar (öncelikler 'ibaret' değildir). A, C ve E metnin açıkça reddettiği yargılardır." });

P({ p: "Eski çağlarda kervanlar, vahalarda suyu depolamak için kuyuların çevresini taşla örerdi; bu, suyun buharlaşmasını azaltıyor ve kuyunun çökme riskini ortadan kaldırıyordu. Ancak taş örgü kuyunun derinleştirilmesini engellediği için su seviyesi düştüğünde kuyu kullanılamaz hâle geliyordu.",
  q: "Bu parçaya göre taş örgülü kuyularla ilgili aşağıdakilerden hangisi söylenebilir?",
  o: ["Buharlaşmayı azalttıkları hâlde su seviyesi düşünce işe yaramaz duruma gelirler.", "Çökme riski taşıdıkları için derin kazılmaları gerekir.", "Derinleştirilebildikleri için kuraklıkta da kullanılabilirler.", "Buharlaşmayı artırdıkları için kervanlarca tercih edilmezlerdi.", "Yalnızca vahaların dışındaki yerlerde kazılırlardı."], a: 0,
  x: "Metin taş örgünün buharlaşmayı azalttığını, ancak derinleşmeyi engellediği için su düşünce kuyunun kullanılamaz olduğunu söylüyor (A). B 'çökme riskini ortadan kaldırıyordu' ile, C 'derinleştirilmesini engelliyordu' ile, D 'buharlaşmasını azaltıyor' ile çelişir; E metinde yoktur." });

P({ p: "Bir arı kolonisinde işçi arılar bal üretiminin yanı sıra kovanın sıcaklığını da düzenler: sıcak havalarda kanatlarını çırparak havalandırma yapar, soğukta ise kümelenerek ısı üretir. Kraliçe arı bu görevlerden hiçbirini üstlenmez; yumurtlamak onun tek işidir.",
  q: "Bu parçaya göre, I. Kovanın ısısının düzenlenmesi işçi arıların görevleri arasındadır. II. Kraliçe arı gerektiğinde kanat çırparak kovanı havalandırır. III. İşçi arılar, hem sıcak hem soğuk havada kovanın sıcaklığını denetler. yargılarından hangileri doğrudur?",
  o: ["Yalnız II", "Yalnız III", "I ve II", "II ve III", "I ve III"], a: 4,
  x: "I doğrudur: işçi arılar 'kovanın sıcaklığını da düzenler'. III doğrudur: metin, sıcak havada havalandırma, soğukta kümelenerek ısı üretme görevlerini işçi arılara verir. II yanlıştır: kraliçe 'bu görevlerden hiçbirini üstlenmez; yumurtlamak onun tek işidir'. Doğru cevap I ve III." });

P({ p: "Dernek yönetmeliğine göre bir üyenin oy kullanabilmesi için üyeliğinin en az bir yıl önce başlamış olması ve o yılın aidatını ödemiş olması gerekir. Ancak yönetim kurulu üyeleri, aidat ödeyip ödemediklerine bakılmaksızın oy kullanabilir; bunun için yalnızca üyeliklerinin bir yıldan eski olması yeterlidir.",
  q: "Bu parçaya göre aşağıdakilerden hangisi kesinlikle doğrudur?",
  o: ["Aidatını ödemeyen hiçbir üye oy kullanamaz.", "Üyeliği sekiz aylık olan bir yönetim kurulu üyesi oy kullanamaz.", "Aidatını ödeyen her üye oy kullanabilir.", "Yönetim kurulu üyeleri, üyelik süresine bakılmaksızın oy kullanabilir.", "Üyeliği iki yıllık olup aidatını ödemeyen sıradan bir üye oy kullanabilir."], a: 1,
  x: "Her iki grup için de üyeliğin en az bir yıllık olması gerekir; yönetim kurulu üyeleri için yalnızca aidat koşulu kalkar. Sekiz aylık üyelik bu koşulu sağlamadığı için B kesinlikle doğrudur. A yönetim kurulu istisnasıyla, C üyelik süresi koşuluyla, D 'yalnızca üyeliklerinin bir yıldan eski olması yeterlidir' ile, E aidat koşuluyla çelişir." });

P({ p: "Hızlı okumanın yararını savunanlar, okuma hızını iki katına çıkaran eğitimlerin anlamayı etkilemediğini söyler. Oysa bu iddia, anlamayı çoğu zaman yalnızca metnin konusunu söyleyebilme düzeyinde ölçen testlere dayanır. Bir metnin gerekçelerini sıralamak, imalarını yakalamak ya da çelişkilerini fark etmek gibi daha derin ölçütlerde hızlı okuyanların başarısı belirgin biçimde düşmektedir.",
  q: "Yazarın hızlı okuma savunucularına karşı tutumu aşağıdakilerden hangisinde en doğru biçimde belirtilmiştir?",
  o: ["İddialarını deneysel bir veriye dayanmadığı için bütünüyle geçersiz sayıyor.", "Okuma hızının hiçbir eğitimle artırılamayacağını ileri sürüyor.", "Derin anlamanın ölçülemeyeceğini söyleyerek tartışmayı anlamsız buluyor.", "Dayandıkları ölçütün sınırlı olduğunu göstererek iddialarını yetersiz buluyor.", "Hızlı okumanın bütün okurlar için zararlı olduğunu savunuyor."], a: 3,
  x: "Yazar, iddianın 'yalnızca metnin konusunu söyleyebilme düzeyinde ölçen testlere' dayandığını, daha derin ölçütlerde ise başarının düştüğünü söyler; yani ölçütü sınırlı bularak iddiayı yetersiz görür (D). A'da 'veriye dayanmıyor' denmez, testlere dayandığı belirtilir. B, C ve E metinde yer almayan, aşırı genellemeli yargılardır." });

P({ p: "Şehir planlamacıları, yeni açılan bisiklet yollarının kullanımını artırmak için yolları yoğun caddelerin kenarına değil, sakin sokaklara çizdi. Başlangıçta bu karar akla yatkın görünüyordu: sakin sokaklarda sürücü baskısı az olacaktı. Ancak yollar boş kaldı; çünkü bisikletliler, gidecekleri yere en kısa yoldan ulaşmayı sakinliğe tercih ediyordu.",
  q: "Bu parçaya göre planlamacıların hatası aşağıdakilerden hangisidir?",
  o: ["Yolları, sürücü baskısının en yoğun olduğu caddelere çizmeleri", "Bisiklet yollarının sayısını gereğinden fazla tutmaları", "Bisikletlilerin önceliğini ulaşım süresi değil sakinlik sanmaları", "Kararı verirken sürücülerin görüşünü hiç almamaları", "Yolların yapımını sakin sokaklarda geciktirmeleri"], a: 2,
  x: "Metne göre yollar boş kaldı, çünkü bisikletliler 'en kısa yoldan ulaşmayı sakinliğe tercih ediyordu'. Planlamacılar ise sakinliği öncelik saymıştı (C). A, parçada anlatılan yerleşimin tersidir; B, D ve E metinde hiç geçmeyen iddialardır." });

P({ p: "Bir üniversitenin burs kuralları şöyledir: Başarı bursu, dönem not ortalaması en az 3,00 olan öğrencilere verilir. İhtiyaç bursu için ise ailesinin geliri belirlenen sınırın altında olmak yeterlidir; bu burs için not ortalaması koşulu aranmaz.",
  q: "Bu parçaya göre aşağıdakilerden hangisi kesinlikle doğrudur?",
  o: ["Ailesinin geliri sınırın altında olan, not ortalaması 2,40 olan bir öğrenci ihtiyaç bursuna hak kazanır.", "Not ortalaması 3,40 olan her öğrenci ihtiyaç bursuna hak kazanır.", "Not ortalaması 3,00'ın altında olan bir öğrenci hiçbir burs alamaz.", "Başarı bursu yalnızca ailesinin geliri sınırın üstünde olan öğrencilere verilir.", "Ailesinin geliri sınırın altında olan bir öğrenci başarı bursuna hak kazanamaz."], a: 0,
  x: "İhtiyaç bursu için gelir koşulu yeterlidir ve not ortalaması koşulu aranmaz; bu yüzden A kesinlikle doğrudur. B gelir koşulunu, C ihtiyaç bursunu, D ve E ise iki burs arasında olmayan bir dışlama ilişkisini varsayar; metinde böyle bir kural yoktur." });

P({ p: "Sulak alanlar kuruyunca bölgedeki kuş türleri azaldı. Kuşların azalması, böceklerin denetimsiz çoğalmasına yol açtı. Böcek sayısındaki artış, yakındaki tarlalarda verimi düşürdü. Çiftçiler verim kaybını gidermek için ilaçlamayı artırdı; bu da toprak canlılarının azalmasına neden oldu.",
  q: "Bu parçaya göre çiftçilerin ilaçlamayı artırmasının doğrudan nedeni aşağıdakilerden hangisidir?",
  o: ["Sulak alanların kuruması", "Kuşların azalması", "Böceklerin denetimsiz çoğalması", "Tarlalardaki verim kaybı", "Toprak canlılarının azalması"], a: 3,
  x: "Metin, çiftçilerin ilaçlamayı 'verim kaybını gidermek için' artırdığını söyler (D). Sulak alanların kuruması, kuşların azalması ve böceklerin çoğalması zincirin önceki, dolaylı halkalarıdır; toprak canlılarının azalması ise ilaçlamanın sonucudur, nedeni değil." });

P({ p: "Bazı eğitimciler, ödevlerin kaldırılması gerektiğini; çünkü ödev yapan öğrencilerin sınav başarısının ödev yapmayanlardan yüksek olmadığını söylüyor. Ancak bu karşılaştırmada ödev yapmayan öğrencilerin büyük bölümü zaten özel ders alıyordu.",
  q: "Bu parçaya göre ödev yapan ve yapmayan öğrencilerin karşılaştırılmasının güvenilmez olmasının nedeni aşağıdakilerden hangisidir?",
  o: ["Ödev yapan öğrencilerin sayısının yapmayanlardan az olması", "Ödevin, sınav başarısını ölçmek için uygun bir araç olmaması", "Eğitimcilerin ödevi kaldırmaktan yana tutum almış olması", "Özel ders alan öğrencilerin ödev yapma zorunluluğunun bulunması", "Gruplardan birinin başarısını etkileyebilecek başka bir etkenin hesaba katılmamış olması"], a: 4,
  x: "Parça, ödev yapmayanların çoğunun zaten özel ders aldığını belirterek karşılaştırmada başarıyı etkileyen ikinci bir etkenin (özel ders) dışarıda bırakıldığını gösterir (E). A, B, C ve D metinde dayanağı olmayan ya da metindeki bilgiyle ilgisiz açıklamalardır." });

P({ p: "Bir okulda teneffüs yalnızca sınıfta ya da bahçede geçirilir. Hiçbir kulübe üye olmayan öğrencilerin tamamı teneffüsü sınıfta geçirir. Satranç kulübüne üye öğrencilerin ise yalnızca bir kısmı teneffüsü sınıfta geçirir. Okulda teneffüsü bahçede geçiren en az bir öğrenci vardır.",
  q: "Bu bilgilere göre, I. Teneffüsü bahçede geçiren öğrenci, bir kulübe üyedir. II. Satranç kulübü öğrencilerinden bir kısmı teneffüsü bahçede geçirir. III. Teneffüsü bahçede geçiren bütün öğrenciler satranç kulübüne üyedir. yargılarından hangileri kesinlikle doğrudur?",
  o: ["Yalnız I", "Yalnız II", "I ve II", "II ve III", "I, II ve III"], a: 2,
  x: "I doğrudur: kulübe üye olmayanların tamamı sınıfta kaldığına göre bahçedeki öğrenci kulüp üyesidir. II doğrudur: satranç üyelerinin yalnızca bir kısmı sınıfta olduğundan, teneffüs yalnızca sınıf ya da bahçede geçtiği için kalan kısmı bahçededir. III kesin değildir: bahçedeki öğrenci başka bir kulübün üyesi olabilir. Doğru cevap I ve II." });

P({ p: "Çoğu kişi, bir şiirin güzelliğinin yazıldığı dönemin beğenisine bağlı olduğunu, beğeni değişince şiirlerin de değer kaybedeceğini düşünür. Oysa yüzyıllardır okunan şiirler, beğeniler değiştiği hâlde okunmaya devam etmiştir; bu yüzden şiirin güzelliğinin bütünüyle döneme bağlı olduğu söylenemez.",
  q: "Yazar, bu parçada aşağıdaki görüşlerden hangisine karşı çıkmaktadır?",
  o: ["Şiirin güzelliği yalnızca yazıldığı dönemin beğenisine bağlıdır.", "Yüzyıllardır okunan bütün şiirler güzeldir.", "Beğeniler zaman içinde değişir.", "Şiirin güzelliği hiçbir ölçüte bağlı değildir.", "Eski şiirler günümüzde daha az okunmaktadır."], a: 0,
  x: "Yazar 'güzelliğin bütünüyle döneme bağlı olduğu söylenemez' diyerek A'daki görüşü reddeder. C'yi kabul eder ('beğeniler değiştiği hâlde'); B, D ve E'de ise metinde ne savunulan ne de reddedilen yargılar vardır." });

P({ p: "Kırsaldan şehre göç edenlerin çoğu, köyde bıraktıklarının yalnızca toprak olmadığını, bir tür zaman anlayışı olduğunu geç fark eder. Tarlada mevsim ne söylerse o yapılırdı; şehirde ise saat, iş ve takvim ne söylerse. İki dünya arasındaki asıl fark mesafe değil, zamanı kimin yönettiğidir.",
  q: "Bu parçaya göre köy ile şehir arasındaki asıl fark aşağıdakilerden hangisidir?",
  o: ["Köyde toprağın, şehirde işin daha değerli sayılması", "Zamanın köyde doğaya, şehirde insan eliyle kurulmuş düzene göre işlemesi", "Köy ile şehir arasındaki uzaklığın zamanla artması", "Köyde yalnızca mevsimlere, şehirde yalnızca saate önem verilmesi", "Göç edenlerin köyde bıraktıkları toprağı geç fark etmesi"], a: 1,
  x: "Metin asıl farkın 'zamanı kimin yönettiği' olduğunu söyler: köyde mevsim, şehirde saat-iş-takvim (B). D yakın görünür ama 'yalnızca' ifadesiyle aşırı genelleme yapar; metin önemden değil, yönetimden söz eder. A ve C metinde yoktur; E asıl fark değil, bir gözlemdir." });

P({ p: "(I) Bu eksiklik yüzünden denetçiler, hatasız örnekleri de kayda geçirmeye başladı. (II) Önceki yıllarda laboratuvar raporlarında yalnızca sorunlu bulunan ürünler yer alıyordu. (III) Sonuçta hata oranı, doğru payda ile hesaplanabilir hâle geldi. (IV) Oysa hatasız çıkan örneklerin sayısı bilinmeden hata oranını hesaplamak mümkün değildir.",
  q: "Numaralanmış cümleler anlamlı bir bütün oluşturacak biçimde sıralandığında aşağıdakilerden hangisi doğru olur?",
  o: ["II - I - IV - III", "IV - II - I - III", "I - II - IV - III", "II - IV - III - I", "II - IV - I - III"], a: 4,
  x: "II durumu anlatır (başlangıç). 'Oysa' ile başlayan IV, II'deki uygulamanın eksikliğini gösterir, bu yüzden II'den sonra gelir. 'Bu eksiklik' diyen I, ancak eksikliğin anlatıldığı IV'ten sonra gelebilir. 'Sonuçta' ile başlayan III en sona gelir. Doğru sıra II - IV - I - III; diğer sıralarda 'Oysa', 'Bu eksiklik' ya da 'Sonuçta' bağlandıkları cümleden önce gelir." });

P({ p: "Beş arkadaş bir koşuyu bitirdi; hiçbirinin süresi bir diğeriyle aynı değildir. Cem, Bora'dan sonra bitirdi. Dilek, Cem'den sonra bitirdi. Ece, Cem'den sonra ama Ali'den önce bitirdi. Dilek, Ali'den de sonra bitirdi.",
  q: "Bu bilgilere göre Ali koşuyu kaçıncı sırada bitirmiştir?",
  o: ["1.", "2.", "3.", "4.", "5."], a: 3,
  x: "Cem, Bora'dan sonra (Bora < Cem). Ece, Cem'den sonra ve Ali'den önce (Cem < Ece < Ali). Dilek hem Cem'den hem Ali'den sonra (Ali < Dilek). Zincir: Bora < Cem < Ece < Ali < Dilek. Dolayısıyla Ali 4. sıradadır." });

P({ p: "Bir kentin su şebekesinde kaçak oranının yüksek olması, çoğu zaman eski boruların değiştirilmesi gerektiğine yorulur. Oysa kaçakların önemli bir bölümü, boruların kendisinden değil, eklem yerlerindeki basınç dalgalanmalarından kaynaklanır. Bu nedenle boruları yenilemek, basınç denetimi yapılmadığında kaçak oranını beklendiği kadar düşürmez.",
  q: "Bu parçaya göre aşağıdakilerden hangisi söylenemez?",
  o: ["Kaçak oranı yüksek olan her şebekede boruların mutlaka yenilenmesi gerekir.", "Kaçakların bir bölümü eklem yerlerinde oluşur.", "Basınç denetimi olmadan boruların yenilenmesi kaçağı sınırlı düzeyde azaltır.", "Kaçakların nedeni konusundaki yaygın yorum, boruları öne çıkarır.", "Basınç dalgalanmaları kaçaklara yol açabilir."], a: 0,
  x: "Metin, borunun yenilenmesinin tek başına yeterli olmadığını, kaçakların önemli bölümünün eklemlerdeki basınç dalgalanmasından kaynaklandığını söyler; bu nedenle A ('mutlaka yenilenmesi gerekir') metinle çelişir ve söylenemez. B, C, D ve E metindeki cümlelerle doğrudan desteklenir." });

P({ p: "Bir sözcüğün gerçek anlamı ile mecaz anlamı arasındaki ilişki çoğu zaman benzerliğe dayanır; 'dağın eteği' ifadesinde dağın alt bölümü, giysinin alt bölümüne benzetilmiştir. Ancak benzerlik tek ölçüt değildir: 'ocak' sözcüğünün 'aile' anlamında kullanılması, ocağın ailenin toplandığı yer olmasına, yani bitişikliğe dayanır.",
  q: "Bu parçada 'dağın eteği' ve 'ocak' örnekleriyle anlatılmak istenen aşağıdakilerden hangisidir?",
  o: ["Her mecaz anlamın bir benzetmeye dayandığı", "Mecaz anlamın, gerçek anlamdan bağımsız biçimde doğduğu", "Mecaz anlam oluşurken hem benzerliğin hem de bitişikliğin rol oynayabileceği", "Bitişikliğe dayanan mecazların, benzerliğe dayananlardan daha yaygın olduğu", "Deyimlerin, sözcüklerin yan anlamlarından oluştuğu"], a: 2,
  x: "İlk örnek benzerliğe, ikinci örnek bitişikliğe dayanır; 'benzerlik tek ölçüt değildir' cümlesi bunu açıkça söyler (C). A bu cümleyle çelişir. D, 'daha yaygın' diyerek metinde olmayan bir karşılaştırma yapar. B ve E metinde hiç yoktur." });

P({ p: "Atölyede en usta çırak, ustasının yaptığı hatayı görse bile susmayı bilir; çünkü doğrudan bir düzeltmenin ustanın gururunu kıracağını düşünür. Bunun yerine aynı işi kendi tezgâhında, hatasız biçimde ve ustanın görebileceği bir yerde yapar.",
  q: "Bu parçadaki çırağın tutumu için aşağıdakilerden hangisi söylenebilir?",
  o: ["Ustasının hatasını görmezden geldiği için işini kolaylaştırmaktadır.", "Ustasını kırmadan hatayı dolaylı yoldan fark ettirmeyi amaçlamaktadır.", "Hatayı kendi işinde de tekrarlayarak ustayı uyarmaya çalışmaktadır.", "Ustasının onayını almadan iş yapmaktan kaçınmaktadır.", "Düzeltmenin hiçbir zaman öğrenmeye katkı sağlamadığını düşünmektedir."], a: 1,
  x: "Çırak hatayı görür ('görse bile'), ama düzeltmeyi gurur kırıcı bulur; hatasız yaptığı işi ustanın görebileceği yere koyarak hatayı dolaylı biçimde fark ettirmeyi amaçlar (B). A'da hata görmezden gelinmez, görülür; C'de çırak hatayı değil hatasız biçimi yapar; D ve E metinde yoktur." });

P({ p: "Bir kitap kulübünde üyelerin tamamı ya roman ya da deneme okur; ikisini birden okuyan üye yoktur. Roman okuyanların yarısı, deneme okuyanların ise üçte biri gençtir. Kulüpte toplam 24 genç üye vardır ve roman okuyan üye sayısı 30'dur.",
  q: "Bu bilgilere göre kulüpte deneme okuyan kaç üye vardır?",
  o: ["9", "15", "18", "24", "27"], a: 4,
  x: "Roman okuyan 30 üyenin yarısı, yani 15'i gençtir. Toplam genç sayısı 24 olduğundan deneme okuyan genç sayısı 24 − 15 = 9'dur. Bu sayı deneme okuyanların üçte biri olduğundan deneme okuyan üye sayısı 9·3 = 27'dir. 15 (romandaki genç), 9 (denemedeki genç) ve 24 (tüm gençler) ara değerlerdir." });
export {};
