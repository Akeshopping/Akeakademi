// "Merhaba" çizgisi seçilen palete ve özel vurgu rengine uymalı (sabit mercan hex'i olmamalı) · çalıştırma: node --test tests/merhaba-cizgi-renk.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const src = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const arc = src.split("\n").find(l => l.startsWith("const arcSVG"));
test("çizgi gradyanı sabit renk değil, seçilen vurgu değişkenlerine bağlı", () => {
  assert.ok(arc, "arcSVG bulunamadı");
  const duraklar = arc.match(/<stop [^>]*>/g) || [];
  assert.ok(duraklar.length >= 3, "gradyan durakları bulunamadı");
  assert.doesNotMatch(arc, /#F27D6D|#D94F43/i, "gradyanda sabit mercan rengi kalmış");
  assert.match(arc, /style="stop-color:var\(--coral-light\)"/);
  assert.match(arc, /style="stop-color:var\(--coral-deco\)"/);
});
test("çizgi parıltısı seçilen renkten türer", () => {
  assert.match(src, /\.arc-run\{filter:drop-shadow\(0 0 5px rgba\(var\(--coral-light-rgb/);
});
test("4 palet ve özel renk aynı değişkenleri üretir", () => {
  for (const p of ["zumrut", "lavanta", "bakir"]) assert.match(src, new RegExp(`:root\\[data-pal="${p}"\\]`));
  assert.match(src, /v\["--coral-deco"\]/); assert.match(src, /v\["--coral-light"\]/);
});
