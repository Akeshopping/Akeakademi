// Parti 2 · Sayılar (mat, d:3). Doğru şık kaba kuvvetle hesaplanır; çeldiriciler gerçek öğrenci hatalarının KODLA uygulanmış hâlidir.
import { soru, tr } from "../lib.mjs";
const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a), lcm = (a, b) => a / gcd(a, b) * b;
const T = "mat", K = "Sayılar", ben = a => [...new Set(a)];
const tek = (v, ad) => { if (v.length !== 1) throw new Error("tek çözüm değil: " + ad + " " + v); return v[0]; };

// S1 · EBOB-EKOK + fark koşulu
{ const P = []; for (let a = 1; a <= 400; a++) for (let b = 1; b < a; b++) if (gcd(a, b) === 12 && lcm(a, b) === 360) P.push([a, b]);
  const d = tek(P.filter(([a, b]) => a - b === 84), "S1"), dog = d[0] + d[1];
  const yan = ben(P.filter(p => p !== d.p && p[0] + p[1] !== dog).map(([a, b]) => a + b)).concat([84 + d[1]]);
  soru({ on: "z1", s: T, t: K, d: 3, q: "a ve b pozitif tam sayılar, a > b, EBOB(a, b) = 12, EKOK(a, b) = 360 ve a − b = 84 olduğuna göre a + b kaçtır?", dogru: dog, yanlis: yan,
    x: () => `a = 12m, b = 12n ve m, n aralarında asal olmalı; EKOK = 12·m·n = 360 olduğundan m·n = 30. Aralarında asal çiftler (m, n): (30,1), (15,2), (10,3), (6,5). a − b = 12(m − n) = 84 ise m − n = 7 yalnız (10, 3) çiftinde sağlanır. a = ${d[0]}, b = ${d[1]}, a + b = ${dog}. Fark koşulunu unutup diğer çiftlerin toplamını almak ${yan.slice(0, 3).join(", ")} gibi yanlış sonuçlara götürür.` }); }

// S2 · basamak analizi
{ const hep = []; for (let n = 100; n <= 999; n++) { const A = n / 100 | 0, B = (n / 10 | 0) % 10, C = n % 10; if (A === B || B === C || A === C) continue; const r = C * 100 + B * 10 + A; if (n - r === 396) hep.push(n); }
  const ok = hep.filter(n => n % 6 === 0), f = l => Math.max(...l) - Math.min(...l), dog = f(ok);
  const yan = [f(hep.filter(n => n % 3 === 0)), f(hep.filter(n => n % 2 === 0)), f(hep), Math.max(...ok), Math.min(...ok)];
  soru({ on: "z1", s: T, t: K, d: 3, q: "ABC üç basamaklı, rakamları birbirinden farklı bir doğal sayıdır. ABC − CBA = 396 olduğuna ve ABC sayısı 6'ya tam bölündüğüne göre, bu koşulları sağlayan en büyük ABC ile en küçük ABC sayısının farkı kaçtır?", dogru: dog, yanlis: yan,
    x: () => `ABC − CBA = 99(A − C) = 396 ise A − C = 4. 6'ya bölünme için C çift ve rakam toplamı 3'ün katı olmalı. C = 0, 2, 4 için A = 4, 6, 8; rakam toplamı koşuluyla sağlayanlar: ${ok.join(", ")}. En büyük ${Math.max(...ok)}, en küçük ${Math.min(...ok)}; fark ${dog}. Yalnız 3'e (${yan[0]}) ya da yalnız 2'ye (${yan[1]}) bölünmeyi aramak koşulu eksik uygular.` }); }

// S3 · kalan sistemi
{ const ks = n => n % 7 === 3 && n % 9 === 5 && n % 5 === 4, ik = n => n % 7 === 3 && n % 9 === 5;
  const enB = (f, s) => { let r; for (let n = 1; n < s; n++) if (f(n)) r = n; return r; };
  const dog = enB(ks, 340), yan = [enB(ik, 340), enB(n => n % 7 === 3 && n % 5 === 4, 340), enB(n => n % 9 === 5 && n % 5 === 4, 340), dog + 315, dog + 1];
  soru({ on: "z1", s: T, t: K, d: 3, q: "n pozitif tam sayısının 7 ile bölümünden kalan 3, 9 ile bölümünden kalan 5 ve 5 ile bölümünden kalan 4'tür. Bu koşulları sağlayan 340'tan küçük en büyük n kaçtır?", dogru: dog, yanlis: yan,
    x: () => `Koşulları sağlayan sayılar 7, 9 ve 5'in EKOK'u olan 315 aralıklarla tekrarlanır. Sağlayan en küçük sayı ${dog % 315}; 340'den küçük en büyüğü ${dog}. Kontrol: ${dog} = 7·${(dog - 3) / 7} + 3 = 9·${(dog - 5) / 9} + 5 = 5·${(dog - 4) / 5} + 4. Yalnız iki koşulu sağlamak (${yan[0]}, ${yan[1]}, ${yan[2]}) üçüncü koşulu dışarıda bırakır.` }); }

