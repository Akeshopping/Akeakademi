// r04 · yeni ZOR paragraf soruları (z3-turkce-…). Ölçüt: doğru şık en az iki ayrı bilgiyi birleştirir ve en az bir çeldirici metne dayanıyor gibi görünür.
import { soru } from "../lib.mjs";
const T = "turkce", K = "Paragraf";
const N = ({ p, q, dogru, yanlis, konum, x }) => { const o = yanlis.slice(); o.splice(konum, 0, dogru); soru({ on: "z3", s: T, t: K, d: 3, p, q, sirala: "sabit", secenekler: o, dogru: konum, x }); };

// T1 · örneklem
N({ p: "Bir haber sitesi, okurlarına sorduğu 'Evden çalışmayı tercih eder misiniz?' anketine katılanların %82'sinin 'evet' dediğini açıkladı ve çalışanların büyük çoğunluğunun evden çalışmak istediği sonucuna vardı. Anket yalnızca sitenin ana sayfasında yayımlandı ve katılım gönüllüydü.",
  q: "Bu parçadaki sonucun güvenilirliğini en çok azaltan durum aşağıdakilerden hangisidir?", konum: 1,
  dogru: "Yanıtları yalnızca siteyi okuyan ve katılmayı kendi isteyen kişilerin vermiş olması",
  yanlis: ["Sorunun yalnızca 'evet' ya da 'hayır' biçiminde yanıtlanabilmesi", "Sonucun yüzdeyle ifade edilmiş olması", "Anketin bir haber sitesi tarafından yapılmış olması", "Evden çalışmanın bazı mesleklerde mümkün olmaması"],
  x: "Sonuç 'çalışanların çoğunluğu' için genelleniyor, ama yanıtlayanlar yalnızca siteyi okuyan ve gönüllü katılanlardır; bu grup tüm çalışanları temsil etmez (B). A ve C parçada güvenilirliği azaltan bir neden olarak gösterilmez; D ('bir haber sitesi tarafından yapılmış olması') tek başına örneklemin seçici olduğunu göstermez, sorun katılımcıların kendi kendini seçmesidir; E ise metinde geçmeyen bir bilgidir." });

// T2 · oran çıkarımı
N({ p: "Bir kentte trafik kazalarının sayısı bir yılda %20 azaldı. Aynı yıl kentteki araç sayısı ise %30 arttı.",
  q: "Bu parçaya göre kentte araç başına düşen kaza sayısıyla ilgili aşağıdakilerden hangisi kesin olarak söylenebilir?", konum: 2,
  dogru: "Azalmıştır.",
  yanlis: ["Değişmemiştir.", "Artmıştır.", "%50 oranında azalmıştır.", "Kaza sayısıyla aynı oranda, yani %20 azalmıştır."],
  x: "Kaza sayısı 0,80 katına inmiş, araç sayısı 1,30 katına çıkmıştır; araç başına kaza 0,80/1,30 ≈ 0,62 katıdır, yani yaklaşık %38 azalmıştır (C). A ve B'nin yönü yanlıştır. D, azalma ile artışı toplamak (20 + 30) hatasıdır; E ise araç sayısındaki artışı hesaba katmaz." });

// T3 · birliktelik ≠ nedensellik
N({ p: "Bir araştırmada haftada en az üç gün spor yapan çalışanların yıl içindeki hastalık izni gün sayısının daha az olduğu görüldü. Araştırmacılar, sporun çalışanları hastalıktan koruyup korumadığını incelemedi; yalnızca iki durumun birlikte görülme sıklığını kaydetti.",
  q: "Bu parçaya göre aşağıdakilerden hangisi söylenebilir?", konum: 3,
  dogru: "Birliktelik saptanmış, ancak nedeni araştırılmamıştır.",
  yanlis: ["Spor yapmak çalışanları hastalıktan korumaktadır.", "Hasta olmayan çalışanlar daha çok spor yapmaktadır.", "Spor yapmayan çalışanlar daha sık hastalanmaktadır.", "Spor yapma sıklığı ile hastalık izni arasında ilişki bulunmamıştır."],
  x: "Metin, iki durumun birlikte görüldüğünü ('daha az olduğu görüldü') ama nedenin incelenmediğini söyler (D). A ve C bir neden-sonuç ilişkisi kurar, B ise yönü tersine çevirir; ikisi de araştırılmamıştır. E, metindeki birlikteliği yok sayar." });

