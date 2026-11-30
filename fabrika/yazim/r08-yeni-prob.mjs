// r08 · yeni PROBLEMLER partisi (z7-mat-001…003). Kurgular bankada yok (lig puanı sınırı, eşit olmayan kollu terazi, iki kapla ölçme).
// Her çeldirici, kodda hesaplanan gerçek bir hata modelinden gelir. Tam tarama (3^15 sonuç) dogrula-bagimsiz-r08.mjs içinde ayrıca yapılır.
import { soru } from "../lib.mjs";
const T = "mat", K = "Problemler";
const Z = def => soru({ on: "z7", s: T, t: K, d: 3, uretme: false, ...def, yanlis: [...new Set(def.yanlis)].filter(v => v !== def.dogru).slice(0, 4) });

// 1 · 6 takımlı tek devreli lig, galibiyet 3 / beraberlik 1; bütün puanlar farklı; son sıradaki en çok kaç puan alabilir? (ZOR adayı)
{ const n = 6, M = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) M.push([i, j]);
  // yapıcı: son sıra x puan olacak biçimde, tüm puanları farklı bir sonuç bulan DFS (ilk bulunanda durur)
  const bul = x => { const p = new Array(n).fill(0); let sonuc = null; const git = k => { if (sonuc) return; if (k === M.length) { const s = [...p].sort((a, b) => a - b); if (s[0] === x && s.every((v, i) => !i || v !== s[i - 1])) sonuc = s; return; } const [a, b] = M[k]; p[a] += 3; git(k + 1); p[a] -= 3; if (sonuc) return; p[b] += 3; git(k + 1); p[b] -= 3; if (sonuc) return; p[a]++; p[b]++; git(k + 1); p[a]--; p[b]--; }; git(0); return sonuc; };
  const ornek = bul(4); if (!ornek || ornek[0] !== 4) throw new Error("Y1 örnek yok");
  // sınır aritmetiği: son sıra x ise toplam ≥ x + (x+1) + … + (x+5) = 6x + 15; toplam ≤ 3·15 = 45
  const sinir = x => 6 * x + 15, enBuyukSaf = [0, 1, 2, 3, 4, 5, 6].filter(x => sinir(x) <= 45).pop();
  if (enBuyukSaf !== 5 || sinir(5) !== 45 || sinir(4) !== 39 || M.length !== 15) throw new Error("Y1 sınır");
  const dog = 4, h1 = enBuyukSaf /* yalnız toplam sınırı: 5 */, h2 = 3 /* 5 takım sonucu */, h3 = 2 /* 4 takım sonucu */, h4 = 0 /* "en az" sanılması */;
  Z({ q: "6 takımın katıldığı bir ligde her takım diğer takımların her biriyle bir kez oynamıştır. Galibiyet 3, beraberlik 1, mağlubiyet 0 puandır. Lig sonunda takımların puanlarının hepsi birbirinden farklı çıkmıştır. Puan sıralamasında son sırada yer alan takım en çok kaç puan almış olabilir?",
    dogru: dog, yanlis: [h1, h2, h3, h4],
    x: () => `Toplam 15 maç oynanır; maç başına en çok 3 puan dağıtıldığından bütün takımların puan toplamı en çok 45'tir. Son sıradaki takımın puanı x ise ötekiler en az x + 1, x + 2, …, x + 5 puandadır; toplam en az 6x + 15 olur. x = 5 için bu en az değer tam 45 eder: toplam 45 olabilmesi için 15 maçın hepsi galibiyetle bitmelidir (beraberlik toplamı 2 puana düşürür), bu durumda her takımın puanı 3'ün katıdır; oysa son sıradaki 5 puanlıdır, 3'ün katı değildir. Çelişki: x = 5 olamaz (x ≥ 6 için 6x + 15 > 45 olduğundan zaten olamaz). x = 4 olabilir: örneğin puanları ${ornek.join(", ")} olan bir sonuç tablosu vardır (kodla bulundu). Son sıradaki en çok ${dog} puan alır. ` +
      `Çeldiriciler: ${h1} — yalnız toplam sınırı (6x + 15 ≤ 45) kullanılıp "toplam 45 ise bütün sonuçlar galibiyettir, puanlar 3'ün katıdır" çelişkisi görülmemiştir; ${h2} — 5 takımlı ligin cevabı alınmıştır; ${h3} — 4 takımlı ligin cevabı alınmıştır; ${h4} — "en çok" yerine "en az" sanılmıştır (son sıra hiç puan alamayabilir).` });
}

