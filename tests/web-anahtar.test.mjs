// Web soru çözme · cevap anahtarı SUNUCUDA kalır: pratikte yalnız cevaplanan soru için, denemede yalnız bitişten sonra. GERÇEK sunucu kodu + node:sqlite.
// Çalıştırma: node --test tests/web-anahtar.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { kur, tohumla, sizintiBul } from "./yardim/soru-v2.mjs";

const T = await kur(), { giris, api, DB, premiumYap } = T;
await T.hazirla();
tohumla(DB, 60, { onek: "w", s: "mat", konular: ["Sayılar"], zorluklar: [1, 2] });
const dogru = id => DB.db.prepare("SELECT a FROM soru WHERE id = ?").get(id).a;
const yanlis = id => (dogru(id) + 1) % 5;
const idler = n => DB.db.prepare("SELECT id FROM soru ORDER BY id LIMIT ?").all(n).map(r => r.id);
let k = 0; const kul = async (premium) => { const g = await giris(`wa${++k}@ornek.com`); if (premium) premiumYap(g.kid); return g; };
const kayit = (c, calisma, sorular, mod = "practice") => api("web-calisma", { cookie: c.cookie, govde: { calisma, sorular, mod, ...(mod === "exam" ? { surum: 2 } : {}) } });
const gonder = (c, calisma, cevaplar) => api("web-cevap", { cookie: c.cookie, govde: { calisma, cevaplar } });
const bitir = (c, calisma) => api("web-bitir", { cookie: c.cookie, govde: { calisma } });
const COZUM = id => "COZUM-" + id;

test("web-calisma yanıtı anahtar taşımaz (a, x, COZUM yok)", async () => {
  const c = await kul(true), r = await kayit(c, "calisma-anahtar-001", idler(5));
  assert.equal(r.s, 200); assert.deepEqual(sizintiBul(r.j), []); assert.ok(!r.t.includes("COZUM-"));
});

test("PRATİK: cevap öncesi anahtar yok; cevaptan sonra yalnız O soru için doğru/a/x gelir", async () => {
  const c = await kul(true), [s1, s2, s3] = idler(3);
  await kayit(c, "calisma-pratik-0001", [s1, s2, s3]);
  const r = await gonder(c, "calisma-pratik-0001", [{ soru: s1, secim: yanlis(s1) }]);
  assert.equal(r.s, 200); assert.equal(r.j.anahtarlar.length, 1);
  assert.deepEqual(r.j.anahtarlar[0], { soru: s1, secim: yanlis(s1), dogru: false, a: dogru(s1), x: COZUM(s1) });
  assert.ok(!r.t.includes(COZUM(s2)) && !r.t.includes(COZUM(s3)), "cevaplanmamış soruların çözümü sızdı");
  const bos = await bitir(c, "calisma-pratik-0001");   // pratikte bitir: yalnız cevaplanmışlar
  assert.deepEqual(bos.j.anahtarlar.map(x => x.soru), [s1]); assert.ok(!bos.t.includes(COZUM(s2)));
});

test("PRATİK: ilk cevap kilitli; ikinci (farklı) gönderim anahtarı değiştirmez ve ilk seçimi döndürür", async () => {
  const c = await kul(true), [s1] = idler(1);
  await kayit(c, "calisma-kilit-00001", [s1]);
  await gonder(c, "calisma-kilit-00001", [{ soru: s1, secim: yanlis(s1) }]);
  const r = await gonder(c, "calisma-kilit-00001", [{ soru: s1, secim: dogru(s1) }]);
  assert.equal(r.j.kaydedilen, 0); assert.equal(r.j.anahtarlar[0].secim, yanlis(s1)); assert.equal(r.j.anahtarlar[0].dogru, false);
});

test("DENEME: bitene kadar hiçbir yanıtta anahtar yok; şık değiştirilebilir; bitirince tüm anahtarlar + doğruluk sunucuda hesaplanır", async () => {
  const c = await kul(true), [s1, s2, s3] = idler(3);
  const kr = await kayit(c, "calisma-deneme-001", [s1, s2, s3], "exam"); assert.equal(kr.s, 200);
  const g1 = await gonder(c, "calisma-deneme-001", [{ soru: s1, secim: yanlis(s1) }, { soru: s2, secim: dogru(s2) }]);
  assert.deepEqual(g1.j.anahtarlar, []); assert.ok(!g1.t.includes("COZUM-"));
  const g2 = await gonder(c, "calisma-deneme-001", [{ soru: s1, secim: dogru(s1) }]);   // şık değiştirme
  assert.equal(g2.j.kaydedilen, 1); assert.deepEqual(g2.j.anahtarlar, []);
  const son = await bitir(c, "calisma-deneme-001"); assert.equal(son.s, 200); assert.equal(son.j.deneme, true);
  const m = Object.fromEntries(son.j.anahtarlar.map(x => [x.soru, x]));
  assert.equal(Object.keys(m).length, 3);
  assert.equal(m[s1].dogru, true); assert.equal(m[s2].dogru, true); assert.equal(m[s3].dogru, null); assert.equal(m[s3].a, dogru(s3));
  assert.equal(DB.db.prepare("SELECT COUNT(*) n FROM ilerleme_olay WHERE kid = ?").get(c.kid).n, 2, "yalnız cevaplanan 2 soru ilerlemeye işlenir");
  const tekrar = await bitir(c, "calisma-deneme-001"); assert.equal(tekrar.s, 200); assert.equal(tekrar.j.anahtarlar.length, 3);   // idempotent
  assert.equal(DB.db.prepare("SELECT COUNT(*) n FROM ilerleme_olay WHERE kid = ?").get(c.kid).n, 2, "çift sayım yok");
});

