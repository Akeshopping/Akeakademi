// Eğitmen kararı bekleyen 11 soru yeni teste girmez (site havuzu, uygulama seçimi, sayımlar); açık test, yanlış defteri ve kayıt bozulmaz. GERÇEK sunucu kodu + node:sqlite.
import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import { kur, tohumla } from "./yardim/soru-v2.mjs"; import { BEKLEYEN_SORU, bekliyorMu } from "../lib/bekleyen-soru.js"; import { soruSec } from "../lib/soru-api.js";
const T = await kur(); await T.hazirla(); const D = T.DB.db, KONU = "YKS ileri düzey karma", id = n => "AKE-MAT-200-YKS-" + String(n).padStart(3, "0");
tohumla(T.DB, 20, { onek: "k", s: "mat", konular: [KONU], zorluklar: [3] }); const eski = D.prepare("SELECT id FROM soru ORDER BY id").all().map(r => r.id); eski.forEach((e, i) => D.prepare("UPDATE soru SET id = ? WHERE id = ?").run(id(i + 1), e)); tohumla(T.DB, 15, { onek: "d", s: "mat", konular: ["Sayılar"], zorluklar: [1] }); D.exec("UPDATE soru SET kaynak = 'statik'");
const kisi = await T.giris("bekleyen@ornek.com"); T.premiumYap(kisi.kid);
const kayit = () => JSON.stringify(D.prepare("SELECT * FROM soru ORDER BY id").all()), once = kayit(), { onRequest } = await import("../functions/api/sorular.js");
test("liste: önerideki 11 AYT sorusu, tekrarsız ve depodaki kümede var", () => {
  const oneri = [...fs.readFileSync(new URL("../docs/mat-200-etiket-oneri-inceleme.md", import.meta.url), "utf8").matchAll(/^\| YKS-(\d{3}) \|[^|]*\| \*\*AYT\*\*/gm)].map(m => id(+m[1]));
  assert.equal(BEKLEYEN_SORU.length, 11); assert.deepEqual([...BEKLEYEN_SORU].sort(), oneri.sort()); const h = new Set(JSON.parse(fs.readFileSync(new URL("../sorular/ake-mat-200.json", import.meta.url), "utf8")).map(q => q.id)); assert.ok(BEKLEYEN_SORU.every(i => h.has(i)));
});
test("site havuzu: 11 soru listede ve izinli kimliklerde yok, 9 TYT sorusu duruyor", async () => {
  const j = await (await onRequest({ request: new Request("https://akeakademi.com/api/sorular"), env: T.env, waitUntil() { } })).json(), k = j.sorular.filter(q => q.t === KONU);
  assert.equal(k.length, 9); assert.ok(!j.sorular.some(q => bekliyorMu(q.id)) && !j.izinli.some(bekliyorMu)); assert.equal(j.sorular.length, 24);
});
test("uygulama seçimi ve sayımlar: 11 soru seçilmez, konu sayısı 9", async () => {
  const s = new Set(); for (let i = 0; i < 25; i++) for (const r of await soruSec(T.env, { ders: "mat", konu: KONU }, 20)) s.add(r.id); assert.equal(s.size, 9); assert.ok(![...s].some(bekliyorMu));
  const o = await T.api("ozet", { m: "GET", cookie: kisi.cookie }); assert.equal(o.j.dersler.mat.konular[KONU].toplam, 9); assert.equal(o.j.toplam, 24);
});
test("açık kalmış testte ya da yanlış tekrarında duran soru cevaplanabilir", async () => {
  const g = kisi, govde = { calisma: "calisma-bekleyen-001", mod: "practice", sorular: [BEKLEYEN_SORU[0]] };
  assert.equal((await T.api("web-calisma", { cookie: g.cookie, govde })).s, 200); const r = await T.api("web-cevap", { cookie: g.cookie, govde: { calisma: govde.calisma, cevaplar: [{ soru: BEKLEYEN_SORU[0], secim: 1 }] } }); assert.equal(r.s, 200); assert.equal(r.j.anahtarlar[0].soru, BEKLEYEN_SORU[0]);
});
test("soru kayıtlarına yazılmaz", () => assert.equal(kayit(), once));
