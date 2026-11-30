// r07 · yeni SAYILAR partisi (z6-mat-001…004). Önceki bankada olmayan kurgular: tahtada fark işlemi (parite + üst sınır), farklı parçalarla en büyük çarpım,
// komşu kesirler arasındaki en küçük paydalı kesir, karekökün tam kısımlarının toplamı. Her çeldirici, kodda hesaplanan gerçek bir hata modelinden gelir.
import { soru } from "../lib.mjs";
const T = "mat", K = "Sayılar";
const Z = def => soru({ on: "z6", s: T, t: K, d: 3, uretme: false, ...def, yanlis: [...new Set(def.yanlis)].filter(v => v !== def.dogru).slice(0, 4) });

// 1 · Tahtada 1…10; iki sayı silinip farkının mutlak değeri yazılıyor; son sayı kaç farklı değer alabilir?
{ const memo = new Map(), f = a => { const k = a.slice().sort((x, y) => x - y).join(","); if (memo.has(k)) return memo.get(k); const r = new Set(); if (a.length === 1) r.add(a[0]); else for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) { const b = a.filter((_, t) => t !== i && t !== j); b.push(Math.abs(a[i] - a[j])); for (const v of f(b)) r.add(v); } memo.set(k, r); return r; };
  const deg = [...f([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])].sort((a, b) => a - b);
  if (deg.join() !== "1,3,5,7,9") throw new Error("Y1 " + deg);
  const dog = deg.length, h1 = 11 /* 0…10 hepsi */, h2 = 10 /* 1…10 */, h3 = 9 /* 1…9, parite unutulmuş */, h4 = 4 /* 1,3,5,7 */;
  Z({ q: "Tahtaya 1, 2, 3, …, 10 sayıları yazılmıştır. Her adımda tahtadan herhangi iki sayı silinip yerine bu iki sayının farkının mutlak değeri yazılıyor. Tahtada tek bir sayı kalana kadar bu işlem sürdürülüyor. Tahtada son kalan sayı kaç farklı değer alabilir?",
    dogru: dog, yanlis: [h1, h2, h3, h4],
    x: () => `Her işlemde |a − b| ≤ en büyük(a, b) olduğundan tahtadaki en büyük sayı hiç artmaz; son sayı en çok 10 olabilir. Ayrıca |a − b| ile a + b aynı pariteli olduğundan tahtadaki sayıların toplamının paritesi hiç değişmez: 1 + 2 + … + 10 = 55 tek olduğundan son sayı tektir. Böylece son sayı 1, 3, 5, 7 ya da 9'dur (10 çift olduğundan olamaz). Beş değerin hepsi elde edilir; örneğin 9 için işlemler sırasıyla (1,2 → 1), (3,4 → 1), (5,7 → 2), (6,9 → 3), (8,1 → 7), (1,7 → 6), (2,6 → 4), (3,4 → 1), (10,1 → 9) biçimindedir; öteki dört değer için de işlem dizileri vardır (tüm olasılıklar kodla taranmıştır). Farklı değer sayısı ${dog}. ` +
      `Çeldiriciler: ${h1} — yalnız "en çok 10" düşünülüp 0'dan 10'a her değer sayılmıştır; ${h2} — 0 elenmiş ama parite kullanılmadan 1'den 10'a her değer sayılmıştır; ${h3} — 1'den 9'a her değer sayılmıştır (10 elenmiş, parite yine unutulmuştur); ${h4} — 9'un elde edilemeyeceği sanılıp yalnız 1, 3, 5, 7 sayılmıştır.` });
}

