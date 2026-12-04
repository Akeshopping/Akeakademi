// r05 · yeni ZOR matematik soruları (z4-mat-…). Ölçüt: ≥3 bağımlı adım + tek bir bilinen hileyle çözülmeyen bağlantı.
import { soru } from "../lib.mjs";
const T = "mat";
const Z = (K, def) => soru({ on: "z4", s: T, t: K, d: 3, uretme: false, ...def, yanlis: [...new Set(def.yanlis)].filter(v => v !== def.dogru).slice(0, 4) });
const S = "Sayılar", P = "Problemler";

// Z1 · a<b<c, abc = 2(a+b+c): sınırlama (ab<6) → (b−2)(c−2)=6 → olası toplamlar
{ const toplamlar = [], gevsek = []; for (let a = 1; a <= 30; a++) for (let b = a; b <= 60; b++) for (let c = b; c <= 200; c++) if (a * b * c === 2 * (a + b + c)) { gevsek.push([a, b, c]); if (a < b && b < c) toplamlar.push([a, b, c]); }
  const dog = toplamlar.reduce((s, t) => s + t[0] + t[1] + t[2], 0), gevsekTop = gevsek.reduce((s, t) => s + t[0] + t[1] + t[2], 0), carp = toplamlar.reduce((s, t) => s + t[0] * t[1] * t[2], 0);
  if (dog !== 22 || toplamlar.length !== 2 || gevsekTop !== 30 || carp !== 44) throw new Error("Z1 " + JSON.stringify([dog, toplamlar, gevsekTop, carp]));
  Z(S, { q: "a < b < c olan pozitif tam sayıları için a·b·c = 2·(a + b + c) eşitliğini sağlayan (a, b, c) üçlülerinin her birinde a + b + c hesaplanıp bulunan farklı değerler toplanıyor. Bu toplam kaçtır?", dogru: dog, yanlis: [12, 10, gevsekTop, carp],
    x: () => `a < b < c olduğundan abc = 2(a+b+c) < 6c, yani ab < 6 olmalıdır; a = 2 için b ≥ 3 ve ab ≥ 6 olacağından yalnız a = 1 kalır. Bu durumda bc = 2(1+b+c) ⇒ (b−2)(c−2) = 6. b = 3 ⇒ c = 8; b = 4 ⇒ c = 5; b = 5 ⇒ c = 4 < b olduğundan atılır; b = 2 olamaz. Üçlüler (1, 3, 8) ve (1, 4, 5): toplamlar 12 ve 10, bunların toplamı ${dog}. 12 ve 10, yalnız bir üçlüyü almaktır; ${gevsekTop}, a < b < c koşulunu gevşetip (2, 2, 4) üçlüsünü de katmaktır (12 + 10 + 8); ${carp} ise toplam yerine çarpımları toplamaktır (24 + 20).` }); }

// Z2 · a²+b²=20(a+b): kare tamamlama → 200 = iki kare toplamı → pozitiflik sınırı
{ let say = 0, tum = 0, negatifsiz = 0, sirasiz = 0;
  for (let a = -40; a <= 60; a++) for (let b = -40; b <= 60; b++) if (a * a + b * b === 20 * (a + b)) { tum++; if (a >= 0 && b >= 0) negatifsiz++; if (a > 0 && b > 0) { say++; if (a <= b) sirasiz++; } }
  if (say !== 5 || tum !== 12 || negatifsiz !== 8 || sirasiz !== 3) throw new Error("Z2 " + JSON.stringify([say, tum, negatifsiz, sirasiz]));
  Z(S, { q: "a² + b² = 20·(a + b) eşitliğini sağlayan kaç tane (a, b) sıralı pozitif tam sayı çifti vardır?", dogru: say, yanlis: [3, 4, 8, 12],
    x: () => `Eşitlik (a − 10)² + (b − 10)² = 200 biçimine gelir. 200 yalnızca 10² + 10² ve 14² + 2² biçiminde iki tam kare toplamıdır. (a − 10, b − 10) için 12 tam sayı çifti çıkar: (±10, ±10), (±14, ±2), (±2, ±14). Bunlardan a ve b'nin ikisi de pozitif olanlar: (20, 20), (24, 12), (24, 8), (12, 24), (8, 24); (0, 0), (0, 20), (20, 0) sıfır içerdiğinden, a ya da b negatif olanlar da pozitif sayılamayacağından atılır. Cevap ${say}. 12, bütün tam sayı çözümlerini saymaktır; 8, sıfırlı çiftleri de katmaktır (a, b ≥ 0); 3, sıralı çiftleri sırasız saymaktır; 4 ise (20, 20) çiftini unutmaktır.` }); }

// Z3 · 100 m yarış, üç koşucu: oran zinciri
{ const ali = 1, veli = 0.9 * ali, can = 0.9 * veli, dog = Math.round(100 - 100 * can / ali);
  if (dog !== 19) throw new Error("Z3 " + dog);
  Z(P, { q: "Üç arkadaş sabit hızlarla koştukları 100 metrelik bir yarışa aynı anda başlıyor. Ali bitiş çizgisine ulaştığında Veli çizgiye 10 m uzaklıktadır. Veli çizgiye ulaştığında ise Can çizgiye 10 m uzaklıktadır. Ali çizgiye ulaştığında Can çizgiye kaç metre uzaktadır?", dogru: dog, yanlis: [9, 10, 20, 81],
    x: () => `Ali 100 m giderken Veli 90 m gider; Veli 100 m giderken Can 90 m gider. Hızlar oranı Veli/Ali = 0,9 ve Can/Veli = 0,9 olduğundan Can/Ali = 0,81'dir. Ali 100 m'yi bitirdiğinde Can 81 m gitmiş, çizgiye 100 − 81 = ${dog} m uzaktadır. 20, iki farkı toplamaktır (10 + 10); 10, yalnız ikinci farkı almaktır; 81, Can'ın gittiği yolu uzaklık sanmaktır; 9 ise ikinci 10 m'lik farkı hız oranıyla küçültüp 10 · 0,9 almaktır.` }); }
