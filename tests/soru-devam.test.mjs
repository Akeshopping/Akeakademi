// Kaldığın yerden devam: açık oturumları listeleme (GET /api/soru/acik) ve aynı oturumu cevaplarıyla yeniden açma (POST /api/soru/devam).
// Yerel SQLite (sentetik); ücretsiz hak ikinci kez DÜŞMEZ, başkasının oturumu görünmez, anahtar yalnız cevaplanmış pratik sorularda gelir.
// Çalıştırma: node --import ./tests/yardim/ag-kapali.mjs --test tests/soru-devam.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { kur, tohumla, sizintiBul } from "./yardim/soru-v2.mjs";

const T = await kur();
const { DB, api, giris, yeniIstek } = T;
await T.hazirla();
tohumla(DB, 60, { onek: "m", s: "mat", konular: ["Fonksiyonlar", "Limit"], zorluklar: [1, 2, 3] });
let e = 0; const eposta = () => `devam${++e}@ornek.com`;
const ac = async (ck, ek = {}) => api("oturum", { cookie: ck, govde: { istek: yeniIstek(), mod: "practice", adet: 4, ders: "mat", ...ek } });
const cevapla = (ck, o, i, secim = 0) => api("cevap", { cookie: ck, govde: { oturum: o.j.oturum, soru: o.j.sorular[i].id, secim } });

test("1) açık oturum listelenir: cevaplanan sayısı, mod, adet; başka alan/anahtar sızmaz", async () => {
  const { cookie } = await giris(eposta());
  const o = await ac(cookie); assert.equal(o.s, 200);
  await cevapla(cookie, o, 0); await cevapla(cookie, o, 1);
  const r = await api("acik", { m: "GET", cookie });
  assert.equal(r.s, 200);
  assert.equal(r.j.oturumlar.length, 1);
  const s = r.j.oturumlar[0];
  assert.equal(s.oturum, o.j.oturum); assert.equal(s.mod, "practice"); assert.equal(s.adet, 4); assert.equal(s.cevaplanan, 2);
  assert.deepEqual(Object.keys(s).sort(), ["adet", "cevaplanan", "mod", "olusturma", "oturum", "sonaErme"]);
  assert.deepEqual(sizintiBul(r.j), []);
  assert.equal(r.h.get("cache-control"), "private, no-store");
});

test("2) devam: aynı sorular, aynı sıra; cevaplanmış pratik sorularda cevap+anahtar+çözüm, cevaplanmamışta HİÇ anahtar yok", async () => {
  const { cookie } = await giris(eposta());
  const o = await ac(cookie);
  const c0 = await cevapla(cookie, o, 0, 1), c2 = await cevapla(cookie, o, 2, 3);
  const r = await api("devam", { cookie, govde: { oturum: o.j.oturum } });
  assert.equal(r.s, 200);
  assert.equal(r.j.oturum, o.j.oturum); assert.equal(r.j.mod, "practice");
  assert.deepEqual(r.j.sorular.map(q => q.id), o.j.sorular.map(q => q.id));
  assert.deepEqual(sizintiBul(r.j.sorular), []);                       // sorular: anahtar/çözüm yok
  assert.deepEqual(r.j.cevaplar.map(c => c.soru), [o.j.sorular[0].id, o.j.sorular[2].id]);
  assert.deepEqual(r.j.cevaplar.map(c => c.secim), [1, 3]);
  assert.deepEqual(r.j.cevaplar[0], { soru: o.j.sorular[0].id, secim: 1, dogru: c0.j.dogru, a: c0.j.a, x: c0.j.x });
  assert.equal(r.j.cevaplar[1].a, c2.j.a);
  const gizli = new Set([o.j.sorular[1].id, o.j.sorular[3].id]);
  assert.ok(!r.j.cevaplar.some(c => gizli.has(c.soru)));                // cevaplanmamış sorunun anahtarı gelmez
});

test("3) devam ücretsiz hakkı İKİNCİ kez düşürmez (pratik: hak oturum açılırken ayrılmıştı)", async () => {
  const { cookie } = await giris(eposta());
  const o = await ac(cookie, { adet: 5 });
  const once = o.j.kota.kalan;
  for (let i = 0; i < 3; i++) { const r = await api("devam", { cookie, govde: { oturum: o.j.oturum } }); assert.equal(r.s, 200); assert.equal(r.j.kota.kalan, once); }
  const yeni = await ac(cookie, { adet: 1 });                           // gerçekten yeni oturum yalnız 1 düşer
  assert.equal(yeni.j.kota.kalan, once - 1);
  const l = await api("acik", { m: "GET", cookie }); assert.equal(l.j.oturumlar.length, 2);
});

