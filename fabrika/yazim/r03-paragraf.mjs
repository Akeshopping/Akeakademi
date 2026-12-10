// Parti 2 (revize) · Paragraf (turkce, d:3). 20 gerçek metin yorumlama sorusu; her cevap metindeki bir cümleden KANITLANIR (x içinde gösterilir).
// Zorluk: yakın görünen şıklar arasında çıkarım yapmak. Metin uzunluğu/karmaşık dil/eksik bilgi ile zorluk yapılmaz.
import { soru } from "../lib.mjs";
const T = "turkce", K = "Paragraf";
const P = ({ p, q, o, a, x }) => soru({ on: "z2", s: T, t: K, d: 3, p, q, sirala: "sabit", secenekler: o, dogru: a, x });
// Yeni sorularda doğru şık verilen konuma yerleştirilir (cevap konumları 20 soruda dengeli: 4-4-4-4-4).
const N = ({ p, q, dogru, yanlis, konum, x }) => { const o = yanlis.slice(); o.splice(konum, 0, dogru); P({ p, q, o, a: konum, x }); };

// ---- r02'den korunan 8 soru (içerik denetiminden geçti) ----
P({ p: "Bir dilin sözcük dağarcığı yalnızca adlandırdığı şeylerle değil, adlandırmadığı şeylerle de bir toplumun nelere önem verdiğini gösterir. Kar için onlarca sözcüğü olan bir halk, karın çeşitliliğini gündelik hayatında ayırt etmek zorundadır; çölde yaşayan bir toplumun aynı ayrıntıyı atlaması ise yeteneksizliğinden değil, ihtiyaç duymamasından kaynaklanır.",
  q: "Bu parçanın ana düşüncesi aşağıdakilerden hangisidir?",
  o: ["Bir dildeki sözcük sayısı, o dili konuşan toplumun zekâsının ölçüsüdür.", "Bir toplumun önem verdiği şeyler, dilinde adlandırdığı kavramlardan ibarettir.", "Bir kavrama karşılık gelen sözcüğün olmaması, o toplumun yeteneksizliğini gösterir.", "Dildeki adlandırma çeşitliliği, toplumun yaşam koşullarına ve gereksinimlerine göre biçimlenir.", "Kar bölgelerinde yaşayan toplumların dili, çöl toplumlarının dilinden daha gelişmiştir."], a: 3,
  x: "Parça, adlandırma farkını yetenekle değil 'ihtiyaç duyma' ile açıklıyor (D). B yakın görünür ama metnin 'yalnızca ... değil, adlandırmadığı şeylerle de' vurgusunu yok sayar (öncelikler 'ibaret' değildir). A, C ve E metnin açıkça reddettiği yargılardır." });

P({ p: "Dernek yönetmeliğine göre bir üyenin oy kullanabilmesi için üyeliğinin en az bir yıl önce başlamış olması ve o yılın aidatını ödemiş olması gerekir. Ancak yönetim kurulu üyeleri, aidat ödeyip ödemediklerine bakılmaksızın oy kullanabilir; bunun için yalnızca üyeliklerinin bir yıldan eski olması yeterlidir.",
  q: "Bu parçaya göre aşağıdakilerden hangisi kesinlikle doğrudur?",
  o: ["Aidatını ödemeyen hiçbir üye oy kullanamaz.", "Üyeliği sekiz aylık olan bir yönetim kurulu üyesi oy kullanamaz.", "Aidatını ödeyen her üye oy kullanabilir.", "Yönetim kurulu üyeleri, üyelik süresine bakılmaksızın oy kullanabilir.", "Üyeliği iki yıllık olup aidatını ödemeyen sıradan bir üye oy kullanabilir."], a: 1,
  x: "Her iki grup için de üyeliğin en az bir yıllık olması gerekir; yönetim kurulu üyeleri için yalnızca aidat koşulu kalkar. Sekiz aylık üyelik bu koşulu sağlamadığı için B kesinlikle doğrudur. A yönetim kurulu istisnasıyla, C üyelik süresi koşuluyla, D 'yalnızca üyeliklerinin bir yıldan eski olması yeterlidir' ile, E aidat koşuluyla çelişir." });

