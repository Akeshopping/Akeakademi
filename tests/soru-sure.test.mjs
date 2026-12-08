// Deneme süresi sunucuda: sure (dk) exam oturumuyla saklanır, oturum yanıtında ve /devam'da döner.
// Sütun yokken (migration uygulanmamış) hiçbir şey bozulmaz. Çalıştırma: node --import ./tests/yardim/ag-kapali.mjs --test tests/soru-sure.test.mjs
import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs";
import { kur, tohumla } from "./yardim/soru-v2.mjs";

const T = await kur(); const { DB, api, giris, yeniIstek } = T;
await T.hazirla(); tohumla(DB, 80, { onek: "m", s: "mat", konular: ["K1", "K2"], zorluklar: [1, 2, 3] });
let e = 0; const eposta = () => `sure${++e}@ornek.com`;
const deneme = (ck, ek = {}) => api("oturum", { cookie: ck, govde: { istek: yeniIstek(), mod: "exam", adet: 4, ders: "mat", ...ek } });

test("1) SÜTUN YOK (migration uygulanmamış): sure verilen deneme yine açılır, hata yok, sure dönmez", async () => {
  const { cookie } = await giris(eposta());
  const o = await deneme(cookie, { sure: 40 }); assert.equal(o.s, 200);
  const d = await api("devam", { cookie, govde: { oturum: o.j.oturum } });
  assert.equal(d.s, 200); assert.equal(d.j.sure, undefined);
});

test("2) migration SONRASI: sure saklanır, oturum yanıtında ve /devam'da aynen döner", async () => {
  DB.db.exec(fs.readFileSync(new URL("../migrations/0004_soru_oturum_sure.sql", import.meta.url), "utf8"));
  const { cookie } = await giris(eposta());
  const o = await deneme(cookie, { sure: 40 }); assert.equal(o.s, 200); assert.equal(o.j.sure, 40);
  const d = await api("devam", { cookie, govde: { oturum: o.j.oturum } });
  assert.equal(d.j.sure, 40);
});

test("3) aynı istek tekrarında süre değişmez (idempotent); süresiz deneme 0", async () => {
  const { cookie } = await giris(eposta()); const istek = yeniIstek();
  const a = await api("oturum", { cookie, govde: { istek, mod: "exam", adet: 4, ders: "mat", sure: 25 } });
  const b = await api("oturum", { cookie, govde: { istek, mod: "exam", adet: 4, ders: "mat", sure: 25 } });
  assert.equal(a.j.oturum, b.j.oturum); assert.equal(b.j.sure, 25);
  const diger = await giris(eposta());   // ücretsiz günlük deneme hakkı hesap başına: süresiz deneme ayrı hesapta
  const z = await deneme(diger.cookie, { sure: 0 }); assert.equal(z.s, 200); assert.equal(z.j.sure, 0);
});

test("4) doğrulama: sure yalnız exam, 0..360 tamsayı; pratikte ve geçersizde 400", async () => {
  const { cookie } = await giris(eposta());
  for (const s of [-1, 361, 1.5, "40", null]) { if (s === null) continue; const r = await deneme(cookie, { sure: s }); assert.equal(r.s, 400, "sure=" + JSON.stringify(s)); }
  const p = await api("oturum", { cookie, govde: { istek: yeniIstek(), mod: "practice", adet: 4, ders: "mat", sure: 30 } });
  assert.equal(p.s, 400);
});

test("5) sure verilmeyen eski istemci: oturum açılır, sure alanı yok/null (geriye uyumlu)", async () => {
  const { cookie } = await giris(eposta());
  const o = await deneme(cookie); assert.equal(o.s, 200); assert.ok(o.j.sure == null);
});

test("6) başka hesap süreyi göremez (devam başkasının oturumuna 404)", async () => {
  const a = await giris(eposta()), b = await giris(eposta());
  const o = await deneme(a.cookie, { sure: 30 });
  const r = await api("devam", { cookie: b.cookie, govde: { oturum: o.j.oturum } }); assert.equal(r.s, 404);
});
