// Parti 2 (revize) · Sayılar (mat, d:3). Doğru şık kaba kuvvetle hesaplanır; çeldiriciler gerçek öğrenci hatalarının KODLA uygulanmış hâlidir.
import { soru, tr } from "../lib.mjs";
const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a), lcm = (a, b) => a / gcd(a, b) * b;
const T = "mat", K = "Sayılar", ben = a => [...new Set(a)];
const tek = (v, ad) => { if (v.length !== 1) throw new Error("tek çözüm değil: " + ad + " " + v); return v[0]; };

// S1 · EBOB-EKOK + fark koşulu
{ const P = []; for (let a = 1; a <= 400; a++) for (let b = 1; b < a; b++) if (gcd(a, b) === 12 && lcm(a, b) === 360) P.push([a, b]);
  const d = tek(P.filter(([a, b]) => a - b === 84), "S1"), dog = d[0] + d[1];
  const yan = ben(P.filter(p => p !== d.p && p[0] + p[1] !== dog).map(([a, b]) => a + b)).concat([84 + d[1]]);
  soru({ on: "z2", s: T, t: K, d: 3, q: "a ve b pozitif tam sayılar, a > b, EBOB(a, b) = 12, EKOK(a, b) = 360 ve a − b = 84 olduğuna göre a + b kaçtır?", dogru: dog, yanlis: yan,
    x: () => `a = 12m, b = 12n ve m, n aralarında asal olmalı; EKOK = 12·m·n = 360 olduğundan m·n = 30. Aralarında asal çiftler (m, n): (30,1), (15,2), (10,3), (6,5). a − b = 12(m − n) = 84 ise m − n = 7 yalnız (10, 3) çiftinde sağlanır. a = ${d[0]}, b = ${d[1]}, a + b = ${dog}. Fark koşulunu unutup diğer çiftlerin toplamını almak ${yan.slice(0, 3).join(", ")} gibi yanlış sonuçlara götürür.` }); }

// S2 · basamak analizi
{ const hep = []; for (let n = 100; n <= 999; n++) { const A = n / 100 | 0, B = (n / 10 | 0) % 10, C = n % 10; if (A === B || B === C || A === C) continue; if (C === 0) continue; const r = C * 100 + B * 10 + A; if (n - r === 396) hep.push(n); }
  const ok = hep.filter(n => n % 6 === 0), f = l => Math.max(...l) - Math.min(...l), dog = f(ok);
  const yan = [f(hep.filter(n => n % 3 === 0)), f(hep.filter(n => n % 2 === 0)), f(hep), Math.max(...ok), Math.min(...ok)];
  soru({ on: "z2", s: T, t: K, d: 3, q: "ABC ve CBA üç basamaklı, rakamları birbirinden farklı doğal sayılardır (A ≠ 0, C ≠ 0). ABC − CBA = 396 olduğuna ve ABC sayısı 6'ya tam bölündüğüne göre, bu koşulları sağlayan en büyük ABC ile en küçük ABC sayısının farkı kaçtır?", dogru: dog, yanlis: yan,
    x: () => `ABC − CBA = 99(A − C) = 396 ise A − C = 4. CBA de üç basamaklı olduğundan C ≠ 0'dır. 6'ya bölünme için C çift ve rakam toplamı 3'ün katı olmalı. C = 2, 4 için A = 6, 8; rakam toplamı koşuluyla sağlayanlar: ${ok.join(", ")}. En büyük ${Math.max(...ok)}, en küçük ${Math.min(...ok)}; fark ${dog}. Yalnız 3'e (${yan[0]}) ya da yalnız 2'ye (${yan[1]}) bölünmeyi aramak koşulu eksik uygular.` }); }