P({ p: "Hızlı okumanın yararını savunanlar, okuma hızını iki katına çıkaran eğitimlerin anlamayı etkilemediğini söyler. Oysa bu iddia, anlamayı çoğu zaman yalnızca metnin konusunu söyleyebilme düzeyinde ölçen testlere dayanır. Bir metnin gerekçelerini sıralamak, imalarını yakalamak ya da çelişkilerini fark etmek gibi daha derin ölçütlerde hızlı okuyanların başarısı belirgin biçimde düşmektedir.",
  q: "Yazarın hızlı okuma savunucularına karşı tutumu aşağıdakilerden hangisinde en doğru biçimde belirtilmiştir?",
  o: ["İddialarını deneysel bir veriye dayanmadığı için bütünüyle geçersiz sayıyor.", "Okuma hızının hiçbir eğitimle artırılamayacağını ileri sürüyor.", "Derin anlamanın ölçülemeyeceğini söyleyerek tartışmayı anlamsız buluyor.", "Dayandıkları ölçütün sınırlı olduğunu göstererek iddialarını yetersiz buluyor.", "Hızlı okumanın bütün okurlar için zararlı olduğunu savunuyor."], a: 3,
  x: "Yazar, iddianın 'yalnızca metnin konusunu söyleyebilme düzeyinde ölçen testlere' dayandığını, daha derin ölçütlerde ise başarının düştüğünü söyler; yani ölçütü sınırlı bularak iddiayı yetersiz görür (D). A'da 'veriye dayanmıyor' denmez, testlere dayandığı belirtilir. B, C ve E metinde yer almayan, aşırı genellemeli yargılardır." });

P({ p: "Bazı eğitimciler, ödevlerin kaldırılması gerektiğini; çünkü ödev yapan öğrencilerin sınav başarısının ödev yapmayanlardan yüksek olmadığını söylüyor. Ancak bu karşılaştırmada ödev yapmayan öğrencilerin büyük bölümü zaten özel ders alıyordu.",
  q: "Bu parçaya göre ödev yapan ve yapmayan öğrencilerin karşılaştırılmasının güvenilmez olmasının nedeni aşağıdakilerden hangisidir?",
  o: ["Ödev yapan öğrencilerin sayısının yapmayanlardan az olması", "Ödevin, sınav başarısını ölçmek için uygun bir araç olmaması", "Eğitimcilerin ödevi kaldırmaktan yana tutum almış olması", "Özel ders alan öğrencilerin ödev yapma zorunluluğunun bulunması", "Gruplardan birinin başarısını etkileyebilecek başka bir etkenin hesaba katılmamış olması"], a: 4,
  x: "Parça, ödev yapmayanların çoğunun zaten özel ders aldığını belirterek karşılaştırmada başarıyı etkileyen ikinci bir etkenin (özel ders) dışarıda bırakıldığını gösterir (E). A, B, C ve D metinde dayanağı olmayan ya da metindeki bilgiyle ilgisiz açıklamalardır." });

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

P({ p: "Atölyede en usta çırak, ustasının yaptığı hatayı görse bile susmayı bilir; çünkü doğrudan bir düzeltmenin ustanın gururunu kıracağını düşünür. Bunun yerine aynı işi kendi tezgâhında, hatasız biçimde ve ustanın görebileceği bir yerde yapar.",
  q: "Bu parçadaki çırağın tutumu için aşağıdakilerden hangisi söylenebilir?",
  o: ["Ustasının hatasını görmezden geldiği için işini kolaylaştırmaktadır.", "Ustasını kırmadan hatayı dolaylı yoldan fark ettirmeyi amaçlamaktadır.", "Hatayı kendi işinde de tekrarlayarak ustayı uyarmaya çalışmaktadır.", "Ustasının onayını almadan iş yapmaktan kaçınmaktadır.", "Düzeltmenin hiçbir zaman öğrenmeye katkı sağlamadığını düşünmektedir."], a: 1,
  x: "Çırak hatayı görür ('görse bile'), ama düzeltmeyi gurur kırıcı bulur; hatasız yaptığı işi ustanın görebileceği yere koyarak hatayı dolaylı biçimde fark ettirmeyi amaçlar (B). A'da hata görmezden gelinmez, görülür; C'de çırak hatayı değil hatasız biçimi yapar; D ve E metinde yoktur." });

