// Uygulamadaki karantina kümesi (yanlış defterinde gösterilmeyen sorular) tek kaynakla (fabrika/karantina.json) aynı kalmalı.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const oku = y => readFileSync(new URL(`../${y}`, import.meta.url), "utf8");
test("mobil karantinaSorulari == fabrika/karantina.json", () => {
  const m = oku("mobile/lib/veri/yanlis_defteri.dart").match(/karantinaSorulari = \{for \(var i = (\d+); i <= (\d+); i\+\+\) '([A-Z0-9-]+)\$\{i\.toString\(\)\.padLeft\(3, '0'\)\}'\};/);
  assert.ok(m, "karantinaSorulari tanımı bulunamadı");
  const mobil = []; for (let i = +m[1]; i <= +m[2]; i++) mobil.push(m[3] + String(i).padStart(3, "0"));
  const kaynak = Object.values(JSON.parse(oku("fabrika/karantina.json"))).flatMap(v => (v && Array.isArray(v.idler) ? v.idler : []));
  assert.deepEqual(mobil.sort(), [...new Set(kaynak)].sort());
});
