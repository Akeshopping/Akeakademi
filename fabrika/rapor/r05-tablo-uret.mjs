// r05-karar-tablosu.md: 116 sorunun (60 z2 + 43 z3 + 13 z4) tek tek kararı.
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
const oku = n => JSON.parse(fs.readFileSync(new URL(`../cikti/${n}.json`, import.meta.url), "utf8"));
const zor = oku("r05-zor"), orta = oku("r05-orta-banka"), disari = oku("r05-disarida"), hepsi = oku("r05-tum-sorular"), incele = new Map(oku("r05-paragraf-inceleme").map(k => [k.id, k]));
const ZOR = new Set(zor.map(q => q.id)), DIS = new Set(disari.map(q => q.id));
const adim = q => q.id.startsWith("z2-") ? yeni[q.id.slice(3)][1] : q.id.startsWith("z3-") ? z3[q.id.slice(3)] : z4[q.id.slice(3)];
const NOT = {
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
let md = `# r05 · zorluk yeniden değerlendirmesi ve soru bazlı karar tablosu\n\nEski \`r03\` dosyaları değiştirilmedi (özgün hâlinde). \`r03\`'ün 60 sorusu, \`r04\`'te yazılan 43 soru ve bu partide yazılan 13 yeni soru (toplam 116) zorluk ölçütüyle sınıflandı. Üç \`z2\` sorusunun düzeltmesi \`r05-duzeltmeler.json\` içinde, aynı id'lerle. D1'e / öğrenci bankasına **aktarılmadı**.\n\n## Sayılar\n| Grup | Sayı | Not |\n|---|---|---|\n| **Doğrulanmış zor** (matematik, d:3) | ${zor.filter(q => q.s === "mat").length} | Sayılar ${zs("Sayılar")}, Problemler ${zs("Problemler")}; bağımsız betikle çözüldü |\n| **İnceleme bekleyen zor** (paragraf, d:3) | ${zor.filter(q => q.s !== "mat").length} | Zor etiketi benim ölçütüm; insan okuması bekliyor (2'si "sınırda") |\n| **Orta** (d:2) | ${orta.length} | matematik ${orta.filter(q => q.s === "mat").length} (bağımsız doğrulandı), paragraf ${orta.filter(q => q.s !== "mat").length} (inceleme bekliyor) |\n| Dışarıda (paragraf değil / tür tekrarı) | ${disari.length} | ${disari.map(q => q.id).join(", ")} |\n| **İnceleme bekleyen toplam** (tüm sözel sorular) | ${orta.filter(q => q.s !== "mat").length + zor.filter(q => q.s !== "mat").length} | ikinci inceleme aynı modelin ikinci geçişiydi; bağımsız değil |\n\n20/20/20 hedefine ulaşılamadı. Zor: **${zor.length}/60** (Sayılar ${zs("Sayılar")}/20, Problemler ${zs("Problemler")}/20, Paragraf ${zor.filter(q => q.s !== "mat").length}/20). Eksik: Sayılar ${eksS}, Problemler ${eksP}, Paragraf ${eksT}. Eksiği kapatmak için kolay soru zor diye etiketlenmedi.\n\n## Ölçüt\n- **Zor:** en az üç bağımlı adım ve tek bir tanıdık yöntemle ya da taramayla çözülemeyen bağlantı; paragrafta doğru şık iki ayrı bilgiyi birleştirir ya da en az bir çeldirici metne dayanıyor gibi görünür.\n- **Orta:** geçerli, tek cevaplı; ancak tanıdık kalıp, tek hile ya da ardışık doğrudan adımlar.\n- Aynı türden birden çok soru varsa yalnız en zor örnek zorda bırakıldı.\n\n## Dürüstlük notları\n- Etiketler öğrenci verisine değil benim ölçütüme dayanır.\n- "Doğrulandı" yalnız sayısal cevabın bağımsız çözümle uyuşmasını ve beklenen cevabın şıklarda tam bir kez geçmesini kanıtlar.\n- Sözel soruların metin dayanağı ve çeldirici gerekçeleri benim okumamdır (zor paragraflar için \`r05-paragraf-inceleme.md\`); bağımsız insan okuması yapılmadı.\n- Zor dosyasında cevap konumu dağılımı dengesiz (A=${zor.filter(q => q.a === 0).length}, B=${zor.filter(q => q.a === 1).length}, C=${zor.filter(q => q.a === 2).length}, D=${zor.filter(q => q.a === 3).length}, E=${zor.filter(q => q.a === 4).length}); sayısal sorularda şıklar küçükten büyüğe sıralı olduğundan C/B ağır basıyor.\n\n## Soru bazlı karar (${hepsi.length} soru)\n| id | Karar | Tip | Soru (kısaltılmış) | Doğru şık | Tek doğru cevabın kanıtı | Gerekçe |\n|---|---|---|---|---|---|---|\n`;
for (const q of hepsi) md += kayit(q);
fs.writeFileSync(new URL("./r05-karar-tablosu.md", import.meta.url), md);
console.log("yazıldı", hepsi.length, "satır; zor", zor.length, "orta", orta.length, "dışarıda", disari.length);
