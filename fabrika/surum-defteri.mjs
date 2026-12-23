// Soru içerik sürüm defteri: aday → eğitmen incelemesi → düzeltme/ret/onay → Preview testi → yayın.
// Defter YALNIZ kimlik, kaynak no ve içerik özeti (h: kök+şıklar, c: cevap+çözüm) tutar; soru metni, şık, anahtar, çözüm YAZMAZ.
// Kural: bir karar (onay/ret/düzelt) yalnız kararın verildiği (h, c) için geçerlidir; içerik değişirse karar otomatik taşınmaz.
// Kullanım: node fabrika/surum-defteri.mjs uret <ozel-sorular.json> <defter.json>
//           node fabrika/surum-defteri.mjs fark <eski-defter.json> <yeni-defter.json>
import { readFileSync, writeFileSync } from "node:fs";
import { kanonikHash, cevapHash } from "../lib/soru-kanonik.js";

export async function defterUret(sorular, { parti = "" } = {}) {
  const girdiler = [];
  for (const q of sorular) {
    girdiler.push({ id: String(q.id), no: q.no == null ? null : String(q.no), parti, h: await kanonikHash(q), c: await cevapHash(q), v: 1, asama: "aday" });
  }
  return girdiler;
}
const harita = d => new Map(d.map(e => [e.id, e]));
export function farkla(eski, yeni) {
  const E = harita(eski), Y = harita(yeni), r = { ayni: [], degisti: [], yeni: [], kayip: [], tekrarKimlik: [] };
  if (Y.size !== yeni.length) r.tekrarKimlik = yeni.map(e => e.id).filter((id, i, a) => a.indexOf(id) !== i);
  for (const [id, y] of Y) { const e = E.get(id); if (!e) r.yeni.push(id); else if (e.h === y.h && e.c === y.c) r.ayni.push(id); else r.degisti.push(id); }
  for (const id of E.keys()) if (!Y.has(id)) r.kayip.push(id);
  return r;
}
/* kararlar: { id: { karar, h, c } }. Karar yalnız kendi (h,c)'sine uyan güncel kayda taşınır; değişen içerik 'bekliyor' olur. */
export function kararTasi(kararlar, guncelDefter) {
  const Y = harita(guncelDefter), tasinan = {}, dusen = [];
  for (const [id, k] of Object.entries(kararlar || {})) {
    const y = Y.get(id);
    if (y && y.h === k.h && y.c === k.c) tasinan[id] = k; else dusen.push(id);
  }
  return { tasinan, dusen };
}
if (import.meta.url === "file://" + process.argv[1]) {
  const [kom, a, b] = process.argv.slice(2), oku = f => JSON.parse(readFileSync(f, "utf8"));
  if (kom === "uret") { const d = await defterUret(oku(a)); writeFileSync(b, JSON.stringify(d, null, 1)); console.log(JSON.stringify({ kayit: d.length })); }
  else if (kom === "fark") { const r = farkla(oku(a), oku(b)); console.log(JSON.stringify(Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v.length])))); process.exit(r.degisti.length || r.tekrarKimlik.length ? 3 : 0); }
  else { console.error("uret|fark"); process.exit(2); }
}
