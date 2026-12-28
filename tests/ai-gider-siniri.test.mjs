// AI gider sınırı: kota ve harcama SUNUCUDA, ücretli istekten ÖNCE ve atomik ayrılır. Anthropic'e gerçek istek YOK (sahte servis, sentetik hesap).
import test from "node:test";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { kur } from "./yardim/soru-v2.mjs";

const ai = await import(pathToFileURL(resolve("functions/api/ai.js")).href);
const HIZ = (await import("node:fs")).readFileSync("migrations/0001_hiz_siniri.sql", "utf8");
let cagri = [], servis = null;
const usage = (g, c) => ({ content: [{ type: "text", text: "tamam" }], usage: { input_tokens: g, output_tokens: c }, stop_reason: "end_turn" });
globalThis.fetch = async (url, o) => {
  assert.equal(String(url), "https://api.anthropic.com/v1/messages", "beklenmeyen ağ isteği");
  const g = JSON.parse(o.body); cagri.push(g); return servis ? servis(g, cagri.length) : Response.json(usage(1000, 500));
};
let tek, no = 0, ipn = 0;
const ortam = () => (tek = tek || (async () => { const T = await kur({ ekEnv: { ANTHROPIC_API_KEY: "sahte" } }); await T.hazirla(); T.DB.db.exec(HIZ); return T; })());
async function hazir(ek = {}) {
  const T = await ortam(); cagri = []; servis = null; T.DB.db.exec("DELETE FROM hiz"); try { T.DB.db.exec("DELETE FROM ai_sayac"); } catch (e) { }
  const u = await T.giris(`ai${++no}@ornek.test`); T.premiumYap(u.kid);
  const env = { ...T.env, ...ek };
  const iste = async (govde = {}) => {
    const r = await ai.onRequest({ request: new Request("https://akeakademi.com/api/ai", { method: "POST", headers: { "content-type": "application/json", cookie: u.cookie, "cf-connecting-ip": "10.9.0." + (++ipn % 250) }, body: JSON.stringify({ prompt: "Merhaba", json: true, ...govde }) }), env });
    const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (e) { } return { s: r.status, j, t, h: r.headers };
  };
  const hak = () => T.DB.db.prepare("SELECT mesaj, guclu FROM kullanim WHERE kid = ?").get(u.kid) || { mesaj: 0, guclu: 0 };
  const hakYaz = (m, g) => T.DB.db.prepare("INSERT OR REPLACE INTO kullanim (kid, ay, mesaj, guclu) VALUES (?, ?, ?, ?)").run(u.kid, new Date(Date.now() + 3 * 3600000).toISOString().slice(0, 7), m, g);
  const harcanan = () => (T.DB.db.prepare("SELECT deger FROM ai_sayac WHERE anahtar = 'butce' ORDER BY length(donem) DESC").get() || { deger: 0 }).deger;
  const hizAc = () => T.DB.db.exec("DELETE FROM hiz");
  return { T, u, env, iste, hak, hakYaz, harcanan, hizAc };
}
const guclu = g => /sonnet/.test(g.model);