// S5 · ardışık pozitif tam sayılar
{ let k = 0, a0; for (let n = 1; n < 2025; n++) { const r = 2025 - n * (n - 1) / 2; if (r > 0 && r % n === 0) { k = n; a0 = r / n; } }
  let say = 0; for (let n = 1; n < 2025; n++) { const r = 2025 - n * (n - 1) / 2; if (r > 0 && r % n === 0) say++; }
  const yan = [say, Math.floor(Math.sqrt(2 * 2025)), Math.floor(Math.sqrt(2025)), 2025 / 45, 2025 / 25 ];
  soru({ on: "z2", s: T, t: K, d: 3, q: "Toplamı 2025 olan ardışık pozitif tam sayılar yazılıyor. Bu toplamda en çok kaç terim bulunabilir?", dogru: k, yanlis: yan,
    x: () => `k terimli, ilk terimi a olan toplam k·a + k(k − 1)/2 = 2025 olur. a pozitif tam sayı olmalı; k büyüdükçe a küçülür. Deneme ile en büyük uygun k = ${k} bulunur ve a = ${a0}. (${k}·${a0} + ${k * (k - 1) / 2} = 2025.) Toplam ${say} farklı k değeri uygundur; bu sayıyı ya da √4050 ≈ ${yan[1]} gibi tahmini yanıt olarak seçmek yanlıştır.` }); }

// S7 · ters toplamı 1 olan farklı üç pozitif tam sayı
{ const S = []; for (let a = 1; a <= 60; a++) for (let b = a; b <= 60; b++) for (let c = b; c <= 60; c++) if (b * c + a * c + a * b === a * b * c) S.push([a, b, c]);
  const dis = S.filter(([a, b, c]) => a < b && b < c), t = tek(dis, "S7"), dog = t[0] * t[1] * t[2];
  const yan = ben(S.filter(s => s !== t && !(s[0] === t[0] && s[1] === t[1] && s[2] === t[2])).map(([a, b, c]) => a * b * c).concat([t[0] + t[1] + t[2], 2 * 3 * 4]));
  soru({ on: "z2", s: T, t: K, d: 3, q: "a < b < c olacak biçimde a, b, c pozitif tam sayılar için 1/a + 1/b + 1/c = 1 eşitliği sağlanıyor. Buna göre a·b·c çarpımı kaçtır?", dogru: dog, yanlis: yan,
    x: () => `a en küçük olduğundan 1/a ≥ 1/3; a = 1 olamaz (toplam 1'i aşar), a = 3 ise b = c = 3 olur ve a < b < c bozulur. Bu yüzden a = 2, 1/b + 1/c = 1/2 olur: (b − 2)(c − 2) = 4 ⇒ (b, c) = (3, 6) (b < c). a·b·c = ${dog}. Sıralama koşulunu unutup (3,3,3) ya da (2,4,4) almak ${yan.slice(0, 2).join(", ")} verir.` }); }

// S17 · çarpanlara ayırma, en büyük toplam
{ const S = []; for (let a = -60; a <= 60; a++) for (let b = -60; b <= 60; b++) if (a * b - 3 * a + 2 * b === 20) S.push([a, b]);
  const dog = Math.max(...S.map(([a, b]) => a + b)), yanl = [], dene = k => { const r = []; for (let a = -60; a <= 60; a++) for (let b = -60; b <= 60; b++) if ((a + 2) * (b - 3) === k) r.push(a + b); return Math.max(...r); };
  yanl.push(dene(20), dene(14 + 12), Math.max(...S.filter(([a, b]) => a > 0 && b > 0 && (a + 2) * (b - 3) === 14).map(([a, b]) => a * b)), Math.min(...S.map(([a, b]) => a + b)), S.length);
  soru({ on: "z2", s: T, t: K, d: 3, q: "a ve b tam sayılar olmak üzere ab − 3a + 2b = 20 eşitliği sağlanıyor. Buna göre a + b toplamının alabileceği en büyük değer kaçtır?", dogru: dog, yanlis: yanl,
    x: () => `ab − 3a + 2b = (a + 2)(b − 3) + 6 olduğundan (a + 2)(b − 3) = 14. 14'ün (negatifler dahil) çarpan çiftleri taranır; çözümler (a, b): ${S.map(([a, b]) => `(${a},${b})`).join(", ")}. En büyük toplam ${dog}. +6'yı unutup (a+2)(b−3) = 20 çözmek ${yanl[0]} verir; yalnız pozitif çiftlere bakmak negatif çözümleri dışarıda bırakır.` }); }

