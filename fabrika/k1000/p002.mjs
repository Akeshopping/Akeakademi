// K1000 · Parti 002 · AYT Matematik · 25 soru. Çalıştır: node fabrika/k1000/p002.mjs
// Zorluk etiketleri ADAY'dır. Sayısal-yaklaşık bağımsız yöntemlerde tolerans (tol) açıkça yazılıdır.
import { yaz, tr } from "./yap.mjs";
const S = "amat";
const T = [];
const PI = Math.PI, E = Math.E, deg = d => d * PI / 180;
const simpson = (f, a, b, n = 2000) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; };
const turev = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);
const F = (a, b) => [a / b, (a < 0 ? "−" : "") + Math.abs(a) + "/" + b]; // [değer, etiket]
const fy = (a, b, g) => { const [v, e] = F(a, b); return [v, e, g]; };

// 1 — ln türevi, çarpım kuralı
T.push({ s: S, t: "Türev", d: 2, dg: "çarpım kuralı + ln türevi + değer yerine koyma", beceri: "çarpım kuralı", yontem: "merkezî fark ile sayısal türev", tol: 1e-6,
  q: "f(x) = x · ln x olduğuna göre f′(e²) kaçtır?",
  hesap: () => Math.log(E ** 2) + 1,
  bagimsiz: () => turev(x => x * Math.log(x), E ** 2),
  yanlis: [[1 / E ** 2, "1/e²", "yalnız ln x'in türevi 1/x alınıp x = e² yazılmış."], [1, null, "çarpım kuralında yalnız x·(1/x) = 1 terimi alınmış."], [2, null, "çarpım kuralında yalnız 1·ln x terimi alınmış: ln e² = 2."], [E ** 2, "e²", "f′(x) yerine x'in değeri (e²) cevap sanılmış."]],
  cozum: n => `Çarpım kuralından f′(x) = 1·ln x + x·(1/x) = ln x + 1 olur. f′(e²) = ln e² + 1 = 2 + 1 = ${n} bulunur.` });

// 2 — optimizasyon
T.push({ s: S, t: "Türev", d: 3, dg: "iki değişkeni teke indirip türevle minimum bulma, çok kavramlı", beceri: "türevle optimizasyon", yontem: "taban kenarı ızgara taraması (0,001 adım)", tol: 1e-6,
  q: "Tabanı kare olan, üstü açık, dikdörtgenler prizması biçimindeki bir kutunun hacmi 500 cm³'tür. Bu kutunun toplam yüzey alanının alabileceği en küçük değer kaç cm²'dir?",
  hesap: () => { const a = Math.cbrt(1000); return a * a + 4 * a * (500 / (a * a)); },
  bagimsiz: () => { let min = Infinity; for (let a = 1; a <= 40; a = Math.round((a + 0.001) * 1000) / 1000) { const A = a * a + 4 * 500 / a; if (A < min) min = A; } return min; },
  yanlis: [[10, null, "en küçük alanı veren taban kenarı (a = 10) cevap sanılmış."], [100, null, "yalnız taban alanı (a²) alınmış."], [200, null, "yalnız yan yüzeylerin alanı (4ah = 4·10·5) alınmış."], [1000, null, "a³ = 1000 değeri cevap sanılmış."]],
  cozum: n => `Taban kenarı a, yükseklik h olsun: a²h = 500, h = 500/a². Yüzey alanı A = a² + 4ah = a² + 2000/a olur. A′ = 2a − 2000/a² = 0 ise a³ = 1000 ve a = 10 bulunur. h = 5 olur ve A = 100 + 200 = ${n} cm²'dir.` });