// S4 · mutlak değer eşitsizliği, tam sayı sayısı
{ const say = f => { let c = 0; for (let x = -100; x <= 100; x++) if (f(x)) c++; return c; };
  const g = x => Math.abs(x - 3) + Math.abs(x + 4), dog = say(x => g(x) < 15), yan = [say(x => g(x) <= 15), say(x => g(x) < 15 && x >= -4 && x < 3), say(x => x > -8 && x < 7) - 1, say(x => Math.abs(x - 3) < 15) , say(x => Math.abs(x + 4) < 15)];
  soru({ on: "z1", s: T, t: K, d: 3, q: "|x − 3| + |x + 4| < 15 eşitsizliğini sağlayan kaç farklı x tam sayısı vardır?", dogru: dog, yanlis: yan,
    x: () => `Üç aralığa bakılır. x ≥ 3: 2x + 1 < 15 ⇒ x < 7, yani 3, 4, 5, 6 (4 değer). −4 ≤ x < 3: toplam 7 < 15 olduğundan −4'ten 2'ye 7 değer. x < −4: −2x − 1 < 15 ⇒ x > −8, yani −7, −6, −5 (3 değer). Toplam ${dog}. "≤" ile saymak ${yan[0]}, yalnız orta aralığı saymak ${yan[1]} verir.` }); }

// S5 · ardışık pozitif tam sayılar
{ let k = 0, a0; for (let n = 1; n < 2025; n++) { const r = 2025 - n * (n - 1) / 2; if (r > 0 && r % n === 0) { k = n; a0 = r / n; } }
  let say = 0; for (let n = 1; n < 2025; n++) { const r = 2025 - n * (n - 1) / 2; if (r > 0 && r % n === 0) say++; }
  const yan = [say, Math.floor(Math.sqrt(2 * 2025)), Math.floor(Math.sqrt(2025)), 2025 / 45, 2025 / 25 ];
  soru({ on: "z1", s: T, t: K, d: 3, q: "Toplamı 2025 olan ardışık pozitif tam sayılar yazılıyor. Bu toplamda en çok kaç terim bulunabilir?", dogru: k, yanlis: yan,
    x: () => `k terimli, ilk terimi a olan toplam k·a + k(k − 1)/2 = 2025 olur. a pozitif tam sayı olmalı; k büyüdükçe a küçülür. Deneme ile en büyük uygun k = ${k} bulunur ve a = ${a0}. (${k}·${a0} + ${k * (k - 1) / 2} = 2025.) Toplam ${say} farklı k değeri uygundur; bu sayıyı ya da √4050 ≈ ${yan[1]} gibi tahmini yanıt olarak seçmek yanlıştır.` }); }

// S6 · üslü sayıları ortak üsle karşılaştırma (sıralama)
{ const L = [["2", 30], ["3", 20], ["5", 15], ["7", 10]], v = ([b, e]) => BigInt(b) ** BigInt(e), ad = ([b, e]) => `${b}^${e}`;
  const sirala = f => L.slice().sort(f).map(ad).join(" < ");
  const dog = sirala((m, n) => (v(m) < v(n) ? -1 : 1)), yan = ben([sirala((m, n) => +m[0] - +n[0]), sirala((m, n) => m[1] - n[1]), sirala((m, n) => (v(m) < v(n) ? 1 : -1)).split(" < ").reverse().join(" < ")]);
  const ek = L.slice().sort((m, n) => (v(m) < v(n) ? -1 : 1)).map(ad); [ek[0], ek[2]] = [ek[2], ek[0]]; yan.push(ek.join(" < "));
  yan[2] = "2^30 < 7^10 < 3^20 < 5^15";   // 2^30 = 32^5 sanan ortak üs hatası
  const o = [yan[0], yan[1], dog, yan[3], yan[2]].filter((x, i, a) => a.indexOf(x) === i); if (o.length !== 5 || o.indexOf(dog) !== 2) throw new Error("S6 şık: " + o);
  soru({ on: "z1", s: T, t: K, d: 3, q: "2^30, 3^20, 5^15 ve 7^10 sayıları küçükten büyüğe doğru aşağıdakilerden hangisi gibi sıralanır?", sirala: "sabit", secenekler: o, dogru: 2,
    x: () => `Üsler ortak çarpan 5 ile yazılır: 2^30 = 64^5, 3^20 = 81^5, 5^15 = 125^5, 7^10 = 49^5. Üsler eşit olduğundan tabanlar karşılaştırılır: 49 < 64 < 81 < 125. Sıralama ${dog}. Tabana bakmak (${yan[0]}) ya da yalnız üsse bakmak (${yan[1]}) hatalıdır.` }); }

