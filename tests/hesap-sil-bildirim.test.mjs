// Hesap silinince bildirim (push) abonelikleri de silinmeli · çalıştırma: node --test tests/hesap-sil-bildirim.test.mjs
// Gerçek SQLite (node:sqlite) üzerinde, hesap uçlarının kendisiyle denenir. Tüm hesaplar SENTETİKTİR.
import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { sosyalSema } from "../lib/sosyal.js";
import { sha256, kullaniciBulVeyaAc, oturumAc, bugunIso, ayAnahtar } from "../lib/ortak.js";

function d1() {
  const db = new DatabaseSync(":memory:");
  const st = (sql, a = []) => ({ bind: (...x) => st(sql, x),
    first: async () => db.prepare(sql).get(...a) || null, all: async () => ({ results: db.prepare(sql).all(...a) }),
    run: async () => { const r = db.prepare(sql).run(...a); return { meta: { changes: r.changes } }; } });
  /* D1 batch tek işlemdir: biri başarısız olursa hepsi geri alınır */
  return { prepare: st, batch: async arr => { db.exec("BEGIN"); try { for (const s of arr) await s.run(); db.exec("COMMIT"); return []; } catch (e) { db.exec("ROLLBACK"); throw e; } }, db };
}
const SIR = "test-gizli-anahtar-123"; /* sahte test sırrı */
const DB = d1();
const mod = await import(pathToFileURL(resolve("functions/api/hesap/[[yol]].js")).href);
const env = () => ({ DB, AKE_GIZLI: SIR });
let ipSay = 0; const yeniIp = () => "10.1." + Math.floor(++ipSay / 250) + "." + (ipSay % 250 + 1);
const istek = (e, yol, { m = "GET", govde, cookie, ip } = {}) => mod.onRequest({
  request: new Request("https://akeakademi.com/api/hesap/" + yol, { method: m, headers: { "content-type": "application/json", "cf-connecting-ip": ip || yeniIp(), ...(cookie ? { cookie } : {}) }, body: govde ? JSON.stringify(govde) : undefined }),
  env: e, params: { yol: yol.split("/") } });
async function girisYap(e, eposta) {
  await istek(e, "ben");
  const kod = "123456", hash = await sha256(eposta.trim().toLowerCase() + ":" + kod + ":" + e.AKE_GIZLI);
  e.DB.db.prepare("INSERT INTO giris (eposta, hash, bitis, deneme, son_gonderim, pencere, sayac) VALUES (?, ?, ?, 0, 0, 0, 0) ON CONFLICT (eposta) DO UPDATE SET hash = excluded.hash, bitis = excluded.bitis, deneme = 0").run(eposta.trim().toLowerCase(), hash, Date.now() + 600000);
  const r = await istek(e, "kod-dogrula", { m: "POST", govde: { eposta, kod } });
  assert.equal(r.status, 200); const j = await r.json();
  return { cookie: r.headers.get("set-cookie").split(";")[0], j };
}
const sil = async (e, cookie) => { const r = await istek(e, "sil", { m: "POST", cookie }); assert.equal(r.status, 200); };
const kidOf = (e, eposta) => { const r = e.DB.db.prepare("SELECT id FROM kullanici WHERE eposta = ?").get(eposta.trim().toLowerCase()); return r && r.id; };
const pushTablo = e => e.DB.db.exec("CREATE TABLE IF NOT EXISTS push (endpoint TEXT PRIMARY KEY, kid TEXT, p256dh TEXT, auth TEXT, slots TEXT, tarih INTEGER)");
const abone = (e, kid, ep) => e.DB.db.prepare("INSERT INTO push (endpoint, kid, p256dh, auth, slots, tarih) VALUES (?, ?, 'x', 'y', '[]', 1)").run(ep, kid);
const say = (e, kid) => e.DB.db.prepare("SELECT COUNT(*) AS n FROM push WHERE kid = ?").get(kid).n;

