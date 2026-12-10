// r05 · yeni ZOR paragraf soruları (z4-turkce-…). Her soru için metin dayanağı ve dört çeldiricinin gerekçesi kayda geçer (cikti/r05-paragraf-inceleme.json).
import fs from "node:fs";
import { soru } from "../lib.mjs";
const T = "turkce", K = "Paragraf", H = "ABCDE";
export const KAYIT = [];
// dogru/yanlis sırası: yanlis dizisi, doğru şık `konum`a eklenerek şıklar kurulur; nedenler yanlis sırasıyladır.
const N = ({ p, q, dogru, dayanak, dogruNeden, yanlis, konum }) => {
  const o = yanlis.map(y => y[0]); o.splice(konum, 0, dogru);
  const harf = i => H[i < konum ? i : i + 1];
  const celdirici = {}; yanlis.forEach((y, i) => { celdirici[harf(i)] = y[1]; });
  const x = `Metin dayanağı: ${dayanak} Doğru şık (${H[konum]}): ${dogruNeden} Çeldiriciler: ` + yanlis.map((y, i) => `${harf(i)} — ${y[1]}`).join(" ");
  soru({ on: "z4", s: T, t: K, d: 3, p, q, sirala: "sabit", secenekler: o, dogru: konum, x });
  KAYIT.push({ sira: KAYIT.length + 1, dogruHarf: H[konum], dayanak, dogruNeden, celdirici });
};

// P1 · çıkarılamaz
N({ p: "Sanayi Devrimi'nin ilk yıllarında fabrika işçilerinin boy ortalamasının kırsaldaki yaşıtlarından kısa olduğu saptanmıştır. Tarihçilerin çoğu bu farkı çocukluktaki yetersiz beslenmeye bağlar. Ancak kentlere göç edenlerin ailelerinin kırsalda da yoksul olduğu bilinmektedir; yani farkın bir bölümü göçten önce başlamıştır.",
  q: "Bu parçadan aşağıdakilerden hangisi çıkarılamaz?", konum: 4,
  dogru: "Fabrika çalışma koşulları işçilerin boyunu kısaltmıştır.",
  dayanak: "Parça, boy farkını saptar ve farkın bir bölümünün göçten önce başladığını söyler; fabrika koşullarının boyu kısalttığına dair bir yargı kurmaz.",
  dogruNeden: "Metin yalnız bir fark ve olası nedenleri (beslenme, göç öncesi yoksulluk) anlatır; fabrika koşullarını neden olarak göstermez, bu yüzden çıkarılamaz.",
  yanlis: [
    ["Boy farkının tek nedeni fabrika yaşamı değildir.", "Çıkarılır: 'farkın bir bölümü göçten önce başlamıştır' cümlesi fabrika yaşamının tek neden olmadığını gösterir."],
    ["Tarihçilerin çoğuna göre beslenme boy farkında etkili olmuştur.", "Çıkarılır: 'Tarihçilerin çoğu bu farkı ... yetersiz beslenmeye bağlar.'"],
    ["Göç edenlerin aileleri kırsalda yoksuldu.", "Çıkarılır: 'kentlere göç edenlerin ailelerinin kırsalda da yoksul olduğu bilinmektedir.'"],
    ["Boy farkının bir bölümü göçten önce ortaya çıkmıştır.", "Çıkarılır: son cümle bunu açıkça söyler."]] });

