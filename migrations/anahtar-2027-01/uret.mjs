// Depodaki 1.327 soruyu D1'e aktaracak SQL'i üretir. Ağ yok, veritabanına bağlanmaz. ÇIKTI DOĞRU CEVAPLARI TAŞIR: depo içine yazılmaz, paylaşılmaz, uygulandıktan sonra silinir.
//   node migrations/anahtar-2027-01/uret.mjs /depo-disi/klasor/sorular.sql
// Satırlar 'banka' durumuyla eklenir: eğitmen onayı DEĞİLDİR. Aynı kimlik zaten varsa dokunulmaz; ikinci kez çalıştırılabilir.
import { readFileSync, writeFileSync } from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { bankaCikar } from "../../fabrika/web-banka-uret.mjs"; import { govdeOf, kanonikHash, dogrulaSoru } from "../../lib/soru-kanonik.js"; import { DERSLER } from "../../lib/soru-api.js";
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
/* Canlı sayfanın bugün gösterdiği sıra ve ayıklama: önce gömülü, sonra sorular/liste.json; aynı kimlik ya da aynı ders+metin ikinci kez alınmaz. */
export function depoSorulari() {
  const l = Array.from(bankaCikar()).map(q => ({ ...q, kaynak: "gomulu" })), id = new Set(l.map(q => q.id)), metin = new Set(l.map(q => q.s + "|" + q.q.trim()));
  for (const f of JSON.parse(readFileSync(KOK + "/sorular/liste.json", "utf8"))) for (const q of JSON.parse(readFileSync(KOK + "/sorular/" + f, "utf8"))) { const m = q.s + "|" + String(q.q).trim(); if (id.has(q.id) || metin.has(m)) continue; id.add(q.id); metin.add(m); l.push({ ...q, kaynak: "statik" }); }
  return l;
}
const t = v => typeof v === "number" ? String(v) : "'" + String(v).replace(/'/g, "''") + "'";
export async function sqlUret(zaman = Date.now()) {
  const o = [];
  for (const q of depoSorulari()) {
    const e = dogrulaSoru(q, DERSLER); if (e.length) throw new Error(q.id + ": " + e.join(", "));
    const h = await kanonikHash(q), rk = parseInt(h.slice(0, 8), 16) >>> 1, s = `INSERT INTO soru (id, s, t, d, json, durum, tarih, karar, kaynak, rk, h, govde, a, x) VALUES (${[q.id, q.s, q.t, q.d].map(t)}, NULL, 'banka', ${zaman}, NULL, ${[q.kaynak, rk, h, govdeOf(q), q.a, q.x].map(t)}) ON CONFLICT(id) DO NOTHING;`;
    if (Buffer.byteLength(s) > 90000) throw new Error(q.id + ": D1 ifade sınırını aşıyor"); o.push(s);
  }
  return o;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const c = process.argv[2] && path.resolve(process.argv[2]); if (!c || (c + path.sep).startsWith(KOK + path.sep)) { console.error("Çıktı yolu depo DIŞINDA olmalı: dosya doğru cevapları taşır."); process.exit(1); }
  const l = await sqlUret(); writeFileSync(c, l.join("\n") + "\n", { mode: 0o600 }); console.log(`${l.length} soru yazıldı (cevaplı; uygulandıktan sonra sil).`);
}
