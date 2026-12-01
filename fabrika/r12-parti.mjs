// r12+ : kalan 34 sözel sorunun partileri. Kullanım: node r12-parti.mjs <parti no>   (parti 1 → girdi r11-*, çıktı r12-*)
// Girdi dosyaları DEĞİŞTİRİLMEZ. Parça (p), soru kökü (q), etiket (d) ve sınıflama aynı kalır; yalnız seçilen sorularda o/a/x değişir.
// Çıktılar: cikti/r<N>-{zor,orta-banka,disarida,tum-sorular}.json, cikti/r<N>-sozel-parti-<b>.json,
//           rapor/r<N>-parti-<b>-rapor.md (anlam / ikinci cevap / yüzey ipuçları AYRI bölümler), -kor-inceleme.md (kör), -kor-anahtar.md (ayrı).
import fs from "node:fs";
import * as Y from "./yazim/r12-sozel-sik.mjs";
import { olc, ortakDizi, ortusme, ozellik } from "./rapor/r11-sik-olcum.mjs";
const b = Number(process.argv[2] || 1), GIR = 10 + b, CIK = 11 + b;
const S = Y[`S${b}`], YEN = Y[`YENILEME${b}`] || [], TIP = Object.assign({}, ...Object.keys(Y).filter(k => /^TIP/.test(k)).sort().map(k => Y[k])), DEG = Y[`DEG${b}`] || {}, SIRA = Y[`SIRA${b}`];
if (!S || !SIRA) throw new Error("parti tanımı yok: " + b);
const { harfle, H } = Y;
const yol = n => new URL(`./cikti/${n}.json`, import.meta.url);
const oku = n => JSON.parse(fs.readFileSync(yol(n), "utf8"));
const yaz = (n, t) => fs.writeFileSync(new URL(`./rapor/${n}`, import.meta.url), t);
export function yeniSoru(q, s) {
  const o = new Array(5).fill(null); o[s.konum] = s.dogru;
  let k = 0; for (let i = 0; i < 5; i++) if (i !== s.konum) o[i] = s.yanlis[k++][0];
  const cel = []; k = 0; for (let i = 0; i < 5; i++) if (i !== s.konum) cel.push(`${H[i]} — ${s.yanlis[k++][1]}`);
  return { ...q, ...(s.parca ? { p: s.parca } : {}), o, a: s.konum, x: harfle(`Metin dayanağı: ${s.dayanak} Doğru şık (${H[s.konum]}): ${s.dogruNeden} Çeldiriciler: ${cel.join(" ")}`, s.konum) };
}
const degistir = L => L.map(q => S[q.id] ? yeniSoru(q, S[q.id]) : q);
const girZor = oku(`r${GIR}-zor`), girOrta = oku(`r${GIR}-orta-banka`), girDis = oku(`r${GIR}-disarida`), girTum = oku(`r${GIR}-tum-sorular`);
const zor = degistir(girZor), orta = degistir(girOrta), dis = degistir(girDis), tum = degistir(girTum);
const bul = new Set([...zor, ...orta, ...dis].map(q => q.id));
for (const id of SIRA) if (!bul.has(id)) throw new Error("soru bulunamadı: " + id);
const dosyaYaz = (n, L) => fs.writeFileSync(yol(n), JSON.stringify(L, null, 1));
dosyaYaz(`r${CIK}-zor`, zor); dosyaYaz(`r${CIK}-orta-banka`, orta); dosyaYaz(`r${CIK}-disarida`, dis); dosyaYaz(`r${CIK}-tum-sorular`, tum);
dosyaYaz(`r${CIK}-sozel-parti-${b}`, SIRA.map(id => tum.find(q => q.id === id)));

