// r04 · yeni ZOR matematik soruları (z3-mat-…). Ölçüt: ≥3 bağımlı adım ve tek bir bilinen hileyle çözülmeyen bağlantı.
import { soru } from "../lib.mjs";
const T = "mat";
const Z = (K, def) => soru({ on: "z3", s: T, t: K, d: 3, uretme: false, ...def, yanlis: [...new Set(def.yanlis)].filter(v => v !== def.dogru).slice(0, 4) });
const tek = (v, ad) => { if (v.length !== 1) throw new Error("tek değil " + ad + " " + v); return v[0]; };
const bol = n => { let c = 0; for (let d = 1; d * d <= n; d++) if (n % d === 0) c += d * d === n ? 1 : 2; return c; };
const rk = n => String(n).split("").reduce((s, c) => s + +c, 0);
const S = "Sayılar", P = "Problemler";

// ---------------- SAYILAR ----------------
// A1 · 1/x+1/y=1/n çözüm sayısı = d(n²)
{ let n = 1; while (bol(n * n) !== 45) n++; const dog = n; const ikinci = (() => { let m = n + 1; while (bol(m * m) !== 45) m++; return m; })();
  Z(S, { q: "n pozitif tam sayı olmak üzere 1/x + 1/y = 1/n eşitliğini sağlayan (x, y) pozitif tam sayı sıralı çiftlerinin sayısı 45 ise n'nin alabileceği en küçük değer kaçtır?", dogru: dog, yanlis: [ikinci, 90, 120, 36],
    x: () => `Eşitlik (x − n)(y − n) = n² biçimine gelir; x, y > n olduğundan sıralı çift sayısı n²'nin pozitif bölen sayısına eşittir. n = 2^a·3^b·5^c… için n² bölen sayısı (2a+1)(2b+1)(2c+1)… olur. 45 = 5·3·3 olduğundan üç asal çarpan ve üsler (2, 1, 1) gerekir: en küçük n = 2²·3·5 = ${dog}. Aynı üs kalıbıyla daha büyük sayılar da vardır (${ikinci} = 2²·3·7); 45 = 9·5 için n = 2⁴·3² = 144 olur. n = 36 için n² = 2⁴·3⁴ bölen sayısı 25'tir.` }); }

// A2 · n + S(n) = 2025
{ const L = []; for (let n = 1; n <= 2025; n++) if (n + rk(n) === 2025) L.push(n);
  Z(S, { q: "n pozitif tam sayı ve S(n), n'nin rakamları toplamı olmak üzere n + S(n) = 2025 eşitliğini sağlayan kaç farklı n sayısı vardır?", dogru: L.length, yanlis: [1, 3, 4, 0],
    x: () => `n ≥ 2025 − 28 = 1997'dir (dört basamaklı bir sayıda S(n) ≤ 1 + 9 + 9 + 9 = 28 olabilir), yani n yalnız 1997–2025 aralığında aranır. Mod 9'da n + S(n) ≡ 2n olduğundan 2n ≡ 2025 ≡ 0 ve n ≡ 0 (mod 9) olmalıdır. Bu aralıktaki 9'un katları: 1998, 2007, 2016. Denemede 1998 + 27 = 2025 ve 2016 + 9 = 2025 sağlanır; 2007 + 9 = 2016 sağlamaz. Sayı ${L.length} (${L.join(", ")}). Tek çözüm sanmak ya da 1997–2025 arasındaki bütün sayıları yoklamadan karar vermek hatalıdır.` }); }

// A3 · rakamları çarpımı 12
{ let c = 0; for (let n = 1; n < 1000; n++) { const d = String(n).split("").map(Number); if (d.reduce((a, b) => a * b, 1) === 12) c++; }
  Z(S, { q: "1000'den küçük pozitif tam sayılardan kaç tanesinin rakamları çarpımı 12'dir?", dogru: c, yanlis: [15, 16, 12, 24],
    x: () => `12'yi rakamların (1–9) çarpımı olarak yazarız. İki basamaklı: {2,6} ve {3,4}, her biri 2 sıralama ⇒ 4 sayı (26, 62, 34, 43). Üç basamaklı: {1,2,6} ve {1,3,4} her biri 3! = 6 sıralama ⇒ 12 sayı; {2,2,3} için 3 sıralama ⇒ 3 sayı; {1,1,12} geçersizdir (12 rakam değildir). Toplam 4 + 12 + 3 = ${c}. {2,2,3}'ü saymamak 16, yalnız üç basamaklıları saymak 15 verir.` }); }

