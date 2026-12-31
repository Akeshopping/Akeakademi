// Bildirilen soru iki yerde de gizlidir: sitede bildirilen uygulamada, uygulamada bildirilen sitede bir daha çıkmaz. GERÇEK sunucu kodu, bellek içi veritabanı, uydurma hesaplar.
import test from "node:test"; import assert from "node:assert/strict"; import { pathToFileURL } from "node:url"; import { resolve } from "node:path"; import { kur, tohumla } from "./yardim/soru-v2.mjs";
import { eskiBirles } from "../lib/eski-sekme.js";
globalThis.fetch = async () => { throw new Error("ağ çağrısı yasak"); };
const T = await kur(), { giris, api, yeniIstek, DB, premiumYap } = T, KOK = "https://akeakademi.com"; await T.hazirla(); tohumla(DB, 12, { onek: "b", s: "mat", konular: ["Sayılar"] });
const mod = {}; for (const m of ["hesap", "soru"]) mod[m] = await import(pathToFileURL(resolve(`functions/api/${m}/[[yol]].js`)).href);
const iste = async (alan, yol, c, m = "GET", govde) => { const r = await mod[alan].onRequest({ request: new Request(`${KOK}/api/${alan}/${yol}`, { method: m, headers: { "content-type": "application/json", origin: KOK, "cf-connecting-ip": "10.4.4.4", cookie: c }, body: govde ? JSON.stringify(govde) : undefined }), env: T.env, params: { yol: yol.split("/") } }); return { s: r.status, j: await r.json() }; };
const oturum = (h, adet, ek = {}) => api("oturum", { cookie: h.cookie, govde: { istek: yeniIstek(), mod: "practice", adet, ders: "mat", ...ek } }), kimlikler = r => (r.j.sorular || []).map(q => q.id).sort();
const hesap = async ad => { const h = await giris(ad + "@ornek.test"); premiumYap(h.kid); return h; };
const coz = async (h, r) => { for (const q of r.j.sorular) await api("cevap", { cookie: h.cookie, govde: { oturum: r.j.oturum, soru: q.id, secim: 0 } }); };
const raporlar = async h => (await iste("hesap", "veri", h.cookie)).j;