// 2 · Toplamı 20 olan farklı pozitif tam sayılar; çarpımın en büyük değeri
{ let en = 0, liste = []; const git = (kal, min, cur, carp) => { if (kal === 0) { if (carp > en) { en = carp; liste = [cur.slice()]; } else if (carp === en) liste.push(cur.slice()); return; } for (let v = min; v <= kal; v++) { cur.push(v); git(kal - v, v + 1, cur, carp * v); cur.pop(); } }; git(20, 1, [], 1);
  if (en !== 720 || liste.length !== 1 || liste[0].join() !== "2,3,4,5,6") throw new Error("Y2 " + JSON.stringify([en, liste]));
  let tekrarli = 0; const g2 = (kal, min, carp) => { if (kal === 0) { tekrarli = Math.max(tekrarli, carp); return; } for (let v = min; v <= kal; v++) g2(kal - v, v, carp * v); }; g2(20, 1, 1);
  const h1 = 1 * 2 * 3 * 4 * 10, h2 = 2 * 3 * 4 * 11, h3 = 3 * 4 * 5 * 8;
  if (tekrarli !== 1458 || h1 !== 240 || h2 !== 264 || h3 !== 480) throw new Error("Y2 hata modelleri");
  // ≤4 parça sınırı ve 5 parçada a=1 durumu için sayısal doğrulama (ispattaki değerler)
  const k3 = Math.round((20 / 3) ** 3 * 10) / 10, k4 = 5 ** 4, k5a = Math.round((19 / 4) ** 4 * 10) / 10;
  if (!(20 < en && 100 < en && k3 < en && k4 < en && k5a < en) || k4 !== 625 || k3 !== 296.3 || k5a !== 509.1 || 1 + 2 + 3 + 4 + 5 + 6 !== 21 || 2 + 3 + 4 + 5 + 6 !== 20) throw new Error("Y2 ispat sınırları " + [k3, k4, k5a]);
  { let enAz = 0; const gz = (kal, min, adet, carp) => { if (kal === 0) { if (adet <= 4) enAz = Math.max(enAz, carp); return; } for (let v = min; v <= kal; v++) gz(kal - v, v + 1, adet + 1, carp * v); }; gz(20, 1, 0, 1); if (enAz > 625) throw new Error("Y2 ≤4 parça sınırı aşıldı " + enAz); }
  Z({ q: "Toplamları 20 olan, birbirinden farklı pozitif tam sayıların çarpımı hesaplanıyor. Bu çarpımın alabileceği en büyük değer kaçtır?",
    dogru: en, yanlis: [tekrarli, h1, h2, h3],
    x: () => `Çarpımı büyütmek için sayıların birbirine yakın olması gerekir; 1 çarpımı değiştirmediğinden kullanılmaz (1'i başka bir sayıya eklemek çarpımı artırır). Farklı sayılarla en yakın seçim ardışık sayılardır ve 2 + 3 + 4 + 5 + 6 = 20 toplamı tam yakalar: çarpım 2·3·4·5·6 = ${en}. ` +
      `Başka ayrılışın bunu aşamadığının ispatı (k = sayı adedi): k ≥ 6 olamaz, çünkü birbirinden farklı 6 pozitif tam sayının toplamı en az 1 + 2 + 3 + 4 + 5 + 6 = 21 > 20'dir. k ≤ 4 için aritmetik-geometrik ortalama eşitsizliğinden çarpım ≤ (20/k)^k olur: k = 1 için 20, k = 2 için 100, k = 3 için (20/3)³ ≈ ${k3}, k = 4 için 5⁴ = ${k4}; hepsi ${en}'den küçüktür, yani dört veya daha az sayıyla çarpım ${en}'yi geçemez. k = 5 için sayılar a < b < c < d < e olsun. a = 1 ise çarpım b·c·d·e ve b + c + d + e = 19 olduğundan çarpım ≤ (19/4)⁴ ≈ ${k5a} < ${en} olur. a ≥ 2 ise b ≥ 3, c ≥ 4, d ≥ 5, e ≥ 6 olduğundan toplam en az 2 + 3 + 4 + 5 + 6 = 20'dir; toplam tam 20 olduğundan sayılar yalnız 2, 3, 4, 5, 6 olabilir ve çarpım ${en} bulunur. Böylece en büyük değer ${en}'dir (tüm ayrılışlar ayrıca kodla taranmıştır). ` +
      `Çeldiriciler: ${tekrarli} — "farklı" koşulu unutulup 3'lerden oluşan ayrılış (3·3·3·3·3·3·2) alınmıştır; ${h1} — 1'den başlayıp kalan fazlalık en büyük sayıya eklenmiştir (1, 2, 3, 4, 10); ${h2} — dört sayı alınıp fazlalık en büyüğe eklenmiştir (2, 3, 4, 11); ${h3} — dört sayı birbirine yakın seçilmiştir (3, 4, 5, 8) ama beş sayı daha iyi sonuç verir.` });
}