// 3 — ln x / x integrali
T.push({ s: S, t: "İntegral", d: 2, dg: "değişken değiştirme (u = ln x) ve sınır dönüşümü", beceri: "değişken değiştirme", yontem: "Simpson sayısal integrali", tol: 1e-8,
  q: "∫ (1'den e'ye) (ln x)/x dx belirli integralinin değeri kaçtır?",
  hesap: () => 0.5,
  bagimsiz: () => simpson(x => Math.log(x) / x, 1, E),
  yanlis: [[0.25, "1/4", "u²/2 sonucundaki 1/2 çarpanı iki kez uygulanmış."], [1, null, "u²/2 sonucundaki 1/2 çarpanı unutulmuş."], [E - 1, "e − 1", "(ln x)/x yerine 1 integre edilmiş: [x] = e − 1."], [2, null, "1/2 yerine 2 yazılmış."]],
  etiket: () => "1/2",
  cozum: n => `u = ln x denirse du = dx/x olur; sınırlar x = 1 için u = 0, x = e için u = 1 olur. İntegral ∫ (0'dan 1'e) u du = [u²/2] = 1/2 bulunur.` });

// 4 — trigonometrik limit
T.push({ s: S, t: "Limit", d: 2, dg: "1 − cos 4x dönüşümü ve sin x / x limiti", beceri: "trigonometrik limit", yontem: "x = 10⁻⁴ için sayısal değer", tol: 1e-3,
  q: "lim (x→0) (1 − cos 4x) / x² limitinin değeri kaçtır?",
  hesap: () => 2 * 16 / 4,
  bagimsiz: () => { const x = 1e-4; return (1 - Math.cos(4 * x)) / (x * x); },
  yanlis: [[0, null, "0/0 belirsizliği çözülmeden sonuç 0 sanılmış."], [1, null, "x² ile sadeleşip katsayı 1 sanılmış."], [2, null, "1 − cos 4x ≈ (4x)²/8 alınmış (1/2 yerine 1/8)."], [4, null, "1 − cos 4x ≈ (4x)²/4 alınmış (1/2 yerine 1/4)."]],
  cozum: n => `1 − cos 4x = 2 sin²(2x) olduğundan limit 2·(sin 2x / x)² = 2·(2)² = ${n} bulunur.` });

// 5 — çift açı
T.push({ s: S, t: "Trigonometri", d: 1, dg: "tek formül: 2 sin a cos a = sin 2a", beceri: "çift açı formülü", yontem: "açıyı radyana çevirip doğrudan hesap", tol: 1e-12,
  q: "sin 15° · cos 15° çarpımının değeri kaçtır?",
  hesap: () => Math.sin(deg(30)) / 2,
  bagimsiz: () => Math.sin(deg(15)) * Math.cos(deg(15)),
  etiket: () => "1/4",
  yanlis: [[Math.sin(deg(15)), "(√6 − √2)/4", "yalnız sin 15° değeri alınmış."], [0.5, "1/2", "1/2 çarpanı unutulmuş: sin 30° cevap sanılmış."], [Math.sqrt(3) / 4, "√3/4", "açı yanlış iki katına çıkarılmış: (1/2)·sin 60°."], [Math.sqrt(3) / 2, "√3/2", "sin 60° değeri alınmış."]],
  cozum: n => `sin 15°·cos 15° = (1/2)·2 sin 15° cos 15° = (1/2)·sin 30° = (1/2)(1/2) = 1/4 olur.` });

// 6 — logaritma zinciri
T.push({ s: S, t: "Logaritma", d: 2, dg: "taban değiştirme zinciri", beceri: "logaritma taban değiştirme", yontem: "doğal logaritma ile sayısal çarpım", tol: 1e-12,
  q: "log₂3 · log₃5 · log₅32 ifadesinin değeri kaçtır?",
  hesap: () => 5,
  bagimsiz: () => (Math.log(3) / Math.log(2)) * (Math.log(5) / Math.log(3)) * (Math.log(32) / Math.log(5)),
  yanlis: [[0.2, "1/5", "sonucun tersi alınmış."], [10, null, "ilk taban (2) ile sonuç (5) çarpılmış."], [15, null, "tabanlar 3 ve 5 çarpılmış."], [25, null, "sonucun karesi alınmış."]],
  cozum: n => `log_a b · log_b c = log_a c olduğundan zincir sadeleşir: log₂3 · log₃5 · log₅32 = log₂32 = ${n}.` });

