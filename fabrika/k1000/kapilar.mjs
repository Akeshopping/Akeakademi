// K1000 · kalite kapıları. Kullanım: node fabrika/k1000/kapilar.mjs 1
// Kapı 1: kanonik şema (lib/soru-kanonik.js dogrulaSoru) + fabrika/dogrula.mjs
// Kapı 2: bağımsız hesap (kurucuda zorunlu; burada meta kaydı kontrol edilir)
// Kapı 3: metin + kurgu benzerliği (referans korpus: gömülü banka, statik banka, PR #47; ayrıca parti içi ve önceki partiler)
// Kapı 4: şık düzeyi denetimi (tek tek eleme gerekçesi var mı, cevap çözümde geçiyor mu)
// Kapı 5: dağılım raporu (tür, konu, doğru şık, zorluk aday, şık uzunluğu)
// Çıktı: partiler/pNNN.kapi.json, rapor/k1000/pNNN-rapor.md, kör inceleme + ayrı cevap anahtarı.
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const AD = path.dirname(fileURLToPath(import.meta.url));
const KOK = path.resolve(AD, "../..");
const no = String(process.argv[2] || "1").padStart(3, "0");
const parti = JSON.parse(fs.readFileSync(path.join(AD, `partiler/p${no}.json`), "utf8"));
const meta = JSON.parse(fs.readFileSync(path.join(AD, `partiler/p${no}.meta.json`), "utf8"));
const metaMap = Object.fromEntries(meta.map(m => [m.id, m]));
const { dogrulaSoru } = await import(pathToFileURL(path.join(KOK, "lib/soru-kanonik.js")).href);
const { DERSLER } = await import(pathToFileURL(path.join(KOK, "fabrika/lib.mjs")).href);
const sonuc = { parti: no, kapilar: {}, sorular: {} };
const durum = id => (sonuc.sorular[id] ||= { gecti: true, hatalar: [], uyarilar: [] });
const hata = (id, m) => { const d = durum(id); d.gecti = false; d.hatalar.push(m); };
const uyar = (id, m) => durum(id).uyarilar.push(m);
parti.forEach(q => durum(q.id));

// ---- Kapı 1: kanonik şema
let k1 = 0;
for (const q of parti) { const e = dogrulaSoru(q, DERSLER); if (e.length) { k1++; e.forEach(m => hata(q.id, "şema: " + m)); } }
let dogrulaCikti = "";
try { dogrulaCikti = execFileSync("node", [path.join(KOK, "fabrika/dogrula.mjs"), path.join(AD, `partiler/p${no}.json`)], { encoding: "utf8", cwd: KOK }); }
catch (e) { dogrulaCikti = (e.stdout || "") + (e.stderr || ""); parti.forEach(q => hata(q.id, "fabrika/dogrula.mjs hata verdi (ayrıntı raporda)")); }
for (const m of dogrulaCikti.matchAll(/^\s+(HATA|uyarı)\s+(\S+) · (.*)$/gm)) { if (m[2] === "-") continue; (m[1] === "HATA" ? hata : uyar)(m[2], "dogrula.mjs: " + m[3]); }
sonuc.kapilar.k1 = { sema_hata: k1, dogrula_cikti: dogrulaCikti.split("\n").slice(0, 2).join(" | ") };

// ---- Kapı 2: bağımsız hesap kaydı
for (const q of parti) { const m = metaMap[q.id]; if (!m) hata(q.id, "meta yok"); else if (m.tur === "sayisal" || m.tur === "mantik") { if (!m.bagimsizYontem) hata(q.id, "bağımsız yöntem kaydı yok"); } }
sonuc.kapilar.k2 = "Doğru cevap, kurucuda (yap.mjs) formül ve ikinci yöntemle hesaplanır; uyuşmazlıkta dosya üretilmez. Bu, öğretmen incelemesi DEĞİLDİR.";

