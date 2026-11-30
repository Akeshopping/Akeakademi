// r06-karar-tablosu.md: 120 sorunun (60 z2 + 43 z3 + 13 z4 + 4 z5) tek tek kararı.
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
const oku = n => JSON.parse(fs.readFileSync(new URL(`../cikti/${n}.json`, import.meta.url), "utf8"));
const zor = oku("r06-zor"), orta = oku("r06-orta-banka"), disari = oku("r06-disarida"), hepsi = oku("r06-tum-sorular"), incele = new Map(oku("r05-paragraf-inceleme").map(k => [k.id, k]));
const ZOR = new Set(zor.map(q => q.id)), DIS = new Set(disari.map(q => q.id));
const adim = q => q.id.startsWith("z2-") ? yeni[q.id.slice(3)][1] : q.id.startsWith("z3-") ? z3[q.id.slice(3)] : q.id.startsWith("z4-") ? z4[q.id.slice(3)] : z5[q.id.slice(3)];
const NOT = {
 "z4-turkce-006": "r06'da zordan ORTA'ya indirildi. Ek çıkarım gerekmiyor: doğru şık, 'görüntü/kurgu/müzik yönetmenin kararlarıdır' cümlesinin tek adımlı yeniden ifadesi ('seçim varsa olduğu gibi aktarım olmaz'); dört çeldirici metinde hiç geçmeyen kavramlar (sahtelik, gizleme, ikna, 'yalnızca müzik')",
 "z4-turkce-007": "r06'da zordan ORTA'ya indirildi. Ek çıkarım gerekmiyor: son cümle ('hızı artıran şey ... vazgeçmektir') ana düşünceyi neredeyse açıkça veriyor; tek adım 'hız kazancı = vazgeçme ⇒ gerçek hız artışı yok'. Çeldiriciler metin ayrıntısı ya da aşırı genelleme",
 "z4-turkce-008": "r06'da zordan ORTA'ya indirildi. Doğrudan metin eşleştirmesi: şık, 'yalnızca ne ölçüde duyulduğunu gösterir' cümlesinin neredeyse aynısı; çıkarım yok",
 "z4-turkce-009": "r06'da zordan ORTA'ya indirildi. Tek ek çıkarım benzetmeyi çözmek (taş blok = taslak, yontmak = işlemek); bu tek adım ve çeldiriciler metinle açıkça çelişiyor",
 "z4-turkce-010": "r06'da zordan ORTA'ya indirildi. İki cümle şıkta doğrudan birleşiyor; tek ayrım 'daha az arttı' ≠ 'artmadı'; çıkarım gerekmiyor",
 "z4-mat-003": "r06'da zordan ORTA'ya indirildi. Standart iki adım: hız oranı zinciri (0,9·0,9 = 0,81) ve 100−81; çeldiriciler (20, 10) tipik tek adım hataları; klasik 'ardışık yarış' kalıbı",
 "z4-turkce-003": "SINIRDA (tutarlılık uyarısı): 'ters nedensellik' kalıbı, orta saydığım z2-turkce-017 (ortak neden) ile aynı korelasyon≠nedensellik ailesinde; doğru şık eklenen cümlenin hemen yansıması. Zor etiketi bu turda değiştirilmedi, insan incelemesinde orta olabilir",
 "z4-turkce-005": "SINIRDA: iki dönemin karşılaştırması tek adımlı yorum ('kendinden sonrakilere söz' ↔ 'ancak getirisini kendimiz göreceksek'); 006–008 türüne yakın. Zor etiketi bu turda değiştirilmedi, insan incelemesinde orta olabilir",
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
 "z3-turkce-009": "SINIRDA: cümle yerleştirme tek ipucuna ('Bunun nedeni') dayanıyor; zor etiketi korundu ama insan incelemesinde orta olabilir",
 "z2-turkce-020": "SINIRDA: doğru şık dernek görüşünün neredeyse yeniden ifadesi; zor etiketi korundu ama insan incelemesinde orta olabilir",
 "z3-mat-027": "Ardışık kesirlerle kalan yol, ardından yol/süre: ardışık doğrudan adımlar ⇒ orta",
 "z3-mat-015": "z2-mat-023 ile aynı yürüyen merdiven türü, daha kolay kurgu ⇒ orta",
 "z3-mat-013": "z3-mat-012 ile aynı dönüşümlü musluk türü; üçlü tur neti + son tur ⇒ orta",
 "z3-mat-024": "z2-mat-025 ile aynı tuz-izleme türü, daha kolay ⇒ orta",
};
const kes = (s, n) => { s = String(s).replace(/\s+/g, " ").replace(/\|/g, "/"); return s.length > n ? s.slice(0, n - 1) + "…" : s; };
const kisa = q => kes((q.p ? q.p + " ▸ " : "") + q.q, 110);
const tip = q => q.s === "mat" ? q.t : "Paragraf";
const durum = q => DIS.has(q.id) ? "DIŞARIDA" : ZOR.has(q.id) ? (q.s === "mat" ? "ZOR · doğrulandı" : "ZOR · inceleme bekliyor") : (q.s === "mat" ? "ORTA · doğrulandı" : "ORTA · inceleme bekliyor");
const kanit = q => incele.has(q.id) ? "Dayanak: " + incele.get(q.id).dayanak : q.x;
const kayit = q => `| ${q.id} | ${durum(q)} | ${tip(q)} | ${kisa(q)} | ${kes(q.o[q.a], 55)} | ${kes(kanit(q), 210)} | ${kes(NOT[q.id] || (ZOR.has(q.id) ? "Zorluk: " + adim(q) : "Orta: tanıdık kalıp / doğrudan adımlar. " + adim(q)), 280)} |\n`;
const zs = t => zor.filter(q => q.t === t).length;
const eksS = 20 - zs("Sayılar"), eksP = 20 - zs("Problemler"), eksT = 20 - zor.filter(q => q.s !== "mat").length;
const sn = (L, f) => L.filter(f).length, mzor = zor.filter(q => q.s === "mat"), pz = zor.filter(q => q.s !== "mat");
const sinirdaPar = pz.filter(q => /^SINIRDA/.test(NOT[q.id] || "")).length;
let md = `# r06 · zorluk yeniden değerlendirmesi, yeni Problemler soruları ve soru bazlı karar tablosu\n\n\`r05\` dosyaları değiştirilmedi; bu tablo r05 üzerine kurulu r06 durumunu gösterir. 120 soru: \`r03\` 60 + \`r04\` 43 + \`r05\` 13 + bu turda yazılan 4 yeni (z5, biri orta). D1'e / öğrenci bankasına **aktarılmadı**.\n\n## Bu turdaki değişiklikler\n- **6 soru zordan orta'ya indi:** z4-turkce-006, 007, 008, 009, 010 ve z4-mat-003. Gerekçeler aşağıdaki tabloda ve \`r06-zorluk-yeniden-degerlendirme.md\` içinde.\n- **4 yeni Problemler sorusu** (z5-mat-001…004): üç zil / kopan yaprak / iki kurye / gidip dönen araçlar. **2. tur:** z5-mat-003 (iki kurye) orta bankaya taşındı; z5-mat-004'ün çözümüne d ≥ 180 durumunun elenmesi eklendi (soru, şıklar ve doğru şık aynı). Beşinci taslak ("40 soruluk sınav, +4/−1") eski z1-mat-039 ile aynı kurguda olduğu için **atıldı**.\n\n## Sayılar\n| Grup | Sayı | Not |\n|---|---|---|\n| **Doğrulanmış zor** (matematik, d:3) | ${mzor.length} | Sayılar ${zs("Sayılar")}, Problemler ${zs("Problemler")}; bağımsız betikle çözüldü |\n| **İnceleme bekleyen zor** (paragraf, d:3) | ${pz.length} | Zor etiketi benim ölçütüm; ${sinirdaPar} tanesi "sınırda" (indirilirse zor paragraf ${pz.length - sinirdaPar}) |\n| **Orta** (d:2) | ${orta.length} | matematik ${sn(orta, q => q.s === "mat")} (bağımsız doğrulandı), paragraf ${sn(orta, q => q.s !== "mat")} (inceleme bekliyor) |\n| Dışarıda (paragraf değil / tür tekrarı) | ${disari.length} | ${disari.map(q => q.id).join(", ")} |\n| **İnceleme bekleyen toplam** (tüm sözel sorular) | ${sn(orta, q => q.s !== "mat") + pz.length} | sözlü inceleme aynı modelin ikinci geçişiydi; bağımsız değil |\n\n20/20/20 hedefine ulaşılamadı. Zor: **${zor.length}/60** (Sayılar ${zs("Sayılar")}/20, Problemler ${zs("Problemler")}/20, Paragraf ${pz.length}/20). Eksik: Sayılar ${eksS}, Problemler ${eksP}, Paragraf ${eksT}. Eksiği kapatmak için kolay soru zor diye etiketlenmedi. Matematik zorlarında doğru şık konumu dengesiz (aşağıdaki konum dağılımı rapor mesajında).\n\n## Ölçüt\n- **Zor:** en az üç bağımlı adım ve tek bir tanıdık yöntemle ya da taramayla çözülemeyen bağlantı; paragrafta doğru şık iki ayrı bilgiyi birleştirir ya da en az bir çeldirici metne dayanıyor gibi görünür. Paragraf için ek ölçüt: öğrenci metinde yazılı olmayan hangi çıkarımı yapmadan doğru şıkkı bulamaz sorusuna somut bir cevap verilebilmeli.\n- **Orta:** geçerli, tek cevaplı; ancak doğrudan metin eşleştirmesi, tanıdık kalıp, tek hile ya da standart ardışık adımlar.\n- Aynı türden birden çok soru varsa yalnız en zor örnek zorda bırakıldı.\n\n## Dürüstlük notları\n- Etiketler öğrenci verisine değil benim ölçütüme dayanır.\n- "Doğrulandı" yalnız sayısal cevabın bağımsız çözümle uyuşmasını ve beklenen cevabın şıklarda tam bir kez geçmesini kanıtlar.\n- Sözel soruların metin dayanağı ve çeldirici gerekçeleri benim okumamdır (\`r05-paragraf-inceleme.md\`); bağımsız insan okuması yapılmadı.\n\n## Soru bazlı karar tablosu\n| id | durum | tür | soru (kısa) | doğru şık | kanıt / dayanak | karar notu |\n|---|---|---|---|---|---|---|\n`;
for (const q of hepsi) md += kayit(q);
fs.writeFileSync(new URL("./r06-karar-tablosu.md", import.meta.url), md);
console.log("yazıldı", hepsi.length, "satır; zor", zor.length, "orta", orta.length, "dışarıda", disari.length);