// P2 · anlatım bütünlüğünü bozan cümle
N({ p: "(I) Koyunlar sürüden ayrıldıklarında hızla strese girer. (II) Bu stres, kalp atışının hızlanmasından davranış bozukluklarına kadar uzanan belirtilerle kendini gösterir. (III) Çobanlık, kırsal kesimde yüzyıllardır kuşaktan kuşağa aktarılan bir meslektir. (IV) Bu yüzden çobanlar sürüyü yürütürken en arkadaki hayvanı özenle gözetir. (V) Sürüden kopan tek bir hayvanın telaşı, diğerlerine de yayılarak tüm grubu huzursuz edebilir.",
  q: "Numaralanmış cümlelerden hangisi parçanın anlatım bütünlüğünü bozmaktadır?", konum: 2,
  dogru: "III",
  dayanak: "II'deki 'stres' ile IV'teki 'Bu yüzden' bağı, sürü stresi → çobanın dikkati → telaşın yayılması zincirini kurar; III bu zinciri çobanlık mesleğine kaydırarak keser.",
  dogruNeden: "III çıkarılınca I-II-IV-V sorunsuz bir neden-sonuç akışı oluşturur; III bırakılınca IV'teki 'Bu yüzden' ifadesi nedenini (stres) yitirir.",
  yanlis: [
    ["I", "Konuyu açar (sürüden ayrılan koyunun stresi); sonraki cümlelerin dayanağıdır."],
    ["II", "'Bu stres' ifadesiyle I'e bağlanır ve stresin belirtilerini açar; akışın içindedir."],
    ["IV", "'Bu yüzden' ile stresin sonucunu (çobanın gözetimi) bildirir; konudan sapmaz. Çobanlığın kendisinden söz etse de III'ün tersine akışa bağlıdır."],
    ["V", "Telaşın yayılması, IV'te anlatılan gözetimin gerekçesini tamamlar."]] });

// P3 · ters nedensellik
N({ p: "Bir araştırmacı, evde hayvan besleyen çocukların daha az alerji geliştirdiğini görünce bunun hayvanlara erken yaşta maruz kalmaktan kaynaklandığını düşündü. Daha sonra, alerjik çocuğu olan ailelerin hayvan beslemekten çoğunlukla kaçındığını öğrendi.",
  q: "Araştırmacının sonradan öğrendiği bilgi, ilk yorumunu nasıl etkiler?", konum: 0,
  dogru: "İlişki, alerjik çocuklu ailelerin hayvan beslememesinden de kaynaklanabilir.",
  dayanak: "'Alerjik çocuğu olan ailelerin hayvan beslemekten çoğunlukla kaçındığı' bilgisi, ilişkinin yönünün tersine de işleyebileceğini gösterir.",
  dogruNeden: "Alerjik çocuklu ailelerin hayvan beslememesi, hayvanlı evlerde alerjinin az görünmesini tek başına açıklayabilir; ilk yorum tek açıklama olmaktan çıkar.",
  yanlis: [
    ["Hayvan beslemenin alerjiyi artırdığını kanıtlar.", "Yeni bilgi alerjiyi artırdığına dair bir kanıt vermez; yalnız ilk yorumu belirsizleştirir."],
    ["İlk yorumu kesin olarak doğrular.", "Yeni bilgi ilk yorumu desteklemez, tersine ona alternatif bir açıklama getirir."],
    ["Alerjik çocukların hayvanlardan hoşlanmadığını gösterir.", "Metin hoşlanmadan değil, ailelerin hayvan beslemekten kaçınmasından söz eder."],
    ["Hayvan beslemenin alerjiyle hiçbir ilgisi olmadığını gösterir.", "Yeni bilgi ilişkiyi çürütmez; yalnız yönünü ve nedenini belirsiz kılar."]] });

// P4 · hem hem (kısmi şık çeldiricileri)
N({ p: "Çeviri, sözcüklerin bir dilden ötekine aktarılmasından ibaret değildir; çevirmen, metnin içinden çıktığı kültürün sezdirdiği anlamları da taşımak zorundadır. İki dili kusursuz bilen ama bu dillerin kültürlerini tanımayan biri bu yüzden iyi çevirmen sayılamaz. Öte yandan kültür bilgisi tek başına yetmez; sözcük dağarcığı dar olan bir çevirmen, kültürü ne kadar iyi bilirse bilsin, metni sakatlar.",
  q: "Bu parçada asıl anlatılmak istenen aşağıdakilerden hangisidir?", konum: 3,
  dogru: "İyi bir çeviri, dil yeterliliğinin ve kültür bilgisinin birlikte bulunmasını gerektirir.",
  dayanak: "Birinci bölüm kültür bilgisinin gerekliliğini, 'Öte yandan' ile başlayan son bölüm dil/sözcük yeterliliğinin de gerekliliğini söyler.",
  dogruNeden: "Parça iki koşulu birbirine karşı değil, birlikte arar: kültür bilgisi tek başına yetmez, dil yeterliliği de.",
  yanlis: [
    ["Çeviride kültür bilgisi, dil bilgisinden daha önemlidir.", "Parça iki bilgiyi birbirine üstün tutmaz; ikisini de gerekli sayar."],
    ["İki dili kusursuz bilen herkes iyi çevirmen olur.", "Parça tam tersini söyler: kültürü tanımayan, dilleri kusursuz bilse de iyi çevirmen sayılamaz."],
    ["Çevirmen, metnin kültürünün sezdirdiği anlamları da taşımak zorundadır.", "Parçanın yalnız ilk yarısıdır; 'kültür bilgisi tek başına yetmez' diyen ikinci yarıyı karşılamaz (kısmi şık)."],
    ["Sözcük dağarcığı dar olan çevirmen metni sakatlar.", "Parçanın yalnız son cümlesidir; kültür bilgisinin gerekliliğini içermez (kısmi şık)."]] });

