// Geri yükleme hazırlığı: wrangler yedeklerinden (.sql) UYGULANACAK .sql dosyası üretir. Ağ yok, veritabanına bağlanmaz, içerik yazdırmaz. Üretilen dosya kişisel veri taşır: depoya konmaz.
//   node migrations/guvenlik-2027-01/geri.mjs soru    onceki.sql  cikti.sql   → YALNIZ soru tablosunu geçişten önceki hâline döndürür. Öğrenci, üyelik ve sipariş tablolarına hiç dokunmaz.
//   node migrations/guvenlik-2027-01/geri.mjs ogrenci sonraki.sql cikti.sql   → Veritabanı tümden geri sarıldıysa, SONRAKİ yedekteki bütün öteki tabloları (öğrenci, üyelik, sipariş, silinen hesaplar dahil) aynen yerine koyar.
// Her iki durumda ardından 2-gecis.sql ve 3-dogrula.sql çalıştırılır. D1 tek komutta 100.000 bayttan uzun ifade kabul etmez: uzun metinler parça parça eklenir.
import { readFileSync, writeFileSync } from "node:fs";
import { dogrula } from "../../docs/guvenlik/yedek-dogrula.mjs";
export const SINIR = 90000, PARCA = 20000;   // bir karakter en çok 4 bayttır: 20.000 karakter ≤ 80.000 bayt
const ad = s => '"' + String(s).replace(/"/g, '""') + '"', bayt = s => Buffer.byteLength(s, "utf8");
const deger = v => v === null || v === undefined ? "NULL" : v instanceof Uint8Array ? `X'${Buffer.from(v).toString("hex")}'` : typeof v === "number" || typeof v === "bigint" ? String(v) : "'" + String(v).replace(/'/g, "''") + "'";
const parcala = s => { const c = Array.from(s), o = []; for (let i = 0; i < c.length; i += PARCA) o.push(c.slice(i, i + PARCA).join("")); return o; };
/* Satır → ifadeler. Sınırı aşan metinler önce boş yazılır, sonra birincil anahtarla bulunup eklenir. */
function satirSql(tablo, sutun, anahtar, r, sonek = "") {
  const tam = k => `INSERT INTO ${ad(tablo)} (${sutun.map(ad)}) VALUES (${sutun.map(k)})${sonek};`, tek = tam(s => deger(r[s])); if (bayt(tek) <= SINIR) return [tek];
  const uzun = sutun.filter(s => typeof r[s] === "string" && bayt(r[s]) > 4000 && !anahtar.includes(s)); if (!anahtar.length || !uzun.length) throw new Error(tablo + ": uzun satır parçalanamadı");
  const yer = anahtar.map(s => `${ad(s)} IS ${deger(r[s])}`).join(" AND ");
  return [tam(s => uzun.includes(s) ? "''" : deger(r[s])), ...uzun.flatMap(s => parcala(r[s]).map(p => `UPDATE ${ad(tablo)} SET ${ad(s)} = ${ad(s)} || ${deger(p)} WHERE ${yer};`))];
}
const sutunlar = (db, t) => db.prepare(`PRAGMA table_info(${ad(t)})`).all(), SORU_YENI = ["kaynak", "rk", "h", "govde", "a", "x", "grup", "kopya_of"];
export function soruGeri(sql) {
  const y = dogrula(sql); if (!y.ok) throw new Error("yedek sağlam değil: " + y.neden);
  const var_ = sutunlar(y.db, "soru").map(s => s.name), tum = [...new Set([...var_, ...SORU_YENI])], gun = " ON CONFLICT(id) DO UPDATE SET " + tum.filter(s => s !== "id").map(s => `${ad(s)} = excluded.${ad(s)}`).join(", ");
  return y.db.prepare("SELECT * FROM soru ORDER BY id").all().flatMap(r => satirSql("soru", tum, ["id"], r, gun));   // yedekte olmayan (sonradan eklenen) soru silinmez
}
export function ogrenciGeri(sql) {
  const y = dogrula(sql); if (!y.ok) throw new Error("yedek sağlam değil: " + y.neden); const o = [];
  for (const { name, sql: kur } of y.db.prepare("SELECT name, sql FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%' AND name != 'soru' ORDER BY name").all()) {
    const s = sutunlar(y.db, name); o.push(kur.replace(/^CREATE TABLE (?!IF NOT EXISTS)/i, "CREATE TABLE IF NOT EXISTS ") + ";", `DELETE FROM ${ad(name)};`);
    for (const r of y.db.prepare(`SELECT * FROM ${ad(name)}`).all()) o.push(...satirSql(name, s.map(x => x.name), s.filter(x => x.pk).sort((a, b) => a.pk - b.pk).map(x => x.name), r));
  }
  return o;
}
if (process.argv[1] && process.argv[1].endsWith("geri.mjs")) {
  const [, , tur, g, c] = process.argv, f = { soru: soruGeri, ogrenci: ogrenciGeri }[tur]; if (!f || !g || !c) { console.error("Kullanım: geri.mjs soru|ogrenci yedek.sql cikti.sql"); process.exit(2); }
  const l = f(readFileSync(g, "utf8")); writeFileSync(c, l.join("\n") + "\n", { mode: 0o600 }); console.log(`${l.length} ifade yazıldı; en uzunu ${Math.max(...l.map(bayt))} bayt (sınır 100.000)`);
}
