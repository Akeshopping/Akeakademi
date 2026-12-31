// Güvenlik güncellemesinin D1 geçişi yalnız ekler; tanımları koddakiyle aynıdır.
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync, readdirSync } from "node:fs"; import { DatabaseSync } from "node:sqlite";
const D = "migrations/guvenlik-2027-01/", oku = f => readFileSync(D + f, "utf8"), yalin = s => s.replace(/--.*$/gm, "").replace(/\s+/g, " ").trim();
test("geçiş yalnız CREATE … IF NOT EXISTS içerir; kontrol dosyaları yalnız okur; otomatik göç klasöründe değildir", () => {
  const l = yalin(oku("2-gecis.sql")).split(";").map(x => x.trim()).filter(Boolean); assert.equal(l.filter(x => /^CREATE TABLE IF NOT EXISTS /.test(x)).length, 6); assert.ok(l.every(x => /^CREATE (TABLE|INDEX) IF NOT EXISTS /.test(x)));
  for (const f of ["1-on-kontrol.sql", "3-dogrula.sql"]) assert.ok(yalin(oku(f)).split(";").map(x => x.trim()).filter(Boolean).every(x => /^SELECT/.test(x)), f); assert.ok(!readdirSync("migrations").some(f => /guvenlik-2027.*\.sql$/.test(f)));
});
test("tablolar numaralı göç dosyalarıyla birebir aynıdır ve iki kez çalışır", () => {
  const kur = s => { const db = new DatabaseSync(":memory:"); db.exec(s); return db; }, sem = db => db.prepare("SELECT name, sql FROM sqlite_master WHERE sql IS NOT NULL ORDER BY name").all().map(r => [r.name, yalin(r.sql).replace(/\s*([(),])\s*/g, "$1")]);
  const a = kur(oku("2-gecis.sql")), b = kur(["0001_hiz_siniri", "0002_canli_acilis", "0007_ai_sayac", "0008_guvenlik"].map(f => readFileSync(`migrations/${f}.sql`, "utf8")).join("\n")); assert.deepEqual(sem(a), sem(b)); a.exec(oku("2-gecis.sql")); assert.deepEqual(sem(a), sem(b));
});
