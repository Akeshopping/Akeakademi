// r11: 8 sözel sorunun şıkları yeniden yazıldı (örnek tur). Parça (p) ve soru kökü (q) değişmedi; yalnız z2-turkce-016'da
// örnek tamamen yenilendi (şık metni). Etiket (d) değişmez. Doğru şık konumu `konum` (0=A … 4=E) ile elle seçildi;
// açıklama metni (x) bu dosyadan, harfler son sıraya göre otomatik üretilir.
// yanlis: dört yanlış şık, sırayla boş konumlara dizilir. [metin, neden elendi]
// Serbest metinlerde (ikinci, degisiklik, etiketNotu, nedenler) şık harfi elle YAZILMAZ: {d} = doğru şıkkın harfi, {w1}…{w4} = yanlış listesindeki
// n. şıkkın harfi. harfle() son sıraya göre doldurur; denetim betiği ham metinde tek başına duran A–E harfi arar.
export const H = "ABCDE";
export const harfle = (t, konum) => { const yan = [0, 1, 2, 3, 4].filter(i => i !== konum); return String(t || "").replace(/\{d\}/g, H[konum]).replace(/\{w([1-4])\}/g, (_, n) => H[yan[Number(n) - 1]]); };
export const S = {
  "z4-turkce-006": {
    konum: 1,
    dayanak: "'Hangi görüntünün çekileceği, hangisinin kurguda bırakılacağı ve sahnenin hangi müzikle verileceği yönetmenin kararlarıdır' ve 'gerçeğe dair bir yorum sunar'.",
    dogru: "Çekim, kurgu ve müzik seçimlerinin yönetmenin kararına bağlı olması",
    dogruNeden: "Yazarın gerekçesi, çekim, kurgu ve müzik seçimlerinin yönetmene ait olmasıdır; seçim varsa gerçek 'olduğu gibi' yansımaz.",
    yanlis: [
      ["Belgesellerde kullanılan görüntülerin çoğunun gerçek dışı olması", "Metinde görüntülerin gerçek dışı olduğundan söz edilmez; sorun sahtelik değil seçimdir."],
      ["Belgesellerin, yalnızca müzik aracılığıyla etki yaratmaya çalışması", "Müzik, sayılan üç karardan yalnız biridir; 'yalnızca' aşırılığı metinde yoktur."],
      ["Yönetmenlerin, gerçeği izleyiciden bilerek saklamaya çalışması", "Yazar kasıt ya da gizleme ileri sürmez; yalnızca seçimlerin bir yorum ortaya çıkardığını söyler."],
      ["Belgesellerin gerçeği anlatmaktan çok izleyiciyi ikna etmeyi amaçlaması", "İkna amacı metinde geçmez; yazarın karşı çıkış gerekçesi amaç değil, seçimdir."],
    ],
    ikinci: "Düşük. {w1}, 'Belgesel gerçeği göstermez' cümlesine dayanarak seçilebilir gibi görünür; ama metin görüntülerin sahte olduğunu değil, seçilmiş olduğunu söyler. Beş şık da aynı biçimde (-ma/-me isim öbeği) olduğundan doğru şık biçimle ayrılmaz.",
    degisiklik: "Eski sürümde yalnız doğru şık tam cümleydi (nokta ile bitiyordu), dört yanlış isim öbeğiydi. Beşi de aynı biçime (-ması/-mesi ile biten isim öbeği) getirildi; doğru şık artık en uzun değil. {w4}, 'ikna' fikrini koruyarak daha dolgun yazıldı; {w3} şıkkındaki 'bilerek saklama' (kasıt) fikri aynı kaldı.",
  },
  "z2-turkce-016": {
    konum: 2,
    degisti_ornek: true,
    dayanak: "'Çıpalama, karşılaşılan ilk sayısal değerin sonraki tahmin ve yargıları kendine yaklaştırmasıdır' ve 'ilk değerin kararla gerçek bir ilgisi olmasa bile'.",
    dogru: "Şans çarkında 65 çıkan kişinin, ardından bir kentin nüfusunu tahmin ederken 65 bin dolayında bir değer söylemesi",
    dogruNeden: "Çarkta çıkan sayının nüfusla hiçbir ilgisi yoktur; buna rağmen sonraki tahmin ona yaklaşmıştır. Tanımdaki 'gerçek bir ilgisi olmasa bile' koşulu tam budur.",
    yanlis: [
      ["Hava durumu raporunda yağış olasılığının yüzde 90 olduğunu görüp yanına şemsiye alan kişinin ıslanmaktan kurtulması", "Sayı kararla doğrudan ilgilidir (yağış olasılığı); kişi bilgiye dayanarak akılcı karar verir, ilgisiz bir sayıya yaklaşan bir tahmin yoktur."],
      ["Arkadaşının güçlü önerisi üzerine bir romanı okuyan kişinin, kitabı beğenip yazarın diğer kitaplarını da araması", "Öneriye ve beğeniye dayanır; ilk sayısal değer yoktur."],
      ["Sınav stresi yüzünden bildiği bir bilgiyi hatırlayamayan öğrencinin, sınavdan beklediğinden düşük not alması", "Kaygının belleğe etkisidir; ilk sayısal değerin yargıyı çekmesi söz konusu değildir."],
      ["Yıllardır kullandığı markaya güvendiği için yeni bir markayı denemeyen kişinin her seferinde aynı ürünü alması", "Aşinalık ve alışkanlıktır; sayısal bir çıpa yoktur."],
    ],
    ikinci: "Düşük. {w1} şıkkında da sayı geçer (yüzde 90), ama bu sayı karara gerçekten ilişkindir ve tahmin ona çekilmemiştir; tanımın 'gerçek bir ilgisi olmasa bile' ölçütü bu iki durumu ayırır. Bu şık bilerek sayılı bırakıldı: 'sayı geçiyorsa çıpalamadır' kestirmesini kapatır.",
    degisiklik: "Eski örnek (etikette 900 TL, 600 TL'ye satış) gerçek bir fiyat düşüşüydü; 900 TL gerçek bilgi sayılabileceğinden 'gerçek indirim' ile çıpalama karışıyordu ve 'ilgisi olmasa bile' koşulu sınanmıyordu. İndirim senaryosu tamamen çıkarıldı; çıpa, karara hiç ilgisi olmayan bir sayı (şans çarkı) yapıldı. Yanlışlar eşit ayrıntıda somut senaryolar olarak yazıldı.",
  },
  "z3-turkce-008": {
    konum: 3,
    dayanak: "Üç bilgi: kuşların çoğu kovukta yuva yapar; kovuk için ağaç en az kırk yaşında olmalı; son yirmi yılda eski ağaçlar kesilip yerine fidan dikilmiştir.",
    dogru: "Kovukta yuva yapan kuş türlerinin kentte uygun yuva yeri bulmakta zorlanması",
    dogruNeden: "Fidanların en fazla yirmi yaşında olması ve kovuk için kırk yaş gerekmesi nedeniyle kovuklu yeni ağaç uzun süre oluşmayacaktır; eski ağaçlar da kesildiğinden kovukta yuva yapan türler zorlanır.",
    yanlis: [
      ["Dikilen fidanlar büyüdükçe kovukta yuva yapan türlerin önümüzdeki on yıl içinde eski sayısına ulaşması", "Fidanlar son yirmi yılda dikildi, yani en fazla yirmi yaşındadır; on yıl sonra en fazla otuz yaşında olurlar, kırk yaşa ulaşmazlar. Üç bilgiyi birlikte kullanınca elenir."],
      ["Kovukta yuva yapmayan türlerin de yuva sıkıntısı yaşayarak kentten ayrılması", "Metin kovukta yuva yapmayan türler hakkında bilgi vermez; onların yuva sıkıntısı yaşayacağı ya da kentten ayrılacağı çıkarılamaz."],
      ["Kentteki kuş türlerinin tamamının yuva bulmakta zorlanması", "Metin 'çoğu' der; kovukta yuva yapmayan türlerin durumu bilinmez. 'Tamamı' metinden çıkarılamaz."],
      ["Kovukta yuva yapan türlerin yuvalarını önümüzdeki on yıl içinde yeni dikilen fidanların kovuklarına kurması", "Kovuk oluşması için en az kırk yaş gerekir. Fidanlar son yirmi yılda dikildi, bugün en fazla yirmi yaşındadır; on yıl sonra en fazla otuz yaşında olurlar, kırk yaşa ulaşmazlar. (Bugünden sonra dikilecek fidanlar daha da gençtir.) Bu süre içinde fidanlarda kovuk bulunmaz."],
    ],
    ikinci: "Düşük–orta. {w3} ('tamamı'), doğru şıkla aynı kalıbı taşıdığı için dikkatsiz okuyanı çeker; ama yalnız 'çoğu' bilgisiyle desteklenemez. Bu şık bilerek güçlü bırakıldı; öğretmen çok sert bulursa 'tamamı' yerine daha hafif bir genelleme yazılabilir.",
    degisiklik: "Eski çeldiriciler ('hemen artması', 'yere yuva', 'tümüyle ayrılması', 'kovuk oluşumunun hızlanması') kolayca elenen uç ifadelerdi. Yeni çeldiriciler metindeki sayıları (kırk yaş, yirmi yıl) ve 'çoğu' bilgisini kullanır; {w1} ve {w4} şıkları ('önümüzdeki on yıl içinde') aritmetik bir adım gerektirir ve süreyle sınırlıdır, çünkü 'önümüzdeki yıllarda' ifadesi uzun vadeyi de kapsar (fidanlar daha sonra kırk yaşına ulaşır); bu iki şık yalnız on yıllık pencere için yanlıştır. Etiket ORTA kalır; çeldiriciler güçlendiği için zor adayı sayılıp sayılmayacağı öğretmen kararına bırakıldı.",
    etiketNotu: "ORTA (değişmedi). Çeldiriciler güçlendi, {w1} şıkkı iki sayıyı birlikte kullandırıyor; 'zor' için öğretmen kararı gerekir. Otomatik yükseltme yapılmadı.",
  },
  "z4-turkce-007": {
    konum: 1,
    dayanak: "Son cümle: 'Hızı artıran şey okumanın kendisi değil, okunanın bir bölümünden vazgeçmektir'; önceki cümle sözcüklerin atlandığını ve anlamanın düştüğünü söyler.",
    dogru: "Hızlı okuma tekniklerindeki hız kazancı, okunanın bir bölümünden vazgeçmekten gelir.",
    dogruNeden: "Parça, bu tekniklerdeki hız kazancının okunanın bir kısmından vazgeçmekten geldiğini, dolayısıyla gerçek bir okuma hızı artışı olmadığını savunur.",
    yanlis: [
      ["Hızlı okuma teknikleri, göz hareketlerini azaltarak okuma süresini kısaltmayı vaat eder.", "Parçanın ilk cümlesindeki bir ayrıntıdır; yazarın asıl savı değil, eleştirdiği vaattir."],
      ["Okuma hızı arttıkça anlama düzeyi düşer; bu yüzden okumada yavaşlık yeğlenmelidir.", "Parça yalnız bu tekniklerle okunan metinlerden söz eder; 'yavaş okuma yeğlenmeli' önerisi metinde yoktur, genel bir sonuca vardırılmıştır."],
      ["Hızlı okuma teknikleri tüm okuyucular için zararlı olduğundan kullanılmamalıdır.", "'Tüm okuyucular için zararlı' ve 'kullanılmamalı' metinde yoktur; yazar hız kazancının niteliğini sorgular."],
      ["Yapılan çalışmalar, hızlı okuma tekniklerinin hiçbir işe yaramadığını göstermiştir.", "Metin 'hiçbir işe yaramama' demez; hız kazancının anlamdan vazgeçmekle elde edildiğini söyler."],
    ],
    ikinci: "Düşük. Ana düşünce sorusunda tek şık parçanın son cümlesindeki sonucu taşır; {w1} parçanın ilk cümlesindeki bir ayrıntı (eleştirilen vaat), {w2} metinde olmayan bir öneri ekleyen genelleme, {w3} metinde olmayan bir yargı, {w4} metinde olmayan bir bulgudur.",
    degisiklik: "Eski sürümde doğru şık 106 karakterlik tam cümle, yanlışlar 40–50 karakterlik kısa parçalardı. Beş şık da tam cümle ve benzer uzunlukta yazıldı. Aşırılık sözcüğü iki yanlışta ({w3}, {w4}) kaldı; 'çoğu yanlışta aşırılık var' kalıbı kırıldı: {w2}, aşırılık sözcüğü yerine metinde olmayan bir öneriyi ('yavaşlık yeğlenmeli') ekleyen genelleme olarak yazıldı.",
  },
  "z3-turkce-006": {
    konum: 2,
    dayanak: "Tanım: inançla davranış çeliştiğinde duyulan rahatsızlık; ikinci cümle: rahatsızlık 'davranışını değiştirmek yerine, davranışına yeni gerekçeler bularak' da giderilebilir.",
    dogru: "Sigaranın zararlı olduğuna inanan birinin, içmeyi sürdürürken dedesinin hasta olmadığına bakıp rahatlaması",
    dogruNeden: "Kişi zararlı olduğuna inandığı hâlde içer (çelişki); davranışını değiştirmez, 'dedem de içti, hasta olmadı' gerekçesini bularak rahatlar.",
    yanlis: [
      ["Sigaranın zararlı olduğuna inanan birinin, duyduğu rahatsızlığı unutmak için sigara içerken müzik dinlemesi", "Rahatsızlık, yeni bir gerekçe bulunarak değil, dikkat başka yöne çekilerek bastırılır; parçadaki 'yeni gerekçe' yolu burada yoktur."],
      ["Sigaranın zararlı olduğuna inanan birinin, duyduğu rahatsızlıktan kurtulmak için sigarayı tamamen bırakması", "Rahatsızlık davranış değiştirilerek giderilir; parça tam tersini ('değiştirmek yerine') söyler."],
      ["Sigaranın zararlı olduğunu bilmeyen birinin, arkadaşlarının etkisiyle sigara içmeye başlaması", "Kişi zararı bilmediği için inanç–davranış çelişkisi doğmaz."],
      ["Sigaranın zararlı olduğuna inandığı hâlde içen birinin, bu çelişkiyi fark edip suçluluk duyması", "Burada yalnız uyumsuzluğun kendisi (rahatsızlık) anlatılır; rahatsızlığın giderilmesi ya da yeni bir gerekçe bulunması yoktur."],
    ],
    ikinci: "Düşük. {w2}, parçanın karşı karşıya koyduğu iki yoldan 'davranışı değiştirme' yoludur; soru ise gerekçe bulma yolunu sorar. {w4} uyumsuzluğun kendisini anlatır, giderilmesini değil; {w1} üçüncü bir yol (dikkat dağıtma) gösterir. Doğru şık ve {w2} aynı cümleyle başlar; ayırt edici olan yalnız çözüm yoludur.",
    degisiklik: "Eski sürümde doğru şık 122 karakter ve tırnak içinde bir söz içeriyordu (yalnız o şıkta tırnak vardı); dört yanlış 56–84 karakterdi. Tırnak kaldırıldı. İkinci turda (kör çözüm geri bildirimi üzerine) 'sigara içmeyen biri dumandan rahatsız olur' ve 'spor yapan biri kendini iyi hisseder' şıkları, konudan ve çelişkiden uzak oldukları için, uyumsuzlukla ilgili daha makul iki çeldiriciyle değiştirildi ({w1}: dikkat dağıtma, {w4}: uyumsuzluğu fark edip suçluluk duyma). {w2} doğru şıkla aynı başlangıcı taşır (en güçlü çeldirici).",
  },
  "z4-turkce-008": {
    konum: 0,
    dayanak: "'İlk kez gelen kalabalık, müzenin ne ölçüde ilgi uyandırdığını değil, yalnızca ne ölçüde duyulduğunu gösterir.'",
    dogru: "Kalabalık, müzenin tanındığını gösterse de ilgi uyandırıp uyandırmadığını göstermez.",
    dogruNeden: "Yazar, ziyaretçi sayısının müzenin duyulduğunu (tanınırlığı) gösterdiğini ama ilgiyi göstermediğini söyler.",
    yanlis: [
      ["Bilet gelirleri, ziyaretçi sayısıyla her zaman orantılı olmadığı için sayı güvenilmezdir.", "Bilet gelirinden söz edilmez."],
      ["İlk kez gelen ziyaretçiler, müzede çok kısa süre kaldıkları için sayıya katılmamalıdır.", "Süre, yazarın önerdiği bir ölçüttür; ama sayıyı yetersiz bulma gerekçesi kalış süresi değil, sayının yalnızca tanınırlığı göstermesidir."],
      ["Müzenin tanınması başarı açısından hiçbir önem taşımadığı için sayı anlamsızdır.", "Metin tanınırlığın önemsiz olduğunu söylemez; yalnızca ziyaretçi sayısının ilgiyi göstermediğini söyler."],
      ["Yeniden gelen ziyaretçilerin sayısı, ilk kez gelenlerin sayısından daha azdır.", "Yeniden gelenlerin azlığı hakkında bilgi verilmez; yeniden gelme yalnızca önerilen bir ölçüttür."],
    ],
    ikinci: "Düşük. {w2} şıkkı metindeki 'süre' ölçütünü kullandığı için yakın görünür, ama sayıyı yetersiz bulma nedeni olarak sunduğu gerekçe yazarın gerekçesi değildir.",
    degisiklik: "Eski sürümde doğru şık 84 karakter, yanlışlar 38–54 karakterdi (yaklaşık iki kat). Şıklar benzer uzunlukta tam cümleler yapıldı; doğru şık dolgusuz, metindeki cümlenin yeniden ifadesidir ve en uzun değildir. {w2} şıkkı metindeki 'süre' ölçütüne dayanır.",
  },
  "z3-turkce-013": {
    konum: 3,
    dayanak: "İlk cümle: kaygı 'bir ölçüye kadar' dikkati keskinleştirir ve çalışmayı güdüler; 'Ne var ki' ile başlayan ikinci cümle: eşik aşılınca bilgilere ulaşmayı güçleştirir.",
    dogru: "Kaygı belli bir düzeye kadar başarıya yarar, bu düzey aşılınca başarıyı olumsuz etkiler.",
    dogruNeden: "İlk cümle kaygının bir ölçüye kadar yararlı olduğunu, ikinci cümle eşik aşılınca zararlı olduğunu söyler.",
    yanlis: [
      ["Kaygı düzeyi yükseldikçe dikkat ve çalışma isteği de artacağı için başarı da artar.", "İlk cümlenin yalnız bir yanını (ölçüye kadar yarar) sürekli artış gibi okur; eşikten sonra düşüşü yok sayar."],
      ["Kaygı, dikkati keskinleştirdiği için bellekteki bilgilere ulaşmayı da kolaylaştırır.", "Parça bilgilere ulaşmanın kolaylaştığını söylemez; eşik aşılınca güçleştiğini söyler."],
      ["Kaygı, ne düzeyde olursa olsun çalışma isteğini azalttığı için başarıyı düşürür.", "İlk cümle kaygının çalışmayı güdülediğini söyler; her düzeyde zararlı değildir."],
      ["Kaygısı en düşük öğrenciler, dikkatlerini en iyi koruduklarından en yüksek başarıyı elde eder.", "Metin, kaygının bir ölçüye kadar yararlı olduğunu söyler; kaygısızlığın en iyi olduğu çıkarılamaz."],
    ],
    ikinci: "Düşük. {w1} ve {w3}, parçanın iki cümlesinden yalnız birini kullanır ({w1} ilkini sürekli artış gibi okur, {w3} ikincisini her düzeye genişletir). Doğru şık iki cümleyi birlikte içeren tek şıktır.",
    degisiklik: "Eski sürümde yanlışlar 'sürekli', 'hiçbir', 'her zaman', 'hiç' gibi aşırı sözcüklerle yazılmış kısa cümlelerdi; doğru şık ise dengeli ve ölçülü tek şıktı (hem biçim hem uzunluk ipucu). Yanlışlar artık metindeki iki cümleden birini abartan, aynı uzunlukta ve ölçülü cümlelerdir.",
  },
  "z2-turkce-013": {
    konum: 2,
    dayanak: "'her kitap, doğru okuru bulana kadar çevrilmeyi bekleyen kapalı bir kapıdır. O kapının anahtarı ise okurun merakıdır.'",
    dogru: "Bir kitabın anlam kazanması için okurun merakına gereksinim duyması",
    dogruNeden: "Kapı kitabı, anahtar okurun merakını simgeler: kitap, merak edilip açılmadıkça kapalı kalır.",
    yanlis: [
      ["Kütüphanelerin okurlara kapalı tutulması yüzünden kitaplara ulaşılamaması", "Benzetmeyi sözlük anlamıyla okur; parça kütüphanenin kapalı olduğunu değil, kitabın okurunu beklediğini anlatır."],
      ["Okurun bir kitabı anlayabilmek için dışarıdan rehberliğe ihtiyaç duyması", "Parçada anahtar okurun kendi merakıdır; dışarıdan bir rehber ya da rehberlik anlatılmaz."],
      ["Zor anlaşılan kitapların okur tarafından başlanmadan bırakılması", "Parça kitapların zorluğundan değil, okurun merakıyla açılmayı beklemesinden söz eder; 'kapalı' kapı anlaşılmazlığı anlatmaz."],
      ["Doğru okuru bulabilen kitapların çok az sayıda olması", "'Doğru okuru bulana kadar' ifadesine dayanır ama kitapların azlığı söylenmez; bekleme, azlık değildir."],
    ],
    ikinci: "Düşük. {w4}, parçanın 'doğru okuru bulana kadar' ifadesini yanlış yöne çeker; {w2} anahtarı 'rehber' sayar, {w3} kapalılığı 'zor anlaşılma' sayar; ama benzetmenin anlamı (kapı = kitap, anahtar = merak) yalnız doğru şıkta karşılanır.",
    degisiklik: "Eski sürümde şıklar karışık biçimdeydi (isim öbeği, 'gerektiği' kalıbı, kısa isim öbeği) ve doğru şık 67 karakter, yanlışlar 29–54 karakterdi. Beşi de aynı biçime (-ması/-mesi ile biten isim öbeği) ve benzer uzunluğa getirildi. İkinci turda (kör çözüm geri bildirimi üzerine) 'kilitli saklanma' ve 'sessizlik' şıkları, parçayla açıkça çeliştikleri ya da konu dışı kaldıkları için, benzetmenin makul yanlış okumalarıyla değiştirildi ({w2}: anahtar = rehber, {w3}: kapalı kapı = zor anlaşılma).",
  },
};
export const SIRA = ["z4-turkce-006", "z2-turkce-016", "z3-turkce-008", "z4-turkce-007", "z3-turkce-006", "z4-turkce-008", "z3-turkce-013", "z2-turkce-013"];