test("1) hesap silinince o hesaba ait bildirim abonelikleri silinir, başkasınınki kalır", async () => {
  const e = env(), a = await girisYap(e, "p1@ornek.com"), b = await girisYap(e, "p2@ornek.com");
  pushTablo(e); const ka = kidOf(e, "p1@ornek.com"), kb = kidOf(e, "p2@ornek.com");
  abone(e, ka, "https://push.example/a1"); abone(e, ka, "https://push.example/a2"); abone(e, kb, "https://push.example/b1");
  await sil(e, a.cookie);
  assert.equal(say(e, ka), 0, "silinen hesabın abonelikleri kalmamalı");
  assert.equal(say(e, kb), 1, "başka hesabın aboneliği korunmalı");
});
test("2) bildirim tablosu hiç oluşmamışsa hesap silme yine başarılı olur", async () => {
  const e = env(), a = await girisYap(e, "p3@ornek.com");
  e.DB.db.exec("DROP TABLE IF EXISTS push");
  await sil(e, a.cookie);
  assert.equal(kidOf(e, "p3@ornek.com"), undefined, "hesap silinmiş olmalı");
});

/* ---- Atomiklik: push DELETE ana silme batch'inin parçasıdır (yukarıdaki d1() batch'i D1 gibi işlemlidir) ---- */
const sayi = (e, tablo, kid) => e.DB.db.prepare(`SELECT COUNT(*) AS n FROM ${tablo} WHERE ${tablo === "kullanici" ? "id" : "kid"} = ?`).get(kid).n;

test("3) push tablosu VAR ama DELETE başarısız: 200 dönmez, hesap/oturum/abonelik olduğu gibi kalır", async () => {
  const e = env(), a = await girisYap(e, "p4@ornek.com"); pushTablo(e); const k = kidOf(e, "p4@ornek.com");
  abone(e, k, "https://push.example/z1");
  e.DB.db.exec("CREATE TRIGGER push_silme_engel BEFORE DELETE ON push BEGIN SELECT RAISE(ABORT, 'push silinemedi'); END");
  const r = await istek(e, "sil", { m: "POST", cookie: a.cookie });
  assert.notEqual(r.status, 200, "abonelik silinemediyse hesap silindi denmemeli");
  assert.equal(r.status, 500);
  assert.equal(sayi(e, "kullanici", k), 1, "hesap kalmalı"); assert.equal(say(e, k), 1, "abonelik kalmalı");
  assert.ok(e.DB.db.prepare("SELECT COUNT(*) AS n FROM oturum WHERE kid = ?").get(k).n >= 1, "oturum kalmalı");
  assert.equal(r.headers.get("set-cookie"), null, "çerez temizlenmemeli");
  e.DB.db.exec("DROP TRIGGER push_silme_engel");
  const r2 = await istek(e, "sil", { m: "POST", cookie: a.cookie });
  assert.equal(r2.status, 200, "engel kalkınca tekrar denenebilir"); assert.equal(say(e, k), 0); assert.equal(sayi(e, "kullanici", k), 0);
});
test("4) push tablosu HİÇ YOK: silme akışı çalışır", async () => {
  const e = env(), a = await girisYap(e, "p5@ornek.com"); e.DB.db.exec("DROP TABLE IF EXISTS push"); const k = kidOf(e, "p5@ornek.com");
  const r = await istek(e, "sil", { m: "POST", cookie: a.cookie });
  assert.equal(r.status, 200); assert.equal(sayi(e, "kullanici", k), 0);
});
test("5) normal başarı: abonelikler silinir, başkasınınki kalır", async () => {
  const e = env(), a = await girisYap(e, "p6@ornek.com"); await girisYap(e, "p7@ornek.com"); pushTablo(e);
  const k = kidOf(e, "p6@ornek.com"), k2 = kidOf(e, "p7@ornek.com"); abone(e, k, "https://push.example/n1"); abone(e, k2, "https://push.example/n2");
  const r = await istek(e, "sil", { m: "POST", cookie: a.cookie });
  assert.equal(r.status, 200); assert.equal(say(e, k), 0); assert.equal(say(e, k2), 1);
});

