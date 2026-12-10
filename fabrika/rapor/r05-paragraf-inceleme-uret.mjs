// Zor paragraf sorularının soru bazlı gerekçesi: metin dayanağı + dört çeldiricinin neden yanlış olduğu.
import fs from "node:fs";
const oku = n => JSON.parse(fs.readFileSync(new URL(`../cikti/${n}.json`, import.meta.url), "utf8"));
const zor = oku("r05-zor").filter(q => q.s === "turkce");
const yeniKayit = oku("r05-paragraf-yeni-kayit");
const H = "ABCDE";
const eski = {
 "z2-turkce-010": { dayanak: "Belediye, bisiklet yolu yapılan caddelerde kazaların %30 azaldığından bisiklet yolunun kazaları azalttığı sonucuna varıyor.", dogruNeden: "Aynı dönemde caddelerin araç trafiğine kısmen kapatılması, azalmanın başka bir nedenini gösterir ve bisiklet yoluna bağlanan nedensellik zayıflar.",
   celdirici: { B: "Yol yapılmayan caddelerde değişim olmaması savunmayı güçlendirir.", C: "Yapım maliyeti, kaza sayısıyla ilgisizdir.", D: "Bisiklet kullanımının artmasına rağmen kazaların azalması savunmayı zayıflatmaz.", E: "İstatistiklerin her yıl yayımlanması konuyla ilgisizdir." } },
 "z2-turkce-012": { dayanak: "İkinci görüş 'gelen kişi sayısını artırsa bile' diyerek birinci görüşün sayı artışı iddiasını kabul eder.", dogruNeden: "Ayrılık, artan ziyaretçi sayısının araçla gelen alışverişçilerin kaybını karşılayıp karşılamayacağındadır.",
   celdirici: { B: "İkinci görüş kişi sayısının artmasını tartışmaz ('artırsa bile').", C: "Tarihi çarşının korunması iki görüşte de konu değildir.", D: "Esnafın kazancı iki görüşün de ortak ilgisidir; ayrılık konusu değildir.", E: "Araç trafiğinin sınırlanması gerekliliği tartışılmaz; yalnız yaya bölgesinin etkisi tartışılır." } },
 "z2-turkce-020": { dayanak: "Dernek, 'ödev verilmezse öğrencilerin evde hiç ders çalışmayacağını' düşündüğü için karşı çıkıyor.", dogruNeden: "'Hiç ders çalışmayacak' sonucu, öğrencilerin ödev dışında kendiliğinden çalışma güdüsü taşımadığı varsayımına dayanır.",
   celdirici: { A: "Derneğin kaygısı başarı artışı değil, çalışmanın hiç olmamasıdır.", B: "Görüşle çelişir: dernek ödevi yararlı sayıyor.", C: "Denetim konusu dernek görüşünün dayanağı değildir.", D: "Ödevin okul saatlerinde yapılması tercihi görüşün dayanağı değildir." } },
 "z3-turkce-009": { dayanak: "'Bunun nedeni' ifadesi hemen önceki bir sonucu açıklamalıdır; III 'enerji harcamalarını önemli ölçüde artırır' der.", dogruNeden: "Yüzmenin buz üzerinde avlanmaya göre daha çok enerji gerektirmesi, III'teki enerji artışının nedenini verir.",
   celdirici: { A: "I'den sonra 'Bunun nedeni' bağlayacak bir sonuç bulunmaz (soğuktan korunma).", B: "II'deki yüzmek zorunda kalmanın nedeni buzların erimesidir; enerji nedeni bu bağı bozar.", D: "IV, beslenme süresinin kısalmasını anlatır; enerji nedeniyle bağ kurmaz.", E: "Cümle III'e açıkça bağlandığından parçanın dışında kalmaz." } },
};
let md = `# r05 · zor paragraf soruları: metin dayanağı ve çeldirici gerekçeleri\n\nHer soruda doğru şıkkın metin dayanağı ve dört çeldiricinin neden yanlış olduğu kaydedilmiştir. Bu gerekçeler benim okumamdır; bağımsız bir insan okuması henüz yapılmadı.\n\n`;
const json = [];
for (const q of zor) {
  const k = q.id.startsWith("z4-") ? yeniKayit[Number(q.id.slice(-3)) - 1] : eski[q.id];
  if (!k) throw new Error("kayıt yok " + q.id);
  const celd = k.celdirici, harfler = H.split("").filter((h, i) => i !== q.a);
  if (harfler.some(h => !celd[h]) || Object.keys(celd).length !== 4) throw new Error("çeldirici eksik " + q.id);
  json.push({ id: q.id, dogruHarf: H[q.a], dayanak: k.dayanak, dogruNeden: k.dogruNeden, celdirici: celd });
  md += `## ${q.id}\n**Metin:** ${q.p}\n\n**Soru:** ${q.q}\n\n${q.o.map((o, i) => `- ${H[i]}) ${o}${i === q.a ? " ✓" : ""}`).join("\n")}\n\n**Metin dayanağı:** ${k.dayanak}\n\n**Doğru şık (${H[q.a]}):** ${k.dogruNeden}\n\n**Çeldiriciler:**\n${harfler.map(h => `- ${h}: ${celd[h]}`).join("\n")}\n\n`;
}
fs.writeFileSync(new URL("./r05-paragraf-inceleme.md", import.meta.url), md);
fs.writeFileSync(new URL("../cikti/r05-paragraf-inceleme.json", import.meta.url), JSON.stringify(json, null, 1));
console.log("zor paragraf", zor.length, "kayıt", json.length);
