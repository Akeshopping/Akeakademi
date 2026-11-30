// Bağımsız sayısal doğrulama · r08'de yazılan z7-mat-001…003 (Problemler). Yazım dosyasından değer/işlev almaz; soru metnindeki sayılarla yeniden çözer.
import fs from "node:fs";
const oku = n => JSON.parse(fs.readFileSync(new URL(`./cikti/${n}.json`, import.meta.url), "utf8"));
const L = [...oku("r08-zor"), ...oku("r08-orta-banka")].filter(q => q.id.startsWith("z7-mat-")).sort((a, b) => a.id.localeCompare(b.id));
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
let hata = 0; const satir = [];
if (R.length !== L.length) { console.log("SORU SAYISI UYUŞMUYOR", R.length, L.length); process.exit(1); }
const bicim = v => String(v).replace(".", ",");
L.forEach((q, i) => { const bek = bicim(R[i]), say = q.o.filter(o => o === bek).length, ok = q.o[q.a] === bek && say === 1 && new Set(q.o).size === 5; if (!ok) hata++; satir.push(`${q.id} | beklenen ${bek} | doğru şık ${q.o[q.a]} | beklenen şıklarda ${say} kez, 5 şık farklı: ${new Set(q.o).size === 5} | ${ok ? "UYUŞTU" : "UYUŞMADI"}`); });
console.log(satir.join("\n")); console.log(`\nToplam ${L.length} yeni sayısal soru (r08) · uyuşmayan ${hata}`); process.exit(hata ? 1 : 0);