// 7 — logaritmik ikinci derece
T.push({ s: S, t: "Logaritma", d: 2, dg: "log₂x = t değişken değiştirme, kökleri x'e çevirme", beceri: "logaritmik denklem", yontem: "ızgarada kök arama",
  q: "(log₂ x)² − 3·log₂ x + 2 = 0 denkleminin çözüm kümesindeki elemanların çarpımı kaçtır?",
  hesap: () => 2 ** 1 * 2 ** 2,
  bagimsiz: () => { let c = 1; for (let x = 0.5; x <= 64; x += 0.5) { const l = Math.log2(x); if (Math.abs(l * l - 3 * l + 2) < 1e-9) c *= x; } return c; },
  yanlis: [[2, null, "log₂x değerlerinin çarpımı (1·2) cevap sanılmış."], [3, null, "log₂x değerlerinin toplamı (1 + 2) cevap sanılmış."], [4, null, "yalnız büyük kök (x = 4) alınmış."], [6, null, "köklerin çarpımı yerine toplamı (2 + 4) alınmış."]],
  cozum: n => `log₂x = t denirse t² − 3t + 2 = 0 ve t = 1 veya t = 2 olur. Buradan x = 2 veya x = 4 bulunur. Çarpım 2·4 = ${n}'dir.` });

// 8 — sonsuz geometrik seri
T.push({ s: S, t: "Diziler ve seriler", d: 2, dg: "oranı bulma ve sonsuz seri formülü", beceri: "sonsuz geometrik seri", yontem: "200 terimlik kısmi toplam", tol: 1e-9,
  q: "12 + 8 + 16/3 + ... şeklinde sonsuza dek devam eden toplamın değeri kaçtır?",
  hesap: () => 12 / (1 - 2 / 3),
  bagimsiz: () => { let t = 12, s = 0; for (let i = 0; i < 200; i++) { s += t; t *= 8 / 12; } return s; },
  yanlis: [fy(36, 5, "1 − r yerine 1 + r kullanılmış: 12/(5/3)."), [18, null, "1 − r yerine r kullanılmış: 12/(2/3)."], [20, null, "yalnız ilk iki terim toplanmış."], [24, null, "oran 1/2 alınmış: 12/(1/2)."]],
  cozum: n => `İlk terim 12, oran 8/12 = 2/3'tür. |r| < 1 olduğundan toplam 12/(1 − 2/3) = ${n} olur.` });

// 9 — S_n'den a_n
T.push({ s: S, t: "Diziler ve seriler", d: 1, dg: "a_n = S_n − S_(n−1)", beceri: "toplamdan genel terim", yontem: "genel terimden kısmi toplamı yeniden kurma",
  q: "Bir aritmetik dizinin ilk n teriminin toplamı Sₙ = n² + 2n olduğuna göre a₁₀ kaçtır?",
  hesap: () => (10 * 10 + 20) - (9 * 9 + 18),
  bagimsiz: () => { const a = k => 2 * k + 1; let s = 0; for (let k = 1; k <= 12; k++) { s += a(k); if (s !== k * k + 2 * k) return -1; } return a(10); },
  yanlis: [[22, null, "S′(n) = 2n + 2 türevi n = 10'da hesaplanmış."], [23, null, "a₁₁ bulunmuş: S₁₁ − S₁₀."], [99, null, "S₉ değeri cevap sanılmış."], [120, null, "S₁₀ değeri cevap sanılmış."]],
  cozum: n => `aₙ = Sₙ − Sₙ₋₁ olduğundan a₁₀ = S₁₀ − S₉ = (100 + 20) − (81 + 18) = 120 − 99 = ${n} bulunur (genel terim aₙ = 2n + 1).` });

