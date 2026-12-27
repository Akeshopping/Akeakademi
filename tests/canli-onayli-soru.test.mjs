// Canlı deneme yalnız eğitmen onaylı sorularla kurulur ve açılır (gerçek handler + yerel SQLite; ağ yok, sentetik veri).
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { kur, tohumla } from "./yardim/soru-v2.mjs";

const sosyal = await import(pathToFileURL(resolve("functions/api/sosyal/[[yol]].js")).href);
let ipNo = 0, tek;
const ortam = () => (tek = tek || (async () => {
  const T = await kur({ ekEnv: { AKE_YONETICI: "yonetici@ornek.test" } }); await T.hazirla();
  tohumla(T.DB, 12); tohumla(T.DB, 5, { onek: "b", durum: "banka" }); tohumla(T.DB, 3, { onek: "r", durum: "red" }); tohumla(T.DB, 3, { onek: "k", kopya: 3 });
  const sos = async (yol, { m = "POST", govde, u } = {}) => {
    const r = await sosyal.onRequest({ request: new Request("https://akeakademi.com/api/sosyal/" + yol, { method: m, headers: { "content-type": "application/json", "cf-connecting-ip": "198.51.100." + (++ipNo % 250), ...(u ? { cookie: u.cookie } : {}) }, body: m === "GET" ? undefined : JSON.stringify(govde || {}) }), env: T.env, params: { yol: yol.split("/") } });
    const t = await r.text(); return { s: r.status, j: JSON.parse(t), t };
  };
  const Y = await T.giris("yonetici@ornek.test"), A = await T.giris("a@ornek.test"), B = await T.giris("b@ornek.test");
  await sos("ben", { m: "GET", u: A });
  return { T, sos, Y, A, B };
})());
const soru = (id, ek = {}) => ({ id, s: "mat", t: "K1", d: 1, q: "istemci metni " + id, o: ["1", "2", "3", "4", "5"], a: 0, x: "istemci çözümü", ...ek });
const T5 = ["t-0", "t-1", "t-2", "t-3", "t-4"];
const kurIstek = (O, idler, ek) => O.sos("canli/olustur", { u: O.Y, govde: { baslik: "Onay denemesi", tur: "TYT", baslangic: Date.now() - 60000, sure: 60, sorular: idler.map(x => typeof x === "string" ? soru(x) : x), ...ek } });
const adet = O => O.T.DB.db.prepare("SELECT COUNT(*) n FROM canli").get().n;

test("onaysız, reddedilmiş, kopya, bilinmeyen ya da kimliksiz soru varsa deneme kurulmaz", async () => {
  const O = await ortam(), once = adet(O);
  for (const kotu of ["b-0", "r-0", "k-0", "yok-1", soru(undefined), soru("")]) {
    const r = await kurIstek(O, [...T5, kotu]);
    assert.equal(r.s, 409, JSON.stringify(kotu)); assert.equal(r.j.error, "onaysiz_soru"); assert.equal(r.j.onaysizAdet, 1);
  }
  assert.equal(adet(O), once);
});
test("aynı soru iki kez konamaz", async () => { const O = await ortam(), once = adet(O); assert.equal((await kurIstek(O, [...T5, "t-0"])).s, 400); assert.equal(adet(O), once); });

test("onaylı sorularla kurulur; metin, cevap ve çözüm istemciden değil bankadan alınır", async () => {
  const O = await ortam(), r = await kurIstek(O, T5); assert.equal(r.s, 200, r.t);
  const q = JSON.parse(O.T.DB.db.prepare("SELECT sorular FROM canli WHERE id = ?").get(r.j.id).sorular);
  assert.deepEqual(q.map(x => [x.id, x.q, x.a, x.x]), T5.map((id, i) => [id, "Soru metni " + id, i % 5, "COZUM-" + id]));
});
test("yalnız kimlik göndermek yeterlidir (site cevap anahtarını bilmez)", async () => {
  const O = await ortam(), r = await kurIstek(O, T5.map(id => ({ id }))); assert.equal(r.s, 200, r.t);
  assert.equal(JSON.parse(O.T.DB.db.prepare("SELECT sorular FROM canli WHERE id = ?").get(r.j.id).sorular)[3].a, 3);
});
test("onayın kapsamadığı şekil (fig) istemciden eklenemez", async () => {
  const O = await ortam(), r = await kurIstek(O, [...T5.slice(1), soru("t-5", { fig: "<svg/>" })]);
  assert.equal(r.s, 409); assert.equal(r.j.error, "onaysiz_soru");
});

