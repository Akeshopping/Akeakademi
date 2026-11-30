// Bağımsız sayısal doğrulama (r04 yeni zor matematik, z3-mat-001…023). Yazım dosyasından değer/işlev almaz;
// her soru soru metninden yeniden çözülür (tarama, benzetim, kesin aritmetik). Ardından, her sorunun 5 şıkkı içinde
// beklenen cevabın TAM bir kez geçtiği ve şıkların birbirinden farklı olduğu denetlenir.
import fs from "node:fs";
const oku = n => JSON.parse(fs.readFileSync(new URL(`./cikti/${n}.json`, import.meta.url), "utf8"));
// r05: z3 soruları zor ve orta dosyalara dağıldı; ikisi birleştirilip id sırasıyla doğrulanır.
const L = [...oku("r06-zor"), ...oku("r06-orta-banka")].filter(q => q.id.startsWith("z3-mat-")).sort((a, b) => a.id.localeCompare(b.id));
const R = [];
// 001 · (x−n)(y−n)=n² sıralı çift sayısını doğrudan x taraması ile say
{ let n = 1; for (; ; n++) { let c = 0; for (let x = n + 1; x <= n * n + n; x++) if ((n * x) % (x - n) === 0) c++; if (c === 45) break; if (n > 400) { n = NaN; break; } } R.push(n); }
// 002
{ let c = 0; for (let n = 1; n <= 2025; n++) { let s = 0, m = n; while (m) { s += m % 10; m = (m - m % 10) / 10; } if (n + s === 2025) c++; } R.push(c); }
// 003
{ let c = 0; for (let n = 1; n < 1000; n++) { let p = 1; for (const ch of String(n)) p *= Number(ch); if (p === 12) c++; } R.push(c); }
// 004 · özyinelemesiz Öklid
{ const g = (a, b) => { while (b) [a, b] = [b, a % b]; return a; }; let c = 0; for (let a = 1; a < 200; a++) for (let b = a + 1; b < 200; b++) { const d = g(a, b); if (d + (a * b) / d === 75) c++; } R.push(c); }
// 005 · sayısal
{ const x = (3 + Math.sqrt(5)) / 2; R.push(Math.round(x ** 5 + x ** -5)); }
// 006
{ let c = 0, top = 0; for (let n = 1; n <= 40; n++) { top += n * n; if (top % 5 === 0) c++; } R.push(c); }
// 007 · 10000–99999 tara
{ let c = 0; for (let n = 10000; n <= 99999; n++) { const s = String(n); if (s === s.split("").reverse().join("") && n % 11 === 0) c++; } R.push(c); }
// 008
{ let c = 0; for (let a = 1; a <= 9; a++) for (let b = 1; b <= 9; b++) { const t = 11 * (a + b); if (Number.isInteger(Math.sqrt(t))) c++; } R.push(c); }
// 009 · bütün bölenleri tek tek listeleyip 2'nin üssünü topla
{ const N = 3628800; let k = 0; for (let d = 1; d <= N; d++) if (N % d === 0) { let m = d; while (m % 2 === 0) { m /= 2; k++; } } R.push(k); }
// 010
{ let c = 0; for (let a = 1; a <= 2025; a++) if (2025 % a === 0) for (let b = 1; b <= 2025; b++) if (2025 % (a * b) === 0) c++; R.push(c); }
// 011
{ let t = 0n, f = 1n; for (let k = 1n; k <= 9n; k++) { f *= k; t += k * f; } R.push(String(t).split("").reduce((s, c) => s + Number(c), 0)); }
// 012 · 60 birimlik havuz: A 10/sa, B 8/sa
{ let sev = 0, sa = 0; while (sev < 60) { sa++; sev += sa % 2 ? 10 : -8; } R.push(sa); }
// 013 · 24 birim: A 4, B 3, C −2
{ let sev = 0, sa = 0; const h = [4, 3, -2]; while (sev < 24) { sev += h[sa % 3]; sa++; } R.push(sa); }
// 014 · x + y = 80, 96(x+y) = 5xy
{ let r = []; for (let x = 1; x < 80; x++) { const y = 80 - x; if (96 * (x + y) === 5 * x * y && x <= y) r.push(x); } R.push(r[0]); }
// 015 · r'yi binde birlik adımla tara
{ let r = []; for (let k = 1; k <= 8000; k++) { const x = k / 1000, N1 = 28 * (1 + x), N2 = 36 * (1 + x / 1.5); if (Math.abs(N1 - N2) < 1e-6) r.push(Math.round(N1)); } R.push(r[0]); }
// 016 · yüzde artışı tara
{ const D = 100, v = 10; let r; for (let p = 0; p <= 300; p++) { const t = D / 2 / (0.75 * v) + D / 2 / (v * (1 + p / 100)); if (Math.abs(t - D / v) < 1e-9) r = p; } R.push(r); }
// 017 · akıntı hızı c'yi tara: kayığın suya göre hızı 12, 20 dk sonra dönüş
{ let r = []; for (let c = 1; c <= 11; c += 0.5) { const v = 12; let t = 0; const dt = 1e-5; let kayik = 0, sise = 0; for (; t < 5; t += dt) { if (t < 1 / 3) { kayik -= (v - c) * dt; } else { kayik += (v + c) * dt; } sise += c * dt; if (t > 1 / 3 && kayik >= sise) break; } if (Math.abs(sise - 4) < 0.01) r.push(c); } R.push(r[0]); }
// 018 · sıçramaları (Zeno) benzet: köpek her bacakta mesafeyi 12 hızıyla alır
{ let gap = 90, kopek = 0, konum = "ali"; for (let i = 0; i < 200; i++) { const kapanma = konum === "ali" ? 12 - 4 : 12 + 5; const t = gap / kapanma; kopek += 12 * t; gap = gap - (4 + 5) * t; konum = konum === "ali" ? "veli" : "ali"; } R.push(Math.round(kopek)); }
// 019 · t'yi tara: 4v1 = t·v2 ve 9v2 = t·v1 aynı anda sağlanabilmeli
{ let r = []; for (let k = 100; k <= 2000; k++) { const t = k / 100; const o = t * t / 36; if (Math.abs(o - 1) < 1e-9) r.push(t); } R.push(r[0]); }
// 020 · tüm 5'liler
{ let en = 1e9; for (let a = 1; a <= 10; a++) for (let b = a; b <= 10; b++) for (let d = 10; d <= 60; d++) for (let e = d; e <= 60; e++) { if (a + b + 10 + d + e !== 60) continue; const s = [a, b, 10, d, e], say = new Map(); for (const x of s) say.set(x, (say.get(x) || 0) + 1); const mx = Math.max(...say.values()); const mod = [...say].filter(([, c]) => c === mx).map(([k]) => k); if (mod.length === 1 && mod[0] === 8 && mx >= 2) en = Math.min(en, e); } R.push(en); }
// 021
{ let r = []; for (let x = 1; x <= 200; x++) { const y = x + 10; if (12 * (x + y) === x * y) r.push(y); } R.push(r[0]); }
// 022 · doğrusal sistem (yer değiştirme): a+b=1/12, b+c=1/15, a+c=1/20
{ const ab = 1 / 12, bc = 1 / 15, ac = 1 / 20, a = (ab + ac - bc) / 2, b = ab - a, c = bc - b; R.push(Math.round(1 / c)); }
// 023 · en kötü durum: bir rengi hiç içermeyen en büyük çekiliş
{ let en = 0; const m = [6, 8, 10]; for (let r = 0; r <= 6; r++) for (let b = 0; b <= 8; b++) for (let y = 0; y <= 10; y++) if (r === 0 || b === 0 || y === 0) en = Math.max(en, r + b + y); R.push(en + 1); }
// 024 · 100 litre, her litreyi %-lik karışım olarak adım adım izle (tuz litresi)
{ let tuz = 40, hac = 100; const cek = (l, oran) => { tuz -= tuz * l / hac; tuz += l * oran; }; cek(20, 0); cek(25, 0.6); R.push(Math.round(tuz / hac * 100)); }
// 025 · her TL maliyetli birimi ayrı ayrı say: 800 birim
{ let gelir = 0; for (let b = 0; b < 800; b++) { if (b < 400) gelir += 1.2; else if (b < 600) gelir += 0.9; else if (b < 650) gelir += 1; /* 650–799 bozuk */ } R.push(Math.round(800 - gelir)); }
// 026 · yedi bölgenin bütün tam sayı çözümlerini tara; yalnız-bir-dil değeri tek mi?
{ const hep = new Set(); const u = 3; for (let e = 0; e <= 30; e++) for (let a = 0; a <= 30; a++) for (let f = 0; f <= 30; f++) for (let ea = 0; ea <= 30; ea++) for (let ef = 0; ef <= 30; ef++) for (let af = 0; af <= 30; af++) { const tam = e + a + f + ea + ef + af + u; if (tam !== 30) continue; if (e + ea + ef + u !== 18 || a + ea + af + u !== 14 || f + ef + af + u !== 10) continue; hep.add(e + a + f); } R.push(hep.size === 1 ? [...hep][0] : NaN); }
// 027 · yolu 1…500 km tara
{ let r = []; for (let T = 1; T <= 500; T++) { const k1 = T - T / 3, k2 = k1 - k1 / 4; if (Math.abs(k2 - 36) < 1e-9) r.push(T / 3); } R.push(r[0]); }
// ---- karşılaştırma + şık denetimi
let hata = 0; const satir = [];
if (R.length !== L.length) { console.log("SORU SAYISI UYUŞMUYOR", R.length, L.length); process.exit(1); }
L.forEach((q, i) => { const bek = String(R[i]), say = q.o.filter(o => o.replace("−", "-") === bek).length, farkli = new Set(q.o).size === 5, ok = q.o[q.a].replace("−", "-") === bek && say === 1 && farkli; if (!ok) hata++; satir.push(`${q.id} | beklenen ${bek} | doğru şık ${q.o[q.a]} | beklenen şıklarda ${say} kez, 5 şık farklı: ${farkli} | ${ok ? "UYUŞTU" : "UYUŞMADI"}`); });
console.log(satir.join("\n")); console.log(`\nToplam ${L.length} yeni sayısal soru · uyuşmayan ${hata}`); process.exit(hata ? 1 : 0);