// S20 · palindrom + 7'ye bölünme
{ const say = f => { let c = 0; for (let A = 0; A <= 9; A++) for (let B = 0; B <= 9; B++) { const n = 1001 * A + 110 * B; if (f(A, B, n)) c++; } return c; };
  const dog = say((A, B, n) => A >= 1 && A !== B && n % 7 === 0), yan = [say((A, B, n) => A >= 1 && n % 7 === 0), say((A, B, n) => n % 7 === 0), say((A, B, n) => A >= 1 && A !== B && B === 7), say((A, B) => A >= 1 && A !== B), say((A, B, n) => A >= 1 && A !== B && n % 11 === 0)];
  soru({ on: "z2", s: T, t: K, d: 3, q: "A ≠ B olmak üzere, ABBA biçiminde yazılan dört basamaklı sayılardan kaç tanesi 7 ile tam bölünür?", dogru: dog, yanlis: yan,
    x: () => `ABBA = 1001A + 110B ve 1001 = 7·143 olduğundan sayının 7'ye bölünmesi için 110B'nin 7'nin katı olması gerekir; 110 ile 7 aralarında asal olduğundan B ∈ {0, 7}. A, 1'den 9'a kadar seçilir ve A ≠ B olmalıdır: B = 0 için 9, B = 7 için 8 değer. Toplam ${dog}. A ≠ B koşulunu atlamak ${yan[0]}, A = 0'ı da saymak ${yan[1]} verir.` }); }
// ===================== YENİ SORULAR (çok bağlantılı) =====================
const say = (a, b, f) => { let c = 0; for (let n = a; n <= b; n++) if (f(n)) c++; return c; };
const bol = n => { let c = 0; for (let d = 1; d * d <= n; d++) if (n % d === 0) c += d * d === n ? 1 : 2; return c; };
const asal = n => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
const Z = (def) => soru({ on: "z2", s: T, t: K, d: 3, uretme: false, ...def, yanlis: [...new Set(def.yanlis)].filter(v => v !== def.dogru).slice(0, 4) });

// N1 · "−1" örüntüsü: kalan = bölen − 1 ⇒ n + 1 ortak kat
{ const ok = n => n % 6 === 5 && n % 8 === 7 && n % 10 === 9 && n % 12 === 11, dog = say(100, 999, ok);
  const adim = (k, a = 100) => say(a, 999, n => (n + 1) % k === 0);
  Z({ q: "n pozitif tam sayısının 6, 8, 10 ve 12 ile bölümünden kalanlar sırasıyla 5, 7, 9 ve 11'dir. Buna göre n'nin üç basamaklı kaç farklı değeri vardır?", dogru: dog, yanlis: [adim(240), adim(60), adim(40), dog + 1, dog - 1],
    x: () => `Her kalan, bölenin 1 eksiğidir; yani n + 1 sayısı 6, 8, 10 ve 12'nin ortak katıdır. EKOK(6, 8, 10, 12) = 120 olduğundan n = 120k − 1. Üç basamaklı değerler 119, 239, …, 959 (k = 1, …, 8): ${dog} tane. EKOK'u 240 (${adim(240)} değer) ya da 60 (${adim(60)} değer) almak, 8 ile 10'un EKOK'unu (40) kullanmak ${adim(40)} değer verir.` }); }

