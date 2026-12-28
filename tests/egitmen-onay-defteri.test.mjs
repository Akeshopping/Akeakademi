// Belgelenmiş eğitmen onayı · GERÇEK sunucu kodu + node:sqlite, SENTETİK veri. Kural: etiket yetmez; soru yalnız incelenen içeriğe verilmiş kayıtlı eğitmen kabulüyle açılır.
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import { kur, tohumla, yonetimIstek, sizintiBul } from "./yardim/soru-v2.mjs";
import { ONAY_SQL } from "../lib/soru-onay-sema.js";
import { surumOf } from "../lib/soru-onay.js";
import { onRequest as sorularUcu } from "../functions/api/sorular.js";

const T = await kur({ ekEnv: { AKE_YONETICI: "yon@ornek.com" } }), db = T.DB.db; await T.hazirla();
tohumla(T.DB, 8, { onek: "od", s: "mat", konular: ["Kümeler"], belge: false }); tohumla(T.DB, 2, { onek: "odt", s: "turkce", konular: ["Sözcük"], belge: false }); tohumla(T.DB, 1, { onek: "odb", s: "mat", durum: "banka", belge: false });
const yon = await T.giris("yon@ornek.com"), Y = (yol, govde) => yonetimIstek(T, yol, { m: govde ? "POST" : "GET", govde, cookie: yon.cookie });
const acik = async () => (await (await sorularUcu({ request: new Request("https://akeakademi.com/api/sorular"), env: T.env })).json()).izinli.sort();
const paket = async s => (await Y("onay-paketi")).j.sorular.filter(q => !s || q.s === s);
const dosya = (kararlar, ek = {}) => ({ egitmen: "Sentetik Eğitmen", brans: "Matematik", beyan: true, kararlar, ...ek }), k = (soru, karar = "kabul", ek = {}) => ({ soru, karar, inceleme: "2026-12-28", aciklama: karar === "kabul" ? "" : "Şıklardan ikisi doğru.", ...ek });
const onay = id => db.prepare("SELECT onay FROM soru WHERE id = ?").get(id).onay;