// ---------- raporlar ----------
const eski = new Map([...girZor, ...girOrta].map(q => [q.id, q])), yeni = new Map([...zor, ...orta].map(q => [q.id, q]));
const zorId = new Set(zor.map(q => q.id)), etiket = id => zorId.has(id) ? "ZOR" : "ORTA";
const bilgi = id => S[id] || DEG[id];
const degisti = id => !!S[id];
const sik = (q, isaret) => q.o.map((o, i) => `${H[i]}) ${o}${isaret && i === q.a ? "  ✅" : ""} _(${o.length})_`).join("  \n");
const sikKor = q => q.o.map((o, i) => `${H[i]}) ${o}`).join("  \n");
const seviye = id => { const m = /^(Düşük–orta|Düşük|Orta|Yüksek)/.exec(bilgi(id).ikinci); return m ? m[1].toLocaleLowerCase("tr") : "belirsiz"; };
const sorunlar = [];
const ASIRI = ozellik["aşırılık sözcüğü"];
const asiriSay = q => `${ASIRI(q.o[q.a]) ? 1 : 0}/${q.o.filter((o, i) => i !== q.a && ASIRI(o)).length}`;
const tekrarSatir = id => { const q = yeni.get(id), t = bilgi(id).tekrar, o = ortusme(q), sira = [...o].sort((x, y) => y - x).indexOf(o[q.a]) + 1, od = ortakDizi(q.p, q.o[q.a]), yanMax = Math.max(...q.o.map((x, i) => i === q.a ? 0 : ortakDizi(q.p, x).n));
  if (!t) sorunlar.push(id + ": tekrar sınıflaması yok");
  return { t, oto: `doğru şıkkın sözcük köklerinin %${Math.round(o[q.a] * 100)}'i parçada geçiyor (5 şık arasında ${sira}. sırada); parçayla en uzun ardışık ortak dizi ${od.n} sözcük${od.n >= 2 ? ` ("${od.ifade}")` : ""}, yanlış şıklarda en çok ${yanMax}` }; };
const OA = SIRA.map(id => olc(eski.get(id))), OB = SIRA.map(id => olc(yeni.get(id)));
const say = (L, f) => L.filter(f).length;
const enKisa = (q, r) => { const m = Math.min(...r.uzunluklar); return r.uzunluklar[q.a] === m && r.uzunluklar.filter(l => l === m).length === 1 && q.o.every(o => /[a-zçğıöşü]{3}/i.test(o)); };
const konumDeg = id => { const a = eski.get(id), c = yeni.get(id); return a.a !== c.a ? `${H[a.a]} → ${H[c.a]}` : `${H[c.a]} (değişmedi)`; };

