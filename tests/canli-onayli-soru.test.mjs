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
  const T = await kur({ ekEnv: { AKE_YONETICI: "yonetici@ornek.test", AKE_ACIK: "canli" } }); await T.hazirla();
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
test("listede: soruları onaylı olmayan gelecek deneme 'onayBekler' taşır, onaylı olan taşımaz; soru metni listeye girmez", async () => {
  const O = await ortam(), t = Date.now(), ek = (id, idler) => O.T.DB.db.prepare("INSERT INTO canli (id, baslik, tur, baslangic, sure, adet, sorular, secs, tarih) VALUES (?, 'plan', 'TYT', ?, 60, 5, ?, '[]', 0)").run(id, t + 6 * 864e5, JSON.stringify(idler.map(x => soru(x))));
  ek("cplan1", ["b-0", "b-1", "b-2", "b-3", "b-4"]); ek("cplan2", T5); ek("cplan3", T5.map(() => undefined));
  const r = await O.sos("canli", { m: "GET", u: O.A }), k = id => r.j.denemeler.find(x => x.id === id).onayBekler; assert.deepEqual([k("cplan1"), k("cplan2"), k("cplan3")], [true, undefined, true]); assert.ok(!r.t.includes("istemci"));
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

/* ---------- canlı deneme sürerken aynı sorunun anahtarı normal çalışmadan da alınamaz ---------- */
const saatle = async (ms, f) => { const g = Date.now; Date.now = () => g() + ms; try { return await f(); } finally { Date.now = g; } };
let kno = 0; const calismaAc = async (O, u, sorular, mod) => { const calisma = "kilit-" + String(++kno).padStart(8, "0"); const r = await O.T.api("web-calisma", { cookie: u.cookie, govde: { calisma, sorular, mod } }); assert.equal(r.s, 200, r.t); return calisma; };
const gizli = (r, ad) => assert.ok(!/"a":\s*\d|"x":\s*"[^"]+"/.test(r.t), ad + ": " + r.t.slice(0, 300));
test("canlı deneme açıkken sorularının cevabı ve çözümü normal çalışmadan alınamaz; sonuç saatinden sonra açılır", async () => {
  const O = await ortam(), u = await O.T.giris("kilit@ornek.test"); O.T.premiumYap(u.kid); O.T.DB.db.exec("DELETE FROM canli");   /* önceki testlerin açık denemeleri */
  const api = (yol, govde) => O.T.api(yol, { cookie: u.cookie, govde });
  /* deneme başlamadan açılmış çalışmalar: pratik, web denemesi, mobil oturum, mobil sınav */
  const pr = await calismaAc(O, u, [...T5, "t-9"], "practice"), dn = await calismaAc(O, u, [...T5, "t-9"], "exam");
  const mo = await api("oturum", { istek: O.T.yeniIstek(), mod: "practice", adet: 12 }), ms = await api("oturum", { istek: O.T.yeniIstek(), mod: "exam", adet: 12, sure: 60 }); assert.ok(mo.s < 300, mo.t); assert.ok(ms.s < 300, ms.t);
  for (const x of [mo, ms]) assert.ok(T5.every(id => x.j.sorular.some(q => q.id === id)) && x.j.sorular.length === 12, "oturum bütün havuzu içermeli: " + x.j.sorular.map(q => q.id));
  const k = await kurIstek(O, T5); assert.equal(k.s, 200, k.t);   // 1 dk önce başlamış, 60 dk
  const oncekiler = {};
  try {
    /* 1) yeni çalışma: canlı sorular izinli listeye girmez */
    const yeni = await calismaAc(O, u, T5, "practice"); let r = await api("web-cevap", { calisma: yeni, cevaplar: [{ soru: "t-0", secim: 0 }] }); gizli(r, "yeni pratik");
    /* 2) önceden açılmış pratik */
    r = await api("web-cevap", { calisma: pr, cevaplar: T5.map(soru => ({ soru, secim: 1 })) }); gizli(r, "eski pratik"); assert.equal(r.j.kaydedilen, 0);
    r = await api("web-cevap", { calisma: pr, cevaplar: [{ soru: "t-9", secim: 1 }] }); assert.equal(r.j.anahtarlar.length, 1, "canlıda olmayan soru etkilenmez");
    /* 3) önceden açılmış web denemesi: bitirilir ama canlı soruların anahtarı ve doğruluğu gelmez */
    await api("web-cevap", { calisma: dn, cevaplar: T5.map(soru => ({ soru, secim: 1 })) }); r = await api("web-bitir", { calisma: dn }); assert.equal(r.s, 200, r.t); assert.deepEqual(r.j.anahtarlar.map(x => x.soru), ["t-9"]);
    assert.equal(O.T.DB.db.prepare("SELECT COUNT(*) n FROM soru_oturum_soru q JOIN soru_oturum o ON o.id = q.oturum WHERE o.istek = ? AND q.soru_id != 't-9' AND q.dogru IS NOT NULL").get("web-" + dn).n, 0, "doğruluk da yazılmaz (puan farkından okunamaz)");
    /* 4) mobil pratik ve mobil sınav */
    r = await api("cevap", { oturum: mo.j.oturum, soru: "t-2", secim: 1 }); assert.equal(r.s, 409, r.t); assert.equal(r.j.error, "canli_kilitli"); gizli(r, "mobil pratik");
    assert.equal((await api("cevap", { oturum: mo.j.oturum, soru: "t-9", secim: 1 })).s, 200);
    for (const s of T5) assert.equal((await api("cevap", { oturum: ms.j.oturum, soru: s, secim: 1 })).s, 200);
    r = await api("bitir", { oturum: ms.j.oturum }); assert.equal(r.s, 200, r.t);
    for (const q of r.j.sorular) if (T5.includes(q.id)) { assert.equal(q.a, null); assert.equal(q.x, null); assert.equal(q.dogru, null); } else assert.ok(Number.isInteger(q.a));
    assert.equal(r.j.kilitli, 5); assert.equal(r.j.dogru + r.j.yanlis + r.j.bos + r.j.kilitli, 12);
    /* 5) yeni mobil oturumda canlı soru çıkmaz */
    r = await api("oturum", { istek: O.T.yeniIstek(), mod: "practice", adet: 12 }); assert.ok(r.j.sorular.every(q => !T5.includes(q.id)), "canlı soru seçilmemeli");
    Object.assign(oncekiler, { ms: ms.j.oturum });
    /* 6) sonuç saatinden sonra hepsi açılır */
    await saatle(60 * 60000 + 80000, async () => {
      r = await api("web-bitir", { calisma: dn }); assert.equal(r.j.anahtarlar.length, 6);
      r = await api("bitir", { oturum: oncekiler.ms }); assert.ok(r.j.sorular.every(q => Number.isInteger(q.a))); assert.equal(r.j.kilitli, 0);
    });
  } finally { await O.sos(`canli/${k.j.id}/sil`, { u: O.Y }); }
});