test("paket vaadi değişmez: Premium 500 mesaj ve 60 gelişmiş çözüm, Atılım 200 ve 20", async () => {
  const { limitler } = await import("../lib/ortak.js");
  assert.deepEqual([limitler({}, "premium"), limitler({}, "orta")], [{ mesaj: 500, guclu: 60 }, { mesaj: 200, guclu: 20 }]);
  const O = await hazir(); O.hakYaz(0, 59);
  assert.equal((await O.iste({ tier: "solve" })).h.get("x-ake-model"), "guclu"); assert.deepEqual({ ...O.hak() }, { mesaj: 1, guclu: 60 });
  assert.equal((await O.iste({ tier: "solve" })).h.get("x-ake-model"), "hizli", "60'tan sonra standart modelle sürer");
});
test("plan ve deneme yorumu güçlü modeli sınırsız kullanamaz: aylık 20'den sonra hızlı modelle sürer, gelişmiş çözüm hakkı düşmez", async () => {
  const O = await hazir();
  for (let i = 0; i < 25; i++) { O.hizAc(); assert.equal((await O.iste({ tier: "complex" })).s, 200); }
  assert.equal(cagri.filter(guclu).length, 20); assert.equal(cagri.length, 25); assert.deepEqual({ ...O.hak() }, { mesaj: 25, guclu: 0 });
});
test("eşzamanlı istekler mesaj hakkını aşamaz", async () => {
  const O = await hazir(); O.hakYaz(495, 0);
  const r = await Promise.all(Array.from({ length: 20 }, () => O.iste()));
  assert.equal(cagri.length, 5); assert.equal(r.filter(x => x.s === 200).length, 5); assert.equal(r.filter(x => x.s === 429 && x.j.error === "kota").length, 15); assert.equal(O.hak().mesaj, 500);
});
test("eşzamanlı istekler gelişmiş çözüm hakkını aşamaz", async () => {
  const O = await hazir(); O.hakYaz(0, 57);
  await Promise.all(Array.from({ length: 12 }, () => O.iste({ tier: "solve" })));
  assert.equal(cagri.filter(guclu).length, 3); assert.deepEqual({ ...O.hak() }, { mesaj: 12, guclu: 60 });
});
test("servis hatasında mesaj hakkı, güçlü hak ve ayrılan bütçe geri verilir", async () => {
  const O = await hazir();
  for (const d of [429, 500, 529, 400]) { servis = () => new Response("{}", { status: d }); assert.ok((await O.iste({ tier: "solve" })).s >= 400); assert.ok((await O.iste({ tier: "complex" })).s >= 400); }
  servis = () => { throw new TypeError("ağ"); }; assert.equal((await O.iste({ tier: "solve" })).s, 502);
  assert.deepEqual({ ...O.hak() }, { mesaj: 0, guclu: 0 }); assert.equal(O.harcanan(), 0);
  servis = null; for (let i = 0; i < 20; i++) { O.hizAc(); await O.iste({ tier: "complex" }); }
  assert.equal(cagri.slice(-20).filter(guclu).length, 20, "başarısız denemeler aylık 20'den düşmemeli");
});
test("günlük toplam harcama sınırı ücretli istekten önce keser; hak düşmez; eşzamanlı istekler aşamaz", async () => {
  const O = await hazir({ AKE_AI_GUNLUK_USD: "0.05" }); O.T.DB.db.exec("DELETE FROM ai_sayac");
  servis = () => Response.json(usage(8000, 8000));
  const r = await Promise.all(Array.from({ length: 30 }, () => O.iste()));
  assert.ok(r.some(x => x.s === 503)); assert.ok(O.harcanan() <= 50000, "harcanan " + O.harcanan());
  assert.equal(O.hak().mesaj, r.filter(x => x.s === 200).length); assert.equal(cagri.length, r.filter(x => x.s === 200).length);
});
test("aylık sınır da aynı biçimde keser; 0 AI'yı kapatır", async () => {
  const O = await hazir({ AKE_AI_AYLIK_USD: "0" }), r = await O.iste(); assert.equal(r.s, 503); assert.equal(cagri.length, 0); assert.equal(O.hak().mesaj, 0); assert.match(r.j.message, /hakkın düşmedi/i);
});
test("sınırın %80'inde ek güçlü model kullanımı durur, gelişmiş çözüm hakkı sürer", async () => {
  const O = await hazir({ AKE_AI_GUNLUK_USD: "10" }); await O.iste();
  O.T.DB.db.prepare("UPDATE ai_sayac SET deger = 8100000 WHERE anahtar = 'butce'").run();
  assert.equal((await O.iste({ tier: "complex" })).h.get("x-ake-model"), "hizli"); assert.equal((await O.iste({ tier: "solve" })).h.get("x-ake-model"), "guclu");
});
test("tek hesap günlük bütçenin dörtte birinden fazlasını tutamaz; diğer öğrenci etkilenmez", async () => {
  const O = await hazir({ AKE_AI_GUNLUK_USD: "1" });
  servis = () => Response.json(usage(20000, 12000));
  for (let i = 0; i < 12; i++) { O.hizAc(); await O.iste({ tier: "solve" }); }
  const p = O.T.DB.db.prepare("SELECT deger FROM ai_sayac WHERE anahtar = ? AND length(donem) = 10").get("k:" + O.u.kid).deger; assert.ok(p <= 250000, "pay " + p);
  const v = await O.T.giris("ai-diger@ornek.test"); O.T.premiumYap(v.kid); servis = null;
  const r = await ai.onRequest({ request: new Request("https://akeakademi.com/api/ai", { method: "POST", headers: { "content-type": "application/json", cookie: v.cookie }, body: JSON.stringify({ prompt: "x", json: true }) }), env: O.env }); assert.equal(r.status, 200);
});
test("gerçek kullanım bilinince ayrılan pay gerçek tutara iner (hızlı 0,10/0,50 $; güçlü 2/10 $)", async () => {
  const O = await hazir(); await O.iste(); assert.equal(O.harcanan(), 1000 * 0.1 + 500 * 0.5);
  await O.iste({ tier: "solve" }); assert.equal(O.harcanan(), 350 + 1000 * 2 + 500 * 10);
});
test("akış: bitince gerçek tutara iner; istemci bağlantıyı koparırsa ayrılan pay durur (sıfır sayılmaz)", async () => {
  const O = await hazir(), olay = ['data: {"type":"message_start","message":{"usage":{"input_tokens":1000,"output_tokens":1}}}\n\n', 'data: {"type":"message_delta","usage":{"output_tokens":500}}\n\n'];
  const akis = () => new Response(new ReadableStream({ pull(c) { const x = olay.shift(); if (x) c.enqueue(new TextEncoder().encode(x)); else c.close(); } }));
  servis = akis; assert.equal((await O.iste({ json: false })).s, 200); await new Promise(r => setTimeout(r, 20)); assert.equal(O.harcanan(), 350);
  servis = () => new Response(new ReadableStream({ start(c) { c.enqueue(new TextEncoder().encode('data: {"message":{"usage":{"input_tokens":1000}}}\n\n')); } }));
  const r = await ai.onRequest({ request: new Request("https://akeakademi.com/api/ai", { method: "POST", headers: { "content-type": "application/json", cookie: O.u.cookie }, body: JSON.stringify({ prompt: "x" }) }), env: O.env });
  await r.body.cancel(); await new Promise(x => setTimeout(x, 20)); assert.ok(O.harcanan() > 350 + 100);
});
test("güçlü modele en çok 24.000 karakter geçmiş gider; son soru hiç kesilmez", async () => {
  const O = await hazir(), messages = Array.from({ length: 9 }, (_, i) => ({ role: i % 2 ? "assistant" : "user", content: (i === 8 ? "SON" : "E" + i) + "x".repeat(8000) }));
  await O.iste({ tier: "solve", messages, prompt: undefined }); const m = cagri[0].messages;
  assert.ok(m.reduce((a, x) => a + x.content.length, 0) <= 24000); assert.equal(m[0].role, "user"); assert.ok(m.at(-1).content.startsWith("SON") && m.at(-1).content.length === 8003);
  await O.iste({ messages, prompt: undefined }); assert.equal(cagri[1].messages.length, 9, "standart modelde geçmiş aynı kalır");
});
test("sayaç tablosu okunamazsa ücretli istek gönderilmez", async () => {
  const O = await hazir(); O.T.DB.db.exec("ALTER TABLE ai_sayac RENAME TO ai_sayac_x");
  try { const r = await O.iste(); assert.equal(r.s, 503); assert.equal(cagri.length, 0); assert.equal(O.hak().mesaj, 0); } finally { O.T.DB.db.exec("ALTER TABLE ai_sayac_x RENAME TO ai_sayac"); }
});
test("veritabanı bağlı değilken istemcinin 'guclu' beyanı güçlü modeli açmaz", async () => {
  cagri = []; servis = null;
  const r = await ai.onRequest({ request: new Request("https://akeakademi.com/api/ai", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code: "AKE-GIDER-TEST", prompt: "x", json: true, tier: "solve", guclu: true }) }), env: { ANTHROPIC_API_KEY: "sahte", AKE_KODLAR: "AKE-GIDER-TEST:premium" } });
  assert.equal(r.status, 200); assert.equal(guclu(cagri[0]), false);
});
test("yönetim gider ekranı güncel liste fiyatını kullanır ve sınırları gösterir", async () => {
  const { yonetimIstek } = await import("./yardim/soru-v2.mjs"), O = await hazir(), y = await O.T.giris("alikaaneren13@gmail.com");
  O.T.DB.db.exec("CREATE TABLE IF NOT EXISTS gider (gun TEXT NOT NULL, kaynak TEXT NOT NULL, model TEXT NOT NULL, adet INTEGER DEFAULT 0, giris INTEGER DEFAULT 0, cikis INTEGER DEFAULT 0, PRIMARY KEY (gun, kaynak, model)); DELETE FROM gider");
  const gun = new Date(Date.now() + 3 * 3600000).toISOString().slice(0, 10);
  O.T.DB.db.prepare("INSERT INTO gider VALUES (?, 'ai', 'hizli', 1, 1000000, 1000000), (?, 'ai', 'guclu', 1, 1000000, 1000000)").run(gun, gun);
  const r = await yonetimIstek(O.T, "maliyet", { m: "GET", cookie: y.cookie }); assert.equal(Math.round(r.j.ayUsd * 100) / 100, 12.6); assert.deepEqual([r.j.aiSinir.gunUsd, r.j.aiSinir.ayUsd], [10, 100]);
});
test("hesap silinince hesabın AI sayaçları da silinir", async () => {
  const O = await hazir(); await O.iste({ tier: "complex" });
  const n = () => O.T.DB.db.prepare("SELECT COUNT(*) n FROM ai_sayac WHERE anahtar IN (?, ?)").get("k:" + O.u.kid, "x:" + O.u.kid).n; assert.ok(n() >= 2);
  const src = (await import("node:fs")).readFileSync("functions/api/hesap/[[yol]].js", "utf8"); assert.match(src, /DELETE FROM ai_sayac WHERE anahtar IN \(\?, \?\)/);
});
