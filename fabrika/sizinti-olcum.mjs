// Cevap anahtarı/çözümün istemciye cevap verilmeden gidebildiği kaynakları ÖLÇER (yerel dosya okur; ağ yok; hiçbir şey yazmaz; soru metni ÇIKARMAZ).
// Kullanım: node fabrika/sizinti-olcum.mjs   → JSON: statik dosya başına soru sayısı ve a/x taşıyan sayısı + dosyaların ve /api/sorular'ın GERÇEK davranışı.
import { readFileSync } from "node:fs"; import path from "node:path";
const kok = path.resolve(import.meta.dirname, "..");
export function olc(kokDizin = kok) {
  const liste = JSON.parse(readFileSync(path.join(kokDizin, "sorular/liste.json"), "utf8")), dosyalar = [];
  for (const d of liste) { const j = JSON.parse(readFileSync(path.join(kokDizin, "sorular", d), "utf8")), s = Array.isArray(j) ? j : (j.sorular || []);
    dosyalar.push({ dosya: d, soru: s.length, anahtarli: s.filter(q => Number.isInteger(q.a)).length, cozumlu: s.filter(q => typeof q.x === "string" && q.x.length).length }); }
  return { dosyalar, toplamStatik: dosyalar.reduce((n, d) => n + d.soru, 0), statikAnahtarli: dosyalar.reduce((n, d) => n + d.anahtarli, 0) };
}
/* Kaynak metnine değil davranışa bakar: gerçek ara katmana soru dosyası istenir, gerçek uca SENTETİK cevaplı satır verilir. D1'e bağlanmaz. */
export async function olcDavranis() {
  const { onRequest: ara } = await import("../functions/_middleware.js"), { onRequest: uc } = await import("../functions/api/sorular.js");
  const istek = y => new Request("https://olcum.test" + y);
  const dosya = await ara({ request: istek("/sorular/liste.json"), env: {}, next: () => new Response("dosya") });
  const k = { id: "OLCUM-1", s: "mat", t: "Sayılar", d: 1, q: "SENTETIK", o: ["1", "2", "3", "4", "5"], a: 2, x: "SENTETIK-COZUM" };
  const satir = { ...k, json: JSON.stringify(k), govde: JSON.stringify({ q: k.q, o: k.o, a: k.a, x: k.x }), onay: "olcum", durum: "onayli", karar: 1, kaynak: "statik", kopya_of: null };
  const P = { bind: () => P, all: async () => ({ results: [satir] }), first: async () => null, run: async () => ({}) };
  const g = await (await uc({ request: istek("/api/sorular"), env: { DB: { prepare: () => P, batch: async () => [], exec: async () => ({}) } } })).text();
  return { soruDosyasi: dosya.status === 404 ? "kapalı (404)" : "AÇIK", herkeseAcikUc: !g.includes("OLCUM-1") ? "ölçülemedi (satır dönmedi)" : /"a":|"x":|SENTETIK-COZUM/.test(g) ? "CEVAP SIZDIRIYOR" : "cevapsız" };
}
if (import.meta.url === "file://" + process.argv[1]) console.log(JSON.stringify({ ...olc(), ...await olcDavranis() }, null, 1));