// N2 · bölme algoritması ile tam bölünme koşulu
{ const N = []; for (let n = -500; n <= 500; n++) if (n !== -2 && (n * n + 3 * n + 11) % (n + 2) === 0) N.push(n);
  const dog = N.reduce((s, n) => s + n, 0), top = f => { let t = 0; for (let n = -500; n <= 500; n++) if (n !== -2 && f(n)) t += n; return t; };
  Z({ q: "(n² + 3n + 11) / (n + 2) ifadesinin değeri bir tam sayı olacak biçimde bütün n tam sayılarının toplamı kaçtır?", dogru: dog, yanlis: [top(n => (n * n + 3 * n + 11) % (n + 2) === 0 && n + 2 > 0), 0, top(n => n !== 2 && (n * n + 3 * n + 11) % (n - 2) === 0), top(n => (n * n + 3 * n + 2) % (n + 2) === 0 || (11) % (n + 2) === 0), N.length],
    x: () => `n² + 3n + 11 = (n + 2)(n + 1) + 9 olduğundan ifade (n + 1) + 9/(n + 2) biçimindedir; n + 2, 9'un bir böleni olmalıdır: n + 2 ∈ {±1, ±3, ±9}. Buradan n ∈ {${N.join(", ")}} ve toplam ${dog}. Yalnız pozitif bölenleri almak, 9 yerine 11'i (kalan hatası) ya da n − 2'yi bölen sanmak farklı toplamlar verir.` }); }

// N3 · bölen sayısı koşulu ile en küçük tek sayı
{ const L = []; for (let n = 1; n <= 20000; n += 2) if (bol(n) === 24) L.push(n); const dog = L[0];
  Z({ q: "Pozitif bölen sayısı 24 olan en küçük tek doğal sayı kaçtır?", dogru: dog, yanlis: [L[1], L[2], L[3], 8505],
    x: () => `Bölen sayısı, asal çarpanların üslerinin 1 fazlasının çarpımıdır; 24 = 3·2·2·2 = 4·3·2 = 6·2·2 biçimlerinde yazılabilir. Tek sayıda yalnız 3, 5, 7, 11, … asalları kullanılır ve küçük asallara büyük üs verilir. 3²·5·7·11 = ${dog} en küçüğüdür; diğer tek adaylar daha büyüktür: 3²·5·7·13 = 4095, 3³·5²·7 = 4725, 3²·5·7·17 = 5355, 3⁵·5·7 = 8505. 24 bölenli en küçük sayı olan 360 çifttir, 'tek' koşuluna uymaz.` }); }

// N4 · faktöriyelin tam kare bölenleri
{ const e = (n, p) => { let s = 0; for (let k = p; k <= n; k *= p) s += Math.floor(n / k); return s; };
  const P = [2, 3, 5, 7, 11], us = P.map(p => e(12, p)), dog = us.reduce((m, u) => m * (Math.floor(u / 2) + 1), 1), top = us.reduce((m, u) => m * (u + 1), 1);
  Z({ q: "12! sayısının pozitif bölenlerinden kaç tanesi tam karedir?", dogru: dog, yanlis: [top, 30, 144, 72, 18],
    x: () => `12! = 2^${us[0]} · 3^${us[1]} · 5^${us[2]} · 7 · 11 (üsler: ⌊12/2⌋+⌊12/4⌋+⌊12/8⌋ = 10, 3 için 5, 5 için 2). Bir bölen, ancak bütün üsleri çift ise tam karedir: 2 için 0, 2, …, 10 (6 seçenek); 3 için 0, 2, 4 (3); 5 için 0, 2 (2); 7 ve 11 için yalnız 0 (1'er seçenek). Sayı 6·3·2·1·1 = ${dog}. Bütün bölenleri saymak ${top}; 2'nin üssünü 9 bulmak (8'i unutmak) 30; 7 ve 11'e de iki seçenek vermek 144 sonucunu verir.` }); }

// N5 · 1/x + 1/y = 1/12 (x < y)
{ let c = 0, tum = 0; for (let x = 13; x <= 300; x++) { const y = 12 * x / (x - 12); if (Number.isInteger(y)) { tum++; if (y > x) c++; } }
  Z({ q: "x < y olmak üzere x ve y pozitif tam sayıları için 1/x + 1/y = 1/12 eşitliğini sağlayan kaç farklı (x, y) çifti vardır?", dogru: c, yanlis: [15, 8, 14, 6, 5],
    x: () => `Eşitlik (x − 12)(y − 12) = 144 biçimine getirilir (xy − 12x − 12y = 0 ⇒ (x − 12)(y − 12) = 144). x, y > 12 olmalı; 144'ün pozitif bölen sayısı 15'tir. Sıralı çiftler 15 tanedir; x = y = 24 çifti bunlardan biridir ve x < y koşulunu sağlamaz. Geriye (15 − 1)/2 = ${c} çift kalır. Sıralı çiftleri saymak 15, x = y'yi de saymak 8 verir.` }); }