// ---- Kapı 3: benzerlik
const MAT = "+\\-−×÷=<>≤≥√^/|()²³⁴⁵⁶⁷⁸⁹⁰¹₁₂";
const norm = s => String(s).toLocaleLowerCase("tr").replace(new RegExp(`([${MAT}])`, "g"), " $1 ").replace(new RegExp(`[^a-zçğıöşüâîû0-9${MAT} ]`, "g"), " ").replace(/\s+/g, " ").trim();
const iskelet = s => norm(s).replace(/\d+/g, "#");
const tri = s => { const w = s.split(" "); const k = new Set(); for (let i = 0; i + 2 < w.length; i++) k.add(w.slice(i, i + 3).join(" ")); if (!k.size) k.add(w.join(" ")); return k; };
const jac = (a, b) => { let n = 0; for (const x of a) if (b.has(x)) n++; return n / (a.size + b.size - n || 1); };
const ref = JSON.parse(fs.readFileSync(path.join(AD, "_referans.json"), "utf8"));
const onceki = []; for (let i = 1; i < +no; i++) { const f = path.join(AD, `partiler/p${String(i).padStart(3, "0")}.json`); if (fs.existsSync(f)) onceki.push(...JSON.parse(fs.readFileSync(f, "utf8")).map(q => ({ kaynak: "k1000-p" + i, id: q.id, s: q.s, q: q.q, p: q.p || "" }))); }
const havuz = [...ref, ...onceki].map(r => ({ ...r, g: tri(norm((r.p || "") + " " + r.q)), k: tri(iskelet((r.p || "") + " " + r.q)) }));
const benzerlik = [];
const ic = parti.map(q => ({ id: q.id, g: tri(norm(q.q)), k: tri(iskelet(q.q)) }));
for (let i = 0; i < parti.length; i++) {
  const q = parti[i], g = ic[i].g, k = ic[i].k; let en = { sk: 0, ref: "-", tur: "-" };
  // küme boyutu < 8 olan (çok kısa) metinlerde iskelet ölçüsü güvenilmez; yalnız metin ölçüsü kullanılır
  for (const r of havuz) { if (r.s !== q.s) continue; const m = jac(g, r.g), sk = (k.size >= 8 && r.k.size >= 8) ? jac(k, r.k) : 0; const v = Math.max(m, sk); if (v > en.sk) en = { sk: v, ref: r.id || r.kaynak, tur: m >= sk ? "metin" : "kurgu-iskelet", kaynak: r.kaynak, refMetin: String(r.q).slice(0, 140) }; }
  for (let j = 0; j < parti.length; j++) { if (j === i) continue; const m = jac(g, ic[j].g), sk = (k.size >= 8 && ic[j].k.size >= 8) ? jac(k, ic[j].k) : 0; const v = Math.max(m, sk); if (v > en.sk) en = { sk: v, refMetin: parti[j].q.slice(0, 140), ref: parti[j].id, tur: (m >= sk ? "metin" : "kurgu-iskelet") + " (parti içi)", kaynak: "parti" }; }
  benzerlik.push({ id: q.id, ...en });
  if (en.sk >= 0.6) hata(q.id, `benzerlik ${en.sk.toFixed(2)} (${en.tur}) → ${en.ref} «${en.refMetin}»`);
  else if (en.sk >= 0.35) uyar(q.id, `benzerlik ${en.sk.toFixed(2)} (${en.tur}) → ${en.ref} «${en.refMetin}»`);
}
sonuc.kapilar.k3 = { referans_boyutu: havuz.length, kaynaklar: havuz.reduce((m, r) => ((m[r.kaynak.split(":")[0]] = (m[r.kaynak.split(":")[0]] || 0) + 1), m), {}), esik: "≥0,60 hata, ≥0,35 uyarı (3'lü sözcük kümesi Jaccard; ikinci ölçü sayıları # yapan kurgu iskeleti)" };

