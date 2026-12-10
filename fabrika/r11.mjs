// r11: r10 dosyaları DEĞİŞTİRİLMEZ. Girdi = r10-*.json. Yeni soru yok; 8 sözel sorunun şıkları yeniden yazıldı (yazim/r11-sozel-sik.mjs).
// Etiket (d), zor/orta/dışarıda sınıflaması ve parça (p) aynı kalır; yalnız şıklar (o), cevap konumu (a) ve açıklama (x) değişir.
import fs from "node:fs";
import { S, SIRA, harfle } from "./yazim/r11-sozel-sik.mjs";
const yol = n => new URL(`./cikti/${n}.json`, import.meta.url);
const oku = n => JSON.parse(fs.readFileSync(yol(n), "utf8"));
const H = "ABCDE";
export function yeniSoru(q, s) {
  const o = new Array(5).fill(null); o[s.konum] = s.dogru;
  let k = 0; for (let i = 0; i < 5; i++) if (i !== s.konum) o[i] = s.yanlis[k++][0];
  const cel = []; k = 0; for (let i = 0; i < 5; i++) if (i !== s.konum) cel.push(`${H[i]} — ${s.yanlis[k++][1]}`);
  const x = harfle(`Metin dayanağı: ${s.dayanak} Doğru şık (${H[s.konum]}): ${s.dogruNeden} Çeldiriciler: ${cel.join(" ")}`, s.konum);
  return { ...q, o, a: s.konum, x };
}
const degistir = L => L.map(q => S[q.id] ? yeniSoru(q, S[q.id]) : q);
const zor = degistir(oku("r10-zor")), orta = degistir(oku("r10-orta-banka")), dis = degistir(oku("r10-disarida")), tum = degistir(oku("r10-tum-sorular"));
const bulundu = new Set([...zor, ...orta, ...dis].filter(q => S[q.id]).map(q => q.id));
for (const id of SIRA) if (!bulundu.has(id)) throw new Error("soru bulunamadı: " + id);
const yaz = (n, L) => fs.writeFileSync(yol(n), JSON.stringify(L, null, 1));
yaz("r11-zor", zor); yaz("r11-orta-banka", orta); yaz("r11-disarida", dis); yaz("r11-tum-sorular", tum);
yaz("r11-sozel-sik-8", SIRA.map(id => tum.find(q => q.id === id)));
const say = (L, f) => JSON.stringify(L.reduce((m, q) => (m[f(q)] = (m[f(q)] || 0) + 1, m), {}));
console.log("ZOR", zor.length, "ORTA", orta.length, "DIŞARIDA", dis.length, "TOPLAM", tum.length, "· değişen soru:", bulundu.size);
console.log("sözel doğru şık konumu (42):", say([...zor, ...orta].filter(q => q.s !== "mat"), q => H[q.a]));