// A4 · EBOB + EKOK = 75
{ let c = 0; for (let a = 1; a <= 80; a++) for (let b = a + 1; b <= 80; b++) { const g = (x, y) => y ? g(y, x % y) : x, d = g(a, b); if (d + a / d * b === 75) c++; }
  Z(S, { q: "a < b olmak üzere EBOB(a, b) + EKOK(a, b) = 75 koşulunu sağlayan kaç farklı (a, b) pozitif tam sayı çifti vardır?", dogru: c, yanlis: [6, 7, 9, 12],
    x: () => `a = d·x, b = d·y, EBOB = d, x ile y aralarında asal ve EKOK = d·x·y olsun. d(1 + xy) = 75 ise d, 75'in böleni olmalıdır: d = 1, 3, 5, 15, 25. (d = 75 için xy = 0 olur.) xy = 74, 24, 14, 4, 2 ve x < y, aralarında asal çiftler: 74 → (1,74), (2,37); 24 → (1,24), (3,8); 14 → (1,14), (2,7); 4 → (1,4); 2 → (1,2). Toplam 2 + 2 + 2 + 1 + 1 = ${c}. Aralarında asal olma koşulunu unutup x, y'yi serbest bırakmak sayımı büyütür.` }); }

// A5 · x + 1/x = 3 → x⁵ + 1/x⁵
{ let t = [2, 3], toplam = 3; const dz = [2, 3]; for (let k = 2; k <= 5; k++) dz[k] = 3 * dz[k - 1] - dz[k - 2]; const dog = dz[5];
  Z(S, { q: "x + 1/x = 3 olduğuna göre x⁵ + 1/x⁵ ifadesinin değeri kaçtır?", dogru: dog, yanlis: [243, 18, 123 - 3, 7 * 18], x: () => `a_k = xᵏ + 1/xᵏ olsun. a₁ = 3 ve a_{k+1} = a₁·a_k − a_{k−1} olduğundan a₂ = 3·3 − 2 = 7, a₃ = 3·7 − 3 = 18, a₄ = 3·18 − 7 = 47, a₅ = 3·47 − 18 = ${dog}. Üsleri doğrudan 3'ün kuvveti sanmak 243; a₂·a₃ = 126 almak, çarpımdaki a₁ terimini (126 − 3 = ${dog}) çıkarmamaktır; a₃ = 18'de durmak ise yarıda kalmaktır.` }); }

// A6 · kareler toplamı 5'e bölünür (n ≤ 40)
{ let c = 0; for (let n = 1; n <= 40; n++) if ((n * (n + 1) * (2 * n + 1) / 6) % 5 === 0) c++;
  Z(S, { q: "1 ≤ n ≤ 40 olmak üzere 1² + 2² + … + n² toplamının 5 ile tam bölünmesini sağlayan kaç n tam sayısı vardır?", dogru: c, yanlis: [16, 8, 20, 32],
    x: () => `Toplam n(n + 1)(2n + 1)/6 olur ve 6, 5 ile aralarında asal olduğundan 5 ile bölünme, n(n + 1)(2n + 1)'in 5'e bölünmesine denktir. n ≡ 0 (n'nin kendisi), n ≡ 4 (n + 1) ve 2n + 1 ≡ 0 ⇒ n ≡ 2 (mod 5) durumları uygundur; n ≡ 1, 3 değildir. 40 sayıda her 5'lik blokta 3 uygun değer vardır: 8·3 = ${c}. Yalnız n ≡ 0 almak 8, n ≡ 0 ve 4 almak 16 verir.` }); }

// A7 · beş basamaklı palindromlar, 11'e bölünme
{ let c = 0; for (let a = 1; a <= 9; a++) for (let b = 0; b <= 9; b++) for (let k = 0; k <= 9; k++) if ((10001 * a + 1010 * b + 100 * k) % 11 === 0) c++;
  Z(S, { q: "abcba biçimindeki (a ≠ 0) beş basamaklı palindrom sayılardan kaç tanesi 11 ile tam bölünür?", dogru: c, yanlis: [90, 81, 91, 100],
    x: () => `11 kuralı: tek ve çift sıradaki rakam toplamlarının farkı 11'in katı olmalı. abcba için (a + c + a) − (b + b) = 2a + c − 2b ≡ 0 (mod 11). a (1–9) ve b (0–9) seçilir, c bu denkliğe göre en çok bir değer alır ve c bir rakam olmalıdır. Her (a, b) çifti için uygun c'yi bulup saymak ${c} sayı verir. Rastgele bir yaklaşım (900/11 ≈ 81,8) 81 ya da 90 gibi tahminlere götürür, ancak sayım tam ${c}'dir.` }); }

