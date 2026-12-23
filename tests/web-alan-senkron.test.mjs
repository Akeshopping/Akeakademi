// Hesap eşitlemesi · yanlış defteri, denemeler, profil, plan · index.html'deki GERÇEK blok (ALAN-SENKRON) + GERÇEK sunucu kodu (node:sqlite).
// Kapsam: açık kalmış sekme telefondaki kaydı silmez; çevrimdışı değişiklik kaybolmaz; silme/sıfırlama geri gelmez; kayıp yanıtta mükerrer kayıt yok;
// eşzamanlı yazma; hesap değişince yazılmaz; eski (tabansız) kayıttan geçiş.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { kur } from "./yardim/soru-v2.mjs";

const T = await kur(); const { env, giris } = T; await T.hazirla();
const { onRequest } = await import("../functions/api/hesap/[[yol]].js");
let ipn = 0;
const cagir = (tok, yontem, yol, govde) => onRequest({ request: new Request("https://akeakademi.com/api/hesap/" + yol, { method: yontem, headers: { "content-type": "application/json", authorization: "Bearer " + tok, "cf-connecting-ip": "10.7.0." + (++ipn % 250) }, body: govde === undefined ? undefined : JSON.stringify(govde) }), env, params: { yol: yol.split("/") } });
const kisi = async e => { const g = await giris(e); return { kid: g.kid, tok: decodeURIComponent(/^ake_s=([^;]*)/.exec(g.cookie)[1]) }; };
const uzak = async (c, a) => { const j = await (await cagir(c.tok, "GET", "veri")).json(); return { d: j.alanlar[a], u: (j.u || {})[a] || 0 }; };
/* uygulama/sunucu tarafı: okuyup koşullu yazan başka bir istemci */
const uygulama = async (c, a, f) => { const { d, u } = await uzak(c, a), y = f(JSON.parse(JSON.stringify(d || {}))); delete y._u; const r = await cagir(c.tok, "PUT", "veri/" + a, { ...y, _b: u, _h: c.kid }); assert.equal(r.status, 200); return (await r.json()).u; };

const html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
const bas = html.indexOf("/* ALAN-SENKRON-BASLA"), bit = html.indexOf("/* ALAN-SENKRON-BITIS */");
assert.ok(bas > 0 && bit > bas, "blok index.html'de yok");
const BLOK = html.slice(bas, bit);
const AREA = { profile: ["profile"], exams: ["exams"], mistakes: ["mistakes"], plan: ["plan"] };
const bos = () => ({ upd: {}, profile: { name: "" }, exams: [], mistakes: {}, plan: { tasks: [] }, sv: {}, tb: {} });

function cihaz(c, S0) {
  const h = { kayipYanit: 0, kanca: null, put: 0, kid: c.kid };
  const S = S0 || bos();
  const ctx = { S, AREA, clone: o => (o === undefined ? undefined : JSON.parse(JSON.stringify(o))), HESAP: { user: { id: c.kid } }, normalize() { }, saveLocal() { }, hesapKimlik: () => h.kid, JSON, Math, Date, Set, Object, Array,
    pack: a => { const o = { _u: S.upd[a] || Date.now() }; AREA[a].forEach(k => { o[k] = S[k]; }); return o; },
    hesapIstek: async (yol, opt = {}) => {
      const put = opt.method === "PUT"; if (h.kanca) await h.kanca(put ? "PUT" : "GET");
      if (put) h.put++;
      const r = await cagir(c.tok, opt.method || "GET", yol, opt.body ? JSON.parse(opt.body) : undefined);
      if (put && h.kayipYanit > 0) { h.kayipYanit--; throw new TypeError("yanıt kayboldu"); }
      return { r, j: await r.json() };
    } };
  const f = vm.runInNewContext(BLOK + "\n({ alanYaz, alanAl, ucYonlu, ALAN_KURAL })", ctx);
  let saat = Date.now() - 1e6;
  const dokun = a => { S.upd[a] = ++saat; };
  /* hesapEsitle() ile aynı kural */
  const esitle = async a => { const { d, u } = await uzak(c, a); if (d && S.sv[a] !== u) { if (f.alanAl(a, d, u)) await f.alanYaz(a); } else if (S.upd[a] && S.upd[a] !== u) await f.alanYaz(a); };
  return { S, f, h, ctx, dokun, esitle, yaz: a => f.alanYaz(a) };
}
const y = (id, ek = {}) => ({ q: { id, s: "mat", t: "Sayılar", d: 2, q: "?", o: ["1", "2", "3", "4", "5"], a: 1, x: "" }, n: 1, ts: 1000, ok: 0, learned: false, last: 0, dk: "2026-12-24", ...ek });
const temiz = o => JSON.parse(JSON.stringify(o));

