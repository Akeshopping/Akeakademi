/* İlk yayın: istemci üretimi (gen) sorular KAPALI; kaynak silinmedi; tüm tüketiciler tek bayrağa bağlı. */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");

test("GEN_ACIK=false ve kalıp kaynağı yerinde (silinmedi)", () => {
  assert.match(html, /const GEN_ACIK = false;/);
  assert.ok((html.match(/^G\("/gm) || []).length > 300, "G(...) kalıpları korunmalı");
});
test("genQ kapalıyken soru üretmez", () => {
  assert.match(html, /function genQ\(g, subj, used\) \{\n  if \(!GEN_ACIK \|\| !g\) return null;/);
});
test("kalıp tüketicileri gensAcik() / GEN_ACIK üzerinden geçer; ham GENS filtresi kalmadı", () => {
  const ham = html.split("\n").filter(l => /GENS\.(filter|some|forEach)\(/.test(l) && !/gensAcik|KONU_ESLE/.test(l));
  assert.deepEqual(ham, [], "ham GENS tüketicisi: " + ham.map(l => l.slice(0, 80)).join(" | "));
  assert.match(html, /function gensOf\(s, topic\) \{ return gensAcik\(\)/);
  assert.match(html, /const osymKalip = s => gensAcik\(\)/);
});
test("kapalıyken 'kalıp' sayacı ve metinleri gösterilmez; eski gen yanlışları tekrar listesine girmez", () => {
  assert.match(html, /\$\{GEN_ACIK \? `<div class="card sunk">/);
  assert.match(html, /\$\{kalip \? ` \+ \$\{fmtN\(kalip\)\}/);
  assert.match(html, /\(GEN_ACIK \|\| !\(m\.q && m\.q\.gen\)\)/);
});
