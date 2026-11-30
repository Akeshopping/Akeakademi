// Bağımsız sayısal doğrulama · r05'te yazılan z4-mat-001…003. Yazım dosyalarından değer/işlev almaz; metinden yeniden çözer.
import fs from "node:fs";
const oku = n => JSON.parse(fs.readFileSync(new URL(`./cikti/${n}.json`, import.meta.url), "utf8"));
const L = [...oku("r07-zor"), ...oku("r07-orta-banka")].filter(q => q.id.startsWith("z4-mat-")).sort((a, b) => a.id.localeCompare(b.id));
const R = [];
// 001 · a<b<c, abc=2(a+b+c): üçlüleri 1…300 aralığında tara, toplamları topla
{ const top = new Set(); for (let a = 1; a < 300; a++) for (let b = a + 1; b < 300; b++) { const p = a * b; const pay = 2 * (a + b); /* abc = 2a+2b+2c ⇒ c(ab−2) = 2(a+b) */ if (p - 2 > 0 && pay % (p - 2) === 0) { const c = pay / (p - 2); if (c > b) top.add(a + "," + b + "," + c); } } R.push([...top].reduce((s, t) => s + t.split(",").reduce((x, y) => x + Number(y), 0), 0)); }
// 002 · dairenin tam sayı noktalarını (a−10)²+(b−10)²=200 üzerinden say (yazımdaki a²+b²=20(a+b) denklemine bakmadan)
{ let c = 0; for (let u = -20; u <= 20; u++) for (let v = -20; v <= 20; v++) if (u * u + v * v === 200 && u + 10 > 0 && v + 10 > 0) c++; R.push(c); }
// 003 · benzetim: hızlar koşullardan çıkarılır, sonra zaman ilerletilip Ali'nin bitişindeki Can konumu okunur
{ const vA = 1, vV = 90 / (100 / vA) /* Ali bitirirken Veli 90 m */, vC = 90 / (100 / vV) /* Veli bitirirken Can 90 m */;
  const dt = 1e-3; let t = 0; while (vA * t < 100 - 1e-9) t += dt; R.push(Math.round(100 - vC * t)); }
let hata = 0; const satir = [];
if (R.length !== L.length) { console.log("SORU SAYISI UYUŞMUYOR", R.length, L.length); process.exit(1); }
L.forEach((q, i) => { const bek = String(R[i]), say = q.o.filter(o => o === bek).length, ok = q.o[q.a] === bek && say === 1 && new Set(q.o).size === 5; if (!ok) hata++; satir.push(`${q.id} | beklenen ${bek} | doğru şık ${q.o[q.a]} | beklenen şıklarda ${say} kez | ${ok ? "UYUŞTU" : "UYUŞMADI"}`); });
console.log(satir.join("\n")); console.log(`\nToplam ${L.length} yeni sayısal soru (r05) · uyuşmayan ${hata}`); process.exit(hata ? 1 : 0);