// T4 · iki parça: ayrılık noktası
N({ p: "Birinci görüş: Bir dilin sözcüklerinin büyük bölümü başka dillerden alınmışsa bu, o dilin kendi kaynaklarını yetersiz bıraktığını gösterir.\nİkinci görüş: Alıntı sözcüklerin çokluğu bir dilin zayıflığını değil, zenginleşmesini gösterir; çünkü yalnızca yaşayan, başka dillerle etkileşen diller yeni sözcük alır.",
  q: "Bu iki görüşün birbirinden ayrıldığı nokta aşağıdakilerden hangisidir?", konum: 0,
  dogru: "Aynı olguya, yani alıntı sözcüklerin çokluğuna, farklı anlamlar yüklemeleri",
  yanlis: ["Alıntı sözcüklerin sayısının artıp artmadığı konusunda anlaşamamaları", "Birincinin alıntıyı övüp ikincinin yermesi", "İkisinin de alıntı sözcükleri tümüyle yararsız bulması", "Birincinin sözcük sayısını, ikincinin dil bilgisini ölçüt alması"],
  x: "İki görüş de 'alıntı sözcüklerin çokluğunu' kabul eder; birincisi bunu kaynak yetersizliğine, ikincisi zenginleşmeye bağlar (A). B'de iki görüş aynı olgu üzerinde anlaşır. C yönleri tersine çevirir (birinci yerer, ikinci över). D ikinci görüşle çelişir (ikinci görüş alıntıyı zenginleşme sayar); E metinde olmayan bir karşılaştırmadır." });

// T5 · ironi
N({ p: "Toplantı tam üç saat sürdü; alınan karar ise tek cümleydi: 'Konu bir sonraki toplantıda yeniden görüşülecek.' Katılanlar, böylesine verimli bir günün ardından büyük bir doyumla ayrıldı.",
  q: "Yazarın 'verimli bir gün' ve 'büyük bir doyum' ifadelerindeki amacı aşağıdakilerden hangisidir?", konum: 1,
  dogru: "Uzun sürüp sonuç üretmeyen toplantıyı alaycı bir dille eleştirmek",
  yanlis: ["Toplantının gerçekten başarılı geçtiğini belirtmek", "Katılımcıların yorgunluğunu anlatmak", "Kısa kararların uzun tartışmalardan üstün olduğunu savunmak", "Toplantıya katılanların sayısını eleştirmek"],
  x: "Üç saatlik toplantı tek cümlelik, ertelenen bir karar üretmiştir; buna 'verimli' ve 'doyum' demek, anlamın tersini söyleyen alaycı bir anlatımdır (B). A sözcükleri düz anlamıyla okur. C yazarın söylemediği bir durumdur; D kararın kısalığını över, oysa yazar kararı bile yetersiz bulur; E metinde yoktur." });

// T6 · tanım ve örnek
N({ p: "Bilişsel uyumsuzluk, kişinin inançlarıyla davranışları çeliştiğinde duyduğu rahatsızlıktır. Kişi bu rahatsızlığı davranışını değiştirmek yerine, davranışına yeni gerekçeler bularak da giderebilir.",
  q: "Aşağıdakilerden hangisi bilişsel uyumsuzluğun davranışa yeni gerekçeler bulunarak giderilmesine örnektir?", konum: 2,
  dogru: "Sigaranın zararlı olduğuna inanan birinin, içmeyi sürdürürken 'dedem de içti, bir şey olmadı' diyerek kendini rahatlatması",
  yanlis: ["Sigaranın zararlarını öğrenen birinin sigarayı bırakması", "Sigara içmeyen birinin sigara dumanından rahatsız olması", "Sigaranın zararlı olduğunu bilmeyen birinin sigara içmesi", "Zararlı olduğuna inandığı bir ürünü hiç satın almayan birinin kendini iyi hissetmesi"],
  x: "Tanım, inanç-davranış çelişkisi ve rahatsızlığın yeni gerekçelerle giderilmesini kapsar. Seçenekte kişi zararlı olduğuna inandığı hâlde içer (çelişki) ve 'dedem de içti' gerekçesiyle rahatlar (C). A seçeneğinde rahatsızlık davranış değişikliğiyle giderilir, gerekçe aranmaz. B'de çelişki yoktur; D'de kişi zararı bilmez, çelişki doğmaz; E'de davranış inançla uyumludur." });

