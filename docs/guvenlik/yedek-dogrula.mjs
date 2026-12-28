// Yedek provası: "wrangler d1 export" ile alınmış .sql dosyasını BELLEKTE geri yükler ve sağlam mı diye bakar. Ağ yok, canlı veritabanına bağlanmaz, satır içeriği yazdırmaz.
// Kullanım: node docs/guvenlik/yedek-dogrula.mjs yedek.sql
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
export const ZORUNLU = ["kullanici", "veri", "kod", "siparis", "ayar"];
export function ozet(db) {   // tablo → { satir, ozet }: iki veritabanı aynı mı sorusuna içerik göstermeden cevap verir
  const t = {}; for (const { name } of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%' ORDER BY name").all()) {
    const s = db.prepare(`SELECT * FROM "${name.replace(/"/g, '""')}"`).all().map(r => JSON.stringify(r, (k, v) => v instanceof Uint8Array ? Buffer.from(v).toString("hex") : v)).sort(); t[name] = { satir: s.length, ozet: createHash("sha256").update(s.join("\n")).digest("hex").slice(0, 16) }; }
  return t;
}
export function dogrula(sql) {
  const db = new DatabaseSync(":memory:"); db.exec("BEGIN"); try { db.exec(sql); db.exec("COMMIT"); } catch (e) { return { ok: false, neden: "geri yüklenemedi: " + e.message, db }; }
  const b = db.prepare("PRAGMA integrity_check").get(), t = ozet(db), eksik = ZORUNLU.filter(x => !t[x]);
  if (Object.values(b)[0] !== "ok") return { ok: false, neden: "bütünlük denetimi başarısız", db };
  return eksik.length ? { ok: false, neden: "eksik tablo: " + eksik.join(", "), tablolar: t, db } : { ok: true, tablolar: t, db };
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop()) && process.argv[2]) { const r = dogrula(readFileSync(process.argv[2], "utf8")); console.table(r.tablolar || {}); console.log(r.ok ? "YEDEK SAĞLAM" : "YEDEK KULLANILAMAZ · " + r.neden); process.exit(r.ok ? 0 : 1); }
