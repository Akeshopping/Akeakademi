// Mobil uygulamanın sunucu uçları, canlıda okunan şema + yayının iki geçişi (#143, #145) uygulanmış veritabanında çalışır; AYRI bir D1 geçişi gerekmez.
// Karışık test, yanlışı yeniden çözme, benzer soru, deftere yazma, rozet ve bildirim bu şemada denenir; sonradan eklenen tablo yalnız Net Kurtarma'nın kendi tablolarıdır.
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import { kur, tohumla, sizintiBul } from "./yardim/soru-v2.mjs"; import { KARISIK } from "../lib/soru-api.js";
const oku = f => readFileSync(new URL("../" + f, import.meta.url), "utf8");
const T = await kur(), db = T.DB.db; for (const f of ["tests/yayin/canli-sema.sql", "migrations/guvenlik-2027-01/2-gecis.sql", "migrations/anahtar-2027-01/2-gecis.sql"]) db.exec(oku(f));
const sema = () => db.prepare("SELECT type || ' ' || name AS n FROM sqlite_master WHERE sql IS NOT NULL ORDER BY 1").all().map(x => x.n), once = sema();
for (const s of new Set(Object.values(KARISIK).flat().map(x => x[0]))) tohumla(T.DB, 20, { onek: "g-" + s, s, konular: ["K"], zorluklar: [2] });
const ac = (c, ek) => T.api("oturum", { cookie: c, govde: { istek: T.yeniIstek(), mod: "practice", adet: 20, ...ek } });

test("karışık test → yanlış → defter → yeniden çözme → benzer soru → rozet → bildirim, tek hesapta", async () => {
  const { cookie: c, kid } = await T.giris("gecis@ornek.com"); T.premiumYap(kid);
  const o = await ac(c, { karisik: "SAY" }); assert.equal(o.s, 200, o.t); assert.equal(o.j.sorular.length, 20); assert.deepEqual(sizintiBul(o.j), []);
  const q = o.j.sorular[0], a = db.prepare("SELECT a FROM soru WHERE id = ?").get(q.id).a;
  const r = await T.api("cevap", { cookie: c, govde: { oturum: o.j.oturum, soru: q.id, secim: (a + 1) % 5 } }); assert.equal(r.s, 200); assert.equal(r.j.dogru, false); assert.equal(r.j.a, a);
  assert.equal((await T.api("ilerleme", { cookie: c, govde: { oturum: o.j.oturum, tz: 180 } })).s, 200);
  const defter = JSON.parse(db.prepare("SELECT json FROM veri WHERE kid = ? AND alan = 'mistakes'").get(kid).json).mistakes; assert.deepEqual(Object.keys(defter), [q.id]);
  const t = await ac(c, { tekrar: [q.id] }); assert.equal(t.s, 200, t.t); assert.deepEqual(t.j.sorular.map(x => x.id), [q.id]);
  const b = await ac(c, { adet: 5, ders: q.s, konu: q.t, haric: [q.id] }); assert.equal(b.s, 200, b.t); assert.ok(!b.j.sorular.some(x => x.id === q.id));
  assert.ok((await T.api("rozet", { cookie: c, govde: { tz: 180 } })).j.yeni.includes("ilk"));
  assert.equal((await T.api("rapor", { cookie: c, govde: { soru: q.id, neden: "cevap" } })).s, 200);
  const z = await T.api("ozet", { m: "GET", cookie: c }); assert.equal(z.j.bildirilen[q.s], 1);
  const d = await T.giris("gecis2@ornek.com"); assert.deepEqual((await T.api("ozet", { m: "GET", cookie: d.cookie })).j.bildirilen, {}, "bildirim sayısı başka hesaba görünmez");
});
test("şema: ek geçiş gerekmez", () => assert.deepEqual(sema().filter(x => !once.includes(x) && !/net_kurtarma/.test(x)), []));