// 2 · kolları eşit olmayan terazi: gerçek kütle = karekök(a·b)
{ const a = 9, b = 16, m = Math.sqrt(a * b); if (m !== 12) throw new Error("Y2");
  // doğrulama: kol oranı r = L/R için m·L = a·R ve b·L = m·R → m² = a·b; sayısal tarama
  let bulunan = []; for (let m2 = 1; m2 <= 200; m2++) { const r1 = a / m2, r2 = m2 / b; if (Math.abs(r1 - r2) < 1e-12) bulunan.push(m2); } if (bulunan.join() !== "12") throw new Error("Y2 tarama " + bulunan);
  const h1 = (a + b) / 2, h2 = a * b, h3 = a + b, h4 = b - a;
  if (h1 !== 12.5 || h2 !== 144 || h3 !== 25 || h4 !== 7) throw new Error("Y2 hata modelleri");
  Z({ d: 2, q: "Kolları eşit uzunlukta olmayan bir terazide kefelerin kütlesi önemsizdir. Bir kavun sol kefeye konulduğunda 9 kg'lık ağırlıkla, sağ kefeye konulduğunda ise 16 kg'lık ağırlıkla dengeleniyor. Kavunun gerçek kütlesi kaç kilogramdır?",
    dogru: m, yanlis: [h1, h2, h3, h4],
    x: () => `Sol kolun uzunluğu L, sağ kolun uzunluğu R, kavunun kütlesi m olsun. Kavun solda iken m·L = 9·R, sağda iken 16·L = m·R olur. Kol oranını yok etmek için birinci eşitlikten L/R = 9/m, ikinciden L/R = m/16 yazılır; bu ikisi eşit olduğundan m² = 9·16 = 144 ve m = ${m}. ` +
      `Çeldiriciler: ${h1} — iki okumanın aritmetik ortalaması alınmıştır; ${h2} — iki okuma çarpılıp karekök alınmamıştır; ${h3} — iki okuma toplanmıştır; ${h4} — iki okumanın farkı alınmıştır.` });
}

