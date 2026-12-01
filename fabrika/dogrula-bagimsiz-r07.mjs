// Bağımsız sayısal doğrulama · r07'de yazılan z6-mat-001…004 (Sayılar). Yazım dosyasından değer/işlev almaz; soru metnindeki sayılarla yeniden çözer.
import fs from "node:fs";
const oku = n => JSON.parse(fs.readFileSync(new URL(`./cikti/${n}.json`, import.meta.url), "utf8"));
const L = [...oku("r10-zor"), ...oku("r10-orta-banka")].filter(q => q.id.startsWith("z6-mat-")).sort((a, b) => a.id.localeCompare(b.id));
const R = [];
// 001 · katman katman (BFS): her katmanda tahtadaki çoklu kümelerin tümü; sonda kalan tek sayıların farklı değerlerini say
{ let katman = new Set(["1,2,3,4,5,6,7,8,9,10"]);
  for (let adim = 0; adim < 9; adim++) { const yeni = new Set(); for (const k of katman) { const a = k.split(",").map(Number); for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) { const b = a.filter((_, t) => t !== i && t !== j); b.push(Math.abs(a[i] - a[j])); yeni.add(b.sort((x, y) => x - y).join(",")); } } katman = yeni; }
  R.push(new Set([...katman].map(Number)).size); }
// 002 · 1…20 sayılarının tüm alt kümeleri (2^20): toplamı 20 olanların çarpımlarının en büyüğü
{ let en = 0; for (let m = 1; m < (1 << 20); m++) { let top = 0, carp = 1; for (let b = 0; b < 20; b++) if (m & (1 << b)) { top += b + 1; carp *= b + 1; if (top > 20) break; } if (top === 20 && carp > en) en = carp; } R.push(en); }
// 003 · paydayı 1'den artırarak 8/21 < p/q < 13/34 olan ilk q'yu bul (çapraz çarpım, tam sayılarla); o q için p tek olmalı
{ let sonuc = null; for (let q = 1; q <= 2000 && sonuc === null; q++) { const ps = []; for (let p = 1; p < q; p++) if (p * 21 > 8 * q && p * 34 < 13 * q) ps.push(p); if (ps.length) { if (ps.length !== 1) throw new Error("003 tek pay değil"); sonuc = ps[0] + q; } } R.push(sonuc); }
// 004 · her n için tam kısmı tam sayı aritmetiğiyle bul (en büyük k: k·k ≤ n) ve topla
{ let t = 0; for (let n = 1; n <= 50; n++) { let k = 0; while ((k + 1) * (k + 1) <= n) k++; t += k; } R.push(t); }
let hata = 0; const satir = [];
if (R.length !== L.length) { console.log("SORU SAYISI UYUŞMUYOR", R.length, L.length); process.exit(1); }
L.forEach((q, i) => { const bek = String(R[i]), say = q.o.filter(o => o === bek).length, ok = q.o[q.a] === bek && say === 1 && new Set(q.o).size === 5; if (!ok) hata++; satir.push(`${q.id} | beklenen ${bek} | doğru şık ${q.o[q.a]} | beklenen şıklarda ${say} kez | ${ok ? "UYUŞTU" : "UYUŞMADI"}`); });
console.log(satir.join("\n")); console.log(`\nToplam ${L.length} yeni sayısal soru (r07) · uyuşmayan ${hata}`); process.exit(hata ? 1 : 0);
