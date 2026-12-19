const BANK = [];
(function () {
  const cnt = {};
  function q(s, t, d, text, o, a, x, extra) {
    cnt[s] = (cnt[s] || 0) + 1;
    BANK.push(Object.assign({ id: s + "-" + cnt[s], s, t, d, q: text, o, a, x }, extra || {}));
  }

  /* ---------- TÜRKÇE ---------- */
  q("turkce", "Sözcükte anlam", 1, "Aşağıdaki cümlelerin hangisinde \"açık\" sözcüğü \"anlaşılır, net\" anlamında kullanılmıştır?",
    ["Kapıyı açık bırakma, içerisi soğuyor.", "Bu konudaki görüşlerini açık bir dille anlattı.", "Açık renkli giysiler yazın daha serin tutar.", "Market gece yarısına kadar açık.", "Şirketin bütçesinde büyük bir açık var."], 1,
    "B'de \"açık bir dil\" anlaşılır, net bir anlatım demektir. A'da \"kapalı olmayan\", C'de \"koyu olmayan\", D'de \"hizmet veren\", E'de \"eksik, borç\" anlamındadır.");
  q("turkce", "Sözcükte anlam", 1, "Aşağıdaki cümlelerin hangisinde \"ağır\" sözcüğü mecaz anlamda kullanılmıştır?",
    ["Bu bavul çok ağır, tek başıma kaldıramıyorum.", "İşçiler ağır bir taşı yerinden oynattı.", "Babasının sözleri ona çok ağır geldi.", "Ağır yük taşıyan kamyonlar köprüden geçemez.", "Demir, aynı hacimdeki tahtadan daha ağırdır."], 2,
    "C'de \"ağır gelmek\" kırıcı, incitici olmak anlamındadır; sözcük somut ağırlık anlamından uzaklaşmıştır. Diğerlerinde gerçek anlamda, kütlesi fazla olma anlamında kullanılmıştır.");
  q("turkce", "Deyimler", 1, "\"Yıllarca uğraştığı bu işten sonunda elini eteğini çekti.\" cümlesindeki deyimin anlamı aşağıdakilerden hangisidir?",
    ["Bir işe daha çok emek vermek", "Bir işle ilgisini tamamen kesmek", "Bir işi başkasına devretmek", "Bir işte başarısız olmak", "Bir işi aceleyle bitirmek"], 1,
    "\"Elini eteğini çekmek\", bir işle ya da bir yerle bütün ilişkisini kesmek demektir.");
  q("turkce", "Cümlede anlam", 1, "Aşağıdaki cümlelerin hangisinde neden-sonuç ilişkisi vardır?",
    ["Yağmur yağdığı için maç ertelendi.", "Yarın sabah erkenden yola çıkacağız.", "Kitabı okumak için kütüphaneye gitti.", "Akşam yemeğinden sonra yürüyüşe çıktık.", "Bu yıl kış çok sert geçti."], 0,
    "A'da maçın ertelenmesinin nedeni yağmurdur. C'deki \"okumak için\" bir amaç bildirir; bu amaç-sonuç ilişkisidir.");
  q("turkce", "Cümlede anlam", 2, "Aşağıdaki cümlelerin hangisinde amaç-sonuç ilişkisi vardır?",
    ["Hava soğuk olduğu için montunu giydi.", "Sınavı kazanmak için her gün düzenli çalışıyor.", "Çok yorulduğundan erkenden uyudu.", "Yollar buz tuttuğundan kaza oldu.", "Geç kaldığı için otobüsü kaçırdı."], 1,
    "B'de düzenli çalışmanın amacı sınavı kazanmaktır; amaç henüz gerçekleşmemiş bir hedeftir. Diğerlerinde gerçekleşmiş bir neden vardır (neden-sonuç).");
  q("turkce", "Cümlede anlam", 1, "Aşağıdaki cümlelerin hangisinde koşul-sonuç ilişkisi vardır?",
    ["Kar yağdığı için okullar tatil oldu.", "Kitap okumayı çok seviyor.", "Dün akşam sinemaya gittik.", "Erken gelirsen birlikte yürüyüşe çıkarız.", "Resim yapmak için yeni fırçalar aldı."], 3,
    "D'de yürüyüşe çıkılması, erken gelme koşuluna bağlanmıştır (-se/-sa eki).");
  q("turkce", "Cümlede anlam", 2, "Aşağıdaki cümlelerin hangisi nesnel bir yargı bildirir?",
    ["Şiirleri okuyanı derinden etkiliyor.", "Romanın dili oldukça akıcı ve sade.", "Eser, 1923'te yayımlanmış ve on iki bölümden oluşuyor.", "Filmin müzikleri sahnelere çok yakışmış.", "Bu şehir en güzel baharda görülür."], 2,
    "C'deki yayımlanma yılı ve bölüm sayısı kanıtlanabilir bilgilerdir. Diğerleri kişiden kişiye değişebilen değerlendirmelerdir (öznel).");
  q("turkce", "Ses bilgisi", 1, "Aşağıdaki sözcüklerin hangisinde ünsüz yumuşaması vardır?",
    ["kitapçı", "ağacı", "kalemlik", "gözlük", "yoldaş"], 1,
    "\"ağaç + ı\" birleşiminde sözcük sonundaki ç, ünlüyle başlayan ek alınca c'ye dönüşür: ağacı.");
  q("turkce", "Ses bilgisi", 2, "Aşağıdaki sözcüklerin hangisinde ünlü düşmesi vardır?",
    ["burnu", "kitabı", "dolabı", "çocuğu", "ağacı"], 0,
    "\"burun + u\" birleşiminde ikinci hecedeki u ünlüsü düşer: burnu. Diğer seçeneklerde ünsüz yumuşaması vardır.");
  q("turkce", "Ses bilgisi", 1, "Aşağıdaki sözcüklerin hangisinde ünsüz benzeşmesi (sertleşme) vardır?",
    ["kitapta", "evde", "yolda", "bahçede", "okulda"], 0,
    "Sert ünsüzle (p) biten \"kitap\" sözcüğüne gelen -da eki -ta olur: kitapta.");
  q("turkce", "Yazım kuralları", 1, "Aşağıdaki cümlelerin hangisinde yazım yanlışı vardır?",
    ["Herkes bu konuda hemfikir.", "Birçok kişi toplantıya katılmadı.", "Bir kaç gün sonra döneceğim.", "Hiçbir şey söylemedi.", "Her şey yolunda gidiyor."], 2,
    "\"birkaç\" bitişik yazılır. \"birçok, hiçbir\" bitişik; \"her şey\" ayrı yazılır.");
  q("turkce", "Yazım kuralları", 1, "Aşağıdaki cümlelerin hangisinde \"de\" bağlacının yazımı yanlıştır?",
    ["Sende mi bu fikirdesin?", "Ben de yarın geleceğim.", "Evde kimse yok.", "Okulda tören var.", "O da bizimle gelecek."], 0,
    "A'daki \"de\" bağlaçtır, ayrı yazılmalıdır: \"Sen de mi bu fikirdesin?\" C ve D'deki -de/-da bulunma hâli ekidir, bitişik yazılır.");
  q("turkce", "Yazım kuralları", 2, "Aşağıdaki cümlelerin hangisinde \"ki\"nin yazımı yanlıştır?",
    ["Duydum ki taşınmışsın.", "Evdeki eşyalar taşındı.", "Öyle yorgundum ki hemen uyudum.", "Sanki hiçbir şey olmamış gibi davrandı.", "Masada ki kitabı bana uzatır mısın?"], 4,
    "E'deki -ki, \"masadaki kitap\" sözünde sıfat yapan ektir ve bitişik yazılır. A ve C'de bağlaçtır, ayrı yazılır; \"sanki\" kalıplaşmıştır.");
  q("turkce", "Noktalama", 1, "Aşağıdaki cümlelerin hangisinin sonuna soru işareti konmalıdır?",
    ["Bu kitabı kimin yazdığını bilmiyorum", "Yarın bize gelir misin", "Nereye gittiğini merak ediyorum", "Ne zaman döneceğini söylemedi", "Neden geç kaldığını anlattı"], 1,
    "Yalnızca B'de doğrudan bir soru sorulmaktadır. Diğerlerinde soru anlamı cümlenin içine gömülmüştür; bunlar nokta ile biter.");
  q("turkce", "Sözcük türleri", 1, "\"Çocuk bahçede hızlı koşuyordu.\" cümlesinde \"hızlı\" sözcüğünün türü nedir?",
    ["Sıfat", "Zarf", "İsim", "Zamir", "Edat"], 1,
    "\"hızlı\" burada \"koşuyordu\" fiilini niteler; fiili niteleyen sözcükler zarftır.");
  q("turkce", "Sözcük türleri", 1, "\"Kırmızı elbiseyi çok beğendi.\" cümlesinde \"kırmızı\" sözcüğü hangi türdendir?",
    ["Niteleme sıfatı", "Belirtme sıfatı", "Zarf", "İsim", "Zamir"], 0,
    "\"kırmızı\", elbisenin rengini, yani niteliğini bildirir; niteleme sıfatıdır.");
  q("turkce", "Cümlenin ögeleri", 1, "\"Dün akşam bütün sınıf okulun bahçesinde toplandı.\" cümlesinin öznesi aşağıdakilerden hangisidir?",
    ["Dün akşam", "bütün sınıf", "okulun bahçesinde", "toplandı", "okulun"], 1,
    "\"Toplanan kim?\" sorusunun cevabı \"bütün sınıf\"tır.");
  q("turkce", "Fiilimsiler", 2, "Aşağıdaki cümlelerin hangisinde sıfat-fiil vardır?",
    ["Koşarak eve geldi.", "Okunan kitabı rafa koydu.", "Gülmek ona iyi gelir.", "Eve gelince annesini aradı.", "Yüzmeyi çok sever."], 1,
    "\"okunan\", \"kitap\" ismini niteleyen sıfat-fiildir. \"koşarak, gelince\" zarf-fiil; \"gülmek, yüzme\" isim-fiildir.");
  q("turkce", "Cümle türleri", 2, "Aşağıdakilerden hangisi isim cümlesidir?",
    ["Bu kitap çok güzeldi.", "Çocuklar parkta oynadı.", "Yarın erken kalkacağım.", "Kapıyı yavaşça açtı.", "Herkes toplantıya katıldı."], 0,
    "A'nın yüklemi \"güzeldi\" (güzel + idi) isimden oluşur. Diğerlerinin yüklemi çekimli fiildir.");
  q("turkce", "Anlatım bozukluğu", 2, "Aşağıdaki cümlelerin hangisinde anlatım bozukluğu vardır?",
    ["Toplantıya yaklaşık otuz kadar kişi katıldı.", "Bu yıl kış çok sert geçti.", "Sınav sonuçları yarın açıklanacak.", "Kitabı okuyup arkadaşına verdi.", "Bahçedeki ağaçlar çiçek açtı."], 0,
    "\"yaklaşık\" ve \"kadar\" aynı anlamı taşır; birlikte kullanılması gereksiz sözcük kullanımıdır.");

  /* Paragraf soruları (paragraf atölyesinde de kullanılır) */
  q("turkce", "Paragraf · ana düşünce", 2, "Bu parçada asıl anlatılmak istenen aşağıdakilerden hangisidir?",
    ["Okuma, metnin örtük anlamlarını da kavramayı gerektirir.", "Hızlı okumak, bilgi edinmenin en etkili yoludur.", "Her metin aynı derinlikte okunmalıdır.", "Yazarlar düşüncelerini açıkça ifade etmelidir.", "Okurun görevi yazarı eleştirmektir."], 0,
    "Parça, iyi okurun söylenmeyenleri de görmesi gerektiğini vurgular; acele eden okurun yüzeyde kalması bu düşünceyi destekler.",
    { p: "Okumak, yalnızca bilgi edinmek değildir. İyi bir okur, metnin söylediklerinin yanında söylemediklerini de görmeye çalışır. Satır aralarındaki sessizlik, bazen en yüksek sesle yazılmış cümleden daha çok şey anlatır. Bu yüzden acele eden okur, metnin yalnızca yüzeyinde dolaşır." });
  q("turkce", "Paragraf · çıkarım", 2, "Bu parçadan aşağıdakilerin hangisi çıkarılamaz?",
    ["Ağaçlar şehirde sıcaklığı düşürebilir.", "Ağaçların serinletme etkisi yalnızca gölgeden kaynaklanmaz.", "Bazı belediyeler ağaç bakımını masraflı bulmaktadır.", "Yapay gölgelikler ağaçlardan daha fazla serinlik sağlar.", "Ağaç sayısı ile sokak sıcaklığı arasında bir ilişki vardır."], 3,
    "Parçada yapay gölgeliklerin ağaçlardan daha serin olduğuna dair bir bilgi yoktur. Diğer yargıların hepsi parçada dile getirilmiştir.",
    { p: "Şehirlerdeki ağaç sayısı arttıkça yaz aylarında sokak sıcaklığının birkaç derece düştüğü ölçülmüştür. Ağaçlar gölge yapmanın yanında yapraklarından su buharlaştırarak çevrelerini serinletir. Ancak birçok belediye, bakım masrafını gerekçe göstererek yeni ağaç dikmek yerine yapay gölgelikleri tercih ediyor." });
  q("turkce", "Paragraf · yapı", 2, "Numaralanmış cümlelerden hangisi düşüncenin akışını bozmaktadır?",
    ["I", "II", "III", "IV", "V"], 3,
    "Parça kahvenin yolculuğunu anlatır. IV. cümle çaydan söz ederek konunun dışına çıkar.",
    { fix: 1, p: "(I) Kahve, dünyada en çok tüketilen içeceklerden biridir. (II) Kökeninin Etiyopya'ya dayandığı düşünülür. (III) Buradan Yemen'e geçen kahve, zamanla bütün dünyaya yayılmıştır. (IV) Çay ise Çin'de binlerce yıldır tüketilmektedir. (V) Osmanlı'da 16. yüzyılda açılan kahvehaneler, kahvenin toplumsal hayata girmesini sağlamıştır." });
  q("turkce", "Paragraf · tamamlama", 2, "Bu parçada boş bırakılan yere aşağıdakilerden hangisi getirilmelidir?",
    ["ancak kullanılmayan sözcükler kısa sürede unutulur", "dil öğrenmek yalnızca yeteneğe bağlıdır", "her dilin kendine özgü bir alfabesi vardır", "yabancı dil öğrenmek için yurt dışına gitmek gerekir", "dil bilgisi kuralları sözcüklerden daha önemlidir"], 0,
    "Boşluktan sonraki cümle, öğrencilerin sözcükleri kullanmaya özen göstermesini ister. Bu öneriyi \"kullanılmayan sözcük unutulur\" düşüncesi hazırlar.",
    { p: "Bir dili öğrenmenin en etkili yolu, o dili günlük hayatın içinde kullanmaktır. Kelime listelerini ezberlemek bir başlangıç olabilir; ----. Bu yüzden öğrenciler, öğrendikleri sözcükleri cümle içinde kullanmaya özen göstermelidir." });
  q("turkce", "Paragraf · anlatım biçimi", 1, "Bu parçada ağır basan anlatım biçimi hangisidir?",
    ["Açıklama", "Tartışma", "Betimleme", "Öyküleme", "Söyleşi"], 2,
    "Parça, kıyıdaki görüntüyü ve sesleri okurun gözünde canlandırır; bu betimlemedir. Olaylar zinciri anlatılmadığı için öyküleme ağır basmaz.",
    { p: "Sabahın ilk ışıkları kıyıdaki kayalara vurduğunda deniz gümüş bir örtü gibi parlıyordu. Martılar köpüklü dalgaların üzerinde alçalıp yükseliyor, uzaktaki balıkçı teknesinin motor sesi rüzgârla birlikte kıyıya ulaşıyordu." });
  q("turkce", "Paragraf · düşünceyi geliştirme", 1, "Bu parçada hangi düşünceyi geliştirme yolu kullanılmıştır?",
    ["Örnekleme", "Tanık gösterme", "Karşılaştırma", "Benzetme", "Sayısal verilerden yararlanma"], 0,
    "\"Bazı buluşlar tesadüfidir\" düşüncesi, penisilinin bulunuşu örneğiyle somutlaştırılmıştır.",
    { p: "Bazı buluşlar tesadüflerin ürünüdür. Örneğin penisilin, Alexander Fleming'in laboratuvarda unuttuğu bir kültür kabında küf üremesini fark etmesiyle bulunmuştur." });
  q("turkce", "Paragraf · yazarın tutumu", 2, "Yazar bu parçada en çok neyi eleştirmektedir?",
    ["Sosyal medyanın çok zaman alması", "Metni okumadan fikir bildirilmesi", "Paylaşımların kısa yazılması", "Herkesin yorum yazabilmesi", "Başlıkların yanıltıcı olması"], 1,
    "Yazar, başlığa bakıp yorum yazmayı ve konuyu anlamaya zaman ayırmadan fikir sahibi olmayı eleştirir.",
    { p: "Sosyal medyada her gün yüzlerce paylaşım görüyoruz ama bunların ne kadarını gerçekten okuyoruz? Başlığı görüp yorum yazmak, metni okumaktan daha kolay geliyor. Oysa bir konuda fikir sahibi olmanın ilk şartı, o konuyu anlamaya zaman ayırmaktır." });
  q("turkce", "Paragraf · veriye dayalı çıkarım", 2, "Buna göre akşam çalışmayı tercih eden öğrenci sayısı, öğle saatlerinde çalışmayı tercih edenlerden kaç fazladır?",
    ["20", "30", "40", "60", "100"], 2,
    "Fark %35 − %25 = %10'dur. 400 öğrencinin %10'u 40 eder.",
    { p: "Bir okulda yapılan ankete 400 öğrenci katılmıştır. Öğrencilerin %40'ı sabah, %35'i akşam, %25'i öğle saatlerinde ders çalışmayı tercih ettiğini belirtmiştir." });

  /* ---------- TARİH (TYT) ---------- */
  q("tarih", "İlk Türk devletleri", 1, "İlk Türk devletlerinde hükümdarın yönetme yetkisini Tanrı'dan aldığına inanılmasını ifade eden kavram hangisidir?",
    ["Kut", "Töre", "Kurultay", "Ülüş", "Tamga"], 0,
    "Kut, hükümdara yönetme yetkisinin Tanrı tarafından verildiği inancıdır. Töre yazısız hukuk, kurultay danışma meclisidir.");
  q("tarih", "Türk-İslam devletleri", 1, "1071 Malazgirt Savaşı hangi devletler arasında yapılmıştır?",
    ["Büyük Selçuklu – Bizans", "Osmanlı – Bizans", "Gazneliler – Büyük Selçuklu", "Anadolu Selçuklu – Haçlılar", "Karahanlılar – Abbasiler"], 0,
    "Malazgirt'te Sultan Alparslan komutasındaki Büyük Selçuklu ordusu Bizans'ı yenmiş, Anadolu'nun kapıları Türklere açılmıştır.");
  q("tarih", "Osmanlı yükselme", 1, "İstanbul'un fethi (1453) hangi padişah döneminde gerçekleşmiştir?",
    ["I. Murat", "Yıldırım Bayezid", "II. Mehmet", "Yavuz Sultan Selim", "Kanuni Sultan Süleyman"], 2,
    "İstanbul, 29 Mayıs 1453'te II. Mehmet (Fatih Sultan Mehmet) tarafından fethedilmiştir.");
  q("tarih", "Kurtuluş Savaşı", 1, "Mondros Ateşkes Antlaşması hangi yıl imzalanmıştır?",
    ["1914", "1918", "1919", "1920", "1923"], 1,
    "Mondros Ateşkes Antlaşması 30 Ekim 1918'de imzalanmış ve Osmanlı Devleti için I. Dünya Savaşı sona ermiştir.");
  q("tarih", "Kurtuluş Savaşı", 2, "Amasya Genelgesi'ndeki \"Milletin istiklalini yine milletin azim ve kararı kurtaracaktır.\" ifadesi aşağıdakilerden hangisini vurgular?",
    ["Saltanatın kaldırılması gerektiğini", "Kurtuluşun millî iradeyle sağlanacağını", "Manda ve himayenin kabul edileceğini", "İstanbul Hükûmeti'nin görevini yaptığını", "Ordunun terhis edileceğini"], 1,
    "Bu ifade, kurtuluşun millet tarafından ve millî irade ile gerçekleştirileceğini, yani Millî Mücadele'nin yöntemini ortaya koyar.");
  q("tarih", "Atatürk ilke ve inkılapları", 1, "Saltanatın kaldırılması hangi yıl gerçekleşmiştir?",
    ["1920", "1921", "1922", "1923", "1924"], 2,
    "Saltanat, 1 Kasım 1922'de TBMM kararıyla kaldırılmıştır.");
  q("tarih", "Atatürk ilke ve inkılapları", 2, "Aşağıdakilerden hangisi 3 Mart 1924'te kabul edilen düzenlemelerden biri değildir?",
    ["Halifeliğin kaldırılması", "Tevhid-i Tedrisat Kanunu", "Şeriye ve Evkaf Vekâleti'nin kaldırılması", "Soyadı Kanunu", "Erkân-ı Harbiye Vekâleti'nin kaldırılması"], 3,
    "Soyadı Kanunu 1934'te kabul edilmiştir. Diğer dört düzenleme 3 Mart 1924'te yapılmıştır.");
  q("tarih", "Tarih bilimi", 1, "Tarihî olaylarla ilgili aşağıdakilerden hangisi yanlıştır?",
    ["Belirli bir yerde ve zamanda gerçekleşir.", "Deney ve gözlem yoluyla aynen tekrarlanabilir.", "Neden-sonuç ilişkisi içinde incelenir.", "Kaynaklara dayanılarak araştırılır.", "Tarihçi tarafsız olmaya çalışmalıdır."], 1,
    "Tarihî olaylar bir kez yaşanır; laboratuvarda olduğu gibi deneyle tekrarlanamaz.");
  q("tarih", "Osmanlı modernleşmesi", 1, "Tanzimat Fermanı hangi padişah döneminde ilan edilmiştir?",
    ["III. Selim", "II. Mahmut", "Abdülmecid", "Abdülaziz", "II. Abdülhamit"], 2,
    "Tanzimat Fermanı 1839'da Sultan Abdülmecid döneminde ilan edilmiştir.");

  /* ---------- COĞRAFYA (TYT) ---------- */
  q("cografya", "Coğrafi konum", 2, "Türkiye 26° ve 45° doğu boylamları arasında yer aldığına göre ülkenin en doğusu ile en batısı arasında yaklaşık kaç dakikalık yerel saat farkı vardır?",
    ["19", "45", "60", "76", "90"], 3,
    "Boylam farkı 45 − 26 = 19'dur. Her boylam 4 dakikalık fark oluşturur: 19 × 4 = 76 dakika.");
  q("cografya", "Dünya'nın şekli ve hareketleri", 2, "Ekvator'dan kutuplara doğru gidildikçe aşağıdakilerden hangisi artar?",
    ["Yıllık ortalama sıcaklık", "Bitki çeşitliliği", "Güneş ışınlarının geliş açısı", "Gece ile gündüz süreleri arasındaki fark", "Yıllık ortalama buharlaşma"], 3,
    "Kutuplara yaklaştıkça gün uzunlukları arasındaki fark artar. Sıcaklık, geliş açısı, bitki çeşitliliği ve buharlaşma azalır.");
  q("cografya", "Harita bilgisi", 1, "1/500.000 ölçekli bir haritada 4 cm olarak gösterilen iki nokta arasındaki gerçek uzaklık kaç km'dir?",
    ["2", "5", "20", "50", "200"], 2,
    "4 × 500.000 = 2.000.000 cm. 1 km = 100.000 cm olduğundan uzaklık 20 km'dir.");
  q("cografya", "Türkiye'nin iklimi", 1, "Aşağıdaki illerden hangisinde yıllık yağış miktarı en fazladır?",
    ["Konya", "Rize", "Iğdır", "Şanlıurfa", "Ankara"], 1,
    "Rize, nemli hava kütlelerinin Doğu Karadeniz dağlarına çarpmasıyla Türkiye'nin en çok yağış alan ilidir.");
  q("cografya", "Nüfus", 2, "Nüfus piramidinin tabanının geniş, tepesinin dar olması aşağıdakilerden hangisini gösterir?",
    ["Doğum oranının yüksek, genç nüfusun fazla olduğunu", "Yaşlı nüfus oranının yüksek olduğunu", "Ortalama yaşam süresinin çok uzun olduğunu", "Nüfus artış hızının sıfır olduğunu", "Ülkenin çok göç aldığını"], 0,
    "Geniş taban, çocuk ve genç nüfusun fazlalığını, yani yüksek doğum oranını gösterir. Bu yapı genellikle gelişmekte olan ülkelerde görülür.");
  q("cografya", "İç ve dış kuvvetler", 2, "Aşağıdakilerden hangisi iç kuvvetlerin oluşturduğu bir yer şeklidir?",
    ["Volkanik dağ", "Peri bacası", "Delta", "Kumul", "Lapya"], 0,
    "Volkanik dağlar magmanın yeryüzüne çıkmasıyla (iç kuvvet) oluşur. Diğerleri akarsu, rüzgâr ve çözünme gibi dış kuvvetlerin eseridir.");
  q("cografya", "İç ve dış kuvvetler", 1, "Karstik şekiller en çok hangi kayaç türünün yaygın olduğu alanlarda oluşur?",
    ["Granit", "Bazalt", "Kalker", "Andezit", "Gnays"], 2,
    "Kalker (kireç taşı), karbonlu suda çözünür; mağara, dolin, lapya gibi karstik şekiller bu yüzden kalkerli arazide oluşur.");
  q("cografya", "Dünya'nın şekli ve hareketleri", 1, "Aşağıdakilerden hangisi Dünya'nın kendi ekseni etrafındaki dönüşünün sonucu değildir?",
    ["Gece ile gündüzün birbirini izlemesi", "Mevsimlerin oluşması", "Yerel saat farklarının oluşması", "Rüzgârların yönünden sapması", "Gün içinde sıcaklık farklarının oluşması"], 1,
    "Mevsimler, eksen eğikliği ile Dünya'nın Güneş etrafındaki yıllık hareketinin sonucudur.");
  q("cografya", "Türkiye'nin fiziki coğrafyası", 1, "Türkiye'nin yüzölçümü en büyük gölü aşağıdakilerden hangisidir?",
    ["Tuz Gölü", "Van Gölü", "Beyşehir Gölü", "Eğirdir Gölü", "Burdur Gölü"], 1,
    "Van Gölü, volkanik set gölüdür ve Türkiye'nin en büyük gölüdür.");

  /* ---------- FELSEFE ---------- */
  q("felsefe", "Bilgi felsefesi", 1, "Bilgi felsefesinin (epistemoloji) temel sorusu aşağıdakilerden hangisidir?",
    ["Doğru bilgi mümkün müdür?", "Varlık nedir?", "İyi nedir?", "Güzel nedir?", "İdeal devlet nasıl olmalıdır?"], 0,
    "Bilgi felsefesi bilginin kaynağını, sınırını ve doğruluğunu sorgular. \"Varlık nedir?\" ontolojinin, \"İyi nedir?\" ahlak felsefesinin sorusudur.");
  q("felsefe", "Felsefeye giriş", 1, "Aşağıdakilerden hangisi felsefi düşüncenin özelliklerinden biri değildir?",
    ["Eleştireldir.", "Sorgulayıcıdır.", "Kesin ve değişmez yargılara ulaşır.", "Akla dayanır.", "Tutarlıdır."], 2,
    "Felsefe kesin ve değişmez yargılar ortaya koymaz; sürekli sorgular. Kesin yargı dogmatik düşüncenin özelliğidir.");
  q("felsefe", "Filozoflar", 1, "\"Bildiğim tek şey, hiçbir şey bilmediğimdir.\" sözü geleneksel olarak hangi filozofa atfedilir?",
    ["Platon", "Sokrates", "Aristoteles", "Descartes", "Kant"], 1,
    "Bu söz Sokrates'e atfedilir ve onun sorgulayıcı tutumunu yansıtır.");
  q("felsefe", "Filozoflar", 1, "\"Düşünüyorum, öyleyse varım.\" ifadesi hangi filozofa aittir?",
    ["Hume", "Locke", "Descartes", "Kant", "Spinoza"], 2,
    "Descartes, her şeyden şüphe etse de şüphe eden bir \"ben\"in var olduğunu bu ifadeyle temellendirmiştir.");
  q("felsefe", "Bilgi felsefesi", 1, "Bilginin kaynağının deney ve duyular olduğunu savunan görüş hangisidir?",
    ["Rasyonalizm", "Empirizm", "Kritisizm", "Septisizm", "Entüisyonizm"], 1,
    "Empirizme (deneycilik) göre bilginin kaynağı deneydir. Rasyonalizm aklı, entüisyonizm sezgiyi kaynak kabul eder.");
  q("felsefe", "Ahlak felsefesi", 2, "\"Bir eylemin ahlaki değeri sonuçlarına göre değil, ödev bilinciyle yapılmasına göre belirlenir.\" görüşü hangi filozofa aittir?",
    ["Epikuros", "J. S. Mill", "Kant", "Aristippos", "Hobbes"], 2,
    "Kant'ın ödev ahlakına göre eylem, iyi niyet ve ödev bilinciyle yapıldığında ahlakidir. Mill ise sonuçlara bakan faydacılığı savunur.");
  q("felsefe", "Sanat felsefesi", 1, "Sanat felsefesinin temel sorusu aşağıdakilerden hangisidir?",
    ["Doğru bilginin ölçütü nedir?", "Güzel nedir, sanat eserini değerli kılan nedir?", "Devletin kaynağı nedir?", "Bilimsel yöntem nedir?", "İnsan özgür müdür?"], 1,
    "Sanat felsefesi (estetik), güzelin ve sanat eserinin niteliğini sorgular.");

  /* ---------- DİN KÜLTÜRÜ ---------- */
  q("din", "İbadetler", 1, "Aşağıdakilerden hangisi İslam'ın beş şartından biri değildir?",
    ["Namaz kılmak", "Oruç tutmak", "Hacca gitmek", "Zekât vermek", "Kurban kesmek"], 4,
    "İslam'ın beş şartı: kelime-i şehadet, namaz, oruç, zekât ve hacdır. Kurban bu beş şart arasında sayılmaz.");
  q("din", "İnanç esasları", 1, "Aşağıdakilerden hangisi iman esaslarından biri değildir?",
    ["Meleklere iman", "Ahirete iman", "Kadere iman", "Hacca gitmek", "Kitaplara iman"], 3,
    "Hac bir ibadettir. İman esasları Allah'a, meleklere, kitaplara, peygamberlere, ahirete ve kadere imandır.");
  q("din", "Kur'an-ı Kerim", 1, "Kur'an-ı Kerim'in ilk inen ayetleri hangi surede yer alır?",
    ["Fatiha", "Alak", "Bakara", "İhlas", "Yasin"], 1,
    "İlk inen ayetler \"Oku!\" emriyle başlayan Alak suresinin ilk ayetleridir.");
  q("din", "Hz. Muhammed'in hayatı", 1, "Hz. Muhammed'in Mekke'den Medine'ye hicreti hangi yıl gerçekleşmiştir?",
    ["571", "610", "622", "630", "632"], 2,
    "Hicret 622'de gerçekleşmiş ve Hicri takvimin başlangıcı kabul edilmiştir.");
  q("din", "Ahlak", 1, "İsrafın karşıtı olarak kabul edilen ahlaki değer aşağıdakilerden hangisidir?",
    ["Tutumluluk", "Cimrilik", "Kanaatsizlik", "Gösteriş", "Bencillik"], 0,
    "İsraf, nimetleri gereksiz yere tüketmektir; karşıtı ölçülü harcamak, yani tutumluluktur. Cimrilik ise başka bir aşırılıktır.");
  q("din", "Peygamberlik", 2, "Aşağıdakilerden hangisi peygamberlerin ortak sıfatlarından biri değildir?",
    ["Sıdk (doğruluk)", "Emanet (güvenilirlik)", "Fetanet (akıllılık)", "Tebliğ", "Gaybı bilmek"], 4,
    "Peygamberler Allah'ın bildirdiği dışında gaybı bilmez. Ortak sıfatlar sıdk, emanet, fetanet, tebliğ ve ismettir.");

  /* ---------- MATEMATİK (TYT) ---------- */
  q("mat", "Sayılar", 1, "a, b, c ardışık çift sayılar ve a < b < c olmak üzere a + b + c = 48 ise c kaçtır?",
    ["14", "16", "18", "20", "22"], 2,
    "Ortanca sayı 48 ÷ 3 = 16'dır. Sayılar 14, 16, 18 olur; c = 18.");
  q("mat", "Sayılar", 1, "Rakamları birbirinden farklı üç basamaklı en büyük çift sayı kaçtır?",
    ["998", "988", "986", "984", "976"], 2,
    "Yüzler basamağı 9, onlar 8 olur. Birler basamağı 9 ve 8'den farklı en büyük çift rakam 6'dır: 986.");
  q("mat", "Mutlak değer", 2, "|x − 3| = 5 denklemini sağlayan x değerlerinin toplamı kaçtır?",
    ["−2", "3", "6", "8", "10"], 2,
    "x − 3 = 5 → x = 8 ya da x − 3 = −5 → x = −2. Toplam 8 + (−2) = 6.");
  q("mat", "Mantık", 2, "p ⇒ q önermesine denk olan önerme aşağıdakilerden hangisidir?",
    ["q ⇒ p", "p′ ⇒ q′", "q′ ⇒ p′", "p ∧ q", "p′ ∨ q′"], 2,
    "Bir koşullu önerme karşıt tersine denktir: p ⇒ q ≡ q′ ⇒ p′. Ayrıca p ⇒ q ≡ p′ ∨ q'dur; E seçeneği bu değildir.", { fix: 1 });
  q("mat", "Bölme ve bölünebilme", 2, "120 sayısının asal olmayan pozitif bölenlerinin sayısı kaçtır?",
    ["12", "13", "14", "15", "16"], 1,
    "120 = 2³ · 3 · 5 → pozitif bölen sayısı 4 · 2 · 2 = 16. Asal bölenler 2, 3, 5 olduğundan 16 − 3 = 13.");
  q("mat", "Problemler", 2, "Bir sınıftaki öğrencilerin 2/5'i kızdır. Sınıfa 4 kız öğrenci gelince kızların oranı 1/2 oluyor. Başlangıçta sınıfta kaç öğrenci vardır?",
    ["15", "20", "25", "30", "40"], 1,
    "Sınıf mevcudu n olsun: 2n/5 + 4 = (n + 4)/2 → 4n + 40 = 5n + 20 → n = 20. Kontrol: 8 kız, 12 erkek; 4 kız gelince 12/24 = 1/2.");

  /* ---------- GEOMETRİ ---------- */
  q("geo", "Çokgenler", 2, "Bir iç açısının ölçüsü 140° olan düzgün çokgenin kenar sayısı kaçtır?",
    ["7", "8", "9", "10", "12"], 2,
    "Bir dış açı 180° − 140° = 40°. Dış açılar toplamı 360° olduğundan kenar sayısı 360 ÷ 40 = 9.");
  q("geo", "Dik üçgen", 1, "Dik kenarları 6 cm ve 8 cm olan bir dik üçgende hipotenüse ait kenarortayın uzunluğu kaç cm'dir?",
    ["4", "5", "6", "7", "10"], 1,
    "Hipotenüs √(36 + 64) = 10 cm. Dik üçgende hipotenüse ait kenarortay hipotenüsün yarısıdır: 5 cm.");
  q("geo", "Katı cisimler", 2, "Ayrıt uzunlukları 2 cm, 3 cm ve 6 cm olan dikdörtgenler prizmasının cisim köşegeni kaç cm'dir?",
    ["6", "7", "8", "9", "11"], 1,
    "Cisim köşegeni √(2² + 3² + 6²) = √(4 + 9 + 36) = √49 = 7 cm.");
  q("geo", "Analitik geometri", 1, "A(1, 2) ve B(4, 6) noktaları arasındaki uzaklık kaç birimdir?",
    ["3", "4", "5", "6", "7"], 2,
    "|AB| = √((4 − 1)² + (6 − 2)²) = √(9 + 16) = 5.");

  /* ---------- FİZİK (TYT) ---------- */
  q("fizik", "Fizik bilimine giriş", 1, "Aşağıdakilerden hangisi vektörel bir büyüklüktür?",
    ["Kütle", "Sıcaklık", "Hız", "Enerji", "Zaman"], 2,
    "Hız; büyüklüğü, yönü ve doğrultusu olan vektörel bir büyüklüktür. Diğerleri yalnızca büyüklükle ifade edilir (skaler).");
  q("fizik", "Madde ve özellikleri", 1, "Aynı koşullarda, aynı saf maddeden yapılmış iki cisimden kütlesi büyük olanın özkütlesi için ne söylenebilir?",
    ["Daha büyüktür.", "Daha küçüktür.", "Diğerine eşittir.", "Hacmiyle doğru orantılı olarak artar.", "Kütlesinin karesiyle artar."], 2,
    "Özkütle maddenin ayırt edici özelliğidir; aynı koşullarda aynı saf maddenin özkütlesi miktardan bağımsızdır.");
  q("fizik", "Isı ve sıcaklık", 1, "Isı ve sıcaklık ile ilgili aşağıdakilerden hangisi doğrudur?",
    ["Isı bir enerji türüdür, sıcaklık ise enerji değildir.", "Sıcaklık kalorimetre kabıyla ölçülür.", "Isının birimi °C'dir.", "Isı ve sıcaklık aynı kavramdır.", "Sıcaklık maddenin miktarına bağlıdır."], 0,
    "Isı, sıcaklık farkından dolayı aktarılan enerjidir. Sıcaklık ise taneciklerin ortalama hareket enerjisinin göstergesidir ve termometreyle ölçülür.");
  q("fizik", "Optik", 1, "Düz aynada oluşan görüntü ile ilgili aşağıdakilerden hangisi yanlıştır?",
    ["Görüntü sanaldır.", "Görüntü cisimle aynı boydadır.", "Görüntü gerçektir ve perdede toplanabilir.", "Görüntünün aynaya uzaklığı cismin uzaklığına eşittir.", "Görüntü düzdür."], 2,
    "Düz aynada görüntü sanaldır; ışınların uzantılarıyla oluştuğu için perdede toplanamaz.");
  q("fizik", "Elektrik", 1, "Elektrik akımının SI birimi aşağıdakilerden hangisidir?",
    ["Volt", "Ohm", "Amper", "Watt", "Joule"], 2,
    "Akımın birimi amperdir. Volt potansiyel farkın, ohm direncin, watt gücün, joule enerjinin birimidir.");
  q("fizik", "Dalgalar", 1, "Ses dalgaları ile ilgili aşağıdakilerden hangisi doğrudur?",
    ["Boşlukta yayılabilir.", "Enine dalgadır.", "Yayılmak için maddesel ortama ihtiyaç duyar.", "Işık hızıyla yayılır.", "Katılarda yayılamaz."], 2,
    "Ses mekanik ve boyuna bir dalgadır; yayılmak için madde gerekir. Boşlukta yayılmaz, katılarda en hızlı yayılır.");

  /* ---------- KİMYA (TYT) ---------- */
  q("kimya", "Maddenin sınıflandırılması", 1, "Aşağıdakilerden hangisi bir elementtir?",
    ["Su", "Sofra tuzu", "Demir", "Hava", "Şeker"], 2,
    "Demir tek tür atomdan oluşur. Su, tuz ve şeker bileşik; hava ise karışımdır.");
  q("kimya", "Fiziksel ve kimyasal değişim", 1, "Aşağıdakilerden hangisi fiziksel bir değişimdir?",
    ["Demirin paslanması", "Kâğıdın yanması", "Buzun erimesi", "Sütün ekşimesi", "Besinlerin sindirilmesi"], 2,
    "Buzun erimesinde yalnızca hâl değişir, maddenin kimliği değişmez. Diğerlerinde yeni maddeler oluşur.");
  q("kimya", "Periyodik sistem", 2, "Periyodik sistemde aynı grupta yukarıdan aşağıya inildikçe atom yarıçapı nasıl değişir?",
    ["Artar", "Azalır", "Değişmez", "Önce artar, sonra azalır", "Önce azalır, sonra artar"], 0,
    "Aşağı inildikçe katman sayısı arttığından atom yarıçapı büyür.");
  q("kimya", "Kimyasal türler arası etkileşim", 1, "NaCl bileşiğindeki bağın türü aşağıdakilerden hangisidir?",
    ["Apolar kovalent", "Polar kovalent", "İyonik", "Metalik", "Hidrojen bağı"], 2,
    "Metal (Na) ile ametal (Cl) arasında elektron alışverişi olur; oluşan bağ iyonik bağdır.");
  q("kimya", "Asitler ve bazlar", 1, "Aşağıdakilerden hangisi asitlerin özelliklerinden biri değildir?",
    ["Mavi turnusol kâğıdını kırmızıya çevirir.", "Sulu çözeltilerine H⁺ iyonu verir.", "Sulu çözeltilerinin pH değeri 7'den küçüktür.", "Ele kayganlık hissi verir.", "Bazlarla nötrleşir."], 3,
    "Ele kayganlık hissi vermek bazların özelliğidir.");
  q("kimya", "Karışımlar", 1, "Aşağıdakilerden hangisi homojen bir karışımdır?",
    ["Tuzlu su", "Zeytinyağı-su", "Kum-su", "Çamurlu su", "Ayran"], 0,
    "Tuzlu suda tuz suda tamamen çözünür ve karışımın her yeri aynı özelliği gösterir.");

  /* ---------- BİYOLOJİ (TYT) ---------- */
  q("biyoloji", "Canlıların ortak özellikleri", 1, "Aşağıdakilerden hangisi tüm canlıların ortak özelliklerinden biri değildir?",
    ["Hücreden oluşma", "Üreme", "Metabolizma", "Fotosentez yapma", "Uyarılara tepki verme"], 3,
    "Fotosentezi yalnızca bitkiler, algler ve bazı bakteriler yapar; hayvanlar ve mantarlar yapmaz.");
  q("biyoloji", "Hücre", 1, "Hücrede protein sentezinin gerçekleştiği organel hangisidir?",
    ["Mitokondri", "Ribozom", "Golgi cisimciği", "Lizozom", "Koful"], 1,
    "Ribozom, mRNA'daki bilgiye göre amino asitleri birleştirerek protein sentezler.");
  q("biyoloji", "Hücre", 1, "Ökaryot hücrelerde oksijenli solunumla ATP üretiminin büyük kısmının gerçekleştiği organel hangisidir?",
    ["Kloroplast", "Ribozom", "Mitokondri", "Sentrozom", "Endoplazmik retikulum"], 2,
    "Oksijenli solunumun son evreleri mitokondride gerçekleşir ve ATP'nin büyük kısmı burada üretilir.");
  q("biyoloji", "Hücre", 1, "Prokaryot hücrelerde aşağıdakilerden hangisi bulunmaz?",
    ["Ribozom", "Hücre zarı", "DNA", "Çekirdek zarı", "Sitoplazma"], 3,
    "Prokaryotların zarla çevrili çekirdeği yoktur; DNA sitoplazmada bulunur.");
  q("biyoloji", "Enzimler", 2, "Enzimlerle ilgili aşağıdakilerden hangisi yanlıştır?",
    ["Genellikle protein yapılıdır.", "Kimyasal tepkimeleri hızlandırır.", "Tepkimeden değişmeden çıkar.", "Her sıcaklıkta aynı hızla çalışır.", "Substratlarına özgüdür."], 3,
    "Enzimlerin bir optimum sıcaklığı vardır; çok yüksek sıcaklıkta yapıları bozulur (denatürasyon).");
  q("biyoloji", "Hücre bölünmeleri", 1, "Mitoz bölünme sonucunda oluşan hücreler için aşağıdakilerden hangisi doğrudur?",
    ["Kromozom sayısı yarıya iner.", "Ana hücreyle genetik olarak aynıdır.", "Dört yavru hücre oluşur.", "Yalnızca üreme hücrelerinde görülür.", "Krossing-over görülür."], 1,
    "Mitozda iki yavru hücre oluşur; kromozom sayısı ve genetik yapı ana hücreyle aynıdır.");
  q("biyoloji", "Hücre bölünmeleri", 2, "Mayoz bölünmede kalıtsal çeşitliliğe neden olan olay aşağıdakilerden hangisidir?",
    ["Sitoplazma bölünmesi", "Krossing-over", "Çekirdek zarının erimesi", "İğ ipliklerinin oluşması", "Sentriollerin eşlenmesi"], 1,
    "Krossing-over, homolog kromozomlar arasında parça değişimidir ve yeni gen kombinasyonları oluşturur.");
  q("biyoloji", "Fotosentez", 1, "Bitkiler fotosentezde havadan hangi gazı kullanır?",
    ["O₂", "N₂", "CO₂", "H₂", "CH₄"], 2,
    "Fotosentezde CO₂ ve su kullanılarak glikoz üretilir, O₂ açığa çıkar.", { fix: 1 });
  q("biyoloji", "Ekosistem", 1, "Bir ekosistemde üreticilerin temel görevi aşağıdakilerden hangisidir?",
    ["İnorganik maddelerden organik madde üretmek", "Ölü organizmaları ayrıştırmak", "Yalnızca otçulları beslemek", "Ekosistemdeki enerjiyi yok etmek", "Atmosferdeki oksijeni tüketmek"], 0,
    "Üreticiler fotosentez ya da kemosentezle inorganik maddelerden organik madde üretir; besin zincirini başlatırlar.");
  q("biyoloji", "Kalıtım", 2, "AB kan gruplu bir anne ile O kan gruplu bir babanın çocuklarında görülebilecek kan grupları hangileridir?",
    ["Yalnız O", "Yalnız AB", "A ve B", "A, B ve O", "A, B, AB ve O"], 2,
    "Anne AB, baba OO genotiplidir. Çocuklar AO (A grubu) ya da BO (B grubu) olabilir.", { fix: 1 });

  /* ---------- AYT MATEMATİK ---------- */
  q("amat", "Fonksiyonlar", 1, "f(x) = 2x + 3 olduğuna göre f⁻¹(7) kaçtır?",
    ["1", "2", "3", "4", "17"], 1,
    "f⁻¹(7) = a ise f(a) = 7 → 2a + 3 = 7 → a = 2.");
  q("amat", "Limit", 1, "lim_{x→2} (x² − 4) / (x − 2) limitinin değeri kaçtır?",
    ["0", "2", "4", "8", "Tanımsız"], 2,
    "(x² − 4) = (x − 2)(x + 2) sadeleşir; limit x + 2 ifadesinin x = 2'deki değeri olan 4'tür.", { fix: 1 });
  q("amat", "Karmaşık sayılar", 1, "i² = −1 olmak üzere (1 + i)² ifadesinin değeri kaçtır?",
    ["2", "2i", "−2i", "1 + i", "0"], 1,
    "(1 + i)² = 1 + 2i + i² = 1 + 2i − 1 = 2i.");
  q("amat", "Trigonometri", 1, "sin 30° + cos 60° ifadesinin değeri kaçtır?",
    ["0", "1/2", "1", "√3/2", "√3"], 2,
    "sin 30° = 1/2 ve cos 60° = 1/2 olduğundan toplam 1'dir.", { fix: 1 });
  q("amat", "Türev uygulamaları", 2, "f(x) = x³ − 3x fonksiyonunun yerel minimum noktasının apsisi kaçtır?",
    ["−3", "−1", "0", "1", "3"], 3,
    "f'(x) = 3x² − 3 = 0 → x = ±1. f''(x) = 6x; f''(1) = 6 > 0 olduğundan x = 1 yerel minimumdur.");

  /* ---------- AYT FİZİK ---------- */
  q("afizik", "Basit harmonik hareket", 2, "Bir yay sarkacının periyodunu artırmak için aşağıdakilerden hangisi yapılmalıdır?",
    ["Cismin kütlesini artırmak", "Yay sabitini artırmak", "Genliği azaltmak", "Genliği artırmak", "Cismi daha hızlı bırakmak"], 0,
    "T = 2π√(m/k). Periyot kütleyle artar, yay sabitiyle azalır; genlikten bağımsızdır.");
  q("afizik", "Modern fizik", 2, "Fotoelektrik olayında metalden kopan elektronların maksimum kinetik enerjisi aşağıdakilerden hangisine bağlıdır?",
    ["Işığın şiddetine", "Işığın frekansına", "Işık kaynağının uzaklığına", "Işığın uygulanma süresine", "Metal levhanın kütlesine"], 1,
    "Ek(maks) = hf − bağlanma enerjisi. Şiddet kopan elektron sayısını değiştirir, enerjilerini değil.");
  q("afizik", "Elektromanyetik indüksiyon", 1, "Primer sargısında 100, sekonder sargısında 500 sarım bulunan ideal bir transformatörün primerine 220 V uygulanıyor. Sekonder gerilimi kaç volt olur?",
    ["44", "220", "500", "1100", "2200"], 3,
    "Vs/Vp = Ns/Np → Vs = 220 · 500/100 = 1100 V.");
  q("afizik", "Modern fizik", 2, "Işık hızına yakın hızlarla hareket eden bir cismin, durgun gözlemciye göre hareket doğrultusundaki boyu nasıl görünür?",
    ["Uzar", "Kısalır", "Değişmez", "Önce uzar, sonra kısalır", "Sıfıra iner"], 1,
    "Özel görelilikte hareket doğrultusunda boy kısalması gözlenir.", { fix: 1 });

  /* ---------- AYT KİMYA ---------- */
  q("akimya", "Tepkime hızı", 2, "Bir tepkimede katalizör kullanılması aşağıdakilerden hangisini değiştirmez?",
    ["Aktifleşme enerjisini", "Tepkime hızını", "Tepkime entalpisini (ΔH)", "Tepkimenin mekanizmasını", "Dengeye ulaşma süresini"], 2,
    "Katalizör daha düşük enerjili bir yol sunar ama girenlerin ve ürünlerin enerjisini değiştirmez; ΔH aynı kalır.");
  q("akimya", "Kimyasal denge", 2, "N₂(g) + 3H₂(g) ⇌ 2NH₃(g) tepkimesinde sabit sıcaklıkta kabın hacmi küçültülerek basınç artırılırsa denge hangi yöne kayar?",
    ["Ürünler yönüne", "Girenler yönüne", "Kaymaz", "Önce girenler, sonra ürünler yönüne", "Tepkime durur"], 0,
    "Basınç artınca denge gaz mol sayısının az olduğu tarafa kayar: girenler 4 mol, ürünler 2 mol gazdır.", { fix: 1 });
  q("akimya", "Organik kimya", 1, "Alkanların genel formülü aşağıdakilerden hangisidir?",
    ["CₙH₂ₙ", "CₙH₂ₙ₊₂", "CₙH₂ₙ₋₂", "CₙHₙ", "CₙH₂ₙ₊₁OH"], 1,
    "Alkanlar doymuş hidrokarbonlardır: CₙH₂ₙ₊₂ (örneğin CH₄, C₂H₆).", { fix: 1 });
  q("akimya", "Elektrokimya", 1, "Bir galvanik pilde yükseltgenme olayının gerçekleştiği elektrot hangisidir?",
    ["Katot", "Anot", "Tuz köprüsü", "Voltmetre", "Dış devre"], 1,
    "Anotta yükseltgenme, katotta indirgenme gerçekleşir.");

  /* ---------- AYT BİYOLOJİ ---------- */
  q("abiyoloji", "Endokrin sistem", 1, "İnsanda insülin hormonunu salgılayan organ hangisidir?",
    ["Karaciğer", "Pankreas", "Böbrek üstü bezi", "Tiroit bezi", "Hipofiz bezi"], 1,
    "İnsülin pankreasın Langerhans adacıklarındaki beta hücrelerinden salgılanır ve kan şekerini düşürür.");
  q("abiyoloji", "Boşaltım sistemi", 2, "Nefronda kanın süzülmesi hangi yapıda gerçekleşir?",
    ["Henle kulpu", "Toplama kanalı", "Glomerulus", "Distal tüp", "Üreter"], 2,
    "Süzülme, glomerulus kılcallarından Bowman kapsülüne doğru gerçekleşir.");
  q("abiyoloji", "Protein sentezi", 1, "DNA'daki bilgiye göre mRNA sentezlenmesi olayına ne ad verilir?",
    ["Replikasyon", "Transkripsiyon", "Translasyon", "Mutasyon", "Modifikasyon"], 1,
    "Transkripsiyon (yazılım) DNA'dan RNA sentezidir. Translasyon (çeviri) ise mRNA'ya göre protein sentezidir.");
  q("abiyoloji", "Bitki biyolojisi", 1, "Bitkilerde suyun ve minerallerin köklerden yapraklara taşınmasını sağlayan doku hangisidir?",
    ["Floem", "Ksilem", "Epidermis", "Kambiyum", "Parankima"], 1,
    "Ksilem (odun borusu) su ve mineralleri taşır; floem (soymuk borusu) organik besinleri taşır.");
  q("abiyoloji", "Kalıtım", 1, "Aa × Aa çaprazlamasından aa genotipli bir birey oluşma olasılığı kaçtır?",
    ["0", "1/4", "1/2", "3/4", "1"], 1,
    "Her ebeveyn 1/2 olasılıkla a aleli verir: 1/2 · 1/2 = 1/4.", { fix: 1 });

  /* ---------- EDEBİYAT ---------- */
  q("edebiyat", "Cumhuriyet dönemi", 1, "İstiklal Marşı'nın şairi kimdir?",
    ["Ziya Gökalp", "Mehmet Âkif Ersoy", "Yahya Kemal Beyatlı", "Tevfik Fikret", "Namık Kemal"], 1,
    "İstiklal Marşı Mehmet Âkif Ersoy'a aittir ve 12 Mart 1921'de TBMM'de kabul edilmiştir.");
  q("edebiyat", "Tanzimat dönemi", 2, "Türk edebiyatının ilk yerli romanı kabul edilen eser aşağıdakilerden hangisidir?",
    ["İntibah", "Araba Sevdası", "Taaşşuk-ı Talat ve Fitnat", "Eylül", "Mai ve Siyah"], 2,
    "Şemsettin Sami'nin Taaşşuk-ı Talat ve Fitnat'ı (1872) ilk yerli roman kabul edilir.");
  q("edebiyat", "Servet-i Fünun", 2, "Türk edebiyatının ilk psikolojik romanı kabul edilen \"Eylül\"ün yazarı kimdir?",
    ["Halit Ziya Uşaklıgil", "Mehmet Rauf", "Hüseyin Rahmi Gürpınar", "Ahmet Mithat Efendi", "Recaizade Mahmut Ekrem"], 1,
    "Eylül, Servet-i Fünun yazarı Mehmet Rauf'un romanıdır.");
  q("edebiyat", "Divan edebiyatı", 1, "Divan edebiyatında en çok kullanılan nazım birimi aşağıdakilerden hangisidir?",
    ["Dörtlük", "Beyit", "Bent", "Serbest dize", "Hece"], 1,
    "Divan şiiri büyük ölçüde beyitlerle kurulur; dörtlük ise halk şiirinin nazım birimidir.");
  q("edebiyat", "Halk edebiyatı", 1, "Koşma, halk edebiyatının hangi kolunun ürünüdür?",
    ["Divan edebiyatı", "Tekke edebiyatı", "Âşık edebiyatı", "Anonim halk edebiyatı", "Tanzimat edebiyatı"], 2,
    "Koşma, âşık edebiyatının en yaygın nazım biçimidir ve genellikle aşk ile doğa temalarını işler.");
  q("edebiyat", "Şiir bilgisi", 2, "Aruz ölçüsü neye dayanır?",
    ["Hece sayısına", "Hecelerin açık-kapalı (kısa-uzun) olmasına", "Uyağa", "Redife", "Durak yerine"], 1,
    "Aruz, hecelerin uzunluk ve kısalığına dayanır. Hece ölçüsü ise hece sayısını esas alır.");
  q("edebiyat", "Tanzimat dönemi", 1, "Türk edebiyatının ilk yerli tiyatro eseri kabul edilen \"Şair Evlenmesi\"nin yazarı kimdir?",
    ["Namık Kemal", "Ziya Paşa", "Şinasi", "Ahmet Vefik Paşa", "Abdülhak Hâmit"], 2,
    "Şair Evlenmesi (1860), Şinasi'nin tek perdelik komedisidir.");
  q("edebiyat", "Cumhuriyet dönemi", 1, "Garip (Birinci Yeni) akımının kurucu şairlerinden biri aşağıdakilerden hangisidir?",
    ["Orhan Veli Kanık", "Nazım Hikmet", "Necip Fazıl Kısakürek", "Ahmet Haşim", "Cemal Süreya"], 0,
    "Garip akımını Orhan Veli, Oktay Rifat ve Melih Cevdet Anday başlatmıştır. Cemal Süreya İkinci Yeni şairidir.");
  q("edebiyat", "Cumhuriyet dönemi", 1, "Aşağıdakilerden hangisi İkinci Yeni şairlerindendir?",
    ["Orhan Veli Kanık", "Cemal Süreya", "Faruk Nafiz Çamlıbel", "Ziya Gökalp", "Mehmet Emin Yurdakul"], 1,
    "Cemal Süreya; Turgut Uyar, Edip Cansever ve Ece Ayhan ile birlikte İkinci Yeni'nin önde gelen şairlerindendir.");
  q("edebiyat", "Söz sanatları", 1, "\"Ağaçlar rüzgârla dertleşiyordu.\" cümlesinde hangi söz sanatı vardır?",
    ["Teşbih", "Teşhis (kişileştirme)", "Tezat", "Mübalağa", "Tecahül-i arif"], 1,
    "Dertleşmek insana özgü bir davranıştır; ağaçlara verilmesi kişileştirmedir.");
  q("edebiyat", "Söz sanatları", 1, "\"Aslan gibi güçlü bir adamdı.\" cümlesinde hangi söz sanatı vardır?",
    ["Teşbih (benzetme)", "İstiare", "Kinaye", "Tariz", "Hüsn-i talil"], 0,
    "Adam, güç bakımından aslana \"gibi\" edatıyla benzetilmiştir: teşbih.");
  q("edebiyat", "İslamiyet öncesi ve geçiş dönemi", 2, "Dede Korkut Hikâyeleri ile ilgili aşağıdakilerden hangisi yanlıştır?",
    ["Oğuz Türklerinin yaşayışını yansıtır.", "Sözlü gelenekte oluşmuş, sonradan yazıya geçirilmiştir.", "Tamamı manzum olarak yazılmış bir divandır.", "Kahramanlık ve aile değerlerini işler.", "Geçiş dönemi eserleri arasında sayılır."], 2,
    "Dede Korkut Hikâyeleri büyük ölçüde düzyazıyla anlatılır; manzum \"soylama\"lar içerir ama bir divan değildir.");
  q("edebiyat", "Karahanlı dönemi", 1, "Kutadgu Bilig'in yazarı kimdir?",
    ["Kaşgarlı Mahmut", "Yusuf Has Hacib", "Edip Ahmet Yükneki", "Ahmet Yesevi", "Ali Şir Nevai"], 1,
    "Kutadgu Bilig, 1069-1070'te Yusuf Has Hacib tarafından yazılmış siyasetname türünde bir eserdir.");

  /* ---------- AYT TARİH ---------- */
  q("tarih2", "Türk dış politikası", 1, "Lozan Barış Antlaşması hangi yıl imzalanmıştır?",
    ["1920", "1921", "1922", "1923", "1924"], 3,
    "Lozan Barış Antlaşması 24 Temmuz 1923'te imzalanmıştır.");
  q("tarih2", "Soğuk Savaş", 1, "Türkiye NATO'ya hangi yıl üye olmuştur?",
    ["1945", "1949", "1952", "1955", "1963"], 2,
    "Türkiye, Kore Savaşı'na katılımının ardından 1952'de NATO'ya üye olmuştur.");
  q("tarih2", "Soğuk Savaş", 2, "1947'de Türkiye ve Yunanistan'a ekonomik ve askerî yardım öngören ABD doktrini hangisidir?",
    ["Monroe Doktrini", "Truman Doktrini", "Eisenhower Doktrini", "Brejnev Doktrini", "Nixon Doktrini"], 1,
    "Truman Doktrini, Sovyet yayılmacılığına karşı 1947'de ilan edilmiştir.");
  q("tarih2", "Atatürk dönemi", 1, "Türk kadınına milletvekili seçme ve seçilme hakkı hangi yıl verilmiştir?",
    ["1924", "1930", "1933", "1934", "1946"], 3,
    "Kadınlar 1930'da belediye, 1934'te milletvekili seçme ve seçilme hakkı kazanmıştır.");
  q("tarih2", "Osmanlı modernleşmesi", 1, "Osmanlı Devleti'nin ilk anayasası Kanun-ı Esasi hangi yıl ilan edilmiştir?",
    ["1839", "1856", "1876", "1908", "1921"], 2,
    "Kanun-ı Esasi 1876'da ilan edilmiş, I. Meşrutiyet dönemi başlamıştır.");
  q("tarih2", "Atatürk dönemi dış politika", 1, "Montrö Boğazlar Sözleşmesi hangi yıl imzalanmıştır?",
    ["1923", "1932", "1936", "1939", "1945"], 2,
    "Montrö Sözleşmesi 1936'da imzalanmış ve Boğazlar üzerinde Türk egemenliği güçlenmiştir.");
  q("tarih2", "Atatürk dönemi dış politika", 1, "Hatay hangi yıl Türkiye'ye katılmıştır?",
    ["1936", "1937", "1938", "1939", "1940"], 3,
    "Hatay Devlet Meclisi 29 Haziran 1939'da Türkiye'ye katılma kararı almıştır.");

  /* ---------- AYT COĞRAFYA ---------- */
  q("cografya2", "Türkiye'de tarım", 1, "Türkiye'de fındığın en çok yetiştirildiği bölge hangisidir?",
    ["Ege", "Karadeniz", "Akdeniz", "İç Anadolu", "Güneydoğu Anadolu"], 1,
    "Fındık, nemli ve ılıman iklim isteği nedeniyle başta Karadeniz kıyıları olmak üzere bu bölgede yetiştirilir.");
  q("cografya2", "Türkiye'de enerji", 1, "Güneydoğu Anadolu Projesi (GAP) kapsamındaki en büyük baraj hangisidir?",
    ["Keban", "Atatürk", "Hirfanlı", "Sarıyar", "Oymapınar"], 1,
    "Fırat Nehri üzerindeki Atatürk Barajı GAP'ın ve Türkiye'nin en büyük barajıdır.");
  q("cografya2", "Ekonomik faaliyetler", 1, "Aşağıdaki ekonomik faaliyetlerden hangisi üçüncül (hizmet) sektörde yer alır?",
    ["Madencilik", "Tarım", "Turizm", "Balıkçılık", "Ormancılık"], 2,
    "Turizm bir hizmet faaliyetidir. Diğerleri doğadan doğrudan yararlanan birincil faaliyetlerdir.");
  q("cografya2", "Nüfus", 2, "Aritmetik nüfus yoğunluğu nasıl hesaplanır?",
    ["Toplam nüfus ÷ Yüzölçümü", "Tarımla uğraşan nüfus ÷ Tarım alanı", "Toplam nüfus ÷ Tarım alanı", "Doğum sayısı ÷ Ölüm sayısı", "Kent nüfusu ÷ Kır nüfusu"], 0,
    "Aritmetik yoğunluk, toplam nüfusun yüzölçümüne bölünmesiyle bulunur. B tarımsal, C fizyolojik yoğunluktur.");
  q("cografya2", "Türkiye'de madenler", 1, "Türkiye'de ham petrol üretiminin en fazla olduğu bölge hangisidir?",
    ["Marmara", "Güneydoğu Anadolu", "Karadeniz", "Ege", "İç Anadolu"], 1,
    "Batman, Adıyaman ve Şırnak (Gabar) sahalarıyla Güneydoğu Anadolu petrol üretiminde ilk sıradadır.");
  q("cografya2", "Türkiye'nin fiziki coğrafyası", 2, "Türkiye'de dağların kıyıya paralel uzandığı bölgelerde aşağıdakilerden hangisi görülmez?",
    ["Kıyı ile iç kesimler arasında belirgin iklim farkı", "Ulaşımın zor olması", "Girintisi çıkıntısı az kıyılar", "Geniş ve uzun kıyı ovaları", "Boyuna kıyı tipi"], 3,
    "Dağların kıyıya paralel uzandığı yerlerde (Karadeniz, Akdeniz) kıyı ovaları dar ve kesiklidir.");

  /* ---------- PSİKOLOJİ / SOSYOLOJİ / MANTIK ---------- */
  q("psikoloji", "Psikolojinin temelleri", 1, "İlk deneysel psikoloji laboratuvarını kurarak psikolojinin bilim olmasında öncü olan kişi kimdir?",
    ["Sigmund Freud", "Wilhelm Wundt", "Ivan Pavlov", "B. F. Skinner", "Abraham Maslow"], 1,
    "Wilhelm Wundt, 1879'da Leipzig'de ilk deneysel psikoloji laboratuvarını kurmuştur.");
  q("psikoloji", "Öğrenme", 1, "Klasik koşullanma kavramı en çok hangi bilim insanının çalışmalarıyla ilişkilendirilir?",
    ["Ivan Pavlov", "Jean Piaget", "Carl Rogers", "Erik Erikson", "Sigmund Freud"], 0,
    "Pavlov, köpeklerle yaptığı deneylerde zil sesiyle salya salgısı arasında koşullu bağ kurulabildiğini göstermiştir.");
  q("psikoloji", "Güdülenme", 1, "Maslow'un ihtiyaçlar hiyerarşisinin en alt basamağında hangi ihtiyaçlar yer alır?",
    ["Güvenlik", "Ait olma ve sevgi", "Fizyolojik ihtiyaçlar", "Saygınlık", "Kendini gerçekleştirme"], 2,
    "Hiyerarşinin temelinde açlık, susuzluk, uyku gibi fizyolojik ihtiyaçlar bulunur.");
  q("psikoloji", "Bellek", 2, "Kısa süreli belleğin kapasitesi genellikle kaç birim olarak kabul edilir?",
    ["3 ± 1", "5 ± 1", "7 ± 2", "12 ± 3", "Sınırsız"], 2,
    "George Miller'ın çalışmalarına göre kısa süreli bellek yaklaşık 7 ± 2 birim tutabilir.", { fix: 1 });
  q("sosyoloji", "Sosyolojiye giriş", 1, "\"Sosyoloji\" terimini ilk kez kullanan ve bu bilimin kurucusu kabul edilen düşünür kimdir?",
    ["Émile Durkheim", "Auguste Comte", "Max Weber", "Karl Marx", "İbn Haldun"], 1,
    "Terimi ilk kullanan Auguste Comte'tur. İbn Haldun ise sosyolojinin öncülerinden sayılır.");
  q("sosyoloji", "Toplumsal yapı", 1, "Bireyin doğuştan sahip olduğu, kendi çabasıyla elde etmediği statüye ne ad verilir?",
    ["Kazanılmış statü", "Verilmiş statü", "Rol", "Prestij", "Toplumsal hareketlilik"], 1,
    "Cinsiyet, yaş, akrabalık gibi doğuştan gelen konumlar verilmiş (atfedilen) statüdür.");
  q("sosyoloji", "Toplumsal kurumlar", 1, "Aşağıdakilerden hangisi temel toplumsal kurumlardan biri değildir?",
    ["Aile", "Eğitim", "Ekonomi", "Din", "Moda"], 4,
    "Temel toplumsal kurumlar aile, eğitim, ekonomi, din ve siyasettir. Moda geçici bir toplumsal olgudur.");
  q("sosyoloji", "Birey ve toplum", 1, "Bireyin içinde yaşadığı toplumun değer ve normlarını öğrenme sürecine ne ad verilir?",
    ["Kültürleşme", "Toplumsallaşma", "Kültürel yayılma", "Asimilasyon", "Tabakalaşma"], 1,
    "Toplumsallaşma (sosyalleşme), bireyin toplumun bir üyesi olmayı öğrendiği yaşam boyu süreçtir.");
  q("mantik", "Akıl yürütme", 1, "\"Bütün insanlar ölümlüdür. Sokrates bir insandır. O hâlde Sokrates ölümlüdür.\" akıl yürütmesinin türü nedir?",
    ["Tümevarım", "Tümdengelim", "Analoji", "Sezgi", "Safsata"], 1,
    "Genel bir öncülden tek bir duruma ilişkin zorunlu bir sonuca varılmıştır: tümdengelim (dedüksiyon).");
  q("mantik", "Önermeler", 2, "\"Hiçbir balık memeli değildir.\" önermesi hangi türdendir?",
    ["Tümel olumlu", "Tümel olumsuz", "Tikel olumlu", "Tikel olumsuz", "Tekil olumlu"], 1,
    "\"Hiçbir ... değildir\" kalıbı tümel olumsuz (E) önermedir.");
  q("mantik", "Sembolik mantık", 1, "p ∧ q önermesi hangi durumda doğrudur?",
    ["p doğru, q yanlış", "p ve q ikisi de doğru", "En az biri doğru", "Her ikisi de yanlış", "p yanlış, q doğru"], 1,
    "\"Ve\" bağlacıyla kurulan önerme yalnızca iki bileşen de doğruysa doğrudur.");
  q("mantik", "Mantığın tarihi", 1, "Klasik mantığın kurucusu kabul edilen düşünür kimdir?",
    ["Platon", "Aristoteles", "Gottlob Frege", "Bertrand Russell", "Leibniz"], 1,
    "Aristoteles, kıyas teorisiyle klasik (geleneksel) mantığı sistemleştirmiştir.");

  /* ---------- İNGİLİZCE (YDT) ---------- */
  q("ingilizce", "Vocabulary", 1, "The new policy was designed to ---- the number of traffic accidents in the city.",
    ["reduce", "enjoy", "borrow", "arrive", "belong"], 0,
    "\"reduce\" azaltmak demektir; politika kaza sayısını azaltmak için tasarlanmıştır.");
  q("ingilizce", "Vocabulary", 1, "She was so ---- after the long journey that she fell asleep immediately.",
    ["exhausted", "curious", "generous", "punctual", "ambitious"], 0,
    "\"exhausted\" çok yorgun demektir; hemen uyuyakalmasının nedeni budur.");
  q("ingilizce", "Vocabulary", 2, "Scientists hope the new vaccine will ---- millions of people against the disease.",
    ["protect", "remove", "arrest", "describe", "ignore"], 0,
    "\"protect against\" bir şeye karşı korumak demektir.");
  q("ingilizce", "Tenses", 2, "By the time we arrived at the cinema, the film ----.",
    ["had already started", "already starts", "has already started", "will have started", "is starting"], 0,
    "Geçmişteki bir olaydan (arrived) daha önce tamamlanmış eylem için past perfect kullanılır.");
  q("ingilizce", "If clauses", 1, "If I ---- more free time, I would learn another language.",
    ["had", "have", "will have", "would have", "am having"], 0,
    "Şimdiki zamana ait hayalî durum (Type 2): If + past simple, would + V1.");
  q("ingilizce", "Passive voice", 2, "The book ---- by millions of people since it was published.",
    ["has been read", "was reading", "is read", "had read", "reads"], 0,
    "\"since\" present perfect ister; kitap okunan nesne olduğundan edilgen yapı kullanılır: has been read.");
  q("ingilizce", "Gerunds and infinitives", 1, "She is used to ---- early in the morning.",
    ["getting up", "get up", "got up", "gets up", "have got up"], 0,
    "\"be used to\" (alışkın olmak) kalıbından sonra -ing gelir.");
  q("ingilizce", "Prepositions", 1, "He has been interested ---- astronomy since he was a child.",
    ["in", "on", "at", "for", "with"], 0,
    "\"be interested in\" kalıbı \"in\" edatıyla kullanılır.");
  q("ingilizce", "Conjunctions", 1, "---- it was raining heavily, they continued their walk.",
    ["Although", "Because", "Unless", "So that", "Since"], 0,
    "İki cümle arasında zıtlık vardır: yağmura rağmen yürüdüler. Zıtlık bağlacı \"although\"dır.");
  q("ingilizce", "Relative clauses", 2, "The scientist ---- discovery changed modern medicine received a major award.",
    ["whose", "who", "which", "whom", "where"], 0,
    "\"discovery\" bilim insanına aittir; iyelik bildiren ilgi zamiri \"whose\"dur.");
  q("ingilizce", "Gerunds and infinitives", 1, "They decided ---- the meeting until next week.",
    ["to postpone", "postponing", "postpone", "postponed", "to postponing"], 0,
    "\"decide\" fiilinden sonra to + V1 gelir.");
  q("ingilizce", "Comparatives", 1, "This exam was ---- than the one we took last year.",
    ["much more difficult", "most difficult", "the more difficult", "difficultest", "more difficultly"], 0,
    "\"than\" karşılaştırma ister; \"much\" karşılaştırmayı güçlendirir: much more difficult.");
  q("ingilizce", "Modals", 1, "You ---- smoke here; it is strictly forbidden.",
    ["mustn't", "don't have to", "needn't", "might", "could"], 0,
    "Yasak bildirmek için \"mustn't\" kullanılır. \"don't have to\" zorunluluk olmadığını belirtir.");
  q("ingilizce", "Reading", 2, "According to the passage, the length of the waggle dance tells other bees ----.",
    ["how far away the food is", "what kind of flower it is", "how much food there is", "where the sun is", "how old the dancer is"], 0,
    "Parçaya göre dansın açısı yönü, uzunluğu ise uzaklığı gösterir.",
    { p: "Honeybees communicate the location of food through a movement known as the \"waggle dance\". The angle of the dance shows the direction of the food relative to the sun, while the length of the dance indicates the distance. This remarkable system allows a colony to gather food efficiently." });
  q("ingilizce", "Reading", 1, "The main purpose of the passage is to ----.",
    ["explain how honeybees share information about food", "compare honeybees with other insects", "describe how honey is produced", "argue that honeybees are endangered", "show how honeybees build their hives"], 0,
    "Parça baştan sona arıların besin yerini dansla nasıl aktardığını açıklar.",
    { p: "Honeybees communicate the location of food through a movement known as the \"waggle dance\". The angle of the dance shows the direction of the food relative to the sun, while the length of the dance indicates the distance. This remarkable system allows a colony to gather food efficiently." });
  q("ingilizce", "Translation", 2, "\"Teknoloji hayatımızı kolaylaştırsa da bazı yeni sorunlar da yaratmıştır.\" cümlesinin İngilizce karşılığı hangisidir?",
    ["Although technology has made our lives easier, it has also created some new problems.", "Technology has made our lives easier, so it has created no new problems.", "Since technology creates problems, it cannot make our lives easier.", "Technology will make our lives easier unless it creates new problems.", "Technology made our lives easier because it solved all our problems."], 0,
    "\"-se de\" zıtlık bildirir (although); \"da yaratmıştır\" also has created ile karşılanır.");
  q("ingilizce", "Vocabulary", 1, "The results of the experiment were quite surprising. Which word is closest in meaning to \"surprising\"?",
    ["unexpected", "boring", "ordinary", "accurate", "predictable"], 0,
    "\"surprising\" şaşırtıcı demektir; en yakın anlamlısı \"unexpected\" (beklenmedik).");
})();
/* ===== Özgün soru bankası · 2. bölüm ===== */
(function () {
  const cnt = {};
  BANK.forEach(b => { cnt[b.s] = (cnt[b.s] || 0) + 1; });
  function q(s, t, d, text, o, a, x, extra) {
    cnt[s] = (cnt[s] || 0) + 1;
    BANK.push(Object.assign({ id: s + "-" + cnt[s], s, t, d, q: text, o, a, x }, extra || {}));
  }
  const F = { fix: 1 };

  /* ---------- TÜRKÇE · paragraf ---------- */
  q("turkce", "Paragraf · ana düşünce", 2, "Bu parçada asıl anlatılmak istenen aşağıdakilerden hangisidir?",
    ["Bir yeri gerçekten tanımak, orada yaşayanların gündelik hayatına katılmayı gerektirir.", "Haritalar seyahat ederken gereksizdir.", "Ünlü meydanlar şehrin en değersiz yerleridir.", "Turistler ara sokaklara girmemelidir.", "Mahalle fırınları şehirlerin simgesidir."], 0,
    "Yazar, şehrin ruhunun meydanlarda değil, orada yaşayanların gündelik hayatında bulunduğunu vurgular; diğer seçenekler parçadaki ayrıntıları abartır ya da çarpıtır.",
    { p: "Bir şehri tanımak için onun ünlü meydanlarını gezmek yetmez. Asıl şehir, turistlerin uğramadığı ara sokaklarda, mahalle fırınının önündeki kısa sohbetlerde yaşar. Haritalar bize yolları gösterir ama bir yerin ruhunu ancak orada yaşayanların gündelik hayatına karışarak öğrenebiliriz." });
  q("turkce", "Paragraf · yardımcı düşünce", 2, "Bu parçada aşağıdakilerden hangisine değinilmemiştir?",
    ["Uykunun öğrenilen bilgilerin kalıcılığına etkisine", "Uykusuzluğun dikkat süresine etkisine", "Bir yetişkinin günde kaç saat uyuması gerektiğine", "Yeterli uyuyan öğrencilerin daha çok bilgi hatırladığına", "Uykusuzluğun yeni bilgi öğrenmeyi zorlaştırdığına"], 2,
    "Parçada gerekli uyku süresine dair bir bilgi yoktur; diğer dört yargı parçada doğrudan yer alır.",
    { p: "Uyku, gün içinde öğrenilen bilgilerin kalıcı hâle gelmesinde önemli rol oynar. Araştırmalar, yeni bir konuyu öğrendikten sonra yeterince uyuyan öğrencilerin, uykusuz kalanlara göre ertesi gün daha fazla bilgi hatırladığını gösteriyor. Üstelik uykusuzluk, dikkat süresini kısaltarak yeni bilgilerin öğrenilmesini de zorlaştırıyor." });
  q("turkce", "Paragraf · tamamlama", 2, "Bu parçanın sonuna düşüncenin akışına göre aşağıdakilerden hangisi getirilmelidir?",
    ["Hız kazandık ama sözlerimize gösterdiğimiz özeni yitirdik.", "Mektuplar genellikle kâğıda mürekkeple yazılırdı.", "Telefon, 19. yüzyılda icat edilmiştir.", "Bu nedenle mektup yazmak her zaman daha hızlıdır.", "Mesajlaşma uygulamalarının sayısı her yıl artıyor."], 0,
    "Parça, eskiden yazıya gösterilen özen ile bugünkü aceleyi karşılaştırır. Bu karşılaştırmayı toparlayan cümle A'dır.",
    { p: "Eskiden mektup yazan biri, cümlelerini özenle seçer, yazdıklarını defalarca okurdu; çünkü gönderilen mektup geri alınamazdı. Bugün ise mesajlar saniyeler içinde gidiyor ve çoğu zaman düşünülmeden yazılıyor." });
  q("turkce", "Paragraf · anlatım biçimi", 1, "Bu parçada ağır basan anlatım biçimi hangisidir?",
    ["Açıklama", "Tartışma", "Betimleme", "Öyküleme", "Söyleşi"], 3,
    "Parçada kapıyı açma, ışığı yakma, zarfı alma gibi zaman içinde art arda gelişen eylemler anlatılır; bu öykülemedir.",
    { fix: 1, p: "Kapıyı açtığında içerisi karanlıktı. Elini duvarda gezdirerek düğmeyi buldu ve ışığı yaktı. Masanın üzerinde, sabah aceleyle bıraktığı mektup duruyordu. Zarfı aldı, pencereye doğru yürüdü ve okumaya başladı." });
  q("turkce", "Paragraf · yazarın tutumu", 2, "Bu parçaya göre yazarın ödev konusundaki tutumu aşağıdakilerden hangisidir?",
    ["Ödevleri tamamen gereksiz bulmaktadır.", "Ödevin ölçülü verildiğinde yararlı olduğunu savunmaktadır.", "Uzun ödevleri en verimli yöntem olarak görmektedir.", "Ödev konusunda bir görüş bildirmemektedir.", "Öğrencilerin ödevlerini kendilerinin seçmesini önermektedir."], 1,
    "Yazar, saatler süren ödevlere karşı çıkar ama kısa ve düzenli ödevin tekrar sağladığını savunur: ölçülü ödev yararlıdır.",
    { p: "Bazıları ödevlerin öğrencilere hiçbir şey kazandırmadığını savunuyor. Oysa düzenli verilen kısa ödevler, sınıfta öğrenilenlerin tekrar edilmesini sağlar. Elbette saatler süren ve öğrenciyi yoran ödevler amacına ulaşmaz; ama bu, ödevin tamamen kaldırılması gerektiği anlamına gelmez." });
  q("turkce", "Paragraf · düşünceyi geliştirme", 1, "Bu parçada düşünce aşağıdakilerin hangisinden yararlanılarak geliştirilmiştir?",
    ["Örnekleme", "Karşılaştırma", "Tanık gösterme", "Sayısal veriler", "Tanımlama"], 1,
    "Kitap okuma ile film izleme deneyimleri benzer ve farklı yönleriyle karşılaştırılmıştır.",
    { fix: 1, p: "Kitap okurken hayal gücümüz sürekli çalışır; karakterlerin yüzlerini, mekânların renklerini kendimiz tamamlarız. Film izlerken ise bu görüntüler bize hazır sunulur. Bu yüzden aynı hikâyenin kitabını okuyan iki kişi farklı dünyalar kurarken filmini izleyenler büyük ölçüde aynı görüntüleri paylaşır." });
  q("turkce", "Paragraf · düşünceyi geliştirme", 1, "Bu parçada hangi düşünceyi geliştirme yolu kullanılmıştır?",
    ["Tanık gösterme", "Benzetme", "Karşılaştırma", "Örnekleme", "Sayısal veriler"], 0,
    "Düşünceyi desteklemek için bir uzmanın, dilbilimci Edward Sapir'in görüşüne başvurulmuştur: tanık gösterme.",
    { fix: 1, p: "Dilin düşünceyi biçimlendirdiği uzun zamandır tartışılır. Dilbilimci Edward Sapir de insanların gerçekliği büyük ölçüde konuştukları dilin sunduğu kalıplar aracılığıyla algıladığını ileri sürmüştür." });
  q("turkce", "Paragraf · çıkarım", 2, "Bu parçadan aşağıdaki yargıların hangisine ulaşılabilir?",
    ["Arı nüfusundaki azalma gıda üretimini olumsuz etkileyebilir.", "Bütün bitkiler tozlaşma için arılara muhtaçtır.", "Tarım ilaçları arı nüfusunu artırmaktadır.", "Arılar polen taşımayı bilinçli olarak yapar.", "Bilim insanları arıların sayısını yeterli bulmaktadır."], 0,
    "Gıda bitkilerinin önemli bir kısmı arıların sağladığı tozlaşmaya muhtaçsa arıların azalması gıda üretimini etkiler. B'deki \"bütün\" genellemesi parçada yoktur.",
    { p: "Arılar çiçeklerden nektar toplarken farkında olmadan polen taşır ve bitkilerin tozlaşmasını sağlar. Dünyadaki gıda bitkilerinin önemli bir kısmı bu tozlaşmaya ihtiyaç duyar. Son yıllarda tarım ilaçları ve yaşam alanlarının daralması nedeniyle arı nüfusunun azalması bilim insanlarını kaygılandırıyor." });
  q("turkce", "Paragraf · başlık", 2, "Bu parçaya en uygun başlık aşağıdakilerden hangisidir?",
    ["Sıcaklığı Sayıyla Anlatmak", "Hava Durumu Neden Değişir?", "Bedenimizin Sıcaklığa Tepkisi", "Ünlü Bilim İnsanları", "Termometre Nasıl Kullanılır?"], 0,
    "Parçanın odağı, sıcaklığın sayılarla ifade edilebilmesinin getirdiği yeniliktir.",
    { p: "Termometre icat edilmeden önce insanlar havanın ne kadar sıcak olduğunu ancak bedenlerinde hissettikleriyle anlatabiliyordu. 17. yüzyılda geliştirilen ilk ölçüm aletleri sıcaklığı sayılarla ifade etmeyi mümkün kıldı. Böylece farklı yerlerde yapılan gözlemler karşılaştırılabildi ve hava olaylarının bilimsel olarak incelenmesinin yolu açıldı." });
  q("turkce", "Paragraf · yapı", 2, "Bu parça iki paragrafa ayrılmak istenirse ikinci paragraf hangi cümleyle başlar?",
    ["II", "III", "IV", "V", "İkiye ayrılamaz."], 2,
    "I-III. cümleler kâğıdın tarihini anlatır; IV. cümlede \"günümüzde ise\" diyerek dijital ortamlara geçilir.",
    { fix: 1, p: "(I) Kâğıt, yüzyıllar boyunca bilginin aktarılmasında en önemli araç oldu. (II) İlk kâğıdın Çin'de üretildiği kabul edilir. (III) Bu teknik, Talas Savaşı'ndan sonra İslam dünyasına, oradan da Avrupa'ya ulaştı. (IV) Günümüzde ise dijital ortamlar kâğıdın bu yerini önemli ölçüde paylaşmaya başladı. (V) Elektronik kitaplar ve çevrim içi arşivler bilgiye ulaşmayı hiç olmadığı kadar kolaylaştırdı." });
  q("turkce", "Paragraf · söz öbeğinin anlamı", 2, "Parçada geçen \"sözcüklerin yükü\" ifadesiyle anlatılmak istenen nedir?",
    ["Sözcüklerin taşıdığı kültürel ve duygusal anlamlar", "Sözcüklerin hece sayısı", "Çevirinin uzun sürmesi", "Sözlüklerin hacmi", "Yabancı sözcüklerin telaffuz güçlüğü"], 0,
    "Önceki cümle her sözcüğün kültürün anılarını, alışkanlıklarını ve duygularını taşıdığını söyler; \"yük\" bu anlamlardır.",
    { p: "Çeviri yapmak, bir dildeki sözcükleri başka bir dildeki karşılıklarıyla değiştirmekten ibaret değildir. Her sözcük, ait olduğu kültürün anılarını, alışkanlıklarını ve duygularını da taşır. İyi bir çevirmen, sözcüklerin bu yükünü de öbür dile aktarabilen kişidir." });
  q("turkce", "Paragraf · ana düşünce", 1, "Bu parçanın ana düşüncesi aşağıdakilerden hangisidir?",
    ["Başarısızlık, doğru sonuca giden sürecin bir parçasıdır.", "Mucitler hiçbir zaman hata yapmaz.", "Başarısız olan kişi denemeyi bırakmalıdır.", "Bilim insanları yalnızca şansla başarıya ulaşır.", "Hata yapmamak için deneme sayısı azaltılmalıdır."], 0,
    "Parça, her başarısız denemenin doğru yolu netleştirdiğini söyleyerek başarısızlığı sürecin doğal bir aşaması olarak görür.",
    { p: "Başarısızlık çoğu zaman bir son gibi görülür. Oysa birçok mucit ve bilim insanı, istedikleri sonuca ulaşmadan önce defalarca hata yapmıştır. Her başarısız deneme, neyin işe yaramadığını göstererek doğru yolu biraz daha netleştirir." });
  q("turkce", "Paragraf · çıkarım", 3, "Bu parçadan aşağıdakilerin hangisi çıkarılamaz?",
    ["Halk kütüphaneleri yalnızca kitap ödünç verilen yerler olmaktan çıkmıştır.", "Kütüphaneler, sessiz çalışma alanı arayan öğrenciler için önemlidir.", "Bazı kütüphanelerde dijital kaynaklara ücretsiz erişim sağlanmaktadır.", "Kütüphanelerde kitap ödünç alma oranı her yıl artmaktadır.", "Kütüphaneler farklı yaş gruplarına yönelik etkinlikler düzenlemektedir."], 3,
    "Parçada ödünç alma oranının arttığına dair bir bilgi yoktur. Diğer yargılar parçada açıkça yer alır.",
    { p: "Halk kütüphaneleri artık yalnızca kitap ödünç verilen yerler değil. Pek çoğu çocuklar için masal saatleri, yetişkinler için atölyeler düzenliyor; ücretsiz internet ve dijital arşivlere erişim sunuyor. Sınav dönemlerinde ise sessiz bir çalışma alanı arayan öğrencilerin ilk adresi oluyor." });
  q("turkce", "Paragraf · anlatım özelliği", 2, "Bu parçanın anlatımıyla ilgili aşağıdakilerden hangisi söylenebilir?",
    ["Kişileştirmeden yararlanılmıştır.", "Sayısal verilere başvurulmuştur.", "Bir uzmanın görüşü aktarılmıştır.", "Tartışmacı bir dil kullanılmıştır.", "Terimlerin tanımı yapılmıştır."], 0,
    "Rüzgârın \"fısıldaması\", dağların \"omuz omuza\" durması insana özgü özelliklerdir; parçada kişileştirme vardır.",
    { p: "Akşam olunca rüzgâr vadinin içinde fısıldamaya başlardı. Dağlar omuz omuza vermiş, köyü soğuktan korumak ister gibi dimdik dururdu. Çobanın kavalı sustuğunda bütün vadi derin bir uykuya dalardı." });

  /* ---------- TÜRKÇE · cümle ve dil bilgisi ---------- */
  q("turkce", "Cümlede anlam", 1, "Aşağıdaki cümlelerin hangisinde abartma vardır?",
    ["Sana bu konuyu bin kere anlattım.", "Toplantı saat üçte başlayacak.", "Kardeşim bu sabah erken kalktı.", "Bu kitabı geçen ay bitirdim.", "Bahçedeki elmalar olgunlaştı."], 0,
    "\"Bin kere\" ifadesi, söylenen şeyi olduğundan çok daha fazla gösterir; bu abartmadır.");
  q("turkce", "Sözcükte anlam", 1, "Aşağıdaki cümlelerin hangisinde \"tatlı\" sözcüğü mecaz anlamda kullanılmıştır?",
    ["Bizimle tatlı bir sesle konuştu.", "Yemekten sonra tatlı yedik.", "Bu üzüm çok tatlı olmuş.", "Tatlıya biraz daha şeker ekle.", "Pastanede çeşit çeşit tatlı vardı."], 0,
    "\"Tatlı bir ses\" hoşa giden, sevimli bir ses demektir; tat duyusuyla ilgisi yoktur.");
  q("turkce", "Sözcükte anlam", 1, "Aşağıdaki cümlelerin hangisinde terim anlamlı bir sözcük kullanılmıştır?",
    ["Üçgenin iç açılarının toplamı 180 derecedir.", "Olaya bir de onun açısından bakmalısın.", "Pencereyi biraz aralar mısın?", "Kapı sabahtan beri açık kalmış.", "Konuyu bütün açıklığıyla anlattı."], 0,
    "A'daki \"açı\", geometride kullanılan bir terimdir. B'deki \"açı\" bakış açısı anlamında mecazdır.");
  q("turkce", "Sözcükte anlam", 1, "Aşağıdaki cümlelerin hangisinde ikileme kullanılmamıştır?",
    ["Yavaş yavaş merdivenleri çıktı.", "Çoluk çocuk hep birlikte geldiler.", "Eğri büğrü bir yoldan geçtik.", "Kitapları rafa düzgünce dizdi.", "Ağlaya ağlaya evine döndü."], 3,
    "D'de ikileme yoktur. Diğerlerinde \"yavaş yavaş, çoluk çocuk, eğri büğrü, ağlaya ağlaya\" ikilemeleri vardır.");
  q("turkce", "Sözcük türleri", 2, "Aşağıdaki cümlelerin hangisinde \"ama\" sözcüğü karşıtlık anlamı taşımamaktadır?",
    ["Çok çalıştı ama kazanamadı.", "Güzel ama pahalı bir ev aldılar.", "Gel ama hemen gel!", "Yorgundu ama yürümeye devam etti.", "Kitabı istedi ama alamadı."], 2,
    "C'deki \"ama\" pekiştirme görevindedir; söylenen emri güçlendirir. Diğerlerinde karşıt iki durum bağlanır.");
  q("turkce", "Yazım kuralları", 2, "Aşağıdaki cümlelerin hangisinde kesme işareti yanlış kullanılmıştır?",
    ["Ankara'ya yarın gideceğiz.", "Türkiye'nin başkenti Ankara'dır.", "Kitabı Ahmet'e verdim.", "Türk'ler bu topraklarda yüzyıllardır yaşıyor.", "Atatürk'ün doğum yeri Selanik'tir."], 3,
    "Özel adlara getirilen çokluk eki kesmeyle ayrılmaz: \"Türkler\" yazılmalıdır.");
  q("turkce", "Yazım kuralları", 2, "Aşağıdaki cümlelerin hangisinde büyük harflerin kullanımı yanlıştır?",
    ["Van Gölü'nde tekne turuna çıktık.", "Ağrı Dağı'na tırmandılar.", "Akdeniz Bölgesi'nde turunçgil yetişir.", "Bu yaz Karadeniz kıyılarını gezdik.", "Toplantı Pazartesi Günü yapılacak."], 4,
    "Gün adları belirli bir tarih bildirmedikçe küçük harfle yazılır; \"günü\" sözcüğü de büyük harfle başlamaz: \"pazartesi günü\".");
  q("turkce", "Cümle türleri", 2, "Aşağıdakilerden hangisi soru eki taşıdığı hâlde bilgi edinmeye yönelik değildir?",
    ["Bu kadar güzel bir günü kim evde geçirmek ister?", "Toplantı saat kaçta başlıyor?", "Kitabını nereye koydun?", "Yarın okula gelecek misin?", "Bu soruyu kim çözdü?"], 0,
    "A'da cevap beklenmez; \"kimse istemez\" anlamı vurgulanır (sözde soru). Diğerleri gerçek bilgi ister.");
  q("turkce", "Anlatım bozukluğu", 2, "Aşağıdaki cümlelerin hangisinde anlatım bozukluğu vardır?",
    ["Bu konuda sizi tebrik ediyor, başarılarınızın devamını diliyorum.", "Kardeşim kitap okumayı, annem ise bahçeyle uğraşmayı seviyor.", "Toplantıya katılan herkes görüşlerini açıkça söyledi.", "Ödevini zamanında bitiren öğrenciler sınıftan ayrılabilir.", "Gelecek yıl ünlü bir şirkette staj yapmıştım."], 4,
    "\"Gelecek yıl\" gelecek zaman bildirirken yüklem geçmiş zamanlıdır (-mıştım); zaman uyumsuzluğu vardır.");
  q("turkce", "Cümlede anlam", 1, "Aşağıdaki cümlelerin hangisinde öneri vardır?",
    ["Bu konuyu bir de uzmanına danışsan iyi olur.", "Dün akşam erkenden uyudum.", "Bu kitap çok sürükleyiciymiş.", "Toplantı yarına ertelendi.", "Keşke daha erken gelseydin."], 0,
    "A'da konuşan kişi karşısındakine bir yol gösterir. E'de dilek ve pişmanlık vardır.");
  q("turkce", "Cümlede anlam", 1, "Aşağıdaki cümlelerin hangisinde varsayım vardır?",
    ["Diyelim ki sınav ertelendi, o zaman ne yapacaksın?", "Sınav yarın sabah dokuzda başlayacak.", "Sınava hazırlanmak için erken kalktı.", "Sınavdan sonra arkadaşlarıyla buluştu.", "Sınav sorularını çok kolay buldu."], 0,
    "\"Diyelim ki\" ile gerçekleşmemiş bir durum gerçekleşmiş gibi kabul edilmiştir.");
  q("turkce", "Cümlede anlam", 1, "Aşağıdakilerden hangisi tanım cümlesidir?",
    ["Ada, dört tarafı sularla çevrili kara parçasıdır.", "Ada sabahları çok güzel görünür.", "Bu yaz adaya gitmeyi düşünüyoruz.", "Adaya gitmek için vapura bindik.", "Adadaki evlerin çoğu ahşaptı."], 0,
    "A'da \"ada\" kavramının ne olduğu açıklanmıştır; bu bir tanımdır.");

  /* ---------- TARİH (TYT) ---------- */
  q("tarih", "İlk Türk devletleri", 1, "Orhun Yazıtları hangi Türk devletinden kalmıştır?",
    ["Asya Hun Devleti", "I. Göktürk Devleti", "II. Göktürk (Kutluk) Devleti", "Uygur Devleti", "Karahanlı Devleti"], 2,
    "Orhun (Göktürk) Yazıtları, II. Göktürk Devleti döneminde Tonyukuk, Kül Tigin ve Bilge Kağan adına dikilmiştir.", F);
  q("tarih", "Türk-İslam devletleri", 1, "İslamiyet'i resmî din olarak kabul eden ilk Türk devleti hangisidir?",
    ["Gazneliler", "Karahanlılar", "Büyük Selçuklular", "Tolunoğulları", "Uygurlar"], 1,
    "Karahanlılar, Satuk Buğra Han döneminde İslamiyet'i kabul eden ilk Türk devletidir.");
  q("tarih", "Türkiye Selçukluları", 2, "Aşağıdakilerden hangisi Malazgirt Savaşı'ndan sonra Anadolu'da kurulan ilk Türk beyliklerinden biri değildir?",
    ["Saltuklular", "Danişmentliler", "Artuklular", "Karamanoğulları", "Mengücekliler"], 3,
    "Karamanoğulları, Türkiye Selçuklularının zayıflamasından sonra kurulan ikinci dönem beyliklerindendir.");
  q("tarih", "Osmanlı kuruluş", 2, "Osmanlı Devleti'nde ilk düzenli ordu (yaya ve müsellem) hangi hükümdar döneminde kurulmuştur?",
    ["Osman Bey", "Orhan Bey", "I. Murat", "Yıldırım Bayezid", "II. Murat"], 1,
    "Yaya ve müsellemler Orhan Bey döneminde kurulmuştur. Yeniçeri Ocağı ise I. Murat döneminde kurulmuştur.", F);
  q("tarih", "Osmanlı kuruluş", 2, "Devşirme sistemi ve Yeniçeri Ocağı hangi padişah döneminde oluşturulmuştur?",
    ["Orhan Bey", "I. Murat", "Yıldırım Bayezid", "Çelebi Mehmet", "II. Murat"], 1,
    "Yeniçeri Ocağı ve devşirme sistemi I. Murat döneminde oluşturulmuştur.", F);
  q("tarih", "Osmanlı duraklama", 2, "Lale Devri hangi antlaşmanın imzalanmasıyla başlamıştır?",
    ["Karlofça Antlaşması", "Pasarofça Antlaşması", "Belgrad Antlaşması", "Küçük Kaynarca Antlaşması", "Zitvatorok Antlaşması"], 1,
    "Lale Devri, 1718 Pasarofça Antlaşması ile başlayıp 1730 Patrona Halil İsyanı ile sona ermiştir.");
  q("tarih", "Osmanlı duraklama", 2, "Osmanlı Devleti'nin batıda en geniş sınırlarına ulaştığı antlaşma hangisidir?",
    ["İstanbul Antlaşması", "Bucaş Antlaşması", "Karlofça Antlaşması", "Prut Antlaşması", "Pasarofça Antlaşması"], 1,
    "1672 Bucaş Antlaşması ile Podolya alınmış ve Osmanlı batıda en geniş sınırlarına ulaşmıştır.");
  q("tarih", "Kurtuluş Savaşı", 1, "Kurtuluş Savaşı'nın gerekçesi, amacı ve yöntemi ilk kez hangi belgede belirtilmiştir?",
    ["Havza Genelgesi", "Amasya Genelgesi", "Erzurum Kongresi kararları", "Sivas Kongresi kararları", "Misak-ı Millî"], 1,
    "Amasya Genelgesi (22 Haziran 1919): vatanın bütünlüğü tehlikededir (gerekçe), milletin bağımsızlığını yine milletin azmi kurtaracaktır (amaç ve yöntem).");
  q("tarih", "Kurtuluş Savaşı", 2, "Manda ve himayenin ilk kez reddedildiği toplantı hangisidir?",
    ["Balıkesir Kongresi", "Erzurum Kongresi", "Sivas Kongresi", "Amasya Görüşmeleri", "Alaşehir Kongresi"], 1,
    "\"Manda ve himaye kabul olunamaz\" kararı ilk kez Erzurum Kongresi'nde alınmıştır.");
  q("tarih", "Kurtuluş Savaşı", 1, "Sakarya Meydan Muharebesi'nin kazanılmasından sonra TBMM, Mustafa Kemal Paşa'ya hangi unvanı vermiştir?",
    ["Başkomutanlık", "Gazilik ve mareşallik", "Atatürk soyadı", "Cumhurbaşkanlığı", "Ordu müfettişliği"], 1,
    "Sakarya zaferinin ardından TBMM, Mustafa Kemal'e mareşal rütbesi ve gazi unvanını vermiştir.");
  q("tarih", "Kurtuluş Savaşı", 2, "Başkomutanlık Kanunu hangi muharebeden önce çıkarılmıştır?",
    ["I. İnönü Muharebesi", "II. İnönü Muharebesi", "Sakarya Meydan Muharebesi", "Büyük Taarruz", "Kütahya-Eskişehir Muharebeleri"], 2,
    "Kütahya-Eskişehir yenilgisinin ardından 5 Ağustos 1921'de çıkarılan Başkomutanlık Kanunu, Sakarya Meydan Muharebesi'nden önceye denk gelir.");
  q("tarih", "Kurtuluş Savaşı", 1, "Doğu Trakya, İstanbul ve Boğazların savaş yapılmadan kurtarıldığı antlaşma hangisidir?",
    ["Lozan Barış Antlaşması", "Mudanya Ateşkes Antlaşması", "Ankara Antlaşması", "Moskova Antlaşması", "Gümrü Antlaşması"], 1,
    "11 Ekim 1922'de imzalanan Mudanya Ateşkes Antlaşması ile bu bölgeler savaşsız olarak kazanılmıştır.");
  q("tarih", "Türk-İslam devletleri", 2, "İlk Türk-İslam devletlerinde ülkenin hanedanın ortak malı sayılmasının en önemli sonucu hangisidir?",
    ["Taht kavgalarının çıkması ve devletin kısa sürede parçalanması", "Ticaretin gelişmesi", "Yazının yaygınlaşması", "Ordunun güçlenmesi", "Halkın vergiden muaf tutulması"], 0,
    "Her hanedan üyesi tahtta hak sahibi sayıldığı için taht kavgaları yaşanmış, devletler kısa sürede bölünmüştür.");

  /* ---------- COĞRAFYA (TYT) ---------- */
  q("cografya", "İklim ve bitki örtüsü", 1, "Akdeniz ikliminin görüldüğü alanlarda yaygın olan doğal bitki örtüsü hangisidir?",
    ["Bozkır", "Maki", "Tundra", "Savan", "Tayga"], 1,
    "Akdeniz ikliminde yazlar kurak, kışlar ılık ve yağışlıdır; doğal bitki örtüsü makidir.");
  q("cografya", "Türkiye'nin iklimi", 2, "Karadeniz kıyılarında her mevsim yağış görülmesinin temel nedeni aşağıdakilerden hangisidir?",
    ["Nemli hava kütlelerinin kıyıya paralel uzanan dağlara çarparak yükselmesi", "Bölgenin Ekvator'a yakın olması", "Denizin derin olması", "Kıyıların girintili çıkıntılı olması", "Bölgede sanayinin gelişmiş olması"], 0,
    "Denizden gelen nemli hava, kıyıya paralel dağlar boyunca yükselip soğur ve yamaç (orografik) yağışları oluşur.");
  q("cografya", "Dünya'nın şekli ve hareketleri", 2, "Aşağıdakilerden hangisi Dünya'nın Güneş etrafındaki yıllık hareketinin sonucu değildir?",
    ["Mevsimlerin oluşması", "Gece ve gündüz sürelerinin yıl boyunca değişmesi", "Gece ile gündüzün birbirini izlemesi", "Güneş ışınlarının geliş açısının yıl içinde değişmesi", "Dönencelerin ve kutup dairelerinin oluşması"], 2,
    "Gece ile gündüzün birbirini izlemesi, Dünya'nın kendi ekseni etrafındaki dönüşünün sonucudur.");
  q("cografya", "Dünya'nın şekli ve hareketleri", 1, "21 Haziran tarihinde aşağıdakilerden hangisi gerçekleşir?",
    ["Kuzey Yarım Küre'de yılın en uzun gündüzü yaşanır.", "Güneş ışınları Ekvator'a dik gelir.", "Gece ve gündüz bütün yerlerde eşit olur.", "Güney Yarım Küre'de yaz mevsimi başlar.", "Güneş ışınları Oğlak Dönencesi'ne dik gelir."], 0,
    "21 Haziran'da Güneş ışınları Yengeç Dönencesi'ne dik gelir; Kuzey Yarım Küre'de en uzun gündüz yaşanır.");
  q("cografya", "Türkiye'nin fiziki coğrafyası", 1, "Tamamı Türkiye sınırları içinde kalan en uzun akarsu hangisidir?",
    ["Fırat", "Kızılırmak", "Sakarya", "Yeşilırmak", "Dicle"], 1,
    "Kızılırmak, kaynağından denize kadar tamamı Türkiye'de bulunan en uzun akarsudur. Fırat daha uzundur ama sınırlarımızın dışına çıkar.");
  q("cografya", "Nüfus", 1, "Türkiye'de aritmetik nüfus yoğunluğunun en az olduğu coğrafi bölge hangisidir?",
    ["Marmara", "Ege", "Doğu Anadolu", "Akdeniz", "Karadeniz"], 2,
    "Engebeli yüzey, sert iklim ve sınırlı ekonomik olanaklar nedeniyle nüfus yoğunluğu en az bölge Doğu Anadolu'dur.");
  q("cografya", "Harita bilgisi", 1, "Haritada ölçek büyüdükçe aşağıdakilerden hangisi artar?",
    ["Gösterilen alanın genişliği", "Ayrıntı", "Ölçek paydası", "Genelleştirme", "Bozulma"], 1,
    "Büyük ölçekli haritalar daha dar bir alanı daha çok ayrıntıyla gösterir; ölçek paydası küçüktür.");
  q("cografya", "İç ve dış kuvvetler", 1, "Aşağıdaki yer şekillerinden hangisi rüzgâr aşındırması ve biriktirmesiyle oluşur?",
    ["Kanyon vadi", "Kumul", "Moren", "Lapya", "Delta"], 1,
    "Kumul, rüzgârın taşıdığı kumları biriktirmesiyle oluşur. Kanyon ve delta akarsu, moren buzul, lapya karst şeklidir.");
  q("cografya", "Dünya'nın şekli ve hareketleri", 1, "Dünya'nın her yerinde gece ve gündüz sürelerinin eşit olduğu tarihler hangileridir?",
    ["21 Haziran ve 21 Aralık", "21 Mart ve 23 Eylül", "1 Ocak ve 1 Temmuz", "21 Mart ve 21 Haziran", "23 Eylül ve 21 Aralık"], 1,
    "Ekinoks tarihlerinde (21 Mart ve 23 Eylül) Güneş ışınları Ekvator'a dik gelir ve her yerde gece-gündüz eşittir.");
  q("cografya", "Göç", 1, "1960'lı yıllarda Türkiye'den Almanya'ya çalışmak amacıyla yapılan göç hangi türdendir?",
    ["Beyin göçü", "İşçi (ekonomik) göçü", "Nüfus mübadelesi", "Mevsimlik göç", "Zorunlu göç"], 1,
    "Bu göç, iş bulma amacıyla yapılan ekonomik kökenli bir dış göçtür.");

  /* ---------- FELSEFE ---------- */
  q("felsefe", "Varlık felsefesi", 1, "Varlık felsefesinin (ontoloji) temel sorusu aşağıdakilerden hangisidir?",
    ["Varlık var mıdır, varsa nedir?", "Doğru bilgi mümkün müdür?", "İyi ve kötünün ölçütü nedir?", "Güzel nedir?", "En iyi devlet düzeni hangisidir?"], 0,
    "Ontoloji varlığın var olup olmadığını ve ne olduğunu sorgular.");
  q("felsefe", "Ahlak felsefesi", 1, "\"En yüksek iyi hazdır.\" görüşünü savunan ahlak anlayışı hangisidir?",
    ["Faydacılık", "Hazcılık (hedonizm)", "Ödev ahlakı", "Erdem etiği", "Sezgicilik"], 1,
    "Hazcılığa göre insanın en yüksek amacı haz elde etmek, acıdan kaçınmaktır (Aristippos, Epikuros).");
  q("felsefe", "Siyaset felsefesi", 2, "Toplum sözleşmesi görüşünü \"Leviathan\" adlı eserinde mutlak bir egemen gücü savunarak ortaya koyan düşünür kimdir?",
    ["Thomas Hobbes", "John Locke", "J. J. Rousseau", "Montesquieu", "Karl Marx"], 0,
    "Hobbes'a göre doğa durumunda insan insanın kurdudur; düzen için güç mutlak bir egemene devredilmelidir.");
  q("felsefe", "Bilim felsefesi", 2, "Bilimsel bir önermenin ölçütü olarak \"yanlışlanabilirlik\" ilkesini öne süren düşünür kimdir?",
    ["Thomas Kuhn", "Karl Popper", "Auguste Comte", "Francis Bacon", "Rudolf Carnap"], 1,
    "Popper'a göre bilimsel bir kuram, deneyle yanlışlanabilecek biçimde kurulmalıdır.");
  q("felsefe", "Bilim felsefesi", 2, "Bilimin \"paradigma\" değişimleriyle, yani bilimsel devrimlerle ilerlediğini savunan düşünür kimdir?",
    ["Thomas Kuhn", "Karl Popper", "John Stuart Mill", "René Descartes", "David Hume"], 0,
    "Kuhn, \"Bilimsel Devrimlerin Yapısı\" adlı eserinde bilimin paradigma değişimleriyle ilerlediğini ileri sürer.");
  q("felsefe", "Din felsefesi", 2, "Tanrı'nın varlığını kabul edip vahyi ve peygamberliği reddeden görüş hangisidir?",
    ["Teizm", "Deizm", "Panteizm", "Ateizm", "Agnostisizm"], 1,
    "Deizme göre Tanrı evreni yaratmış ama işleyişine karışmaz; vahiy ve peygamberlik kabul edilmez.");
  q("felsefe", "Sanat felsefesi", 2, "\"Estetik\" terimini felsefi bir disiplinin adı olarak ilk kullanan düşünür kimdir?",
    ["Immanuel Kant", "A. G. Baumgarten", "Hegel", "Platon", "Benedetto Croce"], 1,
    "Alman düşünür Baumgarten, 18. yüzyılda estetiği ayrı bir felsefe disiplini olarak adlandırmıştır.");

  /* ---------- DİN KÜLTÜRÜ ---------- */
  q("din", "Hz. Muhammed'in hayatı", 1, "Hz. Muhammed'e ilk vahyin geldiği yer neresidir?",
    ["Sevr Mağarası", "Hira Mağarası", "Kâbe", "Mescid-i Nebevi", "Arafat Dağı"], 1,
    "İlk vahiy, 610 yılında Hira Mağarası'nda Alak suresinin ilk ayetleriyle gelmiştir. Sevr, hicret sırasında saklanılan mağaradır.");
  q("din", "Kur'an-ı Kerim", 2, "Kur'an-ı Kerim hangi halife döneminde çoğaltılarak İslam merkezlerine gönderilmiştir?",
    ["Hz. Ebubekir", "Hz. Ömer", "Hz. Osman", "Hz. Ali", "Muaviye"], 2,
    "Kur'an, Hz. Ebubekir döneminde kitap hâlinde toplanmış; Hz. Osman döneminde çoğaltılarak merkezlere gönderilmiştir.", F);
  q("din", "İbadetler", 1, "Zekât vermekle yükümlü olmak için sahip olunması gereken en az zenginlik ölçüsüne ne ad verilir?",
    ["Fitre", "Nisap", "Sadaka", "Öşür", "Fidye"], 1,
    "Nisap, zekât ve fitre gibi malî yükümlülükler için belirlenmiş asgari zenginlik ölçüsüdür.");
  q("din", "İbadetler", 1, "Hac ibadeti hangi ayda yapılır?",
    ["Ramazan", "Muharrem", "Zilhicce", "Recep", "Şaban"], 2,
    "Hac, Hicri takvimin son ayı olan Zilhicce'de yapılır.");
  q("din", "Peygamberlik", 1, "Peygamberlerin günah işlememesi, her türlü kötülükten korunmuş olması hangi sıfatla ifade edilir?",
    ["Sıdk", "Emanet", "Fetanet", "İsmet", "Tebliğ"], 3,
    "İsmet, peygamberlerin günahtan korunmuş olması demektir.");
  q("din", "Ahiret inancı", 2, "Ahirette insanların hesap vermek üzere bir araya toplanmasına ne ad verilir?",
    ["Mizan", "Haşir", "Sırat", "Berzah", "Ba's"], 1,
    "Haşir, yeniden diriltilen insanların hesap için toplanmasıdır. Ba's dirilme, mizan amellerin tartılması, berzah kabir hayatıdır.");

  /* ---------- MATEMATİK · sayısal mantık ---------- */
  q("mat", "Problemler", 2, "Bir kutudaki kırmızı, mavi ve yeşil bilyelerin toplamı 36'dır. Kırmızı bilyeler mavilerin 2 katı, yeşil bilyeler kırmızılardan 4 eksiktir. Kutuda kaç mavi bilye vardır?",
    ["6", "7", "8", "9", "10"], 2,
    "Mavi m olsun: kırmızı 2m, yeşil 2m − 4. m + 2m + 2m − 4 = 36 → 5m = 40 → m = 8.");
  q("mat", "Sayısal mantık", 2, "Ali, Berk, Cem, Deniz ve Ege bir sıraya yan yana oturuyor. Ali 1. sırada, Berk tam ortada oturuyor. Ege en sonda değildir; Cem ile Deniz yan yana oturuyor. Buna göre 2. sırada kim oturur?",
    ["Ali", "Berk", "Cem", "Deniz", "Ege"], 4,
    "Boş yerler 2, 4 ve 5'tir. Cem ile Deniz yan yana olacağından 4 ve 5'e oturur. Ege 2. sıraya kalır.", F);
  q("mat", "Problemler", 2, "Bir saat her 3 saatte 6 dakika geri kalıyor. Saat 12.00'de doğru ayarlanırsa aynı gün gerçek saat 18.00 olduğunda bu saat kaçı gösterir?",
    ["17.42", "17.48", "17.54", "18.06", "18.12"], 1,
    "6 saatte 2 · 6 = 12 dakika geri kalır: 18.00 − 12 dk = 17.48.", F);
  q("mat", "Kümeler", 2, "40 kişilik bir sınıfta 25 öğrenci İngilizce, 18 öğrenci Almanca biliyor; 5 öğrenci bu dillerin hiçbirini bilmiyor. Her iki dili de bilen kaç öğrenci vardır?",
    ["3", "5", "8", "10", "13"], 2,
    "En az bir dil bilen 40 − 5 = 35 kişidir. 25 + 18 − x = 35 → x = 8.");
  q("mat", "Veri analizi", 1, "Bir kırtasiye pazartesi 40, salı 55, çarşamba 35, perşembe 60 ve cuma 50 defter satmıştır. Bu beş günde günlük ortalama satış kaçtır?",
    ["45", "46", "48", "50", "52"], 2,
    "Toplam 40 + 55 + 35 + 60 + 50 = 240. Ortalama 240 ÷ 5 = 48.");
  q("mat", "Problemler", 1, "Her basamağın yüksekliği 18 cm olan bir merdivenle 2,7 m yüksekliğe çıkmak için kaç basamak çıkılmalıdır?",
    ["12", "14", "15", "16", "18"], 2,
    "2,7 m = 270 cm. 270 ÷ 18 = 15 basamak.");

  /* ---------- GEOMETRİ ---------- */
  q("geo", "İkizkenar üçgen", 1, "ABC üçgeninde |AB| = |AC| ve m(A) = 40° ise m(B) kaç derecedir?",
    ["40", "50", "60", "70", "80"], 3,
    "İkizkenar üçgende taban açıları eşittir: (180 − 40) ÷ 2 = 70°.");
  q("geo", "Çember ve daire", 1, "Çevresi 24π cm olan bir dairenin alanı kaç cm²'dir?",
    ["72π", "96π", "144π", "288π", "576π"], 2,
    "2πr = 24π → r = 12. Alan πr² = 144π cm².", F);
  q("geo", "Dörtgenler", 1, "Bir kenarı 6 cm olan karenin köşegen uzunluğu kaç cm'dir?",
    ["6", "6√2", "6√3", "12", "36"], 1,
    "Karenin köşegeni a√2'dir: 6√2 cm.", F);

  /* ---------- FİZİK (TYT) ---------- */
  q("fizik", "Optik", 1, "Işığın bir ortamdan başka bir ortama geçerken doğrultu değiştirmesinin (kırılma) temel nedeni nedir?",
    ["Işığın farklı ortamlarda farklı hızlarla yayılması", "Işığın renginin değişmesi", "Işığın enerjisinin sıfırlanması", "Ortamların sıcaklığının eşit olması", "Işığın yansıması"], 0,
    "Kırılma, ışığın iki ortamda farklı hızlarla yayılmasından kaynaklanır.");
  q("fizik", "Optik", 1, "Gökkuşağının oluşmasında asıl rol oynayan olay hangisidir?",
    ["Işığın yalnızca yansıması", "Işığın su damlalarında kırılarak renklere ayrılması", "Işığın soğurulması", "Işığın kutuplanması", "Sesin yankılanması"], 1,
    "Beyaz ışık yağmur damlalarına girip çıkarken kırılır ve renklerine ayrılır (dağılma); damla içinde yansıma da olur.");
  q("fizik", "Basınç", 1, "SI birim sisteminde basıncın birimi aşağıdakilerden hangisidir?",
    ["Newton", "Joule", "Pascal", "Watt", "Kelvin"], 2,
    "Basınç = kuvvet / yüzey alanı; birimi N/m² yani pascaldır.");
  q("fizik", "Isı ve sıcaklık", 1, "Aşağıdaki maddelerden hangisi ısıyı en iyi iletir?",
    ["Hava", "Su", "Bakır", "Ahşap", "Plastik"], 2,
    "Metaller serbest elektronları sayesinde ısıyı en iyi ileten maddelerdir.");
  q("fizik", "Enerji", 1, "Bir cismin hızı 2 katına çıkarılırsa kinetik enerjisi kaç katına çıkar?",
    ["2", "3", "4", "6", "8"], 2,
    "Ek = ½mv²; hız 2 katına çıkınca enerji 2² = 4 katına çıkar.");
  q("fizik", "Enerji", 2, "Sürtünmesiz ortamda h yüksekliğinden serbest bırakılan m kütleli cismin yere çarptığı andaki kinetik enerjisi nedir?",
    ["0", "mgh/2", "mgh", "2mgh", "mg"], 2,
    "Enerji korunur; başlangıçtaki potansiyel enerji mgh tamamen kinetik enerjiye dönüşür.", F);
  q("fizik", "Elektrik", 1, "İdeal bir üretece paralel bağlı iki özdeş lambadan biri sökülürse diğer lamba için ne söylenebilir?",
    ["Söner.", "Işık şiddeti değişmeden yanmaya devam eder.", "Işık şiddeti iki katına çıkar.", "Işık şiddeti yarıya iner.", "Patlar."], 1,
    "Paralel kollar birbirinden bağımsızdır; diğer lambanın uçlarındaki gerilim değişmez, aynı parlaklıkta yanar.");

  /* ---------- KİMYA (TYT) ---------- */
  q("kimya", "Kimyasal türler arası etkileşim", 2, "Aşağıdakilerden hangisi güçlü etkileşim (kimyasal bağ) değildir?",
    ["İyonik bağ", "Kovalent bağ", "Metalik bağ", "Hidrojen bağı", "Polar kovalent bağ"], 3,
    "Hidrojen bağı moleküller arası zayıf etkileşimdir. Diğerleri atomlar arası güçlü etkileşimlerdir.");
  q("kimya", "Kimya ve çevre", 1, "Asit yağmurlarına yol açan başlıca gazlar hangileridir?",
    ["O₂ ve N₂", "SO₂ ve azot oksitler", "He ve Ne", "H₂ ve O₂", "CH₄ ve H₂"], 1,
    "Kükürt dioksit ve azot oksitler sudaki nemle tepkimeye girerek sülfürik ve nitrik asit oluşturur.");
  q("kimya", "Atom modelleri", 1, "Atomun kütlesinin çok küçük ve pozitif yüklü bir çekirdekte toplandığını ortaya koyan deney hangisidir?",
    ["Katot ışınları deneyi", "Altın levha (alfa saçılması) deneyi", "Yağ damlası deneyi", "Fotoelektrik deneyi", "Elektroliz deneyi"], 1,
    "Rutherford'un altın levha deneyinde alfa taneciklerinin çoğu levhadan geçmiş, çok azı geri sapmıştır; bu, çekirdeğin varlığını gösterir.");
  q("kimya", "Periyodik sistem", 1, "Modern periyodik sistemde elementler hangi özelliklerine göre sıralanmıştır?",
    ["Kütle numarası", "Atom numarası", "Nötron sayısı", "Yoğunluk", "Erime noktası"], 1,
    "Moseley'den sonra elementler artan atom numarasına göre sıralanmıştır.");
  q("kimya", "Periyodik sistem", 1, "Soy gazlar periyodik sistemin hangi grubunda yer alır?",
    ["1A", "2A", "7A", "8A", "1B"], 3,
    "Soy gazlar 8A (18.) grubundadır; değerlik katmanları tam dolu olduğu için kararlıdır.", F);
  q("kimya", "Fiziksel ve kimyasal değişim", 1, "Aşağıdaki olaylardan hangisi endotermiktir (ısı alarak gerçekleşir)?",
    ["Buzun erimesi", "Suyun donması", "Kömürün yanması", "Su buharının yoğuşması", "Asit ile bazın nötrleşmesi"], 0,
    "Erime için dışarıdan ısı alınması gerekir. Donma, yoğuşma, yanma ve nötrleşme ısı verir.");

  /* ---------- BİYOLOJİ (TYT) ---------- */
  q("biyoloji", "Dolaşım sistemi", 1, "Kanın pıhtılaşmasında görev alan kan hücresi hangisidir?",
    ["Alyuvar", "Akyuvar", "Trombosit (kan pulcuğu)", "Nöron", "Plazma"], 2,
    "Trombositler damar hasarında pıhtılaşma sürecini başlatır.");
  q("biyoloji", "Dolaşım sistemi", 1, "Alyuvarlarda bulunan ve oksijen taşıyan protein hangisidir?",
    ["İnsülin", "Hemoglobin", "Keratin", "Pepsin", "Kolajen"], 1,
    "Hemoglobin, yapısındaki demir sayesinde oksijene bağlanır.");
  q("biyoloji", "Sindirim sistemi", 1, "Kimyasal sindirimin ilk başladığı yer neresidir?",
    ["Ağız", "Mide", "İnce bağırsak", "Kalın bağırsak", "Yemek borusu"], 0,
    "Ağızda tükürükteki amilaz enzimi nişastanın kimyasal sindirimini başlatır.");
  q("biyoloji", "Sindirim sistemi", 1, "Proteinlerin kimyasal sindirimi hangi organda başlar?",
    ["Ağız", "Mide", "İnce bağırsak", "Karaciğer", "Kalın bağırsak"], 1,
    "Midede pepsin enzimi proteinlerin kimyasal sindirimini başlatır.");
  q("biyoloji", "Sindirim sistemi", 2, "Safra sıvısıyla ilgili aşağıdakilerden hangisi doğrudur?",
    ["Yağları küçük damlacıklara ayırır, enzim içermez.", "Proteinleri amino asitlere parçalar.", "Pankreasta üretilir.", "Nişastayı sindirir.", "Midede depolanır."], 0,
    "Karaciğerde üretilip safra kesesinde depolanan safra, yağları fiziksel olarak parçalar (emülsiyon); enzim değildir.");
  q("biyoloji", "Dolaşım sistemi", 1, "Oksijenli kanı vücuda pompalayan kalp bölümü hangisidir?",
    ["Sağ kulakçık", "Sağ karıncık", "Sol kulakçık", "Sol karıncık", "Aort"], 3,
    "Sol karıncık oksijenli kanı aort yoluyla vücuda pompalar; duvarı en kalın bölümdür.", F);
  q("biyoloji", "Bağışıklık", 2, "Aşı ile kazanılan bağışıklık hangi türdendir?",
    ["Doğal pasif bağışıklık", "Yapay aktif bağışıklık", "Yapay pasif bağışıklık", "Doğuştan bağışıklık", "Kalıtsal bağışıklık"], 1,
    "Aşıyla vücut zayıflatılmış ya da öldürülmüş antijenle karşılaşır ve antikoru kendisi üretir: yapay aktif bağışıklık.");
  q("biyoloji", "Bitkiler", 1, "Bitkilerde suyun yapraklardan su buharı hâlinde atılmasına ne ad verilir?",
    ["Fotosentez", "Terleme (transpirasyon)", "Gutasyon", "Solunum", "Osmoz"], 1,
    "Terleme, suyun gözeneklerden buhar hâlinde atılmasıdır. Gutasyon ise suyun damla hâlinde atılmasıdır.");
  q("biyoloji", "Canlıların sınıflandırılması", 1, "Canlıların sınıflandırılmasında kullanılan en küçük birim hangisidir?",
    ["Alem", "Şube", "Takım", "Cins", "Tür"], 4,
    "Tür, birbiriyle çiftleşip verimli döller verebilen bireylerden oluşan en küçük sınıflandırma birimidir.", F);
  q("biyoloji", "Canlıların sınıflandırılması", 1, "Mantarlarla ilgili aşağıdakilerden hangisi yanlıştır?",
    ["Ökaryot hücre yapısına sahiptir.", "Fotosentez yaparak besin üretir.", "Bazıları ayrıştırıcıdır.", "Hücre duvarında kitin bulunur.", "Bazı türleri tek hücrelidir."], 1,
    "Mantarlar klorofil taşımaz, fotosentez yapamaz; heterotroftur.");
  q("biyoloji", "Canlıların sınıflandırılması", 1, "Virüslerle ilgili aşağıdakilerden hangisi doğrudur?",
    ["Kendi metabolizmaları vardır.", "Yalnızca canlı bir hücre içinde çoğalabilirler.", "Ribozomları bulunur.", "Bölünerek ürerler.", "Hücre duvarları vardır."], 1,
    "Virüsler hücresel yapıda değildir; çoğalmak için konak hücrenin enzim ve ribozomlarını kullanır.");
  q("biyoloji", "Ekosistem", 1, "Ekosistemde ayrıştırıcıların temel görevi nedir?",
    ["Ölü organizmaları parçalayarak inorganik maddeleri toprağa geri kazandırmak", "Fotosentezle besin üretmek", "Otçulları avlamak", "Oksijen üretmek", "Enerjiyi yok etmek"], 0,
    "Bakteri ve mantarlar ölü organik maddeyi ayrıştırarak madde döngüsünü tamamlar.");

  /* ---------- AYT MATEMATİK ---------- */
  q("amat", "Limit", 1, "lim_{x→∞} (3x² + 1) / (x² − 2) limitinin değeri kaçtır?",
    ["0", "1", "3", "−1/2", "∞"], 2,
    "Pay ve paydanın dereceleri eşittir; limit en büyük dereceli terimlerin katsayıları oranıdır: 3/1 = 3.", F);
  q("amat", "İntegral", 1, "∫ 2x dx belirsiz integrali aşağıdakilerden hangisidir?",
    ["x² + c", "2x² + c", "x + c", "2 + c", "x²/2 + c"], 0,
    "x² ifadesinin türevi 2x olduğundan ∫ 2x dx = x² + c.", F);
  q("amat", "Türev", 1, "f(x) = e^{2x} olduğuna göre f′(0) kaçtır?",
    ["0", "1", "2", "e", "2e"], 2,
    "f′(x) = 2e^{2x}; f′(0) = 2 · e⁰ = 2.", F);
  q("amat", "Logaritma", 2, "log₂(log₃ 81) ifadesinin değeri kaçtır?",
    ["1", "2", "3", "4", "8"], 1,
    "log₃ 81 = 4 olduğundan log₂ 4 = 2.");
  q("amat", "Trigonometri", 1, "sin 120° değeri kaçtır?",
    ["1/2", "√3/2", "−1/2", "−√3/2", "√2/2"], 1,
    "sin 120° = sin(180° − 60°) = sin 60° = √3/2.", F);
  q("amat", "Eşitsizlikler", 2, "(x − 1)(x + 2) > 0 eşitsizliğinin çözüm kümesi aşağıdakilerden hangisidir?",
    ["x < −2 veya x > 1", "−2 < x < 1", "x > 1", "x < −2", "x > −2"], 0,
    "Kökler −2 ve 1'dir. Başkatsayı pozitif olduğundan ifade köklerin dışında pozitiftir.", F);

  /* ---------- AYT FİZİK ---------- */
  q("afizik", "Atom fiziği", 1, "Atom çekirdeğinde proton ve nötronları bir arada tutan kuvvet hangisidir?",
    ["Kütle çekim kuvveti", "Elektromanyetik kuvvet", "Güçlü nükleer kuvvet", "Zayıf nükleer kuvvet", "Sürtünme kuvveti"], 2,
    "Güçlü nükleer kuvvet, protonlar arasındaki elektriksel itmeyi yenerek çekirdeği bir arada tutar.");
  q("afizik", "Dalga mekaniği", 1, "Dalgaların bir engelin kenarından ya da dar bir aralıktan geçerken bükülerek yayılmasına ne ad verilir?",
    ["Yansıma", "Kırılma", "Kırınım", "Girişim", "Soğurulma"], 2,
    "Kırınım, dalgaların engel kenarında ya da yarıkta yön değiştirerek yayılmasıdır.");
  q("afizik", "Modern fizik", 2, "Kara cisim ışımasını açıklamak için enerjinin belirli paketler (kuantum) hâlinde yayıldığını öne süren bilim insanı kimdir?",
    ["Max Planck", "Albert Einstein", "Niels Bohr", "Isaac Newton", "Ernest Rutherford"], 0,
    "Planck, 1900'de enerjinin E = hf büyüklüğündeki paketlerle yayıldığını öne sürmüştür.");
  q("afizik", "Elektrik", 1, "Aralarındaki uzaklık 2 katına çıkarılan iki noktasal yük arasındaki elektriksel kuvvet ilk kuvvetin kaç katı olur?",
    ["1/4", "1/2", "1", "2", "4"], 0,
    "Coulomb yasasına göre kuvvet uzaklığın karesiyle ters orantılıdır: 1/2² = 1/4.", F);

  /* ---------- AYT KİMYA ---------- */
  q("akimya", "Tepkime hızı", 2, "Aşağıdakilerden hangisi bir tepkimenin ileri yöndeki hızını artırmaz?",
    ["Sıcaklığı artırmak", "Katalizör eklemek", "Katının temas yüzeyini artırmak", "Girenlerin derişimini artırmak", "Ürünlerin derişimini artırmak"], 4,
    "Ürün derişimini artırmak ileri tepkimenin hızını artırmaz. Diğerleri etkin çarpışma sayısını artırır.");
  q("akimya", "Organik kimya", 1, "Fonksiyonel grubu –OH olan organik bileşik sınıfı hangisidir?",
    ["Alkol", "Aldehit", "Keton", "Karboksilik asit", "Ester"], 0,
    "Alkoller –OH grubu taşır. Karboksilik asitlerde –COOH, aldehitlerde –CHO grubu bulunur.");
  q("akimya", "Organik kimya", 1, "Karboksilik asitlerin fonksiyonel grubu hangisidir?",
    ["–OH", "–CHO", "–COOH", "–NH₂", "–O–"], 2,
    "Karboksil grubu (–COOH), karboksilik asitlerin ayırt edici grubudur.", F);
  q("akimya", "Organik kimya", 1, "Aromatik bileşiklerin temelini oluşturan altı karbonlu halkalı yapı hangisidir?",
    ["Siklohekzan", "Benzen", "Hekzan", "Etilen", "Asetilen"], 1,
    "Benzen (C₆H₆), aromatik bileşiklerin temel halkasıdır.");
  q("akimya", "Asit-baz dengesi", 1, "25 °C'de pH değeri 3 olan bir sulu çözelti için aşağıdakilerden hangisi doğrudur?",
    ["[H⁺] = 10⁻³ M olup çözelti asidiktir.", "[H⁺] = 10³ M'dir.", "Çözelti baziktir.", "[OH⁻] = 10⁻³ M'dir.", "Çözelti nötrdür."], 0,
    "pH = 3 → [H⁺] = 10⁻³ M; pH 7'den küçük olduğundan çözelti asidiktir. [OH⁻] = 10⁻¹¹ M'dir.");

  /* ---------- AYT BİYOLOJİ ---------- */
  q("abiyoloji", "Sinir sistemi", 1, "Bir nörondan diğerine uyartının iletildiği bağlantı bölgesine ne ad verilir?",
    ["Akson", "Dendrit", "Sinaps", "Miyelin", "Ranvier boğumu"], 2,
    "Sinapslarda uyartı kimyasal ileticilerle (nörotransmitter) bir sonraki hücreye aktarılır.");
  q("abiyoloji", "Sinir sistemi", 1, "Vücudun dengesini sağlayan ve istemli hareketleri düzenleyen beyin bölümü hangisidir?",
    ["Beyincik", "Omurilik soğanı", "Hipotalamus", "Talamus", "Ara beyin"], 0,
    "Beyincik, kas hareketlerinin uyumunu ve vücut dengesini sağlar.");
  q("abiyoloji", "Kalıtım", 2, "Renk körlüğü X kromozomuna bağlı çekinik bir özelliktir. Taşıyıcı bir anne ile renkleri normal gören bir babanın kız çocuklarında renk körlüğü görülme olasılığı kaçtır?",
    ["0", "1/4", "1/2", "3/4", "1"], 0,
    "Kızlar babadan her zaman normal X alır; bu nedenle en fazla taşıyıcı olabilirler, renk körü olamazlar.", F);
  q("abiyoloji", "Fotosentez", 1, "Fotosentezin ışığa bağımlı tepkimeleri kloroplastın hangi bölümünde gerçekleşir?",
    ["Stroma", "Tilakoit zarı", "Mitokondri matriksi", "Sitoplazma", "Çekirdek"], 1,
    "Klorofilin bulunduğu tilakoit zarlarında ışık enerjisi ATP ve NADPH'ye dönüştürülür.");
  q("abiyoloji", "Hücresel solunum", 1, "Oksijenli solunumda Krebs döngüsü hücrenin hangi bölümünde gerçekleşir?",
    ["Sitoplazma", "Mitokondri matriksi", "Kloroplast", "Ribozom", "Golgi cisimciği"], 1,
    "Glikoliz sitoplazmada, Krebs döngüsü mitokondri matriksinde gerçekleşir.");
  q("abiyoloji", "Bitki biyolojisi", 2, "Bitkilerde gövde ve kökün enine büyümesini (kalınlaşmasını) sağlayan doku hangisidir?",
    ["Uç meristem", "Kambiyum", "Epidermis", "Ksilem", "Parankima"], 1,
    "Kambiyum yan meristemdir; ikincil büyümeyle bitkinin kalınlaşmasını sağlar.");
  q("abiyoloji", "Evrim", 1, "Doğal seçilim yoluyla evrim kuramını ortaya koyan bilim insanı kimdir?",
    ["Gregor Mendel", "Charles Darwin", "Louis Pasteur", "Robert Hooke", "Jean-Baptiste Lamarck"], 1,
    "Darwin, 1859'da yayımlanan \"Türlerin Kökeni\" adlı eserinde doğal seçilim kuramını açıklamıştır.");

  /* ---------- EDEBİYAT ---------- */
  q("edebiyat", "Cumhuriyet dönemi halk şiiri", 1, "Âşık Veysel hangi şiir geleneğinin Cumhuriyet dönemindeki temsilcisidir?",
    ["Divan şiiri", "Âşık (halk) şiiri", "Tekke şiiri", "Serbest şiir", "Garip şiiri"], 1,
    "Âşık Veysel saz eşliğinde hece ölçüsüyle şiir söyleyen âşık geleneğinin temsilcisidir.");
  q("edebiyat", "Divan edebiyatı", 2, "Gazel nazım şekliyle ilgili aşağıdakilerden hangisi yanlıştır?",
    ["Genellikle aşk, şarap ve güzellik konularını işler.", "Beyitlerle yazılır.", "İlk beytine matla, son beytine makta denir.", "Genellikle 5-15 beyitten oluşur.", "Dörtlüklerle yazılan bir halk şiiri biçimidir."], 4,
    "Gazel divan şiirine aittir ve beyitlerle yazılır; dörtlükle kurulmaz.");
  q("edebiyat", "Halk edebiyatı", 1, "Mani ile ilgili aşağıdakilerden hangisi doğrudur?",
    ["Genellikle 7 heceli, tek dörtlükten oluşan anonim bir türdür.", "Aruz ölçüsüyle yazılır.", "Divan şairlerinin kullandığı bir nazım şeklidir.", "Beyitlerle yazılır.", "Yazarı her zaman bellidir."], 0,
    "Mani, anonim halk edebiyatının çoğunlukla 7 heceli, aaxa uyaklı tek dörtlükten oluşan türüdür.");
  q("edebiyat", "Tanzimat dönemi", 2, "Tanzimat birinci dönem sanatçılarının ortak özelliği aşağıdakilerden hangisidir?",
    ["Sanatı toplumu bilinçlendirmenin aracı olarak görmeleri", "\"Sanat sanat içindir\" anlayışını benimsemeleri", "Yalnızca hece ölçüsünü kullanmaları", "Serbest nazmı savunmaları", "Toplumsal konulardan uzak durmaları"], 0,
    "Şinasi, Namık Kemal, Ziya Paşa gibi birinci dönem sanatçıları \"toplum için sanat\" anlayışını benimsemiştir.");
  q("edebiyat", "Servet-i Fünun", 2, "Servet-i Fünun sanatçılarıyla ilgili aşağıdakilerden hangisi doğrudur?",
    ["\"Sanat sanat içindir\" anlayışıyla ağır ve süslü bir dil kullanmışlardır.", "Sade bir Türkçeyi savunmuşlardır.", "Halk şiirini örnek almışlardır.", "Siyasi konuları sıkça işlemişlerdir.", "Hece ölçüsünü yaygınlaştırmışlardır."], 0,
    "Servet-i Fünun sanatçıları bireysel konulara yönelmiş, Arapça ve Farsça sözcüklerle ağır bir dil kullanmıştır.");
  q("edebiyat", "Millî Edebiyat", 1, "Millî Edebiyat döneminin temel ilkeleri arasında aşağıdakilerden hangisi yer alır?",
    ["Konuşulduğu gibi sade bir dil ve hece ölçüsü", "Aruz ölçüsünün tek ölçü olması", "Arapça ve Farsça tamlamaların yaygınlaşması", "Yalnızca bireysel konuların işlenmesi", "Fransız şiirinin taklit edilmesi"], 0,
    "Millî Edebiyat, sade Türkçe, hece ölçüsü ve millî konuları esas almıştır.");
  q("edebiyat", "Servet-i Fünun", 2, "Halit Ziya Uşaklıgil'in romanlarında en belirgin akım hangisidir?",
    ["Realizm", "Romantizm", "Klasisizm", "Sürrealizm", "Sembolizm"], 0,
    "Mai ve Siyah, Aşk-ı Memnu gibi romanlarında gözleme dayalı realist bir anlatım vardır.");
  q("edebiyat", "Cumhuriyet dönemi", 2, "Sait Faik Abasıyanık, hikâye türünde hangi anlayışın temsilcisidir?",
    ["Olay hikâyesi (Maupassant tarzı)", "Durum hikâyesi (Çehov tarzı)", "Fabl", "Mesnevi", "Destan"], 1,
    "Sait Faik, belirli bir olay örgüsünden çok bir anı, bir durumu ve insanı anlatan durum hikâyesinin öncülerindendir.");
  q("edebiyat", "Tiyatro", 2, "Tiyatroda bir oyuncunun sahnedeki başka bir kişiye yönelik yaptığı uzun konuşmaya ne ad verilir?",
    ["Tirat", "Monolog", "Perde", "Dekor", "Replik"], 0,
    "Tirat karşıdakine yönelik uzun konuşmadır. Monolog ise oyuncunun kendi kendine konuşmasıdır.");
  q("edebiyat", "Halk edebiyatı", 2, "Koşmanın uyak düzeni aşağıdakilerden hangisidir?",
    ["aa ba ca da", "abab cccb dddb", "aaxa", "aaaa bbbb", "abc abc"], 1,
    "Koşmada ilk dörtlük abab (ya da xaxa), sonraki dörtlükler cccb, dddb biçiminde uyaklanır. \"aa ba ca\" gazelin, \"aaxa\" rubainin düzenidir.", F);
  q("edebiyat", "Cumhuriyet dönemi", 1, "Aşağıdakilerden hangisi köy romanının temsilcilerinden biridir?",
    ["Fakir Baykurt", "Peyami Safa", "Ahmet Hamdi Tanpınar", "Halit Ziya Uşaklıgil", "Mehmet Rauf"], 0,
    "Fakir Baykurt, \"Yılanların Öcü\" gibi eserleriyle köy romanının önemli temsilcilerindendir.");
  q("edebiyat", "Cumhuriyet dönemi", 2, "Ahmet Hamdi Tanpınar'ın eserlerinde öne çıkan temel konu hangisidir?",
    ["Zaman, rüya ve medeniyet değişimi", "Köy hayatının sorunları", "Savaş kahramanlıkları", "Mizah ve hiciv", "Halk masalları"], 0,
    "Huzur ve Saatleri Ayarlama Enstitüsü gibi eserlerinde zaman kavramı, Doğu-Batı ikilemi ve medeniyet değişimi işlenir.");

  /* ---------- AYT TARİH ---------- */
  q("tarih2", "Çok partili hayat", 1, "1946'da kurulan ve 1950 seçimlerini kazanarak iktidara gelen parti hangisidir?",
    ["Cumhuriyet Halk Partisi", "Demokrat Parti", "Serbest Cumhuriyet Fırkası", "Terakkiperver Cumhuriyet Fırkası", "Millet Partisi"], 1,
    "Demokrat Parti 1946'da kurulmuş ve 14 Mayıs 1950 seçimleriyle iktidara gelmiştir.");
  q("tarih2", "Atatürk dönemi", 2, "Türkiye Cumhuriyeti'nde kurulan ilk muhalefet partisi hangisidir?",
    ["Serbest Cumhuriyet Fırkası", "Terakkiperver Cumhuriyet Fırkası", "Demokrat Parti", "Ahali Cumhuriyet Fırkası", "Millî Kalkınma Partisi"], 1,
    "Terakkiperver Cumhuriyet Fırkası 1924'te kurulmuş, 1925'te kapatılmıştır. Serbest Cumhuriyet Fırkası 1930'da kurulmuştur.");
  q("tarih2", "Atatürk dönemi ekonomi", 2, "1929 Dünya Ekonomik Bunalımı'ndan sonra Türkiye'de benimsenen ekonomi politikası hangisidir?",
    ["Liberalizm", "Devletçilik", "Merkantilizm", "Fizyokrasi", "Serbest piyasa ekonomisi"], 1,
    "Bunalım ve sermaye yetersizliği nedeniyle devlet, ekonomide doğrudan yatırımcı olmuştur (devletçilik).");
  q("tarih2", "Atatürk dönemi ekonomi", 1, "Birinci Beş Yıllık Sanayi Planı hangi yıl uygulamaya konmuştur?",
    ["1923", "1927", "1934", "1938", "1946"], 2,
    "Birinci Beş Yıllık Sanayi Planı 1934'te uygulamaya konmuştur.");
  q("tarih2", "Soğuk Savaş", 1, "Soğuk Savaş döneminde Doğu Bloku'nun kurduğu askerî ittifak hangisidir?",
    ["NATO", "Varşova Paktı", "CENTO", "SEATO", "Balkan Paktı"], 1,
    "Varşova Paktı 1955'te SSCB önderliğinde kurulmuştur. NATO Batı Bloku'nun ittifakıdır.");
  q("tarih2", "Türk dış politikası", 2, "Türkiye, Avrupa Topluluğu'na tam üyelik için hangi yıl başvurmuştur?",
    ["1963", "1970", "1987", "1995", "1999"], 2,
    "Tam üyelik başvurusu 14 Nisan 1987'de yapılmıştır. 1963 Ankara Antlaşması, 1995 Gümrük Birliği, 1999 adaylık yılıdır.");
  q("tarih2", "Küreselleşen dünya", 1, "Berlin Duvarı hangi yıl yıkılmıştır?",
    ["1985", "1989", "1991", "1993", "2001"], 1,
    "Berlin Duvarı 9 Kasım 1989'da yıkılmış, Soğuk Savaş'ın sona erişinin simgesi olmuştur.");
  q("tarih2", "Küreselleşen dünya", 1, "Sovyetler Birliği hangi yıl dağılmıştır?",
    ["1985", "1989", "1991", "1993", "1995"], 2,
    "SSCB Aralık 1991'de dağılmıştır.");
  q("tarih2", "II. Dünya Savaşı", 2, "Türkiye II. Dünya Savaşı'nın büyük bölümünde hangi politikayı izlemiştir?",
    ["Mihver Devletleri'nin yanında savaşa girme", "Savaş dışı kalma ve denge politikası", "Müttefiklerle birlikte cephede savaşma", "SSCB ile ittifak kurma", "Tarafsızlığı reddetme"], 1,
    "Türkiye savaşın sonuna kadar fiilen savaşa girmemiş, Şubat 1945'te sembolik olarak Almanya ve Japonya'ya savaş ilan etmiştir.");

  /* ---------- AYT COĞRAFYA ---------- */
  q("cografya2", "Biyoçeşitlilik", 1, "Biyoçeşitliliğin en fazla olduğu ekosistem hangisidir?",
    ["Tundra", "Tropikal yağmur ormanları", "Çöller", "Tayga ormanları", "Bozkırlar"], 1,
    "Yüksek sıcaklık ve bol yağış nedeniyle tropikal yağmur ormanları en zengin tür çeşitliliğine sahiptir.");
  q("cografya2", "Türkiye'de enerji", 2, "Türkiye'de hidroelektrik enerji potansiyelinin en yüksek olduğu havza hangisidir?",
    ["Fırat-Dicle", "Sakarya", "Gediz", "Büyük Menderes", "Konya Kapalı Havzası"], 0,
    "Yüksek debi ve eğim nedeniyle Fırat-Dicle havzası en büyük hidroelektrik potansiyele sahiptir.");
  q("cografya2", "Sanayi", 1, "Sanayi Devrimi ilk olarak hangi ülkede başlamıştır?",
    ["Fransa", "Almanya", "İngiltere", "ABD", "Hollanda"], 2,
    "Sanayi Devrimi 18. yüzyılın ikinci yarısında İngiltere'de başlamıştır.");
  q("cografya2", "Çevre sorunları", 1, "İnsan faaliyetleri kaynaklı küresel ısınmaya en çok katkı yapan sera gazı hangisidir?",
    ["Karbondioksit", "Oksijen", "Azot", "Argon", "Helyum"], 0,
    "Fosil yakıtların yakılmasıyla açığa çıkan karbondioksit, insan kaynaklı ısınmanın başlıca nedenidir.");
  q("cografya2", "Nüfus", 1, "Dünya nüfusunun en kalabalık olduğu kıta hangisidir?",
    ["Afrika", "Avrupa", "Asya", "Kuzey Amerika", "Güney Amerika"], 2,
    "Dünya nüfusunun yarısından fazlası Asya'da yaşar.");
  q("cografya2", "Türkiye'de ulaşım", 1, "Türkiye'de yolcu ve yük taşımacılığında en çok kullanılan ulaşım türü hangisidir?",
    ["Demir yolu", "Kara yolu", "Hava yolu", "Deniz yolu", "Boru hattı"], 1,
    "Türkiye'de taşımacılığın büyük bölümü kara yoluyla yapılır.");
  q("cografya2", "Türkiye'de enerji", 1, "Türkiye'de jeotermal enerji santrallerinin en yoğun olduğu bölge hangisidir?",
    ["Ege", "Karadeniz", "Doğu Anadolu", "Güneydoğu Anadolu", "Marmara"], 0,
    "Fay hatlarının yoğun olduğu Ege'de (Denizli, Aydın, Manisa) jeotermal santraller yoğunlaşmıştır.");

  /* ---------- PSİKOLOJİ / SOSYOLOJİ / MANTIK ---------- */
  q("psikoloji", "Savunma mekanizmaları", 1, "Kişinin kendi kabul edilemez duygu ve düşüncelerini başkalarına mal etmesine ne ad verilir?",
    ["Yansıtma", "Bastırma", "Yüceltme", "Mantığa bürüme", "Gerileme"], 0,
    "Yansıtma, kişinin kendinde kabul edemediği özellikleri başkalarında görmesidir.");
  q("psikoloji", "Gelişim", 2, "Piaget'ye göre nesne sürekliliği kavramı hangi dönemde kazanılır?",
    ["Duyusal-motor dönem", "İşlem öncesi dönem", "Somut işlemler dönemi", "Soyut işlemler dönemi", "Ergenlik dönemi"], 0,
    "Çocuk 0-2 yaş arasındaki duyusal-motor dönemde, göremediği nesnelerin de var olmaya devam ettiğini kavrar.");
  q("psikoloji", "Öğrenme", 1, "Başkalarını gözlemleyerek ve onları model alarak öğrenmeyi açıklayan kuram hangi bilim insanına aittir?",
    ["Albert Bandura", "Ivan Pavlov", "B. F. Skinner", "Wolfgang Köhler", "Sigmund Freud"], 0,
    "Bandura'nın sosyal öğrenme kuramına göre insanlar başkalarının davranışlarını ve sonuçlarını gözlemleyerek öğrenir.");
  q("sosyoloji", "Toplumsal yapı", 2, "Durkheim'ın toplumsal dayanışmayı açıklamak için kullandığı iki kavram hangileridir?",
    ["Mekanik ve organik dayanışma", "Statü ve rol", "Hars ve medeniyet", "Asabiyet ve bedevilik", "Burjuvazi ve proletarya"], 0,
    "Durkheim'a göre geleneksel toplumlarda mekanik, iş bölümünün geliştiği modern toplumlarda organik dayanışma görülür.");
  q("sosyoloji", "Toplumsal hareketlilik", 1, "Bir bireyin aynı statü düzeyindeki bir konumdan diğerine geçmesine ne ad verilir?",
    ["Dikey hareketlilik", "Yatay hareketlilik", "Kuşaklar arası hareketlilik", "Toplumsal tabakalaşma", "Kültürleşme"], 1,
    "Örneğin bir öğretmenin başka bir okula öğretmen olarak tayin olması yatay hareketliliktir.");
  q("sosyoloji", "Sosyoloji tarihi", 1, "\"Asabiyet\" kavramını toplumların yükseliş ve çöküşünü açıklamak için kullanan düşünür kimdir?",
    ["İbn Haldun", "Auguste Comte", "Émile Durkheim", "Max Weber", "Ziya Gökalp"], 0,
    "İbn Haldun, Mukaddime'de asabiyeti toplumu bir arada tutan dayanışma duygusu olarak açıklar.");
  q("mantik", "Kavram", 1, "Bir kavramın kapsadığı varlıkların (nesnelerin) bütününe ne ad verilir?",
    ["İçlem", "Kaplam", "Terim", "Tanım", "Önerme"], 1,
    "Kaplam (nicelik), kavramın kapsadığı nesneleri; içlem (nitelik) ise kavramın özelliklerini ifade eder.");
  q("mantik", "Karşı olum", 2, "Doğru olduğu bilinen tümel olumlu bir önermenin çelişiği olan tikel olumsuz önermenin değeri nedir?",
    ["Doğru", "Yanlış", "Belirsiz", "Hem doğru hem yanlış", "Doğru ya da yanlış olabilir"], 1,
    "Çelişik önermeler aynı anda doğru ya da aynı anda yanlış olamaz; biri doğruysa diğeri yanlıştır.", F);
  q("mantik", "Akıl yürütme", 1, "Tümevarım ile ilgili aşağıdakilerden hangisi doğrudur?",
    ["Tekil durumlardan genel bir sonuca ulaşılır ve sonuç olasılıklıdır.", "Genel bir önermeden tek bir duruma kesin olarak inilir.", "İki benzer durum arasında karşılaştırma yapılır.", "Sonuç her zaman kesindir.", "Yalnızca matematikte kullanılır."], 0,
    "Tümevarımda gözlenen örneklerden genelleme yapılır; sonuç kesin değil, olasılıklıdır.");

  /* ---------- İNGİLİZCE ---------- */
  const reef = "Coral reefs cover less than one percent of the ocean floor, yet they support about a quarter of all marine species. They provide food and shelter for fish, protect coastlines from strong waves, and attract millions of tourists every year. However, rising sea temperatures cause corals to lose the algae living inside them, a process known as bleaching, which can eventually kill the reef.";
  q("ingilizce", "Reading", 1, "According to the passage, coral bleaching is caused by ----.",
    ["rising sea temperatures", "strong waves", "too many tourists", "overfishing", "a lack of sunlight"], 0,
    "Parçaya göre deniz sıcaklığının artması mercanların içindeki algleri kaybetmesine (ağarma) yol açar.", { p: reef });
  q("ingilizce", "Reading", 2, "It can be inferred from the passage that ----.",
    ["the loss of coral reefs would affect many marine species", "coral reefs cover most of the ocean floor", "tourists are the main cause of bleaching", "bleaching makes reefs grow faster", "algae are harmful to corals"], 0,
    "Mercanlar deniz canlılarının yaklaşık dörtte birini barındırdığına göre resiflerin yok olması pek çok türü etkiler.", { p: reef });
  const hubble = "In the early twentieth century, most scientists believed that the universe was static and unchanging. In 1929, astronomer Edwin Hubble observed that distant galaxies were moving away from us, and the farther away they were, the faster they were moving. This discovery suggested that the universe was expanding and later became one of the key pieces of evidence for the Big Bang theory.";
  q("ingilizce", "Reading", 1, "According to the passage, Hubble discovered that ----.",
    ["distant galaxies were moving away from us", "the universe was static", "galaxies were moving towards each other", "the Big Bang theory was wrong", "nearby galaxies moved faster than distant ones"], 0,
    "Hubble uzak galaksilerin bizden uzaklaştığını ve uzaklaştıkça daha hızlı gittiğini gözlemlemiştir.", { p: hubble });
  q("ingilizce", "Reading", 1, "The word \"static\" in the passage is closest in meaning to ----.",
    ["not changing", "very large", "extremely hot", "rapidly growing", "full of stars"], 0,
    "\"static and unchanging\" ifadesinden anlaşılacağı gibi static, değişmeyen ve hareketsiz demektir.", { p: hubble });
  q("ingilizce", "Subject-verb agreement", 2, "Neither the teacher nor the students ---- aware of the change in the timetable.",
    ["were", "was", "is", "has been", "be"], 0,
    "\"neither ... nor\" yapısında fiil kendisine yakın olan özneye (the students, çoğul) uyar: were.");
  q("ingilizce", "Wish clauses", 2, "I wish I ---- more attention in class last year.",
    ["had paid", "paid", "have paid", "would pay", "pay"], 0,
    "Geçmişe ait pişmanlık: wish + past perfect (had paid).");
  q("ingilizce", "Relative clauses", 1, "The museum, ---- was built in 1890, is now closed for renovation.",
    ["which", "who", "where", "whose", "what"], 0,
    "Virgülle ayrılan ve bir nesneyi (museum) niteleyen ilgi cümlesinde \"which\" kullanılır.");
  q("ingilizce", "Conjunctions", 3, "Hardly had we left the house ---- it started to rain.",
    ["when", "than", "so", "while", "unless"], 0,
    "\"Hardly / Scarcely ... when\" kalıbı \"tam ... ki\" anlamı verir.");
  q("ingilizce", "Gerunds and infinitives", 1, "He suggested ---- a taxi because it was getting late.",
    ["taking", "to take", "take", "took", "to taking"], 0,
    "\"suggest\" fiilinden sonra isim-fiil (-ing) gelir.");
  q("ingilizce", "Comparatives", 1, "The more you practise, ---- you become.",
    ["the better", "better", "the best", "more good", "best"], 0,
    "\"The more ..., the + comparative\" kalıbı: ne kadar çok ..., o kadar ...");
  q("ingilizce", "Vocabulary", 2, "The company had to ---- its expansion plans because of serious financial problems.",
    ["abandon", "praise", "borrow", "invent", "decorate"], 0,
    "\"abandon\" vazgeçmek demektir; mali sorunlar nedeniyle planlardan vazgeçilmiştir.");
  q("ingilizce", "Dialogue completion", 1, "A: Would you mind closing the window?\nB: ----",
    ["Not at all. It is a bit cold in here.", "Yes, I'd love to open it.", "No, I can't stand closing.", "I don't mind the weather tomorrow.", "Thank you for the window."], 0,
    "\"Would you mind ...?\" sorusuna \"Not at all\" (hiç sorun değil) diyerek isteği kabul ederiz.");
  q("ingilizce", "Translation", 2, "\"Unless we take action now, many species will become extinct.\" cümlesinin Türkçe karşılığı hangisidir?",
    ["Şimdi harekete geçmezsek birçok tür yok olacak.", "Şimdi harekete geçtiğimiz için birçok tür kurtuldu.", "Birçok tür yok olduğu için harekete geçmeliyiz.", "Harekete geçsek bile birçok tür yok olacak.", "Birçok tür yok olmadan önce harekete geçmiştik."], 0,
    "\"unless\" = -mezse/-mazsa. Cümle: Şimdi harekete geçmezsek birçok tür yok olacak.");
})();
/* ===== Özgün soru bankası · 3. bölüm: ÖSYM tarzı bilgi ve metin yorumlama ===== */
(function () {
  const cnt = {};
  BANK.forEach(b => { cnt[b.s] = (cnt[b.s] || 0) + 1; });
  function q(s, t, d, text, o, a, x, extra) {
    cnt[s] = (cnt[s] || 0) + 1;
    BANK.push(Object.assign({ id: s + "-" + cnt[s], s, t, d, q: text, o, a, x }, extra || {}));
  }
  const inf = "Bu bilgilere göre aşağıdakilerden hangisine ulaşılabilir?";

  /* ---------- TARİH (TYT) · yorum ---------- */
  q("tarih", "İlk Türk devletleri · yorum", 2, "İlk Türk devletlerinde kurultay, devlet işlerinin görüşüldüğü bir danışma meclisiydi; ancak son karar hükümdara aitti.\nBu bilgiye göre kurultayla ilgili aşağıdakilerden hangisi söylenebilir?",
    ["Hükümdarın yetkisini kesin olarak sınırlayan bir meclis değildi.", "Kararları hükümdar için bağlayıcıydı.", "Yalnızca savaş zamanında toplanırdı.", "Üyeleri halk tarafından seçilirdi.", "Hükümdarı görevden alma yetkisine sahipti."], 0,
    "Son karar hükümdara ait olduğuna göre kurultay danışma niteliğindeydi; kararları hükümdarı bağlamıyordu. Diğer seçeneklerin bilgide dayanağı yoktur.");
  q("tarih", "İlk Türk devletleri · yorum", 2, "Orhun Yazıtları'nda Bilge Kağan, aç milleti doyurmak ve çıplak milleti giydirmek için çalıştığını anlatır.\nBu ifade aşağıdakilerden hangisinin göstergesidir?",
    ["Hükümdarın halkına karşı sorumlu olduğu anlayışının", "Hükümdarın yetkisinin sınırsız olduğunun", "Göktürklerin tamamen yerleşik hayata geçtiğinin", "Halkın yönetime doğrudan katıldığının", "Göktürklerde yazının kullanılmadığının"], 0,
    "Hükümdar, halkın refahını sağlamayı görevi saymaktadır; bu, hükümdarın halka karşı sorumluluğunu gösterir. Yazıtın kendisi yazının kullanıldığını kanıtlar.");
  q("tarih", "Türk-İslam devletleri · yorum", 2, "Malazgirt Savaşı'ndan sonra Anadolu'ya gelen Türkmenler kısa sürede çeşitli beylikler kurmuş ve bölgede yerleşik hayata geçmeye başlamıştır.\n" + inf,
    ["Malazgirt Savaşı, Anadolu'nun Türkleşme sürecini hızlandırmıştır.", "Türkler Anadolu'ya ilk kez Malazgirt'ten sonra akın yapmıştır.", "Anadolu'daki beylikler Bizans'a bağlı kalmıştır.", "Türkmenler göçebe yaşamı hiç bırakmamıştır.", "Malazgirt'ten sonra Anadolu'da tek bir devlet kurulmuştur."], 0,
    "Beyliklerin kurulması ve yerleşik hayata geçiş, Türkleşmenin hızlandığını gösterir. Türk akınları Malazgirt'ten önce de vardı; ayrıca birden fazla beylik kurulmuştur.");
  q("tarih", "Osmanlı kuruluş ve yükselme · yorum", 2, "Tımar sisteminde dirlik sahipleri, topladıkları vergilerle savaşa hazır asker yetiştiriyor ve bölgelerinin güvenliğini sağlıyordu.\nBu bilgiye göre tımar sisteminin aşağıdakilerden hangisine katkı sağladığı söylenebilir?",
    ["Hazineden para harcanmadan asker yetiştirilmesine", "Ticaretin gelişmesine", "Merkezî otoritenin zayıflamasına", "Halkın askerlikten muaf tutulmasına", "Yeniçeri Ocağı'nın kurulmasına"], 0,
    "Askerler, dirlik sahiplerinin topladığı vergilerle yetiştirildiği için devlet hazinesinden ayrıca para çıkmıyordu.");
  q("tarih", "Osmanlı kuruluş ve yükselme · yorum", 2, "Osmanlı Devleti'nde devşirme yoluyla alınan çocuklar Türk-İslam kültürüyle yetiştirilir, yeteneklerine göre saray hizmetine ya da orduya ayrılırdı.\nBu uygulamanın amaçlarından biri aşağıdakilerden hangisidir?",
    ["Devlete bağlı, yetenekli bir yönetici ve asker kadrosu oluşturmak", "Toprak sistemini değiştirmek", "Ticaret yollarını denetlemek", "Vergi gelirlerini artırmak", "Anadolu beyliklerini birleştirmek"], 0,
    "Yeteneğe göre seçilip yetiştirilen devşirmeler, devlete bağlı yönetici ve asker kadrosunu oluşturuyordu.");
  q("tarih", "Osmanlı kuruluş ve yükselme · yorum", 3, "Osmanlı Devleti'nin güçlü olduğu dönemde dost devletlere tek taraflı olarak verdiği ticari ayrıcalıklar (kapitülasyonlar), zamanla sürekli hâle gelerek yerli üretimi olumsuz etkilemiştir.\nBu bilgiye göre kapitülasyonlarla ilgili aşağıdakilerden hangisi söylenebilir?",
    ["Verildikleri dönemdeki amaç ile sonradan doğurdukları sonuçlar farklılaşmıştır.", "İlk verildiklerinde Osmanlı Devleti zayıflamıştı.", "Karşılıklılık esasına dayanmıştır.", "Yerli üreticileri korumak amacıyla verilmiştir.", "Hiçbir zaman sürekli hâle gelmemiştir."], 0,
    "Güçlü dönemde dostluk ve ticaret amacıyla verilen ayrıcalıklar, sürekli hâle gelince yerli üretime zarar vermiştir. \"Tek taraflı\" ifadesi karşılıklılık olmadığını gösterir.");
  q("tarih", "Osmanlı kuruluş ve yükselme · yorum", 2, "Ahilik teşkilatı, esnaf ve sanatkârların mesleki eğitimini sağlamış, üretimin kalitesini denetlemiş ve üyelerine ahlaki değerler kazandırmıştır.\nBu bilgiye göre Ahilik teşkilatının aşağıdakilerden hangisine katkı sağladığı söylenemez?",
    ["Dış ticaretin yabancı tüccarlara bırakılmasına", "Meslek ahlakının yerleşmesine", "Ustalık eğitiminin düzenli verilmesine", "Ürün kalitesinin korunmasına", "Üretimin denetlenmesine"], 0,
    "Bilgide dış ticarete dair bir ifade yoktur. Diğer dört seçenek eğitim, denetim ve ahlak vurgusuyla doğrudan desteklenir.");
  q("tarih", "Osmanlı duraklama ve gerileme · yorum", 2, "Coğrafi Keşifler sonucunda ticaret yollarının Akdeniz'den Atlas Okyanusu'na kayması, Osmanlı Devleti'nin gümrük gelirlerinin azalmasına yol açmıştır.\nBu bilgiye göre aşağıdakilerden hangisi söylenebilir?",
    ["Avrupa'daki bir gelişme Osmanlı ekonomisini etkilemiştir.", "Osmanlı Devleti keşiflere öncülük etmiştir.", "Akdeniz ticareti önem kazanmıştır.", "Osmanlı'nın gümrük gelirleri artmıştır.", "Ticaret yolları Osmanlı topraklarına yönelmiştir."], 0,
    "Avrupalıların gerçekleştirdiği keşifler, ticaret yollarını değiştirerek Osmanlı gelirlerini azaltmıştır.");
  q("tarih", "Osmanlı modernleşmesi · yorum", 2, "Fransız İhtilali'nin yaydığı milliyetçilik düşüncesi, farklı milletleri bir arada barındıran devletleri olumsuz etkilemiştir.\nBu bilgiye göre aşağıdaki devletlerden hangisinin bu düşünceden en fazla etkilendiği söylenebilir?",
    ["Osmanlı Devleti", "Portekiz Krallığı", "İsveç Krallığı", "Danimarka Krallığı", "Hollanda Krallığı"], 0,
    "Çok uluslu bir yapıya sahip olan Osmanlı Devleti, milliyetçilik akımından en çok etkilenen devletlerden biridir.");
  q("tarih", "Osmanlı modernleşmesi · yorum", 2, "Tanzimat Fermanı ile padişah, yetkilerini ilk kez kendi isteğiyle sınırlandırmış ve kanunun üstünlüğünü kabul etmiştir.\nBu durum aşağıdakilerden hangisinin göstergesidir?",
    ["Hukuk devleti anlayışına doğru adım atıldığının", "Meşrutiyet yönetimine geçildiğinin", "Saltanatın kaldırıldığının", "Halkın meclis aracılığıyla yönetime katıldığının", "Laik bir hukuk düzeni kurulduğunun"], 0,
    "Kanunun üstünlüğünün kabulü hukuk devleti yolunda bir adımdır. Meclis ve meşrutiyet 1876'da gelmiştir; saltanat 1922'de kaldırılmıştır.");
  q("tarih", "Osmanlı modernleşmesi · yorum", 2, "1876'da Kanun-ı Esasi ilan edilmiş ve Meclis-i Mebusan açılmıştır. Ancak padişah, meclisi kapatma yetkisini elinde tutmuştur.\n" + inf,
    ["Halk yönetime katılmış, ancak padişahın yetkileri büyük ölçüde korunmuştur.", "Padişahın bütün yetkileri meclise devredilmiştir.", "Cumhuriyet yönetimine geçilmiştir.", "Meclis hiçbir koşulda kapatılamazdı.", "Kanun-ı Esasi halk oylamasıyla kabul edilmiştir."], 0,
    "Meclisin açılması halkın yönetime katılması demektir; ancak meclisi kapatma yetkisi padişahta kaldığı için yetkileri korunmuştur.");
  q("tarih", "Kurtuluş Savaşı · yorum", 2, "Mondros Ateşkes Antlaşması'nın 7. maddesine göre İtilaf Devletleri, güvenliklerini tehdit eden bir durum ortaya çıkarsa herhangi bir stratejik noktayı işgal edebilecekti.\nBu maddenin aşağıdakilerden hangisine zemin hazırladığı söylenebilir?",
    ["Anadolu'nun farklı bölgelerinin haksız yere işgal edilmesine", "Osmanlı ordusunun güçlenmesine", "Saltanatın kaldırılmasına", "Kapitülasyonların kaldırılmasına", "Boğazların Türk egemenliğine bırakılmasına"], 0,
    "Belirsiz \"güvenlik\" gerekçesi, İtilaf Devletlerinin istedikleri yeri işgal etmesine olanak tanımıştır.");
  q("tarih", "Kurtuluş Savaşı · yorum", 2, "Kuvayımilliye birlikleri düşmanın ilerleyişini yavaşlatmış, ancak büyük meydan savaşlarını kazanacak güce ulaşamamıştır. TBMM bu nedenle düzenli ordunun kurulmasına karar vermiştir.\n" + inf,
    ["Düzenli ordunun kurulması, Kuvayımilliye'nin yetersiz kalmasının bir sonucudur.", "Kuvayımilliye hiçbir başarı kazanamamıştır.", "TBMM, Kuvayımilliye'yi düşmanla iş birliği yaptığı için kaldırmıştır.", "Düzenli ordu, Kuvayımilliye'den önce kurulmuştur.", "Kuvayımilliye büyük meydan savaşlarını kazanmıştır."], 0,
    "Kuvayımilliye düşmanı yavaşlatmıştır, yani başarısız değildir; ancak meydan savaşları için yetersiz kaldığından düzenli ordu kurulmuştur.");
  q("tarih", "Kurtuluş Savaşı · yorum", 2, "Son Osmanlı Mebusan Meclisi'nin kabul ettiği Misak-ı Millî, Türk yurdunun sınırlarını belirlemiş ve kapitülasyonları reddetmiştir.\nBu bilgiye göre Misak-ı Millî'nin aşağıdakilerden hangisini amaçladığı söylenebilir?",
    ["Ülke bütünlüğünü ve ekonomik bağımsızlığı korumayı", "Saltanatı kaldırmayı", "Manda yönetimini kabul etmeyi", "Halifeliği güçlendirmeyi", "Yeni bir anayasa hazırlamayı"], 0,
    "Sınırların çizilmesi ülke bütünlüğünü, kapitülasyonların reddi ise ekonomik bağımsızlığı korumaya yöneliktir.");
  q("tarih", "Kurtuluş Savaşı · yorum", 2, "Lozan Barış Antlaşması'nda kapitülasyonlar tamamen kaldırılmış, ancak Musul meselesi çözülemeyerek İngiltere ile ikili görüşmelere bırakılmıştır.\n" + inf,
    ["Lozan'da bütün sorunlar çözüme kavuşturulamamıştır.", "Kapitülasyonlar kısmen sürdürülmüştür.", "Musul, Lozan'da Türkiye'ye bırakılmıştır.", "İngiltere Lozan görüşmelerine katılmamıştır.", "Lozan'da ekonomik konular ele alınmamıştır."], 0,
    "Musul meselesinin sonraya bırakılması, bazı sorunların Lozan'da çözülemediğini gösterir.");
  q("tarih", "Atatürk ilke ve inkılapları · yorum", 2, "Lozan görüşmelerine ara verildiği sırada toplanan İzmir İktisat Kongresi'nde yerli malı kullanılması ve yabancı sermayenin Türk kanunlarına uyması gerektiği kararlaştırılmıştır.\nBu kararlar aşağıdakilerden hangisinin göstergesidir?",
    ["Siyasi bağımsızlığın ekonomik bağımsızlıkla tamamlanmak istendiğinin", "Yabancı sermayenin tamamen yasaklandığının", "Devletçilik ilkesinin uygulamaya konduğunun", "Lozan görüşmelerinin sona erdiğinin", "Dış ticaretin durdurulduğunun"], 0,
    "Yabancı sermaye yasaklanmamış, Türk kanunlarına uyma şartına bağlanmıştır. Bu kararlar ekonomik bağımsızlığı hedefler. Devletçilik 1930'larda uygulanmıştır.");
  q("tarih", "Atatürk ilke ve inkılapları · yorum", 1, "1928'de kabul edilen yeni Türk harfleri, Türkçenin ses yapısına daha uygun olduğu için okuma yazma öğrenmeyi kolaylaştırmıştır. Ardından açılan Millet Mektepleri'nde yetişkinlere yeni harfler öğretilmiştir.\n" + inf,
    ["Okuryazar oranının artırılması amaçlanmıştır.", "Yeni harfler yalnızca çocuklara öğretilmiştir.", "Arap harfleri Türkçenin ses yapısına tam uygundu.", "Millet Mektepleri harf inkılabından önce açılmıştır.", "Yeni harfler okumayı zorlaştırmıştır."], 0,
    "Okumayı kolaylaştıran harfler ve yetişkinlere açılan okullar, okuryazarlığı yaygınlaştırma amacını gösterir.");
  q("tarih", "Atatürk ilke ve inkılapları · yorum", 1, "Tevhid-i Tedrisat Kanunu ile ülkedeki bütün okullar Maarif Vekâletine (Millî Eğitim Bakanlığına) bağlanmıştır.\nBu düzenlemeyle aşağıdakilerden hangisinin amaçlandığı söylenebilir?",
    ["Eğitimde birlik ve bütünlük sağlanması", "Özel okulların sayısının artırılması", "Eğitimin ücretli hâle getirilmesi", "Yabancı okulların çoğaltılması", "Medreselerin güçlendirilmesi"], 0,
    "Bütün okulların tek bir bakanlığa bağlanması, eğitimde birliği sağlamaya yöneliktir.");
  q("tarih", "İlk Türk devletleri · yorum", 2, "Avrupa Hunlarının batıya ilerlemesiyle başlayan Kavimler Göçü, Roma İmparatorluğu'nun ikiye ayrılmasında ve Avrupa'nın etnik yapısının değişmesinde etkili olmuştur.\nBu bilgiye göre Kavimler Göçü ile ilgili aşağıdakilerden hangisi söylenebilir?",
    ["Sonuçları bakımından Avrupa tarihini derinden etkilemiştir.", "Yalnızca Asya'yı etkilemiştir.", "Roma İmparatorluğu'nu güçlendirmiştir.", "Avrupa'nın nüfus yapısını değiştirmemiştir.", "Hunların doğuya göçüyle başlamıştır."], 0,
    "Roma'nın bölünmesi ve etnik yapının değişmesi, göçün Avrupa tarihini derinden etkilediğini gösterir.");
  q("tarih", "Uygarlık ve ticaret · yorum", 1, "İpek Yolu üzerinde ticaretin yanında din, sanat ve teknoloji de bir bölgeden diğerine taşınmıştır.\nBu bilgiye göre İpek Yolu ile ilgili aşağıdakilerden hangisi söylenebilir?",
    ["Kültürel etkileşimde önemli rol oynamıştır.", "Yalnızca ipek ticareti için kullanılmıştır.", "Teknolojinin yayılmasını engellemiştir.", "Dinlerin yayılmasında etkisi olmamıştır.", "Yalnızca Türk devletlerinin topraklarından geçmiştir."], 0,
    "Din, sanat ve teknolojinin taşınması İpek Yolu'nun kültürel etkileşimdeki rolünü gösterir.");

  /* ---------- AYT TARİH · yorum ---------- */
  q("tarih2", "Soğuk Savaş · yorum", 2, "II. Dünya Savaşı'ndan sonra ABD, Sovyet yayılmacılığına karşı Türkiye ve Yunanistan'a askerî ve ekonomik yardım yapmış, Marshall Planı ile de Avrupa ekonomilerini desteklemiştir.\n" + inf,
    ["ABD, savaş sonrasında yardımları dış politikasının bir aracı olarak kullanmıştır.", "Türkiye savaş sonrasında SSCB ile ittifak kurmuştur.", "ABD, Avrupa ile ilgilenmemiştir.", "Yardımlar yalnızca askerî alanda yapılmıştır.", "Marshall Planı'na Sovyetler Birliği öncülük etmiştir."], 0,
    "Yardımlar Sovyet yayılmacılığını durdurmak amacıyla yapılmıştır; bu, yardımın dış politika aracı olarak kullanıldığını gösterir.");
  q("tarih2", "Çok partili hayat · yorum", 2, "1946'da çok partili hayata geçilmesinden sonra yapılan 1950 seçimlerinde iktidar, halkın oyuyla barışçıl biçimde el değiştirmiştir.\n" + inf,
    ["Türkiye'de demokratik yönetim anlayışı güçlenmiştir.", "Seçimlere tek parti katılmıştır.", "İktidar değişikliği askerî müdahaleyle olmuştur.", "1950 seçimlerinde kadınlar oy kullanamamıştır.", "Çok partili hayata 1923'te geçilmiştir."], 0,
    "İktidarın seçimle barışçıl biçimde el değiştirmesi demokrasinin güçlendiğini gösterir. Kadınlar 1934'ten beri milletvekili seçimlerinde oy kullanmaktadır.");
  q("tarih2", "Atatürk dönemi dış politika · yorum", 2, "Montrö Boğazlar Sözleşmesi ile Boğazlar üzerindeki uluslararası komisyon kaldırılmış ve Boğazların denetimi Türkiye'ye bırakılmıştır.\n" + inf,
    ["Lozan'da tam olarak sağlanamayan bir egemenlik hakkı sonradan kazanılmıştır.", "Boğazlar uluslararası bir komisyona devredilmiştir.", "Türkiye Boğazlar üzerindeki haklarından vazgeçmiştir.", "Sözleşme savaş yoluyla elde edilmiştir.", "Boğazlar sorunu Lozan'da kesin olarak çözülmüştür."], 0,
    "Lozan'da kurulan uluslararası komisyon Montrö'de kaldırılmış; Boğazlar üzerindeki egemenlik barışçı yolla tamamlanmıştır.");
  q("tarih2", "Soğuk Savaş · yorum", 1, "Soğuk Savaş döneminde ABD ve SSCB doğrudan savaşmamış, ancak nükleer silahlanma ve uzay çalışmalarında büyük bir rekabete girmiştir.\n" + inf,
    ["İki süper güç arasındaki rekabet farklı alanlarda sürmüştür.", "ABD ile SSCB doğrudan sıcak savaşa girmiştir.", "Soğuk Savaş'ta silahlanma azalmıştır.", "Uzay çalışmaları Soğuk Savaş'tan etkilenmemiştir.", "SSCB nükleer silah geliştirmemiştir."], 0,
    "Rekabet askerî ve bilimsel alanlarda sürmüş, ancak doğrudan savaşa dönüşmemiştir.");
  q("tarih2", "Atatürk dönemi dış politika · yorum", 1, "Türkiye 1930'larda Balkan Antantı'na ve Sadabat Paktı'na katılarak bölgesel barışı korumaya çalışmıştır.\n" + inf,
    ["Türkiye barışçı bir dış politika izlemiştir.", "Türkiye yayılmacı bir politika izlemiştir.", "Türkiye bölgesel ittifaklardan uzak durmuştur.", "Balkan Antantı bir saldırı ittifakıdır.", "Sadabat Paktı Avrupa devletleri arasında kurulmuştur."], 0,
    "Bölgesel barışı korumaya yönelik ittifaklar, \"Yurtta sulh, cihanda sulh\" anlayışına uygun barışçı bir dış politikayı gösterir.");
  q("tarih2", "Atatürk dönemi ekonomi · yorum", 2, "1929 Dünya Ekonomik Bunalımı'nın etkileri ve özel sermayenin yetersizliği nedeniyle devlet, sanayi yatırımlarını bizzat üstlenmiştir.\n" + inf,
    ["Türkiye'nin ekonomi politikası dış gelişmelerden etkilenmiştir.", "Özel sermaye yatırımlar için yeterliydi.", "Devlet ekonomiden tamamen çekilmiştir.", "Bunalım Türkiye'yi hiç etkilememiştir.", "Sanayi yatırımları yabancı şirketlere bırakılmıştır."], 0,
    "Dünya bunalımı (dış gelişme) ve yetersiz özel sermaye, devletin ekonomide etkin rol almasına yol açmıştır.");

  /* ---------- COĞRAFYA · yorum ---------- */
  q("cografya", "Yerleşme · yorum", 2, "Doğu Karadeniz'de kırsal yerleşmeler genellikle dağınık bir görünüm sunar.\nBu durumun temel nedeni aşağıdakilerden hangisidir?",
    ["Arazinin engebeli olması ve su kaynaklarının hemen her yerde bulunması", "Bölgede yağışın az olması", "Sanayinin çok gelişmiş olması", "Deprem riskinin hiç olmaması", "Ulaşımın çok kolay olması"], 0,
    "Engebeli arazide tarım alanları parçalıdır; bol yağış nedeniyle su her yerde bulunduğundan evler dağınık kurulur.");
  q("cografya", "Yerleşme · yorum", 2, "İç Anadolu'da kırsal yerleşmeler genellikle toplu bir görünümdedir.\nBu durumun temel nedeni aşağıdakilerden hangisidir?",
    ["Su kaynaklarının az olması ve belirli noktalarda toplanması", "Arazinin çok engebeli olması", "Yağışların her mevsim bol olması", "Ormanların geniş yer kaplaması", "Kıyı turizminin gelişmiş olması"], 0,
    "Yarı kurak iklimde su kaynakları sınırlıdır; yerleşmeler kaynakların çevresinde toplanır.");
  q("cografya", "Doğal afetler · yorum", 1, "Bitki örtüsünün tahrip edildiği eğimli arazilerde sağanak yağışlardan sonra toprak kaybı hızlanır.\nBu bilgiye göre erozyonu önlemek için aşağıdakilerden hangisi yapılmalıdır?",
    ["Eğimli arazilerde ağaçlandırma ve taraçalama yapmak", "Ormanları tarlaya dönüştürmek", "Meraları aşırı otlatmak", "Eğim yönünde sürüm yapmak", "Anızları yakmak"], 0,
    "Bitki örtüsü ve taraçalar toprağı tutar; diğer seçenekler erozyonu artırır.");
  q("cografya", "Nüfus · yorum", 2, "Bir ülkede 0-14 yaş grubunun toplam nüfus içindeki oranı %45, 65 yaş ve üzeri nüfusun oranı %3'tür.\nBu ülkeyle ilgili aşağıdakilerden hangisi söylenebilir?",
    ["Doğum oranı yüksektir.", "Ortalama yaşam süresi çok uzundur.", "Nüfus artış hızı düşüktür.", "Nüfus piramidinin tabanı dardır.", "Yaşlı nüfusa yönelik hizmetler en büyük önceliktir."], 0,
    "Genç nüfus oranının yüksek, yaşlı nüfus oranının düşük olması doğum oranının yüksek olduğunu gösterir; piramidin tabanı geniştir.");
  q("cografya2", "Sanayi · yorum", 2, "Türkiye'de şeker fabrikaları genellikle şeker pancarının yetiştiği alanlara yakın kurulmuştur.\nBu durumun temel nedeni aşağıdakilerden hangisidir?",
    ["Hammaddenin çabuk bozulması ve taşımada fire vermesi", "Fabrikaların çok enerji tüketmesi", "Şekerin tamamının dışarıya satılması", "Bölgelerin büyük liman kentleri olması", "Tüketici pazarına uzak olunmak istenmesi"], 0,
    "Şeker pancarı hasattan sonra çabuk bozulur ve ağırdır; uzağa taşınması ekonomik değildir. Bu yüzden fabrikalar hammaddeye yakın kurulur.");
  q("cografya2", "Göç · yorum", 1, "Tarımda makineleşmeyle birlikte kırsal kesimde iş gücüne olan ihtiyaç azalmıştır.\nBu durumun aşağıdakilerden hangisine yol açması beklenir?",
    ["Kırdan kente göçün artmasına", "Kentten köye göçün artmasına", "Kırsal nüfusun artmasına", "Tarımsal üretimin azalmasına", "Mevsimlik işçi ihtiyacının artmasına"], 0,
    "Makineleşme iş gücü ihtiyacını azaltınca kırsal nüfus iş bulmak için kentlere göç eder.");
  q("cografya", "Su kaynakları · yorum", 2, "Kaynağını Doğu Anadolu'nun yüksek dağlarından alan akarsular en yüksek akım değerlerine ilkbahar sonu ve yaz başında ulaşır.\nBu durumun temel nedeni aşağıdakilerden hangisidir?",
    ["Kar erimelerinin bu dönemde artması", "Yaz yağışlarının çok fazla olması", "Buharlaşmanın bu dönemde artması", "Yer altı sularının azalması", "Bitki örtüsünün gürleşmesi"], 0,
    "Kışın biriken kar, sıcaklık arttıkça erir ve akarsuları besler; bu nedenle akım ilkbahar sonu ve yaz başında en yüksektir.");
  q("cografya", "Kıyı tipleri · yorum", 2, "Ege kıyılarında çok sayıda koy, körfez ve yarımada bulunur.\nBu durumun temel nedeni aşağıdakilerden hangisidir?",
    ["Dağların kıyıya dik uzanması", "Dağların kıyıya paralel uzanması", "Gel-git olayının şiddetli olması", "Kıyıların tamamen alçak ve düz olması", "Yağışların çok fazla olması"], 0,
    "Dağların kıyıya dik uzandığı Ege'de dağlar yarımadaları, aralarındaki çöküntüler ise körfezleri oluşturur (enine kıyı).");
  q("cografya", "Coğrafi konum · yorum", 2, "Türkiye'de ülke genelinde tek bir ortak saat uygulanır. Buna rağmen Iğdır'da güneş, Edirne'den bir saatten fazla önce doğar.\nBu durumun nedeni aşağıdakilerden hangisidir?",
    ["İki il arasındaki boylam farkı", "İki il arasındaki enlem farkı", "İki il arasındaki yükselti farkı", "Denize olan uzaklık farkı", "Bitki örtüsünün farklı olması"], 0,
    "Doğudaki yerler Güneş'i daha önce görür. Iğdır ile Edirne arasındaki yaklaşık 18°'lik boylam farkı, yerel saatte yaklaşık 70 dakikalık farka karşılık gelir.");

  /* ---------- DİN KÜLTÜRÜ · ayet ve hadis yorumu ---------- */
  q("din", "Ayet ve hadis yorumu", 1, "\"Dinde zorlama yoktur.\" (Bakara suresi, 256. ayet)\nBu ayet aşağıdakilerden hangisini vurgular?",
    ["İnanç özgürlüğünü", "İbadetlerin vaktini", "Zekâtın önemini", "Haccın şartlarını", "Orucun faydalarını"], 0,
    "Ayet, kimsenin bir inancı kabul etmeye zorlanamayacağını, yani inanç özgürlüğünü vurgular.");
  q("din", "Ayet ve hadis yorumu", 1, "Hz. Muhammed'in \"Kolaylaştırınız, zorlaştırmayınız; müjdeleyiniz, nefret ettirmeyiniz.\" hadisi aşağıdakilerden hangisini öğütler?",
    ["Dinin anlatımında kolaylık ve güler yüzü", "İbadetlerin terk edilmesini", "Ticarette yalnızca kârın gözetilmesini", "Bilgi öğrenmenin farz olduğunu", "Komşu hakkının önemini"], 0,
    "Hadis, dinî konularda insanlara zorluk çıkarılmamasını ve dinin sevdirilerek anlatılmasını öğütler.");
  q("din", "Ayet ve hadis yorumu", 1, "\"Komşusu açken tok yatan bizden değildir.\" hadisi en çok aşağıdaki değerlerden hangisiyle ilişkilidir?",
    ["Yardımlaşma ve sosyal sorumluluk", "Temizlik", "Doğruluk", "Sabır", "Tevekkül"], 0,
    "Hadis, çevresindeki ihtiyaç sahiplerine karşı duyarlı olmayı, yani yardımlaşmayı vurgular.");
  q("din", "Ayet ve hadis yorumu", 2, "\"Müslüman, elinden ve dilinden insanların emin olduğu kimsedir.\" hadisine göre aşağıdakilerden hangisi söylenebilir?",
    ["Müslüman, sözüyle ve davranışıyla başkalarına zarar vermekten kaçınmalıdır.", "Yalnızca ibadetler yeterlidir.", "Müslüman yalnızca Müslümanlara iyi davranmalıdır.", "Söz, davranıştan daha önemsizdir.", "İnsanlara güvenmek yanlıştır."], 0,
    "Hadiste \"el\" davranışı, \"dil\" sözü temsil eder; Müslüman ikisiyle de kimseye zarar vermemelidir. Hadis \"insanlar\" der, ayrım yapmaz.");
  q("din", "Ayet ve hadis yorumu", 1, "\"İşçiye ücretini, alnının teri kurumadan veriniz.\" hadisi çalışma hayatıyla ilgili hangi ilkeyi vurgular?",
    ["Emeğin karşılığının zamanında verilmesini", "Çok çalışmanın gereksiz olduğunu", "İşverenin her zaman haklı olduğunu", "Ücretin istendiği kadar ertelenebileceğini", "Ticaretten uzak durulmasını"], 0,
    "Hadis, emeğin hakkının geciktirilmeden ödenmesini öğütler.");
  q("din", "Ayet ve hadis yorumu", 2, "\"Şüphesiz Allah adaleti, iyiliği ve yakınlara yardım etmeyi emreder; hayâsızlığı, fenalığı ve azgınlığı yasaklar.\" (Nahl suresi, 90. ayet)\nBu ayette aşağıdakilerden hangisine doğrudan değinilmemiştir?",
    ["Bilgi edinmeye", "Adalete", "İyilik yapmaya", "Yakınlara yardım etmeye", "Kötülükten uzak durmaya"], 0,
    "Ayette adalet, iyilik, yakınlara yardım emredilir; hayâsızlık ve fenalık yasaklanır. Bilgi edinmeden söz edilmez.");
  q("din", "Temel kavramlar · yorum", 1, "Sınava düzenli çalışarak hazırlanan Ayşe, sınav günü sonucu Allah'a bırakıp sakin bir şekilde sınava girdi.\nAyşe'nin bu tutumu aşağıdaki kavramlardan hangisiyle açıklanır?",
    ["Tevekkül", "İsraf", "Kibir", "Riya", "Gıybet"], 0,
    "Tevekkül, gereken bütün çabayı gösterdikten sonra sonucu Allah'a bırakmaktır.");
  q("din", "Temel kavramlar · yorum", 1, "Mehmet, yaptığı yardımları yalnızca Allah rızası için yapar ve kimseye anlatmaz.\nMehmet'in bu davranışı aşağıdaki kavramlardan hangisiyle ilişkilidir?",
    ["İhlas", "Riya", "İsraf", "Gıybet", "Kibir"], 0,
    "İhlas, davranışları yalnızca Allah rızası için yapmaktır. Riya ise gösteriş için yapmaktır.");
  q("din", "Kader ve sorumluluk", 2, "İslam inancına göre insanın kendi seçimleriyle yaptığı davranışlardan sorumlu tutulmasının temel nedeni aşağıdakilerden hangisidir?",
    ["Akıl ve irade sahibi olması", "Zengin olması", "Yaşının ilerlemiş olması", "Çok ibadet etmesi", "Bir topluluğa üye olması"], 0,
    "İnsan, aklı ve iradesiyle seçim yapabildiği için davranışlarından sorumludur.");
  q("din", "Ayet ve hadis yorumu", 1, "\"Temizlik imanın yarısıdır.\" hadisi aşağıdakilerden hangisini vurgular?",
    ["İslam'da temizliğin önemli bir yer tuttuğunu", "Temizliğin yalnızca ibadetten önce gerekli olduğunu", "İmanın yalnızca temizlikten oluştuğunu", "Temizliğin kişisel bir tercih olduğunu", "Temizliğin yalnızca beden için geçerli olduğunu"], 0,
    "Hadis, temizliği imanla ilişkilendirerek ona verilen önemi vurgular.");

  /* ---------- EDEBİYAT · özgün şiirlerle yorum ---------- */
  q("edebiyat", "Şiir yorumu", 1, "Bu dörtlükte ağır basan duygu aşağıdakilerden hangisidir?",
    ["Özlem ve bekleyiş", "Coşku ve sevinç", "Öfke", "Kahramanlık", "Alay"], 0,
    "Yolu kar kapadığı için haber gelmemekte, anne pencerede gözü yolda beklemektedir; dörtlükte özlem ve bekleyiş ağır basar.",
    { p: "Yaylanın yolunu kar kapamış da\nGelmez oldu bizim köye haberci;\nAnam yine pencerede, gözü yolda,\nBekler durur her sabah erkenci." });
  q("edebiyat", "Söz sanatları", 2, "Bu dizelerde aşağıdaki söz sanatlarından hangisi kullanılmıştır?",
    ["Kişileştirme (teşhis)", "Konuşturma (intak)", "Karşıtlık (tezat)", "Seslenme (nida)", "Soru sorma (istifham)"], 0,
    "\"Yorgun düşen sokaklar\" ve \"uyanan lambalar\" insana özgü özelliklerin nesnelere verildiğini gösterir: kişileştirme. Dizelerde konuşturma, karşıtlık, seslenme ya da soru yoktur.",
    { p: "Yorgun düştü akşamüstü sokaklar,\nLambalar bir bir uyandı kentte;\nBir kedi uzandı eski taşlara,\nSessizlik çöktü bütün evlere." });
  q("edebiyat", "Söz sanatları", 2, "Bu dizelerde ağırlıklı olarak hangi söz sanatından yararlanılmıştır?",
    ["Karşıtlık (tezat)", "Kişileştirme (teşhis)", "Konuşturma (intak)", "Güzel nedene bağlama (hüsn-i talil)", "Seslenme (nida)"], 0,
    "\"güler – ağlar\", \"yaz – kış\" gibi karşıt kavramlar bir arada kullanılmıştır: tezat.",
    { p: "Kimi güler bu dünyada, kimi ağlar;\nKimine yaz gelir, kimine kış.\nAynı güneş doğar herkese her sabah,\nHerkes başka görür, başkadır bakış." });
  q("edebiyat", "Şiir yorumu", 1, "Bu dörtlüğün teması aşağıdakilerden hangisidir?",
    ["Doğup büyüdüğü yere duyulan özlem", "Şehir hayatına hayranlık", "Ölüm korkusu", "Kahramanlık", "Doğa olaylarının bilimsel açıklaması"], 0,
    "Şair şehrin gürültüsü içinde köyünün sesini ve yaylanın kokusunu aramaktadır; tema memleket özlemidir.",
    { p: "Bir sabah uyandım, köyüm uzakta,\nNe dere sesi var ne kuş cıvıltısı;\nŞehrin gürültüsü uğuldar kulakta,\nGönlümde kalmış yaylanın kokusu." });
  q("edebiyat", "Şiir yorumu", 2, "Bu dizelerle ilgili aşağıdakilerden hangisi söylenemez?",
    ["Karşıt kavramlar bir arada kullanılmıştır.", "Ünlem yoluyla seslenme vardır.", "Cevap beklenmeyen sorular sorulmuştur.", "Geçmişe duyulan özlem dile getirilmiştir.", "Hatıralara dönüş vardır."], 0,
    "\"Ah\" ünlemi (nida), cevap beklenmeyen sorular (istifham) ve geçmiş bayramların özlemi dizelerde vardır; karşıt kavramlar (tezat) yoktur.",
    { p: "Ah, o eski bayram sabahları!\nNerede şimdi o kalabalık sofralar?\nKim unutabilir annemin sesini,\nKapıda bekleyen o güler yüzleri?" });
})();
/* ===== Özgün soru bankası · 4. bölüm: TYT Matematik, Geometri ve AYT Matematik (cevapları ayrı bir testle bağımsız hesaplanır) ===== */
(function () {
  const cnt = {};
  BANK.forEach(b => { cnt[b.s] = (cnt[b.s] || 0) + 1; });
  function q(s, t, d, text, o, a, x, extra) {
    cnt[s] = (cnt[s] || 0) + 1;
    BANK.push(Object.assign({ id: s + "-" + cnt[s], s, t, d, q: text, o, a, x }, extra || {}));
  }

  /* ---------- TYT MATEMATİK ---------- */
  q("mat", "Üslü sayılar", 2, "2^(x+1) + 2^x = 48 olduğuna göre x kaçtır?", ["2", "3", "4", "5", "6"], 2,
    "2^(x+1) = 2·2^x olduğundan 2·2^x + 2^x = 3·2^x = 48 olur. Buradan 2^x = 16 ve x = 4 bulunur.");
  q("mat", "Köklü sayılar", 2, "√50 + √18 − √8 işleminin sonucu kaçtır?", ["4√2", "5√2", "6√2", "7√2", "8√2"], 2,
    "√50 = 5√2, √18 = 3√2, √8 = 2√2 olduğundan 5√2 + 3√2 − 2√2 = 6√2 bulunur.");
  q("mat", "Oran orantı", 2, "a/b = 3/5 ve b/c = 2/3 olduğuna göre a/c oranı kaçtır?", ["1/5", "2/5", "3/5", "4/5", "6/5"], 1,
    "Ortak terim b'yi eşitleyelim: a : b = 6 : 10 ve b : c = 10 : 15. Buradan a : c = 6 : 15 = 2/5 olur.");
  q("mat", "Yüzde problemleri", 2, "Bir malın fiyatına önce %20 zam yapılıyor, sonra yeni fiyat üzerinden %20 indirim yapılıyor. Son fiyat 480 TL olduğuna göre malın ilk fiyatı kaç TL'dir?", ["450", "480", "500", "520", "540"], 2,
    "Son fiyat = ilk fiyat · 1,2 · 0,8 = 0,96 · ilk fiyat olur. İlk fiyat = 480 / 0,96 = 500 TL'dir.");
  q("mat", "EBOB - EKOK", 3, "İki doğal sayının EBOB'u 6, EKOK'u 180'dir. Bu sayılardan biri 36 olduğuna göre diğeri kaçtır?", ["18", "24", "30", "45", "60"], 2,
    "İki sayının çarpımı EBOB · EKOK'a eşittir: 36 · x = 6 · 180 = 1080, buradan x = 30 olur. Kontrol: EBOB(36, 30) = 6 ve EKOK(36, 30) = 180.");
  q("mat", "Denklem sistemleri", 2, "3x − 2y = 7 ve x + y = 4 olduğuna göre x² + y² değeri kaçtır?", ["8", "9", "10", "11", "13"], 2,
    "y = 4 − x yazılırsa 3x − 2(4 − x) = 7 olur: 5x = 15, x = 3 ve y = 1 bulunur. x² + y² = 9 + 1 = 10'dur.");
  q("mat", "Problemler", 2, "Ali'nin yaşı oğlunun yaşının 4 katıdır. 5 yıl sonra Ali'nin yaşı oğlunun yaşının 3 katı olacağına göre Ali'nin şimdiki yaşı kaçtır?", ["32", "36", "40", "44", "48"], 2,
    "Oğlunun yaşı x olsun. 4x + 5 = 3(x + 5) denkleminden x = 10 bulunur. Ali 4 · 10 = 40 yaşındadır.");
  q("mat", "Hareket problemleri", 3, "Bir araç A şehrinden B şehrine saatte 60 km hızla gidiyor, aynı yoldan saatte 90 km hızla dönüyor. Aracın gidiş-dönüş boyunca ortalama hızı saatte kaç km'dir?", ["70", "72", "75", "76", "80"], 1,
    "Yol 180 km alınırsa gidiş 3 saat, dönüş 2 saat sürer. Toplam yol 360 km, toplam süre 5 saat olduğundan ortalama hız 72 km/sa'tir. (Ortalama hız, hızların aritmetik ortalaması değildir.)");
  q("mat", "İş problemleri", 2, "Bir işi A musluğu tek başına 12 saatte, B musluğu tek başına 6 saatte bitiriyor. İkisi birlikte çalışırsa iş kaç saatte biter?", ["3", "4", "5", "6", "8"], 1,
    "Bir saatte yapılan iş 1/12 + 1/6 = 3/12 = 1/4'tür. Bu nedenle iş 4 saatte biter.");
  q("mat", "Fonksiyonlar", 2, "f(x) = 2x − 3 ve g(x) = x² + 1 olduğuna göre (g∘f)(3) değeri kaçtır?", ["5", "9", "10", "13", "17"], 2,
    "f(3) = 2·3 − 3 = 3 olur. (g∘f)(3) = g(3) = 3² + 1 = 10'dur.");
  q("mat", "Permütasyon", 3, "Aralarında Ayşe ile Burak'ın da bulunduğu 5 kişi, bir sırada yan yana dizilecektir. Ayşe ile Burak yan yana olacağına göre kaç farklı dizilişi vardır?", ["24", "36", "48", "60", "72"], 2,
    "Ayşe ile Burak tek bir blok sayılırsa 4 öğe 4! = 24 şekilde dizilir. Blok içinde ikisi 2! = 2 şekilde yer değiştirir. Toplam 24 · 2 = 48 dizilişi vardır.");
  q("mat", "Olasılık", 3, "Bir torbada 4 kırmızı ve 6 mavi bilye vardır. Torbadan geri koymadan ardı ardına 2 bilye çekiliyor. İkisinin de kırmızı olma olasılığı kaçtır?", ["1/15", "2/15", "4/25", "1/5", "2/5"], 1,
    "İlk bilyenin kırmızı olma olasılığı 4/10, ikincinin 3/9'dur. Çarpım: (4/10)·(3/9) = 12/90 = 2/15'tir.");
  q("mat", "Mutlak değer", 2, "|2x − 6| < 4 eşitsizliğini sağlayan x tam sayılarının toplamı kaçtır?", ["6", "7", "9", "10", "12"], 2,
    "−4 < 2x − 6 < 4 ise 2 < 2x < 10 ve 1 < x < 5 olur. Tam sayılar 2, 3, 4'tür; toplamları 9'dur.");
  q("mat", "İkinci dereceden denklemler", 2, "x² − 5x + k = 0 denkleminin köklerinden biri 2 olduğuna göre k kaçtır?", ["3", "4", "5", "6", "8"], 3,
    "x = 2 denklemde yerine yazılırsa 4 − 10 + k = 0 olur, k = 6 bulunur. (Kökler toplamı 5 olduğundan diğer kök 3'tür; çarpımları 6'dır.)");
  q("mat", "Bölenler", 3, "360 sayısının pozitif tam bölenlerinin sayısı kaçtır?", ["18", "20", "24", "30", "36"], 2,
    "360 = 2³ · 3² · 5¹ şeklinde asal çarpanlarına ayrılır. Bölen sayısı (3 + 1)(2 + 1)(1 + 1) = 4 · 3 · 2 = 24'tür.");
  q("mat", "Üslü sayılar", 3, "7^100 sayısının birler basamağındaki rakam kaçtır?", ["1", "3", "7", "9", "0"], 0,
    "7'nin kuvvetlerinin birler basamağı 7, 9, 3, 1 şeklinde 4'lü periyotla tekrar eder. 100, 4'e tam bölündüğü için birler basamağı periyodun son terimi olan 1'dir.");
  q("mat", "Ortalama", 2, "5 sayının aritmetik ortalaması 12'dir. Bu sayılara 6 sayısı da eklenirse yeni ortalama kaç olur?", ["9", "10", "11", "12", "13"], 2,
    "5 sayının toplamı 60'tır. 6 eklenince toplam 66, sayı adedi 6 olur. Yeni ortalama 66 / 6 = 11'dir.");
  q("mat", "Kümeler", 2, "40 kişilik bir sınıfta 25 kişi İngilizce, 18 kişi Almanca bilmektedir; 5 kişi bu dillerin hiçbirini bilmemektedir. İki dili de bilen kaç kişi vardır?", ["4", "6", "8", "10", "12"], 2,
    "En az bir dil bilen 40 − 5 = 35 kişidir. 35 = 25 + 18 − x olduğundan iki dili bilen x = 8 kişidir.");

  /* ---------- TYT GEOMETRİ ---------- */
  q("geo", "Dik üçgen", 2, "Dik kenar uzunlukları 9 cm ve 12 cm olan bir dik üçgende hipotenüse ait yükseklik kaç cm'dir?", ["6", "7", "7,2", "7,5", "8"], 2,
    "Hipotenüs 15 cm'dir (9-12-15 üçgeni). Alan iki şekilde yazılır: (9·12)/2 = (15·h)/2, h = 108/15 = 7,2 cm.");
  q("geo", "Çember ve daire", 2, "Yarıçapı 5 cm olan bir çemberde, merkeze uzaklığı 3 cm olan kirişin uzunluğu kaç cm'dir?", ["6", "7", "8", "9", "10"], 2,
    "Merkezden kirişe indirilen dikme kirişi ortalar. Yarım kiriş √(5² − 3²) = 4 cm olur, kiriş 8 cm'dir.");
  q("geo", "Dörtgenler", 2, "Komşu kenarları 6 cm ve 8 cm olan bir paralelkenarda bu kenarlar arasındaki açı 30°'dir. Paralelkenarın alanı kaç cm²'dir?", ["12", "24", "24√3", "36", "48"], 1,
    "Alan = a · b · sin α = 6 · 8 · sin 30° = 48 · 1/2 = 24 cm²'dir.");
  q("geo", "Dörtgenler", 2, "Köşegen uzunluğu 10 cm, kısa kenarı 6 cm olan bir dikdörtgenin alanı kaç cm²'dir?", ["36", "42", "48", "52", "60"], 2,
    "Uzun kenar √(10² − 6²) = 8 cm'dir. Alan 6 · 8 = 48 cm²'dir.");
  q("geo", "Çokgenler", 3, "Bir kenarı 4 cm olan düzgün altıgenin alanı kaç cm²'dir?", ["12√3", "16√3", "24√3", "36√3", "48√3"], 2,
    "Düzgün altıgen, kenarı 4 cm olan 6 eşkenar üçgenden oluşur. Bir eşkenar üçgenin alanı (√3/4)·16 = 4√3'tür. Toplam alan 6 · 4√3 = 24√3 cm²'dir.");
  q("geo", "Katı cisimler", 2, "Taban yarıçapı 3 cm, yüksekliği 5 cm olan dik dairesel silindirin hacmi kaç π cm³'tür?", ["15", "30", "45", "60", "90"], 2,
    "Hacim = π r² h = π · 9 · 5 = 45π cm³'tür.");
  q("geo", "Analitik geometri", 2, "Analitik düzlemde A(1, 2) ve B(7, 10) noktaları arasındaki uzaklık kaç birimdir?", ["6", "8", "10", "12", "14"], 2,
    "|AB| = √((7 − 1)² + (10 − 2)²) = √(36 + 64) = √100 = 10 birimdir.");
  q("geo", "Benzerlik", 3, "ABC üçgeninde D ∈ [AB], E ∈ [AC] ve DE // BC'dir. |AD| = 4 cm, |DB| = 2 cm ve |DE| = 8 cm olduğuna göre |BC| kaç cm'dir?", ["10", "12", "14", "16", "18"], 1,
    "ADE ile ABC üçgenleri benzerdir: |DE| / |BC| = |AD| / |AB| = 4 / 6. 8 / |BC| = 4/6 olduğundan |BC| = 12 cm'dir.");
  q("geo", "Çokgenler", 2, "İç açılarının toplamı 1440° olan çokgenin kaç kenarı vardır?", ["8", "9", "10", "11", "12"], 2,
    "İç açılar toplamı (n − 2) · 180°'dir. (n − 2) · 180 = 1440 ise n − 2 = 8 ve n = 10'dur.");

  /* ---------- AYT MATEMATİK ---------- */
  q("amat", "Limit", 2, "lim (x → 1) (x³ − 1) / (x − 1) değeri kaçtır?", ["0", "1", "2", "3", "Limit yoktur"], 3,
    "x³ − 1 = (x − 1)(x² + x + 1) olduğundan sadeleştirme sonrası limit 1² + 1 + 1 = 3'tür.");
  q("amat", "Türev uygulamaları", 3, "f(x) = x³ − 3x² + 2 fonksiyonunun yerel minimum değeri kaçtır?", ["−4", "−2", "0", "2", "4"], 1,
    "f'(x) = 3x² − 6x = 3x(x − 2) = 0 ise x = 0 veya x = 2'dir. f'' (x) = 6x − 6 olduğundan x = 2'de f'' > 0 (yerel minimum). f(2) = 8 − 12 + 2 = −2'dir.");
  q("amat", "İntegral", 2, "∫ (0'dan 2'ye) (3x² + 2x) dx integralinin değeri kaçtır?", ["8", "10", "12", "14", "16"], 2,
    "Ters türev x³ + x²'dir. x = 2'de 8 + 4 = 12, x = 0'da 0 olduğundan sonuç 12'dir.");
  q("amat", "Logaritma", 3, "log₂(x − 1) + log₂(x + 1) = 3 denklemini sağlayan x değeri kaçtır?", ["2", "3", "4", "5", "6"], 1,
    "Logaritmalar birleştirilirse log₂(x² − 1) = 3 olur; x² − 1 = 8 ve x = ±3 bulunur. Tanım kümesi için x > 1 gerektiğinden x = 3'tür.");
  q("amat", "Trigonometri", 3, "x ∈ (π/2, π) ve sin x = 3/5 olduğuna göre tan x kaçtır?", ["−4/3", "−3/4", "3/4", "4/3", "−5/4"], 1,
    "II. bölgede cos x negatiftir: cos x = −√(1 − 9/25) = −4/5. tan x = sin x / cos x = (3/5) / (−4/5) = −3/4'tür.");
  q("amat", "Karmaşık sayılar", 2, "z = (2 + i)(1 − 3i) karmaşık sayısının sanal kısmı kaçtır?", ["−5", "−1", "1", "5", "7"], 0,
    "z = 2 − 6i + i − 3i² = 2 − 5i + 3 = 5 − 5i olur. Sanal kısım −5'tir.");
  q("amat", "Parabol", 2, "f(x) = x² − 4x + 7 fonksiyonunun alabileceği en küçük değer kaçtır?", ["1", "2", "3", "4", "7"], 2,
    "Tepe noktasının apsisi x = 4/2 = 2'dir. f(2) = 4 − 8 + 7 = 3 en küçük değerdir. (Tam kare: (x − 2)² + 3.)");
  q("amat", "Diziler", 2, "Bir aritmetik dizide a₃ = 7 ve a₇ = 19 olduğuna göre a₁₀ kaçtır?", ["25", "26", "27", "28", "30"], 3,
    "a₇ − a₃ = 4d = 12 ise d = 3'tür. a₁ = 7 − 2·3 = 1 ve a₁₀ = 1 + 9·3 = 28'dir.");
  q("amat", "Kombinasyon", 2, "8 kişilik bir gruptan 3 kişilik bir komisyon kaç farklı şekilde seçilebilir?", ["48", "52", "56", "64", "70"], 2,
    "C(8, 3) = (8 · 7 · 6) / (3 · 2 · 1) = 56'dır.");
})();
/* ===== Özgün soru bankası · 5. bölüm: Türkçe dil bilgisi (ince kalan konular) ===== */
(function () {
  const cnt = {};
  BANK.forEach(b => { cnt[b.s] = (cnt[b.s] || 0) + 1; });
  let k = 0;
  /* doğru cevap, sırayla A–E arasında dağıtılır */
  function q(t, d, text, dogru, yanlis, x) {
    const pos = (k++ * 2 + 1) % 5, o = yanlis.slice(); o.splice(pos, 0, dogru);
    cnt.turkce = (cnt.turkce || 0) + 1;
    BANK.push({ id: "turkce-" + cnt.turkce, s: "turkce", t, d, q: text, o, a: pos, x });
  }

  /* ---------- Cümlenin ögeleri ---------- */
  q("Cümlenin ögeleri", 2, "Aşağıdaki cümlelerin hangisinde özne gizlidir?", "Eve geç geldim.", ["Ali okula gitti.", "Yağmur dindi.", "Kuşlar uçtu.", "Hava soğudu."],
    "\"Eve geç geldim.\" cümlesinde \"gelen\" kişi yüklemin ekinden anlaşılır (ben), ama cümlede açıkça yazılmamıştır; bu yüzden özne gizlidir. Diğerlerinde özne açıkça yazılmıştır.");
  q("Cümlenin ögeleri", 2, "Aşağıdaki cümlelerin hangisinde yüklem isim soylu bir sözcüktür?", "Bu kitap çok ilginç.", ["Çocuk koşarak geldi.", "Annem yemek yapıyor.", "Dün akşam herkes erken uyudu.", "Öğrenciler sınıfa girdi."],
    "\"Bu kitap çok ilginç.\" cümlesinin yüklemi \"ilginç\" (isim soylu) sözcüktür. Diğer cümlelerin yüklemleri (geldi, yapıyor, uyudu, girdi) fiildir.");
  q("Cümlenin ögeleri", 2, "Aşağıdaki cümlelerin hangisinde belirtili nesne vardır?", "Zeynep mektubu yazdı.", ["Ahmet kitap okudu.", "Çocuklar bahçede oynadı.", "Babam eve geldi.", "Hava çok güzeldi."],
    "Belirtili nesne, -i hâl ekini alır: \"mektubu\". \"Ahmet kitap okudu.\" cümlesinde \"kitap\" ek almadığı için belirtisiz nesnedir; diğer cümlelerde nesne yoktur.");
  q("Cümlenin ögeleri", 3, "Aşağıdaki cümlelerin hangisinde yönelme hâlindeki (-e) bir dolaylı tümleç vardır?", "Ayşe arkadaşına mektup yazdı.", ["Ali kitabı aldı.", "Kardeşim sinemadan döndü.", "Çocuk yavaşça yürüdü.", "Onu çok sevdim."],
    "\"Arkadaşına\" sözcüğü -e (yönelme) hâl ekini almıştır ve yükleme \"kime?\" sorusuyla bağlanır. \"Sinemadan\" çıkma hâlindedir; \"onu\" nesnedir; \"yavaşça\" zarftır.");

  /* ---------- Fiilimsiler ---------- */
  q("Fiilimsiler", 2, "Aşağıdaki cümlelerin hangisinde isim-fiil (mastar) kullanılmıştır?", "Çalışmak başarının anahtarıdır.", ["Koşarak okula yetişti.", "Yanan ateşin başında ısındık.", "Gülerek içeri girdi.", "Okuyan öğrenciler başarılı oldu."],
    "\"Çalışmak\" sözcüğü -mak ekiyle isim görevinde kullanılan bir isim-fiildir. \"Koşarak\" ve \"gülerek\" zarf-fiil, \"yanan\" ve \"okuyan\" sıfat-fiildir.");
  q("Fiilimsiler", 2, "Aşağıdaki cümlelerin hangisinde sıfat-fiil vardır?", "Geçen yıl bu zamanlar Ankara'daydım.", ["Hızlıca koştu.", "Sevinçle bağırdı.", "Ders çalışmak istiyorum.", "Gülerek kapıyı açtı."],
    "\"Geçen\" sözcüğü -en ekiyle \"yıl\" adını niteleyen bir sıfat-fiildir. \"Çalışmak\" isim-fiil, \"gülerek\" zarf-fiildir; \"hızlıca\" ve \"sevinçle\" fiilimsi değildir.");
  q("Fiilimsiler", 2, "Aşağıdaki cümlelerin hangisinde zarf-fiil vardır?", "Eve gelince seni aradım.", ["Yorgun bir yolcu geldi.", "Uyuyan çocuğu uyandırma.", "Okumak güzel bir alışkanlıktır.", "Yazılan mektup ulaştı."],
    "\"Gelince\" sözcüğü -ince ekiyle yüklemin (aradım) zamanını bildiren bir zarf-fiildir. \"Uyuyan\" ve \"yazılan\" sıfat-fiil, \"okumak\" isim-fiildir.");
  q("Fiilimsiler", 1, "\"Annem, mutfakta yemek yaparken şarkı söylüyordu.\" cümlesindeki \"yaparken\" sözcüğü hangi fiilimsidir?", "Zarf-fiil", ["İsim-fiil", "Sıfat-fiil", "Ek-fiil", "Çekimli fiil"],
    "-ken eki, eylemin yapıldığı zamanı bildiren zarf-fiil (bağ-fiil) ekidir; \"yaparken\" de \"söylüyordu\" eylemini zaman yönünden tamamlar.");

  /* ---------- Noktalama ---------- */
  q("Noktalama", 1, "Aşağıdaki cümlelerin hangisinde noktalama işareti yanlış kullanılmıştır?", "Kaç yaşındasın.", ["Ne zaman geleceksin?", "Eyvah, geç kaldık!", "Ahmet, bana kitabı getir.", "Yarın sınav var."],
    "\"Kaç yaşındasın\" bir soru cümlesidir; sonuna nokta değil soru işareti (?) konur.");
  q("Noktalama", 2, "Aşağıdaki cümlelerin hangisinde iki nokta (:) doğru kullanılmıştır?", "Sepete şunları koydum: elma, armut ve muz.", ["Sepete: elma, armut ve muz koydum.", "Ali: yarın geliyor.", "Gel: dedi.", "Yarın: sinemaya gideceğiz."],
    "İki nokta, açıklanacak ya da sıralanacak bir şeyi duyuran bir ifadeden sonra gelir: \"şunları koydum:\". Diğer cümlelerde iki nokta gereksiz yere kullanılmıştır.");
  q("Noktalama", 2, "Aşağıdaki cümlelerin hangisinde kesme işareti yanlış kullanılmıştır?", "Türk'ler çalışkan bir millettir.", ["Ankara'ya gittik.", "Atatürk'ün sözlerini okuduk.", "Ali'ler bize geldi.", "Türkiye'nin başkenti Ankara'dır."],
    "Millet adları özel ad sayılmadığı için kesme işareti almaz: \"Türkler\". Kişi, yer ve ülke adlarına gelen ekler ise kesmeyle ayrılır (Ali'ler, Ankara'ya, Atatürk'ün, Türkiye'nin).");
  q("Noktalama", 2, "Aşağıdaki cümlelerin hangisinde virgül, sıralı cümleleri birbirinden ayırmak için kullanılmıştır?", "Yağmur yağdı, sokaklar ıslandı.", ["Ahmet, buraya gel.", "Elma, armut, muz aldım.", "Evet, haklısın.", "Ankara, Türkiye'nin başkentidir."],
    "\"Yağmur yağdı\" ve \"sokaklar ıslandı\" birbirinden bağımsız iki cümledir ve virgülle ayrılmıştır. \"Ahmet,\" hitap; \"Elma, armut, muz\" sıralı sözcük; \"Evet,\" cevap sözcüğü içindir.");

  /* ---------- Cümle türleri ---------- */
  q("Cümle türleri", 2, "Aşağıdaki cümlelerden hangisi yüklemine göre isim cümlesidir?", "Hava çok soğuktu.", ["Çocuk koştu.", "Kitabı okudum.", "Yarın gelecek.", "Pencereyi açtı."],
    "\"Soğuktu\" yüklemi isim soylu bir sözcük (soğuk) ile ek-fiilden oluşur, bu yüzden cümle isim cümlesidir. Diğerlerinin yüklemi fiildir.");
  q("Cümle türleri", 3, "Aşağıdaki cümlelerden hangisi birleşik cümledir?", "Gözlerini kapatıp uyudu.", ["Ali geldi.", "Hava soğuk.", "Kitap okudu.", "Yağmur yağdı."],
    "\"Kapatıp\" sözcüğü zarf-fiil olduğundan cümle, fiilimsi içeren bir birleşik cümledir. Diğerleri tek yargılı basit cümlelerdir.");
  q("Cümle türleri", 1, "Aşağıdaki cümlelerden hangisi soru cümlesi değildir?", "Ne güzel bir gün!", ["Kim geldi?", "Bu kitabı sen mi aldın?", "Hangi gün gideceksin?", "Okula ne zaman başlıyorsun?"],
    "\"Ne güzel bir gün!\" cümlesindeki \"ne\" soru değil, ünlem sözcüğüdür; cümle bir şaşkınlık ve beğeni bildirir.");

  /* ---------- Anlatım bozukluğu ---------- */
  q("Anlatım bozukluğu", 3, "Aşağıdaki cümlelerin hangisinde anlatım bozukluğu yoktur?", "Sınavda başarılı olmak için hem çok çalışmalı hem de düzenli uyumalısın.",
    ["Bu konuyu daha ayrıntılı olarak daha detaylı anlatacağım.", "Dün akşam yemeğinde yaklaşık olarak on kişi gibi vardık.", "Kitabı okumak ve izlemek hoşuma gitti.", "Bu yemeğin tadı ve kokusu çok güzel görünüyor."],
    "Doğru cümlede sözcükler anlam bakımından birbirine uygundur. Diğerlerinde gereksiz sözcük (ayrıntılı-detaylı; yaklaşık-gibi), mantık hatası (kitap izlenmez) ve anlam uyumsuzluğu (tat ve koku \"görünmez\") vardır.");
  q("Anlatım bozukluğu", 2, "Aşağıdaki cümlelerin hangisinde gereksiz sözcük kullanımından kaynaklanan bir anlatım bozukluğu vardır?", "Geri dönüp tekrar yeniden denedi.", ["Yarın erkenden yola çıkacağız.", "Çocuklar bahçede oynuyor.", "Kitabı masaya bıraktı.", "Sabah erken kalktım."],
    "\"Tekrar\" ve \"yeniden\" aynı anlamı taşır; \"geri dönüp\" ifadesi de bunlarla birlikte gereksiz tekrar oluşturur.");
  q("Anlatım bozukluğu", 2, "Aşağıdaki cümlelerin hangisinde özne-yüklem uyumsuzluğu vardır?", "Biz yarın sinemaya gideceksiniz.", ["Öğrenciler sınıfa girdi.", "Sen çok çalışıyorsun.", "Onlar geldi.", "Ben okula gidiyorum."],
    "Özne \"biz\" (1. çoğul kişi) olduğu hâlde yüklem \"gideceksiniz\" 2. çoğul kişi ekini taşımaktadır. Doğrusu \"gideceğiz\" olmalıdır.");

  /* ---------- Sözcük türleri ---------- */
  q("Sözcük türleri", 2, "Aşağıdaki cümlelerin hangisinde \"güzel\" sözcüğü zarf olarak kullanılmıştır?", "Güzel konuşuyor.", ["Güzel bir kız geldi.", "Güzeli seçti.", "O çok güzel.", "Güzel günler yakındır."],
    "\"Güzel konuşuyor\" cümlesinde \"güzel\", fiili (konuşuyor) niteleyerek zarf olmuştur. \"Güzel bir kız\"da sıfat, \"güzeli\"de isim, \"o çok güzel\"de yüklem olarak kullanılmıştır.");
  q("Sözcük türleri", 2, "Aşağıdaki cümlelerin hangisinde işaret zamiri vardır?", "Şunu bana ver.", ["Bu kalemi sen mi aldın?", "O çocuk çok akıllı.", "Bu evde oturuyorum.", "Şu masayı kaldır."],
    "\"Şunu\" tek başına bir ismin yerini tutarak zamir olmuştur. Diğer cümlelerde \"bu, o, şu\" bir adın önünde gelerek işaret sıfatı olmuştur.");
  q("Sözcük türleri", 3, "Aşağıdaki cümlelerin hangisinde \"ki\" bağlaç olarak kullanılmıştır?", "Öyle yoruldum ki hemen uyudum.", ["Sınıftaki öğrenciler sustu.", "Evdeki hesap çarşıya uymaz.", "Dünkü sınav zordu.", "Duvardaki resim düştü."],
    "Bağlaç olan \"ki\" ayrı yazılır ve iki cümleyi bağlar: \"Öyle yoruldum ki hemen uyudum.\" Diğerlerindeki \"-ki\" bir ilgi ekidir ve bitişik yazılır.");

  /* ---------- Yazım kuralları ---------- */
  q("Yazım kuralları", 2, "Aşağıdaki cümlelerin hangisinde yazım yanlışı vardır?", "Yarın ki toplantıya gelecek misin?", ["Hiçbir şey söylemedi.", "Herkes bu sonuçtan memnundu.", "Ayrıca yarın görüşelim.", "Bu yüzden geç kaldım."],
    "İlgi eki olan \"-ki\" bitişik yazılır: \"yarınki toplantı\". Diğer cümlelerdeki yazımlar doğrudur.");
  q("Yazım kuralları", 2, "Aşağıdaki cümlelerin hangisinde soru eki \"mi\" yanlış yazılmıştır?", "Çok güzelmi?", ["Geldin mi?", "Okula gittin mi?", "Sen de mi geliyorsun?", "Bunu yaptın mı?"],
    "Soru eki \"mi\" her zaman ayrı yazılır: \"Çok güzel mi?\"");
})();
/* ===== Özgün soru bankası · 6. bölüm: TYT/AYT Fizik ve Kimya hesaplamalı sorular (cevapları ayrı bir testle bağımsız hesaplanır) ===== */
(function () {
  const cnt = {};
  BANK.forEach(b => { cnt[b.s] = (cnt[b.s] || 0) + 1; });
  function q(s, t, d, text, o, a, x) {
    cnt[s] = (cnt[s] || 0) + 1;
    BANK.push({ id: s + "-" + cnt[s], s, t, d, q: text, o, a, x });
  }
  q("fizik", "Hareket", 1, "Sabit 72 km/sa hızla giden bir araç 20 saniyede kaç metre yol alır?", ["200", "300", "400", "500", "600"], 2,
    "72 km/sa = 72 · (1000/3600) = 20 m/s olur. Yol = hız · zaman = 20 · 20 = 400 m bulunur.");
  q("fizik", "Hareket", 2, "Durgun halden harekete geçen bir cisim 4 m/s² sabit ivmeyle 5 saniye hızlanıyor. Bu sürede aldığı yol kaç metredir?", ["25", "40", "50", "75", "100"], 2,
    "Başlangıç hızı sıfır olduğundan x = ½ · a · t² = ½ · 4 · 25 = 50 m olur.");
  q("fizik", "Newton'un hareket yasaları", 1, "Kütlesi 6 kg olan bir cisme sürtünmesiz yatay düzlemde 18 N net kuvvet uygulanıyor. Cismin ivmesi kaç m/s² olur?", ["1", "2", "3", "4", "6"], 2,
    "Net kuvvet F = m · a olduğundan a = 18 / 6 = 3 m/s² bulunur.");
  q("fizik", "İş, enerji ve güç", 1, "Bir cismi kuvvet yönünde 5 m yer değiştiren 20 N'luk sabit kuvvetin yaptığı iş kaç joule'dür?", ["25", "50", "100", "150", "200"], 2,
    "İş = kuvvet · yer değiştirme = 20 · 5 = 100 J olur.");
  q("fizik", "İş, enerji ve güç", 1, "12 saniyede 600 joule iş yapan bir makinenin gücü kaç watt'tır?", ["20", "30", "40", "50", "72"], 3,
    "Güç = iş / zaman = 600 / 12 = 50 W olur.");
  q("fizik", "Basınç", 1, "Ağırlığı 200 N olan bir cisim yatay zeminde 0,5 m² alana oturuyor. Zemine uyguladığı basınç kaç pascal'dır?", ["100", "200", "400", "800", "1000"], 2,
    "Basınç = kuvvet / alan = 200 / 0,5 = 400 Pa olur.");
  q("fizik", "Madde ve özellikleri", 1, "Kütlesi 300 g, hacmi 100 cm³ olan düzgün bir cismin özkütlesi kaç g/cm³'tür?", ["1", "2", "3", "4", "5"], 2,
    "Özkütle = kütle / hacim = 300 / 100 = 3 g/cm³ olur.");
  q("fizik", "Elektrik", 1, "Uçları arasındaki potansiyel farkı 12 V olan 4 Ω'luk bir dirençten geçen akım kaç amperdir?", ["1", "2", "3", "4", "6"], 2,
    "Ohm yasasına göre I = V / R = 12 / 4 = 3 A olur.");
  q("fizik", "Elektrik", 2, "2 Ω, 3 Ω ve 5 Ω'luk dirençler seri bağlanıp 20 V'luk üretece bağlanıyor. Devreden geçen akım kaç amperdir?", ["1", "2", "4", "5", "10"], 1,
    "Seri bağlı dirençlerde eş değer direnç 2 + 3 + 5 = 10 Ω'dur. I = V / R = 20 / 10 = 2 A olur.");
  q("fizik", "Elektrik", 2, "6 Ω ve 3 Ω'luk iki direnç paralel bağlandığında eş değer direnç kaç Ω olur?", ["1", "2", "3", "4,5", "9"], 1,
    "Paralelde 1/R = 1/6 + 1/3 = 3/6 = 1/2 olduğundan R = 2 Ω bulunur.");
  q("fizik", "İş, enerji ve güç", 1, "Kütlesi 2 kg olan bir cisim 6 m/s hızla hareket ediyor. Kinetik enerjisi kaç joule'dür?", ["12", "18", "24", "36", "72"], 3,
    "Kinetik enerji = ½ · m · v² = ½ · 2 · 36 = 36 J olur.");
  q("fizik", "Isı ve sıcaklık", 2, "Özısısı 4,2 J/(g·°C) olan 200 g suyun sıcaklığı 10 °C artırılıyor. Suya verilen ısı kaç joule'dür?", ["840", "2100", "4200", "8400", "16800"], 3,
    "Q = m · c · ΔT = 200 · 4,2 · 10 = 8400 J olur.");
  q("kimya", "Mol kavramı", 1, "36 gram su kaç mol'dür? (H₂O = 18 g/mol)", ["1", "2", "3", "4", "18"], 1,
    "Mol sayısı = kütle / mol kütlesi = 36 / 18 = 2 mol olur.");
  q("kimya", "Mol kavramı", 1, "0,5 mol CO₂ kaç gramdır? (C = 12, O = 16)", ["11", "22", "44", "66", "88"], 1,
    "CO₂'nin mol kütlesi 12 + 32 = 44 g/mol'dür. Kütle = 0,5 · 44 = 22 g olur.");
  q("kimya", "Gazlar", 1, "Normal koşullarda 2 mol gaz kaç litre hacim kaplar?", ["22,4", "33,6", "44,8", "67,2", "89,6"], 2,
    "Normal koşullarda 1 mol gaz 22,4 L olduğundan 2 mol gaz 44,8 L hacim kaplar.");
  q("kimya", "Karışımlar", 1, "0,5 mol tuz içeren 250 mL çözeltinin molar derişimi kaç mol/L'dir?", ["0,5", "1", "2", "4", "8"], 2,
    "Derişim = mol / hacim(L) = 0,5 / 0,25 = 2 M olur.");
  q("kimya", "Karışımlar", 2, "100 mL 2 M'lık çözelti saf su eklenerek toplam hacmi 400 mL'ye tamamlanıyor. Yeni derişim kaç M olur?", ["0,25", "0,5", "1", "2", "4"], 1,
    "Seyrelmede mol sayısı değişmez: 2 · 100 = M · 400 olduğundan M = 0,5 M bulunur.");
  q("kimya", "Karışımlar", 1, "20 gram tuz 80 gram suda çözülüyor. Çözeltinin kütlece yüzde derişimi kaçtır?", ["10", "15", "20", "25", "40"], 2,
    "Çözelti kütlesi 100 g'dır. Yüzde = 20 / 100 · 100 = %20 olur.");
  q("kimya", "Atom yapısı", 1, "17 protonu ve 18 nötronu olan bir atomun kütle numarası kaçtır?", ["17", "18", "34", "35", "36"], 3,
    "Kütle numarası proton ve nötron sayılarının toplamıdır: 17 + 18 = 35.");
  q("kimya", "Atom yapısı", 2, "Atom numarası 11 olan Na atomu bir elektron vererek Na⁺ iyonu oluşturuyor. Na⁺ iyonunda kaç elektron vardır?", ["9", "10", "11", "12", "23"], 1,
    "Nötr Na atomunda 11 elektron vardır. Bir elektron verince 11 − 1 = 10 elektron kalır.");
  q("kimya", "Kimyasal hesaplamalar", 2, "N₂ + 3H₂ → 2NH₃ tepkimesinde 6 mol H₂ yeterli N₂ ile tepkimeye girerse kaç mol NH₃ oluşur?", ["2", "3", "4", "6", "12"], 2,
    "3 mol H₂ 2 mol NH₃ verdiğinden 6 mol H₂ için 6 · 2 / 3 = 4 mol NH₃ oluşur.");
  q("kimya", "Asitler ve bazlar", 2, "[H⁺] = 10⁻³ M olan bir çözeltinin pH değeri kaçtır?", ["1", "3", "7", "11", "14"], 1,
    "pH = −log[H⁺] = −log(10⁻³) = 3 olur.");
  q("kimya", "Asitler ve bazlar", 2, "25 °C'de pOH değeri 4 olan sulu çözeltinin pH değeri kaçtır?", ["4", "7", "10", "11", "14"], 2,
    "25 °C'de pH + pOH = 14 olduğundan pH = 14 − 4 = 10 bulunur.");
  q("kimya", "Gazlar", 2, "Sabit sıcaklıkta 2 atm basınçta 6 L hacim kaplayan gaz, basıncı 3 atm'ye çıkarılıyor. Yeni hacim kaç litre olur?", ["2", "3", "4", "9", "12"], 2,
    "Boyle yasasında P₁V₁ = P₂V₂ olduğundan 2 · 6 = 3 · V₂ ve V₂ = 4 L bulunur.");
  q("afizik", "Düşey atışlar", 2, "45 m yükseklikten serbest bırakılan cisim yere kaç saniyede çarpar? (g = 10 m/s², sürtünme yok)", ["2", "3", "4,5", "5", "9"], 1,
    "h = ½ · g · t² olduğundan 45 = 5 · t² ve t² = 9 olur. Buradan t = 3 s bulunur.");
  q("afizik", "Basit harmonik hareket", 3, "Uzunluğu 2,5 m olan basit sarkacın periyodu kaç saniyedir? (g = 10 m/s²)", ["π/2", "π", "2π", "4π", "5π"], 1,
    "T = 2π√(L/g) = 2π√(2,5/10) = 2π · 0,5 = π saniye olur.");
  q("afizik", "Elektrik alan ve Coulomb kuvveti", 3, "1 µC'luk iki noktasal yük arasındaki uzaklık 0,3 m'dir. Aralarındaki elektriksel kuvvet kaç N'dur? (k = 9·10⁹ N·m²/C²)", ["0,01", "0,1", "1", "10", "100"], 1,
    "F = k · q₁ · q₂ / r² = 9·10⁹ · 10⁻⁶ · 10⁻⁶ / 0,09 = 9·10⁻³ / 0,09 = 0,1 N olur.");
  q("afizik", "Dalgalar", 2, "Dalga boyu 2 m, frekansı 150 Hz olan bir dalganın yayılma hızı kaç m/s'dir?", ["75", "150", "300", "450", "600"], 2,
    "Dalga hızı v = λ · f = 2 · 150 = 300 m/s olur.");
  q("afizik", "İtme ve momentum", 3, "Kütlesi 3 kg olan cisim 4 m/s hızla gidip durgun 1 kg'lık cisme çarpıp yapışıyor. Birleşik sistemin hızı kaç m/s olur?", ["1", "2", "3", "4", "6"], 2,
    "Momentum korunur: 3 · 4 = (3 + 1) · v olduğundan v = 12 / 4 = 3 m/s bulunur.");
  q("afizik", "Elektrik alan ve Coulomb kuvveti", 2, "4 µC'luk bir yük elektrik alan içinde 0,02 N'luk kuvvet görüyor. Alanın şiddeti kaç N/C'dir?", ["500", "2000", "5000", "8000", "50000"], 2,
    "E = F / q = 0,02 / (4·10⁻⁶) = 5000 N/C olur.");
  q("akimya", "Kimyasal denge", 3, "N₂ + 3H₂ ⇌ 2NH₃ tepkimesi dengedeyken [NH₃] = 2 M, [N₂] = 1 M ve [H₂] = 1 M'dır. Denge sabiti Kc kaçtır?", ["1", "2", "4", "8", "16"], 2,
    "Kc = [NH₃]² / ([N₂] · [H₂]³) = 4 / (1 · 1) = 4 bulunur.");
  q("akimya", "Kimyasal tepkimelerde enerji", 2, "Bir tepkimenin iki basamağının entalpi değişimleri −100 kJ ve −50 kJ'dür. Toplam tepkimenin entalpi değişimi kaç kJ'dür?", ["−50", "−100", "−150", "50", "150"], 2,
    "Hess yasasına göre basamakların entalpileri toplanır: −100 + (−50) = −150 kJ.");
  q("akimya", "Çözünürlük dengesi", 3, "25 °C'de AgCl'nin çözünürlük çarpımı Kçç = 10⁻¹⁰'dur. AgCl'nin saf sudaki çözünürlüğü kaç mol/L'dir?", ["10⁻¹⁰", "10⁻⁷", "10⁻⁵", "10⁻³", "10⁻²"], 2,
    "AgCl → Ag⁺ + Cl⁻ olduğundan Kçç = s · s = s² = 10⁻¹⁰ ve s = 10⁻⁵ mol/L olur.");
  q("akimya", "Elektrokimya", 3, "Cu²⁺ + 2e⁻ → Cu tepkimesine göre 3 mol elektronla kaç gram Cu kaplanır? (Cu = 64 g/mol)", ["32", "64", "96", "128", "192"], 2,
    "2 mol elektron 1 mol Cu oluşturur. 3 mol elektron 1,5 mol Cu verir ve kütle 1,5 · 64 = 96 g olur.");
  q("akimya", "Tepkime hızları", 2, "Hız bağıntısı r = k·[A]² olan bir tepkimede A'nın derişimi iki katına çıkarılırsa hız kaç katına çıkar?", ["2", "3", "4", "6", "8"], 2,
    "[A] iki katına çıkınca hız 2² = 4 katına çıkar.");
  q("akimya", "Atom ve periyodik sistem", 2, "Bir elementin %20'si 10 kütle numaralı, %80'i 11 kütle numaralı izotoptur. Elementin ortalama atom kütlesi kaçtır?", ["10,2", "10,5", "10,8", "11", "11,2"], 2,
    "Ortalama atom kütlesi = 0,20 · 10 + 0,80 · 11 = 2 + 8,8 = 10,8 olur.");
})();
/* ===== Özgün soru bankası · 7. bölüm: zor ve orta düzey kavram soruları (öğretmen onayı önerilir) ===== */
(function () {
  const cnt = {};
  BANK.forEach(b => { cnt[b.s] = (cnt[b.s] || 0) + 1; });
  function q(s, t, d, text, o, a, x) {
    cnt[s] = (cnt[s] || 0) + 1;
    const id = s + "-7-" + cnt[s];
    /* seçenek sırasını soru koduna göre sabit biçimde karıştır (doğru cevap hep B/C'de toplanmasın) */
    let h = 2166136261; for (const ch of id + text.slice(0, 20)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
    const ord = o.map((_, i) => i); for (let i = ord.length - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0; const j = h % (i + 1); [ord[i], ord[j]] = [ord[j], ord[i]]; }
    BANK.push({ id, s, t, d, q: text, o: ord.map(i => o[i]), a: ord.indexOf(a), x });
  }
  q("tarih", "Osmanlı Devleti", 3, "Osmanlı Devleti'nde Karlofça Antlaşması (1699) ile ilgili aşağıdakilerden hangisi söylenemez?",
    ["Osmanlı ilk kez büyük çapta toprak kaybetmiştir.", "Macaristan ve Transilvanya Avusturya'ya bırakılmıştır.", "Antlaşma ile Osmanlı Devleti Rusya ile Azak Kalesi için iki yıllık ateşkes yapmıştır.", "Antlaşmayla Fransa'ya kapitülasyonlar verilmiştir.", "Mora Yarımadası Venedik'e bırakılmıştır."],
    3, "Fransa'ya kapitülasyonlar 1569'da (Kanuni döneminde) verilmiştir; Karlofça ile ilgisi yoktur. Diğer seçenekler Karlofça'nın hükümleridir.");
  q("tarih", "Kurtuluş Savaşı", 3, "Aşağıdaki gelişmelerden hangisi Mudanya Ateşkesi'nin (1922) doğrudan sonucudur?",
    ["Doğu Trakya'nın Türklere bırakılması ve İstanbul'un TBMM yönetimine geçeceğinin kabul edilmesi", "Sakarya Meydan Muharebesi'nin kazanılması", "Lozan'da boğazlar rejiminin kesinleşmesi", "Saltanatın kaldırılması kararının alınması", "Kars Antlaşması'nın imzalanması"],
    0, "Mudanya Ateşkesi ile Yunanistan Doğu Trakya'yı boşaltmayı, İtilaf Devletleri de İstanbul ve Boğazlar'ın TBMM'ye bırakılmasını kabul etmiştir. Saltanat ise 1 Kasım 1922'de kaldırılmıştır; seçenekte ‘doğrudan sonuç’ değildir.");
  q("tarih", "İnkılap Tarihi", 3, "Aşağıdaki inkılaplardan hangisi laiklik ilkesiyle doğrudan ilgili DEĞİLDİR?",
    ["Tevhid-i Tedrisat Kanunu'nun çıkarılması", "Medeni Kanun'un kabul edilmesi", "Tekke ve zaviyelerin kapatılması", "Soyadı Kanunu'nun kabul edilmesi", "Halifeliğin kaldırılması"],
    3, "Soyadı Kanunu (1934) toplumsal bir düzenlemedir; diğerleri din ile devlet işlerinin ayrılmasına yönelik adımlardır.");
  q("tarih", "İlk Türk Devletleri", 2, "Orhun Yazıtları ile ilgili aşağıdakilerden hangisi doğrudur?",
    ["Göktürk Devleti'nin yazılı belgesidir ve Köktürk alfabesiyle yazılmıştır.", "Uygur Devleti'nin kuruluşunu anlatır.", "Arap alfabesiyle yazılmıştır.", "Dede Korkut hikâyelerini içerir.", "Karahanlılar döneminde yazılmıştır."],
    0, "Orhun Yazıtları (Bilge Kağan, Kül Tigin, Tonyukuk) Göktürk dönemine aittir ve Köktürk alfabesiyle yazılmıştır.");
  q("tarih", "Osmanlı Devleti", 3, "Tanzimat Fermanı'nın aşağıdaki hedeflerden hangisini taşıdığı söylenemez?",
    ["Can, mal ve namus güvenliğinin sağlanması", "Vergilerin adil biçimde toplanması", "Askerlik süresinin düzenlenmesi", "Anayasa ile meclisin kurulması", "Rüşvetin önlenmesi ve yargılamada eşitlik"],
    3, "Meclis ve anayasa (Kanun-i Esasi, 1876) Meşrutiyet'in konusudur; Tanzimat Fermanı (1839) padişahın yetkilerini yazılı bir anayasa ile sınırlamamıştır.");
  q("cografya", "Türkiye'nin İklimi", 3, "Karadeniz Bölgesi'nde yıl boyunca her mevsim yağış alınmasının asıl nedeni aşağıdakilerden hangisidir?",
    ["Dağların kıyıya paralel uzanarak nemli rüzgârları yükseltmesi ve yağış kuşağında yer alması", "Bölgenin güneye bakması", "Yüksek basınç kuşağında bulunması", "Çöl iklimine komşu olması", "Karasal iklim etkisinde kalması"],
    0, "Karadeniz'in nemli hava kütleleri, kıyıya paralel dağlarda yükselerek yamaç yağışı bırakır; bu yüzden yağış her mevsim görülür.");
  q("cografya", "Harita Bilgisi", 3, "Ölçeği 1/500.000 olan bir haritada 6 cm olan uzunluk gerçekte kaç km'dir?",
    ["15", "30", "3", "60", "300"], 1, "6 × 500.000 = 3.000.000 cm = 30 km.");
  q("cografya", "Harita Bilgisi", 3, "Aynı iki nokta arasındaki gerçek uzaklık 1/1.000.000 ölçekli haritada 4 cm ise 1/2.000.000 ölçekli haritada kaç cm gösterilir?",
    ["8", "4", "2", "1", "16"], 2, "Gerçek uzaklık 40 km. 1/2.000.000'lik haritada 4.000.000 cm ÷ 2.000.000 = 2 cm.");
  q("cografya", "Yerin Şekillenmesi", 3, "Aşağıdakilerden hangisi iç kuvvetlerin (endojen) oluşturduğu bir yer şeklidir?",
    ["Delta ovası", "Volkanik koni", "Kanyon", "Obruk", "Peribacası"], 1, "Volkanik koni, magmanın yüzeye çıkmasıyla (iç kuvvet) oluşur; diğerleri akarsu, çözünme ve aşınma gibi dış kuvvetlerin ürünüdür.");
  q("cografya", "Nüfus", 2, "Bir ülkenin nüfus piramidinin tabanı geniş, tepesi dar ise aşağıdakilerden hangisi söylenebilir?",
    ["Genç nüfus oranı yüksektir.", "Yaşlı nüfus oranı yüksektir.", "Nüfus azalmaktadır.", "Ortalama yaşam süresi çok uzundur.", "Doğum oranı çok düşüktür."],
    0, "Geniş taban doğum oranının ve genç nüfusun yüksek olduğunu gösterir.");
  q("edebiyat", "Edebi Sanatlar", 3, "“Gözlerin gecenin ışığı, yüzün ayın ta kendisi” dizesinde aşağıdaki sanatlardan hangisi vardır?",
    ["Teşbih (benzetme)", "Hüsn-i talil", "Tezat", "Kinaye", "Mecaz-ı mürsel"],
    0, "“Yüzün ayın ta kendisi” benzetmedir (teşbih); benzetilen ve benzeyen birlikte kullanılmıştır.");
  q("edebiyat", "Divan Edebiyatı", 3, "Aşağıdakilerden hangisi Divan edebiyatının nazım şekillerinden biri DEĞİLDİR?",
    ["Gazel", "Kaside", "Mesnevi", "Rubai", "Koşma"], 4, "Koşma, halk edebiyatı nazım şeklidir.");
  q("edebiyat", "Cumhuriyet Dönemi", 3, "“Kuyucaklı Yusuf” romanının yazarı kimdir?",
    ["Sabahattin Ali", "Yakup Kadri Karaosmanoğlu", "Reşat Nuri Güntekin", "Halide Edib Adıvar", "Refik Halit Karay"], 0, "Kuyucaklı Yusuf, Sabahattin Ali'nin romanıdır.");
  q("edebiyat", "Tanzimat Dönemi", 3, "Aşağıdakilerden hangisi Tanzimat edebiyatında ilk Türk tiyatro eserlerinden biridir?",
    ["Şair Evlenmesi (Şinasi)", "Eski Hastalık (Hamit)", "Sergüzeşt (Samipaşazade)", "Araba Sevdası (Ekrem)", "Aşk-ı Memnu (Halit Ziya)"],
    0, "Şinasi'nin Şair Evlenmesi (1860) ilk Türk tiyatro eseri sayılır; Aşk-ı Memnu roman, Sergüzeşt ve Araba Sevdası ise romandır.");
  q("turkce", "Dil Bilgisi", 3, "Aşağıdaki cümlelerin hangisinde ‘-ki’ eki yazımı bakımından diğerlerinden farklıdır?",
    ["Sen de gel, bende ki kitap sende kalsın.", "Evdeki hesap çarşıya uymaz.", "Bahçedeki çiçekler açmış.", "Dünkü toplantı çok uzundu.", "Sınıftaki öğrenciler çalışıyor."],
    0, "“bende ki” ayrı yazılamaz; ek bitişik yazılmalıydı (“bendeki”). Diğer cümlelerde -ki ek olarak doğru yazılmıştır.");
  q("turkce", "Anlatım Bozuklukları", 3, "Aşağıdaki cümlelerden hangisinde anlatım bozukluğu vardır?",
    ["Yarın akşam toplantıya gelecek misiniz?", "Kitabı okudu ve yazara hayran kaldı.", "Bu konuyu daha önce hiç duymamıştım ve yeni öğrendim.", "Havanın soğuk olmasına rağmen yürüyüşe çıktık.", "Gençler sokakta futbol oynuyordu."],
    2, "“daha önce hiç duymamıştım” ile “yeni öğrendim” anlam bakımından birlikte kullanılmış, gereksiz tekrar yapılmıştır.");
  q("felsefe", "Bilgi Felsefesi", 3, "“Doğru bilgiye ancak akıl yoluyla ulaşılır.” görüşünü savunan felsefe akımı aşağıdakilerden hangisidir?",
    ["Rasyonalizm", "Empirizm", "Septisizm", "Pragmatizm", "Pozitivizm"], 0, "Bilginin kaynağını akıl olarak gören görüş rasyonalizmdir (Descartes, Spinoza, Leibniz).");
  q("felsefe", "Bilgi Felsefesi", 3, "‘Her bilgi duyum ile başlar; zihin doğuştan boş bir levhadır (tabula rasa).’ görüşü kime aittir?",
    ["John Locke", "Descartes", "Platon", "Kant", "Parmenides"], 0, "Tabula rasa görüşü empirist John Locke'a aittir.");
  q("felsefe", "Ahlak Felsefesi", 3, "Kant'ın ahlak anlayışında bir eylemin ahlaki değerini belirleyen şey aşağıdakilerden hangisidir?",
    ["Eylemin sonucunda sağlanan fayda", "Eylemin ödev duygusuyla ve evrenselleştirilebilir bir ilkeyle yapılması", "Toplumun onayı", "Kişinin duyguları", "Eylemin dinî kurallara uygunluğu"],
    1, "Kant'a göre ahlaki eylem, sonuca bakmaksızın ödev bilinciyle ve evrensel yasa olabilecek bir ilkeyle yapılan eylemdir.");
  q("din", "İslam ve İbadet", 2, "Aşağıdakilerden hangisi İslam'ın şartlarından biri değildir?",
    ["Hac", "Zekât", "Cihad", "Oruç", "Namaz"], 2, "İslam'ın beş şartı: kelime-i şehadet, namaz, oruç, zekât ve hac. Cihad bunlardan değildir.");
  q("biyoloji", "Hücre", 3, "Aşağıdaki organellerden hangisi çift zarlı olup kendi DNA'sına sahiptir?",
    ["Ribozom", "Mitokondri", "Lizozom", "Golgi aygıtı", "Endoplazmik retikulum"], 1, "Mitokondri ve kloroplast çift zarlıdır ve kendi DNA'larını taşır.");
  q("biyoloji", "Hücre Bölünmesi", 3, "2n = 12 kromozomlu bir hücre mayoz I'in sonunda oluşan her hücrede kaç kromozom bulunur?",
    ["24", "12", "6", "3", "18"], 2, "Mayoz I sonunda kromozom sayısı yarıya iner: n = 6 (her biri hâlâ çift kromatidli).");
  q("biyoloji", "Enzimler", 3, "Enzimlerle ilgili aşağıdakilerden hangisi yanlıştır?",
    ["Tepkime hızını artırırlar.", "Tepkime sonunda değişmeden kalırlar.", "Aktivasyon enerjisini düşürürler.", "Sıcaklık çok yükselince denatüre olabilirler.", "Her enzim tüm substratlara etki eder."],
    4, "Enzimler substrata özgüdür; her enzim yalnızca belirli bir madde veya madde grubuna etki eder.");
  q("biyoloji", "Ekoloji", 3, "Besin zincirinde enerji aktarımı ile ilgili aşağıdakilerden hangisi doğrudur?",
    ["Enerji her basamakta artar.", "Enerjinin yaklaşık %10'u bir üst basamağa aktarılır.", "Üreticilerde enerji en azdır.", "Ayrıştırıcılar enerji akışının dışındadır.", "Enerji döngüsel olarak geri kazanılır."],
    1, "Enerji akışı tek yönlüdür ve her basamakta yaklaşık %10 bir üst basamağa aktarılır (on kuralı).");
  q("biyoloji", "Solunum", 3, "Aerobik hücresel solunumda glikozun tam yıkımı sonucunda aşağıdakilerden hangisi oluşur?",
    ["Etil alkol ve CO₂", "Laktik asit", "CO₂, H₂O ve ATP", "Yalnızca O₂", "Piruvat ve NADH"], 2, "Oksijenli solunumda glikoz CO₂ ve H₂O'ya kadar yıkılır; enerji ATP olarak elde edilir.");
})();
/* ===== Özgün soru bankası · 8. bölüm: Türkçe, sosyal bilimler, felsefe ve edebiyat (öğretmen onayı önerilir) ===== */
(function () {
  const cnt = {};
  BANK.forEach(b => { cnt[b.s] = (cnt[b.s] || 0) + 1; });
  function q(s, t, d, text, o, a, x) {
    cnt[s] = (cnt[s] || 0) + 1;
    const id = s + "-8-" + cnt[s];
    /* seçenek sırasını soru koduna göre sabit biçimde karıştır (doğru cevap hep B/C'de toplanmasın) */
    let h = 2166136261; for (const ch of id + text.slice(0, 20)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
    const ord = o.map((_, i) => i); for (let i = ord.length - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0; const j = h % (i + 1); [ord[i], ord[j]] = [ord[j], ord[i]]; }
    BANK.push({ id, s, t, d, q: text, o: ord.map(i => o[i]), a: ord.indexOf(a), x });
  }
  /* ---- TÜRKÇE ---- */
  q("turkce", "Sözcükte Yapı", 2, "Aşağıdaki sözcüklerden hangisi birleşik sözcüktür?",
    ["Kalemlik", "Güzelce", "Hanımeli", "Okuyucu", "Gözlük"], 2, "Hanımeli, iki ayrı sözcüğün (hanım + eli) kaynaşmasıyla oluşmuş birleşik sözcüktür. Diğerleri yapım ekiyle türetilmiştir.");
  q("turkce", "Ses Olayları", 2, "Aşağıdaki sözcüklerden hangisinde ünsüz yumuşaması (ünsüz benzeşmesi değil) görülür? (Sözcüklere -ı/-i eki getirildiğinde)",
    ["Evi", "Kolu", "Kitabı", "Başı", "Yolu"], 2, "Kitap + ı → kitabı: sondaki sert ünsüz (p), ünlüyle başlayan ek alınca yumuşayıp b'ye dönüşmüştür.");
  q("turkce", "Ses Olayları", 3, "Aşağıdaki sözcüklerin hangisinde ünlü düşmesi vardır?",
    ["Kolu", "Omzu", "Evi", "Yolu", "Başı"], 1, "Omuz + u → omzu: ikinci hecedeki dar ünlü (u) ekle birlikte düşmüştür.");
  q("turkce", "Fiilimsiler", 3, "Aşağıdaki cümlelerin hangisinde isim-fiil (mastar) vardır?",
    ["Koşan çocuk düştü.", "Gülerek konuştu.", "Çalışmak başarının anahtarıdır.", "Okuyunca anladım.", "Gelen misafir tanıdıktı."],
    2, "“Çalışmak” sözcüğündeki -mak eki isim-fiil yapar. “Koşan, gelen” sıfat-fiil; “gülerek, okuyunca” zarf-fiildir.");
  q("turkce", "Cümlenin Ögeleri", 3, "Aşağıdaki cümlelerin hangisinde ** ** içindeki sözcük belirtili nesnedir?",
    ["Ahmet **kitap** okudu.", "**Ahmet** kitabı masaya bıraktı.", "Ahmet kitabı **masaya** bıraktı.", "Ahmet **kitabı** masaya bıraktı.", "**Dün** kitabı bıraktı."],
    3, "“Kitabı” -ı hâl ekini almış, ‘neyi?’ sorusuna cevap veren belirtili nesnedir. “Kitap” belirtisiz, “masaya” dolaylı tümleç, “dün” zarf tümleci, “Ahmet” öznedir.");
  q("turkce", "Noktalama", 3, "Aşağıdaki cümlelerin hangisinde virgül gereksiz (yanlış) kullanılmıştır?",
    ["Evet, geliyorum.", "Sabah erken kalktı, kahvaltı yaptı, işe gitti.", "Kitabı, okudum.", "Anne, bana bir bak.", "Yarın, belki de öbür gün gelirim."],
    2, "“Kitabı, okudum.” cümlesinde nesne ile yüklem arasına virgül gelmez. Diğer cümlelerde virgül; evet, sıralama, hitap ve ara söz için doğru kullanılmıştır.");
  q("turkce", "Yazım Kuralları", 2, "Aşağıdaki sözcüklerden hangisinin yazılışı yanlıştır?",
    ["Yanlış", "Herkes", "Yanlız", "Birçok", "Hiçbir"], 2, "Doğrusu “yalnız”dır. Diğer sözcüklerin yazılışları doğrudur.");
  q("turkce", "Söz Varlığı", 2, "“Göz yummak” deyiminin anlamı aşağıdakilerden hangisidir?",
    ["Uyumak", "Bir yanlışı görmezden gelmek", "Çok sevmek", "Dikkatle bakmak", "Gözünü korumak"], 1, "“Göz yummak”, bir kusur veya yanlışa bilerek karışmamak, görmezden gelmektir.");
  q("turkce", "Söz Varlığı", 3, "“Damlaya damlaya göl olur.” atasözü aşağıdaki durumlardan hangisiyle ilgilidir?",
    ["Her gün azar azar biriktirilen paranın zamanla büyük bir meblağa ulaşması", "Yağmurdan sonra göllerin dolması", "Yeni bir göl açılması", "Çok su içmenin zararlı olması", "Su tasarrufunun gerekliliği"],
    0, "Atasözü, küçük birikimlerin zamanla büyük sonuç verdiğini anlatır. Düz anlamı değil, mecaz anlamı sorulmuştur.");
  q("turkce", "Tamlamalar", 2, "Aşağıdakilerden hangisi isim tamlamasıdır?",
    ["Sarı çiçek", "Okuyan çocuk", "Kitabın kapağı", "Çok güzel", "Ali geldi"], 2, "İsim tamlamasında tamlayan (-ın) ve tamlanan (-ı) eki vardır: kitabın kapağı. “Sarı çiçek” sıfat tamlamasıdır.");
  q("turkce", "Paragraf", 3, "İyi bir dinleyici, konuşmacının sözlerini kesmeden sonuna kadar dinler. Karşısındakinin duygu ve düşüncelerini anlamaya çalışır. Anlamadığı yerde nazikçe soru sorar. Dinlemek, yalnızca susmak değil, anlamak için çaba göstermektir.\nBu parçanın ana düşüncesi aşağıdakilerden hangisidir?",
    ["Konuşmacılar dinleyicilere saygı göstermelidir.", "Soru sormak dinlemenin en önemli parçasıdır.", "Etkili dinleme, anlamaya yönelik bilinçli bir çabadır.", "Her konuşma kesintisiz dinlenmelidir.", "Susmak her zaman en doğru davranıştır."],
    2, "Parça, iyi dinlemenin özelliklerini sayar ve IV. cümlede ‘dinlemek anlamak için çabadır’ diyerek sonucu söyler.");
  q("turkce", "Paragraf", 3, "Aşağıdaki cümlelerden hangisi paragrafta ‘yardımcı düşünce’ olmaya daha uygundur?",
    ["Genelleme yapan ve ana düşünceyi özetleyen cümle", "Ana düşünceyi örnek, kanıt ve ayrıntıyla destekleyen cümle", "Konuyla ilgisi olmayan cümle", "Paragrafın başlığını belirten cümle", "Soruyla biten cümle"],
    1, "Yardımcı düşünceler ana düşünceyi açar, örneklendirir ve destekler.");
  /* ---- TARİH ---- */
  q("tarih", "Anadolu Selçuklu", 2, "Kösedağ Savaşı (1243) sonrasında Anadolu Selçuklu Devleti hangi devletin egemenliği altına girmiştir?",
    ["Memlüklüler", "İlhanlılar (Moğollar)", "Bizans", "Haçlılar", "Eyyubiler"], 1, "Kösedağ'da yenilen Anadolu Selçukluları Moğol (İlhanlı) egemenliğine girmiş ve devlet zayıflayarak beyliklerin doğmasına yol açmıştır.");
  q("tarih", "Osmanlı Devleti", 3, "Lale Devri (1718–1730) hangi antlaşmanın imzalanmasından sonra başlar?",
    ["Karlofça", "Prut", "Pasarofça", "Belgrad", "Küçük Kaynarca"], 2, "Pasarofça Antlaşması (1718) sonrası Osmanlı barış dönemine girmiş, Nevşehirli Damat İbrahim Paşa ile Lale Devri başlamıştır.");
  q("tarih", "Osmanlı Devleti", 3, "Aşağıdakilerden hangisi Küçük Kaynarca Antlaşması'nın (1774) sonuçlarından biridir?",
    ["Mısır, Osmanlı Devleti'nden ayrılmıştır.", "Kırım Hanlığı bağımsız olmuştur.", "Boğazlar'dan Rus savaş gemilerinin geçişi yasaklanmıştır.", "Osmanlı'da ilk kez anayasa ilan edilmiştir.", "Fransa'ya kapitülasyonlar verilmiştir."],
    1, "Küçük Kaynarca ile Kırım Hanlığı bağımsız ilan edilmiş; Rusya, Osmanlı'daki Ortodoksların haklarını koruma bahanesi bulmuştur.");
  q("tarih", "Osmanlı Devleti", 3, "Sened-i İttifak (1808) hangi padişah döneminde imzalanmıştır?",
    ["III. Selim", "I. Abdülhamid", "II. Mahmut", "IV. Mustafa", "Abdülmecid"], 2, "Sened-i İttifak, Alemdar Mustafa Paşa ile ayanlar arasında II. Mahmut döneminde imzalanmış; padişahın otoritesi ayanlar karşısında sınırlanmıştır.");
  q("tarih", "Osmanlı Devleti", 2, "Kanun-i Esasi (1876) hangi padişah döneminde ilan edilmiştir?",
    ["II. Abdülhamid", "II. Mahmut", "V. Mehmet Reşat", "Abdülaziz", "III. Selim"], 0, "Osmanlı'nın ilk anayasası Kanun-i Esasi, II. Abdülhamid döneminde (1876) ilan edildi.");
  q("tarih", "Kurtuluş Savaşı", 3, "Aşağıdaki antlaşmalardan hangisi TBMM tarafından tanınmamıştır?",
    ["Moskova", "Kars", "Sevr", "Gümrü", "Mudanya"], 2, "Sevr Antlaşması İstanbul hükûmetine imzalatılmış, TBMM tarafından tanınmamıştır. Diğerleri TBMM'nin imzaladığı antlaşma ve ateşkeslerdir.");
  q("tarih", "Cumhuriyet Dönemi", 3, "Musul sorunu aşağıdaki antlaşmalardan hangisiyle çözülmüştür?",
    ["Lozan (1923)", "Ankara (1926)", "Montrö (1936)", "Hatay (1939)", "Sadabat (1937)"], 1, "Lozan'da çözülemeyen Musul sorunu, 1926 Ankara Antlaşması ile Irak'ın sınırları içinde bırakılarak çözüldü.");
  q("tarih", "Cumhuriyet Dönemi", 3, "Montrö Boğazlar Sözleşmesi (1936) ile Türkiye'nin kazandığı aşağıdaki haklardan hangisidir?",
    ["Boğazlar'ı yeniden silahlandırma ve askerlendirme hakkı", "Kıbrıs'ın yönetimi", "Hatay'ın alınması", "Kapitülasyonların kaldırılması", "Musul'un alınması"],
    0, "Montrö ile Boğazlar'ın askerden arındırılma hükmü kalkmış, Türkiye Boğazlar'ı yeniden silahlandırma hakkını kazanmıştır.");
  /* ---- COĞRAFYA ---- */
  q("cografya", "Dünya'nın Hareketleri", 2, "Aşağıdakilerden hangisi Dünya'nın günlük hareketinin sonuçlarından biri DEĞİLDİR?",
    ["Gece ile gündüzün oluşması", "Yerel saat farklarının ortaya çıkması", "Rüzgârların yön sapmasına uğraması", "Mevsimlerin oluşması", "Gün içinde sıcaklık değişimi"],
    3, "Mevsimler, Dünya'nın yıllık hareketi ve eksen eğikliğinin sonucudur. Diğerleri günlük (dönme) hareketin sonuçlarıdır.");
  q("cografya", "Dünya'nın Hareketleri", 2, "21 Mart ve 23 Eylül tarihlerinde öğle vakti Güneş ışınları hangi paralele dik düşer?",
    ["Yengeç Dönencesi", "Oğlak Dönencesi", "Ekvator", "Kuzey Kutup Dairesi", "45° Paraleli"], 2, "Ekinoks günlerinde (21 Mart, 23 Eylül) Güneş ışınları Ekvator'a dik gelir.");
  q("cografya", "Türkiye'nin Yer Şekilleri", 2, "Aşağıdakilerden hangisi tamamı Türkiye sınırları içinde akan en uzun akarsudur?",
    ["Fırat", "Sakarya", "Kızılırmak", "Gediz", "Yeşilırmak"], 2, "Kızılırmak, yaklaşık 1355 km ile tamamı Türkiye sınırları içinde akan en uzun akarsudur. (Fırat daha uzundur ancak büyük bölümü sınır dışındadır.)");
  q("cografya", "Türkiye'nin İklimi", 2, "Türkiye'de yazları sıcak ve kurak, kışları ılık ve yağışlı geçen iklimin görüldüğü kıyı bölgesinin bitki örtüsü aşağıdakilerden hangisidir?",
    ["Maki", "Bozkır", "Tundra", "Ormangülü", "Kayın ormanı"], 0, "Akdeniz iklimi bölgelerinde doğal bitki örtüsü kurağa dayanıklı, her dem yeşil çalılardan oluşan makidir.");
  q("cografya", "Doğal Afetler", 3, "Aşağıdakilerden hangisi deprem tehlikesinin azaltılmasında alınabilecek en etkili ‘önleyici’ tedbirlerden biridir?",
    ["Yapıların deprem yönetmeliğine uygun ve zemine uygun yapılması", "Deprem sonrası yardım kampanyaları", "Afet sonrası geçici barınak kurulması", "Sigorta primlerinin artırılması", "Depremden sonra enkazın kaldırılması"],
    0, "Önleyici tedbirler afetten önce alınır: zemin etüdü, yönetmeliğe uygun yapı, denetim. Diğer seçenekler afet sonrası müdahalelerdir.");
  /* ---- FELSEFE · MANTIK · DİN · PSİKOLOJİ · SOSYOLOJİ ---- */
  q("felsefe", "Felsefenin Doğuşu", 2, "‘Bilgi erdemdir.’ diyen ve kendi yönteminde sorularla karşısındakini doğruya ulaştırmaya çalışan filozof kimdir?",
    ["Platon", "Sokrates", "Aristoteles", "Thales", "Descartes"], 1, "Sokrates, ‘ebelik’ (doğurtma) yöntemiyle insanı soru sorarak kendi bilgisini bulmaya yöneltir; ‘bilgi erdemdir’ görüşü ona aittir.");
  q("felsefe", "Bilgi Felsefesi", 3, "Platon'un idealar kuramına göre gerçek bilgi aşağıdakilerden hangisidir?",
    ["Duyularla edinilen bilgi", "Ruhun bildiği değişmez ideaların bilgisi", "Deneyle elde edilen bilgi", "Toplumun kabul ettiği bilgi", "Kişisel inançlar"],
    1, "Platon'a göre duyularla algılanan dünya ideaların gölgesidir; asıl bilgi, değişmeyen ideaların bilgisidir.");
  q("felsefe", "İslam Felsefesi", 2, "‘İkinci Muallim (Öğretmen)’ unvanıyla anılan İslam filozofu kimdir?",
    ["İbn Sina", "Gazali", "Farabi", "İbn Rüşd", "Kindi"], 2, "Aristoteles'e ‘Birinci Muallim’ denildiği için Farabi'ye ‘İkinci Muallim’ unvanı verilmiştir.");
  q("felsefe", "Bilgi Felsefesi", 2, "‘Düşünüyorum, öyleyse varım.’ (Cogito) sözü hangi filozofa aittir?",
    ["John Locke", "Kant", "Descartes", "Hume", "Spinoza"], 2, "Cogito ergo sum, kesin bilgiye ulaşmak için her şeyden şüphe eden Descartes'a aittir.");
  q("mantik", "Önermeler", 3, "p doğru (1), q yanlış (0) iken “p ∧ q”, “p ∨ q” ve “p → q” önermelerinin doğruluk değerleri sırasıyla aşağıdakilerden hangisidir?",
    ["1, 1, 1", "0, 1, 0", "0, 0, 1", "1, 0, 0", "0, 1, 1"], 1, "p ∧ q = 0 (ikisi de doğru değil); p ∨ q = 1 (en az biri doğru); p → q yalnızca doğrudan yanlışa gidildiğinde yanlıştır: 1 → 0 = 0.");
  q("din", "Vahiy ve Akıl", 2, "Kur'an-ı Kerim'in ilk inen ayetleri hangi surenin başındadır?",
    ["Fatiha", "Bakara", "Alak", "Yasin", "İhlas"], 2, "İlk inen ayetler (‘Oku!’) Alak Suresi'nin ilk beş ayetidir.");
  q("psikoloji", "Öğrenme", 2, "Zil sesiyle salya salgılayan köpek deneyini yapan ve klasik koşullanmayı açıklayan bilim insanı kimdir?",
    ["Skinner", "Pavlov", "Freud", "Piaget", "Bandura"], 1, "İvan Pavlov, nötr uyaranın (zil) doğal uyaranla (yemek) eşleşince tepki (salya) oluşturması olan klasik koşullanmayı keşfetmiştir.");
  q("sosyoloji", "Sosyolojiye Giriş", 2, "‘Sosyoloji’ terimini ilk kullanan düşünür aşağıdakilerden hangisidir?",
    ["Emile Durkheim", "Auguste Comte", "Max Weber", "Karl Marx", "İbn Haldun"], 1, "Terimi 19. yüzyılda ilk kullanan Auguste Comte'tur; sosyolojiyi bilimsel bir disiplin olarak yerleştiren ise Durkheim'dir.");
  /* ---- EDEBİYAT ---- */
  q("edebiyat", "Divan Edebiyatı", 2, "‘Leyla ile Mecnun’ mesnevisinin yazarı kimdir?",
    ["Baki", "Nedim", "Fuzuli", "Şeyh Galip", "Nabi"], 2, "Leyla ile Mecnun, Fuzuli'nin en ünlü mesnevisidir; Şeyh Galip'in eseri ise ‘Hüsn ü Aşk’tır.");
  q("edebiyat", "Servet-i Fünun", 3, "‘Sanat sanat içindir.’ anlayışını benimseyen edebî topluluk aşağıdakilerden hangisidir?",
    ["Tanzimat 1. Dönem", "Servet-i Fünun", "Fecr-i Ati", "Milli Edebiyat", "Garip"], 1, "Servet-i Fünun sanatçıları sanatı toplumsal fayda için değil sanat için yapmayı savunmuştur.");
  q("edebiyat", "Cumhuriyet Dönemi Şiiri", 3, "Garip (I. Yeni) akımının kurucuları aşağıdakilerden hangisinde doğru verilmiştir?",
    ["Cahit Sıtkı, Ahmet Haşim, Ziya Osman", "Orhan Veli, Oktay Rıfat, Melih Cevdet", "Cemal Süreya, Edip Cansever, Turgut Uyar", "Ziya Gökalp, Mehmet Emin, Rıza Tevfik", "Yahya Kemal, Ahmet Hamdi, Necip Fazıl"],
    1, "Garip akımını 1941'de Orhan Veli Kanık, Oktay Rıfat ve Melih Cevdet Anday başlatmıştır.");
  q("edebiyat", "Cumhuriyet Dönemi Romanı", 2, "‘Çalıkuşu’ romanının yazarı kimdir?",
    ["Halide Edib Adıvar", "Reşat Nuri Güntekin", "Peyami Safa", "Yakup Kadri Karaosmanoğlu", "Ahmet Hamdi Tanpınar"], 1, "Çalıkuşu (1922), Reşat Nuri Güntekin'in romanıdır.");
})();
/* ===== Özgün soru bankası · 9. bölüm: AYT sözel (edebiyat, tarih-2, coğrafya-2, psikoloji, sosyoloji, mantık) (öğretmen onayı önerilir) ===== */
(function () {
  const cnt = {};
  BANK.forEach(b => { cnt[b.s] = (cnt[b.s] || 0) + 1; });
  function q(s, t, d, text, o, a, x) {
    cnt[s] = (cnt[s] || 0) + 1;
    const id = s + "-9-" + cnt[s];
    /* seçenek sırasını soru koduna göre sabit biçimde karıştır (doğru cevap hep B/C'de toplanmasın) */
    let h = 2166136261; for (const ch of id + text.slice(0, 20)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
    const ord = o.map((_, i) => i); for (let i = ord.length - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0; const j = h % (i + 1); [ord[i], ord[j]] = [ord[j], ord[i]]; }
    BANK.push({ id, s, t, d, q: text, o: ord.map(i => o[i]), a: ord.indexOf(a), x });
  }
  /* ---- EDEBİYAT ---- */
  q("edebiyat", "Tanzimat Dönemi", 3, "Aşağıdaki eserlerden hangisi Namık Kemal'in eseri DEĞİLDİR?",
    ["Vatan yahut Silistre", "İntibah", "Cezmi", "Araba Sevdası", "Gülnihal"], 3, "Araba Sevdası, Recaizade Mahmut Ekrem'in romanıdır. Diğerleri Namık Kemal'in eserleridir.");
  q("edebiyat", "Servet-i Fünun", 2, "‘Mai ve Siyah’ romanının yazarı kimdir?",
    ["Halit Ziya Uşaklıgil", "Mehmet Rauf", "Hüseyin Rahmi Gürpınar", "Ahmet Mithat", "Yakup Kadri"], 0, "Mai ve Siyah (1897), Servet-i Fünun'un en önemli romancısı Halit Ziya Uşaklıgil'e aittir.");
  q("edebiyat", "Milli Edebiyat", 3, "Aşağıdakilerden hangisi Beş Hececiler'den biri DEĞİLDİR?",
    ["Faruk Nafiz Çamlıbel", "Orhan Seyfi Orhon", "Yusuf Ziya Ortaç", "Ahmet Haşim", "Halit Fahri Ozansoy"], 3, "Beş Hececiler: Faruk Nafiz, Orhan Seyfi, Yusuf Ziya, Halit Fahri ve Enis Behiç. Ahmet Haşim, Fecr-i Ati/sembolist çizgide yer alır.");
  q("edebiyat", "Divan Edebiyatı", 2, "Lale Devri'nin en önemli şairi aşağıdakilerden hangisidir?",
    ["Fuzuli", "Nedim", "Baki", "Nabi", "Şeyh Galip"], 1, "Nedim, Lale Devri'nin neşeli, zevk ve eğlenceyi işleyen şairidir.");
  q("edebiyat", "Halk Edebiyatı", 2, "‘Kara Toprak’ şiiri aşağıdaki halk şairlerinden hangisine aittir?",
    ["Karacaoğlan", "Pir Sultan Abdal", "Âşık Veysel", "Dadaloğlu", "Köroğlu"], 2, "Kara Toprak, Âşık Veysel'in en ünlü şiirlerindendir.");
  q("edebiyat", "İslamiyet Öncesi/Sonrası", 3, "Dede Korkut Hikâyeleri'nin bilinen en eksiksiz nüshası kaç hikâye içerir?",
    ["8", "10", "12", "14", "6"], 2, "Dresden nüshası 12 hikâye ve bir önsöz içerir; Vatikan nüshasında 6 hikâye bulunur.");
  q("edebiyat", "Cumhuriyet Dönemi Romanı", 2, "‘İnce Memed’ romanının yazarı kimdir?",
    ["Orhan Kemal", "Yaşar Kemal", "Kemal Tahir", "Fakir Baykurt", "Tarık Buğra"], 1, "İnce Memed (1955), Yaşar Kemal'in Çukurova'yı anlatan romanıdır.");
  q("edebiyat", "Cumhuriyet Dönemi Şiiri", 3, "‘Kuvayi Milliye’ destanı ve serbest nazım denemeleriyle tanınan şair kimdir?",
    ["Nazım Hikmet", "Ahmet Hamdi Tanpınar", "Necip Fazıl", "Ahmet Kutsi Tecer", "Cahit Külebi"], 0, "Nazım Hikmet, serbest nazmı Türk şiirine yerleştirmiş, Kuvayi Milliye Destanı'nı yazmıştır.");
  q("edebiyat", "Servet-i Fünun", 3, "Tevfik Fikret'in ‘Rübab-ı Şikeste’ eseri hangi edebî türdedir?",
    ["Roman", "Şiir kitabı", "Tiyatro", "Anı", "Makale"], 1, "Rübab-ı Şikeste (Kırık Saz), Tevfik Fikret'in şiir kitabıdır.");
  q("edebiyat", "Halk Edebiyatı", 3, "Yunus Emre'nin Anadolu'da Türkçeyi sade ve içten bir dille kullanarak yazdığı eserlerin başında aşağıdakilerden hangisi gelir?",
    ["Risaletü'n-Nushiyye ve Divan", "Kutadgu Bilig", "Divanü Lügati't-Türk", "Atabetü'l-Hakayık", "Hüsn ü Aşk"], 0, "Yunus Emre'nin eserleri Divan ve Risaletü'n-Nushiyye'dir. Kutadgu Bilig Yusuf Has Hacib'in eseridir.");
  /* ---- TARİH-2 ---- */
  q("tarih2", "Osmanlı Devleti", 3, "Osmanlı Devleti'nde yıllık geliri 100.000 akçeyi aşan dirlik türü aşağıdakilerden hangisidir?",
    ["Tımar", "Zeamet", "Has", "Vakıf", "Mülk"], 2, "Dirlikler yıllık gelire göre ayrılır: tımar (20.000'e kadar), zeamet (20.000–100.000), has (100.000 üstü).");
  q("tarih2", "Osmanlı Devleti", 3, "Devşirme sisteminin düzenli hâle gelmesi ve Yeniçeri Ocağı'nın kuruluşu aşağıdaki padişahlardan hangisi dönemindedir?",
    ["I. Murat", "Yıldırım Bayezid", "Fatih Sultan Mehmet", "Osman Gazi", "Orhan Gazi"], 0, "Pençik ve devşirme sistemiyle Yeniçeri Ocağı I. Murat döneminde kurulmuştur.");
  q("tarih2", "Osmanlı Devleti", 3, "Ankara Savaşı (1402) sonrasında Osmanlı Devleti'nde başlayan ve şehzadeler arasında taht mücadelesi yaşanan döneme ne ad verilir?",
    ["Duraklama Dönemi", "Fetret Devri", "Lale Devri", "Gerileme Dönemi", "Tanzimat Dönemi"], 1, "Ankara Savaşı'ndan sonra 1413'e kadar süren şehzade mücadelelerine Fetret Devri denir.");
  q("tarih2", "Osmanlı Devleti", 3, "Prut Antlaşması (1711) hangi Osmanlı padişahı döneminde imzalanmıştır?",
    ["II. Mustafa", "III. Ahmet", "I. Abdülhamid", "II. Mahmut", "III. Selim"], 1, "Prut Savaşı ve Antlaşması, Baltacı Mehmet Paşa komutasında III. Ahmet döneminde yapılmıştır.");
  q("tarih2", "Osmanlı Devleti", 3, "1538 Preveze Deniz Savaşı'nın sonucu aşağıdakilerden hangisidir?",
    ["Osmanlı donanması yenilmiş, Akdeniz'in hâkimiyeti Venedik'e geçmiştir.", "Osmanlı donanması Haçlı donanmasını yenerek Akdeniz'de üstünlük kazanmıştır.", "İstanbul kuşatılmıştır.", "Cezayir Osmanlı'dan ayrılmıştır.", "Rodos fethedilmiştir."],
    1, "Barbaros Hayrettin Paşa komutasındaki Osmanlı donanması, Haçlı donanmasını yenmiştir.");
  q("tarih2", "Cumhuriyet Dönemi", 2, "Halifeliğin kaldırılması ve Tevhid-i Tedrisat Kanunu'nun kabul edilmesi hangi tarihte gerçekleşmiştir?",
    ["29 Ekim 1923", "3 Mart 1924", "10 Kasım 1938", "23 Nisan 1920", "1 Kasım 1922"], 1, "3 Mart 1924'te Halifelik kaldırılmış, Tevhid-i Tedrisat ve Şer'iye ve Evkaf Vekâleti'nin kaldırılması kanunları kabul edilmiştir.");
  q("tarih2", "Kurtuluş Savaşı", 3, "Sivas Kongresi'nde alınan kararlardan hangisi ‘manda ve himaye’ fikrini doğrudan reddetmiştir?",
    ["Manda ve himaye kabul edilmeyecek, ulusal güç ve ulusal irade esas alınacaktır.", "Saltanat kaldırılacaktır.", "Halifelik kaldırılacaktır.", "Cumhuriyet ilan edilecektir.", "Meclis İstanbul'da toplanacaktır."],
    0, "Sivas Kongresi'nde ‘manda ve himaye kabul edilemez’ kararı alınmış ve Temsil Heyeti kurulmuştur.");
  /* ---- COĞRAFYA-2 ---- */
  q("cografya2", "Nüfus", 2, "Bir ülkede yıllık doğum hızı ‰30, ölüm hızı ‰10 ise nüfusun doğal artış hızı yüzde kaçtır?",
    ["%0,2", "%2", "%20", "%4", "%0,4"], 1, "Doğal artış hızı = doğum − ölüm = ‰30 − ‰10 = ‰20 = %2.");
  q("cografya2", "Ekonomik Coğrafya", 2, "Türkiye'nin dünya rezervlerinde en önemli paya sahip olduğu madenlerden biri aşağıdakilerden hangisidir?",
    ["Petrol", "Bor", "Taşkömürü", "Uranyum", "Altın"], 1, "Türkiye, dünya bor rezervinin büyük bölümüne sahiptir (Eskişehir, Balıkesir, Kütahya).");
  q("cografya2", "Tarım", 2, "Türkiye'de çay tarımının yoğun olarak yapıldığı il aşağıdakilerden hangisidir?",
    ["Rize", "Konya", "Antalya", "Manisa", "Van"], 0, "Çay, bol yağış ve nemli iklim nedeniyle Doğu Karadeniz'de, özellikle Rize'de yetiştirilir.");
  q("cografya2", "Topraklar", 3, "Bozkır (step) iklimi bölgelerinde oluşan, humus bakımından zengin ve tahıl tarımına elverişli toprak tipi aşağıdakilerden hangisidir?",
    ["Podzol", "Çernozem", "Laterit", "Tundra toprağı", "Çöl toprağı"], 1, "Çernozem, step bölgelerinin verimli, koyu renkli topraklarıdır.");
  q("cografya2", "Dünya İklimleri", 3, "Yıl boyunca yüksek sıcaklık ve her gün öğleden sonra yağış görülmesi hangi iklimin özelliğidir?",
    ["Akdeniz iklimi", "Ekvatoral iklim", "Karasal iklim", "Çöl iklimi", "Okyanusal iklim"], 1, "Ekvatoral iklimde sıcaklık yıl boyunca yüksektir ve konveksiyonel (yükselim) yağışlar hemen her gün görülür.");
  q("cografya2", "Dünya İklimleri", 3, "Yazın denizden karaya, kışın karadan denize esen mevsimlik rüzgârların etkili olduğu iklim tipi hangisidir?",
    ["Muson iklimi", "Tundra iklimi", "Karasal iklim", "Akdeniz iklimi", "Çöl iklimi"], 0, "Muson iklimi, Güney ve Güneydoğu Asya'da mevsimlik rüzgâr yönü değişiminin yarattığı iklimdir.");
  q("cografya2", "Doğal Sistemler", 3, "Gelgit (met-cezir) olayının oluşmasındaki temel neden aşağıdakilerden hangisidir?",
    ["Dünya'nın eksen eğikliği", "Ay ve Güneş'in çekim gücü", "Rüzgârların esmesi", "Dünya'nın yıllık hareketi", "Denizlerin tuzluluğu"], 1, "Gelgit, özellikle Ay'ın (ve daha az olarak Güneş'in) çekim kuvvetinin deniz suyu üzerindeki etkisiyle oluşur.");
  /* ---- PSİKOLOJİ · SOSYOLOJİ · MANTIK ---- */
  q("psikoloji", "Psikolojinin Temel Süreçleri", 2, "Maslow'un ihtiyaçlar hiyerarşisinde en üst basamakta aşağıdakilerden hangisi yer alır?",
    ["Fizyolojik ihtiyaçlar", "Güvenlik ihtiyacı", "Kendini gerçekleştirme", "Sevgi ve ait olma", "Saygı görme"], 2, "Maslow'a göre en üst basamak, kendini gerçekleştirme ihtiyacıdır.");
  q("psikoloji", "Gelişim", 3, "Piaget'nin bilişsel gelişim kuramında ‘duyusal-motor dönem’ kaç yaş aralığını kapsar?",
    ["0–2", "2–7", "7–11", "11 ve üzeri", "12–18"], 0, "Duyusal-motor dönem 0–2 yaş arasıdır; işlem öncesi 2–7, somut işlemler 7–11, soyut işlemler 11 ve üstüdür.");
  q("psikoloji", "Kişilik", 3, "Freud'un kişilik kuramında ‘haz ilkesi’ ile çalışan ve anında doyum arayan kişilik yapısı hangisidir?",
    ["Ego", "Süperego", "İd", "Persona", "Kolektif bilinçdışı"], 2, "İd, doğuştan gelen dürtüleri temsil eder ve haz ilkesine göre çalışır.");
  q("psikoloji", "Öğrenme", 3, "Davranışın sonuçlarıyla (ödül, ceza) şekillendiğini savunan ve ‘edimsel koşullanma’ kavramını geliştiren psikolog kimdir?",
    ["Pavlov", "B. F. Skinner", "Piaget", "Freud", "Rogers"], 1, "Skinner, davranışın pekiştirme ve ceza gibi sonuçlarıyla öğrenildiğini açıklayan edimsel koşullanmanın temsilcisidir.");
  q("sosyoloji", "Sosyal Gruplar", 2, "Aşağıdakilerden hangisi birincil (ilk) gruba örnektir?",
    ["Sendika", "Siyasi parti", "Aile", "Şirket", "Dernek"], 2, "Birincil gruplar yüz yüze, samimi ve sürekli ilişkilerin olduğu gruplardır: aile, yakın arkadaş grubu.");
  q("sosyoloji", "Sosyolojik Düşünce", 3, "‘İntihar’ adlı çalışmasında toplumsal olguların bireyden bağımsız bir gerçeklik olduğunu savunan sosyolog kimdir?",
    ["Auguste Comte", "Max Weber", "Emile Durkheim", "Karl Marx", "Herbert Spencer"], 2, "Durkheim, ‘İntihar’ çalışmasında toplumsal olguları istatistiksel verilerle ele almıştır.");
  q("sosyoloji", "Toplumsal Değişme", 2, "Aşağıdakilerden hangisi göçü başlatan ‘itici’ etkenlere örnektir?",
    ["Yüksek ücret", "İşsizlik", "İyi eğitim imkânı", "Sağlık hizmetleri", "Gelişmiş altyapı"], 1, "İşsizlik, yaşanılan yerden uzaklaştıran (itici) etkendir; diğerleri gidilen yerin çekici etkenleridir.");
  q("mantik", "Akıl Yürütme", 2, "“Her insan ölümlüdür. Sokrates insandır. O hâlde Sokrates ölümlüdür.” akıl yürütmesi aşağıdakilerden hangisine örnektir?",
    ["Tümevarım", "Tümdengelim (kıyas)", "Analoji", "Çelişki", "Hipotez"], 1, "Genel bir önermeden tek bir duruma varıldığı için tümdengelimdir.");
  q("mantik", "Mantık İlkeleri", 3, "“Bir şey hem A hem A değil olamaz.” ifadesi aşağıdaki mantık ilkelerinden hangisini anlatır?",
    ["Özdeşlik ilkesi", "Çelişmezlik ilkesi", "Üçüncü hâlin imkânsızlığı", "Yeter neden ilkesi", "Nedensellik"], 1, "Bir şeyin aynı anda hem doğru hem yanlış olamayacağını söyleyen ilke çelişmezlik ilkesidir.");
  q("mantik", "Akıl Yürütme", 3, "Her gün güneşin doğudan doğduğunun gözlenmesiyle ‘Güneş her gün doğudan doğar.’ sonucuna varılması hangi akıl yürütmedir?",
    ["Tümdengelim", "Tümevarım", "Kıyas", "Dolaylı çıkarım", "Postülat"], 1, "Tek tek gözlemlerden genel bir yargıya ulaşıldığı için tümevarımdır.");
})();
/* ===== Özgün soru bankası · 10. bölüm: az sorulu sözel konular (öğretmen onayı önerilir) ===== */
(function () {
  const cnt = {};
  BANK.forEach(b => { cnt[b.s] = (cnt[b.s] || 0) + 1; });
  function q(s, t, d, text, o, a, x) {
    cnt[s] = (cnt[s] || 0) + 1;
    const id = s + "-10-" + cnt[s];
    /* seçenek sırasını soru koduna göre sabit biçimde karıştır (doğru cevap hep B/C'de toplanmasın) */
    let h = 2166136261; for (const ch of id + text.slice(0, 20)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
    const ord = o.map((_, i) => i); for (let i = ord.length - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0; const j = h % (i + 1); [ord[i], ord[j]] = [ord[j], ord[i]]; }
    BANK.push({ id, s, t, d, q: text, o: ord.map(i => o[i]), a: ord.indexOf(a), x });
  }

  q("tarih","Antlaşmalar",2,"Osmanlı Devleti'nin Avrupa'da toprak kaybetmeye başladığını gösteren ilk antlaşma aşağıdakilerden hangisidir?",["Karlofça", "Pasarofça", "Küçük Kaynarca", "Yaş", "Zitvatorok"],0,"1699 Karlofça Antlaşması ile Osmanlı ilk kez büyük toprak kaybetti (Macaristan, Transilvanya vb.).");
  q("tarih","Antlaşmalar",3,"Kırım Hanlığı'nın bağımsızlığını tanıyan ve Osmanlı'nın ilk kez savaş tazminatı ödediği antlaşma hangisidir?",["Küçük Kaynarca", "Yaş", "Bükreş", "Edirne", "Pasarofça"],0,"1774 Küçük Kaynarca Antlaşması ile Kırım bağımsız oldu, Osmanlı tazminat ödedi ve Rusya Ortodokslar üzerinde hak kazandı.");
  q("tarih","Antlaşmalar",2,"Aşağıdaki antlaşmalardan hangisi Kurtuluş Savaşı'nda imzalanan bir antlaşma DEĞİLDİR?",["Sevr", "Gümrü", "Moskova", "Ankara (Fransa)", "Mudanya"],0,"Sevr (1920) İstanbul Hükümeti'nin imzaladığı, TBMM'nin tanımadığı antlaşmadır. Diğerleri TBMM döneminde imzalanmıştır.");
  q("tarih","Kronoloji",2,"Aşağıdaki olayların doğru kronolojik sıralaması hangisidir?",["Malazgirt – Miryokefalon – Kösedağ", "Kösedağ – Malazgirt – Miryokefalon", "Miryokefalon – Malazgirt – Kösedağ", "Malazgirt – Kösedağ – Miryokefalon", "Kösedağ – Miryokefalon – Malazgirt"],0,"Malazgirt 1071, Miryokefalon 1176, Kösedağ 1243.");
  q("tarih","Kronoloji",2,"Aşağıdakilerden hangisi en erken gerçekleşmiştir?",["İstanbul'un fethi", "Mohaç Savaşı", "Çaldıran Savaşı", "Mercidabık Savaşı", "Preveze Deniz Savaşı"],0,"İstanbul'un fethi 1453; Çaldıran 1514, Mercidabık 1516, Mohaç 1526, Preveze 1538.");
  q("tarih","Osmanlı Kültür ve Medeniyeti",2,"Osmanlı'da devlet işlerinin görüşüldüğü, padişahın başkanlık ettiği en yüksek kurul hangisidir?",["Divan-ı Hümayun", "Meclis-i Mebusan", "Şûra-yı Devlet", "Meşihat", "Bâbıâli"],0,"Divan-ı Hümayun, devlet yönetiminin merkezi olan kuruldur.");
  q("tarih","Osmanlı Kültür ve Medeniyeti",2,"Osmanlı'da gayrimüslim tebaanın kendi dinî ve hukukî işlerini yönettiği topluluklara ne ad verilir?",["Millet sistemi", "Devşirme", "Mukataa", "Tımar", "Lonca"],0,"Millet sistemi, dinî cemaatlere iç işlerinde özerklik tanıyan düzendir.");
  q("tarih","Osmanlı Kültür ve Medeniyeti",3,"Osmanlı'da ‘tımar sistemi’nin temel amacı aşağıdakilerden hangisidir?",["Merkezî hazineye yük olmadan atlı asker yetiştirmek", "Ticareti vergiden muaf tutmak", "Köylüleri şehre göç ettirmek", "Deniz ticaretini geliştirmek", "Padişahın saray masraflarını karşılamak"],0,"Tımar sahipleri geliriyle cebelü adı verilen atlı asker besler, bu sayede ordu maliyeti düşük tutulurdu.");
  q("tarih","Anadolu Selçuklu",2,"Anadolu Selçuklu Devleti'nin kurucusu kimdir?",["Süleymanşah", "Kılıç Arslan I", "Alparslan", "Melikşah", "Gıyaseddin Keyhüsrev"],0,"Kutalmışoğlu Süleymanşah, 1075'te İznik'te Anadolu Selçuklu Devleti'ni kurdu.");
  q("tarih","Anadolu Selçuklu",3,"Anadolu Selçuklu Devleti'nde en parlak dönem ve Alâeddin Keykubad dönemindeki gelişmelerden biri aşağıdakilerden hangisidir?",["Alanya ve Sinop'un alınması", "Malazgirt Savaşı'nın kazanılması", "Haçlılarla Birinci Haçlı Seferi", "Kösedağ'ın kazanılması", "İstanbul'un kuşatılması"],0,"Alâeddin Keykubad döneminde Alanya (Kalonoros) ve Sinop alındı, ticaret ve kervansaraylar gelişti.");
  q("cografya","Akarsular",2,"Türkiye'de Karadeniz'e dökülen en uzun akarsu aşağıdakilerden hangisidir?",["Kızılırmak", "Yeşilırmak", "Sakarya", "Çoruh", "Filyos"],0,"Kızılırmak (1355 km) Türkiye'nin en uzun akarsuyudur ve Karadeniz'e dökülür.");
  q("cografya","Akarsular",3,"Aşağıdaki akarsulardan hangisi Akdeniz'e dökülür?",["Seyhan", "Gediz", "Büyük Menderes", "Sakarya", "Meriç"],0,"Seyhan, Akdeniz'e dökülür. Gediz ve Büyük Menderes Ege'ye, Sakarya Karadeniz'e, Meriç Ege'ye dökülür.");
  q("cografya","Göller",2,"Aşağıdaki göllerden hangisi tektonik kökenlidir?",["Eğirdir Gölü", "Tortum Gölü", "Abant Gölü", "Nemrut Krater Gölü", "Salda Gölü"],0,"Eğirdir Gölü tektonik çukurlukta oluşmuştur. Tortum heyelan, Abant heyelan, Nemrut krater gölüdür.");
  q("cografya","Enerji kaynakları",2,"Aşağıdakilerden hangisi yenilenebilir enerji kaynağıdır?",["Rüzgâr", "Doğal gaz", "Kömür", "Petrol", "Uranyum"],0,"Rüzgâr, güneş, jeotermal, hidroelektrik gibi kaynaklar yenilenebilirdir.");
  q("cografya","Yer şekilleri",3,"Aşağıdakilerden hangisi akarsuların biriktirdiği yer şekillerinden biridir?",["Delta ovası", "Kanyon", "V biçimli vadi", "Peribacası", "Dev kazanı"],0,"Delta ovası, akarsuyun taşıdığı malzemeyi ağzında biriktirmesiyle oluşur.");
  q("felsefe","Felsefenin Alanları",2,"‘Doğru bilgi nedir, bilgiye nasıl ulaşılır?’ sorusu felsefenin hangi alanının konusudur?",["Epistemoloji", "Ontoloji", "Etik", "Estetik", "Mantık"],0,"Bilginin kaynağı ve doğruluğu epistemoloji (bilgi felsefesi) alanındadır.");
  q("felsefe","Felsefenin Alanları",2,"‘Var olan nedir?’ sorusuyla ilgilenen felsefe alanı hangisidir?",["Ontoloji", "Epistemoloji", "Etik", "Siyaset felsefesi", "Sanat felsefesi"],0,"Varlığın ne olduğu ontoloji (varlık felsefesi) alanında incelenir.");
  q("felsefe","İlk Çağ Felsefesi",2,"Evrenin temel maddesinin ‘su’ olduğunu savunan ilk Çağ filozofu kimdir?",["Thales", "Anaksimenes", "Herakleitos", "Anaksimandros", "Demokritos"],0,"Thales arkhe'yi su; Anaksimenes hava; Herakleitos ateş; Anaksimandros apeiron olarak görür.");
  q("felsefe","İlk Çağ Felsefesi",3,"‘Aynı ırmakta iki kez yıkanılmaz’ sözüyle bilinen filozof kimdir?",["Herakleitos", "Parmenides", "Platon", "Aristoteles", "Sokrates"],0,"Herakleitos, değişimin evrensel olduğunu savunur.");
  q("din","Temel Kavramlar",2,"İslam inancında Allah'ın kitaplarına, peygamberlerine, meleklere inanmak hangi kavramın kapsamındadır?",["İman", "Fıkıh", "Ahlak", "Hadis", "Kelam"],0,"İman, altı temel esasa (Allah, melek, kitap, peygamber, ahiret, kader) inanmaktır.");
  q("din","Temel Kavramlar",3,"İslam hukukunda ‘ictihad’ ne demektir?",["Kur'an ve sünnetten hüküm çıkarmak için gösterilen çaba", "Namazın vakitlerini belirlemek", "Hac ibadetini yerine getirmek", "Zekât hesabı yapmak", "Hadis uydurmak"],0,"İctihad, nass bulunmayan konularda delillerden hüküm çıkarmaktır.");
  q("edebiyat","Nazım Şekilleri",2,"Dört dizeden oluşan ve genellikle ‘aaxa’ şeklinde kafiyelenen halk edebiyatı nazım biçimi hangisidir?",["Mani", "Koşma", "Semai", "Varsağı", "Destan"],0,"Mani, dört dizeli, aaxa kafiyeli anonim halk şiiridir.");
  q("edebiyat","Nazım Şekilleri",3,"Aşağıdakilerden hangisi divan edebiyatı nazım biçimi DEĞİLDİR?",["Koşma", "Gazel", "Kaside", "Mesnevi", "Rubai"],0,"Koşma halk edebiyatı nazım şeklidir.");
  q("edebiyat","Edebî Akımlar",3,"‘Sanat sanat içindir’ anlayışını benimseyen Türk edebiyatı topluluğu hangisidir?",["Servet-i Fünun", "Fecr-i Âti", "Millî Edebiyat", "Garip", "Beş Hececiler"],0,"Servet-i Fünun sanat sanat içindir ilkesini benimsemiştir.");
  q("edebiyat","Eser-Yazar",2,"‘Çalıkuşu’ romanı kime aittir?",["Reşat Nuri Güntekin", "Yakup Kadri Karaosmanoğlu", "Halide Edip Adıvar", "Refik Halit Karay", "Peyami Safa"],0,"Çalıkuşu (1922), Reşat Nuri Güntekin'in romanıdır.");
  q("edebiyat","Eser-Yazar",3,"‘Sinekli Bakkal’ romanının yazarı kimdir?",["Halide Edip Adıvar", "Reşat Nuri Güntekin", "Yakup Kadri", "Orhan Kemal", "Sabahattin Ali"],0,"Sinekli Bakkal (1936) Halide Edip Adıvar'ın romanıdır.");
  q("edebiyat","Hece Ölçüsü",2,"‘Hecelerin sayısı eşit olan dizelerden oluşan ölçü’ aşağıdakilerden hangisidir?",["Hece ölçüsü", "Aruz ölçüsü", "Serbest ölçü", "Duraklı ölçü", "Vezinsiz ölçü"],0,"Hece ölçüsünde dizelerdeki hece sayısı ve duraklar önemlidir.");
  q("psikoloji","Öğrenme",2,"Pavlov'un köpeklerle yaptığı deneyde zil sesi hangi tür uyarıcıdır?",["Nötr uyarıcıdan şartlı uyarıcıya dönüşen", "Şartsız tepki", "Şartsız uyarıcı", "Pekiştireç", "Ceza"],0,"Zil önce nötrdür, yemekle eşleştirilince şartlı uyarıcı olur.");
  q("sosyoloji","Toplumsal Yapı",2,"Toplumda bireylerin davranışlarını yönlendiren yazılı olmayan kurallara ne denir?",["Norm / örf-adet", "Yasa", "Yönetmelik", "Anayasa", "Tüzük"],0,"Toplumsal normlar yazılı olmayan kurallar olarak da bulunur (gelenek, görenek).");
  q("sosyoloji","Sosyal Değişme",3,"Toplumsal değişmenin sonuçlarından biri olan ‘kültürel gecikme’ kavramını ortaya atan sosyolog kimdir?",["William Ogburn", "Auguste Comte", "Emile Durkheim", "Max Weber", "Karl Marx"],0,"William Ogburn, maddi kültürün manevi kültürden hızlı değişmesini kültürel gecikme olarak adlandırdı.");
  q("mantik","Önermeler",2,"‘Eğer yağmur yağarsa, yer ıslanır.’ önermesi hangi tür birleşik önermedir?",["Koşullu", "Ayrık", "Birleşik", "Olumsuz", "Karşıt"],0,"Eğer ... ise ... kalıbı koşullu önermedir.");
  q("mantik","Önermeler",3,"‘Her insan ölümlüdür’ önermesinin değili aşağıdakilerden hangisidir?",["Bazı insanlar ölümlü değildir", "Hiçbir insan ölümlü değildir", "Bazı insanlar ölümlüdür", "Her insan ölümsüzdür", "Hiçbir insan ölümsüz değildir"],0,"Tümel olumlunun değili özel olumsuzdur: Bazı insanlar ölümlü değildir.");
})();
/* ===== Özgün soru bankası · 11. bölüm: az sorulu sözel konular (öğretmen onayı önerilir) ===== */
(function () {
  const cnt = {};
  BANK.forEach(b => { cnt[b.s] = (cnt[b.s] || 0) + 1; });
  function q(s, t, d, text, o, a, x) {
    cnt[s] = (cnt[s] || 0) + 1;
    const id = s + "-11-" + cnt[s];
    /* seçenek sırasını soru koduna göre sabit biçimde karıştır (doğru cevap hep B/C'de toplanmasın) */
    let h = 2166136261; for (const ch of id + text.slice(0, 20)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
    const ord = o.map((_, i) => i); for (let i = ord.length - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0; const j = h % (i + 1); [ord[i], ord[j]] = [ord[j], ord[i]]; }
    BANK.push({ id, s, t, d, q: text, o: ord.map(i => o[i]), a: ord.indexOf(a), x });
  }


  q("tarih","Osmanlı Tarihi",2,"Osmanlı Devleti'nde ilk kez ‘Sultan’ unvanını kullanan hükümdar kimdir?",["I. Murat", "Osman Bey", "Orhan Bey", "Yıldırım Bayezid", "II. Mehmet"],0,"I. Murat ilk kez ‘Sultan’ unvanını kullanan Osmanlı hükümdarıdır; Yıldırım Bayezid ise Anadolu'da siyasi birliği güçlendirmiştir.");
  q("tarih","Osmanlı Tarihi",2,"Osmanlı'da Lale Devri hangi padişah döneminde yaşanmıştır?",["III. Ahmet", "I. Mahmut", "III. Mustafa", "II. Mustafa", "III. Selim"],0,"Lale Devri (1718–1730) III. Ahmet dönemindedir; Nevşehirli Damat İbrahim Paşa sadrazamdır.");
  q("tarih","Osmanlı Tarihi",3,"Osmanlı'da yeniçeri ocağı hangi padişah döneminde kaldırılmıştır?",["II. Mahmut", "III. Selim", "Abdülmecid", "Abdülaziz", "II. Abdülhamit"],0,"Yeniçeri Ocağı 1826'da II. Mahmut tarafından kaldırıldı (Vaka-i Hayriye).");
  q("tarih","Osmanlı Tarihi",3,"Islahat Fermanı hangi padişah döneminde ilan edilmiştir?",["Abdülmecid", "Abdülaziz", "II. Mahmut", "II. Abdülhamit", "V. Murat"],0,"Tanzimat Fermanı (1839) ve Islahat Fermanı (1856) Abdülmecid döneminde ilan edilmiştir.");
  q("tarih","Osmanlı Tarihi",2,"İlk Osmanlı anayasası olan Kanun-i Esasi hangi yıl ilan edilmiştir?",["1876", "1856", "1839", "1908", "1920"],0,"Kanun-i Esasi 1876'da II. Abdülhamit döneminde ilan edildi (I. Meşrutiyet).");
  q("tarih","Kurtuluş Savaşı",2,"Mustafa Kemal'in Samsun'a çıktığı tarih aşağıdakilerden hangisidir?",["19 Mayıs 1919", "23 Nisan 1920", "30 Ağustos 1922", "29 Ekim 1923", "9 Eylül 1922"],0,"Mustafa Kemal 19 Mayıs 1919'da Samsun'a çıkarak millî mücadeleyi başlatmıştır.");
  q("tarih","Kurtuluş Savaşı",3,"Amasya Genelgesi'nin en önemli özelliği aşağıdakilerden hangisidir?",["Millî mücadelenin gerekçesi ve amacının ilk kez ilan edilmesi", "TBMM'nin açılması", "Misak-ı Millî'nin kabulü", "Saltanatın kaldırılması", "Cumhuriyetin ilanı"],0,"1919 Amasya Genelgesi'nde ‘Milletin istiklalini yine milletin azim ve kararı kurtaracaktır’ denir.");
  q("tarih","Atatürk İlkeleri",2,"Atatürk ilkelerinden ‘laiklik’ aşağıdakilerden hangisiyle doğrudan ilgilidir?",["Din ve devlet işlerinin ayrılması", "Millî egemenlik", "Devletçilik", "Halkçılık", "İnkılapçılık"],0,"Laiklik, din ve devlet işlerinin ayrılmasıdır; halifeliğin kaldırılması ve Tevhid-i Tedrisat bu ilkeye uygundur.");
  q("tarih","Atatürk İlkeleri",3,"Aşağıdakilerden hangisi Atatürk dönemi eğitim alanındaki gelişmelerden biri DEĞİLDİR?",["Medeni Kanun'un kabulü", "Tevhid-i Tedrisat Kanunu", "Harf İnkılabı", "Millet Mektepleri", "Köy Enstitüleri"],0,"Medeni Kanun (1926) hukuk alanındadır; diğerleri eğitim ve kültür alanındadır.");
  q("cografya","Türkiye'nin Bölgeleri",2,"Türkiye'nin en kalabalık nüfuslu coğrafi bölgesi hangisidir?",["Marmara", "Ege", "İç Anadolu", "Karadeniz", "Akdeniz"],0,"Marmara Bölgesi, İstanbul'un etkisiyle en kalabalık nüfuslu bölgedir.");
  q("cografya","Türkiye'nin Bölgeleri",2,"Türkiye'de ‘çay’ yetiştirilen bölge aşağıdakilerden hangisidir?",["Doğu Karadeniz", "Çukurova", "Konya Ovası", "Güneydoğu Anadolu", "Trakya"],0,"Çay, bol yağış alan ve nemli olan Doğu Karadeniz'de yetiştirilir.");
  q("cografya","Türkiye'nin Bölgeleri",3,"Türkiye'de ‘pamuk’ ekimi en çok hangi bölgede yapılır?",["Güneydoğu Anadolu ve Ege", "Doğu Karadeniz", "İç Anadolu", "Trakya", "Doğu Anadolu"],0,"Pamuk sıcak ve sulanabilir alanlarda yetişir: Çukurova, Ege ve Güneydoğu Anadolu.");
  q("cografya","Yükselti ve Sıcaklık",3,"Yükseltiye bağlı olarak sıcaklık ortalama her 100 metrede kaç °C azalır?",["0,5 °C", "0,1 °C", "1 °C", "2 °C", "5 °C"],0,"Ortalama yükseklik arttıkça her 100 metrede sıcaklık yaklaşık 0,5 °C düşer.");
  q("cografya","Yer şekilleri",2,"Aşağıdakilerden hangisi rüzgârın aşındırma ve biriktirme ile oluşturduğu şekillerden biridir?",["Kum tepesi (kumul)", "Delta", "Dev kazanı", "Çentik", "Peribacası"],0,"Kumullar rüzgârın biriktirdiği kumlardan oluşur.");
  q("felsefe","Felsefi Akımlar",3,"Bilginin kaynağının akıl olduğunu savunan felsefi akım hangisidir?",["Rasyonalizm", "Empirizm", "Pozitivizm", "Sofizm", "Septisizm"],0,"Rasyonalizm bilginin kaynağını akıl olarak görür; empirizm deneyi esas alır.");
  q("felsefe","Felsefi Akımlar",3,"‘Bilgi deneyimle elde edilir’ görüşünü savunan akım hangisidir?",["Empirizm", "Rasyonalizm", "İdealizm", "Kritisizm", "Entüisyonizm"],0,"Empirizm, bilginin kaynağını deney ve gözlem olarak görür.");
  q("felsefe","Etik",2,"‘Eylemin sonucuna bakılarak iyi ve kötünün belirlendiği’ ahlak anlayışı hangisidir?",["Faydacılık", "Ödev ahlakı", "Erdem ahlakı", "Sofizm", "Kritisizm"],0,"Faydacılık (utilitarizm) eylemin yarattığı yarar ve mutluluğa bakar.");
  q("felsefe","Felsefenin Alanları",3,"Güzellik ve sanat üzerine düşünen felsefe alanı hangisidir?",["Estetik", "Etik", "Ontoloji", "Epistemoloji", "Mantık"],0,"Estetik, güzelin ve sanatın ne olduğunu inceler.");
  q("din","Temel Kavramlar",2,"İslam'ın beş şartından biri olan ‘zekât’ aşağıdakilerden hangisini ifade eder?",["Belli bir malın yoksullara verilmesi", "Ramazanda oruç tutmak", "Kâbe'yi ziyaret etmek", "Günde beş vakit namaz kılmak", "Kelime-i şehadet getirmek"],0,"Zekât, nisap miktarı mala sahip olanın yoksullara belli bir pay vermesidir.");
  q("din","İslam Düşüncesi",3,"İtikadi mezhepler içinde ‘Maturidilik’ hangi alimin adıyla anılır?",["Ebu Mansur el-Maturidi", "İmam Eşari", "İmam Gazali", "İbn Sina", "Farabi"],0,"Maturidilik, Ebu Mansur el-Maturidi'nin görüşleri üzerine kurulmuş itikadi mezheptir.");
  q("din","İslam Düşüncesi",3,"Mezhepler içinde ‘Hanefilik’ mezhebinin imamı kimdir?",["İmam-ı Azam Ebu Hanife", "İmam Malik", "İmam Şafii", "Ahmed b. Hanbel", "İmam Maturidi"],0,"Hanefi mezhebi İmam-ı Azam Ebu Hanife'ye dayanır.");
  q("edebiyat","Eser Türleri",2,"Aşağıdakilerden hangisi bir hikâye (öykü) yazarı olarak bilinir?",["Sait Faik Abasıyanık", "Nazım Hikmet", "Ahmet Hamdi Tanpınar", "Yahya Kemal", "Orhan Veli"],0,"Sait Faik Abasıyanık Türk öykücülüğünün öncülerindendir.");
  q("edebiyat","Nazım Şekilleri",2,"Gazelin ilk beytine ne ad verilir?",["Matla", "Makta", "Mahlas", "Beyit", "Redif"],0,"Gazelin ilk beyti matla, son beyti ise mahlasın bulunduğu makta'dır.");
  q("edebiyat","Şairler",2,"‘Han Duvarları’ şiiri kime aittir?",["Faruk Nafiz Çamlıbel", "Ziya Gökalp", "Ahmet Hamdi Tanpınar", "Orhan Veli", "Behçet Necatigil"],0,"Han Duvarları, Faruk Nafiz Çamlıbel'e aittir.");
  q("edebiyat","Şairler",3,"‘Dokuzuncu Hariciye Koğuşu’ romanının yazarı kimdir?",["Peyami Safa", "Halide Edip", "Kemal Tahir", "Sabahattin Ali", "Orhan Pamuk"],0,"Dokuzuncu Hariciye Koğuşu (1930), Peyami Safa'ya aittir.");
  q("edebiyat","Eser-Yazar",3,"‘Kürk Mantolu Madonna’ romanı kime aittir?",["Sabahattin Ali", "Halide Edip", "Reşat Nuri", "Yaşar Kemal", "Orhan Kemal"],0,"Kürk Mantolu Madonna (1943), Sabahattin Ali'ye aittir.");
  q("turkce","Deyimler",2,"‘Kulak vermek’ deyimi aşağıdakilerden hangisini ifade eder?",["Dikkatle dinlemek", "Küsmek", "Öğüt vermek", "Duymamazlıktan gelmek", "Şikâyet etmek"],0,"Kulak vermek, dikkatle dinlemek anlamındadır.");
  q("turkce","Atasözleri",2,"‘Damlaya damlaya göl olur’ atasözü aşağıdakilerden hangisini anlatır?",["Küçük birikimlerin zamanla büyüdüğünü", "Çok su içmenin yararını", "Yağmurun faydasını", "Göllerin önemini", "Tasarruf yapmamayı"],0,"Küçük şeylerin birikerek büyük sonuç doğuracağını anlatır.");
  q("turkce","Atasözleri",3,"‘Ak akçe kara gün içindir’ atasözüyle ilgili aşağıdakilerden hangisi doğrudur?",["Gün gelip ihtiyaç olabileceği için tasarruf edilmelidir", "Para ak ise kötüdür", "Kara günlerde borç alınmaz", "Gümüş değerli bir madendir", "Kazanç hep karaya çıkar"],0,"Beklenmedik zor durumlar için para biriktirmek gerektiğini anlatır.");
  q("psikoloji","Öğrenme",3,"Davranışın sonucunda ödül ya da ceza almasına bağlı olarak öğrenilmesini savunan kuramcı kimdir?",["B. F. Skinner", "Pavlov", "Freud", "Piaget", "Maslow"],0,"Skinner, edimsel şartlanma kuramının temsilcisidir.");
  q("psikoloji","Gelişim",3,"Piaget'nin bilişsel gelişim dönemlerinden ‘soyut işlemler dönemi’ yaklaşık hangi yaşta başlar?",["11-12", "0-2", "2-7", "7-11", "16 sonrası"],0,"Soyut işlemler dönemi yaklaşık 11-12 yaşında başlar.");
  q("sosyoloji","Toplumsal Yapı",3,"Aşağıdakilerden hangisi toplumsal tabakalaşma ölçütlerinden biri değildir?",["Burç", "Gelir", "Meslek", "Eğitim", "Servet"],0,"Burç, tabakalaşma ölçütü değildir; gelir, meslek, eğitim ve servet ölçütlerdir.");
  q("sosyoloji","Kültür",2,"Aynı toplumdaki farklı grupların kendine özgü kültürel özelliklerine ne denir?",["Alt kültür", "Karşı kültür", "Kitle kültürü", "Popüler kültür", "Maddi kültür"],0,"Bir toplumdaki belli bir grubun ana kültürden farklı özelliklerine alt kültür denir.");
  q("mantik","Önermeler",3,"p doğru, q yanlış olduğunda ‘p ∧ q’ önermesinin doğruluk değeri nedir?",["Yanlış", "Doğru", "Belirsiz", "Hem doğru hem yanlış", "Hesaplanamaz"],0,"Ve bağlacı yalnızca iki önerme de doğruysa doğrudur; p ∧ q yanlıştır.");
  q("mantik","Kavramlar",3,"‘Kuş’ ve ‘serçe’ kavramları arasındaki ilişki aşağıdakilerden hangisidir?",["Kapsam (tür-cins) ilişkisi", "Ayrık ilişkisi", "Çelişik ilişkisi", "Karşıt ilişkisi", "Eş anlamlılık"],0,"Serçe, kuşun bir türüdür; kuş kavramı serçeyi kapsar.");
})();
/* ===== Özgün soru bankası · 12. bölüm: az sorulu sözel konular (öğretmen onayı önerilir) ===== */
(function () {
  const cnt = {};
  BANK.forEach(b => { cnt[b.s] = (cnt[b.s] || 0) + 1; });
  function q(s, t, d, text, o, a, x) {
    cnt[s] = (cnt[s] || 0) + 1;
    const id = s + "-12-" + cnt[s];
    /* seçenek sırasını soru koduna göre sabit biçimde karıştır (doğru cevap hep B/C'de toplanmasın) */
    let h = 2166136261; for (const ch of id + text.slice(0, 20)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
    const ord = o.map((_, i) => i); for (let i = ord.length - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0; const j = h % (i + 1); [ord[i], ord[j]] = [ord[j], ord[i]]; }
    BANK.push({ id, s, t, d, q: text, o: ord.map(i => o[i]), a: ord.indexOf(a), x });
  }



  q("mantik","Önermeler",3,"p → q önermesi aşağıdaki durumların hangisinde yanlıştır?",["p doğru, q yanlış", "p yanlış, q doğru", "p yanlış, q yanlış", "p doğru, q doğru", "p ve q aynı değerde"],0,"Koşullu önerme yalnızca öncül doğru, sonuç yanlış olduğunda yanlıştır.");
  q("mantik","Önermeler",3,"“p ∨ q” önermesinin yanlış olması için aşağıdakilerden hangisi gerekir?",["p ve q'nun ikisinin de yanlış olması", "p'nin yanlış olması", "q'nun yanlış olması", "p ve q'nun farklı değerde olması", "p ve q'nun ikisinin de doğru olması"],0,"Veya bağlacı yalnızca iki önerme de yanlışsa yanlıştır.");
  q("mantik","Önermeler",3,"“Eğer çalışırsan başarırsın.” önermesinin karşıt tersi (kontrapozitifi) aşağıdakilerden hangisidir?",["Başarmazsan çalışmamışsındır.", "Başarırsan çalışmışsındır.", "Çalışmazsan başaramazsın.", "Çalışırsan başaramazsın.", "Başarırsan çalışmamışsındır."],0,"p → q'nun kontrapozitifi ¬q → ¬p'dir ve aynı doğruluk değerine sahiptir.");
  q("mantik","Kavramlar",2,"“Memeli” ve “balık” kavramları arasındaki ilişki aşağıdakilerden hangisidir?",["Ayrık (kesişmeyen)", "Kapsama", "Eş anlamlılık", "Kesişim", "Özdeşlik"],0,"Hiçbir memeli balık olmadığından kavramlar ayrıktır.");
  q("mantik","Kıyas",3,"“Bütün kuşlar hayvandır. Bütün serçeler kuştur.” öncüllerinden hangisi kesinlikle çıkarılabilir?",["Bütün serçeler hayvandır.", "Bütün hayvanlar kuştur.", "Bazı hayvanlar serçe değildir.", "Bütün kuşlar serçedir.", "Hiçbir serçe hayvan değildir."],0,"Tümel olumlu iki öncülden geçişlilik yoluyla “Bütün serçeler hayvandır.” sonucu çıkar.");
  q("psikoloji","Duygu ve Güdü",3,"Maslow'un ihtiyaçlar hiyerarşisinde en alttaki ihtiyaç grubu aşağıdakilerden hangisidir?",["Fizyolojik ihtiyaçlar", "Güvenlik ihtiyacı", "Sevgi ve ait olma", "Saygı", "Kendini gerçekleştirme"],0,"Hiyerarşi alttan üste: fizyolojik, güvenlik, ait olma, saygı, kendini gerçekleştirme.");
  q("psikoloji","Bellek",3,"Bilginin birkaç saniye saklanıp sonra silindiği bellek türü hangisidir?",["Duyusal bellek", "Uzun süreli bellek", "Örtük bellek", "Anlamsal bellek", "Prosedürel bellek"],0,"Duyusal bellek saniyeler içinde silinir; kısa süreli bellek yaklaşık 20-30 saniye sürer.");
  q("psikoloji","Öğrenme",3,"Bir davranışın, arkasından hoş bir sonuç gelmesi nedeniyle tekrar edilme olasılığının artmasına ne denir?",["Pekiştirme", "Sönme", "Genelleme", "Ayırt etme", "Habituasyon"],0,"Olumlu pekiştirme, davranışın tekrar olasılığını artırır.");
  q("psikoloji","Gelişim",2,"Erikson'un psikososyal gelişim kuramında ‘güvene karşı güvensizlik’ dönemi hangi yaşta yaşanır?",["Bebeklik (0-1)", "Ergenlik", "Yetişkinlik", "Çocukluk (3-5)", "Yaşlılık"],0,"Güvene karşı güvensizlik, ilk yılda (bebeklik) yaşanan ilk psikososyal dönemdir.");
  q("psikoloji","Bilişsel Süreçler",3,"Aşağıdakilerden hangisi algıda seçiciliğe örnektir?",["Kalabalık bir ortamda yalnızca adının söylenmesini fark etmek", "Soğuk suyun zamanla sıcak gelmesi", "Bir şarkıyı ezberlemek", "Rüyada uçmak", "Soğuktan titremek"],0,"Çok uyarıcı içinde ilgili olana odaklanmak algıda seçiciliktir (kokteyl parti etkisi).");
  q("sosyoloji","Toplumsal Yapı",3,"Gelenek ve göreneklerin ağır bastığı, kan bağına dayalı küçük topluluk ilişkileri hangi toplum türünün özelliğidir?",["Geleneksel toplum", "Endüstri toplumu", "Bilgi toplumu", "Kitle toplumu", "Küresel toplum"],0,"Geleneksel toplumda ilişkiler yüz yüze, akrabalık ve gelenek temellidir.");
  q("sosyoloji","Toplumsal Değişme",3,"Kırsal alandan kente yoğun göçle ilgili aşağıdakilerden hangisi doğrudur?",["Kentleşme ve çarpık yapılaşma artabilir", "Kırsal nüfus artar", "Tarımsal üretim her zaman artar", "Sanayileşme azalır", "Kent nüfusu azalır"],0,"Hızlı göç kentleşmeyi hızlandırır; altyapı ve konut sorunları görülebilir.");
  q("sosyoloji","Sosyal Kurumlar",2,"Aşağıdakilerden hangisi toplumun temel sosyal kurumlarından biri DEĞİLDİR?",["Moda", "Aile", "Eğitim", "Din", "Ekonomi"],0,"Moda bir kurum değil, toplumsal olgudur; aile, eğitim, din ve ekonomi temel sosyal kurumlardır.");
  q("din","İslam Düşüncesi",3,"İslam düşüncesinde ‘Mutezile’ mezhebinin temel ilkeleri arasında hangisi vardır?",["Akla büyük önem verme", "Akıl dışı kalma", "Yalnızca sünnete bağlılık", "Tasavvufu reddetme", "Şeriatı kabul etmeme"],0,"Mutezile aklı ön plana çıkaran itikadi bir ekoldür.");
  q("din","Ahlak ve Değerler",2,"Aşağıdakilerden hangisi İslam ahlakının temel erdemlerinden biridir?",["Adalet", "Kibir", "İsraf", "Gıybet", "Hırs"],0,"Adalet temel bir İslami ahlak değeridir; diğerleri kötü kabul edilen davranışlardır.");
  q("din","İbadetler",2,"Ramazan ayında tutulan orucun adı nedir?",["Farz", "Vacip", "Sünnet", "Müstehap", "Mubah"],0,"Ramazan orucu farzdır.");
  q("din","Temel Kavramlar",3,"Hz. Muhammed'e vahyedilen ilk ayet hangisidir?",["İkra (Oku)", "Fatiha", "Bakara", "Yasin", "İhlas"],0,"İlk vahiy Alak suresinin ‘İkra’ ile başlayan ilk beş ayetidir.");
  q("tarih2","Cumhuriyet Dönemi",3,"Türkiye'nin NATO'ya üye olduğu yıl hangisidir?",["1952", "1945", "1960", "1971", "1980"],0,"Türkiye 1952'de NATO üyesi oldu.");
  q("tarih2","Cumhuriyet Dönemi",3,"Türkiye'de çok partili hayata geçişi hızlandıran gelişme aşağıdakilerden hangisidir?",["Demokrat Parti'nin kurulması (1946)", "Takrir-i Sükûn Kanunu", "Şeyh Said İsyanı", "Menemen Olayı", "Serbest Cumhuriyet Fırkası'nın kapanması"],0,"1946'da Demokrat Parti kuruldu, 1950'de iktidara geldi.");
  q("tarih2","Cumhuriyet Dönemi",3,"Hatay'ın Türkiye'ye katıldığı yıl hangisidir?",["1939", "1923", "1936", "1945", "1950"],0,"Hatay Devleti, 1939'da Türkiye'ye katıldı.");
  q("tarih2","Soğuk Savaş",3,"Soğuk Savaş döneminde Doğu Blokunun askerî örgütü hangisidir?",["Varşova Paktı", "NATO", "SEATO", "CENTO", "AET"],0,"Varşova Paktı (1955), Sovyetler Birliği önderliğindeki askerî ittifaktır.");
  q("cografya2","Nüfus",3,"Türkiye'de nüfusun ilk iki sırada yoğun olduğu bölgeler aşağıdakilerden hangileridir?",["Marmara ve Ege", "Doğu Anadolu ve Karadeniz", "Akdeniz ve İç Anadolu", "Güneydoğu ve Trakya", "Karadeniz ve Ege"],0,"Marmara en kalabalık, ardından Ege Bölgesi gelir.");
  q("cografya2","Ekonomik Coğrafya",3,"Türkiye'de ‘fındık’ üretiminin yoğun olduğu bölge hangisidir?",["Karadeniz", "Marmara", "Akdeniz", "İç Anadolu", "Güneydoğu Anadolu"],0,"Fındık Karadeniz'in nemli ve ılıman bölümlerinde yetişir.");
  q("cografya2","Doğal Afetler",3,"Türkiye'de depremlerin en çok görüldüğü fay hattı hangisidir?",["Kuzey Anadolu Fayı", "Güney Marmara Fayı", "Ege Fayı", "Karasu Fayı", "Toros Fayı"],0,"Kuzey Anadolu Fay Hattı, Türkiye'nin en önemli ve en aktif fay hatlarından biridir.");
  q("cografya2","İklim",3,"Akdeniz ikliminin görüldüğü bölgelerde yazlar nasıl geçer?",["Sıcak ve kurak", "Soğuk ve yağışlı", "Ilık ve nemli", "Serin ve kurak", "Soğuk ve kurak"],0,"Akdeniz ikliminde yazlar sıcak ve kurak, kışlar ılık ve yağışlıdır.");
  q("cografya","Türkiye'nin Bölgeleri",3,"Türkiye'nin en yüksek dağı hangisidir?",["Ağrı Dağı", "Erciyes", "Kaçkar", "Uludağ", "Palandöken"],0,"Ağrı Dağı (5137 m), Türkiye'nin en yüksek dağıdır.");
  q("cografya","Göller",2,"Türkiye'nin en büyük gölü hangisidir?",["Van Gölü", "Tuz Gölü", "Eğirdir Gölü", "Beyşehir Gölü", "İznik Gölü"],0,"Van Gölü, yüzölçümü bakımından Türkiye'nin en büyük gölüdür.");
  q("cografya","Göller",3,"Türkiye'nin en büyük tatlı su gölü hangisidir?",["Beyşehir Gölü", "Van Gölü", "Tuz Gölü", "İznik Gölü", "Burdur Gölü"],0,"Beyşehir Gölü, Türkiye'nin en büyük doğal tatlı su gölüdür.");
  q("tarih","İlk Türk Devletleri",2,"Orhun Yazıtları hangi Türk devleti dönemine aittir?",["Göktürkler", "Uygurlar", "Hunlar", "Karahanlılar", "Gazneliler"],0,"Orhun Yazıtları Göktürk dönemine aittir ve Türkçe'nin ilk yazılı belgelerindendir.");
  q("tarih","İlk Türk Devletleri",3,"Aşağıdakilerden hangisi Karahanlılar'ın Müslüman Türk devleti olmasında etkili olan hükümdardır?",["Satuk Buğra Han", "Alp Arslan", "Mahmud Gazneli", "Tuğrul Bey", "Melikşah"],0,"Satuk Buğra Han İslam'ı kabul eden ilk Karahanlı hükümdarıdır.");
  q("tarih","Selçuklu",3,"Büyük Selçuklu Devleti'nin kurucusu kimdir?",["Tuğrul Bey", "Alp Arslan", "Melikşah", "Sencer", "Çağrı Bey"],0,"Büyük Selçuklu Devleti'ni Tuğrul Bey kurdu (1040 Dandanakan zaferi).");
  q("edebiyat","Edebî Akımlar",3,"‘Realizm’ edebiyat akımının temel özelliği aşağıdakilerden hangisidir?",["Gerçekliği olduğu gibi yansıtmak", "Hayal gücüne öncelik vermek", "Duygularla coşmak", "Sanat için sanat", "Bilinç akışı kullanmak"],0,"Realizm, gerçekliği gözleme dayanarak olduğu gibi anlatmayı amaçlar.");
  q("edebiyat","Edebî Akımlar",3,"‘Sembolizm’ akımı hangi anlayışı benimser?",["Duyguları sembollerle ve imajlarla anlatmak", "Doğayı olduğu gibi anlatmak", "Toplumsal sorunları işlemek", "Akılcılığı savunmak", "Mizah yoluyla eleştirmek"],0,"Sembolizm, anlamı doğrudan değil, semboller ve çağrışımlarla anlatır.");
  q("edebiyat","Hece Ölçüsü",3,"11'li hece ölçüsüyle yazılmış şiirde genellikle durak nerede olur?",["6. hecede", "5. hecede", "7. hecede", "4. hecede", "8. hecede"],0,"11'li hece ölçüsünde genellikle 6+5 duraklı kalıp kullanılır.");
  q("edebiyat","Eser Türleri",3,"Aşağıdakilerden hangisi tiyatro türüdür?",["Komedi", "Gazel", "Mesnevi", "Halk hikâyesi", "Mani"],0,"Komedi, tiyatroda güldürü türüdür; diğerleri şiir ve anlatı türleridir.");
  q("turkce","Paragraf",3,"Bir paragrafta anlatılmak istenen ana duygu ya da düşünceye ne denir?",["Ana düşünce", "Yardımcı düşünce", "Konu", "Başlık", "Özet"],0,"Ana düşünce, paragrafın bütününden çıkan temel yargıdır.");
})();
/* ===== Özgün soru bankası · 13. bölüm: ÖSYM tarzı sorular (öncüllü, "söylenemez/değildir", paragraf, bütünlük) ===== */
(function () {
  const cnt = {};
  BANK.forEach(b => { cnt[b.s] = (cnt[b.s] || 0) + 1; });
  const H = (id, t) => { let h = 2166136261; for (const ch of id + t) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h; };
  const LAB = ["Yalnız I", "Yalnız II", "Yalnız III", "I ve II", "I ve III", "II ve III", "I, II ve III"];
  /* Öncüllü soru: truth = [I, II, III] soru kökünün aradığı ölçüte uyuyor mu */
  function rom(s, t, d, kok, onc, truth, x, p) {
    cnt[s] = (cnt[s] || 0) + 1; const id = s + "-13-" + cnt[s];
    const dog = truth.map((v, i) => v ? i : -1).filter(i => i >= 0).join("");
    const dogru = { "0": 0, "1": 1, "2": 2, "01": 3, "02": 4, "12": 5, "012": 6 }[dog];
    let h = H(id, kok), pool = LAB.map((_, i) => i).filter(i => i !== dogru), sec = [dogru];
    while (sec.length < 5) { h = Math.imul(h ^ (h >>> 13), 2246822519) >>> 0; sec.push(pool.splice(h % pool.length, 1)[0]); }
    sec.sort((a, b) => a - b);
    const q = { id, s, t, d, q: kok + "\n" + onc.map((o, i) => ["I", "II", "III"][i] + ". " + o).join("\n"), o: sec.map(i => LAB[i]), a: sec.indexOf(dogru), x, os: 1 };
    if (p) q.p = p; BANK.push(q);
  }
  /* Diğer ÖSYM biçimleri: seçenekler çalışma anında karıştırılır */
  function os(s, t, d, text, o, a, x, p) {
    cnt[s] = (cnt[s] || 0) + 1; const id = s + "-13-" + cnt[s];
    const q = { id, s, t, d, q: text, o, a, x, os: 1 }; if (p) q.p = p; BANK.push(q);
  }

  /* ---- TYT sözel ---- */
  rom("tarih", "İlk Türk Devletleri", 3, "İlk Türk devletleriyle ilgili aşağıdakilerden hangileri doğrudur?", ["Orhun Yazıtları Köktürk alfabesiyle yazılmıştır.", "Uygurlar yerleşik hayata geçerek tarımla uğraşmıştır.", "Hunlar İslamiyet'i kabul etmiştir."], [1, 1, 0], "Orhun Yazıtları Köktürk alfabesiyle yazılmıştır ve Uygurlar yerleşik hayata geçmiştir. Hunlar ise İslamiyet'ten çok önce yaşamıştır; İslamiyet'i ilk kabul eden Türk devleti Karahanlılar'dır.");
  rom("tarih", "Osmanlı Kuruluş ve Yükselme", 3, "Aşağıdakilerden hangileri Fatih Sultan Mehmet döneminde gerçekleşmiştir?", ["İstanbul'un fethi", "Mısır'ın fethi", "Trabzon Rum İmparatorluğu'na son verilmesi"], [1, 0, 1], "İstanbul 1453'te, Trabzon Rum İmparatorluğu 1461'de fethedildi. Mısır, Yavuz Sultan Selim döneminde (1517) alınmıştır.");
  rom("tarih", "Kurtuluş Savaşı", 3, "Aşağıdaki gelişmelerden hangileri TBMM'nin açılışından (23 Nisan 1920) önce gerçekleşmiştir?", ["Amasya Genelgesi'nin yayımlanması", "Erzurum Kongresi'nin toplanması", "Sakarya Meydan Muharebesi'nin kazanılması"], [1, 1, 0], "Amasya Genelgesi ve Erzurum Kongresi 1919'da yapıldı. Sakarya Meydan Muharebesi ise 1921'de, TBMM açıldıktan sonra kazanıldı.");
  rom("tarih", "Atatürk İlkeleri ve İnkılapları", 3, "Aşağıdaki inkılaplardan hangileri laiklik ilkesi doğrultusunda yapılmıştır?", ["Halifeliğin kaldırılması", "Medeni Kanun'un kabul edilmesi", "Soyadı Kanunu'nun çıkarılması"], [1, 1, 0], "Halifeliğin kaldırılması ve Medeni Kanun, din ile devlet işlerini ayıran adımlardır. Soyadı Kanunu toplumsal bir düzenlemedir; laiklikle doğrudan ilgili değildir.");
  os("tarih", "Antlaşmalar", 3, "Lozan Barış Antlaşması ile ilgili aşağıdakilerden hangisi söylenemez?", ["Kapitülasyonlar kaldırılmıştır.", "Meriç Irmağı, Türkiye ile Yunanistan arasında sınır olmuştur.", "Osmanlı borçlarının paylaşımı konusunda düzenleme yapılmıştır.", "Türkiye'nin siyasi bağımsızlığı uluslararası alanda tanınmıştır.", "Boğazlar üzerindeki Türk egemenliği tam olarak sağlanmıştır."], 4, "Lozan'da Boğazlar silahsızlandırılmış ve uluslararası bir komisyonun denetimine bırakılmıştır. Türkiye'nin Boğazlar üzerindeki tam egemenliği 1936 Montrö Sözleşmesi ile sağlanmıştır.");
  rom("cografya", "Dünya'nın Hareketleri", 2, "Dünya'nın günlük (kendi ekseni etrafındaki) hareketinin sonuçları ile ilgili aşağıdakilerden hangileri doğrudur?", ["Gece ile gündüz oluşur.", "Mevsimler oluşur.", "Yerel saat farkları oluşur."], [1, 0, 1], "Gece-gündüz oluşumu ve yerel saat farkları günlük harekete bağlıdır. Mevsimlerin oluşması, eksen eğikliğiyle birlikte yıllık hareketin sonucudur.");
  rom("cografya", "Türkiye'nin İklimi", 2, "Karadeniz iklimi ile ilgili aşağıdakilerden hangileri doğrudur?", ["Her mevsim yağışlıdır.", "Yazlar sıcak ve kurak geçer.", "Doğal bitki örtüsü ormandır."], [1, 0, 1], "Karadeniz kıyılarında yağış her mevsim görülür ve nemli iklim ormanları besler. Yazların sıcak ve kurak geçmesi Akdeniz iklimine özgüdür.");
  rom("cografya", "Yerin Şekillenmesi", 3, "Aşağıdakilerden hangisi ya da hangileri iç kuvvetlerin (endojen) etkisiyle gerçekleşir?", ["Volkanizma", "Rüzgârın aşındırması", "Buzulların biriktirmesi"], [1, 0, 0], "Volkanizma yerin içindeki kuvvetlerin etkisiyle oluşur. Rüzgâr ve buzul dış kuvvettir.");
  rom("cografya", "Nüfus", 2, "Nüfusla ilgili aşağıdaki bilgilerden hangileri doğrudur?", ["Doğum hızı ölüm hızından yüksekse doğal nüfus artışı pozitiftir.", "Göç, bir bölgenin nüfusunu etkilemez.", "Nüfus yoğunluğu, nüfusun alana bölünmesiyle bulunur."], [1, 0, 1], "Doğal artış = doğum hızı − ölüm hızıdır. Göç nüfusu doğrudan değiştirir; nüfus yoğunluğu da nüfus / alan işlemiyle bulunur.");
  os("cografya", "İklim ve bitki örtüsü", 2, "Akdeniz iklimi ile ilgili aşağıdakilerden hangisi yanlıştır?", ["Kışlar ılık ve yağışlıdır.", "Yazlar sıcak ve kurak geçer.", "Doğal bitki örtüsü makidir.", "Zeytin ve narenciye tarımına uygundur.", "Yağışların büyük bölümü yaz mevsiminde düşer."], 4, "Akdeniz ikliminde yağış kışın düşer, yaz kurak geçer. Bu nedenle 'yağışın çoğu yaz mevsiminde düşer' ifadesi yanlıştır.");
  rom("biyoloji", "Hücre", 2, "Aşağıdaki yapılardan hangileri hem bitki hem de hayvan hücresinde bulunur?", ["Hücre duvarı", "Mitokondri", "Golgi aygıtı"], [0, 1, 1], "Mitokondri ve Golgi her ökaryot hücrede bulunur. Hücre duvarı hayvan hücresinde yoktur.");
  rom("biyoloji", "Kalıtım", 3, "Mendel'in çalışmalarıyla ilgili aşağıdakilerden hangileri doğrudur?", ["Deneylerini bezelye bitkisi üzerinde yapmıştır.", "Baskın özellik, heterozigot bireyde kendini gösterir.", "Kromozom ve gen kavramlarını tanımlamıştır."], [1, 1, 0], "Mendel bezelye ile çalışmış, baskın karakterin melezde ortaya çıktığını göstermiştir. Gen ve kromozom kavramları ondan sonra geliştirilmiştir.");
  rom("biyoloji", "Ekosistem", 2, "Bir ekosistemle ilgili aşağıdakilerden hangileri doğrudur?", ["Üreticiler fotosentez veya kemosentezle besin yapar.", "Ayrıştırıcılar enerji akışında yer almaz.", "Besin piramidinde enerji, üst basamaklara doğru azalır."], [1, 0, 1], "Üreticiler besin yapar ve her basamakta enerjinin büyük kısmı kaybolduğundan enerji azalır. Ayrıştırıcılar da ölü organik maddeyi parçalayarak madde döngüsüne katılır.");
  rom("fizik", "Elektrik", 3, "Paralel bağlı dirençlerle ilgili aşağıdakilerden hangileri doğrudur?", ["Her koldan geçen akım aynıdır.", "Her direncin uçları arasındaki potansiyel farkı aynıdır.", "Eş değer direnç, en küçük dirençten küçüktür."], [0, 1, 1], "Paralel kolların uçları aynı noktalara bağlı olduğundan potansiyel farkı aynıdır. Eş değer direnç en küçük dirençten de küçük olur. Kollardaki akım dirençlere bağlı olarak değişir.");
  rom("fizik", "Kuvvet ve Hareket", 2, "Sürtünmesiz ortamda serbest bırakılan bir cisimle ilgili aşağıdakilerden hangileri doğrudur?", ["Hızı zamanla artar.", "İvmesi sabittir.", "Kütlesi büyüdükçe ivmesi artar."], [1, 1, 0], "Serbest düşmede ivme g sabittir ve hız düzgün biçimde artar. İvme, cismin kütlesine bağlı değildir.");
  rom("fizik", "Isı ve sıcaklık", 3, "Isı ve sıcaklıkla ilgili aşağıdaki ifadelerden hangisi ya da hangileri yanlıştır?", ["Isı, sıcaklık farkından dolayı aktarılan enerjidir.", "Isı ile sıcaklık aynı kavramdır.", "Hâl değişimi sırasında sıcaklık sabit kalır."], [0, 1, 0], "Isı enerji aktarımıdır, sıcaklık ise ortalama kinetik enerjinin ölçüsüdür; aynı kavram değildirler. Saf maddelerde hâl değişimi sırasında sıcaklık sabit kalır.");
  rom("kimya", "Periyodik sistem", 3, "Periyodik sistemde aynı grupta yukarıdan aşağıya inildikçe aşağıdakilerden hangileri artar?", ["Atom yarıçapı", "Değerlik elektron sayısı", "Katman sayısı"], [1, 0, 1], "Aynı grupta değerlik elektron sayısı sabittir; katman sayısı ve atom yarıçapı artar.");
  rom("kimya", "Asitler ve bazlar", 2, "Asit ve bazlarla ilgili aşağıdakilerden hangileri doğrudur?", ["pH değeri 7'den küçük olan çözeltiler asidiktir.", "Bazlar kırmızı turnusol kâğıdını maviye çevirir.", "Asitler sulu çözeltide OH⁻ iyonu verir."], [1, 1, 0], "Asidik çözeltilerde pH < 7'dir ve bazlar kırmızı turnusolu maviye çevirir. Asitler sulu çözeltide H⁺ iyonu verir.");
  rom("kimya", "Karışımlar", 2, "Aşağıdakilerden hangileri homojen karışımdır?", ["Tuzlu su", "Hava", "Çamurlu su"], [1, 1, 0], "Tuzlu su ve hava her yerinde aynı özelliği gösterir. Çamurlu su ise heterojen bir karışımdır.");
  rom("mat", "Önermeler", 3, "p: \"2 çift sayıdır.\"  q: \"3 çift sayıdır.\"\nBuna göre aşağıdakilerden hangileri doğrudur?", ["p ∧ q doğrudur.", "p ∨ q doğrudur.", "p → q doğrudur."], [0, 1, 0], "p doğru (1), q yanlış (0) olduğundan p ∧ q = 0, p ∨ q = 1 ve p → q = 0 olur.");
  rom("mat", "Sayılar", 2, "Sayılarla ilgili aşağıdakilerden hangileri doğrudur?", ["İki tek sayının toplamı çifttir.", "İki asal sayının toplamı daima çifttir.", "Çift sayının karesi çifttir."], [1, 0, 1], "Tek + tek = çift ve çift² = çifttir. 2 + 3 = 5 olduğundan iki asalın toplamı daima çift değildir.");
  rom("mat", "Kümeler", 2, "A = {1, 2, 3} ve B = {3, 4} kümeleri için aşağıdakilerden hangileri doğrudur?", ["A ∩ B = {3}", "s(A ∪ B) = 4", "s(A − B) = 3"], [1, 1, 0], "A ∩ B = {3} ve A ∪ B = {1, 2, 3, 4} olduğundan s(A ∪ B) = 4'tür. A − B = {1, 2} olduğundan s(A − B) = 2'dir.");
  rom("mat", "Önermeler", 2, "Aşağıdakilerden hangileri önermedir?", ["5 bir asal sayıdır.", "Kapıyı kapat.", "Ankara, Türkiye'nin başkentidir."], [1, 0, 1], "Önerme, doğru ya da yanlış hükmü verilebilen ifadedir. Emir cümlesi önerme değildir.");
  os("mat", "Problemler", 2, "Bir sayının %20'si 30'dur. Bu sayının yarısı kaçtır?", ["50", "60", "75", "90", "150"], 2, "Sayı 30 ÷ 0,2 = 150'dir. Yarısı 75'tir.");
  os("mat", "Problemler", 2, "Ali'nin yaşı Veli'nin yaşının 2 katıdır. 5 yıl sonra ikisinin yaşları toplamı 40 olacağına göre Ali'nin şimdiki yaşı kaçtır?", ["10", "15", "20", "25", "30"], 2, "Veli V, Ali 2V yaşındadır. (2V + 5) + (V + 5) = 40 ise 3V = 30 ve V = 10'dur. Ali 20 yaşındadır.");
  os("mat", "Problemler", 2, "Bir işi A tek başına 12 günde, B tek başına 6 günde bitirmektedir. İkisi birlikte çalışırsa işi kaç günde bitirir?", ["3", "4", "5", "6", "9"], 1, "Bir günde yapılan iş 1/12 + 1/6 = 3/12 = 1/4'tür. İş 4 günde biter.");
  os("mat", "Problemler", 3, "5 sayının aritmetik ortalaması 12'dir. Bu sayılara bir sayı daha eklenince ortalama 13 oluyor. Eklenen sayı kaçtır?", ["13", "15", "18", "20", "24"], 2, "İlk toplam 5 · 12 = 60'tır. Yeni toplam 6 · 13 = 78 olduğundan eklenen sayı 78 − 60 = 18'dir.");
  os("mat", "Problemler", 3, "Bir araç A şehrinden B şehrine 60 km/sa hızla, aynı yoldan geri dönüşte 40 km/sa hızla gidiyor. Yol 120 km olduğuna göre aracın tüm yolculuktaki ortalama hızı kaç km/sa'tir?", ["45", "48", "50", "52", "55"], 1, "Gidiş 120 / 60 = 2 saat, dönüş 120 / 40 = 3 saattir. Toplam yol 240 km, süre 5 saat olduğundan ortalama hız 240 / 5 = 48 km/sa'tir.");
  os("mat", "Yüzde Problemleri", 3, "Bir ürünün fiyatına önce %20 zam, sonra yeni fiyata %20 indirim yapılıyor. Son fiyat ilk fiyata göre nasıl değişmiştir?", ["Değişmemiştir.", "%4 artmıştır.", "%4 azalmıştır.", "%2 azalmıştır.", "%2 artmıştır."], 2, "Son fiyat = 1,2 · 0,8 = 0,96 katıdır. Fiyat %4 azalmıştır.");
  rom("felsefe", "Bilgi Felsefesi", 2, "Bilgi felsefesiyle ilgili aşağıdakilerden hangileri doğrudur?", ["Rasyonalizm, bilginin kaynağını akıl olarak görür.", "Empirizm, doğuştan gelen bilgileri kabul eder.", "Septisizm, kesin bilginin mümkün olmadığını savunur."], [1, 0, 1], "Rasyonalizm aklı, septisizm kuşkuyu temel alır. Empirizm doğuştan bilgiyi reddedip deneyi esas alır.");
  rom("felsefe", "Felsefenin Alanları", 1, "Aşağıdakilerden hangileri felsefenin alt alanlarından biridir?", ["Ahlak felsefesi", "Siyaset felsefesi", "Sanat felsefesi"], [1, 1, 1], "Ahlak, siyaset ve sanat felsefesinin hepsi felsefenin alt alanlarıdır.");
  rom("din", "Kur'an-ı Kerim", 3, "Kur'an-ı Kerim ile ilgili aşağıdakilerden hangileri doğrudur?", ["114 sureden oluşur.", "İlk inen sure Fâtiha'dır.", "Mushaf hâlinde ilk toplama Hz. Ebû Bekir döneminde yapılmıştır."], [1, 0, 1], "Kur'an 114 sureden oluşur ve ilk toplama Hz. Ebû Bekir döneminde yapılmıştır. İlk inen ayetler Alak suresinin başındadır.");
  rom("psikoloji", "Öğrenme", 3, "Öğrenme psikolojisi ile ilgili aşağıdakilerden hangileri doğrudur?", ["Klasik koşullanmada nötr uyaran, koşullu uyarana dönüşür.", "Edimsel koşullanma kuramını Skinner geliştirmiştir.", "Klasik koşullanmayı Skinner bulmuştur."], [1, 1, 0], "Klasik koşullanmayı Pavlov, edimsel koşullanmayı Skinner geliştirmiştir.");
  rom("sosyoloji", "Toplumsal Kurumlar", 1, "Aşağıdakilerden hangileri toplumsal kurum sayılır?", ["Aile", "Eğitim", "Ekonomi"], [1, 1, 1], "Aile, eğitim ve ekonomi toplumun temel ihtiyaçlarını karşılayan toplumsal kurumlardır.");
  /* ---- TYT Türkçe ---- */
  rom("turkce", "Fiilimsiler", 3, "Aşağıdaki cümlelerin hangilerinde fiilimsi vardır?", ["Koşarak okula gitti.", "Hava çok soğuktu.", "Gelen misafirleri karşıladı."], [1, 0, 1], "'Koşarak' zarf-fiil, 'gelen' sıfat-fiildir. İkinci cümlede fiilimsi yoktur.");
  rom("turkce", "Yazım Kuralları", 2, "Aşağıdaki cümlelerin hangisinde ya da hangilerinde yazım yanlışı vardır?", ["Hiçbirşey söylemedi.", "Hiçbir şey söylemedi.", "Her gün koşuya çıkar."], [1, 0, 0], "'Hiçbir şey' ayrı yazılır. Birinci cümledeki 'hiçbirşey' yanlıştır.");
  rom("turkce", "Paragraf", 2, "Bu parçadan aşağıdakilerden hangilerine ulaşılabilir?", ["Okumak, düşünme becerisini geliştirir.", "Okuyan herkes başarılı olur.", "Düzenli okumak söz varlığını artırır."], [1, 0, 1], "Parçada okumanın düşünme becerisine ve söz varlığına katkısı anlatılır. 'Herkes başarılı olur' ifadesi parçada yoktur; aşırı bir genellemedir.", "Okumak, yalnızca bilgi edinmek değil, aynı zamanda düşünme becerisi kazanmaktır. Düzenli okuyan bir kişi hem söz varlığını zenginleştirir hem de olaylara farklı açılardan bakmayı öğrenir.");
  os("turkce", "Paragraf", 3, "Bu parçanın ana düşüncesi aşağıdakilerden hangisidir?", ["Bilimsel bilginin değişebilmesi bilimin güvenilirliğini azaltmaz, onun güçlü yanıdır.", "Bilimsel bilgiler hiçbir zaman doğru değildir.", "Deney ve gözlem, bilimde işe yaramaz.", "Bilim insanları birbirinden farklı sonuçlara ulaşmaktan kaçınmalıdır.", "Değişen bilgiler yerine hep eski bilgiler korunmalıdır."], 0, "Parçada değişkenliğin bir zayıflık değil, bilimin kendini düzeltebilme gücü olduğu vurgulanır.", "Bilimsel bilgi, deney ve gözlemle sınanabildiği için değişebilir. Bu değişkenlik, bilimin zayıflığı değil, kendini düzeltebilme gücünün göstergesidir.");
  os("turkce", "Paragraf", 3, "Numaralanmış cümlelerle oluşturulan bu parçada anlam bütünlüğünü bozan cümle hangisidir?", ["I", "II", "III", "IV", "V"], 2, "Parça, denizin sıcaklığa etkisini anlatır. III. cümle ışığın kırılmasından söz ettiği için konudan sapar.", "(I) Denizler, ısıyı karalara göre daha yavaş alır ve yavaş verir. (II) Bu nedenle kıyı kesimlerde sıcaklık farkları daha azdır. (III) Fizikte ışığın kırılması, farklı ortamlardaki hız farkından kaynaklanır. (IV) İç kesimlerde ise gece ile gündüz arasındaki sıcaklık farkı daha belirgindir. (V) Böylece denizden uzaklık, iklimin önemli bir belirleyicisi olur.");
  /* ---- AYT ---- */
  rom("amat", "Türev", 3, "f(x) = x³ − 3x + 2 fonksiyonu için aşağıdakilerden hangileri doğrudur?", ["f'(1) = 0", "f'(0) = −3", "x = −1'de yerel minimum vardır."], [1, 1, 0], "f'(x) = 3x² − 3 olduğundan f'(1) = 0 ve f'(0) = −3'tür. f''(−1) = −6 < 0 olduğundan x = −1'de yerel maksimum vardır.");
  rom("afizik", "Momentum", 3, "Çarpışmalarla ilgili aşağıdakilerden hangileri doğrudur?", ["Esnek çarpışmada kinetik enerji korunur.", "Esnek olmayan çarpışmada momentum korunmaz.", "Yalıtılmış sistemde toplam momentum sabittir."], [1, 0, 1], "Esnek çarpışmada kinetik enerji, yalıtılmış sistemde ise her çarpışmada momentum korunur. Esnek olmayan çarpışmada korunmayan kinetik enerjidir.");
  rom("akimya", "Kimyasal denge", 3, "Dengedeki bir tepkimeye katalizör eklendiğinde aşağıdakilerden hangileri doğrudur?", ["Denge sabiti değişmez.", "Denge ürünler yönüne kayar.", "Dengeye ulaşma süresi kısalır."], [1, 0, 1], "Katalizör hızı artırır, denge konumunu ve denge sabitini değiştirmez.");
  rom("abiyoloji", "Protein sentezi", 3, "Ökaryot hücrede protein sentezi ile ilgili aşağıdakilerden hangileri doğrudur?", ["Transkripsiyon çekirdekte gerçekleşir.", "Translasyon ribozomda gerçekleşir.", "mRNA, amino asitleri ribozoma taşır."], [1, 1, 0], "mRNA DNA'dan kopyalanır (çekirdekte); amino asitleri ribozoma taşıyan molekül tRNA'dır.");
  rom("tarih2", "Çok partili hayat", 3, "Çok partili hayata geçiş süreciyle ilgili aşağıdakilerden hangileri doğrudur?", ["Demokrat Parti 1946'da kurulmuştur.", "1950 seçimlerini CHP kazanmıştır.", "Serbest Cumhuriyet Fırkası 1930'da kurulmuştur."], [1, 0, 1], "Demokrat Parti 1946'da, Serbest Cumhuriyet Fırkası 1930'da kuruldu. 1950 seçimlerini Demokrat Parti kazandı.");
  rom("cografya2", "Türkiye'de tarım", 2, "Türkiye'de tarımla ilgili aşağıdakilerden hangisi ya da hangileri doğrudur?", ["Çay tarımı Doğu Karadeniz'de yoğundur.", "Zeytin tarımı en çok İç Anadolu'da yapılır.", "Antep fıstığı Karadeniz Bölgesi'nde yetiştirilir."], [1, 0, 0], "Çay Doğu Karadeniz'de yetişir. Zeytin Ege ve Akdeniz'de, Antep fıstığı Güneydoğu Anadolu'da yoğundur.");
  rom("edebiyat", "Servet-i Fünun", 3, "Servet-i Fünun edebiyatı ile ilgili aşağıdakilerden hangileri doğrudur?", ["'Sanat sanat içindir' anlayışı benimsenmiştir.", "Halit Ziya Uşaklıgil bu topluluğun önemli romancısıdır.", "Halk diline ve sade Türkçeye öncelik verilmiştir."], [1, 1, 0], "Servet-i Fünun sanatçıları sanat için sanat anlayışını benimsemiş, ağır ve süslü bir dil kullanmışlardır.");
  rom("edebiyat", "Halk Edebiyatı", 2, "Aşağıdakilerden hangileri halk edebiyatı nazım şeklidir?", ["Koşma", "Gazel", "Mani"], [1, 0, 1], "Koşma ve mani halk şiiri biçimleridir. Gazel Divan edebiyatına aittir.");
  rom("edebiyat", "Tanzimat Dönemi", 3, "Aşağıdaki eserlerden hangileri Tanzimat edebiyatı dönemine aittir?", ["Vatan yahut Silistre", "Araba Sevdası", "Mai ve Siyah"], [1, 1, 0], "Vatan yahut Silistre (Namık Kemal) ve Araba Sevdası (Recaizade Mahmut Ekrem) Tanzimat dönemindedir. Mai ve Siyah Servet-i Fünun'a aittir.");
  rom("mantik", "Akıl Yürütme", 2, "Aşağıdakilerden hangileri önermedir?", ["Ankara Türkiye'nin başkentidir.", "Yarın hava nasıl olacak?", "8, 3'ten büyüktür."], [1, 0, 1], "Soru cümlesi doğru ya da yanlış hükmü taşımadığı için önerme değildir.");
  /* ---- YDT ---- */
  os("ingilizce", "Conjunctions", 2, "She was so tired ____ she fell asleep during the lecture.", ["that", "which", "than", "unless", "although"], 0, "'so + sıfat + that' kalıbı sonuç bildirir: 'O kadar yorgundu ki ...'.");
  os("ingilizce", "Conditionals", 2, "If I ____ you, I would accept the offer.", ["am", "was being", "were", "will be", "had been"], 2, "Gerçek dışı şimdiki durum için 'If + were ..., would + fiil' kullanılır.");
  os("ingilizce", "Reading", 3, "According to the passage, what is the main function of the waggle dance?", ["To tell other bees where food is located", "To scare away predators", "To choose a new queen", "To warm the hive in winter", "To attract bees from other hives"], 0, "Parçada bal arılarının dansla besin kaynağının yönünü ve uzaklığını bildirdiği anlatılıyor.", "Honeybees perform a movement called the waggle dance when they return to the hive. The angle of the dance shows the direction of the food, and the length of the dance shows how far away it is.");
})();