test("1) 'onayli' etiketi tek başına yetmez: belge yoksa liste boş, durum sayıları ayrı", async () => {
  assert.deepEqual(await acik(), []);
  const d = await Y("onay-durumu"); assert.equal(d.s, 200, d.t); assert.deepEqual([d.j.isaretli, d.j.belgeli, d.j.bekleyen], [10, 0, 10]);
  assert.deepEqual(d.j.dersler.map(x => [x.s, x.isaretli, x.belgeli, x.bekleyen]), [["mat", 8, 0, 8], ["turkce", 2, 0, 2]]);
  const u = await T.giris("ogr@ornek.com"); T.premiumYap(u.kid); assert.equal((await T.api("oturum", { cookie: u.cookie, govde: { istek: T.yeniIstek(), mod: "practice", adet: 5, ders: "mat" } })).j.error, "banka_yok");
});
test("2) eğitmen kararı kaydedilince yalnız kabul edilen soru açılır; defter kimlik, sürüm, tarih ve kayıt numarasını eşler", async () => {
  const [a, b, c] = await paket("mat"), r = await Y("egitmen-karari", dosya([k(a), k(b, "duzelt"), k(c, "red")])); assert.equal(r.s, 200, r.t); assert.deepEqual(r.j, { ok: true, yazilan: 3, hatalar: [] });
  assert.deepEqual(await acik(), [a.id]);
  const D = (await Y("onay-defteri")).j.sorular, s = D.find(x => x.id === a.id); assert.equal(D.length, 10); assert.equal(s.durum, "belgeli"); assert.equal(s.surum, await surumOf(a)); assert.equal(s.inceleme, "2026-12-28"); assert.equal(s.egitmen, "Sentetik Eğitmen"); assert.match(s.kayit, /^eo-/);
  assert.equal(D.find(x => x.id === b.id).durum, "duzelt"); assert.equal(D.find(x => x.id === c.id).durum, "red"); assert.equal(D.filter(x => x.durum === "kayit_yok" && !x.kayit && !x.inceleme).length, 7);
  assert.ok(!(await paket()).some(q => [a.id, b.id, c.id].includes(q.id)), "kararı verilen soru kuyruktan çıkar");
  assert.deepEqual(sizintiBul(D), [], "defter cevap taşımaz");
});
test("3) içerik değişirse onay kendiliğinden düşer, soru kuyruğa döner; aynı içeriğe dönmek de onayı geri getirmez", async () => {
  const [a] = await paket("mat"); await Y("egitmen-karari", dosya([k(a)])); assert.ok((await acik()).includes(a.id));
  for (const [sut, v] of [["x", "başka çözüm"], ["a", (a.a + 1) % 5], ["t", "Başka konu"], ["d", a.d % 3 + 1]]) {
    const eski = db.prepare(`SELECT ${sut} AS v FROM soru WHERE id = ?`).get(a.id).v; db.prepare(`UPDATE soru SET ${sut} = ? WHERE id = ?`).run(v, a.id); assert.equal(onay(a.id), null, sut); assert.ok(!(await acik()).includes(a.id)); assert.ok((await paket()).some(q => q.id === a.id));
    db.prepare(`UPDATE soru SET ${sut} = ? WHERE id = ?`).run(eski, a.id); assert.equal(onay(a.id), null); await Y("egitmen-karari", dosya([k(a)])); assert.ok(onay(a.id));
  }
  assert.equal((await Y("onay-defteri")).j.sorular.find(x => x.id === a.id).durum, "belgeli");
});
test("4) incelenen içerik bankadakinden farklıysa karar işlenmez; öbürleri işlenir ve neden bildirilir", async () => {
  const [a, b] = await paket("mat"), r = await Y("egitmen-karari", dosya([k({ ...a, q: a.q + "!" }), k(b), k({ ...b, id: "yok-1" })]));
  assert.equal(r.j.yazilan, 1); assert.deepEqual(r.j.hatalar.map(h => [h.id, h.neden]), [[a.id, "icerik_degismis"], ["yok-1", "bankada_yok"]]); assert.equal(onay(a.id), null); assert.ok(onay(b.id));
});
test("5) eksik kimlik, beyan, tarih ya da gerekçe ile karar yazılmaz; öğrenci bu uçlara ulaşamaz", async () => {
  const [a] = await paket(), n = () => db.prepare("SELECT COUNT(*) AS n FROM soru_onay").get().n, once = n();
  for (const ek of [{ egitmen: " " }, { brans: "" }, { beyan: false }, { beyan: "true" }, { kararlar: [] }]) assert.equal((await Y("egitmen-karari", dosya([k(a)], ek))).s, 400, JSON.stringify(ek));
  for (const [ek, neden] of [[{ inceleme: "" }, "tarih_gecersiz"], [{ inceleme: "2999-01-01" }, "tarih_gecersiz"], [{ karar: "onay" }, "karar_gecersiz"], [{ karar: "red", aciklama: "kötü" }, "aciklama_gerekli"]]) assert.equal((await Y("egitmen-karari", dosya([k(a, "kabul", ek)]))).j.hatalar[0].neden, neden);
  assert.equal((await Y("egitmen-karari", dosya([k(a), k(a, "red")]))).j.hatalar[0].neden, "ayni_soru_iki_kez"); assert.equal(n(), once + 1);
  const u = await T.giris("ogr2@ornek.com"); for (const y of ["onay-durumu", "onay-paketi", "onay-defteri"]) assert.equal((await yonetimIstek(T, y, { m: "GET", cookie: u.cookie })).s, 403, y); assert.equal((await yonetimIstek(T, "egitmen-karari", { govde: dosya([k(a)]), cookie: u.cookie })).s, 403);
});
test("6) veritabanı düzeyi: onay elle yazılamaz, kayıt değiştirilemez ve silinemez, sonradan gelen ret yayından çeker", async () => {
  const ac = (await acik())[0], bos = db.prepare("SELECT id FROM soru WHERE onay IS NULL AND durum = 'onayli' LIMIT 1").get().id, kid = onay(ac);
  for (const v of ["uydurma", kid]) assert.throws(() => db.prepare("UPDATE soru SET onay = ? WHERE id = ?").run(v, bos), /egitmen_onayi_yok/);
  assert.throws(() => db.prepare("INSERT INTO soru (id, s, durum, onay) VALUES ('yeni-1', 'mat', 'onayli', ?)").run(kid), /egitmen_onayi_yok/);
  for (const q of ["UPDATE soru_onay SET karar = 'kabul'", "DELETE FROM soru_onay"]) assert.throws(() => db.exec(q), /onay_kaydi_degistirilemez/);
  const q = db.prepare("SELECT * FROM soru WHERE id = ?").get(ac), g = JSON.parse(q.govde), r = await Y("egitmen-karari", dosya([k({ id: ac, s: q.s, t: q.t, d: q.d, q: g.q, o: g.o, a: q.a, x: q.x }, "red")])); assert.equal(r.j.yazilan, 1);
  assert.ok(!(await acik()).includes(ac)); assert.throws(() => db.prepare("UPDATE soru SET onay = ? WHERE id = ?").run(kid, ac), /egitmen_onayi_yok/, "eski kabul kaydı ret kararını aşamaz");
});
test("7) onayı düşen sorunun çözülmüş kaydı ve ilerlemesi durur", async () => {
  const [a] = await paket("turkce"); await Y("egitmen-karari", dosya([k(a)], { brans: "Türkçe" })); const u = await T.giris("ogr3@ornek.com"), c = "calisma-defter-0123456789";
  assert.equal((await T.api("web-calisma", { cookie: u.cookie, govde: { calisma: c, sorular: [a.id] } })).s, 200); assert.equal((await T.api("web-cevap", { cookie: u.cookie, govde: { calisma: c, cevaplar: [{ soru: a.id, secim: a.a, ts: Date.now() }] } })).s, 200);
  const say = () => ["ilerleme_olay", "soru_oturum", "soru_oturum_soru"].map(t => db.prepare(`SELECT COUNT(*) AS n FROM ${t}`).get().n), once = say(); assert.ok(once[0] >= 1);
  await Y("egitmen-karari", dosya([k(a, "red")])); assert.equal(onay(a.id), null); assert.deepEqual(say(), once);
});
test("8) göç dosyası koddaki tanımla aynıdır, hiçbir soruya onay vermez ve iki kez çalışır", () => {
  const s = readFileSync("migrations/yayin-2027-01/2a-onay-defteri.sql", "utf8"); assert.equal(s.replace(/^--.*\n/gm, "").trim(), ONAY_SQL.join(";\n") + ";"); assert.doesNotMatch(s, /INSERT INTO|DROP|DELETE FROM/);
  const once = db.prepare("SELECT * FROM soru ORDER BY id").all(); db.exec(s); db.exec(s); assert.deepEqual(db.prepare("SELECT * FROM soru ORDER BY id").all(), once);
});