// S7 · ters toplamı 1 olan farklı üç pozitif tam sayı
{ const S = []; for (let a = 1; a <= 60; a++) for (let b = a; b <= 60; b++) for (let c = b; c <= 60; c++) if (b * c + a * c + a * b === a * b * c) S.push([a, b, c]);
  const dis = S.filter(([a, b, c]) => a < b && b < c), t = tek(dis, "S7"), dog = t[0] * t[1] * t[2];
  const yan = ben(S.filter(s => s !== t && !(s[0] === t[0] && s[1] === t[1] && s[2] === t[2])).map(([a, b, c]) => a * b * c).concat([t[0] + t[1] + t[2], 2 * 3 * 4]));
  soru({ on: "z1", s: T, t: K, d: 3, q: "a < b < c olacak biçimde a, b, c pozitif tam sayılar için 1/a + 1/b + 1/c = 1 eşitliği sağlanıyor. Buna göre a·b·c çarpımı kaçtır?", dogru: dog, yanlis: yan,
    x: () => `a en küçük olduğundan 1/a ≥ 1/3; a = 1 olamaz (toplam 1'i aşar), a = 3 ise b = c = 3 olur ve a < b < c bozulur. Bu yüzden a = 2, 1/b + 1/c = 1/2 olur: (b − 2)(c − 2) = 4 ⇒ (b, c) = (3, 6) (b < c). a·b·c = ${dog}. Sıralama koşulunu unutup (3,3,3) ya da (2,4,4) almak ${yan.slice(0, 2).join(", ")} verir.` }); }

// S8 · asal üçlüler
{ const asal = n => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
  const say = f => { let c = 0; for (let n = 1; n <= 100; n++) if (f(n)) c++; return c; };
  const dog = say(n => asal(n) && asal(n + 2) && asal(n + 6)), yan = [say(n => asal(n) && asal(n + 2)), say(n => asal(n) && asal(n + 6)), say(n => asal(n) && asal(n + 2) && asal(n + 4)), say(n => asal(n) && asal(n + 2) && asal(n + 6) && n + 6 <= 100), dog + 2];
  soru({ on: "z1", s: T, t: K, d: 3, q: "n, n + 2 ve n + 6 sayılarının üçü de asal sayı olacak biçimde 1 ≤ n ≤ 100 koşulunu sağlayan kaç farklı n tam sayısı vardır?", dogru: dog, yanlis: yan,
    x: () => `n, n + 2, n + 6 üçlüsü için n tek olmalı (n = 2 ise n + 2 = 4 asal değil). Üçlüler denenir: ${[...Array(101).keys()].filter(n => asal(n) && asal(n + 2) && asal(n + 6)).map(n => `(${n}, ${n + 2}, ${n + 6})`).join(", ")}. Toplam ${dog} değer vardır. Yalnız ikiz asal çiftlerini saymak ${yan[0]} verir; üçüncü koşulu atlamak yanlıştır.` }); }