// T7 · karşı örnek (kanıtın işlevi)
N({ p: "Ekonomistler genellikle asgari ücret arttığında işsizliğin de artacağını söyler. Oysa X bölgesinde asgari ücret iki yıl içinde %40 artırıldı ve işsizlik oranı değişmedi.",
  q: "Parçada X bölgesi örneğinin verilmesindeki amaç aşağıdakilerden hangisidir?", konum: 3,
  dogru: "Asgari ücret artışının işsizliği artıracağı yargısının her yerde geçerli olmadığını göstermek",
  yanlis: ["Asgari ücretin hiçbir zaman artırılmaması gerektiğini örnekle savunmak", "İşsizliğin tek nedeninin ücretler olduğunu bu örnekle kanıtlamak", "X bölgesinin ekonomisinin başka bölgelerden güçlü olduğunu belirtmek", "Ekonomistlerin verilere hiç önem vermediğini örnekle göstermek"],
  x: "'Oysa' ile başlayan cümle, genel yargıya karşı bir örnek sunar: ücret artmış ama işsizlik artmamıştır; bu, yargının her durumda geçerli olmadığını gösterir (D). A, B ve C parçada söylenmeyen sonuçlardır; E ise karşı örneğin amacını, genel yargıyı tümüyle çürütmek sanır." });

// T8 · üç cümleden beklenen sonuç
N({ p: "Kentteki kuş türlerinin çoğu ağaç kovuklarında yuva yapar. Bir ağaçta kovuk oluşması için ağacın en az kırk yaşında olması gerekir. Kentte son yirmi yılda eski ağaçların büyük bölümü kesildi ve yerlerine fidan dikildi.",
  q: "Bu parçaya göre önümüzdeki yıllarda kentte aşağıdakilerden hangisinin görülmesi beklenir?", konum: 4,
  dogru: "Kovukta yuva yapan kuş türlerinin yuva bulmakta zorlanması",
  yanlis: ["Dikilen fidanlar nedeniyle kuş türlerinin hemen artması", "Kuşların yuvalarını yere yapmaya başlaması", "Ağaçlarda kovuk oluşumunun hızlanması", "Bütün kuş türlerinin kentten tümüyle ayrılması"],
  x: "Üç bilgi birleştirilir: kuşların çoğu kovukta yuva yapar; kovuk için ağaç en az 40 yaşında olmalı; eski ağaçlar kesilip yerine fidan dikilmiştir. Fidanlar 40 yaşına gelene kadar kovuk oluşmayacağından kovukta yuva yapan türler zorlanır (E). A fidanların hemen etkisini varsayar; B, C ve D metinden çıkmaz (D ayrıca 'bütün türler' ve 'tümüyle' aşırılığı taşır)." });

// T9 · cümle yerleştirme
N({ p: "(I) Kutup ayıları, kalın yağ tabakaları sayesinde soğuktan korunur. (II) Ancak buzlar eridiğinde avlanmak için uzun mesafe yüzmek zorunda kalırlar. (III) Bu durum, enerji harcamalarını önemli ölçüde artırır. (IV) Buzların her yıl daha erken erimesi, ayıların beslenme süresini kısaltmaktadır.",
  q: "'Bunun nedeni, buz üzerinde fok avlamanın yüzmekten çok daha az enerji gerektirmesidir.' cümlesi parçada hangi numaralı cümleden sonra getirilmelidir?", konum: 2,
  dogru: "III",
  yanlis: ["I", "II", "IV", "Hiçbirinden sonra getirilemez, cümle parçanın dışında kalmalıdır"],
  x: "'Bunun nedeni' ifadesi, hemen öncesindeki bir sonucu açıklamalıdır. III 'enerji harcamalarını önemli ölçüde artırır' der; bunun nedeni, yüzmenin buz üzerinde avlanmaya göre çok daha fazla enerji gerektirmesidir (C). II'den sonra getirilirse enerji, 'yüzmek zorunda kalırlar' ifadesinin nedeni olur; oysa zorunluluğun nedeni buzların erimesidir. I ve IV'ten sonra cümle açıklayacak bir sonuç bulamaz; E ise cümlenin parçaya hiç bağlanmadığını söyler, oysa III'e açıkça bağlanır." });