// 10 — karmaşık sayının kuvveti
T.push({ s: S, t: "Karmaşık sayılar", d: 2, dg: "kutupsal biçim ve De Moivre", beceri: "karmaşık sayının kuvveti", yontem: "altı kez çarpma",
  q: "z = 1 + i√3 karmaşık sayısı için z⁶ kaçtır?",
  hesap: () => 2 ** 6 * Math.cos(6 * PI / 3),
  bagimsiz: () => { let re = 1, im = 0; for (let k = 0; k < 6; k++) { const r = re * 1 - im * Math.sqrt(3), i2 = re * Math.sqrt(3) + im * 1; re = r; im = i2; } return Math.abs(im) < 1e-9 ? Math.round(re * 1e9) / 1e9 : NaN; },
  yanlis: [[-64, null, "6·60° = 360° yerine 180° alınmış: −64."], [8, null, "modül 2'nin 3. kuvveti alınmış."], [32, null, "modül 2'nin 5. kuvveti alınmış."], [128, null, "modül 2'nin 7. kuvveti alınmış."]],
  cozum: n => `|z| = 2 ve argüman 60°'dir. De Moivre ile z⁶ = 2⁶(cos 360° + i sin 360°) = 64 · 1 = ${n} olur.` });

// 11 — parametreli parabol
T.push({ s: S, t: "Parabol", d: 2, dg: "diskriminant koşulu, açık aralıkta tam sayı sayma", beceri: "parabolün eksene göre konumu", yontem: "m = −50..50 taraması",
  q: "y = x² − 2mx + m + 6 parabolü x ekseninin tamamen üstünde kaldığına göre, m'nin kaç farklı tam sayı değeri vardır?",
  hesap: () => 3 - (-2) - 1,
  bagimsiz: () => { let c = 0; for (let m = -50; m <= 50; m++) if (4 * m * m - 4 * (m + 6) < 0) c++; return c; },
  yanlis: [[2, null, "yalnız pozitif m değerleri (1, 2) sayılmış."], [3, null, "m = −1 unutulmuş: yalnız 0, 1, 2 sayılmış."], [5, null, "bir uç dahil edilmiş: −1 ≤ m ≤ 3."], [6, null, "Δ ≤ 0 alınmış: −2 ≤ m ≤ 3."]],
  cozum: n => `Parabol eksenin tamamen üstündeyse köksüzdür: Δ = 4m² − 4(m + 6) < 0. Buradan m² − m − 6 < 0 ve (m − 3)(m + 2) < 0, yani −2 < m < 3 olur. Tam sayılar −1, 0, 1, 2'dir: ${n} tane.` });

// 12 — ters fonksiyon
T.push({ s: S, t: "Fonksiyonlar ve uygulamaları", d: 2, dg: "ters fonksiyonu bulma ve değer", beceri: "rasyonel fonksiyonun tersi", yontem: "f(x) = 3 denklemini ızgarada çözme",
  q: "f(x) = (2x + 1)/(x − 3) olduğuna göre f⁻¹(3) kaçtır?",
  hesap: () => (3 * 3 + 1) / (3 - 2),
  bagimsiz: () => { for (let x = -100; x <= 100; x += 0.5) if (x !== 3 && Math.abs((2 * x + 1) / (x - 3) - 3) < 1e-9) return x; },
  yanlis: [[-10, null, "ters fonksiyonda y − 2 yerine 2 − y yazılmış."], [3, null, "f⁻¹(3) = 3 sanılmış."], [6, null, "yalnız pay kısmındaki 2y = 6 alınmış."], [7, null, "f(10) hesabındaki payda (10 − 3 = 7) cevap sanılmış."]],
  cozum: n => `y = (2x + 1)/(x − 3) denkleminde x çekilirse x(y − 2) = 3y + 1 ve f⁻¹(y) = (3y + 1)/(y − 2) olur. f⁻¹(3) = 10/1 = ${n} bulunur. Kontrol: f(10) = 21/7 = 3.` });

