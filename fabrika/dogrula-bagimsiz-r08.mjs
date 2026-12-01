// Bağımsız sayısal doğrulama · r08'de yazılan z7-mat-001…003 (Problemler). Yazım dosyasından değer/işlev almaz; soru metnindeki sayılarla yeniden çözer.
import fs from "node:fs";
const oku = n => JSON.parse(fs.readFileSync(new URL(`./cikti/${n}.json`, import.meta.url), "utf8"));
const L = [...oku("r10-zor"), ...oku("r10-orta-banka")].filter(q => q.id.startsWith("z7-mat-")).sort((a, b) => a.id.localeCompare(b.id));
const R = [];
// 001 · 6 takım, 15 maç, 3^15 sonucun tamamı taranır: bütün puanlar farklı olan sonuçlarda son sıradaki en çok kaç puan alır
{ const n = 6, ma = [], mb = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { ma.push(i); mb.push(j); }
  const p = new Array(n).fill(0); let en = -1, say = 0;
  const git = k => { if (k === 15) { const s = p.slice().sort((x, y) => x - y); for (let i = 1; i < n; i++) if (s[i] === s[i - 1]) return; say++; if (s[0] > en) en = s[0]; return; }
    const a = ma[k], b = mb[k]; p[a] += 3; git(k + 1); p[a] -= 3; p[b] += 3; git(k + 1); p[b] -= 3; p[a] += 1; p[b] += 1; git(k + 1); p[a] -= 1; p[b] -= 1; };
  git(0); if (say !== 2852640) throw new Error("001 farklı-puan sonuç sayısı beklenenden farklı: " + say); R.push(en); }
// 002 · kol uzunlukları L, R (1…60 tam sayı oranları taranır); kavun solda: m·L = 9·R, sağda: 16·L = m·R; m'nin alabildiği değerler
{ const m = new Set(); for (let l = 1; l <= 60; l++) for (let r = 1; r <= 60; r++) { const mm = 9 * r / l; if (Math.abs(16 * l - mm * r) < 1e-9) m.add(mm); } if (m.size !== 1) throw new Error("002 tek değer değil " + [...m]); R.push([...m][0]); }
// 003 · durum uzayı katman katman: (13'lükteki, 8'likteki su); işlemler: doldur / boşalt / aktar; bir kapta tam 9 L olan ilk katman
{ let katman = [[0, 0]], gor = new Set(["0,0"]), adim = 0, sonuc = null;
  while (sonuc === null && katman.length) { if (katman.some(([a, b]) => a === 9 || b === 9)) { sonuc = adim; break; } const yeni = [];
    for (const [a, b] of katman) { const c = [[13, b], [a, 8], [0, b], [a, 0], [a - Math.min(a, 8 - b), b + Math.min(a, 8 - b)], [a + Math.min(b, 13 - a), b - Math.min(b, 13 - a)]]; for (const s of c) { const k = s.join(); if (!gor.has(k)) { gor.add(k); yeni.push(s); } } }
    katman = yeni; adim++; } R.push(sonuc); }

// Çözüm metnindeki açık çizelge ve adım listesi, metinden ayrıştırılıp bağımsız olarak yeniden denetlenir
{ const q1 = L.find(q => q.id === "z7-mat-001"), q3 = L.find(q => q.id === "z7-mat-003");
  const maclar = [...q1.x.matchAll(/([A-F])–([A-F]): (?:([A-F]) kazandı|berabere)/g)]; const puan = { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0 }, cift = new Set();
  for (const m of maclar) { cift.add([m[1], m[2]].sort().join("")); if (m[3]) puan[m[3]] += 3; else { puan[m[1]]++; puan[m[2]]++; } }
  const pv = Object.values(puan); if (maclar.length !== 15 || cift.size !== 15 || new Set(pv).size !== 6 || Math.min(...pv) !== 4 || pv.join() !== "12,9,6,4,5,7") { console.log("001 ÇİZELGE UYUŞMUYOR", maclar.length, cift.size, pv.join()); process.exit(1); }
  console.log("001 çizelge: 15 farklı maç, puanlar", JSON.stringify(puan), "· hepsi farklı, en düşük 4");
  const adim = [...q3.x.matchAll(/\d+\) ([^→;]+) → \((\d+), (\d+)\)/g)]; let a = 0, b = 0;
  for (const m of adim) { const [na, nb] = [+m[2], +m[3]], op = m[1].trim(); let ok = false;
    if (op === "8'liği doldur") ok = na === a && nb === 8; else if (op === "13'lüğü boşalt") ok = na === 0 && nb === b; else if (op === "8'likten 13'lüğe aktar") { const x = Math.min(b, 13 - a); ok = na === a + x && nb === b - x; }
    if (!ok) { console.log("003 GEÇERSİZ ADIM", op, [a, b], "→", [na, nb]); process.exit(1); } a = na; b = nb; }
  if (adim.length !== 18 || (a !== 9 && b !== 9)) { console.log("003 yol 18 adımda 9 L'ye varmıyor", adim.length, a, b); process.exit(1); }
  // en kısa olduğunun denetimi: katman katman tarama, her katmandaki yeni durum sayısı ve 9 L'nin ilk göründüğü katman
  let kat = [[0, 0]], gor = new Set(["0,0"]), d = 0, ilk9 = null; const say = [1];
  while (kat.length) { const y = []; for (const [p, r] of kat) { for (const s of [[13, r], [p, 8], [0, r], [p, 0], [p - Math.min(p, 8 - r), r + Math.min(p, 8 - r)], [p + Math.min(r, 13 - p), r - Math.min(r, 13 - p)]]) { const k = s.join(); if (!gor.has(k)) { gor.add(k); y.push(s); if ((s[0] === 9 || s[1] === 9) && ilk9 === null) ilk9 = d + 1; } } } if (y.length) say.push(y.length); kat = y; d++; }
  if (ilk9 !== 18) { console.log("003 en kısa yol 18 değil", ilk9); process.exit(1); }
  console.log(`003 adım listesi: 18 geçerli işlem, sonda ${a === 9 ? "13'lükte" : "8'likte"} 9 L · tarama: katman başına yeni durum ${say.join(" ")} (toplam ${gor.size} durum), 9 L ilk kez ${ilk9}. katmanda → daha kısa yol yok`);
}
let hata = 0; const satir = [];
if (R.length !== L.length) { console.log("SORU SAYISI UYUŞMUYOR", R.length, L.length); process.exit(1); }
const bicim = v => String(v).replace(".", ",");
L.forEach((q, i) => { const bek = bicim(R[i]), say = q.o.filter(o => o === bek).length, ok = q.o[q.a] === bek && say === 1 && new Set(q.o).size === 5; if (!ok) hata++; satir.push(`${q.id} | beklenen ${bek} | doğru şık ${q.o[q.a]} | beklenen şıklarda ${say} kez, 5 şık farklı: ${new Set(q.o).size === 5} | ${ok ? "UYUŞTU" : "UYUŞMADI"}`); });
console.log(satir.join("\n")); console.log(`\nToplam ${L.length} yeni sayısal soru (r08) · uyuşmayan ${hata}`); process.exit(hata ? 1 : 0);