// S9 · sürekli kesir
{ const kes = (p, q) => { const g = gcd(p, q); return [p / g, q / g]; }, ters = ([p, q]) => [q, p], topla = ([a, b], [c, d]) => kes(a * d + c * b, b * d);
  let ic = topla([3, 1], ters([4, 1])); ic = topla([2, 1], ters(ic)); const sonuc = topla([1, 1], ters(ic)), dog = sonuc[0] + sonuc[1];
  // hata: 1/(3+1/4) yerine 1/3 + 1/4 al
  const h1 = topla([1, 1], ters(topla([2, 1], topla([1, 3], [1, 4])))), h2 = topla([1, 1], ters(topla([2, 1], ters([3, 1])))), h3 = topla([1, 1], topla([1, 2], topla([1, 3], [1, 4])));
  soru({ on: "z1", s: T, t: K, d: 3, q: "1 + 1 / (2 + 1 / (3 + 1 / 4)) ifadesinin sade kesir hâli a/b ise a + b kaçtır?", dogru: dog, yanlis: [h1[0] + h1[1], h2[0] + h2[1], h3[0] + h3[1], sonuc[0], sonuc[1] + 40],
    x: () => `İçten dışa gidilir: 3 + 1/4 = 13/4; 1/(13/4) = 4/13; 2 + 4/13 = 30/13; 1/(30/13) = 13/30; 1 + 13/30 = ${sonuc[0]}/${sonuc[1]}. a + b = ${dog}. İç kesri 1/3 + 1/4 diye ayırmak ${h1[0]}/${h1[1]} (toplam ${h1[0] + h1[1]}), tek basamak atlamak ${h2[0]}/${h2[1]} (toplam ${h2[0] + h2[1]}) verir.` }); }

// S10 · diofant: en büyük çarpım
{ const P = []; for (let x = 1; x <= 40; x++) for (let y = 1; y <= 30; y++) if (3 * x + 5 * y === 100) P.push([x, y]);
  const dog = Math.max(...P.map(([x, y]) => x * y)), en = P.find(([x, y]) => x * y === dog);
  const yan = ben(P.map(([x, y]) => x * y).filter(v => v !== dog)).sort((a, b) => b - a).slice(0, 3).concat([Math.round((100 / 6) * (100 / 10)), 17 * 10]);
  soru({ on: "z1", s: T, t: K, d: 3, q: "x ve y pozitif tam sayılar olmak üzere 3x + 5y = 100 eşitliği veriliyor. Buna göre x·y çarpımının alabileceği en büyük değer kaçtır?", dogru: dog, yanlis: yan,
    x: () => `3x + 5y = 100 için y, 3'e bölümünden 100 − 5y'nin 3'ün katı olacak biçimde seçilir: y ≡ 2 (mod 3). Çözümler (x, y): ${P.map(([x, y]) => `(${x},${y})`).join(", ")}. Çarpımların en büyüğü ${en[0]}·${en[1]} = ${dog}. Gerçek sayılardaki en iyi noktaya (x ≈ 16,7; y = 10) yuvarlayıp ${yan[3]} ya da ${yan[4]} bulmak tam sayı koşulunu bozar.` }); }

// S11 · bölen sayma (koşullu)
{ const N = 540, B = []; for (let d = 1; d <= N; d++) if (N % d === 0) B.push(d);
  const say = f => B.filter(f).length, dog = say(d => d % 4 === 0 && d % 9 !== 0);
  const yan = [say(d => d % 4 === 0), say(d => d % 4 === 0 && d % 3 !== 0), say(d => d % 9 !== 0), say(d => d % 4 === 0 || d % 9 !== 0) - 12, B.length];
  soru({ on: "z1", s: T, t: K, d: 3, q: "540 sayısının pozitif bölenlerinden kaç tanesi 4'e tam bölünür ancak 9'a tam bölünmez?", dogru: dog, yanlis: yan,
    x: () => `540 = 2² · 3³ · 5. 4'e bölünen bölenlerde 2'nin kuvveti 2'dir (1 seçenek); 9'a bölünmemesi için 3'ün kuvveti 0 ya da 1 olmalı (2 seçenek); 5'in kuvveti 0 ya da 1 (2 seçenek). Toplam 1·2·2 = ${dog}. Yalnız 4'e bölünenleri saymak ${yan[0]}, tüm bölenleri saymak ${yan[4]} verir.` }); }

