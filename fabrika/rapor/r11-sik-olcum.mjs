// r11: uzunluk ve biçim ipucu ölçümü. Yüzeysel (otomatik) ölçüdür; anlam ipuçlarını ölçemez, insan çözümünün yerini tutmaz.
// Kullanım: node rapor/r11-sik-olcum.mjs [json çıktı yolu]
import fs from "node:fs";
const oku = n => JSON.parse(fs.readFileSync(new URL(`../cikti/${n}.json`, import.meta.url), "utf8"));
const H = "ABCDE";
const ASIRI = /(?<![\p{L}])(hiç|hiçbir|hiçbiri|bütünüyle|hepsinin|hepsi|her zaman|her seferinde|daima|asla|mutlaka|tüm|tamamı|tamamen|bütün|yalnızca|sürekli|kesinlikle|ne düzeyde olursa olsun|hangi yolla)(?![\p{L}])/iu; // \b Türkçe harflerde (ç, ı…) çalışmaz; harf sınırı Unicode ile
export const ozellik = {
  "nokta ile bitiş": o => /[.!?]$/.test(o.trim()),
  "virgül veya noktalı virgül": o => /[,;]/.test(o),
  "tırnak işareti": o => /['"‘’“”]/.test(o),
  "rakam": o => /\d/.test(o),
  "aşırılık sözcüğü": o => ASIRI.test(o),
};
const kok = t => new Set(String(t).toLocaleLowerCase("tr").replace(/[^a-zçğıöşü ]/g, " ").split(/\s+/).filter(w => w.length > 3).map(w => w.slice(0, 5)));
export function ortusme(q) { const P = kok((q.p || "") + " " + q.q); return q.o.map(o => { const K = kok(o); let n = 0; for (const w of K) if (P.has(w)) n++; return K.size ? n / K.size : 0; }); }
// parçayla en uzun ardışık ortak sözcük dizisi (5 harflik köke göre)
const sozc = t => String(t).toLocaleLowerCase("tr").replace(/[^a-zçğıöşü ]/g, " ").split(/\s+/).filter(Boolean);
export function ortakDizi(parca, secenek) { const P = sozc(parca), O = sozc(secenek); let en = { n: 0, ifade: "" };
  for (let i = 0; i < P.length; i++) for (let j = 0; j < O.length; j++) { let k = 0; while (i + k < P.length && j + k < O.length && P[i + k].slice(0, 5) === O[j + k].slice(0, 5)) k++; if (k > en.n) en = { n: k, ifade: O.slice(j, j + k).join(" ") }; }
  return en; }
export function olc(q) {
  const u = q.o.map(o => o.length), dogru = u[q.a], diger = u.filter((_, i) => i !== q.a), ort = diger.reduce((a, c) => a + c, 0) / 4, m = Math.max(...u);
  const tekUzun = dogru === m && u.filter(l => l === m).length === 1;
  const oran = dogru / ort, belirgin = oran >= 1.3;
  const biçim = [];
  for (const [ad, f] of Object.entries(ozellik)) {
    const d = f(q.o[q.a]), ayniDeger = q.o.filter((o, i) => i !== q.a && f(o) === d).length;
    if (ad === "aşırılık sözcüğü") { if (!d && ayniDeger === 0) biçim.push("doğru şık ölçülü, dört yanlışın dördü aşırı sözcük içeriyor"); else if (!d && q.o.filter((o, i) => i !== q.a && f(o)).length >= 3) biçim.push("doğru şık ölçülü, yanlışların çoğu aşırı sözcük içeriyor"); else if (d && ayniDeger === 0) biçim.push("yalnız doğru şıkta aşırılık sözcüğü var"); }
    else if (ayniDeger === 0) biçim.push(`yalnız doğru şıkta ${d ? "" : "YOK: "}${ad}${d ? " var" : " (dört yanlışta var)"}`);
  }
  const ort2 = ortusme(q), mx = Math.max(...ort2), ortEnYuksek = ort2[q.a] === mx && ort2.filter(v => v === mx).length === 1;
  return { id: q.id, ortEnYuksek, ortusme: ort2.map(v => +v.toFixed(2)), uzunluklar: u, dogruHarf: H[q.a], dogru, ort: +ort.toFixed(1), oran: +oran.toFixed(2), tekUzun, belirgin, biçim, ipucuVar: tekUzun || belirgin || biçim.length > 0 };
}
if (process.argv[1] && process.argv[1].endsWith("r11-sik-olcum.mjs")) {
  const ESKI = n => [...oku(n + "-zor"), ...oku(n + "-orta-banka")].filter(q => q.s !== "mat");
  const r10 = ESKI("r10"), r11 = ESKI("r11"), SIRA = oku("r11-sozel-sik-8").map(q => q.id);
  const sekizOnce = SIRA.map(id => olc(r10.find(q => q.id === id))), sekizSonra = SIRA.map(id => olc(r11.find(q => q.id === id)));
  const metin = L => L.filter(r => r.dogru > 10 && r.uzunluklar.every(l => l > 10));
  const say = (L, f) => L.filter(f).length;
  const ozet = (L, ad) => `${ad}: ${L.length} soru · doğru şık tek başına en uzun ${say(L, r => r.tekUzun)} · oran ≥1,30 ${say(L, r => r.belirgin)} · biçim ipucu ${say(L, r => r.biçim.length)} · herhangi bir ipucu ${say(L, r => r.ipucuVar)}`;
  const out = [];
  out.push("# r11 · uzunluk/biçim ipucu ölçümü (8 soru)\n");
  out.push("Ölçüt: (1) doğru şık tek başına en uzun mu; (2) doğru şık uzunluğu / dört yanlışın ortalaması ≥ 1,30 mu; (3) biçim: nokta ile bitiş, virgül/noktalı virgül, tırnak, rakam, aşırılık sözcüğü özelliklerinden birinde doğru şık dört yanlıştan tek başına ayrılıyor mu (aşırılıkta: doğru şık ölçülüyken yanlışların en az üçü aşırı).\n");
  out.push("| Soru | Önce: uzunluklar (A–E) | Önce: doğru | Önce: oran | Önce: ipucu | Sonra: uzunluklar | Sonra: doğru | Sonra: oran | Sonra: ipucu |\n|---|---|---|---|---|---|---|---|---|");
  SIRA.forEach((id, i) => { const a = sekizOnce[i], b = sekizSonra[i]; const durum = r => (r.tekUzun ? "tek uzun " : "") + (r.belirgin ? "oran≥1,3 " : "") + (r.biçim.length ? "biçim " : "") || "yok"; out.push(`| ${id} | ${a.uzunluklar.join("/")} | ${a.dogruHarf} | ${a.oran} | ${durum(a).trim() || "yok"} | ${b.uzunluklar.join("/")} | ${b.dogruHarf} | ${b.oran} | ${durum(b).trim() || "yok"} |`); });
  out.push("");
  out.push("**" + ozet(sekizOnce, "8 soru · ÖNCE") + "**\n");
  out.push("**" + ozet(sekizSonra, "8 soru · SONRA") + "**\n");
  out.push("Biçim ipucu ayrıntısı (önce):\n" + sekizOnce.filter(r => r.biçim.length).map(r => `- ${r.id}: ${r.biçim.join("; ")}`).join("\n"));
  out.push("\nBiçim ipucu ayrıntısı (sonra):\n" + (sekizSonra.filter(r => r.biçim.length).map(r => `- ${r.id}: ${r.biçim.join("; ")}`).join("\n") || "- yok"));
  // 42 sözelin tamamı
  const t10 = r10.map(olc), t11 = r11.map(olc), kalan10 = t10.filter(r => !SIRA.includes(r.id)), kalan11 = t11.filter(r => !SIRA.includes(r.id));
  out.push(`\n**Metinle sözcük örtüşmesi en yüksek şık doğru şık mı (köke göre, ayrı ölçüt):** önce ${say(sekizOnce, r => r.ortEnYuksek)}/8, sonra ${say(sekizSonra, r => r.ortEnYuksek)}/8. Örtüşme (A–E), sonra: ` + SIRA.map((id, i) => `${id}: ${sekizSonra[i].ortusme.join("/")}`).join(" · "));
  out.push("\n## 42 sözel sorunun tamamı (kalan 34 soruya DOKUNULMADI)\n");
  out.push(`- r10 (önce): ${ozet(metin(t10), "metin şıklı")}`);
  out.push(`- r11 (sonra): ${ozet(metin(t11), "metin şıklı")}`);
  out.push(`- Dokunulmayan 34 soru (r10=r11): ${kalan10.length} soru · tek uzun ${say(kalan10, r => r.tekUzun)} · oran ≥1,30 ${say(kalan10, r => r.belirgin)} · biçim ipucu ${say(kalan10, r => r.biçim.length)} · herhangi bir ipucu ${say(kalan10, r => r.ipucuVar)}`);
  if (JSON.stringify(kalan10.map(r => r.uzunluklar)) !== JSON.stringify(kalan11.map(r => r.uzunluklar))) throw new Error("dokunulmayan sorularda değişiklik var");
  // basit tahmin simülasyonu: uzunluk tahmincisi
  const enUzunDogru = L => L.filter(q => { const u = q.o.map(o => o.length); return u.indexOf(Math.max(...u)) === q.a; }).length;
  const s10 = SIRA.map(id => r10.find(q => q.id === id)), s11 = SIRA.map(id => r11.find(q => q.id === id));
  out.push(`\n**'En uzun şıkkı seç' tahmincisi, 8 soruda:** önce ${enUzunDogru(s10)}/8, sonra ${enUzunDogru(s11)}/8 doğru (rastgele tahminin beklentisi 1,6/8).`);
  const konum = L => JSON.stringify(L.reduce((m, q) => (m[H[q.a]] = (m[H[q.a]] || 0) + 1, m), {}));
  out.push(`**Doğru şık konumu, 8 soruda:** önce ${konum(s10)}, sonra ${konum(s11)}. 42 sözelde: önce ${konum(r10)}, sonra ${konum(r11)}.`);
  out.push("\n## Sınırlar\n- Bu ölçüt yalnız yüzeyi (uzunluk ve biçim) ölçer. Anlam ipuçlarını (ör. yalnız doğru şıkkın metindeki sözcükleri yinelemesi) yakalamaz.\n- 'Sonra' sayıları benim yazdığım şıkların sonucudur; insan çözümü yapılmadan şıkların gerçekten ipucusuz olduğu söylenemez.\n- 8 soru küçük bir örnektir; oranlardan genel sonuç çıkarılmamalıdır.");
  const metinOut = out.join("\n") + "\n";
  fs.writeFileSync(new URL("./r11-sik-olcum.md", import.meta.url), metinOut);
  console.log(metinOut);
}