// N8 · iki mutlak değerin toplamı = k, tam iki çözüm
{ const cozum = k => { let n = 0; for (let t = -400; t <= 600; t++) { const x = t / 2; if (Math.abs(x - 2) + Math.abs(x - 6) === k) n++; } return n; };
  let dog = 0; for (let k = 1; k <= 30; k++) if (cozum(k) === 2) dog++;
  Z({ q: "|x − 2| + |x − 6| = k denkleminin tam olarak iki farklı gerçek sayı çözümü olacak biçimde 1 ≤ k ≤ 30 aralığında kaç k tam sayısı vardır?", dogru: dog, yanlis: [27, 25, 30, 24, 29],
    x: () => `|x − 2| + |x − 6|, x'in 2 ve 6 noktalarına uzaklıklarının toplamıdır. Bu toplam en az 4'tür; 2 ≤ x ≤ 6 aralığında her yerde tam 4'e eşittir, dışarıda ise büyür. k < 4 için çözüm yoktur; k = 4 için sonsuz çözüm vardır; k > 4 için sol ve sağ dış bölgelerde birer çözüm olmak üzere tam iki çözüm vardır. k = 5, 6, …, 30 ⇒ ${dog} değer. k = 4'ü de saymak 27, k = 4 ve 5'i dışarıda bırakmak 24 verir.` }); }

// N9 · asal çarpan modülü argümanı (5'e göre)
{ const O = []; for (let p = 2; p <= 200000; p++) if ([0, 2, 6, 8, 14].every(d => asal(p + d))) O.push(p);
  if (O.length !== 1) throw new Error("N9 tek değil " + O); const p = O[0], dog = [0, 2, 6, 8, 14].reduce((s, d) => s + p + d, 0);
  Z({ q: "p bir asal sayı olmak üzere p, p + 2, p + 6, p + 8 ve p + 14 sayılarının hepsi asal ise bu beş sayının toplamı kaçtır?", dogru: dog, yanlis: [p, dog - (p + 14), [0, 2, 6, 8, 12].reduce((s, d) => s + p + d, 0), 3 * 0 + 5 * p + 30, dog + 10],
    x: () => `5'e bölümünden kalanlar bakılırsa p'nin 5'e göre kalanı 0, 1, 2, 3, 4'ten biridir. Sayıların p'ye eklenen değerleri 0, 2, 6, 8, 14'ün 5'e göre kalanları 0, 2, 1, 3, 4'tür; yani beş sayının tam biri mutlaka 5'e bölünür. 5'e bölünen sayı asal olacağına göre 5'in kendisi olmalıdır. p + d = 5 yalnız d = 0, p = 5 durumunda mümkündür: 5, 7, 11, 13, 19 (hepsi asal). Toplam ${dog}. p'nin kendisini (${p}), son sayıyı hesaba katmamayı (${dog - 19}) ya da 14 yerine 12 almayı (${[0, 2, 6, 8, 12].reduce((s, d) => s + p + d, 0)}) yanıt sanmak hatalıdır.` }); }

