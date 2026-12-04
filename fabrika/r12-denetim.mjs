// r12+ bütünlük denetimi (yazım dosyasından bağımsız, çıktılara bakar). Kullanım: node r12-denetim.mjs <parti no>
// 1) girdi (r<N-1>) ile çıktı (r<N>) arasında yalnız partide DEĞİŞEN soruların o/a/x alanları farklı; diğer her şey ve değişmeyen sorular birebir aynı.
// 2) değişen sorularda 5 farklı dolu şık, doğru harf x'te, çeldiriciler x'te, şıklar öncekinden farklı.
// 3) yazım dosyasında elle yazılmış şık harfi yok; her soruda tekrar sınıflaması ve anlam/ikinci notu var.
// 4) kör dosyada sızıntı yok, şıklar çıktıyla aynı, anahtar harfleri çıktıyla aynı; dosyalarda doldurulmamış yer tutucu yok.
import fs from "node:fs";
import * as Y from "./yazim/r12-sozel-sik.mjs";
const b = Number(process.argv[2] || 1), GIR = 10 + b, CIK = 11 + b;
const S = Y[`S${b}`], DEG = Y[`DEG${b}`] || {}, SIRA = Y[`SIRA${b}`], H = "ABCDE";
const oku = n => JSON.parse(fs.readFileSync(new URL(`./cikti/${n}.json`, import.meta.url), "utf8"));
const rapor = n => fs.readFileSync(new URL(`./rapor/${n}`, import.meta.url), "utf8");
let hata = 0; const h = m => { hata++; console.log("HATA:", m); };
const dos = oku(`r${CIK}-sozel-parti-${b}`).map(q => q.id);
if (dos.length !== SIRA.length || SIRA.some((id, i) => dos[i] !== id)) h("parti dosyası SIRA ile uyuşmuyor");
for (const id of SIRA) if (!!S[id] === !!DEG[id]) h(id + ": ya S ya DEG içinde olmalı (ikisi de/hiçbiri)");
for (const ad of ["zor", "orta-banka", "disarida", "tum-sorular"]) {
  const a = oku(`r${GIR}-${ad}`), c = oku(`r${CIK}-${ad}`);
  if (a.length !== c.length) { h(ad + " uzunluk farkı"); continue; }
  a.forEach((q, i) => { const r = c[i]; if (q.id !== r.id) { h(ad + " sıra/id farkı " + q.id); return; }
    for (const k of new Set([...Object.keys(q), ...Object.keys(r)])) { if (S[q.id] && (["o", "a", "x"].includes(k) || (k === "p" && S[q.id].parca))) continue; if (JSON.stringify(q[k]) !== JSON.stringify(r[k])) h(`${ad} ${q.id}: '${k}' değişmiş`); } });
}
const yeni = new Map(oku(`r${CIK}-tum-sorular`).map(q => [q.id, q])), eski = new Map(oku(`r${GIR}-tum-sorular`).map(q => [q.id, q]));
for (const id of SIRA) { const q = yeni.get(id), e = eski.get(id);
  if (!S[id]) { if (JSON.stringify(q) !== JSON.stringify(e)) h(id + ": değişmemesi gereken soru değişmiş"); continue; }
  if (q.o.length !== 5 || new Set(q.o.map(o => o.trim().toLocaleLowerCase("tr"))).size !== 5 || q.o.some(o => !o.trim())) h(id + ": şıklar 5 farklı dolu şık değil");
  if (!Number.isInteger(q.a) || q.a < 0 || q.a > 4) h(id + ": a geçersiz");
  if (!q.x.includes(`Doğru şık (${H[q.a]})`)) h(id + ": x'te doğru harf yanlış/yok");
  for (let k = 0; k < 5; k++) if (k !== q.a && !q.x.includes(`${H[k]} — `)) h(id + ": x'te çeldirici " + H[k] + " yok");
  if (q.x.includes(`${H[q.a]} — `)) h(id + ": x doğru harfi çeldirici olarak da anıyor");
  if (JSON.stringify(q.o) === JSON.stringify(e.o)) h(id + ": şıklar değişmemiş");
  if ((!S[id].parca && q.p !== e.p) || (S[id].parca && q.p !== S[id].parca) || q.q !== e.q || q.d !== e.d) h(id + ": p/q/d beklenmedik biçimde değişmiş");
  const bol = q.o.map(o => o.length); if (Math.max(...bol) / Math.min(...bol) > 2.2) console.log("uyarı (şık uzunluk oranı > 2,2):", id, bol.join("/")); }
{ const re = /(?<![\p{L}0-9{])[A-E](?![\p{L}0-9}])/u;
  for (const id of SIRA) { const s = S[id] || DEG[id]; if (!s.tekrar || !s.tekrar.tur) h(id + ": tekrar sınıflaması yok"); if (!s.anlam || !s.ikinci || !/^(Düşük–orta|Düşük|Orta|Yüksek)/.test(s.ikinci)) h(id + ": anlam/ikinci notu eksik ya da düzey sözcüğü ile başlamıyor"); if (!s.degisiklik) h(id + ": degisiklik yok");
    const al = { anlam: s.anlam, ikinci: s.ikinci, degisiklik: s.degisiklik, tekrar: s.tekrar && s.tekrar.not, dayanak: s.dayanak || "", dogru: s.dogru || "", dogruNeden: s.dogruNeden || "" };
    (s.yanlis || []).forEach((y, i) => { al["yanlis" + i + "_metin"] = y[0]; al["yanlis" + i + "_neden"] = y[1]; });
    for (const [ad, t] of Object.entries(al)) if (re.test(t || "")) h(`${id}: '${ad}' içinde elle yazılmış şık harfi var`); } }
