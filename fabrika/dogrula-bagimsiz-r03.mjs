// Bağımsız sayısal doğrulama (r03-zor60): yazım dosyalarından HİÇBİR değer/işlev almaz.
// Her soru, soru metninden elle çıkarılan koşullarla farklı bir yöntemle (cebirsel indirgeme, tam tarama, benzetim, BigInt) yeniden çözülür.
// Çıktı: soru başına [beklenen, JSON'daki doğru şık, durum]. Uyuşmazlık varsa çıkış kodu 1.
import fs from "node:fs";
const oku = n => JSON.parse(fs.readFileSync(new URL(`./cikti/${n}.json`, import.meta.url), "utf8"));
// r05: z2 matematik soruları güncel zor ve orta dosyalarından okunur (r03-zor60.json özgün hâliyle kalır); id sırasıyla 001…040.
const L = [...oku("r05-zor"), ...oku("r05-orta-banka")].filter(q => q.id.startsWith("z2-mat-")).sort((a, b) => a.id.localeCompare(b.id));
if (L.length !== 40) { console.log("z2-mat sayısı 40 değil:", L.length); process.exit(1); }
const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a), lcm = (a, b) => a / gcd(a, b) * b;
const R = []; // mat-001 … mat-040 sırasıyla
// ---------- Sayılar (001–020)
{ let r; for (let a = 1; a <= 600; a++) for (let b = 1; b < a; b++) if (a - b === 84 && gcd(a, b) === 12 && lcm(a, b) === 360) r = a + b; R.push(r); }                         // 001
{ const v = []; for (let n = 100; n <= 999; n++) { const A = n / 100 | 0, B = (n / 10 | 0) % 10, C = n % 10, t = 100 * C + 10 * B + A; if (new Set([A, B, C]).size === 3 && C > 0 && n - t === 396 && n % 6 === 0) v.push(n); } R.push(Math.max(...v) - Math.min(...v)); }   // 002
{ let en = 0; for (let a = 1; a <= 2025; a++) { let s = 0; for (let n = 0; n < 200; n++) { s += a + n; if (s === 2025) en = Math.max(en, n + 1); if (s > 2025) break; } } R.push(en); }   // 003
{ let r; for (let a = 1; a < 10; a++) for (let b = a + 1; b < 50; b++) for (let c = b + 1; c < 200; c++) if (b * c + a * c + a * b === a * b * c) r = a * b * c; R.push(r); }   // 004
{ let m = -1e9; for (let a = -100; a <= 100; a++) for (let b = -100; b <= 100; b++) if (a * b - 3 * a + 2 * b === 20) m = Math.max(m, a + b); R.push(m); }                        // 005
{ let c = 0; for (let A = 1; A <= 9; A++) for (let B = 0; B <= 9; B++) if (A !== B && (1001 * A + 110 * B) % 7 === 0) c++; R.push(c); }                                      // 006
{ let c = 0; for (let n = 100; n <= 999; n++) if ((n + 1) % 6 === 0 && (n + 1) % 8 === 0 && (n + 1) % 10 === 0 && (n + 1) % 12 === 0) c++; R.push(c); }                       // 007  (n+1 ortak kat)
{ const bol9 = [1, 3, 9]; const s = new Set(); for (const d of bol9) for (const sg of [1, -1]) s.add(sg * d - 2); let t = 0; for (const n of s) { if ((n * n + 3 * n + 11) % (n + 2) !== 0) throw new Error("N2"); t += n; } R.push(t); }   // 008  (n+2 | 9)
{ const bs = n => { let c = 1, m = n; for (let p = 2; p * p <= m; p++) { let e = 0; while (m % p === 0) { m /= p; e++; } c *= e + 1; } if (m > 1) c *= 2; return c; }; let n = 1; while (bs(n) !== 24) n += 2; R.push(n); }   // 009
{ let f = 1; for (let i = 2; i <= 12; i++) f *= i; let c = 0; for (let d = 1; d * d <= f; d++) { if (f % (d * d) === 0) c++; } R.push(c); }                                    // 010  (kare bölen d² | 12!)
{ let c = 0; for (let x = 13; x <= 400; x++) for (let y = x + 1; y <= 2000; y++) if (12 * (x + y) === x * y) c++; R.push(c); }                                              // 011
{ let c = 0; for (let k = 1; k <= 30; k++) { const kok = new Set(); if (k > 4) { kok.add((8 + k) / 2); kok.add((8 - k) / 2); } else if (k === 4) c += 0; if (kok.size === 2) c++; } R.push(c); }   // 012 (k>4 → 2 kök, k=4 → sonsuz, k<4 → yok)
{ const p = []; const asal = n => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; }; for (let q = 2; q < 3000; q++) if ([2, 6, 8, 14].every(d => asal(q + d)) && asal(q)) p.push(q); R.push(p.length === 1 ? 5 * p[0] + 2 + 6 + 8 + 14 : NaN); }   // 013
{ let c = 0; for (let n = 1; n <= 100; n++) if ((2n ** BigInt(n) + 3n ** BigInt(n)) % 5n === 0n) c++; R.push(c); }                                                          // 014
{ let m = -1; for (let A = 0; A <= 9; A++) for (let B = 0; B <= 9; B++) if (Number(`4${A}3${B}2`) % 99 === 0) m = Math.max(m, A * B); R.push(m); }                             // 015
{ let c = 0; for (let y = 1; y < 100; y++) for (let x = y + 1; x < 100; x++) if (x * x - y * y === 72) c++; R.push(c); }                                                      // 016
{ const kac = new Set(); let f = 1n; for (let n = 1n; n <= 60n; n++) { f *= n; let z = 0, t = f; while (t % 10n === 0n) { t /= 10n; z++; } if (z === 6) kac.add(Number(n)); } R.push(kac.size); }   // 017
{ const mp = (b, e, m) => { let r = 1n, x = BigInt(b) % m, k = BigInt(e); while (k > 0n) { if (k & 1n) r = r * x % m; x = x * x % m; k >>= 1n; } return r; }; R.push(Number((mp(7, 2025, 100n) + mp(3, 2025, 100n)) % 100n)); }   // 018
R.push(Math.round(Math.sqrt(11 + 6 * Math.sqrt(2)) + Math.sqrt(11 - 6 * Math.sqrt(2))));                                                                                     // 019
{ let c = 0; for (let a = 1; a <= 60; a++) for (let b = a; b <= 60; b++) { let k = Math.max(a, b); while (k % a || k % b) k++; if (k === 60) c++; } R.push(c); }               // 020
// ---------- Problemler (021–040)
{ let r; for (let L2 = 1; L2 <= 600; L2++) for (let v = 1; v <= 60; v++) if ((240 + L2) === 18 * v && (400 + L2) === 26 * v) r = (600 + L2) / v; R.push(r); }                  // 021
{ // saniye saniye benzetim: Ali t=0'da 6 km/sa; Veli t=7200 sn'de 10 km/sa, hareketinin 3600. sn'sinde 1200 sn mola
  let ali = 0, veli = 0, t = 0, yol = 0; for (; t < 100000; t++) { ali += 6000 / 3600; if (t >= 7200) { const g = t - 7200; const hareket = !(g >= 3600 && g < 4800); if (hareket) { veli += 10000 / 3600; } } if (t > 7200 && veli >= ali) break; } R.push(Math.round(veli / 1000)); }   // 022
{ // N = 30(1 + r), N = 90(1 − r): r'yi 1/100 adımla tara
  let r; for (let k = 0; k <= 100; k++) { const x = k / 100; if (Math.abs(30 * (1 + x) - 90 * (1 - x)) < 1e-9) r = 30 * (1 + x); } R.push(Math.round(r)); }                    // 023
{ // 24 birim iş: A=24/12, B=24/24, C=24/8 → gün gün
  let is = 24, gun = 0; while (is > 0) { gun++; let h = 0; if (gun <= 2) h = 2 + 1 + 3; else if (gun === 3) h = 2 + 1; else h = 1; is -= h; } R.push(gun); }                // 024
{ // litre tuz: A: 40 L %20 = 8 L tuz; B: 20 L %40 = 8 L tuz
  let aL = 40, aT = 8, bL = 20, bT = 8; const t1 = 20; const tuz1 = aT * t1 / aL; aL -= t1; aT -= tuz1; bL += t1; bT += tuz1; const tuz2 = bT * t1 / bL; bL -= t1; bT -= tuz2; aL += t1; aT += tuz2; R.push(Math.round(100 * aT / aL)); }   // 025
{ let r = []; for (let c = 1; c <= 40; c++) for (let a = 18; a <= 70; a++) { const ba = a + 4; if (a + ba === 9 * c && (a + 6) + (ba + 6) + (c + 6) === 98) r.push(a); } R.push(r.length === 1 ? r[0] : NaN); }   // 026
{ let r = []; for (let x = 0; x <= 3000; x++) { const kar = 0.1 * x, zarar = 0.2 * (3000 - x); if (Math.abs(kar - zarar) < 1e-9) r.push(x); } R.push(r.length === 1 ? r[0] : NaN); }                                   // 027 (r05: iki malın maliyeti 3000, toplamda kâr-zarar yok; x'i bütün tam sayılarda tara)
{ let r = []; for (let x = 1; x <= 400; x++) { const D = 540, t = D / 3 / 60 + (2 * D / 3) / x; if (Math.abs(D / t - 72) < 1e-9) r.push(x); } R.push(r.length === 1 ? r[0] : NaN); }   // 028 (yol değerinden bağımsız)
{ let dolu = 0, sa = 0; while (dolu < 36) { sa++; dolu += sa <= 4 ? 6 - 3 : 6 - 2; } R.push(sa); }                                                                          // 029
{ let r = []; for (let kiz = 1; kiz <= 27; kiz++) { const erk = 28 - kiz; const gk = kiz * 0.4, ge = erk * 0.25; if (Number.isInteger(gk) && Number.isInteger(ge) && Math.abs(gk / (gk + ge) - 0.8) < 1e-9) r.push(gk + ge); } R.push(r.length === 1 ? r[0] : NaN); }   // 030
{ let r = []; for (let T = 4; T <= 2000; T += 4) { let kalan = T - T / 4; const gun2 = kalan * 2 / 5; if (!Number.isInteger(gun2)) continue; kalan -= gun2; if (kalan - 60 === 30) r.push(T); } R.push(r.length === 1 ? r[0] : NaN); }   // 031
{ const g = 30, e = 20; const ort = (66 * g + 56 * e) / (g + e); if (Math.abs(ort - 62) > 1e-9) throw new Error("PR10"); R.push((66 * g + 56 * e + 78 * g) / (g + e + g)); }   // 032 (3:2 oranı için 30 kız, 20 erkek)
R.push(82 * 3600 * 3600 / 3690 / 3600);                                                                                                                                         // 033
{ let r = []; for (let n = 1; n <= 200; n++) for (let P = 1; P <= 2000; P++) if (P - 5 * n === 12 && P === 7 * (n - 1) + 3) r.push(P); R.push(r.length === 1 ? r[0] : NaN); }   // 034
{ let ali = 0, bob = 0, yakala = 0, t = 0; const pist = 400; while (yakala < 3) { t += 0.5; const prev = Math.floor((6 * (t - 0.5) - 4 * (t - 0.5)) / pist); const cur = Math.floor((6 * t - 4 * t) / pist); if (cur > prev) yakala += cur - prev; } R.push(6 * t / pist); }   // 035
{ let r = []; for (let D = 1; D <= 1000; D++) for (let v = 1; v <= 100; v++) if (D === 4 * (v + 5) && D === 6 * (v - 5)) r.push(D); R.push(r.length === 1 ? r[0] : NaN); }       // 036
{ let r = []; for (let a = 0; a <= 40; a++) for (let b = 0; a + b <= 40; b++) { const c = 40 - a - b; if (5 * a + 10 * b + 20 * c === 560 && a === 2 * b) r.push(c); } R.push(r.length === 1 ? r[0] : NaN); }   // 037
{ const maliyet = 100 * 0.8 * 0.9 / 1.08; R.push(Math.round((100 / maliyet - 1) * 100)); }                                                                                      // 038
{ const toplam = 12 * 8 * 20; let kalan = toplam, gun = 0; while (kalan > 0) { gun++; kalan -= gun <= 5 ? 12 * 8 : 10 * 12; } R.push(gun); }                                  // 039
{ const pay = [3000 * 8, 4000 * 6, 6000 * 3]; R.push(11000 * pay[2] / (pay[0] + pay[1] + pay[2])); }                                                                          // 040
// ---------- karşılaştırma
const ay = s => String(s).replace("−", "-").trim();
let hata = 0; const satir = [];
L.forEach((q, i) => { const beklenen = ay(R[i]), json = ay(q.o[q.a]), ok = beklenen === json; if (!ok) hata++; satir.push(`${q.id} | beklenen ${beklenen} | dosyadaki doğru şık ${json} | ${ok ? "UYUŞTU" : "UYUŞMADI"}`); });
console.log(satir.join("\n")); console.log(`\nToplam ${L.length} sayısal soru · uyuşmayan ${hata}`);
if (R.length !== L.length) { console.log("SORU SAYISI UYUŞMUYOR", R.length, L.length); process.exit(1); }
process.exit(hata ? 1 : 0);
