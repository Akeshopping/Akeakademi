// Eğitmenin karar dosyasını (egitmen-formu.html çıktısı) D1'de çalıştırılacak SQL'e çevirir. Hiçbir veritabanına BAĞLANMAZ.
// Kullanım: node fabrika/onay/karar-sql.mjs kararlar.json kararlar.sql "kaydeden"
// SQL yalnız deftere (soru_onay) satır ekler; bankadaki içerik eğitmenin gördüğünden bir harf bile farklıysa o satır EKLENMEZ. Son sorgu işlenmeyenleri sayar.
// Çıktı cevap anahtarı içerir: depoya, PR'a ya da sohbete KONMAZ.
import { readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { surumOf, KARARLAR } from "../../lib/soru-onay.js";
import { govdeOf, dogrulaSoru } from "../../lib/soru-kanonik.js";

const m = v => typeof v === "number" ? String(v) : "'" + String(v).replace(/'/g, "''") + "'", t = v => String(v == null ? "" : v).trim();
export async function kararSql(j, kaydeden, now = Date.now()) {
  const h = [], ad = t(j && j.egitmen), br = t(j && j.brans), l = (j && j.kararlar) || [];
  if (!j || j.beyan !== true) h.push("beyan yok"); if (ad.length < 5) h.push("eğitmen adı yok"); if (br.length < 2) h.push("branş yok"); if (!t(kaydeden)) h.push("kaydeden yok"); if (!l.length) h.push("karar yok");
  if (new Set(l.map(k => k.soru && k.soru.id)).size !== l.length) h.push("aynı soru iki kez");
  for (const k of l) { const id = k.soru && k.soru.id; if (dogrulaSoru(k.soru).length) h.push(id + ": soru bozuk"); if (!KARARLAR.includes(k.karar)) h.push(id + ": karar geçersiz"); if (k.karar !== "kabul" && t(k.aciklama).length < 10) h.push(id + ": gerekçe yok"); if (!/^20\d\d-[01]\d-[0-3]\d$/.test(t(k.inceleme)) || Date.parse(k.inceleme) > now + 86400000) h.push(id + ": tarih geçersiz"); }
  if (h.length) return { hatalar: h };
  const satir = [], kayit = [];
  for (const { soru: q, karar, aciklama, inceleme } of l) { const id = "eo-" + randomBytes(8).toString("hex"); kayit.push(id);
    satir.push(`INSERT INTO soru_onay (id, soru_id, surum, s, t, d, govde, a, x, karar, egitmen, brans, inceleme, aciklama, kaydeden, kayit) SELECT ${[id].map(m)}, id, ${m(await surumOf(q))}, s, t, d, govde, a, x, ${[karar, ad, br, t(inceleme), t(aciklama), t(kaydeden), now].map(m).join(", ")} FROM soru WHERE id = ${m(q.id)} AND s = ${m(q.s)} AND t = ${m(q.t)} AND d = ${m(q.d)} AND govde = ${m(govdeOf(q))} AND a = ${m(q.a)} AND trim(x) = ${m(t(q.x))};`); }
  return { sql: `${satir.join("\n")}\nSELECT ${l.length} AS gonderilen, COUNT(*) AS islenen, CASE WHEN COUNT(*) = ${l.length} THEN 'DEVAM' ELSE 'DUR' END AS sonuc FROM soru_onay WHERE id IN (${kayit.map(m).join(",")});\n`, hatalar: [] };
}
if (import.meta.url === "file://" + process.argv[1]) {
  const [a, b, kim] = process.argv.slice(2), r = await kararSql(JSON.parse(readFileSync(a, "utf8")), kim);
  if (r.hatalar.length) { console.error(r.hatalar.join("\n")); process.exit(1); } writeFileSync(b, r.sql); console.log("yazıldı: " + b);
}