// A8 · ab + ba tam kare
{ let c = 0; for (let n = 10; n <= 99; n++) { const a = (n / 10) | 0, b = n % 10, t = n + 10 * b + a, r = Math.round(Math.sqrt(t)); if (b >= 1 && r * r === t) c++; }
  let c0 = 0; for (let n = 10; n <= 99; n++) { const a = (n / 10) | 0, b = n % 10, t = n + 10 * b + a, r = Math.round(Math.sqrt(t)); if (r * r === t) c0++; }
  Z(S, { q: "ab iki basamaklı bir sayı olmak üzere ab + ba toplamı tam kare olan kaç farklı ab sayısı vardır? (b ≠ 0 kabul edilir.)", dogru: c, yanlis: [9, 10, 1, 11],
    x: () => `ab + ba = 11(a + b) olur. 11 asal olduğundan 11(a + b) ancak 11 | (a + b) ise tam kare olabilir; a + b ≤ 18 olduğundan a + b = 11 ve toplam 121'dir. a + b = 11, b ≥ 1 ve a ≤ 9 için a = 2, …, 9: ${c} sayı (29, 38, 47, 56, 65, 74, 83, 92). a = 1 olursa b = 10 olur, geçersizdir. a = 1 için b = 10 gerekir, rakam olmadığından geçersizdir; onu saymak hatalı sonuca götürür.` }); }

// A9 · 10! bölenlerinin çarpımında 2'nin üssü
{ const f = 3628800, d = bol(f), e2 = 8, dog = e2 * d / 2;
  Z(S, { q: "10! sayısının bütün pozitif bölenlerinin çarpımı 2ᵏ·m (m tek sayı) biçiminde yazılırsa k kaçtır?", dogru: dog, yanlis: [8 * d, 270, 540, 135],
    x: () => `10! = 2⁸·3⁴·5²·7 olduğundan bölen sayısı 9·5·3·2 = ${d}'dır. Bölenler çarpımı N^{d/2} = (10!)^{135} olur (bölenler eşlenik çiftlerle çarpımı N verir). 2'nin üssü 8·135 = ${dog}. Bölen sayısını (${d}) ya da 135'i yanıt almak ara sonuçta kalmaktır; 8·${d} = ${8 * d} ise çarpımı N^{d} sanmaktır.` }); }

// A10 · abc = 2025 sıralı üçlü
{ let c = 0; for (let a = 1; a <= 2025; a++) if (2025 % a === 0) for (let b = 1; b <= 2025; b++) if ((2025 / a) % b === 0) c++;
  Z(S, { q: "a, b ve c pozitif tam sayılar olmak üzere a·b·c = 2025 eşitliğini sağlayan kaç farklı (a, b, c) sıralı üçlüsü vardır?", dogru: c, yanlis: [15, 45, 60, 135],
    x: () => `2025 = 3⁴·5². Her asalın üssü üç çarpana dağıtılır. 3'ün 4 üssünü üçe dağıtmanın C(6, 2) = 15 yolu, 5'in 2 üssünü dağıtmanın C(4, 2) = 6 yolu vardır. Çarpma ilkesiyle 15·6 = ${c}. 15, yalnız 3'ün dağılımını saymaktır; sıralı üçlüler yerine yalnız asal dağılımlarından birini almak ara sonuçta kalmaktır.` }); }

// A11 · Σ k·k!
{ let f = 1n, top = 0n; for (let k = 1n; k <= 9n; k++) { f *= k; top += k * f; } const dog = rk(String(top));
  Z(S, { q: "1·1! + 2·2! + 3·3! + … + 9·9! toplamının rakamları toplamı kaçtır?", dogru: dog, yanlis: [45, 36, 54, 27],
    x: () => `k·k! = (k + 1)! − k! olduğundan toplam teleskopik açılır: 10! − 1! = ${top}. Bu sayının rakamları toplamı ${dog}'dür. 10! = 3628800 alıp rakamlarını toplamak 27; 9! = 362880'i toplamak 27'dir; 10!, 9'un katı olduğundan 10! − 1'in rakam toplamı 9'a bölününce 8 kalır; ${dog} = 9·4 + 8 bu tutarlılığı sağlar.` }); }

