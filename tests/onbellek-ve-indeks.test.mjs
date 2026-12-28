// Ölçek: ortak önbelleğe öğrenci verisi girmez; büyük havuzda sorgular bütün tabloyu okumaz; canlı deneme sırası eski hesapla aynıdır. Sentetik veri, ağ yok.
import test from "node:test";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { readFileSync } from "node:fs";
import { kur, tohumla } from "./yardim/soru-v2.mjs";
const al = y => import(pathToFileURL(resolve(y)).href), { ortakYanit } = await al("lib/onbellek.js"), { soruSec, uygunKimlikle } = await al("lib/soru-api.js"), { onayliSorular } = await al("lib/canli-soru.js"), sosyal = await al("functions/api/sosyal/[[yol]].js");
const T = await kur({ ekEnv: { AKE_YONETICI: "y@ornek.test" } }); await T.hazirla(); T.DB.db.exec(readFileSync("migrations/0001_hiz_siniri.sql", "utf8")); tohumla(T.DB, 3000, { konular: ["K1", "K2", "K3"] }); const u0 = await T.giris("olcek0@ornek.test"); await T.api("oturum", { cookie: u0.cookie, govde: { istek: T.yeniIstek(), mod: "practice", adet: 1 } });
const planla = async f => { const hazirla = T.DB.prepare, p = []; T.DB.prepare = s => { const x = hazirla(s), b = x.bind; return { ...x, bind: (...a) => { p.push(T.DB.db.prepare("EXPLAIN QUERY PLAN " + s).all(...a).map(r => r.detail).join(" | ")); return b(...a); } }; }; try { await f(); } finally { T.DB.prepare = hazirla; } return p; };