// P5 · karşılaştırmanın asıl vurgusu
N({ p: "Eskiden köylerde ceviz ağacı dikenler, gölgesinden kendilerinin yararlanamayacağını bilirdi; yine de dikerlerdi, çünkü ağaç dikmek, kendinden sonrakilere verilmiş sessiz bir söz sayılırdı. Bugün ise yatırımı, ancak getirisini kendimiz göreceksek yapmaya değer buluyoruz.",
  q: "Yazarın iki dönemi karşılaştırmasındaki asıl vurgusu aşağıdakilerden hangisidir?", konum: 1,
  dogru: "Bugünkü yatırım anlayışı, eskinin kuşaklar arası sorumluluk duygusundan uzaklaşmıştır.",
  dayanak: "'Kendinden sonrakilere verilmiş sessiz bir söz' ile 'ancak getirisini kendimiz göreceksek' ifadeleri iki dönemin sorumluluk anlayışını karşı karşıya koyar.",
  dogruNeden: "Karşılaştırma, ağacı sonrakiler için diken eski anlayışla getiriyi yalnız kendisine bağlayan bugünkü anlayış arasındaki farka dayanır.",
  yanlis: [
    ["Kısa vadeli yatırım her koşulda zararlıdır.", "Yazar bir zarar iddiasında bulunmaz ve 'her koşulda' gibi mutlak bir yargı kurmaz; farkı betimler."],
    ["Eskiden köylerde ağaç dikmek bugünkünden daha kolaydı.", "Kolaylık ya da zorluk metinde geçmez; vurgulanan sorumluluk duygusudur."],
    ["Bugün hiç kimse gelecek kuşaklar için bir şey yapmıyor.", "'Hiç kimse' aşırı genellemesidir; metin bugünkü genel eğilimi anlatır, istisnaları yok saymaz."],
    ["Ceviz ağacı gölge bakımından en değerli ağaçtır.", "Ceviz yalnızca örnektir; metin ağaçları değer bakımından karşılaştırmaz."]] });
// P6 · karşı çıkışın gerekçesi
N({ p: "Bazı eleştirmenler, belgesel filmlerin gerçeği olduğu gibi yansıttığını söyler. Oysa hangi görüntünün çekileceği, hangisinin kurguda bırakılacağı ve sahnenin hangi müzikle verileceği yönetmenin kararlarıdır. Belgesel gerçeği göstermez; gerçeğe dair bir yorum sunar.",
  q: "Yazar, eleştirmenlerin görüşüne hangi gerekçeyle karşı çıkmaktadır?", konum: 4,
  dogru: "Yönetmenin seçimleri, filmi gerçeğin olduğu gibi aktarımı olmaktan çıkarır.",
  dayanak: "'Hangi görüntünün çekileceği, hangisinin kurguda bırakılacağı ve hangi müzikle verileceği yönetmenin kararlarıdır' ve 'gerçeğe dair bir yorum sunar'.",
  dogruNeden: "Yazarın gerekçesi, çekim, kurgu ve müzik seçimlerinin yönetmene ait olmasıdır; seçim varsa gerçek 'olduğu gibi' yansımaz.",
  yanlis: [
    ["Belgesellerde kullanılan görüntülerin çoğunun gerçek dışı olması", "Metinde görüntülerin gerçek dışı olduğundan söz edilmez; sorun sahtelik değil seçimdir."],
    ["Belgesellerin yalnızca müzik aracılığıyla etki yaratmaya çalışması", "Müzik, sayılan kararlardan yalnız biridir; 'yalnızca' aşırılığı metinde yoktur ve yazarın gerekçesi bu değildir."],
    ["Yönetmenlerin gerçeği izleyiciden bilerek saklaması", "Yazar kasıt ya da gizleme ileri sürmez; seçimlerin kaçınılmaz bir yorum getirdiğini söyler."],
    ["Belgeselin izleyiciyi ikna etmeyi amaçlaması", "İkna amacı metinde geçmez."]] });