// ---------------- PROBLEMLER ----------------
// B1 · dönüşümlü musluk/boru (aynı anda yalnız biri açık)
{ let seviye = 0, saat = 0; const kap = 30; for (; ; ) { saat++; seviye += saat % 2 === 1 ? 5 : -4; if (seviye >= kap) break; } const dog = saat;
  Z(P, { q: "Bir havuzu A musluğu tek başına 6 saatte doldurur; B borusu dolu havuzu 7,5 saatte boşaltır. Havuz boşken önce yalnız A 1 saat, sonra yalnız B 1 saat, sonra yine yalnız A 1 saat… diye dönüşümlü açılıyor. Havuz kaçıncı saatin sonunda dolar?", dogru: dog, yanlis: [60, 50, 52, 55],
    x: () => `Havuz 30 birim sayılırsa A saatte 5 birim doldurur, B saatte 4 birim boşaltır. Her iki saatlik turda net kazanç 5 − 4 = 1 birimdir. 25 turun (50 saat) sonunda seviye 25'tir; 51. saatte A açılınca seviye 25 + 5 = 30 olur ve havuz dolar. Cevap ${dog}. Ortalama hızla (saatte 0,5 birim) 30/0,5 = 60 saat bulmak son A saatini kaçırır; 50, son A saatini hiç eklememektir.` }); }

// B2 · üç musluk dönüşümlü
{ let sev = 0, saat = 0; const hiz = [4, 3, -2]; for (; ; ) { sev += hiz[saat % 3]; saat++; if (sev >= 24) break; } const dog = saat;
  Z(P, { q: "Bir havuzu A musluğu tek başına 6 saatte, B musluğu 8 saatte doldurur; C borusu dolu havuzu 12 saatte boşaltır. Havuz boşken sırasıyla A, B, C birer saat açılıp kapanıyor ve bu sıra tekrar ediyor (aynı anda yalnız biri açık). Havuz kaçıncı saatin sonunda dolar?", dogru: dog, yanlis: [15, 14, 12, 16],
    x: () => `Havuz 24 birim sayılırsa hızlar A: +4, B: +3, C: −2 birimdir; her üç saatlik turda net +5 olur. 4 turdan (12 saat) sonra seviye 20'dir; 13. saatte A açılınca 20 + 4 = 24 olur ve havuz dolar. Cevap ${dog}. Üç saatte ortalama kazançla 24/(5/3) = 14,4 saatten 15'e yuvarlamak, A'nın son saatte tek başına yetmesini fark etmemektir.` }); }

// B3 · "işin yarısı" kurgusu
{ const S2 = []; for (let x = 1; x <= 200; x++) for (let y = x; y <= 200; y++) if (x + y === 80 && Math.abs(1 / x + 1 / y - 5 / 96) < 1e-12) S2.push([x, y]); const [u, v] = tek(S2, "B3"), dog = u;
  Z(P, { q: "A ve B ustaları aynı işi ayrı ayrı yapıyor. A işin yarısını, B de kalan yarısını yapsa iş 40 günde biter. İkisi birlikte çalışırsa iş 19,2 günde biter. Buna göre iki ustadan hızlı olanı işi tek başına kaç günde bitirir?", dogru: dog, yanlis: [48, 40, 36, 24],
    x: () => `A işi x günde, B y günde bitirsin. Yarım işler: x/2 + y/2 = 40 ⇒ x + y = 80. Birlikte: 1/x + 1/y = 1/19,2 = 5/96 ⇒ xy/(x + y) = 19,2 ⇒ xy = 1536. t² − 80t + 1536 = 0 ⇒ t = 32 ya da 48. Hızlı olan ${dog} günde bitirir (yavaş olan ${v}). 48 yavaş ustanın süresidir; 40, iki usta süresinin ortalamasıdır.` }); }

