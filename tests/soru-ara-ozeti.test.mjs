// Ortak arama sözleşmesi: POST /api/soru/ara-ozet · çalıştırma: node --test tests/soru-ara-ozeti.test.mjs
// Sözleşme: oturum AÇMAZ, hak AYIRMAZ, yazmaz; yalnız sayı döner; soru kimliği/metin/cevap yok; oturumun çekebileceği havuzla aynı sayı.
import test from "node:test";
import assert from "node:assert/strict";
import { kur, tohumla, sizintiBul } from "./yardim/soru-v2.mjs";

const T = await kur();
await T.hazirla();
tohumla(T.DB, 30, { onek: "k", s: "kimya", konular: ["Asitler", "Mol Kavramı"], zorluklar: [1, 2] });
tohumla(T.DB, 12, { onek: "f", s: "fizik", konular: ["Kuvvet"], zorluklar: [2] });
T.DB.db.exec("UPDATE soru SET govde = json_set(govde, '$.q', 'Mol kavramı ile ilgili soru k-3') WHERE id = 'k-3'");
T.DB.db.exec("UPDATE soru SET govde = json_set(govde, '$.p', 'Okuma parçası: asal sayılar') WHERE id = 'f-1'");
T.DB.db.exec("UPDATE soru SET durum = 'karantina' WHERE id = 'k-5'");   // havuz dışı: sayılmaz
{ const w = await T.giris("isin@ornek.com"); await T.api("ozet", { m: "GET", cookie: w.cookie }); }   // şema tembel kurulur
const say = () => T.DB.db.prepare("SELECT COUNT(*) c FROM soru_oturum").get().c;
const ozet = (ck, g) => T.api("ara-ozet", { cookie: ck, govde: g });
let n = 0; const kisi = async () => T.giris(`ara${++n}@ornek.com`);

test("1) ücretsiz hesap sayı alır; oturum ve hak oluşmaz; yanıtta kimlik/metin/cevap yok", async () => {
  const k = await kisi(), once = say();
  const r = await ozet(k.cookie, { ara: "mol kavramı" });
  assert.equal(r.s, 200); assert.equal(r.j.havuz, "sunucu");
  assert.ok(r.j.eslesen >= 1);
  assert.deepEqual(Object.keys(r.j).sort(), ["dersler", "eslesen", "genisEslesen", "havuz"]);
  assert.deepEqual(sizintiBul(r.j), []);
  assert.ok(!JSON.stringify(r.j).includes("k-3") && !JSON.stringify(r.j).includes("COZUM"));
  assert.equal(say(), once, "oturum açılmadı");
  const kota = await T.api("ozet", { m: "GET", cookie: k.cookie });
  assert.equal(kota.s, 200);
});

test("2) sayı, oturumun gerçekten çekebileceği havuzla aynı (ara + ders + zorluk)", async () => {
  const k = await kisi(); T.premiumYap(k.kid);
  for (const g of [{ ara: "soru", ders: "kimya" }, { ara: "Mol kavramı" }, { ara: "soru", ders: "kimya", zorluk: 2 }, { ara: "soru", konu: "Asitler" }]) {
    const o = await ozet(k.cookie, g);
    const s = await T.api("oturum", { cookie: k.cookie, govde: { istek: T.yeniIstek(), mod: "practice", adet: 50, ...g } });
    assert.equal(s.s, 200, JSON.stringify(g));
    assert.equal(o.j.eslesen, s.j.sorular.length, JSON.stringify(g));
    T.DB.db.prepare("UPDATE soru_oturum SET durum = 'bitti' WHERE id = ?").run(s.j.oturum);
  }
});

test("3) arama q/p/konu adında yapılır; seçenekler, çözüm (x), cevap (a), JSON anahtarları ARANMAZ → cevap anahtarı sızdırılamaz", async () => {
  const k = await kisi();
  assert.equal((await ozet(k.cookie, { ara: "Okuma parçası" })).j.eslesen, 1);             // paragraf
  assert.ok((await ozet(k.cookie, { ara: "Mol Kavramı" })).j.eslesen === 14);               // konu adı (web ile aynı)
  for (const kotu of ["secenek-k-1", "COZUM-k-1", "cozum", '":"', '"q"', "{{", "govde"]) assert.equal((await ozet(k.cookie, { ara: kotu })).j.eslesen, 0, kotu);
});