// ---- Kapı 4: şık düzeyi
for (const q of parti) {
  const harf = "ABCDE";
  const yanlisSayisi = harf.split("").filter((h, i) => i !== q.a && new RegExp(`(^|\\s)${h}\\) `).test(q.x.split("Eleme:")[1] || "")).length;
  if (!q.x.includes("Eleme:")) hata(q.id, "açıklamada 'Eleme' bölümü yok");
  else if (yanlisSayisi !== 4) hata(q.id, `eleme gerekçesi ${yanlisSayisi}/4 yanlış şık için var`);
  if (!q.x.includes(`Doğru cevap ${harf[q.a]}) ${q.o[q.a]}`)) hata(q.id, "açıklamadaki doğru şık a ile uyuşmuyor");
  if (/(hepsi|hiçbiri)/i.test(q.o.join(" "))) hata(q.id, "yasak şık");
}
// ---- Kapı 5: dağılım
const say = (f) => parti.reduce((m, q) => ((m[f(q)] = (m[f(q)] || 0) + 1), m), {});
const konum = say(q => "ABCDE"[q.a]), zor = say(q => q.d), konu = say(q => q.s + " · " + q.t), tur = say(q => metaMap[q.id].tur);
let enUzunDogru = 0, ortFark = 0;
for (const q of parti) { const L = q.o.map(x => x.length), mx = Math.max(...L); if (L[q.a] === mx && L.filter(l => l === mx).length === 1) enUzunDogru++; ortFark += L[q.a] - L.filter((_, i) => i !== q.a).reduce((a, b) => a + b, 0) / 4; }
const gecen = parti.filter(q => sonuc.sorular[q.id].gecti), elenen = parti.filter(q => !sonuc.sorular[q.id].gecti);
sonuc.ozet = { uretilen: parti.length, kontrolleri_gecen: gecen.length, elenen: elenen.length, ogretmen_incelemesi_bekleyen: gecen.length, yayina_hazir: 0, konum, zorluk_aday: zor, tur, en_uzun_tek_dogru: enUzunDogru, dogru_sik_ort_uzunluk_farki: +(ortFark / parti.length).toFixed(2) };
fs.writeFileSync(path.join(AD, `partiler/p${no}.kapi.json`), JSON.stringify({ ...sonuc, benzerlik }, null, 1));

