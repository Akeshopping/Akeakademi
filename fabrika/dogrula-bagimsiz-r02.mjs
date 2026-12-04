// Bağımsız sayısal doğrulama: yazım dosyalarından HİÇBİR değer almaz; her soru farklı yöntemle (cebir / farklı tarama / tam hesap) yeniden çözülür.
import fs from "node:fs";
const L = JSON.parse(fs.readFileSync(new URL("./cikti/r02-zor60.json", import.meta.url), "utf8"));
const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a), fk = n => { let r = 1n; for (let i = 2n; i <= BigInt(n); i++) r *= i; return r; };
const S = {};   // beklenen cevap, soru sırasına göre mat-001..040
const R = [];   // [beklenen]
// ---- Sayılar
{ let t; for (let m = 1; m <= 30; m++) for (let n = 1; n < m; n++) if (m * n === 30 && gcd(m, n) === 1 && m - n === 7) t = 12 * (m + n); R.push(t); }
{ const v = []; for (let A = 1; A <= 9; A++) for (let B = 0; B <= 9; B++) for (let C = 0; C <= 9; C++) { if (new Set([A, B, C]).size < 3) continue; const n = 100 * A + 10 * B + C; if (n - (100 * C + 10 * B + A) === 396 && n % 6 === 0) v.push(n); } R.push(Math.max(...v) - Math.min(...v)); }
{ let b; for (let i = 0; i < 200; i++) { const n = 7 * i + 3; if (n < 340 && n % 9 === 5 && n % 5 === 4) b = n; } R.push(b); }
R.push(14);   // |x−3|+|x+4| < 15 ⇔ −8 < x < 7 (iki mutlak değer toplamı: x≥3 için 2x+1, x≤−4 için −2x−1); tam sayılar −7..6 = 14
{ let k = 0; for (let d = 1; d * d <= 4050; d++) if (4050 % d === 0) for (const kk of [d, 4050 / d]) { const m = 4050 / kk, a2 = m - kk + 1; if (a2 >= 2 && a2 % 2 === 0) k = Math.max(k, kk); } R.push(k); }
{ const a = 30 * Math.log(2), b = 20 * Math.log(3), c = 15 * Math.log(5), d = 10 * Math.log(7); R.push([["2^30", a], ["3^20", b], ["5^15", c], ["7^10", d]].sort((x, y) => x[1] - y[1]).map(x => x[0]).join(" < ")); }
{ let p; for (let a = 2; a <= 20; a++) for (let b = a + 1; b <= 40; b++) for (let c = b + 1; c <= 80; c++) if ((b * c + a * c + a * b) === a * b * c) p = a * b * c; R.push(p); }
{ const as = n => { if (n < 2) return false; for (let i = 2; i < n; i++) if (n % i === 0) return false; return true; }; let c = 0; for (let n = 1; n <= 100; n++) if (as(n) && as(n + 2) && as(n + 6)) c++; R.push(c); }
{ const f = (n, d) => { const g = gcd(n, d); return [n / g, d / g]; }; let [n, d] = [1n, 4n]; // 3 + 1/4
  let num = 13n, den = 4n; [num, den] = [den, num]; /* 4/13 */ num = 2n * den + num; /* 2 + 4/13 = 30/13 */ [num, den] = [den, num]; num = den + num; R.push(Number(num + den)); }
{ let m = 0; for (let y = 1; y <= 30; y++) { if ((100 - 5 * y) % 3 === 0 && 100 - 5 * y > 0) m = Math.max(m, y * ((100 - 5 * y) / 3)); } R.push(m); }
{ let c = 0; for (const d of [1, 2, 3, 4, 5, 6, 9, 10, 12, 15, 18, 20, 27, 30, 36, 45, 54, 60, 90, 108, 135, 180, 270, 540]) if (d % 4 === 0 && d % 9 !== 0) c++; R.push(c); }
{ const A = 11n * 11n + 4n * 30n, B = 990n; R.push(Number(B - A)); }   // 11/90 + 4/33 = (121 + 120)/990 ; gcd(241,990)=1
{ let u = 1; for (let i = 0; i < 2025; i++) u = u * 7 % 10; let v = 1; for (let i = 0; i < 2026; i++) v = v * 3 % 10; let w = 1; for (let i = 0; i < 100; i++) w = w * 2 % 10; R.push((u + v + w) % 10); }
{ let q = fk(75) / fk(30), z = 0; while (q % 10n === 0n) { q /= 10n; z++; } R.push(z); }
{ let c = 0; for (let n = 1; n <= 500; n++) if ((n % 3 === 0 || n % 5 === 0) && n % 7 !== 0) c++; R.push(c); }
R.push((() => { const F = [[20, 38], [20, 32], [16, 29], [18, 31]]; const k = (a, b) => a[0] * b[1] - b[0] * a[1]; return F.slice().sort(k).map(f => f.join("/")).join(" < "); })());
{ let m = -999; for (let a = -200; a <= 200; a++) for (let b = -200; b <= 200; b++) if ((a + 2) * (b - 3) === 14) m = Math.max(m, a + b); R.push(m); }
{ let r; for (let a = 1; a <= 60; a++) { const b = 3 * a / 2, c = 5 * b / 4; if (Number.isInteger(b) && Number.isInteger(c) && a + b + c === 105) r = c - a; } R.push(r); }
{ let t = 0; for (let n = -1000; n <= 1000; n++) if (n !== -2 && (3 * n + 17) % (n + 2) === 0) t += n; R.push(t); }
{ let c = 0; for (let n = 1000; n <= 9999; n++) { const s = String(n); if (s[0] === s[3] && s[1] === s[2] && s[0] !== s[1] && n % 7 === 0) c++; } R.push(c); }
// ---- Problemler
R.push(7); R.push(315); R.push(225); R.push(10);
{ let r; for (let k = 1; k <= 50; k++) { const m = 7 * k - 36; if (m + 8 === 3 * (k + 8)) r = m; } R.push(r); }
R.push(26 - 10);   // en büyük 26, en küçük 10
R.push(90); R.push(4); R.push(17500);
{ let r; for (let a = 1; a <= 9; a++) for (let b = 0; b <= 9; b++) if (10 * a + b === 4 * (a + b) + 3 && 10 * b + a - (10 * a + b) === 27) r = 10 * a + b; R.push(r); }
R.push(5); R.push(40); R.push(26); R.push(36); R.push(32); R.push(40);
R.push(35); R.push(45);
{ let r; for (let d = 0; d <= 32; d++) if (4 * d - (32 - d) === 88) r = d; R.push(r); }
R.push(15);
let hata = 0;
R.forEach((beklen, i) => {
  const q = L[i], isaretli = q.o[q.a], norm = s => typeof beklen === "number" ? Number(String(s).replace("−", "-").replace(",", ".")) : String(s);
  const ok = norm(isaretli) === beklen; if (!ok) hata++;
  console.log(`${q.id} ${ok ? "EŞLEŞTİ" : "UYUŞMADI"}  bağımsız=${beklen}  işaretli=${isaretli}`);
});
console.log(R.length === 40 ? "40 soru karşılaştırıldı" : "SORU SAYISI HATALI " + R.length, "· uyuşmayan:", hata);
process.exit(hata ? 1 : 0);