test("4) karantina/uygun olmayan soru sayılmaz; bildirdiğin soru sayılmaz (oturumla aynı)", async () => {
  const k = await kisi();
  const once = (await ozet(k.cookie, { ara: "k-5" })).j.eslesen; assert.equal(once, 0);       // karantina
  const a = (await ozet(k.cookie, { ara: "k-3" })).j.eslesen; assert.equal(a, 1);
  T.DB.db.prepare("INSERT INTO soru_rapor (kid, soru_id, neden, tarih) VALUES (?, 'k-3', 'x', 0)").run(k.kid);
  assert.equal((await ozet(k.cookie, { ara: "k-3" })).j.eslesen, 0);
});

test("5) doğrulama: bilinmeyen alan, kısa/uzun/yanlış tip ara → 400; GET 405; giriş yok 401; bayrak kapalı 404 ve DB'ye dokunulmaz", async () => {
  const k = await kisi();
  for (const g of [{}, { ara: "a" }, { ara: "x".repeat(61) }, { ara: 5 }, { ara: "mol", idler: [1] }, { ara: "mol", ders: "yok" }, { ara: "mol", zorluk: 9 }]) assert.equal((await ozet(k.cookie, g)).s, 400, JSON.stringify(g));
  assert.equal((await T.api("ara-ozet", { m: "GET", cookie: k.cookie })).s, 405);
  assert.equal((await ozet(undefined, { ara: "mol" })).s, 401);
  const K = await kur({ bayrak: null }); const once = K.DB.sayac.prepare;
  assert.equal((await K.api("ara-ozet", { govde: { ara: "mol" } })).s, 404);
  assert.equal(K.DB.sayac.prepare, once);
});

test("6) yazarken arama: art arda çağrılar hiçbir tabloya yazmaz (oturum, kota, cevap)", async () => {
  const k = await kisi();
  const tablolar = ["soru_oturum", "soru_oturum_soru", "ilerleme_olay"];
  const topla = () => tablolar.map(t => T.DB.db.prepare(`SELECT COUNT(*) c FROM ${t}`).get().c).join(",");
  const once = topla();
  for (const a of ["as", "asa", "asal", "asal s"]) await ozet(k.cookie, { ara: a });
  assert.equal(topla(), once);
});
test("ana sayı KATI Türkçe, geniş sayı AYRI: ısı ≠ isi; genisEslesen her ikisini kapsar; kimlik/metin yok", async () => {
  const k = await T.giris("genis-say@ornek.com");
  T.DB.db.prepare("INSERT INTO soru (id, s, t, d, json, durum, tarih, karar, kaynak, rk, h, govde, a, x, kopya_of) VALUES (?, 'mat', 'K', 1, NULL, 'banka', 0, 0, 'gomulu', 1, ?, ?, 0, 'x', NULL)")
    .run("gn-1", "h-gn-1", JSON.stringify({ q: "ısı ve sıcaklık sınavı", o: ["a", "b", "c", "d", "e"] }));
  T.DB.db.prepare("INSERT INTO soru (id, s, t, d, json, durum, tarih, karar, kaynak, rk, h, govde, a, x, kopya_of) VALUES (?, 'mat', 'K', 1, NULL, 'banka', 0, 0, 'gomulu', 2, ?, ?, 0, 'x', NULL)")
    .run("gn-2", "h-gn-2", JSON.stringify({ q: "isi kelimesi burada", o: ["a", "b", "c", "d", "e"] }));
  const a = await T.api("ara-ozet", { cookie: k.cookie, govde: { ara: "ısı" } }), b = await T.api("ara-ozet", { cookie: k.cookie, govde: { ara: "isi" } });
  assert.equal(a.s, 200); assert.ok(a.j.eslesen >= 1 && b.j.eslesen >= 1);
  assert.ok(a.j.genisEslesen >= a.j.eslesen + 1, "geniş sayı ana sayıdan fazla (isi satırı da girer)"); assert.equal(a.j.genisEslesen, b.j.genisEslesen);
  assert.deepEqual(Object.keys(a.j).sort(), ["dersler", "eslesen", "genisEslesen", "havuz"]);
});