// 13 — parabol ile eksen arasındaki alan
T.push({ s: S, t: "İntegral", d: 2, dg: "işaretli integral → alan, sınırları köklerden bulma", beceri: "integral ile alan", yontem: "Simpson sayısal integrali", tol: 1e-8,
  q: "y = x² − 4x parabolü ile x ekseni arasında kalan sınırlı bölgenin alanı kaç birimkaredir?",
  hesap: () => 4 * 16 / 2 - 64 / 3,
  bagimsiz: () => simpson(x => 4 * x - x * x, 0, 4),
  etiket: () => "32/3",
  yanlis: [[16, null, "taban 4 ile tepe derinliği 4 çarpılmış (dikdörtgen alanı)."], fy(64, 3, "yalnız ∫ (0'dan 4'e) x² dx alınmış."), [32, null, "yalnız ∫ (0'dan 4'e) 4x dx alınmış."], fy(160, 3, "4x − x² yerine 4x + x² integre edilmiş.")],
  cozum: n => `Kökler 0 ve 4'tür; bölgede x² − 4x ≤ 0 olduğundan alan ∫ (0'dan 4'e) (4x − x²) dx = [2x² − x³/3] = 32 − 64/3 = 32/3 olur.` });

// 14 — yerel ekstremum koşulu
T.push({ s: S, t: "Türev", d: 1, dg: "f′(2) = 0 koşulundan parametre", beceri: "ekstremum koşulu", yontem: "a taraması (f′(2) = 0)",
  q: "f(x) = x³ + ax² − 24x + 5 fonksiyonunun x = 2 noktasında yerel ekstremumu olduğuna göre a kaçtır?",
  hesap: () => (24 - 12) / 4,
  bagimsiz: () => { for (let a = -50; a <= 50; a++) if (3 * 2 * 2 + 2 * a * 2 - 24 === 0) return a; },
  yanlis: [[-3, null, "4a = −12 yazılarak işaret hatası yapılmış."], [0, null, "ekstremumda türev 0 olduğundan a = 0 sanılmış."], [6, null, "türev 3x² + ax − 24 alınmış: 12 + 2a − 24 = 0."], [12, null, "f′(2) ifadesindeki 12 cevap sanılmış."]],
  cozum: n => `f′(x) = 3x² + 2ax − 24 olur. Ekstremum için f′(2) = 12 + 4a − 24 = 0 ve a = ${n} bulunur.` });

// 15 — ∞ − ∞ limiti
T.push({ s: S, t: "Limit ve süreklilik", d: 2, dg: "eşlenikle belirsizlik giderme", beceri: "∞ − ∞ belirsizliği", yontem: "x = 10⁶ için sayısal değer", tol: 1e-3,
  q: "lim (x→+∞) (√(x² + 4x) − x) limitinin değeri kaçtır?",
  hesap: () => 4 / 2,
  bagimsiz: () => { const x = 1e6; return Math.sqrt(x * x + 4 * x) - x; },
  yanlis: [[0, null, "∞ − ∞ = 0 sanılmış."], [1, null, "√(x² + 4x) ≈ x + 1 alınmış."], [4, null, "4x terimindeki katsayı cevap sanılmış."], [Infinity, "∞", "belirsizlik çözülmeden ∞ yazılmış."]],
  cozum: n => `Eşlenikle çarpılırsa ifade 4x/(√(x² + 4x) + x) olur. Pay ve paydayı x'e bölünce 4/(√(1 + 4/x) + 1) → 4/2 = ${n} bulunur.` });

// 16 — trigonometrik denklem
T.push({ s: S, t: "Trigonometri", d: 2, dg: "sin x'e göre ikinci derece, birim çemberde kök sayma", beceri: "trigonometrik denklem", yontem: "0°–360° 0,5° adımlı tarama",
  q: "[0°, 360°) aralığında 2sin²x − sin x − 1 = 0 denkleminin kaç farklı çözümü vardır?",
  hesap: () => 1 + 2,
  bagimsiz: () => { let c = 0; for (let d = 0; d < 360; d += 0.5) { const s = Math.sin(deg(d)); if (Math.abs(2 * s * s - s - 1) < 1e-9) c++; } return c; },
  yanlis: [[1, null, "yalnız sin x = 1 durumu sayılmış."], [2, null, "sin x = 1 çözümü unutulmuş: yalnız sin x = −1/2'nin iki kökü sayılmış."], [4, null, "sin²x = 1/4 gibi düşünülüp 30°, 150°, 210°, 330° sayılmış."], [6, null, "her sin değeri için iki açı sayılmış."]],
  cozum: n => `sin x = t denirse 2t² − t − 1 = (2t + 1)(t − 1) = 0 ve t = 1 veya t = −1/2 olur. sin x = 1 için x = 90° (1 çözüm); sin x = −1/2 için x = 210° ve 330° (2 çözüm). Toplam ${n} çözüm vardır.` });

