// Bu güncellemeyle kapalı gelenler: canlı deneme (belgelenmiş onaylı soru yok) ve arkadaş ligi (puan tarayıcıdan geliyor). GERÇEK sunucu kodu, sentetik veri. Kayıtlar silinmez.
import test from "node:test"; import assert from "node:assert/strict"; import { pathToFileURL } from "node:url"; import { resolve } from "node:path";
import { kur, tohumla } from "./yardim/soru-v2.mjs"; import { _salterSifirla } from "../lib/salter.js";
const KOK = "https://akeakademi.com", al = y => import(pathToFileURL(resolve(y)).href), mw = await al("functions/_middleware.js"), sos = await al("functions/api/sosyal/[[yol]].js"), T = await kur(), o = await T.giris("lig@ornek.test"), db = T.DB.db;
const iste = async (yol, { m = "GET", govde, env = T.env } = {}) => { _salterSifirla(); const request = new Request(KOK + "/api/sosyal/" + yol, { method: m, headers: { cookie: o.cookie, origin: KOK, "content-type": "application/json" }, body: m === "GET" ? undefined : JSON.stringify(govde || {}) }); const r = await mw.onRequest({ request, env, next: () => sos.onRequest({ request, env, params: { yol: yol.split("/") } }) }); return { s: r.status, j: await r.json() }; };
const ACIK = { ...T.env, AKE_ACIK: "lig,canli" };
test("lig kapalı gelir; AKE_ACIK=lig ile açılınca eski lig ve üyelik aynen durur", async () => {
  const k = await iste("lig/kur", { m: "POST", govde: { ad: "Deneme ligi" }, env: ACIK }); assert.equal(k.s, 200); const once = JSON.stringify(db.prepare("SELECT * FROM lig_uye").all());
  for (const [y, m] of [["lig", "GET"], ["lig/kur", "POST"], ["lig/katil", "POST"]]) { const r = await iste(y, { m, govde: { ad: "x", kod: k.j.kod } }); assert.equal(r.s, 503, y); assert.equal(r.j.error, "bakim"); }
  assert.equal(JSON.stringify(db.prepare("SELECT * FROM lig_uye").all()), once); assert.equal((await iste("lig", { env: ACIK })).j.ligler[0].ad, "Deneme ligi"); assert.equal((await iste("sinif", { env: { ...T.env, AKE_ACIK: "sinif" } })).s, 200, "bölümler ayrı ayrı açılır"); assert.equal((await iste("sinif")).s, 503, "sınıf KVKK kararını bekler");
});
test("planlı canlı deneme açılmaz ve listede ertelendi görünür; açmış öğrencinin cevabı kabul edilir; bitmiş deneme durur", async () => {
  await iste("canli"); tohumla(T.DB, 5, { onek: "onayli" }); const S = JSON.stringify([0, 1, 2, 3, 4].map(i => ({ id: "onayli-" + i, q: "S" + i, o: ["a", "b", "c", "d", "e"], a: i, x: "COZUM-" + i }))), n = Date.now(), ek = (id, b) => db.prepare("INSERT INTO canli (id, baslik, tur, baslangic, sure, adet, sorular, secs, tarih) VALUES (?, ?, 'TYT', ?, 60, 5, ?, '[]', 1)").run(id, id, b, S);
  ek("gelecek", n + 864e5); ek("suren", n - 60000); ek("biten", n - 864e5); const L = Object.fromEntries((await iste("canli")).j.denemeler.map(d => [d.id, d.onayBekler])); assert.deepEqual(L, { gelecek: true, suren: true, biten: undefined });
  const y = await iste("canli/suren/sorular"); assert.equal(y.s, 503); assert.ok(!JSON.stringify(y.j).includes("S0")); assert.equal((await iste("canli/olustur", { m: "POST" })).s, 503);
  assert.equal((await iste("canli/suren/sorular", { env: ACIK })).s, 200); const g = await iste("canli/suren/gonder", { m: "POST", govde: { cevap: [0, 1, 2, 3, 4] } }); assert.equal(g.s, 200, JSON.stringify(g.j)); assert.equal(db.prepare("SELECT COUNT(*) AS n FROM canli_sonuc").get().n, 1); assert.equal((await iste("canli/biten/sonuc")).s, 200); assert.equal(db.prepare("SELECT COUNT(*) AS n FROM canli").get().n, 3);
});
test("/api/sorular sitenin notu için gerçek kapalı bölümleri söyler; soru listesi değişmez", async () => {
  const uc = await al("functions/api/sorular.js"), oku = async env => { _salterSifirla(); return (await uc.onRequest({ request: new Request(KOK + "/api/sorular"), env })).json(); };
  const k = await oku(T.env); assert.deepEqual(k.kapali, ["canli", "lig", "sinif"]); assert.deepEqual((await oku({ ...T.env, AKE_ACIK: "lig" })).kapali, ["canli", "sinif"]); const a = await oku(ACIK); assert.deepEqual(a.kapali, ["sinif"]); assert.deepEqual(a.sorular, k.sorular);
  assert.deepEqual((await oku({ ...ACIK, AKE_KAPALI: "lig,ai" })).kapali, ["lig", "sinif"], "yalnız not verilen bölümler; öbür şalterler herkese açılmaz");
});
