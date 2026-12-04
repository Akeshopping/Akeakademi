// r17 öğretmen paketi denetimi. Kullanım: node r17-ogretmen-denetim.mjs  (R17_DIR=<klasör> ile rapor dosyaları başka klasörden okunabilir; mutasyon testi için)
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { ONERI, KOR_DOSYA, KARAR } from "./yazim/r17-oneriler.mjs";
const H = "ABCDE";
const dir = process.env.R17_DIR ? new URL(`file://${process.env.R17_DIR.replace(/\/$/, "")}/`) : new URL("./rapor/", import.meta.url);
const oku = n => JSON.parse(fs.readFileSync(new URL(`./cikti/${n}.json`, import.meta.url), "utf8"));
const md = n => fs.readFileSync(new URL(n, dir), "utf8");
const hatalar = []; const H1 = m => hatalar.push(m);
const Q = new Map(oku("r16-tum-sorular").map(q => [q.id, q]));
const env = oku("r17-sozel-42-envanter"), K = env.kayitlar;
const bagimsiz = [...oku("r16-zor"), ...oku("r16-orta-banka")].filter(q => /turkce/.test(q.id)).map(q => q.id).sort();
const pk = md("r17-ogretmen-paketi.md"), an = md("r17-ogretmen-anahtar.md");
if (JSON.stringify(K.map(k => k.id).sort()) !== JSON.stringify(bagimsiz) || K.length !== 42) H1("42 kimlik r16 zor+orta Türkçe kümesiyle aynı değil");
// başlık / taslak ibaresi
for (const [ad, s] of [["paket", pk], ["anahtar", an]]) {
  const h1 = s.split("\n")[0];
  if (!/^# \[TASLAK, öğrenciye yayımlanmadı\]/.test(h1)) H1(`${ad}: başlıkta 'taslak, öğrenciye yayımlanmadı' yok`);
  if (!/\*\*TASLAK, öğrenciye yayımlanmadı\.\*\*/.test(s)) H1(`${ad}: açık taslak uyarısı yok`);
}
// bölümler
const [a0, b0] = pk.split("## Bölüm B · üç ÖNERİ SÜRÜMÜ (mevcut soru değildir)");
if (!b0) H1("Bölüm B yok");
const blokA = (a0.split("\n### A").slice(1)), blokB = ((b0 || "").split("\n### B").slice(1));
if (blokA.length !== 42) H1(`A bölümünde ${blokA.length} soru`);
if (blokB.length !== 3) H1(`B bölümünde ${blokB.length} soru`);
K.forEach((k, i) => {
  const b = blokA[i] || "", q = Q.get(k.id);
  if (!b.startsWith(`${k.sira}. ${k.id}\n`)) H1(`A${k.sira}: başlık/sıra ${k.id} değil`);
  if (!b.includes(`**Parça:** ${q.p}\n`) || !b.includes(`**Soru:** ${q.q}\n`)) H1(`${k.id}: parça/kök r16 ile aynı değil`);
  q.o.forEach((o, j) => { if (!b.includes(`\n${H[j]}) ${o}  \n`)) H1(`${k.id}: şık ${H[j]} r16 ile aynı değil`); });
  if (b.includes("ÖNERİ")) H1(`${k.id}: A bölümünde öneri ifadesi`);
});
const ids17 = blokA.findIndex(b => b.includes("z2-turkce-017"));
if (!/yeni kurgu veya öğretmen kararı bekleniyor; bu soru için yeni öneri sunulmadı/.test(blokA[ids17] || "")) H1("z2-turkce-017 bekleme işareti yok");
if ((pk.match(/yeni kurgu veya öğretmen kararı bekleniyor/g) || []).length !== 1) H1("bekleme işareti tam bir kez olmalı");
if (JSON.stringify(KOR_DOSYA) !== JSON.stringify(["z4-turkce-010", "z3-turkce-016", "z3-turkce-010"])) H1("öneri kümesi değişmiş");
KOR_DOSYA.forEach((id, i) => {
  const b = blokB[i] || "", O = ONERI.find(o => o.id === id), q = Q.get(id);
  if (!b.startsWith(`${i + 1}. ${id} · ÖNERİ SÜRÜMÜ\n`)) H1(`B${i + 1}: başlık ${id} öneri değil`);
  if (!b.includes(`**Parça:** ${q.p}\n`) || !b.includes(`**Soru:** ${O.q}\n`)) H1(`B${i + 1}: parça/kök`);
  O.o.forEach((o, j) => { if (!b.includes(`\n${H[j]}) ${o}  \n`)) H1(`B${i + 1}: şık ${H[j]} öneriyle aynı değil`); });
  if (!/Bu bir öneri sürümüdür; Bölüm A'daki mevcut sürüm değildir/.test(b)) H1(`B${i + 1}: öneri uyarısı yok`);
  if (!/öneriyi uygula ☐mevcut sürümü koru/.test(b)) H1(`B${i + 1}: karar alanı yok`);
  // öneri ≠ mevcut
  const ayni = O.q === q.q && O.o.every((o, j) => o === q.o[j]); if (ayni) H1(`${id}: öneri mevcutla aynı`);
});
if (blokB.some(b => b.includes("z2-turkce-017")) || /### B\d\. z2-turkce-017/.test(pk)) H1("z2-turkce-017 için öneri sunulmuş");
// alan sayıları
const say = (s, re) => (s.match(re) || []).length;
if (say(pk, /\*\*Cevabınız:\*\*/g) !== 45 || say(pk, /\*\*Karar:\*\*/g) !== 45 || say(pk, /\*\*Zorluk kanaatiniz:\*\*/g) !== 45 || say(pk, /\*\*Başka doğru olabilecek şık/g) !== 45) H1("her soru için cevap/ikinci cevap/zorluk/karar alanı yok (45 bekleniyor)");
// sızıntı: paket anahtarsız
for (const re of [/✔/, /Doğru şık/, /Gerekçe/, /Anahtar:/, /İkinci cevap riski/, /zor adayı/i, /öğretmen ve öğrenci verisi bekliyor/, /\bdoğru\s+[A-E]\b/, /kör çözüm/i, /d etiketi/]) if (re.test(pk)) H1("pakette sızıntı deseni: " + re);
for (const k of K) { for (const s of [k.dogruNeden, k.ikinciMetin, k.etiket, k.tekrarNot]) if (s && s.length > 25 && pk.includes(s)) H1(`${k.id}: pakette anahtar/not metni`); }
for (const O of ONERI) for (const s of [...O.g, O.ikinciNot, O.beceriYeni]) if (pk.includes(s)) H1(`${O.id}: pakette öneri gerekçesi`);
// anahtar
const satir = (id) => an.split("\n").find(s => new RegExp(`^\\| A\\d+ \\| ${id} \\|`).test(s)) || "";
for (const k of K) {
  const q = Q.get(k.id), s = satir(k.id);
  if (!s.startsWith(`| A${k.sira} | ${k.id} | ${H[q.a]} | `)) H1(`anahtar: ${k.id} doğru harf ${H[q.a]} değil`);
  if (!s.includes(`| ${k.durum}`)) H1(`anahtar: ${k.id} durum`);
  if (!an.includes(`**A${k.sira} ${k.id} · ${H[q.a]}:** ${q.o[q.a]} — `)) H1(`anahtar: ${k.id} doğru şık metni`);
}
if (!/yeni kurgu veya öğretmen kararı bekliyor/.test(satir("z2-turkce-017"))) H1("anahtarda z2-turkce-017 bekleme durumu yok");
if (!/zor ADAYI \(öğretmen ve öğrenci verisi bekliyor; zor olduğu kesin değil\)/.test(satir("z4-turkce-004"))) H1("anahtarda z4-turkce-004 etiketi yok");
KOR_DOSYA.forEach((id, i) => {
  const O = ONERI.find(o => o.id === id);
  if (!an.includes(`| B${i + 1} | ${id} | ${H[O.a]} | ${H[Q.get(id).a]} | ${KARAR[id].karar} |`)) H1(`anahtar B${i + 1}: satır`);
  if (!an.includes(`### B${i + 1} · ${id} · doğru ${H[O.a]}`)) H1(`anahtar B${i + 1}: başlık`);
  O.o.forEach((o, j) => { if (!an.includes(`| ${H[j]}${j === O.a ? " ✔" : ""} | ${o} | ${O.g[j]} |`)) H1(`anahtar B${i + 1}: şık ${H[j]}`); });
});
if (!/## `z2-turkce-017`\nYeni öneri sunulmadı/.test(an)) H1("anahtarda z2-turkce-017 'öneri sunulmadı' yok");
if (/yayına hazır(?!["”']? ya da)/.test(pk.replace(/"yayına hazır" ya da "zor"/, "") + an)) H1("'yayına hazır' olumlu kullanılmış");
// kanonik dosyalar değişmedi; fabrika dışı yok
const degisen = execFileSync("git", ["-C", "..", "status", "--porcelain", "--", "fabrika/cikti"], { encoding: "utf8" }).split("\n").filter(Boolean).filter(l => !/r17-sozel-42-envanter\.json$/.test(l));
if (degisen.length) H1("beklenmeyen cikti değişikliği: " + degisen.join(" | "));
console.log(`r17 öğretmen paketi denetimi: A ${blokA.length} · B ${blokB.length} · alan ${say(pk, /\*\*Cevabınız:\*\*/g)} · HATA ${hatalar.length}`);
for (const h of hatalar) console.log("HATA:", h);
process.exit(hatalar.length ? 1 : 0);
