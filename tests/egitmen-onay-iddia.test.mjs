/* Eğitmen kararı olmayan etiket "eğitmen onaylı" gösterilmez. Karar kaydı gelene kadar bu test kırmızı kalmalıdır, iddia eklenirse. */
import test from "node:test"; import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
const KOK = new URL("..", import.meta.url).pathname;
const yürü = (d, o = []) => { for (const f of readdirSync(d)) { if (["node_modules", ".git", "build", ".dart_tool"].includes(f)) continue; const p = d + "/" + f; const s = statSync(p); if (s.isDirectory()) yürü(p, o); else if (/\.(html|js|dart|json)$/.test(f)) o.push(p); } return o; };
test("arayüz ve veri 'eğitmen onaylı/onayladı' iddiası taşımaz", () => {
  const dosyalar = [KOK + "index.html", ...yürü(KOK + "mobile/lib"), KOK + "sorular/ake-mat-200.json"];
  const bulunan = [];
  for (const p of dosyalar) { const m = readFileSync(p, "utf8").match(/e[ğg]itmen[^\n]{0,20}onay(l[ıi]|lad[ıi])/gi); if (m) bulunan.push(p + ": " + m[0]); }
  assert.deepEqual(bulunan, []);
});
test("onay listesi 12 soru içerir ve karar alanları boştur", () => {
  const t = readFileSync(KOK + "docs/mat-200-egitmen-onay-listesi.md", "utf8");
  assert.equal((t.match(/^### /gm) || []).length, 12);
  assert.ok(!/☒|☑/.test(t), "kararsız liste işaretli görünmemeli");
});
