// K1000 · soru kurucu. Doğru cevap iki ayrı yoldan hesaplanır:
//   hesap()    : yazım yöntemi (formül/cebir)
//   bagimsiz() : farklı yöntem (kaba kuvvet / sayısal arama / simülasyon)
// İkisi uyuşmazsa kurucu hata verir; soru dosyaya yazılmaz.
// Her yanlış şık [değer, etiket|null, gerekçe] biçimindedir. Gerekçe çözüm metnine "Eleme" olarak yazılır.
import fs from "node:fs";
export const tr = n => (typeof n === "string" ? n : String(+n.toFixed(6)).replace(".", ",").replace("-", "−"));
const harf = "ABCDE";
export function kur(partiNo, tanimlar) {
  const sorular = [], meta = [];
  const sayac = {};
  for (const t of tanimlar) {
    const dogru = t.hesap(), bag = t.bagimsiz();
    const tol = t.tol || 1e-9; // sayısal yöntem (türev/limit/integral) yaklaşık sonuç verirse tolerans açıkça yazılır
    const eq = (a, b) => (typeof a === "number" && typeof b === "number") ? Math.abs(a - b) < tol : a === b;
    if (!eq(dogru, bag)) throw new Error(`BAĞIMSIZ HESAP UYUŞMUYOR [${t.q.slice(0, 50)}]: ${dogru} ≠ ${bag}`);
    if (t.yanlis.length !== 4) throw new Error("4 yanlış şık gerekli: " + t.q.slice(0, 50));
    const hepsi = [{ v: dogru, e: t.etiket ? t.etiket(dogru) : tr(dogru), ok: true }, ...t.yanlis.map(([v, e, g]) => ({ v, e: e || tr(v), g }))];
    if (t.sirali === false) { /* verilen sıra: doğru en başta, konum 'konum' ile belirlenir */
      const k = t.konum; const yan = hepsi.slice(1); yan.splice(k, 0, hepsi[0]); hepsi.length = 0; hepsi.push(...yan);
    } else hepsi.sort((a, b) => a.v - b.v);
    if (new Set(hepsi.map(h => h.e)).size !== 5) throw new Error("şıklar aynı: " + t.q.slice(0, 50));
    const a = hepsi.findIndex(h => h.ok);
    sayac[t.s] = (sayac[t.s] || 0) + 1;
    const id = `k1000-p${String(partiNo).padStart(3, "0")}-${t.s}-${String(sayac[t.s]).padStart(3, "0")}`;
    const eleme = hepsi.map((h, i) => h.ok ? null : `${harf[i]}) ${h.e}: ${h.g}`).filter(Boolean).join(" ");
    const x = `${t.cozum(dogru)} Doğru cevap ${harf[a]}) ${hepsi[a].e}. Eleme: ${eleme}`;
    const soru = { id, s: t.s, t: t.t, d: t.d, q: t.q, o: hepsi.map(h => h.e), a, x };
    if (t.p) soru.p = t.p;
    sorular.push(soru);
    meta.push({ id, beceri: t.beceri, zorlukAday: t.d, zorlukGerekce: t.dg, bagimsizYontem: t.yontem, tur: t.tur || "sayisal", sozelInceleme: false });
  }
  return { sorular, meta };
}
export function yaz(partiNo, tanimlar) {
  const { sorular, meta } = kur(partiNo, tanimlar);
  const d = new URL("./partiler/", import.meta.url);
  fs.mkdirSync(d, { recursive: true });
  const ad = `p${String(partiNo).padStart(3, "0")}`;
  fs.writeFileSync(new URL(`./${ad}.json`, d), JSON.stringify(sorular, null, 1));
  fs.writeFileSync(new URL(`./${ad}.meta.json`, d), JSON.stringify(meta, null, 1));
  console.log(`${ad}: ${sorular.length} soru yazıldı; bağımsız hesap hepsinde uyuştu.`);
  return sorular;
}
