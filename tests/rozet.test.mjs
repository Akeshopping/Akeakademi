// Rozetler: site kuralı = sunucu kuralı (ortak örnekler) ve POST /api/soru/rozet · GERÇEK sunucu koduyla (node:sqlite)
process.env.TZ = "Europe/Istanbul";
import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs";
import { siteIslev } from "./yardim/site-islev.mjs"; import { rozetBaglami, kazanilan, KURAL } from "../lib/rozet.js"; import { kur } from "./yardim/soru-v2.mjs";
const O = JSON.parse(fs.readFileSync(new URL("./ortak/rozet.json", import.meta.url), "utf8")), SIMDI = Date.parse(O.simdi), duz = x => JSON.parse(JSON.stringify(x));
const defter = n => Object.fromEntries(Array.from({ length: n }, (_, i) => ["y" + i, { learned: true }]));
test("rozet listesi siteyle aynı; canlı deneme rozetleri sunucuda verilmez", () => { const R = duz(siteIslev(["ROZET"]).ROZET.map(r => ({ id: r.id, ad: r.n, simge: r.s, metin: r.t, ozel: !!r.ozel }))); assert.deepEqual(O.liste, R); assert.deepEqual(Object.keys(KURAL).sort(), R.filter(r => !r.ozel).map(r => r.id).sort()); });
test("aynı çalışmada site ve sunucu aynı rozetleri verir", () => { for (const o of O.ornek) {
  const S = { daily: o.daily, exams: o.exams || [], mistakes: defter(o.ogrenilen || 0) }, f = siteIslev(["pct", "dayKey", "haftaYerel", "streakInfo", "streak", "totals", "ROZET", "rozetCtx"], { S, hataValues: () => Object.values(S.mistakes) }, SIMDI), c = f.rozetCtx();
  assert.deepEqual(duz(f.ROZET.filter(r => !r.ozel && r.ok(c)).map(r => r.id)), o.b.slice().sort((a, b) => O.liste.findIndex(x => x.id === a) - O.liste.findIndex(x => x.id === b)), "site: " + o.ad);
  assert.deepEqual(kazanilan(rozetBaglami({ daily: o.daily }, { exams: o.exams || [] }, { mistakes: S.mistakes }, SIMDI, 180)).sort(), o.b.slice().sort(), "sunucu: " + o.ad); } });

const T = await kur(); const { giris, api, DB } = T; await T.hazirla();
const kullanici = async e => { const g = await giris(e); return { cookie: g.cookie, kid: g.kid }; };
const koy = (kid, alan, belge, u) => DB.prepare("INSERT INTO veri (kid, alan, json, u) VALUES (?, ?, ?, ?) ON CONFLICT (kid, alan) DO UPDATE SET json = excluded.json, u = excluded.u").bind(kid, alan, JSON.stringify(belge), u).run();
const oku = async kid => { const r = await DB.prepare("SELECT json, u FROM veri WHERE kid = ? AND alan = 'stats'").bind(kid).first(); return r && { ...JSON.parse(r.json), $u: r.u }; };
const rozet = (c, govde = { tz: 180 }) => api("rozet", { cookie: c.cookie, govde });
test("uç: kazanılan eklenir, öbür alanlar ve eski rozetin zamanı değişmez, ikinci çağrı yazmaz", async () => {
  const c = await kullanici("rz1@ornek.com"); await koy(c.kid, "stats", { ans: { x: [1] }, para: { c: 1 }, badges: { ilk: 7, tr10: 9 }, daily: { "2026-11-10": { q: 120, c: 60 } }, topic: { "mat|Sayılar": [60, 60, 0] } }, 1000); await koy(c.kid, "exams", { exams: [{ id: "a", kind: "exam" }] }, 5);
  const a = await rozet(c); assert.equal(a.s, 200); assert.deepEqual(a.j.yeni.sort(), ["dn1", "q100"]);
  const s = await oku(c.kid); assert.equal(s.badges.ilk, 7); assert.equal(s.badges.tr10, 9); assert.ok(s.badges.q100 > 1e12); assert.deepEqual([s.ans, s.para, s.topic["mat|Sayılar"], s.daily["2026-11-10"]], [{ x: [1] }, { c: 1 }, [60, 60, 0], { q: 120, c: 60 }]); assert.equal(s._u, s.$u); assert.ok(s.$u > 1000);
  const b = await rozet(c); assert.deepEqual(b.j.yeni, []); assert.equal((await oku(c.kid)).$u, s.$u, "değişiklik yoksa sürüm artmaz");
});
test("uç: rozet geri alınmaz (başarı sonradan düşse de)", async () => {
  const c = await kullanici("rz2@ornek.com"); await koy(c.kid, "stats", { daily: { "2026-11-10": { q: 200, c: 170 } } }, 10); assert.ok((await rozet(c)).j.rozetler.kes);
  const s = await oku(c.kid); s.daily["2026-11-11"] = { q: 200, c: 0 }; await koy(c.kid, "stats", s, s.$u + 1); assert.ok((await rozet(c)).j.rozetler.kes);
});
test("uç: istemci rozet dayatamaz; giriş ister; veri yoksa hiçbir şey yazılmaz; bozuk belge ezilmez", async () => {
  const c = await kullanici("rz3@ornek.com"); for (const g of [{ rozet: "tr10" }, { badges: { tr10: 1 } }, { tz: "180" }, { tz: 9999 }]) assert.equal((await rozet(c, g)).s, 400, JSON.stringify(g));
  assert.equal((await api("rozet", { govde: { tz: 180 } })).s, 401); const y = await rozet(c); assert.deepEqual(y.j.rozetler, {}); assert.equal(await oku(c.kid), null);
  await DB.prepare("INSERT INTO veri (kid, alan, json, u) VALUES (?, 'stats', '{bozuk', 3)").bind(c.kid).run(); assert.equal((await rozet(c)).s, 503); assert.equal((await DB.prepare("SELECT json FROM veri WHERE kid = ? AND alan = 'stats'").bind(c.kid).first()).json, "{bozuk");
});
test("uç: araya başka cihazın yazması girerse o yazma kaybolmaz", async () => {
  const c = await kullanici("rz4@ornek.com"); await koy(c.kid, "stats", { daily: { "2026-11-10": { q: 100, c: 60 } } }, 10);
  await Promise.all([rozet(c), rozet(c), (async () => { const s = await oku(c.kid); s.daily["2026-11-11"] = { q: 5, c: 5 }; delete s.$u; await koy(c.kid, "stats", s, 20); })(), rozet(c)]);
  await rozet(c); const s = await oku(c.kid); assert.ok(s.badges.q100); assert.deepEqual(s.daily["2026-11-11"], { q: 5, c: 5 });
});