let md = `# r${CIK} · parti ${b} · kalan sözel sorulardan ${SIRA.length}'i (${SIRA[0]} … ${SIRA[SIRA.length - 1]})

Durum: **İNSAN İNCELEMESİ BEKLİYOR.** Hiçbir soru yayıma hazır değil; D1'e aktarılmadı, öğrenciye yayımlanmadı; PR #47 taslak. r${GIR} dosyaları değişmedi; \`cikti/r${CIK}-*.json\` yalnız bu partide değişen soruların şıklarını, cevap konumunu ve açıklamasını farklı üretir. Etiketler (zor/orta) **değişmedi**.

**Bu partinin üç ayrı sorusu ve üç ayrı bölümü var:** (1) ANLAM: soru doğru ve tek cevaplı mı, çeldiriciler makul mü; (2) İKİNCİ CEVAP: parçaya göre doğru sayılabilecek başka bir şık var mı; (3) YÜZEY İPUÇLARI: uzunluk, biçim, aşırı sözcük, metni birebir tekrar, konum. Yüzey ölçümünün iyi çıkması anlam ya da ikinci cevap hakkında bir şey söylemez.

**Sınırlar:** Yazan ve ölçen aynı modeldir (ben). Yeni ya da değişen şıkları kimse kör çözmedi; "ikinci cevap yok" ve "anlam sağlam" değerlendirmeleri benim okumamdır, bağımsız doğrulama değildir. Şık uzunluklarını eşitlemek kalite kanıtı değildir. Otomatik doğrulayıcıların ve testlerin geçmesi editör onayı değildir.

## 1. ANLAM incelemesi
| Soru | Etiket | Doğru şık | Şık değişti mi | Anlam değerlendirmesi |
|---|---|---|---|---|
${SIRA.map(id => `| ${id} | ${etiket(id)} | ${H[yeni.get(id).a]} | ${degisti(id) ? "evet" : "hayır"} | ${harfle(bilgi(id).anlam, yeni.get(id).a)} |`).join("\n")}

## 2. İKİNCİ CEVAP değerlendirmesi
| Soru | Risk | Değerlendirme |
|---|---|---|
${SIRA.map(id => `| ${id} | ${seviye(id)} | ${harfle(bilgi(id).ikinci, yeni.get(id).a)} |`).join("\n")}

Risk düzeyi benim değerlendirmemdir. "Düşük" bile olsa ikinci cevabı yalnız insan kör çözümü sınar.

## 3. YÜZEY İPUÇLARI (otomatik ölçüm, yalnız biçim)
| Soru | Doğru şık konumu | Uzunluk önce: doğru / yanlış ort. (oran) | Uzunluk sonra | Doğru tek başına en uzun (önce → sonra) | Biçim ipucu (sonra) | Aşırı sözcüklü şık, doğru/yanlış (önce → sonra) |
|---|---|---|---|---|---|---|
${SIRA.map((id, i) => { const a = eski.get(id), c = yeni.get(id), oa = OA[i], ob = OB[i]; return `| ${id} | ${konumDeg(id)} | ${oa.uzunluklar[a.a]} / ${oa.ort} (${oa.oran}) | ${ob.uzunluklar[c.a]} / ${ob.ort} (${ob.oran}) | ${oa.tekUzun ? "evet" : "hayır"} → ${ob.tekUzun ? "evet" : "hayır"} | ${ob.biçim.length ? ob.biçim.join("; ") : "yok"} | ${asiriSay(a)} → ${asiriSay(c)} |`; }).join("\n")}

**Parti özeti (${SIRA.length} soru):** doğru şık tek başına en kısa (ters ipucu): **${say(OA, (r, i) => enKisa(eski.get(SIRA[i]), r))} → ${say(OB, (r, i) => enKisa(yeni.get(SIRA[i]), r))}**; doğru şık tek başına en uzun: **${say(OA, r => r.tekUzun)} → ${say(OB, r => r.tekUzun)}**; oran ≥ 1,30: **${say(OA, r => r.belirgin)} → ${say(OB, r => r.belirgin)}**; biçim ipucu: **${say(OA, r => r.biçim.length)} → ${say(OB, r => r.biçim.length)}**; metinle sözcük örtüşmesi en yüksek şıkkın doğru şık olduğu soru: **${say(OA, r => r.ortEnYuksek)} → ${say(OB, r => r.ortEnYuksek)}** (örtüşme ipucu doğru şık metinden çıkarıldığı için kısmen doğaldır, giderilmedi).
Ölçüm yazımı etkiledi: yazarken bu ölçütlere bakıldı; "ipucu kalmadı" ile "iyi çeldirici" aynı şey değildir.

### Metni birebir tekrar (doğru şık parçadan ne kadar doğrudan alınıyor)
| Soru | Sınıf | Not | Otomatik ölçü (yüzeysel) |
|---|---|---|---|
${SIRA.map(id => { const r = tekrarSatir(id); return `| ${id} | ${r.t.tur} | ${harfle(r.t.not, yeni.get(id).a)} | ${r.oto} |`; }).join("\n")}

Otomatik ölçü yeniden ifadeyi yakalamaz; sınıflama elle yapıldı. DOĞRUDAN TEKRAR ve YENİDEN İFADE sınıfındaki sorularda doğru şık metin eşleştirmesiyle de bulunabilir.

## 4. ÇEŞİTLİLİK (soru tipi / kurgu tekrarı)
${(() => { const tum = Object.keys(TIP); const kes = tum.slice(0, tum.indexOf(SIRA[SIRA.length - 1]) + 1); const aileSay = {}; for (const id of kes) (aileSay[TIP[id].aile] = aileSay[TIP[id].aile] || []).push(id); const satir = SIRA.filter(id => TIP[id]).map(id => { const ayni = aileSay[TIP[id].aile].filter(x => x !== id); return `| ${id} | ${TIP[id].aile} | ${TIP[id].kurgu} | ${ayni.length ? "⚠ TEKRAR: " + ayni.join(", ") : "—"} |`; }); const tekrar = Object.entries(aileSay).filter(([, L]) => L.length > 1 && L.some(x => SIRA.includes(x))).map(([a, L]) => `- **${a}**: ${L.join(", ")} (${L.length} soru${L.filter(x => SIRA.includes(x)).length > 1 ? "; bunlardan " + L.filter(x => SIRA.includes(x)).length + " tanesi bu partide" : ""})`); return `Aile = sorunun dayandığı kurgu. Aynı ailedeki sorular birbirinin benzeridir; tabloda bu partiye kadar yazılan sözel sorular (r12–r${CIK}) birlikte sayılır (r11'in 8 sorusu ve henüz işlenmeyen sorular bu tabloda yok).\n\n| Soru | Aile | Kurgu | Aynı ailede başka soru |\n|---|---|---|---|\n${satir.join("\n")}\n\n**İşaretlenen tekrarlar:**\n${tekrar.length ? tekrar.join("\n") : "- yok"}\n\nBu tekrarlar için soru değiştirilmedi; hangisinin tutulacağı ya da başka bir tiple değiştirileceği öğretmen kararıdır.`; })()}

## Soru soru ayrıntı
`;
SIRA.forEach((id, i) => {
  const s = bilgi(id), a = eski.get(id), c = yeni.get(id); let k = 0;
  if (degisti(id)) { for (let x = 0; x < 5; x++) if (x !== c.a && !c.x.includes(`${H[x]} — `)) sorunlar.push(id + ": x'te " + H[x] + " yok"); if (!c.x.includes(`Doğru şık (${H[c.a]})`)) sorunlar.push(id + ": x'te doğru harf yok"); }
  md += `---\n\n### ${i + 1}. ${id} · ${etiket(id)} · ${degisti(id) ? "şıklar yeniden yazıldı" : "şıklar değişmedi"}\n\n**Parça:** ${c.p}\n\n**Soru:** ${c.q}\n\n${degisti(id) ? `**ÖNCE** (işaretli cevap ${H[a.a]}):  \n${sik(a, true)}\n\n**SONRA** (işaretli cevap ${H[c.a]}):  \n${sik(c, true)}\n\n**Dört yanlış neden elendi (SONRA):**\n${[0, 1, 2, 3, 4].filter(x => x !== c.a).map(x => `- ${H[x]}) ${harfle(s.yanlis[k++][1], c.a)}`).join("\n")}\n\n` : `**Şıklar (değişmedi, işaretli cevap ${H[c.a]}):**  \n${sik(c, true)}\n\n`}**Ne değişti / neden değişmedi:** ${harfle(s.degisiklik, c.a)}\n\n**Öğretmen kararı:** ☐ yayıma uygun  ☐ düzeltilmeli  ☐ elenmeli · Not: ________\n\n`;
});
md += `---\n\n## Notlar\n- Kalan sözel sorular (sonraki partiler) bu partide değişmedi; onlarda ipuçları aynen sürüyor.\n- r11'deki K4, K7, K8 için bağımsız kör çözüm hâlâ bekliyor; ekibin anahtarı gördükten sonraki incelemesi kör çözüm olarak kaydedilmedi.\n`;
yaz(`r${CIK}-parti-${b}-rapor.md`, md);

