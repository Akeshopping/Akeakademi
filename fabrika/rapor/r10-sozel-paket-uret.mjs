// r10-sozel-paket-1…5.md: 42 sözel sorunun tamamı, 8–10 soruluk inceleme paketleri (paket 1 = ilk 10, paketler 2–5 = kalan 32, sekizer).
import fs from "node:fs";
import { E } from "./r10-sozel-ek-veri.mjs";
const oku = n => JSON.parse(fs.readFileSync(new URL(`../cikti/${n}.json`, import.meta.url), "utf8"));
const src = fs.readFileSync(new URL("./r09-sozel-paket-uret.mjs", import.meta.url), "utf8");
const B1 = new Function("return " + src.slice(src.indexOf("const B = {") + 10, src.indexOf("};\nconst ids") + 1))();
// kullanıcı kararları (r10): 012 ve 001 ORTA; 004 öğretmen kararı bekleyen zor adayı
B1["z2-turkce-012"].oneri = "ZOR → ORTA (indirildi, kullanıcı kararı)";
B1["z4-turkce-001"].oneri = "ZOR → ORTA (indirildi, kullanıcı kararı)";
B1["z4-turkce-004"].oneri = "ZOR ADAYI · ÖĞRETMEN KARARI BEKLİYOR";
const eskiZor = new Set(oku("r08-zor").map(q => q.id)), yeniZor = new Set(oku("r10-zor").map(q => q.id));
const hepsi = [...oku("r10-zor"), ...oku("r10-orta-banka")].filter(q => q.s !== "mat");
const inc = new Map(oku("r05-paragraf-inceleme").map(k => [k.id, k]));
const H = "ABCDE", ilk10 = Object.keys(B1), kalan = hepsi.map(q => q.id).filter(id => !ilk10.includes(id)).sort((a, b) => a.localeCompare(b, "tr", { numeric: true }));
if (hepsi.length !== 42 || kalan.length !== 32 || kalan.some(id => !E[id])) throw new Error("soru sayıları " + hepsi.length + " " + kalan.length);
const paketler = [ilk10, ...[0, 8, 16, 24].map(i => kalan.slice(i, i + 8))];
const metin = hepsi.filter(q => q.o.every(o => o.length > 10));
const tekUzun = q => { const u = q.o.map(o => o.length), m = Math.max(...u); return u[q.a] === m && u.filter(l => l === m).length === 1; };
const enUzun = metin.filter(tekUzun).length;
const konum = hepsi.reduce((m, q) => (m[H[q.a]] = (m[H[q.a]] || 0) + 1, m), {});
const genel = `**Bütün sözel sorular için genel bulgu (benim sayımım):** ${hepsi.length} sözel sorunun ${metin.length} tanesinde şıklar metin uzunluğunda ve doğru şık ${enUzun} tanesinde en uzun şıktır; bu, test tekniği bilen bir öğrencinin içeriği okumadan doğru şıkkı tahmin etmesine yol açabilir. Doğru şık konumu: ${Object.entries(konum).sort().map(([h, n]) => `${h}=${n}`).join(", ")} (E ve A fazla). Bu soruların çeldiricileri yeniden yazılmadı; öğretmen incelemesinde şık uzunluklarının dengelenmesi gerekebilir.\n\n`;
const unlem = "Hiçbir soru yayıma hazır DEĞİLDİR; hiçbiri D1'e ya da öğrenci bankasına aktarılmadı. Aşağıdaki gerekçeler benim (aynı modelin) okumamdır, bağımsız insan incelemesi yerine geçmez. Zor/orta etiketleri benim ölçütümdür, öğrenci verisine dayanmaz.";
paketler.forEach((ids, pi) => {
  let md = `# r10 · sözel soru inceleme paketi ${pi + 1}/5 (${ids.length} soru)\n\n${unlem}\n\n**Ölçüt (zor Paragraf):** öğrencinin metinde yazılı olmayan hangi ek çıkarımı yapmadan doğru şıkkı bulamayacağına somut bir cevap verilebilmeli; doğru şık metinden doğrudan ya da tek adımla alınıyorsa orta.\n\n${genel}## Özet\n| Soru | Önceki etiket | Şimdi | Karar | Doğru şık en uzun mu |\n|---|---|---|---|---|\n`;
  const kayit = id => hepsi.find(q => q.id === id);
  for (const id of ids) { const q = kayit(id), ek = B1[id] || E[id]; const kar = B1[id] ? B1[id].oneri : (E[id].duzelt ? "ORTA · şık biçimi düzeltilmeli" : "ORTA (değişmedi)"); const uz = tekUzun(q) ? "evet" : "hayır"; md += `| ${id} | ${eskiZor.has(id) ? "ZOR" : "ORTA"} | ${yeniZor.has(id) ? "ZOR" : "ORTA"} | ${kar} | ${uz} |\n`; }
  md += "\n";
  for (const id of ids) { const q = kayit(id), b1 = B1[id], e = E[id], k = inc.get(id) || b1 || {};
    const kar = b1 ? b1.oneri : (e.duzelt ? "ORTA · şık biçimi düzeltilmeli" : "ORTA (değişmedi)"), uz = q.o.map(o => o.length), enU = tekUzun(q);
    const dayan = b1 ? (k.dayanak + (k.dogruNeden ? " " + k.dogruNeden : "")) : e.dayan, ikinci = (b1 || e).ikinci, zorluk = (b1 || e).zorluk;
    const elenme = k.celdirici ? Object.entries(k.celdirici).map(([h, t]) => `- ${h}) ${t}`).join("\n") : `Açıklama metni (her şıkkın gerekçesi bu metinde): ${q.x}`;
    md += `---\n\n## ${id}\n\n**Etiket:** önceki ${eskiZor.has(id) ? "ZOR" : "ORTA"} → şimdi ${yeniZor.has(id) ? "ZOR" : "ORTA"} · ${kar}\n\n**Parça:** ${q.p || "(parça yok; soru kendi içinde)"}\n\n**Soru:** ${q.q}\n\n${q.o.map((o, i) => `${H[i]}) ${o}${i === q.a ? "  ✅ (işaretli cevap)" : ""}`).join("  \n")}\n\n**Doğru cevabın metindeki dayanağı:** ${dayan}\n\n**Diğer dört şık neden elendi:**\n${elenme}\n\n**Olası ikinci cevap:** ${ikinci}\n\n**Gerçek zorluk değerlendirmesi:** ${zorluk}\n\n**Şık uzunluğu:** doğru şık ${uz[q.a]} karakter, şık ortalaması ${Math.round(uz.reduce((a, c) => a + c, 0) / 5)}${enU ? " · doğru şık en uzun şık" : ""}\n\n**Durum:** İNSAN İNCELEMESİ BEKLİYOR · yayıma hazır DEĞİL\n\n**Öğretmen kararı:** ☐ yayıma uygun  ☐ düzeltilmeli  ☐ elenmeli  ·  Etiket: ☐ zor  ☐ orta · Not: ________\n\n`; }
  fs.writeFileSync(new URL(`./r10-sozel-paket-${pi + 1}.md`, import.meta.url), md);
});
console.log("yazıldı", paketler.map(p => p.length).join("+"), "= ", paketler.flat().length, "· doğru şık en uzun:", enUzun + "/" + metin.length);
