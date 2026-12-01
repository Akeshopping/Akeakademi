// r08 · yeni PROBLEMLER partisi (z7-mat-001…003). Kurgular bankada yok (lig puanı sınırı, eşit olmayan kollu terazi, iki kapla ölçme).
// Her çeldirici, kodda hesaplanan gerçek bir hata modelinden gelir. Tam tarama (3^15 sonuç) dogrula-bagimsiz-r08.mjs içinde ayrıca yapılır.
import { soru } from "../lib.mjs";
const T = "mat", K = "Problemler";
const Z = def => soru({ on: "z7", s: T, t: K, d: 3, uretme: false, ...def, yanlis: [...new Set(def.yanlis)].filter(v => v !== def.dogru).slice(0, 4) });

// 1 · 6 takımlı tek devreli lig, galibiyet 3 / beraberlik 1; bütün puanlar farklı; son sıradaki en çok kaç puan alabilir? (ZOR adayı)
{ const n = 6, T = "ABCDEF", M = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) M.push([i, j]);
  // Açık 15 maçlık çizelge (">" soldaki kazandı, "=" berabere). Puanlar bu listeden yeniden hesaplanır.
  const CIZELGE = ["A>B", "A>C", "A>D", "A>E", "F>A", "B>C", "B>D", "B>E", "F>B", "C>D", "E>C", "C>F", "D=E", "D>F", "E=F"];
  const pu = () => { const p = Object.fromEntries([...T].map(t => [t, 0])), oy = new Set(); for (const m of CIZELGE) { const a = m[0], b = m[2]; oy.add([a, b].sort().join("")); if (m[1] === ">") p[a] += 3; else { p[a]++; p[b]++; } } if (CIZELGE.length !== 15 || oy.size !== 15) throw new Error("Y1 çizelge: 15 farklı maç değil"); return p; };
  const P = pu(), ornek = Object.values(P), sirali = ornek.slice().sort((x, y) => x - y);
  if (JSON.stringify(P) !== '{"A":12,"B":9,"C":6,"D":4,"E":5,"F":7}' || new Set(ornek).size !== 6 || sirali[0] !== 4) throw new Error("Y1 çizelge puanları " + JSON.stringify(P));
  // sınır aritmetiği: son sıra x ise toplam ≥ x + (x+1) + … + (x+5) = 6x + 15; toplam ≤ 3·15 = 45
  const sinir = x => 6 * x + 15, enBuyukSaf = [0, 1, 2, 3, 4, 5, 6].filter(x => sinir(x) <= 45).pop();
  if (enBuyukSaf !== 5 || sinir(5) !== 45 || sinir(4) !== 39 || M.length !== 15) throw new Error("Y1 sınır");
  // çeldirici hata modelleri, kodda hesaplanır
  const enc = (n2, izinBer, farkli) => { const MM = []; for (let i = 0; i < n2; i++) for (let j = i + 1; j < n2; j++) MM.push([i, j]); const q = new Array(n2).fill(0); let en = -1; const git = k => { if (k === MM.length) { const s2 = q.slice().sort((x, y) => x - y); if (farkli && s2.some((v, i) => i && v === s2[i - 1])) return; if (s2[0] > en) en = s2[0]; return; } const [a, b] = MM[k]; q[a] += 3; git(k + 1); q[a] -= 3; q[b] += 3; git(k + 1); q[b] -= 3; if (izinBer) { q[a]++; q[b]++; git(k + 1); q[a]--; q[b]--; } }; git(0); return en; };
  const hBeraberliksiz = enc(6, false, true), hBes = enc(5, true, true);
  // puanlar eşit olabilseydi: 6 takımın hepsinin 7 puan aldığı bir sonuç var mı (her takım 2G 1B 2M)? Yapıcı arama:
  const esit7 = (() => { const q = new Array(n).fill(0); let bulundu = false; const git = k => { if (bulundu) return; if (k === 15) { if (q.every(v => v === 7)) bulundu = true; return; } const [a, b] = M[k]; for (const [x, y] of [[3, 0], [0, 3], [1, 1]]) { q[a] += x; q[b] += y; if (q[a] <= 7 && q[b] <= 7) git(k + 1); q[a] -= x; q[b] -= y; if (bulundu) return; } }; git(0); return bulundu; })();
  if (hBeraberliksiz !== 0 || hBes !== 3 || !esit7) throw new Error("Y1 hata modelleri " + JSON.stringify([hBeraberliksiz, hBes, esit7]));
  const dog = 4, h1 = enBuyukSaf /* 5 */, h2 = hBes /* 3 */, h3 = 7 /* farklılık koşulu yok sayılırsa */, h4 = hBeraberliksiz /* 0 */;
  const cizSatir = CIZELGE.map(m => m[1] === ">" ? `${m[0]} ${m[2]}'yi yendi`.replace(/^(.) (.)'yi yendi$/, "$1–$2: $1 kazandı") : `${m[0]}–${m[2]}: berabere`).join("; ");
  Z({ q: "6 takımın katıldığı bir ligde her takım diğer takımların her biriyle bir kez oynamıştır. Galibiyet 3, beraberlik 1, mağlubiyet 0 puandır. Lig sonunda takımların puanlarının hepsi birbirinden farklı çıkmıştır. Puan sıralamasında son sırada yer alan takım en çok kaç puan almış olabilir?",
    dogru: dog, yanlis: [h1, h2, h3, h4],
    x: () => `Toplam 15 maç oynanır; her maçta en çok 3 puan dağıtıldığından bütün takımların puanları toplamı en çok 45'tir. Son sıradaki takımın puanı x ise ötekilerin puanları farklı olduğundan en az x + 1, x + 2, x + 3, x + 4, x + 5'tir; toplam en az x + (x + 1) + … + (x + 5) = 6x + 15 olur. 6x + 15 ≤ 45 ise x ≤ 5. x = 5 olabilir mi? Olsaydı toplam tam 6·5 + 15 = 45 olurdu; bu da ancak 15 maçın hepsi galibiyetle bitmişse mümkündür (bir beraberlik toplamı 2 puan azaltır). O zaman her takımın puanı 3'ün katı olurdu, oysa son sıradaki 5 puanlıdır: çelişki. Yani x = 5 olamaz, x ≥ 6 da olamaz. x = 4 olur mu? Evet: A, B, C, D, E, F takımlarının oynadığı 15 maç şöyle bitmiş olsun: ${cizSatir}. Puanlar A = 12, B = 9, C = 6, D = 4, E = 5, F = 7 olur; hepsi farklıdır ve en düşüğü 4'tür. Son sıradaki en çok ${dog} puan alır. ` +
      `Çeldiriciler: ${h1} — yalnız toplam sınırı (6x + 15 ≤ 45) kullanılmış, 45 puanın bütün maçların galibiyetle bitmesi ve puanların 3'ün katı olması anlamına geldiği görülmemiştir; ${h2} — 5 takımlı ligin cevabı alınmıştır; ${h3} — puanların farklı olması koşulu yok sayılmıştır (6 takımın hepsi 7 puan alabilir, en düşük 7 olur); ${h4} — bütün maçların galibiyetle bittiği sanılıp puanların 0, 3, 6, … olması gerektiği düşünülmüştür.` });
}

// 2 · kolları eşit olmayan terazi: gerçek kütle = karekök(a·b)
{ const a = 9, b = 16, m = Math.sqrt(a * b); if (m !== 12) throw new Error("Y2");
  // doğrulama: kol oranı r = L/R için m·L = a·R ve b·L = m·R → m² = a·b; sayısal tarama
  let bulunan = []; for (let m2 = 1; m2 <= 200; m2++) { const r1 = a / m2, r2 = m2 / b; if (Math.abs(r1 - r2) < 1e-12) bulunan.push(m2); } if (bulunan.join() !== "12") throw new Error("Y2 tarama " + bulunan);
  const h1 = (a + b) / 2, h2 = a * b, h3 = a + b, h4 = b - a;
  if (h1 !== 12.5 || h2 !== 144 || h3 !== 25 || h4 !== 7) throw new Error("Y2 hata modelleri");
  Z({ d: 2, q: "Kolları eşit uzunlukta olmayan bir terazide kefelerin kütlesi önemsizdir. Bir kavun sol kefeye konulduğunda, dengenin sağlanması için sağ kefeye 9 kg'lık ağırlık konuluyor. Aynı kavun sağ kefeye konulduğunda ise dengenin sağlanması için sol kefeye 16 kg'lık ağırlık konuluyor. Her iki ölçümde de 9 kg ve 16 kg'lık ağırlıklar kavunun karşı kefesindedir. Kavunun gerçek kütlesi kaç kilogramdır?",
    dogru: m, yanlis: [h1, h2, h3, h4],
    x: () => `Sol kolun uzunluğu L, sağ kolun uzunluğu R, kavunun kütlesi m olsun. Denge koşulu (kütle × kol) her iki yanda eşittir. Kavun solda, 9 kg sağda iken m·L = 9·R; kavun sağda, 16 kg solda iken m·R = 16·L olur. Kol oranını yok etmek için birinci eşitlikten L/R = 9/m, ikinciden L/R = m/16 yazılır; bu ikisi eşit olduğundan m² = 9·16 = 144 ve m = ${m}. ` +
      `Çeldiriciler: ${String(h1).replace('.', ',')} — iki okumanın aritmetik ortalaması alınmıştır; ${h2} — iki okuma çarpılıp karekök alınmamıştır; ${h3} — iki okuma toplanmıştır; ${h4} — iki okumanın farkı alınmıştır.` });
}

// 3 · iki kapla ölçme: 13 L ve 8 L kapla bir kapta tam 9 L; en az işlem sayısı (BFS)
{ const A = 13, B = 8, t = 9;
  const bfs = () => { const seen = new Map([["0,0", null]]); let fr = [[0, 0]]; const sonlar = []; while (fr.length) { const nx = []; for (const [a, b] of fr) { if (a === t || b === t) { const yol = []; let k = a + "," + b; while (k) { yol.push(k); const o = seen.get(k); k = o && o.k; } return yol.reverse().map((k, i, y) => { const [p, q] = k.split(",").map(Number); if (!i) return "baş"; const [p0, q0] = y[i - 1].split(",").map(Number); return (p === A && q === q0) || (q === B && p === p0) ? "doldur" : (p === 0 && q === q0) || (q === 0 && p === p0) ? "boşalt" : "aktar"; }).slice(1); } const mv = [[A, b], [a, B], [0, b], [a, 0]]; let x = Math.min(a, B - b); mv.push([a - x, b + x]); x = Math.min(b, A - a); mv.push([a + x, b - x]); for (const [p, q] of mv) { const k = p + "," + q; if (!seen.has(k)) { seen.set(k, { k: a + "," + b }); nx.push([p, q]); } } } fr = nx; } return null; };
  const islem = bfs(); const dog = islem.length, F = islem.filter(s => s === "doldur").length, E = islem.filter(s => s === "boşalt").length, P = islem.filter(s => s === "aktar").length;
  // tek yönlü stratejiler (her seferinde aynı kabı doldur / aynı yöne aktar)
  const strat = dolBuyuk => { let a = 0, b = 0, s = 0; for (let i = 0; i < 400; i++) { if (a === t || b === t) return s; if (dolBuyuk) { if (a === 0) { a = A; s++; } else if (b === B) { b = 0; s++; } else { const x = Math.min(a, B - b); a -= x; b += x; s++; } } else { if (b === 0) { b = B; s++; } else if (a === A) { a = 0; s++; } else { const x = Math.min(b, A - a); b -= x; a += x; s++; } } } return -1; };
  const sb = strat(true), sk = strat(false);
  // 8'lik kabı doldurup 13'lüğe aktar yönünün adım adım yazılışı (durumlar öğrenciye gösterilir)
  const adimlar = []; { let a = 0, b = 0; while (a !== t && b !== t) { let ac; if (b === 0) { b = B; ac = "8'liği doldur"; } else if (a === A) { a = 0; ac = "13'lüğü boşalt"; } else { const x = Math.min(b, A - a); b -= x; a += x; ac = "8'likten 13'lüğe aktar"; } adimlar.push(`${ac} → (${a}, ${b})`); } }
  if (adimlar.length !== 18 || adimlar.at(-1) !== "8'likten 13'lüğe aktar → (9, 0)" && !adimlar.at(-1).includes("(9,")) throw new Error("Y3 adımlar " + adimlar.length + adimlar.at(-1));
  if (dog !== 18 || sb !== 22 || sk !== 18) throw new Error("Y3 " + JSON.stringify([dog, sb, sk, F, E, P]));
  // hata modeli: "toplam 9 litre" (iki kaptaki su toplamı) hedef sanılırsa en kısa yol
  const bfsToplam = () => { const seen = new Map([["0,0", 0]]); let fr = [[0, 0]]; while (fr.length) { const nx = []; for (const [a, b] of fr) { const d = seen.get(a + "," + b); if (a + b === t) return d; const mv = [[A, b], [a, B], [0, b], [a, 0]]; let x = Math.min(a, B - b); mv.push([a - x, b + x]); x = Math.min(b, A - a); mv.push([a + x, b - x]); for (const [p, q] of mv) { const k = p + "," + q; if (!seen.has(k)) { seen.set(k, d + 1); nx.push([p, q]); } } } fr = nx; } return -1; };
  const h1 = sb, h2 = P, h3 = bfsToplam(), h4 = F + P;
  if (new Set([dog, h1, h2, h3, h4]).size !== 5) throw new Error("Y3 çeldirici çakışması " + JSON.stringify([dog, h1, h2, h3, h4]));
  Z({ d: 2, q: "Hiç ölçeği olmayan 13 litrelik ve 8 litrelik iki kap ile bir musluk vardır; başlangıçta iki kap da boştur. Şu üç işlemin her biri birer işlem sayılır: bir kabı musluktan tamamen doldurmak, bir kabı tamamen boşaltmak, bir kaptan ötekine ya kaynak kap boşalana ya da hedef kap dolana kadar su aktarmak. Kaplardan birinde tam 9 litre su elde etmek için en az kaç işlem gerekir?",
    dogru: dog, yanlis: [h1, h2, h3, h4],
    x: () => `Durumu (13 L'lik kapta, 8 L'lik kapta) litre olarak yazalım. 18 işlemlik bir yol: ${adimlar.map((a, i) => `${i + 1}) ${a}`).join("; ")}. Böylece 13 L'lik kapta tam 9 L olur. Daha kısa yol yoktur: başlangıçtan her işlemle ulaşılabilen bütün durumlar adım adım listelenince (her adımda yeni durum bulunmayana dek) 9 L'nin hiçbir kapta bulunmadığı en erken adım 18'dir; 17 işlem ya da daha azıyla ulaşılan durumların hiçbirinde 9 L yoktur. `+
      `Çeldiriciler: ${h1} — yanlış yön seçilmiştir (hep 13'lük kabı doldurup 8'liğe aktarma yönü, ${h1} işlem); ${h2} — yalnız aktarma işlemleri sayılıp doldurma ve boşaltmalar sayılmamıştır; ${h3} — 9 litre iki kaptaki suyun toplamı sanılmıştır (en kısa yol o durumda ${h3}); ${h4} — boşaltma işlemleri sayılmamıştır (yalnız doldurma + aktarma).` });
}