// ---- Yeniden yazılan z1-turkce-017 (tek "çıkarılamaz" şık) ----
N({ p: "Bir kentin su şebekesinde kaçak oranının yüksek olması, çoğu zaman eski boruların değiştirilmesi gerektiğine yorulur. Oysa kaçakların önemli bir bölümü, boruların kendisinden değil, eklem yerlerindeki basınç dalgalanmalarından kaynaklanır. Bu nedenle boruları yenilemek, basınç denetimi yapılmadığında kaçak oranını beklendiği kadar düşürmez.",
  q: "Bu parçadan aşağıdakilerden hangisi çıkarılamaz?", konum: 2,
  dogru: "Kaçakların tamamı eklem yerlerindeki basınç dalgalanmalarından kaynaklanır.",
  yanlis: ["Kaçakların bir bölümü eklem yerlerindeki basınç dalgalanmalarından kaynaklanır.", "Kaçak oranı yüksek bir şebekede boruların eskiliği tek neden olmayabilir.", "Basınç denetimi yapılmadan boruların yenilenmesi, kaçak oranını beklenen ölçüde düşürmeyebilir.", "Kaçak oranının yüksekliği, çoğu zaman eski boruların değiştirilmesi gerektiği biçiminde yorumlanır."],
  x: "Metin yalnızca 'önemli bir bölümü'nün eklemlerdeki basınç dalgalanmasından kaynaklandığını söyler; 'tamamı' demez, boruların kendisinin de pay sahibi olmasını dışlamaz. Bu yüzden C çıkarılamaz. A 'önemli bir bölümü' ile, B 'boruların kendisinden değil' vurgusuyla, D 'beklendiği kadar düşürmez' ile, E 'çoğu zaman ... yorulur' ile doğrudan desteklenir." });

// ---- Yeni sorular ----
// A · iddiayı zayıflatma
N({ p: "Bir belediye, bisiklet yolu yapılan caddelerde son iki yılda trafik kazalarının yüzde 30 azaldığını belirterek bisiklet yollarının kazaları azalttığını savunuyor.",
  q: "Aşağıdakilerden hangisi belediyenin bu savunmasını en çok zayıflatır?", konum: 0,
  dogru: "Bisiklet yolu yapılan caddelerin tamamının aynı dönemde araç trafiğine kısmen kapatılmış olması",
  yanlis: ["Bisiklet yolu yapılmayan caddelerde kaza sayısının aynı dönemde değişmemiş olması", "Bisiklet yollarının yapım maliyetinin yüksek olması", "Bisiklet yolu yapılan caddelerde bisiklet kullanan kişi sayısının artmış olması", "Belediyenin kaza istatistiklerini her yıl yayımlaması"],
  x: "Savunma 'bisiklet yolu yapıldı, kazalar azaldı' bağına dayanır. Aynı dönemde cadde trafiğe kısmen kapatılmışsa azalmanın başka bir nedeni ortaya çıkar ve bağ zayıflar (A). B savunmayı güçlendirir (yol yapılmayan yerlerde azalma yok). C ve E konuyla ilgisizdir; D ise bisiklet kullanımı arttığı hâlde kaza azalmış demektir, savunmayı zayıflatmaz." });