// S12 · devirli ondalık gösterim
{ const kes = (p, q) => { const g = gcd(p, q); return [p / g, q / g]; }, topla = ([a, b], [c, d]) => kes(a * d + c * b, b * d);
  const dogF = topla(kes(11, 90), kes(12, 99)), dog = dogF[1] - dogF[0];
  const h = (x, y) => { const s = topla(x, y); return s[1] - s[0]; };
  const yan = [h(kes(12, 99), kes(12, 99)), h(kes(12, 90), kes(12, 99)), h(kes(11, 90), kes(12, 90)), h(kes(11, 90), kes(1, 9)), dogF[0] + dogF[1]];
  soru({ on: "z1", s: T, t: K, d: 3, q: "0,1 2̅ + 0,1̅2̅ işleminin sonucu sade kesir olarak a/b biçiminde yazılırsa b − a kaçtır?  (Üst çizgi, çizgi altındaki rakamların devrettiğini gösterir: 0,1 2̅ = 0,1222…, 0,1̅2̅ = 0,121212…)", dogru: dog, yanlis: yan,
    x: () => `0,1222… = (12 − 1)/90 = 11/90; 0,1212… = 12/99 = 4/33. Toplam 11/90 + 4/33 = ${dogF[0]}/${dogF[1]} (sade). b − a = ${dogF[1]} − ${dogF[0]} = ${dog}. İki ifadeyi de 12/99 saymak ya da 0,1222…'yi 12/90 yazmak ${yan[0]}, ${yan[1]} gibi farklı sonuçlar verir.` }); }

// S13 · birler basamağı
{ const mp = (b, e, m) => { let r = 1n, x = BigInt(b) % BigInt(m); e = BigInt(e); while (e > 0n) { if (e & 1n) r = r * x % BigInt(m); x = x * x % BigInt(m); e >>= 1n; } return Number(r); };
  const dog = (mp(7, 2025, 10) + mp(3, 2026, 10) + mp(2, 100, 10)) % 10;
  const dongu = { 7: [7, 9, 3, 1], 3: [3, 9, 7, 1], 2: [2, 4, 8, 6] }, yanlisIdx = (e, k) => dongu[k][e % 4];   // e%4 doğrudan dizi indisi sanılırsa
  const h1 = (yanlisIdx(2025, 7) + yanlisIdx(2026, 3) + yanlisIdx(100, 2)) % 10, h2 = (mp(7, 2025, 10) + mp(3, 2026, 10) + 0) % 10, h3 = (mp(7, 2025, 10) + mp(3, 2026, 10) + 2) % 10, h4 = (7 + 3 + 2) % 10;
  soru({ on: "z1", s: T, t: K, d: 3, q: "7^2025 + 3^2026 + 2^100 sayısının birler basamağındaki rakam kaçtır?", dogru: dog, yanlis: [h1, h2, h3, h4, 9, 0, 5].filter(v => v !== dog),
    x: () => `Birler basamakları dört adımda tekrarlar. 7'nin kuvvetleri 7, 9, 3, 1: 2025 = 4·506 + 1 ⇒ 7. 3'ün kuvvetleri 3, 9, 7, 1: 2026 = 4·506 + 2 ⇒ 9. 2'nin kuvvetleri 2, 4, 8, 6: 100 = 4·25 ⇒ kalan 0 olduğundan dördüncü terim 6. Toplam 7 + 9 + 6 = 22 ⇒ birler basamağı ${dog}. Kalan 0'ı 'ilk terim' ya da '0' saymak ${h1}, ${h2} gibi hatalara götürür.` }); }

// S14 · faktöriyel oranının sondaki sıfırları
{ const v = (n, p) => { let s = 0; for (let k = p; k <= n; k *= p) s += Math.floor(n / k); return s; };
  const sifir = (a, b) => Math.min(v(a, 5) - v(b, 5), v(a, 2) - v(b, 2)), dog = sifir(75, 30);
  const yan = [v(75, 5), Math.floor((75 - 30) / 5), v(75, 5) + v(30, 5), Math.floor(75 / 5) - Math.floor(30 / 5) - 1, v(75, 2) - v(30, 2)].filter(x => x !== dog);
  soru({ on: "z1", s: T, t: K, d: 3, q: "75! / 30! sayısı bir tam sayıdır. Bu sayının sağdan başlayarak ardışık kaç basamağı 0'dır?", dogru: dog, yanlis: yan,
    x: () => `Sondaki sıfır sayısı 10 = 2·5 çarpanlarının sayısıyla bulunur; bu oranda 5'in kuvveti 2'ninkinden azdır. 75!'de 5'in kuvveti 15 + 3 = ${v(75, 5)}, 30!'de 6 + 1 = ${v(30, 5)}; fark ${dog}. 2'nin kuvveti farkı ${v(75, 2) - v(30, 2)} > ${dog}. Yalnız 75!'in sıfırlarını (${v(75, 5)}) ya da (75−30)/5 = ${(75 - 30) / 5} hesabını almak yanlıştır.` }); }

