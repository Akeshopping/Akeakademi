// CI maliyet kapısı: pahalı işler (macOS, emülatör, AAB) yalnız `agir` sinyaliyle çalışır; sinyal işi ve elle tetikleme var; gizli ücretli kullanım eklenmemiş.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
const KOK = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const y = fs.readFileSync(path.join(KOK, ".github/workflows/mobil.yml"), "utf8");
const govde = y.slice(y.indexOf("\njobs:\n") + 7), isler = {};
{ const baslar = [...govde.matchAll(/^  ([a-z-]+):\s*$/gm)]; baslar.forEach((m, i) => { isler[m[1]] = govde.slice(m.index, i + 1 < baslar.length ? baslar[i + 1].index : undefined); }); }
test("sinyal işi ve elle tetikleme var", () => { assert.ok(isler.sinyal); assert.match(y, /workflow_dispatch:/); assert.match(y, /tam-ci/); });
test("pahalı işlerin hepsi agir sinyaline bağlı", () => {
  for (const j of ["aab", "ios", "ios-ipad", "emulator", "emulator-tablet"]) { assert.ok(isler[j], j); assert.match(isler[j], /if: needs\.sinyal\.outputs\.agir == 'true'/, j + " kapısız"); }
});
test("macOS kullanan her iş kapılı (yeni macOS işi kapısız eklenemez)", () => {
  for (const [ad, g] of Object.entries(isler)) if (/runs-on:\s*macos/.test(g)) assert.match(g, /outputs\.agir == 'true'/, ad + " macOS ama kapısız");
});
test("tablet emülatör matrisi korunur (820/1180 × 1.0/1.5): tam koşuda eksiltilmedi", () => {
  assert.match(isler["emulator-tablet"], /genislik: \[820, 1180\]/); assert.match(isler["emulator-tablet"], /olcek: \['1\.0', '1\.5'\]/);
});
test("Node tam takımı her tetiklemede (kapısız) çalışır", () => { assert.ok(!/needs\.sinyal/.test(isler.node)); });