// N12 · 2^n + 3^n ve 5'e bölünme
{ const dog = say(1, 100, n => (2 ** n % 5 + 3 ** n % 5) % 5 === 0 || n < 30 && (2 ** n + 3 ** n) % 5 === 0);
  let c = 0; for (let n = 1; n <= 100; n++) { let a = 1, b = 1; for (let i = 0; i < n; i++) { a = a * 2 % 5; b = b * 3 % 5; } if ((a + b) % 5 === 0) c++; }
  Z({ q: "1 ≤ n ≤ 100 olmak üzere 2ⁿ + 3ⁿ sayısının 5 ile tam bölünmesini sağlayan kaç n tam sayısı vardır?", dogru: c, yanlis: [25, 49, 51, 100, 20],
    x: () => `3 ≡ −2 (mod 5) olduğundan 3ⁿ ≡ (−2)ⁿ olur ve 2ⁿ + 3ⁿ ≡ 2ⁿ + (−2)ⁿ (mod 5). n tek ise bu toplam 0, n çift ise 2·2ⁿ ≡ 2ⁿ⁺¹ olur ve 5'e bölünmez (2'nin kuvvetleri 5'in katı olamaz). Bu yüzden n'nin tek olması gerekir; 1'den 100'e kadar ${c} tek sayı vardır. Örnek: n = 1 için 5, n = 3 için 35; n = 2 için 13, n = 4 için 97. 2ⁿ'in devrini (2, 4, 3, 1) yanlış okuyup yalnızca dördün katlarını (25 tane) ya da n = 2, 4, … çiftlerini almak, aranan koşulu kaçırmaktır.` }); }

// N13 · 99 = 9 · 11 bölünebilme kuralları ve çarpımın en büyüğü
{ const P = []; for (let A = 0; A <= 9; A++) for (let B = 0; B <= 9; B++) if ((40302 + 1000 * A + 10 * B) % 99 === 0) P.push([A, B]);
  const dog = Math.max(...P.map(([A, B]) => A * B)), yalnız9 = Math.max(...[...Array(10).keys()].flatMap(A => [...Array(10).keys()].filter(B => (9 + A + B) % 9 === 0).map(B => A * B)));
  Z({ q: "A ve B birer rakam olmak üzere 4A3B2 beş basamaklı sayısı 99'a tam bölünüyor. Buna göre A · B çarpımının alabileceği en büyük değer kaçtır?", dogru: dog, yanlis: [yalnız9, 16, 24, 14, 12],
    x: () => `99 = 9·11. 9'a bölünme: rakam toplamı 4 + A + 3 + B + 2 = 9 + A + B, 9'un katı olmalı ⇒ A + B ∈ {0, 9, 18}. 11'e bölünme: (4 + 3 + 2) − (A + B) = 9 − (A + B), 11'in katı olmalı ⇒ A + B = 9 (0 ve 18 için fark 9 ve −9, 11'in katı değil). A + B = 9 iken çarpım en çok 4·5 = ${dog}. Yalnız 9 kuralını uygulamak A = B = 9 ile ${yalnız9} verir; A + B = 8 ya da 10 alarak 16 ya da 24 bulmak 11 kuralını yanlış uygular.` }); }

// N14 · iki kare farkı ve eşlik (parity) koşulu
{ let c = 0, tum = 0; for (let x = 1; x <= 100; x++) for (let y = 1; y < x; y++) if (x * x - y * y === 72) c++; for (let d = 1; d * d < 72; d++) if (72 % d === 0) tum++;
  Z({ q: "x ve y pozitif tam sayılar olmak üzere x² − y² = 72 eşitliğini sağlayan kaç farklı (x, y) sıralı çifti vardır?", dogru: c, yanlis: [tum, 2 * tum, 4, 8],
    x: () => `(x − y)(x + y) = 72 ve x − y ile x + y aynı eşliğe (ikisi de çift ya da ikisi de tek) sahip olmalıdır; çarpımları çift olduğundan ikisi de çifttir. x − y < x + y olacak biçimde çift çarpan çiftleri: (2, 36), (4, 18), (6, 12). Buradan (x, y) = (19, 17), (11, 7), (9, 3): ${c} çift. (1, 72), (3, 24), (8, 9) çiftlerinde sayıların eşliği farklı olduğundan x, y tam sayı çıkmaz. Bütün çarpan çiftlerini (${tum}) saymak eşlik koşulunu unutmaktır.` }); }