test("soru seçimi her süzgeçte kendi indeksini kullanır; bütün havuzu okumaz", async () => {
  for (const [f, i] of [[{}, "soru_sec_belgeli_rk"], [{ ders: "mat" }, "soru_sec_belgeli_s_rk"], [{ ders: "mat", konu: "K2" }, "soru_sec_belgeli_st_rk"], [{ ders: "mat", zorluk: [2], kid: u0.kid }, "soru_sec_belgeli_s_rk"]]) {
    const p = await planla(async () => { const r = await soruSec(T.env, f, 10); assert.equal(r.length, 10); assert.ok(r.every(x => (!f.ders || x.s === f.ders) && (!f.konu || x.t === f.konu) && (!f.zorluk || f.zorluk.includes(x.d)))); }); assert.ok(p.every(x => x.includes(i) && !/TEMP B-TREE/.test(x)), JSON.stringify(f) + p); }
});
test("kimlikle arama birincil anahtardan yapılır; onaysız ve kopya soru yine dönmez", async () => {
  assert.match(uygunKimlikle(), /^\+durum = 'onayli' AND/); T.DB.db.exec("UPDATE soru SET durum = 'banka' WHERE id = 't-5'; UPDATE soru SET kopya_of = 't-1' WHERE id = 't-6'"); let m; const p = await planla(async () => { m = await onayliSorular(T.env, ["t-1", "t-5", "t-6", "yok", "t-7"]); });
  assert.deepEqual([...m.keys()].sort(), ["t-1", "t-7"]); assert.match(p[0], /sqlite_autoindex_soru_1/); assert.doesNotMatch(p[0], /soru_durum|SCAN soru/);
});
test("aynı anda gelen 200 istek tek hesaplama yapar; hata sonucu saklanmaz; çerezli yanıt reddedilir", async () => {
  let n = 0; const r = await Promise.all(Array.from({ length: 200 }, () => ortakYanit("deneme-a", 60, async () => { n++; await new Promise(z => setTimeout(z, 5)); return Response.json({ v: 1 }); }))); assert.equal(n, 1); assert.deepEqual(await r[199].json(), { v: 1 });
  const kasa = new Map(), eski = globalThis.caches; Object.defineProperty(globalThis, "caches", { configurable: true, value: { default: { match: async k => kasa.get(k.url)?.clone(), put: async (k, v) => { kasa.set(k.url, v); } } } });
  try {
    await ortakYanit("deneme-b", 60, async () => new Response("x", { status: 500 })); assert.equal(kasa.size, 0); n = 0; for (let i = 0; i < 5; i++) assert.equal(await (await ortakYanit("deneme-c", 60, async () => { n++; return new Response("tamam"); })).text(), "tamam"); assert.equal(n, 1);
    await assert.rejects(ortakYanit("deneme-d", 60, async () => new Response("x", { headers: { "set-cookie": "a=b" } }))); await assert.rejects(ortakYanit("Deneme?kid=1", 60, async () => new Response("x")));
    /* Ortak kopyaya giren gerçek uçlar: iki öğrenci ve misafir birebir aynı yanıtı alır; yanıtta hesap, cevap ya da çözüm yok */
    const s = await al("functions/api/sorular.js"), b = await T.giris("olcek1@ornek.test"), g = c => s.onRequest({ request: new Request("https://akeakademi.com/api/sorular?x=" + Math.random(), { headers: c ? { cookie: c } : {} }), env: T.env }).then(r2 => r2.text()), l = [await g(u0.cookie), await g(b.cookie), await g()]; assert.equal(new Set(l).size, 1); assert.doesNotMatch(l[0], new RegExp(`COZUM-|"a":|"x":|${u0.kid}|ornek\\.test`));
    const o = [await T.api("ozet", { m: "GET", cookie: u0.cookie }), await T.api("ozet", { m: "GET", cookie: b.cookie })]; assert.equal(o[0].t, o[1].t); assert.doesNotMatch(o[0].t, /COZUM-|kid|ornek/); assert.equal((await T.api("ozet", { m: "GET" })).s, 401, "giriş şartı önbellekten önce denetlenir");
  } finally { if (eski === undefined) delete globalThis.caches; else Object.defineProperty(globalThis, "caches", { configurable: true, value: eski }); }
});
test("canlı deneme sırası, öğrenci başına sayım yapan eski hesapla birebir aynıdır", async () => {
  const now = Date.now(), qs = JSON.stringify([{ id: "t-1", s: "mat", t: "K1", d: 1, q: "s", o: ["a", "b", "c", "d", "e"], a: 0, x: "c" }]); await sosyal.onRequest({ request: new Request("https://akeakademi.com/api/sosyal/oda"), env: T.env, params: { yol: ["oda"] } });
  T.DB.db.prepare("INSERT INTO canli (id, baslik, tur, baslangic, sure, adet, sorular, secs, tarih) VALUES ('cx', 'D', 'tyt', ?, 60, 1, ?, '[]', 0)").run(now - 3 * 3600000, qs); const ekle = T.DB.db.prepare("INSERT INTO canli_sonuc (canli, kid, cevap, d, y, b, net, sure, tarih) VALUES ('cx', ?, '[0]', 1, 0, 0, ?, ?, 0)"); for (let i = 0; i < 500; i++) ekle.run("s" + i, (i * 7) % 25 / 4, 100 + (i * 13) % 9);
  for (const [i, net, sure] of [[1, 6, 101], [2, 0, 108], [3, 3.25, 104], [4, 3.25, 104]]) { const k = await T.giris(`sira${i}@ornek.test`); ekle.run(k.kid, net, sure); }
  for (const i of [1, 2, 3, 4]) { const k = await T.giris(`sira${i}@ornek.test`), r = await (await sosyal.onRequest({ request: new Request("https://akeakademi.com/api/sosyal/canli/cx/sonuc", { headers: { cookie: k.cookie } }), env: T.env, params: { yol: ["canli", "cx", "sonuc"] } })).json(), b = r.benim, e = T.DB.db.prepare("SELECT COUNT(*) AS n FROM canli_sonuc WHERE canli = 'cx' AND (net > ? OR (net = ? AND sure < ?))").get(b.net, b.net, b.sure).n + 1; assert.equal(r.sira, e); assert.equal(r.katilan, 504); }
});
