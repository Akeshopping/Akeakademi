// 0006 TASLAK şemasını test veritabanına yükler (migrations/taslak/0006_konu.sql). Üretim kodu tabloyu kendisi oluşturmaz.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const SQL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../migrations/taslak/0006_konu.sql");
export const sema0006 = () => fs.readFileSync(SQL, "utf8");
export function konuSemaKur(DB) { DB.db.exec(sema0006()); }