/* ---- Sosyal veri hesapla AYNI işlemde silinir ---- */
const sosyalKur = async (e, k, k2, tag) => {
  await sosyalSema(e); const r = e.DB.db;
  r.prepare("INSERT INTO xp (kid, hafta, xp) VALUES (?, '2026-W49', 40)").run(k);
  r.prepare("INSERT INTO ozet (kid, json, u) VALUES (?, '{}', 1)").run(k);
  r.prepare("INSERT INTO lig (id, ad, sahip, kod, tarih) VALUES (?, 'Lig', ?, ?, 1)").run("lig-" + tag, k, "KOD" + tag);
  r.prepare("INSERT INTO lig_uye (lig, kid, takma, tarih) VALUES (?, ?, 'a', 1)").run("lig-" + tag, k);
  r.prepare("INSERT INTO lig_uye (lig, kid, takma, tarih) VALUES (?, ?, 'b', 2)").run("lig-" + tag, k2);
};
const sosyalSay = (e, k, tag) => ({ xp: e.DB.db.prepare("SELECT COUNT(*) AS n FROM xp WHERE kid = ?").get(k).n, ozet: e.DB.db.prepare("SELECT COUNT(*) AS n FROM ozet WHERE kid = ?").get(k).n,
  uye: e.DB.db.prepare("SELECT COUNT(*) AS n FROM lig_uye WHERE kid = ?").get(k).n, sahip: (e.DB.db.prepare("SELECT sahip FROM lig WHERE id = ?").get("lig-" + tag) || {}).sahip });
test("6) ana batch başarısız olursa SOSYAL veri de silinmez (lig sahipliği devredilmez), hesap kalır", async () => {
  const e = env(), a = await girisYap(e, "s1@ornek.com"); await girisYap(e, "s2@ornek.com"); pushTablo(e);
  const k = kidOf(e, "s1@ornek.com"), k2 = kidOf(e, "s2@ornek.com"); await sosyalKur(e, k, k2, "s6"); abone(e, k, "https://push.example/s6");
  e.DB.db.exec("CREATE TRIGGER push_silme_engel2 BEFORE DELETE ON push BEGIN SELECT RAISE(ABORT, 'push silinemedi'); END");
  const r = await istek(e, "sil", { m: "POST", cookie: a.cookie });
  assert.equal(r.status, 500);
  assert.deepEqual(sosyalSay(e, k, "s6"), { xp: 1, ozet: 1, uye: 1, sahip: k }, "sosyal veri ve lig sahipliği olduğu gibi kalmalı");
  assert.equal(sayi(e, "kullanici", k), 1);
  e.DB.db.exec("DROP TRIGGER push_silme_engel2");
  const r2 = await istek(e, "sil", { m: "POST", cookie: a.cookie });
  assert.equal(r2.status, 200);
  assert.deepEqual(sosyalSay(e, k, "s6"), { xp: 0, ozet: 0, uye: 0, sahip: k2 }, "başarıda sosyal veri silinir, lig diğer üyeye devredilir");
});
test("7) sosyal hazırlık (okuma) başarısız olursa hiçbir şey silinmeden 500 döner", async () => {
  const e = env(), a = await girisYap(e, "s3@ornek.com"); const k = kidOf(e, "s3@ornek.com"); await sosyalSema(e);
  e.DB.db.prepare("INSERT INTO xp (kid, hafta, xp) VALUES (?, '2026-W49', 5)").run(k);
  const o = e.DB.prepare; e.DB.prepare = sql => { if (/FROM lig WHERE sahip/.test(sql)) throw new Error("okuma hatası"); return o(sql); };
  const r = await istek(e, "sil", { m: "POST", cookie: a.cookie }); e.DB.prepare = o;
  assert.equal(r.status, 500); assert.equal(sayi(e, "kullanici", k), 1); assert.equal(e.DB.db.prepare("SELECT COUNT(*) AS n FROM xp WHERE kid = ?").get(k).n, 1);
});
