// Ana sayfadan açılan karışık testin sunucu tarafı, GERÇEK soru API koduyla: hak onaydan sonra bir kez düşer, çift istek tek oturumdur, hak bitince 402,
// yarım test açık kalır ve sürdürmek hak düşürmez. Uygulama: mobile/test/karisik_test_test.dart. Çalıştırma: node --test tests/karisik-test-oturumu.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { kur, tohumla } from "./yardim/soru-v2.mjs";

const T = await kur(); await T.hazirla();
tohumla(T.DB, 40, { onek: "m", s: "mat", konular: ["Limit"], zorluklar: [2] });
tohumla(T.DB, 40, { onek: "t", s: "turkce", konular: ["Deyimler"], zorluklar: [1] });
let n = 0; const ogr = async () => (await T.giris(`karisik${++n}@ornek.com`)).cookie;
const ac = (ck, istek = T.yeniIstek(), adet = 20) => T.api("oturum", { cookie: ck, govde: { istek, mod: "practice", adet } });
const acik = async ck => (await T.api("acik", { m: "GET", cookie: ck })).j.oturumlar;

test("20 soruluk karışık test: birden çok dersten gelir, hak soru sayısı kadar bir kez düşer, sonraki test 402", async () => {
  const ck = await ogr(), a = await ac(ck);
  assert.equal(a.s, 200); assert.equal(a.j.sorular.length, 20); assert.equal(a.j.kota.kalan, a.j.kota.limit - 20);
  assert.equal(new Set(a.j.sorular.map(q => q.s)).size, 2);
  const b = await ac(ck); assert.equal(b.s, 402); assert.equal(b.j.error, "limit"); assert.equal(b.j.kota.kalan, 0);
  assert.equal((await acik(ck)).length, 1, "402 yeni oturum bırakmaz");
});
test("hak 20'den azsa test kalan hakka kısalır", async () => {
  const ck = await ogr(); await ac(ck, undefined, 13);
  const r = await ac(ck); assert.equal(r.j.sorular.length, r.j.kota.limit - 13); assert.equal(r.j.kota.kalan, 0);
});
test("çift dokunuş: aynı istek kimliği eşzamanlı iki kez gelirse tek oturum, tek hak", async () => {
  const ck = await ogr(), istek = T.yeniIstek(), [a, b] = await Promise.all([ac(ck, istek, 5), ac(ck, istek, 5)]);
  assert.deepEqual([a.s, b.s], [200, 200]); assert.equal(a.j.oturum, b.j.oturum);
  assert.equal((await acik(ck)).length, 1); assert.equal(a.j.kota.kalan, a.j.kota.limit - 5); assert.equal(b.j.kota.kalan, a.j.kota.kalan);
});
test("yarım test: listeye bakmak ve sürdürmek hak düşürmez; yenisi açılınca eskisi cevabıyla durur", async () => {
  const ck = await ogr(), a = await ac(ck, undefined, 5), q = a.j.sorular[0].id;
  assert.equal((await T.api("cevap", { cookie: ck, govde: { oturum: a.j.oturum, soru: q, secim: 1 } })).s, 200);
  assert.deepEqual((await acik(ck)).map(o => [o.oturum, o.cevaplanan, o.adet]), [[a.j.oturum, 1, 5]]);
  const d = await T.api("devam", { cookie: ck, govde: { oturum: a.j.oturum } });
  assert.equal(d.s, 200); assert.equal(d.j.kota.kalan, a.j.kota.kalan); assert.equal(d.j.cevaplar.length, 1);
  const y = await ac(ck, undefined, 5); assert.equal(y.j.kota.kalan, a.j.kota.kalan - 5);
  assert.deepEqual((await acik(ck)).map(o => o.oturum).sort(), [a.j.oturum, y.j.oturum].sort());
  assert.equal((await T.api("devam", { cookie: ck, govde: { oturum: a.j.oturum } })).j.cevaplar.length, 1);
});
test("üç açık test varken dördüncüsü açılmaz ve hak düşmez", async () => {
  const ck = await ogr(); let son; for (let i = 0; i < 3; i++) son = await ac(ck, undefined, 2);
  const r = await ac(ck, undefined, 2); assert.equal(r.s, 429); assert.equal(r.j.error, "cok_acik_oturum"); assert.ok(r.j.message);
  const o = (await acik(ck))[0]; assert.equal((await T.api("devam", { cookie: ck, govde: { oturum: o.oturum } })).j.kota.kalan, son.j.kota.kalan);
});