// T10 · tutum
N({ p: "Yapay zekâ çevirilerinin hızla yaygınlaşmasına bakıp çevirmenlik mesleğinin biteceğini söyleyenler, geçmişte daktilonun yazarlığı, hesap makinesinin de matematikçiliği bitirmediğini göz ardı ediyor.",
  q: "Yazarın, çevirmenlik mesleğinin biteceğini söyleyenlere karşı tutumu aşağıdakilerden hangisidir?", konum: 0,
  dogru: "Görüşlerini, geçmişteki benzer örnekleri göz ardı ettikleri için dayanaksız buluyor.",
  yanlis: ["Yapay zekâ çevirilerinin hiçbir sorun taşımadığını savunuyor.", "Yapay zekâ çevirilerini bütünüyle reddediyor.", "Mesleğin yakında biteceğini kabul ediyor.", "Daktilo ve hesap makinesinin yazarlığı ve matematikçiliği bitirdiğini ileri sürüyor."],
  x: "Yazar, karşıtların 'geçmişte ... bitirmediğini göz ardı ettiğini' söyleyerek görüşlerini yeterince temellendirilmemiş sayar (A). B ve C yazarın görüşünü tersine çevirir ya da aşırıya götürür; D, yazarın söylemediği bir sonuçtur; E ise metindeki örneklerin söylediğinin tersidir." });

// T11 · kavram ayrımı (hoşgörü)
N({ p: "Hoşgörü, katlanılan şeyin önemsendiği, rahatsızlık duyulduğu hâlde karşı çıkılmadığı durumdur. Kayıtsızlıkta ise ortada rahatsızlık yoktur; şey, önemsenmediği için kimseyi uğraştırmaz.",
  q: "Aşağıdakilerden hangisi hoşgörüye örnektir?", konum: 4,
  dogru: "Komşusunun yüksek sesli müziğinden rahatsız olduğu hâlde bunu söylemeden katlanan kişinin tutumu",
  yanlis: ["Komşusunun müziğini hiç fark etmeyen ve umursamayan kişinin tutumu", "Komşusunun müziği için yönetime şikâyette bulunan kişinin tutumu", "Komşusunun müziğini kendisi de sevdiği için dinleyen kişinin tutumu", "Komşusunun müziği hakkında hiçbir fikri olmayan kişinin tutumu"],
  x: "Hoşgörüde iki koşul vardır: rahatsızlık duyulur ve buna karşı çıkılmaz (E). A ve D kayıtsızlıktır (rahatsızlık yok); B'de karşı çıkılır; C'de ise rahatsızlık yoktur, zevk vardır." });

// T12 · neden-sonuç zinciri, eksik halka
N({ p: "Bir kasabada bisiklet yolu yapıldıktan sonra mahalle esnafının cirosu arttı. Yetkililer artışı doğrudan bisiklet yoluna bağladı. Ancak aynı dönemde kasabanın ortasındaki otopark ücretsiz hâle getirilmişti.",
  q: "Yazar, yetkililerin açıklamasına karşı hangi noktayı vurgulamaktadır?", konum: 4,
  dogru: "Cironun artışı başka bir değişikliğe de bağlanabileceğinden bisiklet yolu tek neden sayılamaz.",
  yanlis: ["Bisiklet yolunun esnafa hiçbir yararı olmamıştır ve kaldırılmalıdır.", "Ücretsiz otopark uygulaması derhal kaldırılmalı, eski ücretler getirilmelidir.", "Ciro artışı gerçekte yaşanmamış, yetkililer rakamları yanlış aktarmıştır.", "Yetkililer bisiklet yolunu yapmakla hata etmiş, para boşa harcanmıştır."],
  x: "Yazar 'ancak' ile ikinci bir gelişmeyi (ücretsiz otopark) ekler; böylece ciro artışının tek nedeni bisiklet yolu gösterilemez (E). A ve D yazarın söylemediği değer yargılarıdır, B bir öneridir ve metinde yoktur, C ise artışı yok sayar; oysa metin artışı kabul eder." });