// Doğru şık metni parçadan ne kadar doğrudan alıyor? (elle sınıflama; rapor ve anahtar bu alanı kullanır, ayrıca otomatik ortak-dizi ölçümüyle karşılaştırılır)
export const TEKRAR = {
  "z4-turkce-006": { tur: "YENİDEN İFADE (tek adım)", not: "Doğru şık, parçadaki 'görüntü… kurgu… müzik… yönetmenin kararlarıdır' cümlesinin kısa yeniden ifadesidir; cümle neredeyse aynen alınabilir." },
  "z2-turkce-016": { tur: "UYGULAMA (tekrar yok)", not: "Doğru şık parçadaki hiçbir cümleyi tekrar etmez; tanımı yeni bir senaryoya uygulamayı ister (ilgisiz sayı → tahminin o sayıya çekilmesi)." },
  "z3-turkce-008": { tur: "ÇIKARIM (tekrar yok)", not: "Üç bilgi birleştirilir; doğru şık parçadaki hiçbir cümleyi tekrar etmez (yalnız 'kovuk' ve 'yuva' sözcükleri ortaktır)." },
  "z4-turkce-007": { tur: "DOĞRUDAN TEKRAR", not: "Doğru şık, parçanın son cümlesindeki 'okunanın bir bölümünden vazgeçmek' ifadesini aynen taşır; ana düşünce metin eşleştirmesiyle de bulunabilir. (Yanlış şıklardan biri de parçanın ilk cümlesini aynen kopyalar; yani 'metinden birebir alınan şık' tek başına doğruyu göstermez.)" },
  "z3-turkce-006": { tur: "UYGULAMA (tekrar yok)", not: "Doğru şık tanımı yeni bir senaryoya uygular; parçadaki 'yeni gerekçeler' ifadesi tekrar edilmez, 'dedesinin hasta olmaması' somut bir gerekçedir." },
  "z4-turkce-008": { tur: "DOĞRUDAN YENİDEN İFADE", not: "Doğru şık, 'ilk kez gelen kalabalık… ne ölçüde ilgi uyandırdığını değil, yalnızca ne ölçüde duyulduğunu gösterir' cümlesinin neredeyse sözcük sözcük yeniden ifadesidir ('duyulduğunu' → 'tanındığını'); çıkarım gerekmez." },
  "z3-turkce-013": { tur: "YENİDEN İFADE (iki cümle)", not: "Doğru şık, parçanın iki cümlesini ('bir ölçüye kadar' yarar, 'eşiği aştığında' güçleştirir) sözcükleri değiştirerek yan yana koyar; eşleştirmeyle de bulunabilir." },
  "z2-turkce-013": { tur: "KISMEN TEKRAR + yorum", not: "Doğru şık 'okurun merakı' ifadesini parçadan alır; ayrıca kapı = kitap, anahtar = merak eşlemesini çözmeyi ister." },
};
