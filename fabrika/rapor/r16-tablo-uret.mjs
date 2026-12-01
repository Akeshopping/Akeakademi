// r16-karar-tablosu.md: 127 sorunun (60 z2 + 43 z3 + 13 z4 + 4 z5 + 4 z6 + 3 z7) tek tek kararı.
import { S1, S2, S3, S4, S5 } from "../yazim/r12-sozel-sik.mjs";
import fs from "node:fs";
const txt = n => fs.readFileSync(new URL(`./${n}`, import.meta.url), "utf8");
const a = txt("r03-tablo-uret.mjs"), b = txt("r04-tablo-uret.mjs");
const yeni = new Function("return " + a.slice(a.indexOf("const yeni = {") + 12, a.indexOf("};\nconst eskiL") + 1))();
const z3 = new Function("return " + b.slice(b.indexOf("const z3 = {") + 11, b.indexOf("};\nconst turOrta") + 1))();
const z4 = {
 "mat-001": "Sınırlama (ab<6) → a=1 → (b−2)(c−2)=6 → olası üçlülerin toplamları",
 "mat-002": "Kare tamamlama → 200'ün iki kare toplamı olarak yazılışı → pozitiflik süzmesi",
 "mat-003": "İki ardışık fark → hız oranları zinciri (0,9·0,9) → kalan mesafe",
 "turkce-001": "Çıkarılamayan yargıyı, çıkarılabilen dört yargıdan ayırma (neden-sonuç ile ilişki sınırı)",
 "turkce-002": "Anlatım bütünlüğü: 'Bu yüzden' bağının nedenini kesen cümleyi bulma",
 "turkce-003": "İlişkinin yönünün tersine dönme olasılığı",
 "turkce-004": "Kısmi şık çeldiricileri: iki koşulun birlikte aranması",
 "turkce-005": "Karşılaştırmanın asıl vurgusu; aşırı genelleme çeldiricileri",
 "turkce-006": "Karşı çıkışın gerekçesi (seçim → yorum), kasıt/sahtelik çeldiricileri",
 "turkce-007": "Ana düşünce: ayrıntı ve aşırı genelleme çeldiricilerinden ayırma",
 "turkce-008": "Yetersiz ölçüt: tanınırlık ≠ ilgi",
 "turkce-009": "Benzetme: ham madde ↔ bitmiş eser",
 "turkce-010": "İki bilgiden en doğru yargı; 'daha az arttı' ≠ artmadı",
};
const z5 = {
 "mat-001": "Üç ikili EKOK (36, 60, 90) + üçlü EKOK (180) → her ikili sayımdan üçlü anları dışlama (ikili sayımların toplamı − 3·üçlü)",
 "mat-002": "n(n+1)/2 ≥ 2970+3 ve yaprak toplamı ≤ 2n−1 ile n'yi sıkıştırma → çift n → yaprak toplamı 4k−1 → ön yüz numarası",
 "mat-003": "İki aritmetik dizi toplamı (kaydırılmış indis: m = n−4) → ikinci dereceden denklem → geçerli kök → toplamı hesaplama",
 "mat-004": "İkinci karşılaşmada toplam yol 3d → A'nın 180 km'si → dönüş sonrası konum 2d−180 → mutlak değerden iki durum → hız koşuluyla elemek",
};
const z6 = {
 "mat-001": "Fark işleminde en büyük sayı artmaz (≤10) + toplamın paritesi değişmez (55 tek) → olası değerler 1,3,5,7,9 → hepsinin elde edilebildiğini gösterme",
 "mat-002": "Farklı pozitif parçalarla çarpımı büyütme ilkesi (birbirine yakın, 1 yok) → 2+3+4+5+6 = 20 → tüm ayrılışlarla doğrulama",
 "mat-003": "21p−8q ≥ 1 ve 13q−34p ≥ 1 koşullarını 34 ve 21 ile birleştirip q = 34m + 21n elde etme → en küçük q = 55 → p = 21",
 "mat-004": "√n'nin tam kısmının k olduğu n'lerin sayısı 2k+1 → gruplama → son kısmi grup (49, 50) → toplam",
};
const z7 = {
 "mat-001": "Toplam sınırı (6x+15 ≤ 45) → x=5'te eşitlik ⇒ bütün maçlar galibiyet ⇒ puanlar 3'ün katı ⇒ 5 olamaz → x=4 için örnek tablo bulma",
 "mat-002": "İki kol oranı: L/R = 9/m ve L/R = m/16 → m² = 9·16 → m = 12",
 "mat-003": "Durum uzayında en kısa yol: iki yönün (13'lük doldur / 8'lik doldur) işlem sayılarını karşılaştırma → 18",
};
const oku = n => JSON.parse(fs.readFileSync(new URL(`../cikti/${n}.json`, import.meta.url), "utf8"));
const zor = oku("r16-zor"), orta = oku("r16-orta-banka"), disari = oku("r16-disarida"), hepsi = oku("r16-tum-sorular"), incele = new Map(oku("r05-paragraf-inceleme").map(k => [k.id, k]));
const ZOR = new Set(zor.map(q => q.id)), DIS = new Set(disari.map(q => q.id));
const adim = q => q.id.startsWith("z2-") ? yeni[q.id.slice(3)][1] : q.id.startsWith("z3-") ? z3[q.id.slice(3)] : q.id.startsWith("z4-") ? z4[q.id.slice(3)] : q.id.startsWith("z5-") ? z5[q.id.slice(3)] : q.id.startsWith("z6-") ? z6[q.id.slice(3)] : q.id.startsWith("z7-") ? z7[q.id.slice(3)] : z6[q.id.slice(3)];
const NOT = {
 "z4-turkce-004": "ZOR ADAYI · ÖĞRETMEN KARARI BEKLİYOR: doğru şık iki bilgiyi (kültür + dil) birleştirir, C ve E metinden doğrudan alınmış kısmi şıklardır; C ikinci cevap sayılabilir mi, 'asıl' vurgusu yeterince net mi? Öğretmen onaylamadan zor sayılmamalı, yayıma hazır değil",
 "z4-turkce-001": "r10'da zordan ORTA'ya indirildi (kullanıcı kararı). 'Çıkarılamaz' tipi: şıklar metinle tek tek sınanıyor, her biri metinde kolay bulunuyor",
 "z2-turkce-012": "r10'da zordan ORTA'ya indirildi (kullanıcı kararı). Ek çıkarım: ikinci görüşün 'artırsa bile' ifadesiyle sayı artışını kabul ettiğini görmek; anahtar sözcük metinde açık, tek ipuçlu",
 "z4-turkce-002": "r09'da zordan ORTA'ya indirildi. Standart 'anlatım bütünlüğünü bozan cümle' kalıbı: III konuyu çobanlık mesleğine kaydırıyor; tek adım konu sapması bulma",
 "z2-turkce-010": "r09'da zordan ORTA'ya indirildi. 'Alternatif neden zayıflatır' kalıbı, orta sayılan z2-turkce-017 (ortak neden) ile aynı aile; B güçlendirir, C/E ilgisiz, D destekler (tek adım yön okuma)",
 "z6-mat-001": "Zor: iki ayrı değişmez (üst sınır ve parite) birlikte kullanılıyor, ardından beş değerin her birinin elde edilebildiği gösterilmeli. Kurgu bankada yok (tahta/fark işlemi).",
 "z6-mat-002": "Zor: 'farklı' koşuluyla en büyük çarpımı veren ayrışımı bulmak; kolayca denenebilecek tek kalıp yok (20'nin farklı parçalı ayrışımı 64 tane). Aynı amaç ailesinden z1-mat-010 var ama mekanizma farklı (doğrusal kısıt, iki değişken).",
 "z6-mat-003": "Zor: tarama q = 55'e kadar uzuyor; kısa yol iki eşitsizliği 34 ve 21 ile birleştirmek (komşu kesir fikri). ÖĞRETMEN İNCELEMESİ BEKLİYOR (YKS tarzı için): matematiği doğrulandı, ama komşu kesir/en küçük paydalı kesir kurgusunun YKS tarzına uyup uymadığı öğretmen kararıdır; onaylanmadan öğrenci bankasına girmemeli.",
 "z7-mat-001": "Zor adayı: en az üç bağımlı adım (toplam sınırı → eşitlik durumu → 3'ün katı çelişkisi → yapıcı örnek). Tek bilinen hile yok; ancak 'maç sonucu puanları 3'ün katı olur' fikri bir kez görülünce kısa. Sınırda olabilir; öğretmen/insan incelemesinde okunmalı. Çeldiriciler (3. tur yeniden değerlendirildi): 5 asıl tuzak, 7 ve 0 gerçekçi hata modelleri; 3 (5 takım sonucu) hâlâ en zayıf çeldirici. Yapıcı örnek artık açık 15 maçlık çizelgedir (inceleme dosyasında)",
 "z7-mat-002": "ORTA: eşit olmayan kollu terazi klasik kalıbı; iki eşitlikten oran yok etme, karekök. Zor değil, kısa kalıp",
 "z7-mat-003": "ORTA · YKS TARZI İÇİN ÖĞRETMEN İNCELEMESİ BEKLİYOR: su ölçme (kova) bulmacası; çözüm formülle değil durum aramayla bulunuyor, müfredat konusu istemiyor. YKS tarzı mı, ayrı bir mantık bulmacası mı: öğretmen karar vermeli. Mantık bulmacası sayılırsa Problemler havuzundan çıkarılmalı",
 "z6-mat-004": "ORTA: gruplama ve (2k+1) sayma tanıdık kalıp; son kısmi grup tek ek dikkat noktası. Zor etiketi verilmedi.",
 "z4-turkce-006": "r06'da zordan ORTA'ya indirildi. Ek çıkarım gerekmiyor: doğru şık, 'görüntü/kurgu/müzik yönetmenin kararlarıdır' cümlesinin tek adımlı yeniden ifadesi ('seçim varsa olduğu gibi aktarım olmaz'); dört çeldirici metinde hiç geçmeyen kavramlar (sahtelik, gizleme, ikna, 'yalnızca müzik')",
 "z4-turkce-007": "r06'da zordan ORTA'ya indirildi. Ek çıkarım gerekmiyor: son cümle ('hızı artıran şey ... vazgeçmektir') ana düşünceyi neredeyse açıkça veriyor; tek adım 'hız kazancı = vazgeçme ⇒ gerçek hız artışı yok'. Çeldiriciler metin ayrıntısı ya da aşırı genelleme",
 "z4-turkce-008": "r06'da zordan ORTA'ya indirildi. Doğrudan metin eşleştirmesi: şık, 'yalnızca ne ölçüde duyulduğunu gösterir' cümlesinin neredeyse aynısı; çıkarım yok",
 "z4-turkce-009": "r06'da zordan ORTA'ya indirildi. Tek ek çıkarım benzetmeyi çözmek (taş blok = taslak, yontmak = işlemek); bu tek adım ve çeldiriciler metinle açıkça çelişiyor",
 "z4-turkce-010": "r06'da zordan ORTA'ya indirildi. İki cümle şıkta doğrudan birleşiyor; tek ayrım 'daha az arttı' ≠ 'artmadı'; çıkarım gerekmiyor",
 "z4-mat-003": "r06'da zordan ORTA'ya indirildi. Standart iki adım: hız oranı zinciri (0,9·0,9 = 0,81) ve 100−81; çeldiriciler (20, 10) tipik tek adım hataları; klasik 'ardışık yarış' kalıbı",
 "z4-turkce-003": "r09'da zordan ORTA'ya indirildi. Ters nedensellik kalıbı; z2-turkce-017 ile aynı korelasyon≠nedensellik ailesi ve orta sayılan o soruyla tutarlı olmak için; çeldiriciler ('kanıtlar', 'kesin', 'hiçbir ilgisi') uçsal",
 "z4-turkce-005": "r09'da zordan ORTA'ya indirildi. Doğru şık iki dönemin karşı karşıya konmasının doğrudan yeniden ifadesi; öteki dört şık uçsal ya da metinde yok",
 "z5-mat-003": "r06 (2. tur) ORTA'ya taşındı: iki aritmetik dizi toplamı ve ikinci dereceden denklem standart araçlar, kök (n−15)(n+2) kolay çarpanlanıyor; çeldiriciler yalnız yanlış gün/yanlış nicelik hataları. Soru, şıklar ve doğru şık değişmedi",
 "z5-mat-004": "Zor, ama bilinen '3 kat yol' hilesi üzerine kurulu; zorluğu hileye ek olarak d ≥ 180 durumunu ve mutlak değerin iki kökünü elemekten geliyor (2. turda çözüme d ≥ 180 elemesi eklendi; soru ve doğru şık değişmedi). Benzer aile: z3-mat-018/019 (karşılaşma) ama mekanizma farklı (geri dönüş, 3d)",
 "z2-turkce-017": "Kök 'Bu çıkarımı en çok zayıflatan ifade' olarak düzeltildi. E şıkkı ('ilişki yok kanıtlanmış') da sonucu çürüttüğünden ikinci savunulabilir cevaptı; yerine sonucu pekiştiren bir şık kondu, A ilgisiz bir şıkla değiştirildi. Tür: korelasyon≠nedensellik, tanıdık kalıp ⇒ orta",
 "z2-mat-027": "Eski sürüm klasik 'aynı fiyata sat, ±%20' kalıbıydı. Yerine toplam maliyeti verilmiş, toplamda kâr-zarar olmayan ters kurgu yazıldı (cevap 2000). Tek denklem ⇒ orta",
 "z2-mat-006": "Açıklamadaki bir ifade düzeltildi (A = 0'ı katmak). Soru ve cevap aynı; tanıdık 1001A+110B kalıbı ⇒ orta",
 "z2-turkce-019": "Paragraf değil: önermelerden sonuç çıkaran sözel mantık bulmacası. İki bankaya girmedi (r05-disarida.json)",
 "z3-turkce-014": "Paragraf değil: kural cümlelerinden kesin sonuç çıkaran sözel mantık. İki bankaya girmedi (r05-disarida.json)",
 "z3-turkce-012": "z2-turkce-010 ile aynı kurgu (bisiklet yolu + başka neden): tür ve senaryo tekrarı; z2-turkce-010 korundu, bu soru elendi (r05-disarida.json)",
 "z3-turkce-002": "Paragraf konusuna uygun değil: cevap, metindeki iki yüzdenin hesaplanıp oranlanmasıyla bulunuyor (0,80/1,30), yani metin yorumlama değil yüzde hesabı (Problemler konusu). Cevap hesapla doğrulanır, metnin anlatım/anlam yapısından değil. Paragraf bankasına girmedi; istenirse Problemler'e dönüştürülebilir (r05-disarida.json)",
 "z2-turkce-015": "Zor etiketi kaldırıldı: doğru şık 'gerekir' ve 'şarttır' cümlelerinden doğrudan okunuyor, her çeldirici metindeki bir cümleyle çelişiyor (tek adım) ⇒ orta",
 "z3-turkce-008": "Zor etiketi kaldırıldı: üç bilgi birleştiriliyor ama çıkarım tek yönlü; B 'hemen artması', E 'bütün türler' gibi çeldiriciler metinden kolayca elenir ⇒ orta",
 "z3-turkce-004": "Zor etiketi kaldırıldı: z2-turkce-012 ile aynı tür (iki görüşün ayrımı), ayrılık metinde açıkça yazılı ⇒ orta",
 "z3-turkce-009": "r09'da zordan ORTA'ya indirildi. Tek ipucu: 'Bunun nedeni' bağlacı + III'teki 'enerji' sözcüğü (eşleştirme); ek çıkarım somut olarak adlandırılamıyor",
 "z2-turkce-020": "r09'da zordan ORTA'ya indirildi. Doğru şık dernek görüşünün yeniden ifadesi ('hiç ders çalışmayacak' ⇒ 'güdü duymaz'); çeldiriciler görüşle çelişiyor ya da konu dışı; metinden doğrudan alınıyor",
 "z3-mat-027": "Ardışık kesirlerle kalan yol, ardından yol/süre: ardışık doğrudan adımlar ⇒ orta",
 "z3-mat-015": "z2-mat-023 ile aynı yürüyen merdiven türü, daha kolay kurgu ⇒ orta",
 "z3-mat-013": "z3-mat-012 ile aynı dönüşümlü musluk türü; üçlü tur neti + son tur ⇒ orta",
 "z3-mat-024": "z2-mat-025 ile aynı tuz-izleme türü, daha kolay ⇒ orta",
};
const kes = (s, n) => { s = String(s).replace(/\s+/g, " ").replace(/\|/g, "/"); return s.length > n ? s.slice(0, n - 1) + "…" : s; };
const kisa = q => kes((q.p ? q.p + " ▸ " : "") + q.q, 110);
const tip = q => q.s === "mat" ? q.t : "Paragraf";
const OGRT = new Set(["z6-mat-003", "z7-mat-003"]), OGRT_ZOR = new Set(["z4-turkce-004"]);
const durum = q => DIS.has(q.id) ? "DIŞARIDA" : ZOR.has(q.id) ? (OGRT_ZOR.has(q.id) ? "ZOR ADAYI · öğretmen kararı bekliyor" : OGRT.has(q.id) ? "ZOR · matematik doğrulandı · YKS tarzı için öğretmen incelemesi bekliyor" : q.s === "mat" ? "ZOR · doğrulandı" : "ZOR · inceleme bekliyor") : (OGRT.has(q.id) ? "ORTA · matematik doğrulandı · YKS tarzı için öğretmen incelemesi bekliyor" : q.s === "mat" ? "ORTA · doğrulandı" : "ORTA · inceleme bekliyor");
const kanit = q => incele.has(q.id) ? "Dayanak: " + incele.get(q.id).dayanak : q.x;
const SIK8 = new Set([...oku("r11-sozel-sik-8"), ...Object.keys(S1).map(id => ({ id })), ...Object.keys(S2).map(id => ({ id })), ...Object.keys(S3).map(id => ({ id })), ...Object.keys(S4).map(id => ({ id })), ...Object.keys(S5).map(id => ({ id }))].map(q => q.id));
const SIK8_NOT = " · ŞIKLAR r11'DE YENİDEN YAZILDI (r11 ya da r12–r16 parti 1–5); öğretmen incelemesi bekliyor";
const kayit = q => `| ${q.id} | ${durum(q)} | ${tip(q)} | ${kisa(q)} | ${kes(q.o[q.a], 55)} | ${kes(kanit(q), 210)} | ${kes(NOT[q.id] || (ZOR.has(q.id) ? "Zorluk: " + adim(q) : "Orta: tanıdık kalıp / doğrudan adımlar. " + adim(q)), 280)}${SIK8.has(q.id) ? SIK8_NOT : ""} |\n`;
const zs = t => zor.filter(q => q.t === t).length;
const eksS = 20 - zs("Sayılar"), eksP = 20 - zs("Problemler"), eksT = 20 - zor.filter(q => q.s !== "mat").length;
const sn = (L, f) => L.filter(f).length, mzor = zor.filter(q => q.s === "mat"), pz = zor.filter(q => q.s !== "mat");
const sinirdaPar = pz.filter(q => /^SINIRDA/.test(NOT[q.id] || "")).length;
let md = `# r11 · zorluk yeniden değerlendirmesi (sözel sorular) ve soru bazlı karar tablosu\n\n\`r03\`–\`r09\` ham dosyaları değiştirilmedi; bu tablo r11 durumunu gösterir (r10 ile aynı sınıflama; yalnız 8 sözel sorunun şıkları yeniden yazıldı). 127 soru. D1'e / öğrenci bankasına **aktarılmadı**; hiçbir soru yayıma hazır sayılmaz.\n\n## Bu turdaki değişiklikler\n- **z2-turkce-012 ve z4-turkce-001 ORTA'ya indirildi** (kullanıcı kararı). Hiçbir soru yükseltilmedi.\n- **z4-turkce-004** tek kalan zor Paragraf: "ZOR ADAYI · öğretmen kararı bekliyor"; öğretmen onaylamadan zor sayılmamalı.\n- **z7-mat-003:** çözümdeki çelişkili cümle düzeltildi ("9 L'nin hiçbir kapta bulunmadığı en erken adım 18" → "tam 9 L bulunan ilk durum 18. işlemde"). Soru bir su ölçme bulmacası; **YKS tarzı mı, ayrı mantık bulmacası mı** sorusu öğretmen incelemesi bekliyor (inceleme dosyasında gerekçe).\n- \`z6-mat-003\` hâlâ "YKS tarzı için öğretmen incelemesi bekliyor".\n\n## Sayılar\n| Grup | Sayı | Not |\n|---|---|---|\n| **Doğrulanmış zor** (matematik, d:3) | ${mzor.length} | Sayılar ${zs("Sayılar")}, Problemler ${zs("Problemler")}; bağımsız betikle çözüldü. Bunlardan z6-mat-003 matematik olarak doğrulandı ama **YKS tarzı için öğretmen incelemesi bekliyor** |\n| **İnceleme bekleyen zor** (paragraf, d:3) | ${pz.length} | Zor etiketi benim ölçütüm; ${sinirdaPar} tanesi "sınırda" (indirilirse zor paragraf ${pz.length - sinirdaPar}) |\n| **Orta** (d:2) | ${orta.length} | matematik ${sn(orta, q => q.s === "mat")} (bağımsız doğrulandı), paragraf ${sn(orta, q => q.s !== "mat")} (inceleme bekliyor) |\n| Dışarıda (paragraf değil / tür tekrarı) | ${disari.length} | ${disari.map(q => q.id).join(", ")} |\n| **İnceleme bekleyen toplam** (tüm sözel sorular) | ${sn(orta, q => q.s !== "mat") + pz.length} | sözlü inceleme aynı modelin ikinci geçişiydi; bağımsız değil |\n\n20/20/20 hedefine ulaşılamadı. Zor: **${zor.length}/60** (Sayılar ${zs("Sayılar")}/20, Problemler ${zs("Problemler")}/20, Paragraf ${pz.length}/20). Eksik: Sayılar ${eksS}, Problemler ${eksP}, Paragraf ${eksT}. Eksiği kapatmak için kolay soru zor diye etiketlenmedi. Zor sorularda doğru şık konumu dengesiz (rapor mesajında).\n\n## Ölçüt\n- **Zor:** en az üç bağımlı adım ve tek bir tanıdık yöntemle ya da taramayla çözülemeyen bağlantı; paragrafta doğru şık iki ayrı bilgiyi birleştirir ya da en az bir çeldirici metne dayanıyor gibi görünür. Paragraf için ek ölçüt: öğrenci metinde yazılı olmayan hangi çıkarımı yapmadan doğru şıkkı bulamaz sorusuna somut bir cevap verilebilmeli.\n- **Orta:** geçerli, tek cevaplı; ancak doğrudan metin eşleştirmesi, tanıdık kalıp, tek hile ya da standart ardışık adımlar.\n- Aynı türden birden çok soru varsa yalnız en zor örnek zorda bırakıldı.\n\n## Dürüstlük notları\n- Etiketler öğrenci verisine değil benim ölçütüme dayanır.\n- "Doğrulandı" yalnız sayısal cevabın bağımsız çözümle uyuşmasını ve beklenen cevabın şıklarda tam bir kez geçmesini kanıtlar.\n- Sözel soruların metin dayanağı ve çeldirici gerekçeleri benim okumamdır (\`r05-paragraf-inceleme.md\`); bağımsız insan okuması yapılmadı.\n\n## Soru bazlı karar tablosu\n| id | durum | tür | soru (kısa) | doğru şık | kanıt / dayanak | karar notu |\n|---|---|---|---|---|---|---|\n`;
for (const q of hepsi) md += kayit(q);
fs.writeFileSync(new URL("./r16-karar-tablosu.md", import.meta.url), md);
console.log("yazıldı", hepsi.length, "satır; zor", zor.length, "orta", orta.length, "dışarıda", disari.length);
