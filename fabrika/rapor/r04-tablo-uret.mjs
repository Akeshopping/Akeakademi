// r04-karar-tablosu.md üretir. Köken notları r03-tablo-uret.mjs içindeki `yeni` haritasından okunur; yeni z3 soruları için adımlar burada.
import fs from "node:fs";
const kaynak = fs.readFileSync(new URL("./r03-tablo-uret.mjs", import.meta.url), "utf8");
const yeni = new Function("return " + kaynak.slice(kaynak.indexOf("const yeni = {") + 12, kaynak.indexOf("};\nconst eskiL") + 1))();
const oku = n => JSON.parse(fs.readFileSync(new URL(`../cikti/${n}.json`, import.meta.url), "utf8"));
const zor = oku("r04-zor"), orta = oku("r04-orta-banka"), r03 = oku("r03-zor60");
const ZOR_ESKI = new Set(zor.filter(q => q.id.startsWith("z2-")).map(q => q.id));
const z3 = {
 "mat-001": "1/x+1/y=1/n → (x−n)(y−n)=n² → sıralı çift sayısı = d(n²) → d(n²)=45 sağlayan en küçük n",
 "mat-002": "n+S(n)=2025 → n aralığını sınırla (S(n)≤36) → mod 9 kısıtı → aday kontrolü",
 "mat-003": "Çarpım 12 → basamak sayısına göre ayrı ayrı say (1 ve 0 kuralları) → topla",
 "mat-004": "a=dm, b=dn → d(1+mn)=75 → d'nin bölenleri → aralarında asal çiftlerin sayımı",
 "mat-005": "x+1/x=3 → x²+1/x² → x³+1/x³ → x⁵+1/x⁵ (toplamları zincirle)",
 "mat-006": "Kare toplamı formülü → mod 5 (6'ya bölme dikkati) → n mod 30 durumları → sayma",
 "mat-007": "5 basamaklı palindrom abcba → 11 kuralı (2a−2b+c≡0) → sayma",
 "mat-008": "ab+ba=11(a+b) → a+b=11k ve tam kare → tek durum → sayma",
 "mat-009": "10! asal çarpanları → bölen sayısı 270 → bölenlerin çarpımı (10!)^135 → 2'nin üssü",
 "mat-010": "2025=3⁴·5² → her asalın üssünü üç çarpana dağıtma → çarpma ilkesi",
 "mat-011": "k·k! = (k+1)!−k! → teleskop → 10!−1 → rakam toplamı",
 "mat-012": "Dönüşümlü musluk: iki saatlik net → son tur ayrı hesap → toplam süre",
 "mat-013": "Üç musluk dönüşümlü: üçlü tur neti → son turda dolma → süre",
 "mat-014": "'İşin yarısı' koşulu → iki usta için iki denklem → toplam süre",
 "mat-015": "Yürüyen merdiven: iki kişinin basamak sayısı ve hız oranı → ortak denklem",
 "mat-016": "Hız eksikliğini yüzde artışla telafi → süre denklemi → oran",
 "mat-017": "Şamandıra/akıntı: akıntı hızı sadeleşir → dönüş süresi → mesafe",
 "mat-018": "Köpek problemi: toplam süreyi bul → köpeğin yolu (ardışık gidiş-dönüşler yerine tek hesap)",
 "mat-019": "Karşılaşma sonrası süreler → hız oranının karekökü → toplam süre",
 "mat-020": "Medyan ve mod koşulları → ortalama ile toplam → en küçük e'yi eleyerek bulma",
 "mat-021": "Birlikte/tek tek çalışma → B'nin süresi için ikinci derece denklem → pozitif kök",
 "mat-022": "Üç ikili iş verisinden üçlü toplam → bireysel iş hızı → süre",
 "mat-023": "En kötü durum (güvercin yuvası) → iki büyük renk + 1",
 "mat-024": "Karışım: her çekim ve eklemede tuz litresini izle → son oran",
 "mat-025": "Parçalı maliyet (yarı/yarı/dörtte bir) → gelir → bozulan malın maliyeti → net zarar",
 "mat-026": "Üç kümeli Venn: toplam fazlalığı → tam iki dil bilenler → yalnız bir dil bilenler",
 "mat-027": "Ardışık kesirlerle kalan yoldan toplam yolu bul → saat başına ortalama",
 "turkce-001": "Örneklem temsil gücü: gönüllü katılım yanlılığı",
 "turkce-002": "Yüzde değişimlerini oranla birleştirme (0,80/1,30)",
 "turkce-003": "Birliktelik ile nedensellik ayrımı",
 "turkce-004": "İki görüşün aynı olguya farklı anlam yüklemesi",
 "turkce-005": "İroni: söylenenin tersini anlama",
 "turkce-006": "Tanımı örneğe uygulama (bilişsel uyumsuzluk)",
 "turkce-007": "Karşı örneğin işlevi",
 "turkce-008": "Üç bilgiyi birleştirip sonuç çıkarma",
 "turkce-009": "'Bunun nedeni' bağıyla cümle yerleştirme",
 "turkce-010": "Yazarın tutumu: dayanaksızlık",
 "turkce-011": "Kavram ayrımı: hoşgörü ≠ kayıtsızlık",
 "turkce-012": "Tek nedene bağlamaya karşı alternatif neden",
 "turkce-013": "'Ne var ki' ile yön değişimi: eşik etkisi",
 "turkce-014": "Kesin / olabilir ayrımı (kart basmak)",
 "turkce-015": "Yazarın çürüttüğü görüş ile asıl vurgusunu ayırma",
 "turkce-016": "Eleştirilen anlayışı metinden ayıklama",
};
const turOrta = q => q.s === "mat" ? (q.t === "Sayılar" ? "Sayılar" : "Problemler") : "Paragraf";
const kes = (s, n) => { s = String(s).replace(/\s+/g, " ").replace(/\|/g, "/"); return s.length > n ? s.slice(0, n - 1) + "…" : s; };
const kisa = q => kes((q.p ? q.p + " ▸ " : "") + q.q, 110);
const sayim = L => ["Sayılar", "Problemler", "Paragraf"].map(t => `${t}: ${L.filter(q => q.t === t).length}`).join(", ");
const zEski = zor.filter(q => q.id.startsWith("z2-")), zYeni = zor.filter(q => q.id.startsWith("z3-"));
let md = `# r04 · zor/orta ayrımı ve soru bazlı karar tablosu\n\nBu dosya \`r03-zor60.json\` içindeki 60 sorunun her biri için karar ile, eksik zor sayısını tamamlamak için yazılan 43 yeni sorunun kaydını içerir. D1'e / öğrenci bankasına **aktarılmadı**.\n\n## Sayılar\n| | Sayı |\n|---|---|\n| r03'teki 60 sorudan **gerçekten zor** (d:3) | ${zEski.length} (${sayim(zEski)}) |\n| r03'teki 60 sorudan **geçerli ama orta** (d:2, genel banka) | ${orta.length} (${sayim(orta)}) |\n| r03'teki 60 sorudan **belirsiz** | 0 |\n| Eksik zor sayısını tamamlamak için yazılan yeni zor soru | ${zYeni.length} (${sayim(zYeni)}) |\n| **Zor parti** (\`r04-zor.json\`) | ${zor.length} (${sayim(zor)}) |\n| **Orta banka dosyası** (\`r04-orta-banka.json\`) | ${orta.length} |\n\nBelirsiz sınıfı boş çıktı: 60 sorunun hiçbirinde tek doğru cevap ya da şık eşsizliği tartışmalı bulunmadı; zorluk konusundaki tereddütler, soru "zor" ölçütünü karşılamıyorsa "orta" sayılarak çözüldü. Bu, soruların hepsinin kusursuz olduğu anlamına gelmez; aşağıdaki dürüstlük notlarına bakın.\n\n## Ölçüt\n- **Zor (d:3):** en az üç bağımlı adım ve tek bir tanıdık yöntemle ya da sıkıcı taramayla çözülemeyen bir bağlantı. Paragrafta: doğru şık en az iki ayrı bilgiyi birleştiriyor ve en az bir çeldirici metne dayanıyor gibi görünüyor.\n- **Orta (d:2):** geçerli, tek doğru cevaplı; ancak tanıdık bir kalıp, tek hile ya da doğrudan ardışık adımlarla çözülüyor. Çöpe atılmadı; id'leri korunarak \`d:2\` etiketiyle genel banka dosyasına ayrıldı.\n- **Belirsiz:** tek doğru cevabı ya da şık eşsizliği tartışmalı olanlar.\n\n## Dürüstlük notları\n- Sözel soruların ikinci incelemesi aynı modelin ikinci geçişidir; bağımsız bir öğretmen incelemesi değildir. Yayımdan önce bir insan (öğretmen/Alfa) gözden geçirmelidir.\n- Zor/orta etiketleri benim ölçütüme dayanır; öğrenci verisiyle sınanmadı. Pilot sonuçlarına göre değişebilir.\n- Matematikte yeni 27 soru \`dogrula-bagimsiz-r04.mjs\` ile, eski 40 soru \`dogrula-bagimsiz-r03.mjs\` ile yazım dosyasından bağımsız yöntemlerle yeniden çözüldü ve hepsi uyuştu. Bu doğrulama yalnız sayısal cevabı ve "beklenen cevabın şıklarda tam bir kez geçmesini" kanıtlar; çeldirici açıklamalarının her ayrıntısını değil.\n- r03'ten gelen 60 sorunun çeldirici/açıklama uyumu bu oturumda yeniden gözden geçirildi (matematikte bir açıklama ifadesi düzeltildi: z2-mat-006); yeni yazılan 43 sorunun açıklama harfleri ve şıkları da kontrol edildi. Yine de tüm çeldirici gerekçelerini bağımsız bir gözle okuyan biri olmadı.\n- Paragrafta cevap konumları, matematikteki sıralı şıkların yarattığı eğilimi (B/C/D yoğunluğu) dengelemek için ayarlandı: zor partide A=${zor.filter(q => q.a === 0).length}, B=${zor.filter(q => q.a === 1).length}, C=${zor.filter(q => q.a === 2).length}, D=${zor.filter(q => q.a === 3).length}, E=${zor.filter(q => q.a === 4).length}.\n\n## A) r03'teki 60 sorunun kararı (z2-…)\n| id | Karar | Tip | Soru (kısaltılmış) | Doğru şık | Tek doğru cevabın kanıtı (açıklamadan) | Zorluk kaynağı / neden orta |\n|---|---|---|---|---|---|---|\n`;
for (const q of r03) {
  const k = q.id.replace("z2-", ""), [kok, adim] = yeni[k], zorMu = ZOR_ESKI.has(q.id), nedenOrta = "Tanıdık kalıp ya da doğrudan ardışık adımlar; tek bir bilinen yöntemle çözülüyor: " + adim;
  md += `| ${q.id} | ${zorMu ? "ZOR (d:3)" : "ORTA (d:2)"} | ${turOrta(q)} | ${kisa(q)} | ${kes(q.o[q.a], 60)} | ${kes(q.x, 230)} | ${kes(zorMu ? adim + ". " + kok : nedenOrta, 200)} |\n`;
}
md += `\n## B) Zor partiyi tamamlayan yeni sorular (z3-…, hepsi d:3)\n| id | Karar | Tip | Soru (kısaltılmış) | Doğru şık | Tek doğru cevabın kanıtı (açıklamadan) | Zorluğun geldiği düşünme adımları |\n|---|---|---|---|---|---|---|\n`;
for (const q of zYeni) { const k = q.id.replace("z3-", ""); md += `| ${q.id} | ZOR (d:3) | ${turOrta(q)} | ${kisa(q)} | ${kes(q.o[q.a], 60)} | ${kes(q.x, 230)} | ${z3[k]} |\n`; }
fs.writeFileSync(new URL("./r04-karar-tablosu.md", import.meta.url), md);
console.log("yazıldı", md.length, "karakter; satır", md.split("\n").length);