// B4 · yürüyen merdiven, iki kişi
{ const S2 = []; for (let N = 1; N <= 400; N++) for (let r2 = 1; r2 <= 400; r2++) { const r = r2 / 10; if (Math.abs(28 * (1 + r) - N) < 1e-9 && Math.abs(36 * (1 + r / 1.5) - N) < 1e-9) S2.push(N); } const dog = tek([...new Set(S2)], "B4");
  Z(P, { q: "Yürüyen bir merdivende aynı yönde, yukarı yürüyen Ela ve Can'ın hızları (basamak/sn) arasında Can'ınki Ela'nınkinin 1,5 katıdır. Ela merdiveni çıkarken 28, Can 36 basamak sayıyor. Merdiven durduğunda görünen basamak sayısı kaçtır?", dogru: dog, yanlis: [64, 32, 72, 96],
    x: () => `Merdivenin hızı Ela'nın hızının r katı olsun. Ela 28 basamak saydığına göre merdiven toplam N = 28(1 + r) basamaktır. Can daha hızlı olduğundan aynı yolu daha kısa sürede alır; merdiven ona 1,5 kat daha az yardım eder: N = 36(1 + r/1,5). Eşitlenirse 28 + 28r = 36 + 24r ⇒ r = 2 ve N = ${dog}. 28 + 36 = 64 toplamı ya da (28 + 36)/2 = 32 ortalaması, iki kişinin süresini yok saymaktır.` }); }

// B5 · hızı yüzdeyle telafi
{ const D = 600, v = 60, plan = D / v; const t1 = (D / 2) / (0.75 * v), v2 = (D / 2) / (plan - t1), dog = Math.round((v2 / v - 1) * 100);
  Z(P, { q: "Bir araç iki kent arasındaki yolu planlanan sabit hızla giderse t sürede varacaktı. Araç yolun ilk yarısını planlanan hızın %75'i ile gitmiştir. Planlanan sürede varabilmesi için yolun kalan yarısını planlanan hızdan yüzde kaç fazla hızla gitmelidir?", dogru: dog, yanlis: [25, 33, 20, 75],
    x: () => `Yol 2d, planlanan hız v olsun; planlanan süre 2d/v. İlk yarı (0,75v ile) d/(0,75v) = 4d/(3v) sürer. Kalan süre 2d/v − 4d/(3v) = 2d/(3v) olur ve kalan yarıyı bu sürede almak için hız d / (2d/(3v)) = 1,5v gerekir: %${dog} fazla. %25, hız kaybını simetrik olarak telafi etmeye çalışmaktır; %33, tüm yolu 1/0,75 kat hızla gitmeyi düşünmektir.` }); }

// B6 · şamandıra (benzetim: kayığın suya göre hızı v'den bağımsız olmalı)
{ for (const v of [8, 10, 14]) { const c = 6, t1 = 20 / 60; const kayik = -(v - c) * t1, sise = c * t1, kapanma = (v + c) - c, tY = t1 + (sise - kayik) / kapanma; if (Math.abs(c * tY - 4) > 1e-9) throw new Error("B6 v=" + v); }
  Z(P, { q: "Bir kayık akıntıya karşı giderken bir şişe suya düşüyor. Kayık 20 dakika sonra şişenin düştüğünü fark edip hemen geri dönüyor (kayığın suya göre hızı sabittir) ve şişeyi, düştüğü yerin akıntı yönünde 4 km uzağında yakalıyor. Akıntının hızı saatte kaç km'dir?", dogru: 6, yanlis: [12, 4, 3, 8],
    x: () => `Akıntıyla birlikte hareket eden gözlemciye göre şişe durur; kayık 20 dakika uzaklaşır ve aynı hızla 20 dakikada geri gelir. Yakalama, düşmeden 40 dakika (2/3 saat) sonradır ve bu sürede şişe akıntıyla 4 km gitmiştir. Akıntının hızı 4/(2/3) = 6 km/sa. 4 km'yi 20 dakikaya bölüp 12 km/sa bulmak yalnız ilk 20 dakikayı hesaba katmaktır; 4, yolu hız sanmaktır.` }); }