// 3 · iki kapla ölçme: 13 L ve 8 L kapla bir kapta tam 9 L; en az işlem sayısı (BFS)
{ const A = 13, B = 8, t = 9;
  const bfs = () => { const seen = new Map([["0,0", null]]); let fr = [[0, 0]]; const sonlar = []; while (fr.length) { const nx = []; for (const [a, b] of fr) { if (a === t || b === t) { const yol = []; let k = a + "," + b; while (k) { yol.push(k); const o = seen.get(k); k = o && o.k; } return yol.reverse().map((k, i, y) => { const [p, q] = k.split(",").map(Number); if (!i) return "baş"; const [p0, q0] = y[i - 1].split(",").map(Number); return (p === A && q === q0) || (q === B && p === p0) ? "doldur" : (p === 0 && q === q0) || (q === 0 && p === p0) ? "boşalt" : "aktar"; }).slice(1); } const mv = [[A, b], [a, B], [0, b], [a, 0]]; let x = Math.min(a, B - b); mv.push([a - x, b + x]); x = Math.min(b, A - a); mv.push([a + x, b - x]); for (const [p, q] of mv) { const k = p + "," + q; if (!seen.has(k)) { seen.set(k, { k: a + "," + b }); nx.push([p, q]); } } } fr = nx; } return null; };
  const islem = bfs(); const dog = islem.length, F = islem.filter(s => s === "doldur").length, E = islem.filter(s => s === "boşalt").length, P = islem.filter(s => s === "aktar").length;
  // tek yönlü stratejiler (her seferinde aynı kabı doldur / aynı yöne aktar)
  const strat = dolBuyuk => { let a = 0, b = 0, s = 0; for (let i = 0; i < 400; i++) { if (a === t || b === t) return s; if (dolBuyuk) { if (a === 0) { a = A; s++; } else if (b === B) { b = 0; s++; } else { const x = Math.min(a, B - b); a -= x; b += x; s++; } } else { if (b === 0) { b = B; s++; } else if (a === A) { a = 0; s++; } else { const x = Math.min(b, A - a); b -= x; a += x; s++; } } } return -1; };
  const sb = strat(true), sk = strat(false);
  if (dog !== 18 || sb !== 22 || sk !== 18) throw new Error("Y3 " + JSON.stringify([dog, sb, sk, F, E, P]));
  // hata modeli: "toplam 9 litre" (iki kaptaki su toplamı) hedef sanılırsa en kısa yol
  const bfsToplam = () => { const seen = new Map([["0,0", 0]]); let fr = [[0, 0]]; while (fr.length) { const nx = []; for (const [a, b] of fr) { const d = seen.get(a + "," + b); if (a + b === t) return d; const mv = [[A, b], [a, B], [0, b], [a, 0]]; let x = Math.min(a, B - b); mv.push([a - x, b + x]); x = Math.min(b, A - a); mv.push([a + x, b - x]); for (const [p, q] of mv) { const k = p + "," + q; if (!seen.has(k)) { seen.set(k, d + 1); nx.push([p, q]); } } } fr = nx; } return -1; };
  const h1 = sb, h2 = P, h3 = bfsToplam(), h4 = F + P;
  if (new Set([dog, h1, h2, h3, h4]).size !== 5) throw new Error("Y3 çeldirici çakışması " + JSON.stringify([dog, h1, h2, h3, h4]));
  Z({ d: 2, q: "Hiç ölçeği olmayan 13 litrelik ve 8 litrelik iki kap ile bir musluk vardır; başlangıçta iki kap da boştur. Şu üç işlemin her biri birer işlem sayılır: bir kabı musluktan tamamen doldurmak, bir kabı tamamen boşaltmak, bir kaptan ötekine ya kaynak kap boşalana ya da hedef kap dolana kadar su aktarmak. Kaplardan birinde tam 9 litre su elde etmek için en az kaç işlem gerekir?",
    dogru: dog, yanlis: [h1, h2, h3, h4],
    x: () => `Durumlar (13'lük kapta a, 8'lik kapta b litre) olarak taranır; her işlem bir durumdan ötekine geçiştir ve en kısa yol aranır. Hep 13'lük kabı doldurup 8'likteki boşluğa aktarmak, 8'lik dolunca boşaltmak yönünde ${sb} işlemde, hep 8'lik kabı doldurup 13'lüğe aktarmak, 13'lük dolunca boşaltmak yönünde ise ${sk} işlemde 9 litreye ulaşılır; iki yönün kısası ${dog} işlemdir (tüm durumlar kodla taranmıştır; bu yoldaki işlemler: ${F} doldurma, ${E} boşaltma, ${P} aktarma). ` +
      `Çeldiriciler: ${h1} — yanlış yön seçilmiştir (hep 13'lük kabı doldurup 8'liğe aktarma yönü, ${h1} işlem); ${h2} — yalnız aktarma işlemleri sayılıp doldurma ve boşaltmalar sayılmamıştır; ${h3} — 9 litre iki kaptaki suyun toplamı sanılmıştır (en kısa yol o durumda ${h3}); ${h4} — boşaltma işlemleri sayılmamıştır (yalnız doldurma + aktarma).` });
}
