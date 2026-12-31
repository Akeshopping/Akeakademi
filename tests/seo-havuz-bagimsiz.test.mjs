// SEO sayfasındaki örnek sorular sınav/soru havuzundan ALINMAMIŞ olmalı (halka açık sayfada çözümü görünen soru, havuzda cevap anahtarı olarak kalmasın).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
const KOK = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const norm = s => String(s).replace(/<[^>]+>/g, "").replace(/&gt;/g, ">").replace(/&lt;/g, "<").replace(/[^\p{L}\p{N}]+/gu, " ").trim().toLowerCase();
const sayfa = fs.readFileSync(path.join(KOK, "matematik-yks-sorulari/index.html"), "utf8");
const sorular = [...sayfa.matchAll(/<article class="soru" id="([^"]+)">[\s\S]*?<p class="q">([\s\S]*?)<\/p>/g)].map(m => ({ id: m[1], q: norm(m[2]) }));
const havuz = new Set();
for (const f of fs.readdirSync(path.join(KOK, "sorular")).filter(f => f.endsWith(".json") && f !== "liste.json")) for (const s of JSON.parse(fs.readFileSync(path.join(KOK, "sorular", f), "utf8"))) havuz.add(norm(s.q));
const { gomuluBankaCikar } = await import("../fabrika/soru-migrate.mjs");
for (const q of await gomuluBankaCikar(KOK)) havuz.add(norm(q.q));

test("havuz gerçekten okundu (boş kümeyle yeşil çıkmasın)", () => { assert.ok(havuz.size > 1000, "havuz soru sayısı " + havuz.size); assert.ok(sorular.length >= 12, "sayfadaki soru " + sorular.length); });
test("SEO sayfasındaki hiçbir soru havuzdaki bir soruyla aynı metne sahip değil", () => {
  for (const s of sorular) assert.ok(!havuz.has(s.q), `${s.id} havuz sorusuyla birebir aynı`);
});
test("SEO sayfasındaki soru kimlikleri havuz kimlikleriyle çakışmaz (mat-/geo-/amat- ile başlayan örnek kimliği yok)", () => {
  for (const s of sorular) assert.ok(!/^(mat|geo|amat|fiz|kim|biy|turkce|tar|cog)-\d+$/.test(s.id), `${s.id} havuz kimliği biçiminde`);
});
test("'Doğru cevap' etiketi, aynı harfli şıkla aynı metne sahip; işaretli (dg) şık varsa o da aynı", () => {
  for (const [, id, gov] of sayfa.matchAll(/<article class="soru" id="([^"]+)">([\s\S]*?)<\/article>/g)) {
    const c = gov.match(/Doğru cevap:? ([A-E])\)? (.*?)<\/b>/); assert.ok(c, id + " etiket yok");
    const sik = gov.match(new RegExp("<li[^>]*><b>" + c[1] + "\\)</b> (.*?)</li>")); assert.ok(sik && sik[1] === c[2], `${id}: etiket ${c[1]}) ${c[2]} ama şık ${sik && sik[1]}`);
    const d = gov.match(/<li class="?dg"?><b>([A-E])\)<\/b>/); if (d) assert.equal(d[1], c[1], id + " işaretli şık farklı");
  }
});
