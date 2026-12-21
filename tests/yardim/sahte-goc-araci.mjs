// d1-rest-prova.mjs testleri için sahte göç aracı (yalnız döngüsel test kipinde devreye girer).
import fs from "node:fs";
const a = process.argv.slice(2), al = k => a[a.indexOf(k) + 1];
const taban = process.env.PROVA_API_TABAN_TEST;
if (a.includes("--backup-out")) { fs.writeFileSync(al("--backup-out"), "{}"); process.exit(0); }
if (a.includes("--apply")) {
  await fetch(taban + "/__apply", { method: "POST" });
  fs.writeFileSync(al("--recovery-manifest-out"), JSON.stringify({ time_travel_bookmark: "BMK-000000001" }));
  process.exit(0);
}
if (a.includes("--backup-file")) { console.log("ONAY BELİRTECİ (x): tok123\nmevcut toplam: 166"); process.exit(0); }
process.exit(0);