// P7 · ana düşünce: ayrıntı ve aşırı genelleme çeldiricileri
N({ p: "Hızlı okuma teknikleri, göz hareketlerini azaltarak okuma süresini kısalttığını vaat eder. Yapılan çalışmalar, bu tekniklerle okunan metinlerde sözcüklerin atlandığını ve anlama düzeyinin belirgin biçimde düştüğünü gösteriyor. Hızı artıran şey okumanın kendisi değil, okunanın bir bölümünden vazgeçmektir.",
  q: "Bu parçanın ana düşüncesi aşağıdakilerden hangisidir?", konum: 0,
  dogru: "Hızlı okuma teknikleri, anlamdan vazgeçirerek hız kazandırdığı için gerçek bir okuma hızı artışı sağlamaz.",
  dayanak: "Son cümle: 'Hızı artıran şey okumanın kendisi değil, okunanın bir bölümünden vazgeçmektir'; önceki cümle sözcüklerin atlandığını ve anlamanın düştüğünü söyler.",
  dogruNeden: "Parça, bu tekniklerdeki hız kazancının okunanın bir kısmından vazgeçmekten geldiğini, dolayısıyla gerçek bir okuma hızı artışı olmadığını savunur.",
  yanlis: [
    ["Hızlı okuma teknikleri göz hareketlerini azaltır.", "Parçanın ilk cümlesindeki bir ayrıntıdır; yazarın asıl savı değildir."],
    ["Okuma hızı arttıkça anlama düzeyi düşer.", "Parça bunu bu tekniklerle okumaya özgü söyler; genel okuma hızı için aşırı genellemedir."],
    ["Hızlı okuma teknikleri herkes için zararlıdır.", "'Herkes için zararlı' ifadesi metinde yoktur; yazar hız kazancının niteliğini sorgular."],
    ["Çalışmalar, okuma tekniklerinin hiçbir işe yaramadığını göstermiştir.", "Metin 'hiçbir işe yaramama' demez; hız kazancının anlamdan vazgeçmekle elde edildiğini söyler."]] });

// P8 · yetersiz ölçütün nedeni
N({ p: "Bir müzenin başarısı, ziyaretçi sayısından çok ziyaretçilerin müzede geçirdiği süreyle ve yeniden gelme oranıyla ölçülmelidir. Çünkü ilk kez gelen kalabalık, müzenin ne ölçüde ilgi uyandırdığını değil, yalnızca ne ölçüde duyulduğunu gösterir.",
  q: "Yazar, ziyaretçi sayısını neden yetersiz bir ölçüt saymaktadır?", konum: 3,
  dogru: "Kalabalık, müzenin tanındığını gösterse de ilgi uyandırıp uyandırmadığını göstermez.",
  dayanak: "'İlk kez gelen kalabalık, müzenin ne ölçüde ilgi uyandırdığını değil, yalnızca ne ölçüde duyulduğunu gösterir.'",
  dogruNeden: "Yazar, ziyaretçi sayısının müzenin duyulduğunu (tanınırlığı) gösterdiğini ama ilgiyi göstermediğini söyler; ilgi için süre ve yeniden gelme ölçütünü önerir.",
  yanlis: [
    ["Bilet gelirleri ziyaretçi sayısıyla orantılı değildir.", "Bilet gelirinden söz edilmez; gelir yalnızca karşılaştırmada anılır."],
    ["İlk kez gelen ziyaretçiler müzeye zarar verir.", "Zarar metinde geçmez."],
    ["Müzenin tanınması hiç önemli değildir.", "Yazar tanınırlığı önemsiz saymaz; yalnızca başarının tek ölçütü olamayacağını söyler ('yalnızca ne ölçüde duyulduğunu')."],
    ["Yeniden gelen ziyaretçi sayısı çok azdır.", "Yeniden gelme oranı bir ölçüt olarak önerilir; azlığı konusunda bir bilgi verilmez."]] });

