// 0006 TASLAK şemasını test veritabanına yükler (migrations/taslak/0006_konu.sql). Üretim kodu tabloyu kendisi oluşturmaz.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const SQL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../migrations/taslak/0006_konu.sql");
export const sema0006 = () => fs.readFileSync(SQL, "utf8");
export function konuSemaKur(DB) { DB.db.exec(sema0006()); }
/* Geri alma KOŞULU (docs/konu-0006-preview-plani.md): üç tablo da boşsa DROP; biri doluysa DROP YOK, veri korunur. Preview'da bu koşulu insan SELECT ile doğrular; burada aynı kural yerelde sınanır. */
export function geriAlGuvenli(DB, geriSql) {
  const n = t => DB.db.prepare(`SELECT COUNT(*) n FROM ${t}`).get().n, sayilar = { konu_ilerleme: n("konu_ilerleme"), konu_icerik: n("konu_icerik"), konu_icerik_aktif: n("konu_icerik_aktif") };
  if (Object.values(sayilar).some(x => x > 0)) return { uygulandi: false, sayilar };
  DB.db.exec(geriSql); return { uygulandi: true, sayilar };
}