test("4) sınav oturumu: devamda yalnız seçim gelir (anahtar, doğru/yanlış, çözüm YOK)", async () => {
  const { cookie } = await giris(eposta());
  const o = await api("oturum", { cookie, govde: { istek: yeniIstek(), mod: "exam", adet: 5, ders: "mat" } }); assert.equal(o.s, 200);
  await cevapla(cookie, o, 0, 2); await cevapla(cookie, o, 4, 4);
  const r = await api("devam", { cookie, govde: { oturum: o.j.oturum } });
  assert.equal(r.s, 200); assert.equal(r.j.mod, "exam");
  assert.deepEqual(r.j.cevaplar, [{ soru: o.j.sorular[0].id, secim: 2 }, { soru: o.j.sorular[4].id, secim: 4 }]);
  assert.deepEqual(sizintiBul(r.j), []);
  assert.ok(Number.isFinite(r.j.sonaErme));
  // süre hesabı cihaz saatine bağlı kalmasın: sunucu "şimdi" ve oturumun açılış zamanını verir
  assert.ok(Math.abs(r.j.simdi - Date.now()) < 5000);
  assert.ok(r.j.olusturma <= r.j.simdi && r.j.simdi - r.j.olusturma < 60000);
});

test("5) başkasının oturumu: acik'ta görünmez, devam 404 (varlığı sızmaz)", async () => {
  const a = await giris(eposta()), b = await giris(eposta());
  const o = await ac(a.cookie);
  const l = await api("acik", { m: "GET", cookie: b.cookie }); assert.equal(l.s, 200); assert.deepEqual(l.j.oturumlar, []);
  const r = await api("devam", { cookie: b.cookie, govde: { oturum: o.j.oturum } });
  assert.equal(r.s, 404);
  const yok = await api("devam", { cookie: b.cookie, govde: { oturum: "a".repeat(48) } });
  assert.equal(yok.s, 404); assert.equal(yok.t, r.t);                   // var olmayan ve başkasınınki aynı yanıt
});

test("6) biten ve süresi dolan oturum listelenmez; devam 409 oturum_bitti / 410 sure_doldu", async () => {
  const { cookie } = await giris(eposta());
  const biten = await ac(cookie, { adet: 2 }); await cevapla(cookie, biten, 0);
  assert.equal((await api("bitir", { cookie, govde: { oturum: biten.j.oturum } })).s, 200);
  const dolan = await ac(cookie, { adet: 2 });
  DB.db.prepare("UPDATE soru_oturum SET sona_erme = ? WHERE id = ?").run(Date.now() - 1000, dolan.j.oturum);
  const l = await api("acik", { m: "GET", cookie }); assert.deepEqual(l.j.oturumlar, []);
  const r1 = await api("devam", { cookie, govde: { oturum: biten.j.oturum } }); assert.equal(r1.s, 409); assert.equal(r1.j.error, "oturum_bitti");
  const r2 = await api("devam", { cookie, govde: { oturum: dolan.j.oturum } }); assert.equal(r2.s, 410); assert.equal(r2.j.error, "sure_doldu");
});

test("7) oturumsuz 401; yöntem 405; bilinmeyen alan 400; bayrak kapalıyken 404", async () => {
  assert.equal((await api("acik", { m: "GET" })).s, 401);
  assert.equal((await api("devam", { govde: { oturum: "a".repeat(48) } })).s, 401);
  const { cookie } = await giris(eposta());
  assert.equal((await api("acik", { m: "POST", cookie, govde: {} })).s, 405);
  assert.equal((await api("devam", { m: "GET", cookie })).s, 405);
  const o = await ac(cookie);
  assert.equal((await api("devam", { cookie, govde: { oturum: o.j.oturum, kid: "x" } })).s, 400);
  const K = await kur({ bayrak: null });
  assert.equal((await K.api("acik", { m: "GET" })).s, 404);
  assert.equal((await K.api("devam", { govde: {} })).s, 404);
});

test("8) devam çağrısı oturumu ya da kotayı DEĞİŞTİRMEZ (salt okuma)", async () => {
  const { cookie, kid } = await giris(eposta());
  const o = await ac(cookie);
  await cevapla(cookie, o, 1);
  const foto = () => JSON.stringify([DB.db.prepare("SELECT * FROM soru_oturum WHERE kid = ?").all(kid), DB.db.prepare("SELECT * FROM soru_oturum_soru WHERE oturum = ?").all(o.j.oturum)]);
  const once = foto();
  await api("devam", { cookie, govde: { oturum: o.j.oturum } }); await api("acik", { m: "GET", cookie });
  assert.equal(foto(), once);
});