test("sitede bildirilen soru uygulamanın testinde ve konu sayısında yoktur; başka öğrenciyi etkilemez", async () => {
  const a = await hesap("site"), b = await hesap("komsu");
  assert.equal((await iste("hesap", "veri/reports", a.cookie, "PUT", { _b: 0, reports: { "b-3": { r: "Diğer", ts: 1 }, "b-7": { r: "Çözüm yetersiz", ts: 2 } } })).s, 200);
  const r = await oturum(a, 12); assert.equal(r.j.sorular.length, 10, JSON.stringify(kimlikler(r))); assert.ok(!kimlikler(r).some(x => x === "b-3" || x === "b-7"));
  assert.equal((await iste("soru", "ozet", a.cookie)).j.bildirilen.mat, 2);
  assert.equal((await oturum(b, 12)).j.sorular.length, 12); assert.deepEqual((await iste("soru", "ozet", b.cookie)).j.bildirilen, {});
});
test("sitede bildirilen soru karışık testte ve yanlışları yeniden çözerken de gelmez", async () => {
  const a = await hesap("karisik"), hepsi = DB.db.prepare("SELECT id FROM soru ORDER BY id").all().map(x => x.id), kalan = hepsi.slice(0, 2), bildirilen = hepsi.slice(2);
  await iste("hesap", "veri/reports", a.cookie, "PUT", { _b: 0, reports: Object.fromEntries(bildirilen.map(k => [k, { r: "Diğer", ts: 1 }])) });
  await iste("hesap", "veri/mistakes", a.cookie, "PUT", { _b: 0, mistakes: Object.fromEntries(hepsi.map(k => [k, { n: 1, ts: 1, q: { id: k, s: "mat", t: "Sayılar" } }])) });
  const k = await api("oturum", { cookie: a.cookie, govde: { istek: yeniIstek(), mod: "practice", adet: 20, karisik: "SAY" } }); assert.equal(k.s, 200, k.t); assert.deepEqual(kimlikler(k), kalan);
  const t = await api("oturum", { cookie: a.cookie, govde: { istek: yeniIstek(), mod: "practice", adet: 4, tekrar: [kalan[0], bildirilen[0], bildirilen[1], kalan[1]] } }); assert.equal(t.s, 200, t.t); assert.deepEqual(kimlikler(t), kalan);
});
test("uygulamada bildirilen soru hesabın bildirim kaydına yazılır: site aynı eşitlemeyle alır", async () => {
  const a = await hesap("uyg"), r = await oturum(a, 4); await coz(a, r); const [x, y] = kimlikler(r);
  assert.equal((await iste("soru", "rapor", a.cookie, "POST", { soru: x, neden: "cevap", not: "not" })).s, 200);
  let v = await raporlar(a); assert.equal(v.alanlar.reports.reports[x].r, "Cevap anahtarı yanlış", "sitenin yazdığı metinle aynı"); assert.ok(v.alanlar.reports.reports[x].ts > 1e12); assert.equal(v.alanlar.reports._u, v.u.reports);
  assert.ok(!JSON.stringify(v.alanlar.reports).includes("\"not\""), "öğrencinin notu eşitleme kaydına kopyalanmaz");
  const u1 = v.u.reports; await iste("soru", "rapor", a.cookie, "POST", { soru: y, neden: "diger" }); v = await raporlar(a);
  assert.deepEqual(Object.keys(v.alanlar.reports.reports).sort(), [x, y].sort()); assert.ok(v.u.reports > u1, "sürüm artar: açık site sekmesi yeni kaydı alır");
  assert.ok(!kimlikler(await oturum(a, 12)).some(k => k === x || k === y));
});
test("sitenin kaydı uygulama bildirince silinmez; eski kopyayla yazan site 409 alır", async () => {
  const a = await hesap("iki"), r = await oturum(a, 3); await coz(a, r); const x = kimlikler(r)[0], once = await iste("hesap", "veri/reports", a.cookie, "PUT", { _b: 0, reports: { "b-11": { r: "Diğer", ts: 5 } } });
  await iste("soru", "rapor", a.cookie, "POST", { soru: x, neden: "soru" }); const v = await raporlar(a);
  assert.deepEqual(v.alanlar.reports.reports["b-11"], { r: "Diğer", ts: 5 }); assert.ok(v.alanlar.reports.reports[x]);
  assert.equal((await iste("hesap", "veri/reports", a.cookie, "PUT", { _b: once.j.u, reports: {} })).s, 409);
  assert.ok(eskiBirles("reports", v.alanlar.reports, { reports: {} }).reports[x], "eski sekme de silemez");
});
test("aynı anda üç bildirim: hiçbiri kaybolmaz", async () => {
  const a = await hesap("uc"), r = await oturum(a, 3); await coz(a, r); const k = kimlikler(r);
  assert.deepEqual((await Promise.all(k.map(s => iste("soru", "rapor", a.cookie, "POST", { soru: s, neden: "cozum" })))).map(x => x.s), [200, 200, 200]);
  assert.deepEqual(Object.keys((await raporlar(a)).alanlar.reports.reports).sort(), k);
});
test("bozuk bildirim kaydı soru seçimini durdurmaz ve üstüne yazılmaz", async () => {
  const a = await hesap("bozuk"); DB.db.prepare("INSERT INTO veri (kid, alan, json, u) VALUES (?, 'reports', '{bozuk', 5)").run(a.kid);
  const r = await oturum(a, 2); assert.equal(r.j.sorular.length, 2); await coz(a, r); const x = kimlikler(r)[0];
  assert.equal((await iste("soru", "rapor", a.cookie, "POST", { soru: x, neden: "diger" })).s, 200); assert.equal(DB.db.prepare("SELECT json FROM veri WHERE kid = ? AND alan = 'reports'").get(a.kid).json, "{bozuk");
  assert.ok(!kimlikler(await oturum(a, 12)).includes(x), "uygulamanın kendi kaydı yine geçerli");
});