// B · boşluk doldurma (sonuç cümlesi)
N({ p: "Bir çevirmen için metni sözcük sözcük aktarmak çoğu zaman en güvenli yol gibi görünür. Oysa her dilin kendine özgü kalıpları vardır ve karşılığı bulunan sözcükler, anlatım biçimi aktarılmadığında okurda yazarın amaçladığı etkiyi uyandırmayabilir. (………)",
  q: "Bu parçanın sonuna aşağıdakilerden hangisi getirilirse düşünce akışı bozulmaz?", konum: 0,
  dogru: "Bu nedenle iyi bir çeviri, sözcüklerin karşılığıyla birlikte metnin okurda bıraktığı etkiyi de gözetmek zorundadır.",
  yanlis: ["Bu nedenle çeviride sözcüklerin karşılığını bulmanın hiçbir önemi yoktur.", "Bu nedenle çevirmenler yalnızca kendi dillerindeki kalıpları kullanmalıdır.", "Bu nedenle sözcük sözcük çeviri hiçbir metinde başarıyla uygulanamaz.", "Bu nedenle okurlar çevirilere özgün metin kadar güvenmemelidir."],
  x: "Parça, sözcük karşılığının tek başına yetmediğini, anlatım biçiminin de aktarılması gerektiğini söyler; sonuç cümlesi bu dengeyi korumalıdır (A). B parçanın 'sözcüklerin karşılığı bulunsa da' demesiyle çelişir. C, D ve E metinde olmayan aşırı yargılardır ('hiçbir metinde', 'yalnızca')." });

// C · iki görüşün ayrıldığı nokta
N({ p: "Kent merkezindeki tarihi çarşının yaya bölgesi yapılması konusunda iki görüş var. Birincisine göre yaya bölgesi, çarşıya gelen kişi sayısını artıracağı için esnafın kazancını yükseltir. İkincisine göre ise yaya bölgesi gelen kişi sayısını artırsa bile araçla gelen alışverişçileri uzaklaştıracağı için kazancı düşürür.",
  q: "Bu iki görüş arasındaki temel ayrılık aşağıdakilerden hangisidir?", konum: 0,
  dogru: "Gelen kişi sayısındaki artışın, araçla gelen alışverişçilerin kaybını karşılayıp karşılamayacağı",
  yanlis: ["Yaya bölgesinin çarşıya gelen kişi sayısını artırıp artırmayacağı", "Tarihi çarşının korunması gerekip gerekmediği", "Esnafın kazancının önemsenip önemsenmeyeceği", "Kent merkezinde araç trafiğinin sınırlanması gerekip gerekmediği"],
  x: "İkinci görüş 'gelen kişi sayısını artırsa bile' diyerek birincinin sayı artışı iddiasını kabul eder; ayrılık, bu artışın araçla gelen alışverişçilerin kaybını telafi edip etmeyeceğindedir (A). B yakın görünür ama ikinci görüş artışı tartışmaz. C, D ve E iki görüşte de tartışma konusu değildir." });

// D · benzetme / imge
N({ p: "Kütüphane, kitapların sessizce beklediği bir depo değildir; her kitap, doğru okuru bulana kadar çevrilmeyi bekleyen kapalı bir kapıdır. O kapının anahtarı ise okurun merakıdır.",
  q: "Bu parçada 'kapalı kapı' benzetmesiyle anlatılmak istenen aşağıdakilerden hangisidir?", konum: 1,
  dogru: "Bir kitabın anlam kazanması için okurun ilgisine gereksinim duyması",
  yanlis: ["Kütüphanelerin okurlara kapalı tutulması", "Kitapların korunması için kilitli saklanması gerektiği", "Kütüphanede sessizliğin önemi", "Doğru okurun çok az bulunması"],
  x: "Kapı kitabı, anahtar okurun merakını simgeler: kitap, merak edilip açılmadıkça kapalı kalır (B). A, benzetmeyi sözlük anlamıyla okur; C ve D parçada geçmez; E ise 'doğru okuru bulana kadar' ifadesinden çıkarılamaz, okurun azlığı söylenmemiştir." });

