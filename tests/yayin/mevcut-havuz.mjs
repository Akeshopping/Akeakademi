// Canlı sitenin bugün dağıttığı 1.327 depo sorusu (728 sayfa içi + 599 dosya), cevaplı kaynaktan. Yalnız yerel prova içindir.
import { readFileSync } from "node:fs"; import { bankaCikar } from "../../fabrika/web-banka-uret.mjs";
export const mevcutSorular = () => { const l = bankaCikar().map(q => ({ ...q, gomulu: true })), id = new Set(l.map(q => q.id)); for (const f of ["r01", "pilot-100", "ake-yks-02-200", "ake-mat-200"]) for (const q of JSON.parse(readFileSync(`sorular/${f}.json`, "utf8"))) if (!id.has(q.id)) { id.add(q.id); l.push(q); } return l; };