// 17 — üstel/trigonometrik limit
T.push({ s: S, t: "Limit ve süreklilik", d: 2, dg: "e^u − 1 ≈ u ve sin v ≈ v denklikleri, katsayı oranı", beceri: "üstel ve trigonometrik limit", yontem: "x = 10⁻⁶ için sayısal değer", tol: 1e-4,
  q: "lim (x→0) (e^(3x) − 1) / sin 2x limitinin değeri kaçtır?",
  hesap: () => 3 / 2,
  bagimsiz: () => { const x = 1e-6; return (Math.exp(3 * x) - 1) / Math.sin(2 * x); },
  etiket: () => "3/2",
  yanlis: [fy(2, 3, "pay ile payda yer değiştirmiş: 2/3."), [2, null, "yalnız paydadaki katsayı (2) cevap sanılmış."], [3, null, "yalnız paydaki katsayı (3) cevap sanılmış; payda 2x'e bölünmemiş."], [6, null, "katsayılar çarpılmış: 3·2."]],
  cozum: n => `x → 0 iken e^(3x) − 1 ≈ 3x ve sin 2x ≈ 2x olur. Limit 3x/2x = 3/2 bulunur.` });

// 18 — çarpım türevi, trigonometrik
T.push({ s: S, t: "Türev", d: 2, dg: "çarpım kuralı + trigonometrik değer", beceri: "çarpım kuralı", yontem: "merkezî fark ile sayısal türev", tol: 1e-5,
  q: "f(x) = x² · sin x olduğuna göre f′(π) kaçtır?",
  hesap: () => 2 * PI * Math.sin(PI) + PI * PI * Math.cos(PI),
  bagimsiz: () => turev(x => x * x * Math.sin(x), PI),
  etiket: () => "−π²",
  yanlis: [[PI * PI, "π²", "cos π = −1 işareti unutulmuş."], [0, null, "yalnız 2x·sin x terimi alınmış: sin π = 0."], [2 * PI, "2π", "yalnız x²'nin türevi 2x alınmış."], [-2 * PI, "−2π", "2x·cos x terimi alınmış: 2π·cos π."]],
  cozum: n => `Çarpım kuralından f′(x) = 2x·sin x + x²·cos x olur. f′(π) = 2π·0 + π²·(−1) = −π² bulunur.` });

// 19 — logaritmik integral
T.push({ s: S, t: "İntegral", d: 2, dg: "pay = paydanın türevi, ln integrali", beceri: "u = x² + 1 dönüşümü", yontem: "Simpson sayısal integrali", tol: 1e-8,
  q: "∫ (0'dan 1'e) 2x/(x² + 1) dx belirli integralinin değeri kaçtır?",
  hesap: () => Math.log(2) - Math.log(1),
  bagimsiz: () => simpson(x => 2 * x / (x * x + 1), 0, 1),
  etiket: () => "ln 2",
  yanlis: [[Math.log(2) / 2, "(ln 2)/2", "ln(x² + 1) sonucu 2'ye bölünmüş."], [1, null, "payda hiç dikkate alınmamış: ∫ 2x dx = 1."], [2 * Math.log(2), "2 ln 2", "katsayı 2 fazladan çarpılmış."], [2, null, "yalnız pay katsayısı (2) cevap sanılmış."]],
  cozum: n => `u = x² + 1 denirse du = 2x dx olur; sınırlar 0 için u = 1, 1 için u = 2'dir. İntegral ∫ (1'den 2'ye) du/u = ln 2 − ln 1 = ln 2 olur.` });