test("kurulduktan sonra onayı kalkan soru: yeni öğrenciye deneme açılmaz, açmış öğrenci kesintiye uğramaz; onay dönünce açılır", async () => {
  const O = await ortam(), id = (await kurIstek(O, T5)).j.id, ac = u => O.sos(`canli/${id}/sorular`, { m: "GET", u });
  assert.equal((await ac(O.A)).s, 200);
  O.T.DB.db.prepare("UPDATE soru SET durum = 'bekliyor' WHERE id = 't-3'").run();
  try {
    const r = await ac(O.B); assert.equal(r.s, 409); assert.equal(r.j.error, "onay_bekliyor"); assert.ok(!r.t.includes("Soru metni"));
    assert.equal(O.T.DB.db.prepare("SELECT COUNT(*) n FROM canli_acilis WHERE canli = ? AND kid = ?").get(id, O.B.kid).n, 0);
    assert.equal((await ac(O.A)).s, 200);
  } finally { O.T.DB.db.prepare("UPDATE soru SET durum = 'onayli' WHERE id = 't-3'").run(); }
  assert.equal((await ac(O.B)).s, 200);
});
test("denetimden önce kurulmuş, kimliği olmayan sorulu eski deneme açılmaz", async () => {
  const O = await ortam();
  O.T.DB.db.prepare("INSERT INTO canli (id, baslik, tur, baslangic, sure, adet, sorular, secs, tarih) VALUES ('ceski', 'eski', 'TYT', ?, 60, 5, ?, '[]', 0)").run(Date.now() - 60000, JSON.stringify(T5.map(() => ({ q: "ESKI", o: ["1", "2", "3", "4", "5"], a: 0, x: "" }))));
  const r = await O.sos("canli/ceski/sorular", { m: "GET", u: O.A }); assert.equal(r.s, 409); assert.ok(!r.t.includes("ESKI"));
});
test("biten denemede onaysız soruların metni ve anahtarı katılmayan hesaba verilmez; katılan kendi sonucunu tam görür", async () => {
  const O = await ortam(), t = Date.now();
  O.T.DB.db.prepare("INSERT INTO canli (id, baslik, tur, baslangic, sure, adet, sorular, secs, tarih) VALUES ('cbitti', 'biten', 'TYT', ?, 10, 5, ?, '[]', 0)").run(t - 3600000, JSON.stringify(["b-0", "b-1", "b-2", "b-3", "b-4"].map(id => soru(id))));
  O.T.DB.db.prepare("INSERT INTO canli_sonuc (canli, kid, cevap, d, y, b, net, sure, tarih) VALUES ('cbitti', ?, '[0,0,0,0,0]', 5, 0, 0, 5, 60, ?)").run(O.A.kid, t - 3000000);
  const b = await O.sos("canli/cbitti/sonuc", { m: "GET", u: O.B }); assert.equal(b.s, 200); assert.equal(b.j.sorular, null); assert.equal(b.j.siralama.length, 1); assert.ok(!b.t.includes("istemci"));
  const a = await O.sos("canli/cbitti/sonuc", { m: "GET", u: O.A }); assert.equal(a.j.sorular.length, 5); assert.equal(a.j.cevabim.length, 5);
});
test("onaylı kimlik listesi yalnız yöneticiye verilir; soru metni ve anahtar içermez", async () => {
  const O = await ortam();
  assert.equal((await O.sos("canli/onayli", { m: "GET", u: O.A })).s, 403);
  const r = await O.sos("canli/onayli", { m: "GET", u: O.Y }); assert.equal(r.s, 200);
  assert.deepEqual([...r.j.idler].sort(), Array.from({ length: 12 }, (_, i) => "t-" + i).sort()); assert.deepEqual(Object.keys(r.j), ["idler"]);
});
test("site: deneme yalnız onaylı kimliklerden hazırlanır, üretilmiş soru eklenmez, eksikse gönderilmez", () => {
  const s = readFileSync("index.html", "utf8");
  assert.match(s, /buildSet\(\[\[s, Math\.max\(1, Math\.round\(n \* f\)\)\]\], \{ unsolvedFirst: false, onayli \}\)/);
  assert.match(s, /const gens = o\.onayli \|\| o\.src === "ai" \? \[\]/);
});
