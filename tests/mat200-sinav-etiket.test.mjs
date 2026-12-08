// ake-mat-200.json: bu yayında değişmez (200 soru, etiket ve gövde ana sürümle aynı). Etiket önerisi: docs/mat-200-etiket-oneri-inceleme.md (uygulanmadı).
// Yerel dosya okur; ağ YOK. Çalıştırma: node --test tests/mat200-sinav-etiket.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

const yol = new URL("../sorular/ake-mat-200.json", import.meta.url);
const bugun = JSON.parse(readFileSync(yol, "utf8"));

test("200 sorunun hepsi var, kimlikler tekil ve değişmemiş", () => {
  assert.equal(bugun.length, 200);
  assert.equal(new Set(bugun.map(q => q.id)).size, 200);
});

test("ETİKETLER bu yayında DEĞİŞMEZ: her sorunun s ve t değeri ana sürüm (93c46c5) ile aynı", () => {
  const etiket = JSON.parse(readFileSync(new URL("./veri/mat200-etiket-main.json", import.meta.url), "utf8"));
  for (const q of bugun) assert.deepEqual([q.s, q.t], etiket[q.id], q.id + " etiketi değişmiş (öneri: docs/mat-200-etiket-oneri-inceleme.md, eğitmen kararı bekliyor)");
});

test("soru metni, şıklar, cevap, çözüm ve zorluk ana sürüm (93c46c5) ile birebir aynı", () => {
  const ozet = JSON.parse(readFileSync(new URL("./veri/mat200-govde-ozet.json", import.meta.url), "utf8"));
  assert.equal(Object.keys(ozet).length, 200);
  for (const q of bugun) {
    const h = createHash("sha256").update(JSON.stringify([q.q, q.o, q.a, q.x, q.d])).digest("hex").slice(0, 16);
    assert.equal(h, ozet[q.id], q.id + " gövdesi değişmiş");
  }
  assert.deepEqual(bugun.map(q => Object.keys(q).join()), bugun.map(() => "id,s,t,d,q,o,a,x"));
});