// 20 — binom açılımı
T.push({ s: S, t: "Permütasyon-kombinasyon-olasılık", d: 2, dg: "genel terim ve üssü sıfır yapma", beceri: "binom açılımı", yontem: "polinom çarpımıyla açılım (üslü katsayı tablosu)",
  q: "(x + 2/x)⁶ ifadesinin açılımındaki sabit terim kaçtır?",
  hesap: () => { const C = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); }; return C(6, 3) * 2 ** 3; },
  bagimsiz: () => { let p = new Map([[0, 1]]); for (let k = 0; k < 6; k++) { const q = new Map(); for (const [e, c] of p) { q.set(e + 1, (q.get(e + 1) || 0) + c); q.set(e - 1, (q.get(e - 1) || 0) + 2 * c); } p = q; } return p.get(0); },
  yanlis: [[8, null, "yalnız 2³ alınmış."], [20, null, "yalnız C(6,3) alınmış."], [60, null, "k = 2 terimi alınmış: C(6,2)·2²."], [120, null, "C(6,3)·2·3 gibi üs ile çarpım yapılmış."]],
  cozum: n => `Genel terim C(6,k)·x^(6−k)·(2/x)^k = C(6,k)·2^k·x^(6−2k) olur. Sabit terim için 6 − 2k = 0 ve k = 3 bulunur. Terim C(6,3)·2³ = 20·8 = ${n} olur.` });

// 21 — özyinelemeli dizi
T.push({ s: S, t: "Diziler ve seriler", d: 2, dg: "toplanan terimleri aritmetik toplama çevirme", beceri: "özyinelemeli dizi", yontem: "adım adım terim üretme",
  q: "a₁ = 1 ve aₙ₊₁ = aₙ + 2n eşitliğiyle tanımlanan dizide a₁₀ kaçtır?",
  hesap: () => 1 + 2 * (9 * 10 / 2),
  bagimsiz: () => { let a = 1; for (let n = 1; n <= 9; n++) a += 2 * n; return a; },
  yanlis: [[73, null, "toplam n = 8'e kadar yapılmış: 1 + 2·36."], [90, null, "başlangıç değeri a₁ = 1 eklenmemiş."], [100, null, "aₙ = n² varsayılmış."], [111, null, "n = 10'a kadar toplanmış: 1 + 2·55 (a₁₁ bulunmuş)."]],
  cozum: n => `a₁₀ = a₁ + 2(1 + 2 + … + 9) = 1 + 2·45 = ${n} olur (n = 1'den 9'a kadar eklenir).` });

// 22 — tan'dan sin 2x
T.push({ s: S, t: "Trigonometri", d: 1, dg: "tek bağıntı: sin 2x = 2tan x/(1 + tan²x)", beceri: "çift açı, tan dönüşümü", yontem: "x = arctan 2 ile sayısal hesap", tol: 1e-12,
  q: "x dar açı ve tan x = 2 olduğuna göre sin 2x kaçtır?",
  hesap: () => 2 * 2 / (1 + 4),
  bagimsiz: () => Math.sin(2 * Math.atan(2)),
  etiket: () => "4/5",
  yanlis: [fy(-4, 3, "tan 2x değeri bulunmuş: 2·2/(1 − 4)."), fy(-3, 5, "cos 2x değeri bulunmuş: (1 − 4)/(1 + 4)."), fy(2, 5, "sin x·cos x bulunmuş; 2 çarpanı unutulmuş."), fy(8, 5, "2 çarpanı iki kez uygulanmış.")],
  cozum: n => `tan x = 2 ise sin x = 2/√5 ve cos x = 1/√5'tir (dar açı). sin 2x = 2 sin x cos x = 2·(2/√5)(1/√5) = 4/5 olur.` });

