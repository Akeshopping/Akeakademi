// Soru içerik özeti sayfada ve sunucu/araç tarafında AYNI; çatışma raporu hash karşılaştırmasıyla çalışır. Yerel, ağ yok.
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import { icerikOzeti, havuzRaporu } from "../lib/havuz-ozet.js";
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const a = html.indexOf("const icerikOzeti = q => {"), b = html.indexOf("};", a) + 2;
const sayfadaki = new Function(html.slice(a, b) + "; return icerikOzeti;")();
const Q = { id: "x-1", s: "mat", t: "T", d: 1, q: " Soru? ", o: ["1", "2", " 3", "4", "5"], a: 2, x: "Çözüm ✓ ü ş ğ" };

test("sayfadaki icerikOzeti ile lib/havuz-ozet.js birebir aynı sonucu verir", () => {
  for (const q of [Q, { ...Q, a: 3 }, { ...Q, x: "" }, { ...Q, o: ["a", "b", "c", "d", "e"] }]) assert.equal(sayfadaki(q), icerikOzeti(q));
});
test("özet boşluk farkına duyarsız, içerik farkına duyarlı", () => {
  assert.equal(icerikOzeti(Q), icerikOzeti({ ...Q, q: "Soru?", o: ["1", "2", "3", "4", "5"] }));
  assert.notEqual(icerikOzeti(Q), icerikOzeti({ ...Q, a: 1 }));
  assert.notEqual(icerikOzeti(Q), icerikOzeti({ ...Q, x: Q.x + " " + "."}));
});
test("rapor: aynı içerik birleşir, farklı içerik ÇATIŞMA (biri seçilmez), tekil sayı doğru", () => {
  const r = havuzRaporu([
    { ad: "statik", sorular: [Q, { ...Q, id: "x-2" }, { ...Q, id: "x-3" }] },
    { ad: "sunucu", sorular: [{ ...Q }, { ...Q, id: "x-2", a: 4 }, { ...Q, id: "x-9" }] }]);
  assert.equal(r.toplamSatir, 6);
  assert.equal(r.tekilKimlik, 4);                 // x-1, x-2, x-3, x-9
  assert.equal(r.yinelenenBirlesti, 1);           // x-1
  assert.deepEqual(r.cakisma.map(c => c.id), ["x-2"]);
  assert.deepEqual(r.cakisma[0].surumler.map(s => s.kaynak), ["statik", "sunucu"]);
  assert.notEqual(r.cakisma[0].surumler[0].ozet, r.cakisma[0].surumler[1].ozet);
  assert.equal(r.cozulebilirTekil, 3);            // çatışan çözülemez
});
test("depodaki statik soru dosyaları kendi aralarında çakışmıyor ve kimlikleri tekil", () => {
  const liste = JSON.parse(readFileSync(new URL("../sorular/liste.json", import.meta.url), "utf8"));
  const r = havuzRaporu(liste.map(d => ({ ad: d, sorular: JSON.parse(readFileSync(new URL("../sorular/" + d, import.meta.url), "utf8")) })));
  assert.deepEqual(r.cakisma, []);
  assert.equal(r.yinelenenBirlesti, 0);
  assert.equal(r.tekilKimlik, r.toplamSatir);
});