// B7 · köpek ve iki yürüyüşçü
{ const D = 90, vA = 4, vB = 5, vK = 12, t = D / (vA + vB), dog = vK * t;
  Z(P, { q: "Birbirinden 90 km uzaktaki iki köyden, Ali ve Veli aynı anda birbirlerine doğru yürümeye başlıyor; hızları saatte 4 km ve 5 km'dir. Ali'nin köpeği onunla birlikte yola çıkıp saatte 12 km hızla Veli'ye koşuyor, ona ulaşınca hemen Ali'ye dönüyor ve bu gidiş-dönüşleri Ali ile Veli karşılaşana kadar sürdürüyor. Köpek toplam kaç km koşmuştur?", dogru: dog, yanlis: [90, 60, 108, 150],
    x: () => `Koşular birbirinden bağımsız sonsuz parçaya bölünebilir, ama gerek yoktur: köpek, Ali ile Veli karşılaşana kadar sürekli koşar. İki kişi birbirine 4 + 5 = 9 km/sa hızla yaklaşır ve 90/9 = 10 saatte karşılaşır. Köpek bu sürede 12·10 = ${dog} km koşar. 90 km, köpeğin yolunu iki köy arasındaki mesafeye eşitlemektir.` }); }

// B8 · karşılaşmadan sonra kalan süreler
{ const S2 = []; for (let t = 1; t <= 30; t++) for (let v1 = 1; v1 <= 12; v1++) for (let v2 = 1; v2 <= 12; v2++) { if (v1 * 4 === v2 * t && v2 * 9 === v1 * t) S2.push(t); } const dog = tek([...new Set(S2)], "B8");
  Z(P, { q: "A ve B kentlerinden aynı anda birbirine doğru yola çıkan iki araç yolda karşılaşıyor. Karşılaşmadan sonra birinci araç B'ye 4 saatte, ikinci araç A'ya 9 saatte varıyor. Araçlar kaç saat sonra karşılaşmıştır?", dogru: dog, yanlis: [13, 7, 5, 8],
    x: () => `Karşılaşma t saat sonra olsun; araçların hızları v₁ ve v₂. Karşılaşmadan sonra birinci araç, ikincinin t saatte aldığı yolu 4 saatte alır: 4v₁ = t·v₂. İkinci araç da birincinin t saatte aldığı yolu 9 saatte alır: 9v₂ = t·v₁. Taraf tarafa çarpılırsa 36·v₁v₂ = t²·v₁v₂ ⇒ t² = 36 ⇒ t = ${dog}. 4 + 9 = 13 toplamını ya da aritmetik ortalamaya yakın bir sayıyı (6,5 → 7) yanıt sanmak hatalıdır.` }); }

// B9 · ortalama, medyan, mod
{ const out = new Set(); for (let a = 1; a <= 10; a++) for (let b = a; b <= 10; b++) { const c = 10; for (let d = c; d <= 60; d++) for (let e = d; e <= 60; e++) { if (a + b + c + d + e !== 60) continue; const m = {}; for (const x of [a, b, c, d, e]) m[x] = (m[x] || 0) + 1; const mx = Math.max(...Object.values(m)), md = Object.keys(m).filter(k => m[k] === mx); if (md.length === 1 && md[0] === "8" && mx >= 2) out.add(e); } }
  const dog = Math.min(...out);
  Z(P, { q: "Pozitif tam sayılardan oluşan a ≤ b ≤ c ≤ d ≤ e beş sayısının aritmetik ortalaması 12, medyanı 10 ve tek modu (en çok tekrar eden değeri) 8'dir. Buna göre e'nin alabileceği en küçük değer kaçtır?", dogru: dog, yanlis: [17, 19, 20, 22],
    x: () => `Medyan c = 10; toplam 60. Mod 8 olduğundan 8 en az iki kez geçmeli ve 8 ≤ 10 olduğundan a = b = 8. Böylece d + e = 60 − 8 − 8 − 10 = 34. d = 10 olursa 10 da iki kez geçer ve mod tek olmaz; bu yüzden d ≥ 11. e'yi en küçük yapmak için d'yi büyütürüz; d < e (d = e olursa iki kez geçer) ve d + e = 34 ⇒ d = 16, e = ${dog}. d = 17 olsaydı e de 17 olurdu ve 17 iki kez geçerdi. 17, bu yüzden geçersizdir; 19, 20, 22 geçerli ama en küçük değildir.` }); }