// 3 · 8/21 ile 13/34 arasındaki en küçük paydalı kesrin pay + paydası
{ let q0 = null, p0 = null; for (let q = 1; q <= 500 && q0 === null; q++) for (let p = 1; p < q; p++) if (p * 21 > 8 * q && p * 34 < 13 * q) { q0 = q; p0 = p; break; }
  if (q0 !== 55 || p0 !== 21 || 13 * 21 - 8 * 34 !== 1) throw new Error("Y3 " + [q0, p0]);
  const dog = p0 + q0, h1 = 8 + 21, h2 = 13 + 34, h3 = 34 + 89, ort = (8 * 34 + 13 * 21), ortPay = 2 * 21 * 34;
  const g = (a, b) => b ? g(b, a % b) : a, gg = g(ort, ortPay), h4 = ort / gg + ortPay / gg;
  if (dog !== 76 || h3 !== 123 || h4 !== 1973) throw new Error("Y3 hata modelleri " + [dog, h3, h4]);
  // 34/89, 21/55 ile 13/34 arasında mı?
  if (!(34 * 55 > 21 * 89 && 34 * 34 < 13 * 89)) throw new Error("Y3 34/89 aralıkta değil");
  Z({ q: "8/21 ile 13/34 kesirleri arasında bulunan (bu iki kesir dahil değil) bütün kesirler içinde paydası en küçük olanın pay ile paydasının toplamı kaçtır?",
    dogru: dog, yanlis: [h1, h2, h3, h4],
    x: () => `8/21 < p/q < 13/34 olsun. 21p − 8q = m ve 13q − 34p = n pozitif tam sayılardır (m, n ≥ 1). Birinci eşitliği 34 ile, ikinciyi 21 ile çarpıp toplarsak q·(−272 + 273) = 34m + 21n ⇒ q = 34m + 21n ≥ 34 + 21 = 55 bulunur. m = n = 1 için q = 55 ve 21p = 8·55 + 1 = 441 ⇒ p = 21; 13·55 − 34·21 = 1 olduğundan n = 1 de sağlanır. Kesir 21/55 (yaklaşık 0,3810 < 0,3818 < 0,3824) ve pay + payda = ${dog}. ` +
      `Çeldiriciler: ${h1} — açık aralık unutulup sol uç 8/21 seçilmiştir; ${h2} — sağ uç 13/34 seçilmiştir; ${h3} — 21/55 bulunduktan sonra aralık yeniden bölünüp 34/89 alınmıştır; ${h4} — iki kesrin ortalaması alınmıştır (545/1428).` });
}

// 4 · n = 1…50 için √n'nin tam kısımlarının toplamı
{ let s = 0, sq = 0, yuk = 0; for (let n = 1; n <= 50; n++) { const k = Math.floor(Math.sqrt(n + 1e-9)); s += k; if (k * k === n) sq++; yuk += Math.ceil(Math.sqrt(n) - 1e-9); }
  const grup = [3, 5, 7, 9, 11, 13], hesap = grup.reduce((t, c, i) => t + (i + 1) * c, 0) + 7 * 2;
  const h1 = hesap - 14 + 7 * 15, h2 = hesap - 14, h3 = hesap - 7, h4 = yuk;
  if (s !== 217 || hesap !== 217 || sq !== 7 || h1 !== 308 || h2 !== 203 || h3 !== 210 || h4 !== 260) throw new Error("Y4 " + JSON.stringify([s, hesap, sq, h1, h2, h3, h4]));
  Z({ d: 2, q: "Bir pozitif gerçek sayının tam kısmı, o sayının ondalık yazılışında virgülden önceki kısımdır (örneğin 5,83 sayısının tam kısmı 5'tir). n = 1, 2, 3, …, 50 için √n sayılarının tam kısımlarının toplamı kaçtır?",
    dogru: s, yanlis: [h1, h2, h3, h4],
    x: () => `√n'nin tam kısmı k olması için k² ≤ n ≤ k² + 2k, yani k değeri tam (2k + 1) tane n için alınır. n = 1…50 için: k = 1 için 3 sayı, k = 2 için 5, k = 3 için 7, k = 4 için 9, k = 5 için 11, k = 6 için 13 sayı (n = 36…48), k = 7 için yalnızca n = 49 ve 50 (2 sayı). Toplam = 1·3 + 2·5 + 3·7 + 4·9 + 5·11 + 6·13 + 7·2 = 3 + 10 + 21 + 36 + 55 + 78 + 14 = ${s}. ` +
      `Çeldiriciler: ${h1} — son grup eksik bırakılmayıp tam sayılmıştır (7·15 = 105); ${h2} — 49 ve 50 hiç toplanmamıştır; ${h3} — yalnız 50 atlanmıştır; ${h4} — tam kare olmayan her n için tam kısım yerine bir üst tam sayı alınmıştır.` });
}