// N18 · n! sonunda tam 6 sıfır
{ const sifir = n => { let s = 0; for (let k = 5; k <= n; k *= 5) s += Math.floor(n / k); return s; }, dog = say(1, 200, n => sifir(n) === 6);
  Z({ q: "Sayının sonunda tam 6 tane sıfır bulunan n! (n pozitif tam sayı) sayısı için kaç farklı n değeri vardır?", dogru: dog, yanlis: [1, 30, 6, 25],
    x: () => `n! sonundaki sıfır sayısı, 5 çarpanlarının sayısıdır: ⌊n/5⌋ + ⌊n/25⌋ + … 25! için 5 + 1 = 6 olur. 26!, 27!, 28!, 29! için de değer 6'da kalır; 30!'de ⌊30/5⌋ + ⌊30/25⌋ = 7'ye çıkar. n = 25, 26, 27, 28, 29 ⇒ ${dog} değer. Yalnız 25'i bulmak (1) ya da ⌊n/5⌋ = 6 diyerek n = 30 almak (30) hatalıdır.` }); }

// N26 · iki farklı devirli üs: son iki basamak
{ const mp = (b, e) => { let r = 1n; for (let i = 0; i < e; i++) r = r * BigInt(b) % 100n; return Number(r); };
  const a = mp(7, 2025), b = mp(3, 2025), dog = (a + b) % 100;
  Z({ q: "7²⁰²⁵ + 3²⁰²⁵ sayısının son iki basamağından oluşan sayı (onlar ve birler basamağı) kaçtır?", dogru: dog, yanlis: [0, 10, 36, 92, 60],
    x: () => `Son iki basamak için 100'e göre kalanlara bakılır. 7⁴ = 2401 ≡ 1 (mod 100) olduğundan 7'nin kuvvetleri 4 adımda tekrarlar: 2025 = 4·506 + 1 ⇒ 7²⁰²⁵ ≡ 07. 3'ün kuvvetleri 20 adımda tekrarlar (3²⁰ ≡ 1): 2025 = 20·101 + 5 ⇒ 3²⁰²⁵ ≡ 3⁵ = 243 ≡ 43. Toplam 07 + 43 = ${dog}. 3 için de 4 adımlık devir kullanmak 10, 7'de devri bir basamak kaydırmak 92 verir; yalnız birler basamaklarını toplamak 0 verir.` }); }

// N27 · iç içe kök
{ const dog = Math.round(Math.sqrt(11 + 6 * Math.SQRT2) + Math.sqrt(11 - 6 * Math.SQRT2));
  Z({ q: "√(11 + 6√2) + √(11 − 6√2) işleminin sonucu kaçtır?", dogru: dog, yanlis: [36, 22, 12, 11, 3],
    x: () => `11 + 6√2 = (3 + √2)² ve 11 − 6√2 = (3 − √2)² olduğundan kökler 3 + √2 ve 3 − √2 olur (3 > √2 olduğundan ikincisi pozitiftir). Toplam ${dog}. İkisinin toplamının karesi 22 + 2√(121 − 72) = 22 + 14 = 36 çıkar; karekök almayı unutup 36'yı ya da 22'yi yanıt sanmak, 11 + 11'i toplamak hatalıdır.` }); }

// N31 · EKOK = 60 olan a ≤ b pozitif tam sayı çiftleri
{ let c = 0; for (let a = 1; a <= 60; a++) for (let b = a; b <= 60; b++) if (a / gcd(a, b) * b === 60) c++;
  Z({ q: "a ≤ b olmak üzere EKOK(a, b) = 60 koşulunu sağlayan kaç farklı (a, b) pozitif tam sayı çifti vardır?", dogru: c, yanlis: [45, 22, 12, 24, 30],
    x: () => `60 = 2²·3·5. EKOK(a, b) = 60 ise her asal için a ve b'nin üslerinden en büyüğü 60'taki üsse eşit olmalıdır. 2 için (2'nin üsleri) en az biri 2: 2·2 + 1 = 5 sıralı seçenek (üs çiftleri (2,0),(2,1),(2,2),(1,2),(0,2)); 3 için 3 seçenek; 5 için 3 seçenek. Sıralı çift sayısı 5·3·3 = 45. Çiftlerden yalnız a = b = 60 simetriktir; a ≤ b için (45 + 1)/2 = ${c}. Sıralı çifti saymak 45, 60'ın bölen sayısı 12 verir.` }); }