// B10 · birlikte/tek tek (ikinci derece)
{ const S2 = []; for (let x = 1; x <= 200; x++) { const y = x + 10; if (Math.abs(1 / x + 1 / y - 1 / 12) < 1e-12) S2.push(y); } const dog = tek(S2, "B10");
  Z(P, { q: "A ve B boruları birlikte çalışırsa bir havuzu 12 saatte doldurur. B borusu havuzu tek başına doldurmak için A borusundan 10 saat daha fazla süreye gereksinim duyuyor. B borusu havuzu tek başına kaç saatte doldurur?", dogru: dog, yanlis: [20, 22, 25, 36],
    x: () => `A tek başına x saatte, B x + 10 saatte doldursun: 1/x + 1/(x + 10) = 1/12 ⇒ 12(2x + 10) = x(x + 10) ⇒ x² − 14x − 120 = 0 ⇒ (x − 20)(x + 6) = 0 ⇒ x = 20. B, x + 10 = ${dog} saatte doldurur. 20, A'nın süresidir (soruda B isteniyor); denklemin diğer kökü −6 süre olamayacağından atılır.` }); }

// B11 · üç ikili birlikte
{ const S2 = []; for (let z = 1; z <= 400; z++) { const toplamYarim = 1 / 12 + 1 / 15 + 1 / 20, abc = toplamYarim / 2, c = abc - 1 / 12; if (Math.abs(c - 1 / z) < 1e-12) S2.push(z); } const dog = tek(S2, "B11");
  Z(P, { q: "A ile B birlikte bir işi 12 günde, B ile C birlikte 15 günde, A ile C birlikte 20 günde bitirebiliyor. Bu işi C tek başına kaç günde bitirir?", dogru: dog, yanlis: [10, 30, 20, 45],
    x: () => `Üç ikilinin günlük işleri toplanırsa her usta iki kez sayılır: 2(a + b + c) = 1/12 + 1/15 + 1/20 = 12/60 = 1/5 ⇒ a + b + c = 1/10 (üçü birlikte 10 günde bitirir). C'nin günlük işi 1/10 − 1/12 = 1/60 ⇒ ${dog} gün. 10, üçünün birlikte süresidir; 30 ve 20 sırasıyla A ve B'nin tek başına süreleridir.` }); }

// B12 · en kötü durum (bilye)
{ const R = 6, M = 8, Y = 10, en = Math.max(R + M, R + Y, M + Y), dog = en + 1;
  Z(P, { q: "Bir torbada 6 kırmızı, 8 mavi ve 10 yeşil bilye vardır. Bilyeler gözler kapalı, teker teker çekiliyor. Çekilenler arasında her üç renkten de en az birer bilye bulunmasını kesinleştirmek için en az kaç bilye çekmek gerekir?", dogru: dog, yanlis: [11, 17, 18, 24],
    x: () => `En kötü durumda, üçüncü renk hiç gelmeden en çok bilye çekilir: iki büyük rengin hepsi, 10 yeşil + 8 mavi = 18 bilye. Bundan sonraki 19. bilye mutlaka kırmızı olur ve üç renk tamamlanır. Cevap ${dog}. 18'de durmak üçüncü rengin gelmesini garanti etmez; 24 bütün bilyelerdir, gereğinden fazladır.` }); }

// B13 · iki kademeli karışım (çekim + ekleme), tuz miktarı üzerinden
{ let tuz = 40, L = 100; tuz *= 1 - 20 / L; tuz *= 1 - 25 / L; tuz += 25 * 0.6; const dog = Math.round(tuz / L * 100);
  if (dog !== 39) throw new Error("B13 " + dog);
  Z(P, { q: "100 litrelik bir kapta %40'ı tuz olan tuzlu su vardır. Kaptan 20 litre karışım alınıp yerine saf su konuyor. Ardından karışımdan 25 litre daha alınıp yerine %60 tuzlu su konuyor. Son karışımda tuz oranı yüzde kaçtır?", dogru: dog, yanlis: [24, 45, 47, 50],
    x: () => `Tuz miktarını izle: başta 40 litre. 20 litre çekilince tuzun %20'si gider, 32 litre kalır. 25 litre çekilince tuzun %25'i gider, 24 litre kalır. Eklenen 25 litrenin %60'ı tuz olduğundan 15 litre tuz girer; toplam 39 litre tuz, kap 100 litre olduğundan oran %${dog}. 45, ilk çekimde tuzun gittiğini unutmaktan; 47, ikinci çekimde tuz kaybını unutmaktan; 50, %40 ile %60'ın ortalamasını almaktan; 24 ise sonda eklenen tuzu hesaba katmamaktan doğar.` }); }