// E · başlık
N({ p: "Pek çok kişi, bir ormanın yangından sonra yok olduğunu sanır. Oysa bazı çam türlerinin kozalakları ancak yüksek ısıda açılır; yangın, tohumların toprağa düşmesini sağlar. Yanmış alan kısa sürede yeşerir ve ormanın yenilenmesi hızlanır.",
  q: "Bu parçaya en uygun başlık aşağıdakilerden hangisidir?", konum: 2,
  dogru: "Yangının Bazı Ormanları Yenilemesi",
  yanlis: ["Ormanların Yangınla Yok Oluşu", "Çam Kozalaklarının Yapısal Özellikleri", "Orman Yangınlarıyla Mücadele Yolları", "Tohumların Rüzgârla Taşınması"],
  x: "Parça, yaygın yargıyı ('yok olur') düzeltir ve bazı çamlarda yangının tohum salımıyla yenilenmeyi hızlandırdığını anlatır (C). A parçanın reddettiği görüştür; B tek bir ayrıntıyı (kozalak) başlık yapar, ana fikri karşılamaz; D ve E metinde işlenmez." });

// F · gerek ve yeter koşul
N({ p: "Bir ürünün 'doğal' etiketini taşıyabilmesi için bütün bileşenlerinin doğal olması gerekir; ancak bu koşul tek başına yeterli değildir. Ürünün ayrıca bağımsız bir kuruluşça belgelendirilmesi de şarttır.",
  q: "Bu parçaya göre aşağıdakilerden hangisi kesinlikle doğrudur?", konum: 2,
  dogru: "'Doğal' etiketi taşıyan bir ürünün bütün bileşenleri doğaldır ve ürün belgelendirilmiştir.",
  yanlis: ["Bütün bileşenleri doğal olan her ürün etiketi taşıyabilir.", "Belgelendirilmiş bir ürün, bileşenlerinin bir kısmı doğal olmasa da etiketi taşıyabilir.", "Belgesi olmayan ürün, bütün bileşenleri doğalsa etiketi kullanabilir.", "Etiket yalnızca belgelendirme kuruluşlarının kendi ürünlerinde kullanılabilir."],
  x: "Her iki koşul da gereklidir: bileşenlerin doğal olması ('gerekir') ve belgelendirme ('şarttır'). Etiketi taşıyan üründe ikisi birlikte bulunmak zorundadır (C). A 'tek başına yeterli değildir' ile, B bileşen koşuluyla, D belgelendirme koşuluyla çelişir; E metinde yoktur." });

// G · tanım + örnek
N({ p: "Çıpalama, bir karar verirken karşılaşılan ilk sayısal değerin, sonraki tahmin ve yargıları kendine yaklaştırmasıdır. Kişi, bu ilk değerin kararla gerçek bir ilgisi olmasa bile ona yakın bir sonuca varır.",
  q: "Aşağıdakilerden hangisi çıpalamaya örnektir?", konum: 2,
  dogru: "Bir ceketin etiketinde önce 900 TL yazılı olduğunu görüp sonra 600 TL'ye satıldığını öğrenen kişinin ceketi ucuz bulması",
  yanlis: ["Hava durumu raporunda yağmur görüp yanına şemsiye alan kişinin ıslanmaktan kurtulması", "Arkadaşının önerisi üzerine bir romanı okuyan kişinin kitabı beğenmesi", "Sınav stresi yüzünden bildiği bir bilgiyi hatırlayamayan öğrencinin düşük not alması", "Tanıdığı markaya güvendiği için yeni bir markayı denemeyen kişinin eski ürünü alması"],
  x: "Örnekte ilk görülen sayı (900 TL), sonraki yargıyı (600 TL'nin ucuzluğu) belirler; tanımdaki 'ilk sayısal değerin sonraki yargıları kendine yaklaştırması' budur (C). A'da bir bilgiye dayalı akılcı karar, B'de öneri, D'de stres, E'de aşinalık vardır; hiçbirinde ilk karşılaşılan sayıya bağlı yargı yoktur." });

// H · ortak neden
N({ p: "Bir kentte dondurma satışlarıyla denizde boğulma olayları yaz aylarında birlikte artıyor. Bazı kişiler bu birlikteliğe bakarak dondurma tüketiminin boğulmaları artırdığı sonucuna varıyor.",
  q: "Bu sonucun yanlışlığını en iyi açıklayan ifade aşağıdakilerden hangisidir?", konum: 3,
  dogru: "İki olayın da yaz aylarındaki sıcak hava nedeniyle artıyor olması",
  yanlis: ["Dondurma satışlarının kışın düşmesi", "Dondurma satanların çoğunun denizde yüzme bilmemesi", "Boğulma olaylarının daha çok gece yaşanması", "Dondurma tüketimiyle boğulma arasında hiçbir ilişki bulunmadığının kanıtlanmış olması"],
  x: "İki olayın birlikte artması, birinin diğerine yol açtığını göstermez; ikisini de artıran ortak bir neden (sıcak hava, deniz kalabalığı) olabilir (D). B tersine birlikteliği güçlendirir; C ve E açıklamaya katkı yapmaz; E ayrıca metindeki birlikte artışı yok sayar." });

