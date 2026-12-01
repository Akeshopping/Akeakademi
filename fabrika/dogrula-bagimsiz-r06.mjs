// Bağımsız sayısal doğrulama · r06'da yazılan z5-mat-001…004. Yazım dosyasından değer/işlev almaz; soru metnindeki sayılarla kaba kuvvetle ya da benzetimle yeniden çözer.
import fs from "node:fs";
const oku = n => JSON.parse(fs.readFileSync(new URL(`./cikti/${n}.json`, import.meta.url), "utf8"));
const L = [...oku("r10-zor"), ...oku("r10-orta-banka")].filter(q => q.id.startsWith("z5-mat-")).sort((a, b) => a.id.localeCompare(b.id));
const R = [];
// 001 · saniye saniye ilerle: 12, 18, 30'un katı olan saniyelerde kaç zil çalıyor? Tam 2 olanları say (1…3600)
{ let c = 0; for (let t = 1; t <= 3600; t++) { const k = (t % 12 === 0) + (t % 18 === 0) + (t % 30 === 0); if (k === 2) c++; } R.push(c); }
// 002 · her çift n (2…1000) ve her yaprak k için kalan toplamı hesapla; 2970 veren çiftlerin ön yüz numarasını yaz (tek çözüm olmalı)
{ const bul = new Set(); for (let n = 2; n <= 1000; n += 2) { let tum = 0; for (let s = 1; s <= n; s++) tum += s; for (let k = 1; k <= n / 2; k++) { const kalan = tum - (2 * k - 1) - 2 * k; if (kalan === 2970) bul.add(n + ":" + (2 * k - 1)); } } if (bul.size !== 1) throw new Error("002 tek çözüm değil " + [...bul]); R.push(+[...bul][0].split(":")[1]); }
// 003 · gün gün ilerle: Alp 12'den +3, Bora 4 gün sonra 20'den +5; toplamların ilk eşit olduğu günde toplamı oku
{ let a = 0, b = 0, bulunan = null; for (let gun = 1; gun <= 500 && bulunan === null; gun++) { a += 12 + 3 * (gun - 1); if (gun >= 5) b += 20 + 5 * (gun - 5); if (gun >= 5 && a === b) bulunan = a; } R.push(bulunan); }
// 004 · benzetim: hız oranları p:q (küçük tam sayılar), uzaklık D (20…400); karşılıklı (zıt yönlü) karşılaşmaları sırayla yakala;
//       1. karşılaşma A'dan 60 km, 2. karşılaşma 1.'den 40 km uzakta ve q > p olanları bul → D tek olmalı
{ const tri = (x, D) => { const m = ((x % (2 * D)) + 2 * D) % (2 * D); return m <= D ? m : 2 * D - m; }, yonA = (x, D) => (((x % (2 * D)) + 2 * D) % (2 * D) < D ? 1 : -1);
  const g = (a, b) => (b ? g(b, a % b) : a), Ds = new Set(), dt = 0.0005;
  for (let D = 20; D <= 400; D++) for (let p = 1; p <= 15; p++) for (let q = p + 1; q <= 15; q++) { if (g(p, q) !== 1) continue;
    const mt = []; let onc = null; const T = 8 * D / p;
    for (let t = dt; t < T && mt.length < 2; t += dt) { const pa = tri(p * t, D), pb = D - tri(q * t, D), f = pa - pb;
      if (onc !== null && ((onc < 0 && f >= 0) || (onc > 0 && f <= 0))) { const da = yonA(p * t, D), db = (((q * t) % (2 * D)) + 2 * D) % (2 * D) < D ? -1 : 1; if (da !== db) mt.push(pa); }
      if (f !== 0) onc = f; }
    if (mt.length === 2 && Math.abs(mt[0] - 60) < 0.05 && Math.abs(Math.abs(mt[1] - mt[0]) - 40) < 0.05) Ds.add(D); }
  if (Ds.size !== 1) throw new Error("004 tek çözüm değil " + [...Ds]); R.push([...Ds][0]); }
let hata = 0; const satir = [];
if (R.length !== L.length) { console.log("SORU SAYISI UYUŞMUYOR", R.length, L.length); process.exit(1); }
L.forEach((q, i) => { const bek = String(R[i]), say = q.o.filter(o => o === bek).length, ok = q.o[q.a] === bek && say === 1 && new Set(q.o).size === 5; if (!ok) hata++; satir.push(`${q.id} | beklenen ${bek} | doğru şık ${q.o[q.a]} | beklenen şıklarda ${say} kez | ${ok ? "UYUŞTU" : "UYUŞMADI"}`); });
console.log(satir.join("\n")); console.log(`\nToplam ${L.length} yeni sayısal soru (r06) · uyuşmayan ${hata}`); process.exit(hata ? 1 : 0);