test("0) kontrol: eski koşulsuz yazma (belgenin tamamı, yalnız _u) telefondaki kaydı gerçekten siliyordu", async () => {
  const c = await kisi("as0@ornek.com");
  await uygulama(c, "mistakes", () => ({ mistakes: { telefon: y("telefon") } }));
  const r = await cagir(c.tok, "PUT", "veri/mistakes", { _u: Date.now() + 5, mistakes: { site: y("site") } }); assert.equal(r.status, 200);
  assert.deepEqual(Object.keys((await uzak(c, "mistakes")).d.mistakes), ["site"]);   // telefon kaydı kayboldu: ALAN-SENKRON bu yolu artık kullanmaz
});
test("1) açık kalmış sekme, telefonda eklenen yanlışı ve denemeyi silmez", async () => {
  const c = await kisi("as1@ornek.com"), w = cihaz(c);
  w.S.mistakes.a = y("a"); w.dokun("mistakes"); await w.yaz("mistakes");
  w.S.exams.push({ id: "w1", date: 1, net: 5 }); w.dokun("exams"); await w.yaz("exams");
  await uygulama(c, "mistakes", d => { d.mistakes.b = y("b"); return d; });
  await uygulama(c, "exams", d => { d.exams.push({ id: "m:1", date: 2, net: 7, src: "mobil" }); return d; });
  w.S.mistakes.c = y("c"); w.dokun("mistakes"); await w.yaz("mistakes");           // sekme eski kopyasıyla yazıyor
  w.S.exams.push({ id: "w2", date: 3, net: 6 }); w.dokun("exams"); await w.yaz("exams");
  assert.deepEqual(Object.keys((await uzak(c, "mistakes")).d.mistakes).sort(), ["a", "b", "c"]);
  assert.deepEqual((await uzak(c, "exams")).d.exams.map(e => e.id), ["w1", "m:1", "w2"]);
  assert.deepEqual(Object.keys(w.S.mistakes).sort(), ["a", "b", "c"]);              // sekme de telefondakini gördü
});
test("2) çevrimdışı değişiklik, hesaptaki kayıt daha yeni olsa da kaybolmaz", async () => {
  const c = await kisi("as2@ornek.com"), w = cihaz(c);
  w.S.mistakes.a = y("a"); w.dokun("mistakes"); await w.yaz("mistakes");
  w.S.mistakes.cevrimdisi = y("cevrimdisi"); w.dokun("mistakes");                   // çevrimdışı, düşük saat damgası
  await uygulama(c, "mistakes", d => { d.mistakes.b = y("b"); return d; });
  await w.esitle("mistakes");
  assert.deepEqual(Object.keys((await uzak(c, "mistakes")).d.mistakes).sort(), ["a", "b", "cevrimdisi"]);
});
test("3) öğrenildi işareti eski kopyayla geri alınmaz; sonradan yeniden yanlış yapılırsa defter açılır", async () => {
  const c = await kisi("as3@ornek.com"), w = cihaz(c);
  w.S.mistakes.a = y("a"); w.S.mistakes.b = y("b"); w.dokun("mistakes"); await w.yaz("mistakes");
  await uygulama(c, "mistakes", d => { d.mistakes.a.learned = true; return d; });
  w.S.mistakes.b.ok = 1; w.dokun("mistakes"); await w.yaz("mistakes");
  let d = (await uzak(c, "mistakes")).d.mistakes; assert.equal(d.a.learned, true); assert.equal(d.b.ok, 1);
  await uygulama(c, "mistakes", x => { x.mistakes.b.learned = true; return x; });
  Object.assign(w.S.mistakes.b, { n: 2, ok: 0, ts: 9000 }); w.dokun("mistakes"); await w.yaz("mistakes");
  d = (await uzak(c, "mistakes")).d.mistakes; assert.equal(d.b.learned, false); assert.equal(d.b.n, 2);
});
test("4) sıfırlama hesaptaki eski kayıtlarla geri gelmez; sıfırlamadan sonra telefonda eklenen kalır", async () => {
  const c = await kisi("as4@ornek.com"), w = cihaz(c), eskiSekme = cihaz(c);
  w.S.mistakes.a = y("a"); w.S.plan.tasks.push({ id: "g1", text: "x", day: 0 }); w.dokun("mistakes"); w.dokun("plan"); await w.yaz("mistakes"); await w.yaz("plan");
  await eskiSekme.esitle("mistakes"); await eskiSekme.esitle("plan");
  await uygulama(c, "mistakes", d => { d.mistakes.yeni = y("yeni"); return d; });
  w.S.mistakes = {}; w.S.plan = { tasks: [] }; w.dokun("mistakes"); w.dokun("plan"); await w.yaz("mistakes"); await w.yaz("plan");
  assert.deepEqual(Object.keys((await uzak(c, "mistakes")).d.mistakes), ["yeni"]); assert.deepEqual((await uzak(c, "plan")).d.plan.tasks, []);
  eskiSekme.S.mistakes.z = y("z"); eskiSekme.S.plan.tasks.push({ id: "g2", text: "y", day: 1 }); eskiSekme.dokun("mistakes"); eskiSekme.dokun("plan");
  await eskiSekme.yaz("mistakes"); await eskiSekme.yaz("plan");
  assert.deepEqual(Object.keys((await uzak(c, "mistakes")).d.mistakes).sort(), ["yeni", "z"]);
  assert.deepEqual((await uzak(c, "plan")).d.plan.tasks.map(t => t.id), ["g2"]);
});
test("5) plan: iki taraf farklı görevi (ve aynı görevin farklı alanını) değiştirir; silinen görev dirilmez, bilinmeyen alan korunur", async () => {
  const c = await kisi("as5@ornek.com"), w = cihaz(c);
  w.S.plan.tasks = [{ id: "1", text: "bir", day: 0, done: false }, { id: "2", text: "iki", day: 1, done: false }, { id: "3", text: "üç", day: 2, done: false }]; w.dokun("plan"); await w.yaz("plan");
  await uygulama(c, "plan", d => { d.plan.tasks = d.plan.tasks.filter(t => t.id !== "3"); d.plan.tasks[0].done = true; d.plan.tasks.push({ id: "4", text: "dört", day: 3, done: false }); d.plan.ekAlan = 7; return d; });
  w.S.plan.tasks[0].text = "bir (düzenlendi)"; w.S.plan.tasks[1].done = true; w.dokun("plan"); await w.yaz("plan");
  const p = (await uzak(c, "plan")).d.plan, by = Object.fromEntries(p.tasks.map(t => [t.id, t]));
  assert.deepEqual(Object.keys(by).sort(), ["1", "2", "4"]); assert.equal(by[1].text, "bir (düzenlendi)"); assert.equal(by[1].done, true); assert.equal(by[2].done, true); assert.equal(p.ekAlan, 7);
});
test("6) profil: site hedefi, uygulama alanı değiştirir; ikisi de kalır", async () => {
  const c = await kisi("as6@ornek.com"), w = cihaz(c);
  w.S.profile = { name: "A", alan: "SAY", gunluk: 40 }; w.dokun("profile"); await w.yaz("profile");
  await uygulama(c, "profile", d => { d.profile.alan = "EA"; d.profile.yeniAlan = "x"; return d; });
  w.S.profile.gunluk = 60; w.dokun("profile"); await w.yaz("profile");
  assert.deepEqual(temiz((await uzak(c, "profile")).d.profile), { name: "A", alan: "EA", gunluk: 60, yeniAlan: "x" });
});
test("7) yanıt kaybolursa tekrar deneme mükerrer kayıt üretmez", async () => {
  const c = await kisi("as7@ornek.com"), w = cihaz(c);
  w.S.exams.push({ id: "e1", date: 1, net: 1 }); w.S.mistakes.a = y("a", { n: 3 }); w.dokun("exams"); w.dokun("mistakes"); w.h.kayipYanit = 2;
  await assert.rejects(w.yaz("exams")); await assert.rejects(w.yaz("mistakes"));
  await w.yaz("exams"); await w.yaz("mistakes");
  assert.equal((await uzak(c, "exams")).d.exams.length, 1); assert.equal((await uzak(c, "mistakes")).d.mistakes.a.n, 3);
});
test("8) eşzamanlı: 3 site cihazı + uygulama aynı anda yazar, hiçbir kayıt kaybolmaz", async () => {
  const c = await kisi("as8@ornek.com"), l = [0, 1, 2].map(() => cihaz(c));
  for (let tur = 0; tur < 4; tur++) {
    l.forEach((w, i) => { w.S.mistakes[`w${i}-${tur}`] = y(`w${i}-${tur}`); w.dokun("mistakes"); });
    const uyg = (async () => { for (let k = 0; k < 8; k++) { const { d, u } = await uzak(c, "mistakes"), m = { ...((d || {}).mistakes || {}), [`m-${tur}`]: y(`m-${tur}`) }; const r = await cagir(c.tok, "PUT", "veri/mistakes", { mistakes: m, _b: u, _h: c.kid }); if (r.status === 200) return; } throw new Error("uygulama yazamadı"); })();
    await Promise.all([uyg, ...l.map(async w => { for (let k = 0; k < 4; k++) try { return await w.yaz("mistakes"); } catch (e) { if (e.code !== "network" || k === 3) throw e; } })]);
  }
  assert.equal(Object.keys((await uzak(c, "mistakes")).d.mistakes).length, 16);
});
test("9) yazma sürerken yapılan değişiklik bekleyen olarak kalır ve sonraki yazmada gider", async () => {
  const c = await kisi("as9@ornek.com"), w = cihaz(c); let bir = true;
  w.S.mistakes.a = y("a"); w.dokun("mistakes");
  w.h.kanca = async k => { if (k === "PUT" && bir) { bir = false; w.S.mistakes.b = y("b"); w.dokun("mistakes"); } };
  await w.yaz("mistakes"); assert.notEqual(w.S.upd.mistakes, w.S.sv.mistakes);
  await w.yaz("mistakes"); assert.deepEqual(Object.keys((await uzak(c, "mistakes")).d.mistakes).sort(), ["a", "b"]);
});
test("10) hesap araya girerse başka hesabın belgesine yazılmaz", async () => {
  const c = await kisi("as10@ornek.com"), w = cihaz(c);
  w.S.mistakes.a = y("a"); w.dokun("mistakes"); w.h.kanca = async k => { if (k === "GET") w.h.kid = "baska"; };
  await w.yaz("mistakes"); assert.equal(w.h.put, 0); assert.equal((await uzak(c, "mistakes")).d, undefined);
});
test("11) eski sürümden (tabansız) geçiş: yanlışlar birleşir, güncel kopya gereksiz yazılmaz, telefonda silinen görev dirilmez", async () => {
  const c = await kisi("as11@ornek.com");
  await uygulama(c, "mistakes", () => ({ mistakes: { b: y("b") } })); const pu = await uygulama(c, "plan", () => ({ plan: { tasks: [{ id: "2", text: "iki" }] } }));
  const S = bos(); S.mistakes.a = y("a"); S.upd.mistakes = 500; S.plan.tasks = [{ id: "1", text: "silinmişti" }, { id: "2", text: "iki" }]; S.upd.plan = pu - 1000;
  const w = cihaz(c, S); await w.esitle("mistakes"); await w.esitle("plan");
  assert.deepEqual(Object.keys((await uzak(c, "mistakes")).d.mistakes).sort(), ["a", "b"]); assert.deepEqual(w.S.plan.tasks.map(t => t.id), ["2"]);
  const n = w.h.put; await w.esitle("mistakes"); await w.esitle("plan"); assert.equal(w.h.put, n);
});
test("12) sv ve tb hesaba gönderilmez; sıfırlama ve yedek geri yükleme tabanı korur (sayfa kodu)", async () => {
  const c = await kisi("as12@ornek.com"), w = cihaz(c); w.S.mistakes.a = y("a"); w.dokun("mistakes"); await w.yaz("mistakes");
  assert.deepEqual(Object.keys((await uzak(c, "mistakes")).d).sort(), ["_u", "mistakes"]);
  assert.match(html, /resetGo\(\) \{ const \{ sv, tb \} = S; S = Object\.assign\(defState\(\), \{ sv, tb \}\)/); assert.match(html, /const \{ sv, tb \} = S; S = Object\.assign\(defState\(\), st, \{ sv, tb \}\)/);
});