// T13 · bağlaçla yön değişimi
N({ p: "Sınav kaygısı, bir ölçüye kadar dikkati keskinleştirir ve çalışmayı güdüler. Ne var ki kaygı belli bir eşiği aştığında bellekteki bilgilere ulaşmayı güçleştirir; öğrenci bildiği soruda bile takılır.",
  q: "Bu parçadan kaygı ile sınav başarısı arasındaki ilişki konusunda aşağıdakilerden hangisi çıkarılabilir?", konum: 0,
  dogru: "Orta düzeydeki kaygı yararlı olabilirken aşırı kaygı başarıyı düşürebilir.",
  yanlis: ["Kaygı arttıkça başarı da sürekli artar.", "Kaygının başarıya hiçbir etkisi yoktur.", "Kaygısız öğrenciler her zaman daha başarılıdır.", "Bilgisi eksik öğrenciler hiç kaygılanmaz."],
  x: "İlk cümle kaygının bir ölçüye kadar yararlı olduğunu, 'ne var ki' ile başlayan ikinci cümle eşik aşılınca zararlı olduğunu söyler (A). B tek yönlü artış der, C etkiyi yok sayar, D ve E metinde bulunmayan genellemelerdir." });

// T14 · kesin / olabilir ayrımı
N({ p: "Bir kentte belediye otobüslerine yalnızca kart basarak binilebilir. Kartı olmayan yolcular bilet kulübesinden kartlı bilet satın alabilir. Ayşe bu kentte belediye otobüsüne bindi.",
  q: "Bu parçaya göre Ayşe ile ilgili aşağıdakilerden hangisi kesin olarak söylenebilir?", konum: 4,
  dogru: "Binerken bir kart basmıştır.",
  yanlis: ["Binerken kendi kartını kullanmıştır.", "Bilet kulübesinden kartlı bilet almıştır.", "Kartı olmadığı için otobüse binememiştir.", "Otobüse ücretsiz binmiştir."],
  x: "Otobüse yalnızca kart basarak binilebildiğine göre Ayşe de binerken bir kart basmıştır (E). Kartın kendisine ait olup olmadığı (A) ya da kartlı bileti kulübeden alıp almadığı (B) parçadan çıkmaz; ikisi de olabilir ama kesin değildir. C, Ayşe'nin bindiği bilgisiyle çelişir; D ise parçada hiç geçmeyen bir durumdur." });

// T15 · yazarın asıl vurgusu / çürütülen görüş
N({ p: "Bazıları gençlerin artık okumadığını söyler. Oysa gençler her gün saatlerce okuyor; yalnızca okudukları şey kitap değil, ekrandaki yazılardır. Sorun okumanın azalması değil, okumanın biçim değiştirmesidir.",
  q: "Yazarın asıl vurgulamak istediği aşağıdakilerden hangisidir?", konum: 0,
  dogru: "Gençler okumayı bırakmamış, okuma biçimleri değişmiştir.",
  yanlis: ["Gençler artık hiç okumamaktadır.", "Ekrandan okumak kitap okumaktan daha yararlıdır.", "Gençlerin okuma süresi giderek azalmaktadır.", "Okuma alışkanlığı gençler için gereksizdir."],
  x: "Yazar 'okumanın azalması değil, biçim değiştirmesi' der (A). B ve D, yazarın karşı çıktığı görüşün (okumanın azaldığı) biçimleridir; C'deki 'ekrandan okumak daha yararlıdır' karşılaştırması ile E'deki 'gereksizdir' yargısı metinde hiç yapılmaz." });

// T16 · bölüm başlığı yerine "paragrafın ana düşüncesini" değil sonraki cümle
N({ p: "Bir şehrin tarihî dokusu yalnızca binalardan oluşmaz; o binaların çevresinde yaşayan zanaatkârlar, bayramlarda kurulan pazarlar ve kuşaktan kuşağa aktarılan dükkân adları da bu dokunun parçasıdır. Binaları onarıp insanları ve alışkanlıkları dışarı atan bir koruma anlayışı, kabuğu koruyup canlıyı yitirir.",
  q: "Bu parçada eleştirilen koruma anlayışı aşağıdakilerden hangisidir?", konum: 3,
  dogru: "Yapıları onarıp çevresindeki yaşamı gözetmeyen",
  yanlis: ["Hiçbir yapıyı onarmayan", "Yapıları yıkıp yenilerini yapan", "Zanaatkârları ve pazarları koruyan", "Tarihî dokuyu tümüyle yok sayan"],
  x: "Yazar, 'binaları onarıp insanları ve alışkanlıkları dışarı atan' anlayışı eleştirir (D). A ve B yapıya yönelik başka tutumlardır (parçada eleştirilen bu değildir); C yazarın önerdiği tutumdur; E ise dokuyu tümüyle yok saymaktır; parçada eleştirilen, yapıyı onarıp yaşamı dışarıda bırakmaktır." });