// I · cümlenin işlevi
N({ p: "(I) Bilgisayar destekli çeviri araçları, çevirmenlerin işini hızlandırdı. (II) Ancak bu hız, çevirinin niteliğini kendiliğinden artırmaz. (III) Çünkü araç yalnızca sözcük karşılığı önerir; metnin amacını ve okurunu gözetmek hâlâ çevirmene düşer.",
  q: "Parçadaki II numaralı cümlenin işlevi aşağıdakilerden hangisidir?", konum: 3,
  dogru: "I numaralı cümledeki olumlu durumun sınırını göstermek",
  yanlis: ["I numaralı cümledeki yargının yanlışlığını kanıtlamak", "III numaralı cümledeki gerekçeyi çürütmek", "Konuyu çeviriden başka bir alana taşımak", "I numaralı cümleye örnek vermek"],
  x: "'Ancak' ile başlayan II, hızlanmanın doğru olduğunu kabul eder ama bunun niteliği kendiliğinden artırmadığını söyleyerek sınır çizer (D). A yanlıştır: I çürütülmez, kabul edilir. III, II'nin gerekçesidir ('Çünkü'), çürütülmez. II ne konuyu değiştirir ne de örnek verir." });

// J · koşullu çıkarım (sıralı eleme)
N({ p: "Yağış azaldığında sığ kuyuların tamamı ilk kuru yılda kurur. Orta derinlikteki kuyular ikinci kuru yılda, derin kuyular ise ancak üçüncü kuru yılda kurur.",
  q: "İkinci kuru yılın sonunda hâlâ su veren bir kuyu için aşağıdakilerden hangisi kesinlikle söylenebilir?", konum: 4,
  dogru: "Derin bir kuyudur.",
  yanlis: ["Orta derinlikte bir kuyudur.", "Sığ bir kuyudur.", "Üçüncü kuru yılın sonunda da su verecektir.", "Yağış ilk yıl hiç azalmamıştır."],
  x: "İkinci kuru yılın sonunda sığ kuyular (ilk yıl) ve orta kuyular (ikinci yıl) kurumuştur; su veren kuyu bunlardan biri olamaz, geriye derin kuyu kalır (E). B ve C elenir; D metinle çelişir (derin kuyu üçüncü kuru yılda kurur); yağışın ilk yıl azalıp azalmadığı da metinden bilinemez." });

// K · örtük varsayım
N({ p: "Bir veli derneği, okulların ödevi kaldırmasına karşı çıkıyor; çünkü ödev verilmezse öğrencilerin evde hiç ders çalışmayacağını düşünüyor.",
  q: "Veli derneğinin bu görüşü aşağıdaki varsayımlardan hangisine dayanır?", konum: 4,
  dogru: "Öğrenciler, ödev dışında kendi başlarına ders çalışmaya yeterli güdü duymaz.",
  yanlis: ["Ödev, sınav başarısını her durumda yükseltir.", "Ödev yapmayan öğrenciler okulda daha başarılıdır.", "Öğretmenler ödevleri düzenli denetleyemez.", "Öğrenciler ödevi okul saatlerinde yapmayı tercih eder."],
  x: "Dernek 'ödev verilmezse evde hiç ders çalışmazlar' diyor; bu sonuç ancak öğrencilerin ödev dışında çalışma güdüsünün olmadığı varsayılırsa çıkar (E). A başarı artışını söyler, derneğin kaygısı çalışmanın hiç olmamasıdır; B görüşle çelişir; C ve D görüşün dayanağı değildir." });