const kor = rapor(`r${CIK}-parti-${b}-kor-inceleme.md`), anahtar = rapor(`r${CIK}-parti-${b}-kor-anahtar.md`), rap = rapor(`r${CIK}-parti-${b}-rapor.md`);
for (const yasak of [/✅/, /Doğru şık/, /Doğru cevap/, /Gerekçe/, /Metin dayanağı/, /Etiket:/, /\bORTA\b/, /\bZOR\b/, /\belendi\b/, /ikinci cevap/, /Anlam incelemesi/, /z\d-turkce/]) if (yasak.test(kor)) h("kör dosyada sızıntı: " + yasak);
const bloklar = kor.split("### K").slice(1);
if (bloklar.length !== SIRA.length) h("kör dosyada blok sayısı soru sayısı değil");
const satir = [...anahtar.matchAll(/^\| K(\d+) \| (z\d-turkce-\d+) \| ([A-E]) \| (ZOR|ORTA) \| (evet|hayır) \|/gm)];
if (satir.length !== SIRA.length) h("anahtar satırları soru sayısı değil");
for (const [, n, id, harf] of satir) { const q = yeni.get(id); if (H[q.a] !== harf) h(`anahtar ${id}: harf ${harf} ≠ ${H[q.a]}`);
  const blok = bloklar[Number(n) - 1] || ""; for (let k = 0; k < 5; k++) if (!blok.includes(`${H[k]}) ${q.o[k]}`)) h(`kör dosya K${n} (${id}): ${H[k]} şıkkı çıktıdan farklı`);
  if (!blok.includes(q.q) || !blok.includes(q.p)) h(`kör dosya K${n}: parça/soru farklı`); }
const idler = new Set(satir.map(m => m[2])); for (const id of SIRA) if (!idler.has(id)) h("anahtarda yok: " + id);
for (const [ad, t] of [["kör", kor], ["anahtar", anahtar], ["rapor", rap]]) if (/\{(w[1-4]|d)\}|undefined|NaN/.test(t)) h(ad + " dosyasında doldurulmamış yer tutucu/undefined var");
const YEN = Y[`YENILEME${b}`] || [];
if (YEN.length) { const dk = rapor(`r${CIK}-parti-${b}-duzeltme-kor-inceleme.md`), da = rapor(`r${CIK}-parti-${b}-duzeltme-kor-anahtar.md`); for (const yasak of [/✅/, /Doğru şık/, /Doğru cevap/, /Gerekçe/, /Etiket:/, /\bORTA\b/, /\bZOR\b/, /\belendi\b/, /ikinci cevap/i, /z\d-turkce/]) if (yasak.test(dk)) h("düzeltme kör dosyasında sızıntı: " + yasak);
  const bl = dk.split("### K").slice(1); if (bl.length !== YEN.length) h("düzeltme kör blok sayısı");
  const sat = [...da.matchAll(/^\| K(\d+) \| (z\d-turkce-\d+) \| ([A-E]) \| (ZOR|ORTA) \|/gm)]; if (sat.length !== YEN.length) h("düzeltme anahtar satırı");
  for (const [, n, id, harf] of sat) { const q = yeni.get(id); if (H[q.a] !== harf) h(`düzeltme anahtar ${id}: harf`); const blok = bl[Number(n) - 1] || ""; for (let k = 0; k < 5; k++) if (!blok.includes(`${H[k]}) ${q.o[k]}`)) h(`düzeltme kör K${n}: ${H[k]} şıkkı farklı`); if (!blok.includes(q.p) || !blok.includes(q.q)) h(`düzeltme kör K${n}: parça/soru farklı`); }
  if (/\{(w[1-4]|d)\}|undefined/.test(dk + da)) h("düzeltme dosyalarında yer tutucu"); }
console.log(`r${CIK} parti ${b} denetimi: ${SIRA.length} soru (${Object.keys(S).length} değişen) · kör ${bloklar.length} blok · anahtar ${satir.length} satır · HATA ${hata}`);
process.exit(hata ? 1 : 0);
