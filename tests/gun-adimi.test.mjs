// Günün adımları · SİTE tarafı (ortak örnekler: tests/ortak/gun-adimi.json). Ücretsiz günün toplamı her örnekte 20 sorudur.
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs"; import { siteIslev } from "./yardim/site-islev.mjs";
const O = JSON.parse(readFileSync(new URL("./ortak/gun-adimi.json", import.meta.url), "utf8")).ornekler, { gunAdimi } = siteIslev(["gunAdimi"]);
test("5 + 5 + 10: konuda az soru varsa eksiği karışık test tamamlar", () => { for (const o of O) { const a = gunAdimi(o.ucretsiz, o.stok); assert.deepEqual([a.konu, a.karma], [o.konu, o.karma], JSON.stringify(o)); if (o.ucretsiz) assert.equal(o.stok.reduce((t, n) => t + Math.min(5, n), 0) + a.karma, 20); } });