// P9 · eleştirilen tutum (benzetme)
N({ p: "Bir yazar için ilk taslak, heykeltıraşın önündeki taş blok gibidir: henüz bir şey söylemez, ama içindeki biçimi kazıyarak çıkarmaya elverişlidir. Pek çok yazar, taşın kendisini sanat sanıp onu hiç yontmadan yayımlar.",
  q: "Bu parçada eleştirilen yazar tutumu aşağıdakilerden hangisidir?", konum: 4,
  dogru: "Taslağı işlenecek bir ham madde değil, bitmiş eser saymak",
  dayanak: "'Taşın kendisini sanat sanıp onu hiç yontmadan yayımlar': taş ham maddedir, yontulması gerekir.",
  dogruNeden: "Benzetmede taslak taş bloktur; eleştirilen, taşı yontmadan eser diye sunmaktır, yani taslağı bitmiş eser saymaktır.",
  yanlis: [
    ["Taslağı hiç yazmadan işe başlamak", "Eleştirilen taslağın yazılmaması değil, işlenmeden yayımlanmasıdır."],
    ["Taslağı gereğinden çok düzeltip sonunda bozmak", "Parça tam tersini, hiç işlememeyi eleştirir."],
    ["Heykeltıraşlığı yazarlıktan üstün görmek", "Heykeltıraşlık yalnızca benzetmenin kaynağıdır; iki sanat karşılaştırılmaz."],
    ["Taslağını başkalarına göstermekten kaçınmak", "Taslağın başkalarına gösterilmesi metinde geçmez."]] });

// P10 · birlikte görülen iki bilgiden en doğru yargı
N({ p: "Bir kentte ücretsiz toplu ulaşım uygulanan üç ilçede araç sahipliği son iki yılda artmaya devam etti; ancak aynı ilçelerde trafik yoğunluğu, uygulama olmayan ilçelere göre daha az arttı.",
  q: "Bu parçaya göre aşağıdakilerden hangisi söylenebilir?", konum: 3,
  dogru: "Araç sahipliği artmaya devam etmiş, yoğunluktaki artış görece yavaşlamıştır.",
  dayanak: "'Araç sahipliği ... artmaya devam etti' ve 'trafik yoğunluğu ... daha az arttı'.",
  dogruNeden: "İlk bilgi artışın sürdüğünü, ikincisi yoğunluğun uygulama olmayan ilçelere göre daha az arttığını söyler; ikisi birlikte seçeneği verir.",
  yanlis: [
    ["Ücretsiz ulaşım, araç sahipliğini azaltmıştır.", "Metin araç sahipliğinin artmaya devam ettiğini söyler."],
    ["Uygulama olmayan ilçelerde araç sahipliği daha az artmıştır.", "Uygulama olmayan ilçelerdeki araç sahipliği hakkında bilgi verilmez; karşılaştırma trafik yoğunluğu içindir."],
    ["Ücretsiz ulaşım trafik yoğunluğunu ortadan kaldırmıştır.", "Yoğunluk 'daha az arttı'; ortadan kalkmadı."],
    ["Ücretsiz ulaşım uygulanan ilçelerde trafik yoğunluğu artmamıştır.", "'Daha az arttı' demek yoğunluğun yine arttığını gösterir."]] });
export const yaz = () => fs.writeFileSync(new URL("../cikti/r05-paragraf-yeni-kayit.json", import.meta.url), JSON.stringify(KAYIT, null, 1));