// ---- Raporlar ve kör paket
const RD = path.join(KOK, "fabrika/rapor/k1000"); fs.mkdirSync(RD, { recursive: true });
const sirali = [...parti].sort((a, b) => a.id.localeCompare(b.id));
let rap = `# K1000 · Parti ${no} raporu\n\n**Durum: TASLAK. Hiçbir soru "yayına hazır" değildir; öğretmen/ekip kararı bekler.**\n\n## Envanter\n| Üretilen | Kontrolleri geçen | Elenen | Öğretmen incelemesi bekleyen | Yayına hazır |\n|---:|---:|---:|---:|---:|\n| ${parti.length} | ${gecen.length} | ${elenen.length} | ${gecen.length} | 0 |\n\n## Kapılar\n- K1 şema/doğrulayıcı: ${k1} şema hatası; ${sonuc.kapilar.k1.dogrula_cikti}\n- K2: ${sonuc.kapilar.k2}\n- K3: referans ${havuz.length} soru (${JSON.stringify(sonuc.kapilar.k3.kaynaklar)}); ${sonuc.kapilar.k3.esik}\n- K4: şık başına eleme gerekçesi ve cevap-çözüm tutarlılığı\n- K5: aşağıdaki dağılımlar\n\n## Dağılım\n- Doğru şık konumu: ${JSON.stringify(konum)}\n- Zorluk (ADAY; 1/2/3): ${zor[1] || 0}/${zor[2] || 0}/${zor[3] || 0}\n- Soru türü: ${JSON.stringify(tur)}\n- Doğru şık tek başına en uzun olan soru sayısı: ${enUzunDogru}/${parti.length}; doğru şık uzunluğu − diğer şık ortalaması (karakter): ${(ortFark / parti.length).toFixed(2)}\n- Konular: ${Object.entries(konu).map(([k, n]) => `${k} (${n})`).join("; ")}\n\n## Benzerlik (en yüksek 8)\n| Soru | Skor | Tür | En yakın |\n|---|---:|---|---|\n` + [...benzerlik].sort((a, b) => b.sk - a.sk).slice(0, 8).map(b => `| ${b.id} | ${b.sk.toFixed(2)} | ${b.tur} | ${b.ref} |`).join("\n") + `\n\n## Şüpheli / uyarılı sorular\n`;
const supheli = parti.filter(q => sonuc.sorular[q.id].uyarilar.length || sonuc.sorular[q.id].hatalar.length);
rap += supheli.length ? supheli.map(q => `- **${q.id}**: ${[...sonuc.sorular[q.id].hatalar.map(h => "HATA " + h), ...sonuc.sorular[q.id].uyarilar].join(" | ")}`).join("\n") : "- Otomatik kapılarda uyarı çıkmadı. Bu, soruların kusursuz olduğu anlamına gelmez; yalnız bu kapıların bulduğu sorun yoktur.";
rap += `\n\n## Zorluk aday gerekçeleri\n| ID | Aday | Gerekçe |\n|---|---:|---|\n` + sirali.map(q => `| ${q.id} | ${q.d} | ${metaMap[q.id].zorlukGerekce} |`).join("\n") + `\n\n## Sınırlar\n- Bağımsız hesap kodla yapılmıştır; bu insan/öğretmen incelemesi değildir.\n- Mantık sorusu (${parti.filter(q => metaMap[q.id].tur === "mantik").map(q => q.id).join(", ") || "yok"}) kodla tüm atamalar taranarak doğrulanmıştır.\n- Konu başlıkları güncel müfredatla doğrulanmamıştır.\n- Zorluk etiketleri aday; pilot veri ve öğretmen kararı olmadan geçerli değildir.\n`;
fs.writeFileSync(path.join(RD, `p${no}-rapor.md`), rap);
const harfler = "ABCDE";
let kor = `# K1000 · Parti ${no} · KÖR İNCELEME PAKETİ\n\nBu dosyada cevap ve çözüm YOKTUR. İnceleyen öğretmen her soruyu çözüp kendi cevabını yazar, ardından ayrı cevap anahtarı ile karşılaştırılır.\n\nHer soru için: kendi cevabınız ____ · tek doğru cevap var mı (E/H) ____ · soru kökü açık mı (E/H) ____ · çeldirici sorunlu mu (şık harfi) ____ · notunuz ____\n\n`;
sirali.forEach((q, i) => { kor += `### ${i + 1}. [${q.id}]\n${q.p ? q.p + "\n\n" : ""}${q.q}\n\n` + q.o.map((o, j) => `${harfler[j]}) ${o}`).join("\n") + "\n\n"; });
fs.writeFileSync(path.join(RD, `p${no}-kor-inceleme.md`), kor);
let key = `# K1000 · Parti ${no} · CEVAP ANAHTARI (öğretmen kör incelemeyi bitirmeden açılmaz)\n\n| # | ID | Doğru | Aday zorluk | Beceri |\n|---:|---|---|---:|---|\n` + sirali.map((q, i) => `| ${i + 1} | ${q.id} | ${harfler[q.a]} | ${q.d} | ${metaMap[q.id].beceri} |`).join("\n") + `\n\n## Çözümler ve eleme gerekçeleri\n\n` + sirali.map((q, i) => `**${i + 1}. ${q.id}** — ${q.x}\n`).join("\n");
fs.writeFileSync(path.join(RD, `p${no}-cevap-anahtari.md`), key);
console.log(`Parti ${no}: üretilen ${parti.length}, geçen ${gecen.length}, elenen ${elenen.length}`);
console.log("konum", JSON.stringify(konum), "zorluk", JSON.stringify(zor), "en uzun tek doğru", enUzunDogru);
console.log(`uyarı/hata olan soru: ${supheli.length}`);
supheli.forEach(q => console.log(" ", q.id, [...sonuc.sorular[q.id].hatalar, ...sonuc.sorular[q.id].uyarilar].join(" | ")));
process.exit(elenen.length ? 1 : 0);