// S15 · dahil-hariç
{ const say = f => { let c = 0; for (let n = 1; n <= 500; n++) if (f(n)) c++; return c; };
  const dog = say(n => (n % 3 === 0 || n % 5 === 0) && n % 7 !== 0), yan = [say(n => n % 3 === 0 || n % 5 === 0), say(n => n % 3 === 0) + say(n => n % 5 === 0), say(n => (n % 3 === 0 || n % 5 === 0) && n % 7 !== 0 && n % 15 !== 0), say(n => n % 3 === 0 || n % 5 === 0) - say(n => n % 21 === 0) - say(n => n % 35 === 0), say(n => n % 15 === 0 && n % 7 !== 0)];
  soru({ on: "z1", s: T, t: K, d: 3, q: "1'den 500'e kadar (500 dahil) olan doğal sayılar içinde 3 ya da 5 ile tam bölünüp 7 ile tam bölünmeyen kaç sayı vardır?", dogru: dog, yanlis: yan,
    x: () => `3 veya 5'e bölünenler: 166 + 100 − 33 = ${yan[0]}. Bunlardan 7'ye de bölünenler: 21'e bölünen 23, 35'e bölünen 14, 105'e bölünen 4 tane; 23 + 14 − 4 = 33. İstenen ${yan[0]} − 33 = ${dog}. Ortak bölünenleri iki kez saymak ${yan[1]}, 7 koşulunu atlamak ${yan[0]} verir; 21 ve 35'i çıkarırken 105'i geri eklememek ${yan[3]} verir.` }); }

// S16 · kesir sıralaması (sabit şıklar, hatalı sıralama kuralları kodla)
{ const F = [[20, 38], [20, 32], [16, 29], [18, 31]], ad = i => `${F[i][0]}/${F[i][1]}`, sirala = k => F.map((_, i) => i).sort((a, b) => k(F[a]) - k(F[b])), yaz = l => l.map(ad).join(" < ");
  const dog = yaz(sirala(x => x[0] / x[1])), yan = ben([yaz(sirala(x => x[0])), yaz(sirala(x => x[1])), yaz(sirala(x => x[1] - x[0])), yaz(sirala(x => -x[0] / x[1]))]);
  const o = [yan[0], dog, yan[1], yan[2], yan[3]]; if (new Set(o).size !== 5 || yan.includes(dog)) throw new Error("S16 şık: " + o.join(" ; "));
  soru({ on: "z1", s: T, t: K, d: 3, q: "20/38, 20/32, 16/29 ve 18/31 kesirleri küçükten büyüğe doğru aşağıdakilerden hangisi gibi sıralanır?", sirala: "sabit", secenekler: o, dogru: 1,
    x: () => `Kesirlerin ondalık değerleri: 20/38 ≈ ${tr(20 / 38, 4)}, 16/29 ≈ ${tr(16 / 29, 4)}, 18/31 ≈ ${tr(18 / 31, 4)}, 20/32 = ${tr(20 / 32, 4)}. Çapraz çarpımla da aynı sonuç çıkar (ör. 16·31 = 496 < 18·29 = 522 ⇒ 16/29 < 18/31). Sıralama ${dog}. Payları (${yan[0]}) ya da paydaları (${yan[1]}) sıralamak değer sıralaması vermez.` }); }

// S17 · çarpanlara ayırma, en büyük toplam
{ const S = []; for (let a = -60; a <= 60; a++) for (let b = -60; b <= 60; b++) if (a * b - 3 * a + 2 * b === 20) S.push([a, b]);
  const dog = Math.max(...S.map(([a, b]) => a + b)), yanl = [], dene = k => { const r = []; for (let a = -60; a <= 60; a++) for (let b = -60; b <= 60; b++) if ((a + 2) * (b - 3) === k) r.push(a + b); return Math.max(...r); };
  yanl.push(dene(20), dene(14 + 12), Math.max(...S.filter(([a, b]) => a > 0 && b > 0 && (a + 2) * (b - 3) === 14).map(([a, b]) => a * b)), Math.min(...S.map(([a, b]) => a + b)), S.length);
  soru({ on: "z1", s: T, t: K, d: 3, q: "a ve b tam sayılar olmak üzere ab − 3a + 2b = 20 eşitliği sağlanıyor. Buna göre a + b toplamının alabileceği en büyük değer kaçtır?", dogru: dog, yanlis: yanl,
    x: () => `ab − 3a + 2b = (a + 2)(b − 3) + 6 olduğundan (a + 2)(b − 3) = 14. 14'ün (negatifler dahil) çarpan çiftleri taranır; çözümler (a, b): ${S.map(([a, b]) => `(${a},${b})`).join(", ")}. En büyük toplam ${dog}. +6'yı unutup (a+2)(b−3) = 20 çözmek ${yanl[0]} verir; yalnız pozitif çiftlere bakmak negatif çözümleri dışarıda bırakır.` }); }