// B14 · sıralı bölme + kâr/zarar; bozulan mal
{ const C = 800, a = C / 2 * 1.2, kal1 = C / 2, b = kal1 / 2 * 0.9, kal2 = kal1 / 2, c = kal2 / 4, bozuk = kal2 - c, gelir = a + b + c, dog = C - gelir;
  if (dog !== 90 || bozuk !== 150) throw new Error("B14 " + dog);
  Z(P, { q: "Maliyeti toplam 800 TL olan malın yarısı %20 kârla satılıyor. Kalanın yarısı %10 zararla satılıyor. Geri kalanın dörtte biri maliyetine satılıyor, kalan kısım ise bozulduğu için satılamıyor. Bu işte toplam kaç TL zarar edilmiştir?", dogru: dog, yanlis: [50, 60, 70, 150],
    x: () => `Mal 400 TL (yarı), 200 TL, 50 TL ve 150 TL (bozulan) olarak bölünür. Gelir: 400·1,20 = 480; 200·0,90 = 180; 50 (maliyetine). Toplam gelir 710 TL; zarar 800 − 710 = ${dog} TL. 60, bozulan malı hesaba katmayıp satılan malın kârını (710 − 650) bulmaktır; 70, %10'luk zararı unutmaktır (150 − 80); 50, %10 zararı kâr gibi saymaktır (150 − 100); 150 ise yalnızca bozulan malın maliyetini zarar sanmaktır.` }); }

// B15 · Venn, üç küme, yalnız bir dil
{ const top = 30, E = 18, A = 14, F = 10, uc = 3, toplam = E + A + F, iki = toplam - top - 2 * uc, bir = top - iki - uc, dog = bir;
  if (dog !== 21 || iki !== 6) throw new Error("B15 " + dog + " " + iki);
  Z(P, { q: "30 kişilik bir sınıfta herkes en az bir yabancı dil biliyor. İngilizce bilen 18, Almanca bilen 14, Fransızca bilen 10 kişidir. Üç dili de bilen 3 kişi olduğuna göre yalnızca bir dil bilen kaç kişidir?", dogru: dog, yanlis: [12, 15, 24, 27],
    x: () => `Dil sayılarının toplamı 18 + 14 + 10 = 42'dir. Kişi sayısı 30 olduğundan fazlalık 12'dir; bu fazlalık, iki dil bilenlerin 1'er, üç dil bilenlerin 2'şer kez fazla sayılmasından gelir: iki + 2·3 = 12, iki dil bilen 6 kişidir. Yalnızca bir dil bilen 30 − 6 − 3 = ${dog} kişidir. 12, fazlalığı cevap sanmaktır; 27, yalnızca üç dillileri çıkarmaktır (30 − 3); 24, yalnızca iki dillileri çıkarmaktır (30 − 6); 15 ise İngilizce'den üç dilliyi çıkarmakla yetinmektir (18 − 3).` }); }

// B16 · ardışık kesirler, saat başına ortalama
{ const kalan3 = 36, t2 = kalan3 / (1 - 1 / 3) / (1 - 1 / 4) ; // toplam yol: 36 = (2/3)(3/4)·T → T = 72
  const T = kalan3 / ((2 / 3) * (3 / 4)), dog = T / 3;
  if (T !== 72 || dog !== 24) throw new Error("B16 " + T);
  Z(P, { q: "Bir koşucu yolun 1/3'ünü birinci saatte, kalan yolun 1/4'ünü ikinci saatte, geriye kalan 36 km'yi üçüncü saatte koşuyor. Koşucunun bütün yoldaki ortalama hızı saatte kaç km'dir?", dogru: dog, yanlis: [12, 18, 36, 72],
    x: () => `Birinci saatten sonra yolun 2/3'ü kalır; ikinci saatte bunun 1/4'ü, yani yolun 1/6'sı gidilir; geriye yolun 2/3 · 3/4 = 1/2'si kalır. Bu 36 km olduğundan yol 72 km'dir. Üç saatte gidildiği için ortalama hız 72 / 3 = ${dog} km/sa. 36, son saatin hızını ortalama sanmaktır; 72 yolun kendisidir; 12, son bölümü üç saate yaymaktır (36 / 3); 18 ise toplam süreyi 4 saat almaktır (72 / 4).` }); }