const PERM = [3, 0, 6, 2, 5, 1, 7, 4].filter(i => i < SIRA.length);
const kor = PERM.map(i => SIRA[i]);
let kd = `# r${CIK} · parti ${b} · kör inceleme (${kor.length} soru)\n\n**Önce bu dosyayı çözün; anahtarı (\`r${CIK}-parti-${b}-kor-anahtar.md\`) çözdükten sonra açın.** Bu dosyada cevap, açıklama ve zorluk etiketi yoktur.\n\nHer soru için: cevabınızı işaretleyin; eminliğinizi yazın; doğru olabilecek ikinci bir şık varsa belirtin; şıkların uzunluğu ya da biçimi yüzünden metne bakmadan bir şık seçtiyseniz not edin.\n\n`;
kor.forEach((id, i) => { const q = yeni.get(id); kd += `---\n\n### K${i + 1}\n\n**Parça:** ${q.p}\n\n**Soru:** ${q.q}\n\n${sikKor(q)}\n\n**Cevabınız:** ☐A ☐B ☐C ☐D ☐E   **Eminlik:** ☐düşük ☐orta ☐yüksek\n**Başka doğru olabilecek şık var mı (hangisi, neden):** ________\n**Metne bakmadan, şıkların biçimi/uzunluğu yüzünden seçtiniz mi:** ☐evet ☐hayır ________\n**Şıklarda eksik, hatalı ya da kafa karıştıran bir şey var mı:** ________\n\n`; });
yaz(`r${CIK}-parti-${b}-kor-inceleme.md`, kd);
let ak = `# r${CIK} · parti ${b} · kör inceleme ANAHTARI\n\n**Kör dosyayı çözmeden açmayın.** K numarası, kör dosyadaki sırayı gösterir.\n\n| K | Soru | Doğru şık | Etiket | Şıklar değişti mi |\n|---|---|---|---|---|\n${kor.map((id, i) => `| K${i + 1} | ${id} | ${H[yeni.get(id).a]} | ${etiket(id)} | ${degisti(id) ? "evet" : "hayır"} |`).join("\n")}\n\n`;
kor.forEach((id, i) => { const q = yeni.get(id), s = bilgi(id); let k = 0; ak += `---\n\n### K${i + 1} · ${id} · doğru şık ${H[q.a]}\n\n**Doğru cevap:** ${H[q.a]}) ${q.o[q.a]}\n\n${degisti(id) ? `**Gerekçe:** ${harfle(s.dogruNeden, q.a)} Metin dayanağı: ${s.dayanak}\n\n**Yanlışlar neden elendi:**\n${[0, 1, 2, 3, 4].filter(x => x !== q.a).map(x => `- ${H[x]}) ${harfle(s.yanlis[k++][1], q.a)}`).join("\n")}\n\n` : `**Gerekçe (r${GIR} açıklaması, değişmedi):** ${q.x}\n\n`}**Olası ikinci cevap:** ${harfle(s.ikinci, q.a)}\n\n**Doğru şık metni parçadan doğrudan alıyor mu:** ${s.tekrar.tur}. ${harfle(s.tekrar.not, q.a)}\n\n`; });
yaz(`r${CIK}-parti-${b}-kor-anahtar.md`, ak);
if (YEN.length) {
  const yk = [2, 0, 1, 3, 4, 5, 6, 7].filter(i => i < YEN.length).map(i => YEN[i]);
  let kd2 = `# r${CIK} · parti ${b} · DÜZELTME turu · kör inceleme (${yk.length} soru)\n\n**Önce bu dosyayı çözün; anahtarı (\`r${CIK}-parti-${b}-duzeltme-kor-anahtar.md\`) çözdükten sonra açın.** Cevap, açıklama ve etiket yoktur. Bu üç soru parti ${b} kör çözümündeki bulgulara göre düzeltildi; **yeni bir kör çözüm gerekir** (önceki çözümler bu sürümler için geçerli değildir).\n\n`;
  yk.forEach((id, i) => { const q = yeni.get(id); kd2 += `---\n\n### K${i + 1}\n\n**Parça:** ${q.p}\n\n**Soru:** ${q.q}\n\n${sikKor(q)}\n\n**Cevabınız:** ☐A ☐B ☐C ☐D ☐E   **Eminlik:** ☐düşük ☐orta ☐yüksek\n**Başka doğru olabilecek şık var mı (hangisi, neden):** ________\n**Metne bakmadan, şıkların biçimi/uzunluğu yüzünden seçtiniz mi:** ☐evet ☐hayır ________\n**Şıklarda eksik, hatalı ya da kafa karıştıran bir şey var mı:** ________\n\n`; });
  yaz(`r${CIK}-parti-${b}-duzeltme-kor-inceleme.md`, kd2);
  let ak2 = `# r${CIK} · parti ${b} · DÜZELTME turu · ANAHTAR + ikinci cevap denetimi\n\n**Kör dosyayı çözmeden açmayın.**\n\n| K | Soru | Doğru şık | Etiket |\n|---|---|---|---|\n${yk.map((id, i) => `| K${i + 1} | ${id} | ${H[yeni.get(id).a]} | ${etiket(id)} |`).join("\n")}\n\n`;
  yk.forEach((id, i) => { const q = yeni.get(id), s = bilgi(id); let k = 0; ak2 += `---\n\n### K${i + 1} · ${id} · doğru şık ${H[q.a]}\n\n**Doğru cevap:** ${H[q.a]}) ${q.o[q.a]}\n\n**Gerekçe:** ${harfle(s.dogruNeden, q.a)} Metin dayanağı: ${s.dayanak}\n\n**Yanlışlar neden elendi:**\n${[0, 1, 2, 3, 4].filter(x => x !== q.a).map(x => `- ${H[x]}) ${harfle(s.yanlis[k++][1], q.a)}`).join("\n")}\n\n**İkinci cevap denetimi (şık şık):**\n${(s.ikinciDenetim || []).map(m => "- " + harfle(m, q.a)).join("\n")}\n\n**Genel değerlendirme:** ${harfle(s.ikinci, q.a)}\n\n**Bu turda ne değişti:** ${harfle(s.degisiklik, q.a)}\n\n`; if (!s.ikinciDenetim || s.ikinciDenetim.length !== 4) sorunlar.push(id + ": ikinciDenetim 4 satır değil"); });
  ak2 += `---\n\n**Sınır:** İkinci cevap denetimi benim okumamdır; düzeltilmiş sürümleri henüz kimse kör çözmedi.\n`;
  yaz(`r${CIK}-parti-${b}-duzeltme-kor-anahtar.md`, ak2);
}
if (sorunlar.length) { console.log("HATA:", sorunlar.join("; ")); process.exit(1); }
const dag = L => JSON.stringify(L.reduce((m, q) => (m[H[q.a]] = (m[H[q.a]] || 0) + 1, m), {}));
console.log(`parti ${b}: ${SIRA.length} soru (${Object.keys(S).length} değişti, ${SIRA.length - Object.keys(S).length} aynı) · ZOR ${zor.length} ORTA ${orta.length} DIŞARIDA ${dis.length} TOPLAM ${tum.length}`);
console.log("sözel konum dağılımı (42):", dag([...zor, ...orta].filter(q => q.s !== "mat")));
console.log("tek uzun", say(OA, r => r.tekUzun), "→", say(OB, r => r.tekUzun), "· oran≥1,30", say(OA, r => r.belirgin), "→", say(OB, r => r.belirgin), "· biçim", say(OA, r => r.biçim.length), "→", say(OB, r => r.biçim.length));
SIRA.forEach((id, i) => console.log(id, "ABCDE"[yeni.get(id).a], OB[i].uzunluklar.join("/"), "oran", OB[i].oran, OB[i].tekUzun ? "TEK-UZUN" : "", OB[i].belirgin ? "ORAN" : "", OB[i].biçim.join("; ")));
