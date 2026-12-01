// r11 bütünlük denetimi (yazım dosyasından bağımsız, yalnız çıktılara bakar):
// 1) r10 ile r11 arasında yalnızca 8 sorunun o/a/x alanları değişir; id, s, t, d, q, p aynı; sınıflama (zor/orta/dışarıda) aynı.
// 2) 8 soruda: 5 şık, benzersiz, boş değil; a aralıkta; x'te "Doğru şık (<harf>)" doğru; dört yanlış harfi x'te var; doğru şık metni x'te çelişmez.
// 3) Kör dosyada cevap, açıklama, etiket sızıntısı yok; kör dosyadaki her şık metni r11'deki şıkla aynı; anahtar harfleri r11 ile aynı.
import fs from "node:fs";
import { S, SIRA, TEKRAR } from "./yazim/r11-sozel-sik.mjs";
const oku = n => JSON.parse(fs.readFileSync(new URL(`./cikti/${n}.json`, import.meta.url), "utf8"));
const H = "ABCDE"; let hata = 0; const h = m => { hata++; console.log("HATA:", m); };
const dos = new Set(oku("r11-sozel-sik-8").map(q => q.id));
if (dos.size !== 8) h("sekiz soru değil");
for (const ad of ["zor", "orta-banka", "disarida", "tum-sorular"]) {
  const a = oku("r10-" + ad), b = oku("r11-" + ad);
  if (a.length !== b.length) { h(ad + " uzunluk farkı"); continue; }
  a.forEach((q, i) => {
    const r = b[i]; if (q.id !== r.id) { h(ad + " sıra/id farkı " + q.id); return; }
    const alanlar = new Set([...Object.keys(q), ...Object.keys(r)]);
    for (const k of alanlar) { const ayni = JSON.stringify(q[k]) === JSON.stringify(r[k]); if (dos.has(q.id) && ["o", "a", "x"].includes(k)) continue; if (!ayni) h(`${ad} ${q.id}: '${k}' değişmiş`); }
  });
}
const r11 = new Map(oku("r11-tum-sorular").map(q => [q.id, q])), r10 = new Map(oku("r10-tum-sorular").map(q => [q.id, q]));
for (const id of dos) {
  const q = r11.get(id), eski = r10.get(id);
  if (q.o.length !== 5 || new Set(q.o.map(o => o.trim().toLocaleLowerCase("tr"))).size !== 5 || q.o.some(o => !o.trim())) h(id + ": şıklar 5 farklı dolu şık değil");
  if (!Number.isInteger(q.a) || q.a < 0 || q.a > 4) h(id + ": a geçersiz");
  if (!q.x.includes(`Doğru şık (${H[q.a]})`)) h(id + ": x'te doğru harf yanlış/yok");
  for (let k = 0; k < 5; k++) if (k !== q.a && !q.x.includes(`${H[k]} — `)) h(id + ": x'te çeldirici " + H[k] + " yok");
  if (q.x.includes(`${H[q.a]} — `)) h(id + ": x doğru harfi çeldirici olarak da anıyor");
  if (JSON.stringify(q.o) === JSON.stringify(eski.o)) h(id + ": şıklar değişmemiş");
  const bol = q.o.map(o => o.length); if (Math.max(...bol) / Math.min(...bol) > 2.2) console.log("uyarı (şık uzunluk oranı > 2,2):", id, bol.join("/"));
}
// yazım dosyasında elle yazılmış şık harfi yok (yer tutucu kullanılmalı); her soruda TEKRAR sınıflaması var
{ const re = /(?<![\p{L}0-9{])[A-E](?![\p{L}0-9}])/u;
  for (const id of SIRA) { const s = S[id]; if (!TEKRAR[id]) h(id + ": TEKRAR sınıflaması yok");
    const alanlar = { ikinci: s.ikinci, degisiklik: s.degisiklik, etiketNotu: s.etiketNotu || "", dayanak: s.dayanak, dogru: s.dogru, dogruNeden: s.dogruNeden, tekrar: TEKRAR[id] ? TEKRAR[id].not : "" };
    s.yanlis.forEach((y, i) => { alanlar["yanlis" + i + "_metin"] = y[0]; alanlar["yanlis" + i + "_neden"] = y[1]; });
    for (const [ad, t] of Object.entries(alanlar)) if (re.test(t)) h(`${id}: '${ad}' içinde elle yazılmış şık harfi var`); } }
// kör dosya
const kor = fs.readFileSync(new URL("./rapor/r11-sozel-kor-inceleme.md", import.meta.url), "utf8"), anahtar = fs.readFileSync(new URL("./rapor/r11-sozel-kor-anahtar.md", import.meta.url), "utf8");
for (const yasak of ["✅", "Doğru şık", "Doğru cevap", "Gerekçe", "dayanak", "Etiket", "ORTA", "ZOR", "elendi", "ikinci cevap", "z2-turkce", "z3-turkce", "z4-turkce"]) if (kor.includes(yasak)) h("kör dosyada sızıntı: " + yasak);
const korBloklar = kor.split("### K").slice(1);
if (korBloklar.length !== 8) h("kör dosyada 8 blok yok");
const anahtarSatir = [...anahtar.matchAll(/^\| K(\d+) \| (z\d-turkce-\d+) \| ([A-E]) \| (ZOR|ORTA) \|/gm)];
if (anahtarSatir.length !== 8) h("anahtar satırları 8 değil");
for (const [, n, id, harf] of anahtarSatir) {
  const q = r11.get(id); if (H[q.a] !== harf) h(`anahtar ${id}: harf ${harf} ≠ ${H[q.a]}`);
  const blok = korBloklar[Number(n) - 1] || ""; for (let k = 0; k < 5; k++) if (!blok.includes(`${H[k]}) ${q.o[k]}`)) h(`kör dosya K${n} (${id}): ${H[k]} şıkkı r11'den farklı`);
  if (!blok.includes(q.q)) h(`kör dosya K${n}: soru kökü farklı`);
}
for (const [ad, t] of [["kör", kor], ["anahtar", anahtar], ["rapor", fs.readFileSync(new URL("./rapor/r11-sozel-sik-duzeltme-raporu.md", import.meta.url), "utf8")]]) if (/\{(w[1-4]|d)\}|KMAP/.test(t)) h(ad + " dosyasında doldurulmamış yer tutucu var");
const ids = new Set(anahtarSatir.map(m => m[2])); for (const id of dos) if (!ids.has(id)) h("anahtarda yok: " + id);
console.log(`r11 şık denetimi: 8 soru, kör dosya 8 blok, anahtar 8 satır · HATA ${hata}`);
process.exit(hata ? 1 : 0);