// 23 — f(f(x))
T.push({ s: S, t: "Fonksiyonlar ve uygulamaları", d: 2, dg: "bileşkeden katsayıları bulma, koşul (a > 0) ile eleme", beceri: "doğrusal fonksiyonun bileşkesi", yontem: "tam sayı (a, b) taraması",
  q: "f(x) = ax + b (a > 0) doğrusal fonksiyonu için f(f(x)) = 4x + 9 olduğuna göre f(2) kaçtır?",
  hesap: () => { const a = 2, b = 9 / (a + 1); return a * 2 + b; },
  bagimsiz: () => { for (let a = 1; a <= 20; a++) for (let b = -30; b <= 30; b++) if (a * a === 4 && a * b + b === 9) return a * 2 + b; },
  yanlis: [[-13, null, "a = −2 alınmış (a > 0 koşulu unutulmuş): f(2) = −4 − 9."], [3, null, "b değeri cevap sanılmış."], [5, null, "a + b toplamı alınmış."], [9, null, "denklemdeki sabit 9 cevap sanılmış."]],
  cozum: n => `f(f(x)) = a(ax + b) + b = a²x + ab + b olur. a² = 4 ve a > 0 olduğundan a = 2. 2b + b = 9 ve b = 3 bulunur. f(x) = 2x + 3 ve f(2) = ${n} olur.` });

// 24 — teğetlerin değme noktaları
T.push({ s: S, t: "Türev", d: 3, dg: "teğet denklemi + dışarıdaki noktadan koşul + kökler çarpımı", beceri: "dış noktadan teğet", yontem: "değme noktası t taraması",
  q: "f(x) = x² parabolüne A(1, −3) noktasından çizilen teğetlerin değme noktalarının apsisleri çarpımı kaçtır?",
  hesap: () => -3 / 1,
  bagimsiz: () => { const t = []; for (let x = -50; x <= 50; x += 0.5) if (Math.abs(x * x + 2 * x * (1 - x) - (-3)) < 1e-9) t.push(x); return t.length === 2 ? t[0] * t[1] : NaN; },
  yanlis: [[-1, null, "değme noktalarından yalnız biri (t = −1) alınmış."], [2, null, "apsislerin çarpımı yerine toplamı (3 + (−1)) alınmış."], [3, null, "çarpımın işareti hatalı yazılmış."], [9, null, "t = 3 değerinin karesi alınmış."]],
  cozum: n => `t apsisli değme noktasında teğet y = t² + 2t(x − t) olur. A(1, −3) buradan geçtiğinden −3 = t² + 2t(1 − t) = −t² + 2t, yani t² − 2t − 3 = 0 olur. Kökler t = 3 ve t = −1; çarpım ${n} bulunur (Vieta ile −3/1).` });

// 25 — logaritmik eşitsizlik
T.push({ s: S, t: "Logaritma", d: 2, dg: "taban < 1 iken yön değiştirme + tanım kümesi", beceri: "logaritmik eşitsizlik", yontem: "tam sayı taraması",
  q: "log_(1/2) (x − 1) > −2 eşitsizliğini sağlayan kaç farklı x tam sayısı vardır?",
  hesap: () => 4 - 2 + 1,
  bagimsiz: () => { let c = 0; for (let x = -20; x <= 20; x++) if (x - 1 > 0 && Math.log(x - 1) / Math.log(0.5) > -2 + 1e-12) c++; return c; },
  yanlis: [[2, null, "üst sınır x < 4 alınmış: yalnız 2 ve 3."], [4, null, "x = 5 dahil edilmiş (eşitlik gibi ele alınmış)."], [5, null, "tanım kümesi ve sınırlar unutulmuş: 1, 2, 3, 4, 5 sayılmış."], [6, null, "x − 1 > 0 koşulu unutulmuş: 0, 1, 2, 3, 4, 5 sayılmış."]],
  cozum: n => `Tanım kümesi için x − 1 > 0. Taban 1/2 < 1 olduğundan eşitsizlik yön değiştirir: −2 = log_(1/2) 4 olduğundan x − 1 < 4 olur. Buradan 1 < x < 5 ve tam sayılar 2, 3, 4'tür: ${n} tane.` });

yaz(2, T);