test("DENEME: bittikten sonra cevap değişmez (409) ve geç gelen gönderim anahtar çıkarmaz", async () => {
  const c = await kul(true), [s1, s2] = idler(2);
  await kayit(c, "calisma-deneme-002", [s1, s2], "exam");
  await gonder(c, "calisma-deneme-002", [{ soru: s1, secim: yanlis(s1) }]); await bitir(c, "calisma-deneme-002");
  const r = await gonder(c, "calisma-deneme-002", [{ soru: s1, secim: dogru(s1) }, { soru: s2, secim: dogru(s2) }]);
  assert.equal(r.s, 409); assert.ok(!r.t.includes("COZUM-"));
  assert.equal(DB.db.prepare("SELECT secim FROM soru_oturum_soru q JOIN soru_oturum o ON o.id = q.oturum WHERE o.kid = ? AND q.soru_id = ?").get(c.kid, s1).secim, yanlis(s1));
});

test("SAHİPLİK: başka hesap bu çalışmanın cevabını/anahtarını alamaz; kayıt dışı soru anahtarı çekilemez; sahte çalışma 404", async () => {
  const a = await kul(true), b = await kul(true), [s1, s2] = idler(2);
  await kayit(a, "calisma-sahip-0001", [s1], "exam"); await gonder(a, "calisma-sahip-0001", [{ soru: s1, secim: 0 }]);
  for (const f of [() => gonder(b, "calisma-sahip-0001", [{ soru: s1, secim: 0 }]), () => bitir(b, "calisma-sahip-0001"), () => bitir(b, "calisma-hic-yok-0001")]) {
    const r = await f(); assert.equal(r.s, 404); assert.ok(!r.t.includes("COZUM-"));
  }
  await kayit(a, "calisma-sahip-0002", [s1]);
  const r = await gonder(a, "calisma-sahip-0002", [{ soru: s2, secim: 0 }]);   // kayıtta olmayan soru
  assert.equal(r.j.izinsiz, 1); assert.deepEqual(r.j.anahtarlar, []); assert.ok(!r.t.includes(COZUM(s2)));
  assert.equal((await bitir(a, "calisma-sahip-0001")).j.anahtarlar.length, 1);
});

test("ÜCRETSİZ: hak kadar soru izinli; hak dışı sorunun anahtarı hiçbir yoldan alınamaz", async () => {
  const c = await kul(false), tum = idler(60);
  const r = await kayit(c, "calisma-ucretsiz-01", tum);
  assert.equal(r.s, 200); const izinli = r.j.izinli; assert.ok(izinli > 0 && izinli < 60, "ücretsiz hak sınırı uygulanmalı: " + izinli);
  const dis = tum[59], g = await gonder(c, "calisma-ucretsiz-01", [{ soru: dis, secim: 0 }]);
  assert.equal(g.j.izinsiz, 1); assert.ok(!g.t.includes(COZUM(dis)));
});

test("GÜVENLİK: surum göndermeyen (eski/kurcalanmış) istemcinin deneme kaydı da yeni deneme kuralına tabidir (anahtar yok, doğruluk bitişte, şık değişebilir)", async () => {
  const c = await kul(true), [s1] = idler(1);
  const r = await api("web-calisma", { cookie: c.cookie, govde: { calisma: "calisma-eski-000001", sorular: [s1], mod: "exam" } });
  assert.equal(r.s, 200);
  const g = await gonder(c, "calisma-eski-000001", [{ soru: s1, secim: yanlis(s1) }]);
  assert.equal(g.s, 200); assert.equal(g.j.kaydedilen, 1); assert.deepEqual(g.j.anahtarlar, []);
  assert.equal(DB.db.prepare("SELECT dogru FROM soru_oturum_soru q JOIN soru_oturum o ON o.id = q.oturum WHERE o.kid = ?").get(c.kid).dogru, null);
  const k = await gonder(c, "calisma-eski-000001", [{ soru: s1, secim: dogru(s1) }]);
  assert.equal(k.j.kaydedilen, 1); assert.deepEqual(k.j.anahtarlar, []);
});

test("surum yalnız 2 olabilir; bilinmeyen alan hâlâ reddedilir", async () => {
  const c = await kul(true), [s1] = idler(1);
  assert.equal((await api("web-calisma", { cookie: c.cookie, govde: { calisma: "calisma-surum-00001", sorular: [s1], surum: 3 } })).s, 400);
  assert.equal((await api("web-calisma", { cookie: c.cookie, govde: { calisma: "calisma-surum-00002", sorular: [s1], baska: 1 } })).s, 400);
});
