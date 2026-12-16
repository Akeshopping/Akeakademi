// Cevap anahtarı/çözümün istemciye cevap verilmeden gidebildiği kaynakları ÖLÇER (yerel dosya okur; ağ yok; hiçbir şey yazmaz; soru metni ÇIKARMAZ).
// Kullanım: node fabrika/sizinti-olcum.mjs   → JSON: statik dosya başına soru sayısı ve a/x taşıyan sayısı + herkese açık uç kontrolü.
import { readFileSync } from "node:fs"; import path from "node:path";
const kok = path.resolve(import.meta.dirname, "..");
export function olc(kokDizin = kok) {
  const liste = JSON.parse(readFileSync(path.join(kokDizin, "sorular/liste.json"), "utf8")), dosyalar = [];
  for (const d of liste) { const j = JSON.parse(readFileSync(path.join(kokDizin, "sorular", d), "utf8")), s = Array.isArray(j) ? j : (j.sorular || []);
    dosyalar.push({ dosya: d, soru: s.length, anahtarli: s.filter(q => Number.isInteger(q.a)).length, cozumlu: s.filter(q => typeof q.x === "string" && q.x.length).length }); }
  let uc = "yok"; try { const t = readFileSync(path.join(kokDizin, "functions/api/sorular.js"), "utf8"); uc = /SELECT\s+json\b/i.test(t) ? "json sütununu (a/x dahil) herkese açık döndürüyor" : "json sütunu seçmiyor"; } catch (e) { }
  return { dosyalar, toplamStatik: dosyalar.reduce((n, d) => n + d.soru, 0), statikAnahtarli: dosyalar.reduce((n, d) => n + d.anahtarli, 0), herkeseAcikUc: uc };
}
if (import.meta.url === "file://" + process.argv[1]) console.log(JSON.stringify(olc(), null, 1));