// S18 · zincir oran
{ const S = []; for (let a = 1; a <= 100; a++) for (let b = 1; b <= 100; b++) for (let c = 1; c <= 100; c++) if (3 * a === 2 * b && 5 * b === 4 * c * 1 * 0 + 4 * c && a + b + c === 105) S.push([a, b, c]);
  const [a, b, c] = tek(S, "S18"), dog = c - a;
  soru({ on: "z1", s: T, t: K, d: 3, q: "a, b, c pozitif tam sayıları için a / b = 2 / 3, b / c = 4 / 5 ve a + b + c = 105 olduğuna göre c − a farkı kaçtır?", dogru: dog, yanlis: [b, c, a, c - b, 105 / 7 - 2],
    x: () => `a/b = 2/3 = 8/12 ve b/c = 4/5 = 12/15 yazılarak b ortak yapılır: a : b : c = 8 : 12 : 15. Toplam 35k = 105 ⇒ k = 3; a = ${a}, b = ${b}, c = ${c}. c − a = ${dog}. Oranları 2 : 3 : 4 ya da 2 : 3 : 5 diye yan yana yazmak b değerlerini eşitlemediği için hatalıdır.` }); }

// S19 · tam sayı değer koşulu
{ const N = []; for (let n = -400; n <= 400; n++) if (n !== -2 && (3 * n + 17) % (n + 2) === 0) N.push(n);
  const dog = N.reduce((s, n) => s + n, 0), yan = [N.filter(n => n + 2 > 0).reduce((s, n) => s + n, 0), N.length, [1, 11, -1, -11].reduce((s, n) => s + n, 0), N.filter(n => n > 0).reduce((s, n) => s + n, 0) + 12, -(dog) + 2].filter(v => v !== dog);
  soru({ on: "z1", s: T, t: K, d: 3, q: "(3n + 17) / (n + 2) ifadesinin tam sayı olmasını sağlayan bütün n tam sayılarının toplamı kaçtır?", dogru: dog, yanlis: yan,
    x: () => `(3n + 17)/(n + 2) = 3 + 11/(n + 2) olduğundan n + 2, 11'in bir böleni olmalı: n + 2 ∈ {1, −1, 11, −11} ⇒ n ∈ {${N.join(", ")}}. Toplam ${dog}. Yalnız pozitif bölenleri almak ${yan[0]}, bölenlerin kendisini n sanmak 0 verir.` }); }

// S20 · palindrom + 7'ye bölünme
{ const say = f => { let c = 0; for (let A = 0; A <= 9; A++) for (let B = 0; B <= 9; B++) { const n = 1001 * A + 110 * B; if (f(A, B, n)) c++; } return c; };
  const dog = say((A, B, n) => A >= 1 && A !== B && n % 7 === 0), yan = [say((A, B, n) => A >= 1 && n % 7 === 0), say((A, B, n) => n % 7 === 0), say((A, B, n) => A >= 1 && A !== B && B === 7), say((A, B) => A >= 1 && A !== B), say((A, B, n) => A >= 1 && A !== B && n % 11 === 0)];
  soru({ on: "z1", s: T, t: K, d: 3, q: "A ≠ B olmak üzere, ABBA biçiminde yazılan dört basamaklı sayılardan kaç tanesi 7 ile tam bölünür?", dogru: dog, yanlis: yan,
    x: () => `ABBA = 1001A + 110B ve 1001 = 7·143 olduğundan sayının 7'ye bölünmesi için 110B'nin 7'nin katı olması gerekir; 110 ile 7 aralarında asal olduğundan B ∈ {0, 7}. A, 1'den 9'a kadar seçilir ve A ≠ B olmalıdır: B = 0 için 9, B = 7 için 8 değer. Toplam ${dog}. A ≠ B koşulunu atlamak ${yan[0]}, A = 0'ı da saymak ${yan[1]} verir.` }); }
export {};
