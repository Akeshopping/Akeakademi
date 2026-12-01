// r17 öneri denetimi. Kullanım: node r17-oneri-denetim.mjs  (R17_DIR=<klasör> ile rapor dosyaları başka klasörden okunabilir; mutasyon testi için)
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { ONERI, KOR_SIRA, KOR_DOSYA, KARAR, COZUM, GERI_CEKILEN } from "./yazim/r17-oneriler.mjs";
import { ozetOneri, korDurum } from "./r17-oneri-uret.mjs";
import { olc } from "./rapor/r11-sik-olcum.mjs";
const H = "ABCDE";
const dir = process.env.R17_DIR ? new URL(`file://${process.env.R17_DIR.replace(/\/$/, "")}/`) : new URL("./rapor/", import.meta.url);
const oku = n => JSON.parse(fs.readFileSync(new URL(`./cikti/${n}.json`, import.meta.url), "utf8"));
const md = n => fs.readFileSync(new URL(n, dir), "utf8");
const hatalar = []; const H1 = m => hatalar.push(m);
const tum = new Map(oku("r16-tum-sorular").map(q => [q.id, q]));
const env = oku("r17-sozel-42-envanter"), adaylar = env.kayitlar.filter(k => k.rev).map(k => k.id).sort();
if (JSON.stringify(ONERI.map(o => o.id).sort()) !== JSON.stringify(adaylar)) H1("öneri kimlikleri envanterdeki 5 revizyon adayıyla aynı değil");
if (JSON.stringify([...KOR_SIRA].sort()) !== JSON.stringify(adaylar)) H1("kör sıra 5 adayı kapsamıyor");
const harfSerbest = /(?<![\p{L}\p{N}-])[A-E](?![\p{L}\p{N}-])/u;
const yan = md("r17-oneri-yan-yana.md"), kor = md("r17-oneri-kor-inceleme.md"), anh = md("r17-oneri-kor-anahtar.md");
for (const O of ONERI) {
  const c = tum.get(O.id); if (!c) { H1("veride yok " + O.id); continue; }
  if (O.o.length !== 5 || new Set(O.o).size !== 5) H1(`${O.id}: 5 farklı şık yok`);
  if (!(O.a >= 0 && O.a <= 4)) H1(`${O.id}: doğru indeks geçersiz`);
  if (O.g.length !== 5 || O.g.some(x => !x || x.length < 20) || new Set(O.g).size !== 5) H1(`${O.id}: 5 farklı gerekçe yok`);
  if (!/^(Düşük|Düşük–orta|Orta|Yüksek)$/.test(O.ikinci) || !O.ikinciNot || O.ikinciNot.length < 40) H1(`${O.id}: ikinci cevap riski eksik`);
  if (!O.beceriMevcut || !O.beceriYeni || !O.degisen) H1(`${O.id}: beceri/değişiklik eksik`);
  if (O.beceriMevcut === O.beceriYeni) H1(`${O.id}: beceri değişmemiş`);
  if (!O.parcaAyni || O.p) H1(`${O.id}: parça aynı kalmalı`);
  if (O.o.every((o, i) => o === c.o[i]) && O.q === c.q) H1(`${O.id}: öneri mevcutla aynı`);
  for (const [ad, s] of Object.entries({ q: O.q, degisen: O.degisen, ikinciNot: O.ikinciNot, beceriYeni: O.beceriYeni })) if (harfSerbest.test(s)) H1(`${O.id}: ${ad} içinde serbest harf`);
  O.o.forEach((o, i) => { if (harfSerbest.test(o)) H1(`${O.id}: şık ${H[i]} içinde serbest harf`); });
  // yüzey ipucu: öneri tek başına en uzun / oran≥1,30 / biçim ipucu taşımamalı (giderildi; yeniden doğuyorsa hata)
  const r = olc({ ...c, q: O.q, o: O.o, a: O.a });
  if (r.tekUzun || r.belirgin || r.biçim.length) H1(`${O.id}: önerilen sürümde yüzey ipucu: ${r.tekUzun ? "tek uzun " : ""}${r.belirgin ? "oran≥1,3 " : ""}${r.biçim.join("; ")}`);
  // yan yana: mevcut sütun veriyle aynı
  const bolum = yan.split(/\n## /).find(s => s.startsWith(O.id + " "));
  if (!bolum) { H1(`${O.id}: yan yana bölümü yok`); continue; }
  for (let i = 0; i < 5; i++) {
    const satir = bolum.split("\n").find(s => s.startsWith(`| ${H[i]} |`));
    const beklenen = `| ${H[i]} | ${c.o[i]}${i === c.a ? " ✔" : ""} | ${O.o[i]}${i === O.a ? " ✔" : ""} |`;
    if (satir !== beklenen) H1(`${O.id}: yan yana ${H[i]} satırı beklenenden farklı`);
  }
  if (!bolum.includes(`| Parça | ${c.p} | (aynı) |`)) H1(`${O.id}: yan yana parça mevcutla aynı değil`);
  if (!/\*\*Olası ikinci cevap riski/.test(bolum) || !/\*\*Hangi beceri:\*\*/.test(bolum) || !/\*\*Ne değişti:\*\*/.test(bolum)) H1(`${O.id}: gerekçe alanları eksik`);
  if (!/Önerilen sürüm — \*\*kör çözüm:\*\*/.test(bolum)) H1(`${O.id}: kör çözüm durumu satırı eksik`);
  if (!bolum.includes(`**Karar: ${KARAR[O.id].karar}.**`)) H1(`${O.id}: karar satırı eksik`);
  if (!/^(uygula \(|uygulanmaz|mevcut sürümü koru)/.test(KARAR[O.id].karar) || KARAR[O.id].neden.length < 150) H1(`${O.id}: karar/gerekçe geçersiz`);
  if (!new RegExp(`\\| Doğru şık \\| ${H[c.a]} \\| ${H[O.a]} \\|`).test(bolum)) H1(`${O.id}: doğru şık satırı`);
  // anahtar
  const kn = KOR_SIRA.indexOf(O.id) + 1;
  if (!anh.includes(`## K${kn} · ${O.id} · doğru ${H[O.a]}`)) H1(`${O.id}: anahtar başlığı`);
  O.o.forEach((o, i) => { const s = `| ${H[i]}${i === O.a ? " ✔" : ""} | ${o} | ${O.g[i]} |`; if (!anh.includes(s)) H1(`${O.id}: anahtar satırı ${H[i]}`); });
  // kör dosya: aynı şıklar, sızıntı yok
  const kb = kor.split(/\n## /).find(s => s.startsWith(`K${kn} · ${O.id}`));
  if (!KOR_DOSYA.includes(O.id)) { if (kb || kor.includes(O.id)) H1(`${O.id}: kör dosyada olmamalı`); for (const s of O.g) if (kor.includes(s)) H1(`${O.id}: sızıntı`); continue; }
  if (!kb) { H1(`${O.id}: kör bölüm yok`); continue; }
  O.o.forEach((o, i) => { if (!kb.includes(`\n${H[i]}) ${o}\n`) && !kb.includes(`\n${H[i]}) ${o}`)) H1(`${O.id}: kör dosyada ${H[i]} şıkkı yok`); });
  if (!kb.includes(`**Parça:** ${c.p}`) || !kb.includes(`**Soru:** ${O.q}`)) H1(`${O.id}: kör dosyada parça/kök`);
  for (const s of [...O.g, O.ikinciNot, O.beceriYeni, O.beceriMevcut, O.degisen]) if (kor.includes(s)) H1(`${O.id}: kör dosyada gerekçe/not sızıntısı`);
}
for (const re of [/✔/, /Doğru şık/, /doğru şık/, /Gerekçe/, /Anahtar:/, /ikinci cevap riski/i, /Olası ikinci cevap riski/, /\bdoğru\s+[A-E]\b/, /Mevcut \(r16\)/, /Önerilen \|/]) if (re.test(kor)) H1("kör dosyada sızıntı deseni: " + re);
if ((kor.match(/^## K\d /gm) || []).length !== 3) H1("kör dosyada 3 soru yok");
if ((kor.match(/^[A-E]\) /gm) || []).length !== 15) H1("kör dosyada 15 şık yok");
if (JSON.stringify(KOR_SIRA) === JSON.stringify(ONERI.map(o => o.id))) H1("kör sıra yazım sırasıyla aynı (karıştırılmamış)");
// kanonik dosyalar değişmedi; öneri metni kanonik veride yok
const degisen = execFileSync("git", ["-C", "..", "status", "--porcelain", "--", "fabrika/cikti"], { encoding: "utf8" }).split("\n").filter(Boolean).filter(l => !/r17-sozel-42-envanter\.json$/.test(l));
if (degisen.length) H1("beklenmeyen cikti değişikliği: " + degisen.join(" | "));
const kanonik = fs.readdirSync(new URL("./cikti/", import.meta.url)).filter(f => f.endsWith(".json") && !f.startsWith("r17-")).map(f => fs.readFileSync(new URL(`./cikti/${f}`, import.meta.url), "utf8")).join("\n");
for (const O of ONERI) { const s = JSON.stringify(O.o[O.a]).slice(1, -1); if (kanonik.includes(s)) H1(`${O.id}: önerilen doğru şık kanonik veride bulundu`); }
if (!/Bu dosya cevap içerir/.test(yan) || !/kör çözüm için AÇMAYIN/.test(yan)) H1("yan yana uyarısı eksik");
if (!/Kör çözümden önce AÇMAYIN/.test(anh)) H1("anahtar uyarısı eksik");
if (!/Mevcut sürümler için kayıtlı ekip içi kör çözümler, önerilen sürümlerin uygulandığı sorularda o sorular için geçersiz olur/.test(yan)) H1("geçersiz olma uyarısı yok");
if (!/Öğretmen onayı ya da yayın uygunluğu iddiası yoktur/.test(yan)) H1("öğretmen onayı sınırı yok");
// 1 Aralık 20:40 ekip içi kör çözüm: cevaplar anahtarla; yalnız aynı sürümde geçerli
const BEKLENEN = { "z4-turkce-010": "E", "z3-turkce-016": "C", "z2-turkce-017": "D", "z3-turkce-015": "D", "z3-turkce-010": "A" };
const GECERLI = { "z4-turkce-010": true, "z3-turkce-016": true, "z2-turkce-017": true, "z3-turkce-015": true, "z3-turkce-010": true };
for (const O of ONERI) {
  if (COZUM[O.id]?.cevap !== BEKLENEN[O.id]) H1(`${O.id}: kayıtlı cevap ${COZUM[O.id]?.cevap} ≠ kullanıcı cevabı ${BEKLENEN[O.id]}`);
  if (COZUM[O.id]?.k !== KOR_SIRA.indexOf(O.id) + 1) H1(`${O.id}: K numarası kör sırayla uyuşmuyor`);
  const g = korDurum(O).gecerli; if (g !== GECERLI[O.id]) H1(`${O.id}: kayıt geçerliliği ${g}, beklenen ${GECERLI[O.id]}`);
  if (g && H[O.a] !== COZUM[O.id].cevap) H1(`${O.id}: geçerli kayıt anahtarla uyuşmuyor`);
  if (g && !/[Bb]ağımsız değil/.test(korDurum(O).metin) || g && !/öğretmen onayı ya da yayın uygunluğu değildir/.test(korDurum(O).metin)) H1(`${O.id}: kayıt 'bağımsız değil / öğretmen onayı değil' ifadesini taşımıyor`);
}
if (KARAR["z2-turkce-017"].karar.indexOf("uygulanmaz; yeni kurgu veya öğretmen kararı bekliyor") !== 0 || KARAR["z3-turkce-015"].karar.indexOf("mevcut sürümü koru") !== 0) H1("K3 uygulanmaz / K4 koru kararı değişmiş");
if (!/son cümlesinin/.test(KARAR["z3-turkce-015"].neden) || !/yeniden ifadesidir/.test(KARAR["z3-turkce-015"].neden)) H1("K4: son cümlenin yeniden ifadesi kaydı eksik");
if (!/hâlâ parçadaki iki bilginin birleşimidir/.test(KARAR["z4-turkce-010"].neden)) H1("K1: doğru şıkkın hâlâ parçanın birleşimi olduğu kaydı eksik");
const k1 = ONERI.find(o => o.id === "z4-turkce-010");
if (/araç sayısı/.test(JSON.stringify(k1))) H1("K1: 'araç sayısı' hâlâ var");
if (!/araç sahipliği/.test(k1.o[k1.a])) H1("K1: doğru şık 'araç sahipliği' terimini kullanmıyor");
if (/kramp/.test(JSON.stringify(ONERI.find(o => o.id === "z2-turkce-017").o))) H1("K3 taslağında hâlâ tıbbi (kramp) şık var");
if (!/kramp/.test(JSON.stringify(GERI_CEKILEN.o)) || GERI_CEKILEN.neden.length !== 3 || !/'yeni bir bilgi eklemez' gerekçesi fazla güçlüydü/.test(GERI_CEKILEN.neden[2])) H1("geri çekilen K3 kaydı eksik");
if (!/Geri çekilen K3 önerisi/.test(yan) || !/yanlış inanış/.test(yan)) H1("yan yana: geri çekilen K3 bölümü eksik");
for (const re of [/geri çekil/i, /\bKarar\b/, /yeniden tasarla/i, /bağımsız/]) if (re.test(kor)) H1("kör dosyada karar/durum sızıntısı: " + re);
if (/yayına hazır(?!'? değil)/.test(yan + anh)) H1("'yayına hazır' olumlu kullanılmış");
if (!/bağımsız çözüm değildir, öğretmen onayı değildir, yayın uygunluğu değildir/.test(yan)) H1("bağımsız değil / onay değil uyarısı yok");
if (!/Numaralar \(K1, K2, K5\)/.test(kor)) H1("kör dosyada numara notu yok");
if (JSON.stringify(KOR_DOSYA) !== JSON.stringify(["z4-turkce-010", "z3-turkce-016", "z3-turkce-010"])) H1("KOR_DOSYA K1, K2, K5 değil");
if (/^## K[34] /m.test(kor)) H1("kör dosyada K3/K4 olmamalı");
const k3 = ONERI.find(o => o.id === "z2-turkce-017");
if (/dışarıda bırakılarak|ortak neden \(mevsim\/sıcaklık\) dışarıda/.test(JSON.stringify(k3) + anh + yan)) H1("K3: 'ortak neden dışarıda bırakılır' iddiası hâlâ var");
if (!/bireysel tüketimi ve riski ölçmez/.test(anh) || !/denize giren kişi sayısı/.test(anh)) H1("K3 anahtarında sınırlılık notu yok");
if (!/yeni kurgu veya öğretmen kararı bekliyor/.test(yan)) H1("yan yana: K3 bekleme işareti yok");
if (!/parçayı yakından yeniden söyler/.test(KARAR["z4-turkce-010"].neden)) H1("K1: yakın yeniden ifade kaydı eksik");
console.log(`r17 öneri denetimi: ${ONERI.length} öneri · kör ${(kor.match(/^## K\d /gm) || []).length} soru · HATA ${hatalar.length}`);
for (const h of hatalar) console.log("HATA:", h);
process.exit(hatalar.length ? 1 : 0);
