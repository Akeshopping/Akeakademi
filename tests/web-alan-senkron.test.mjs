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
const BLOK = "const YANLIS_OLAY = 40;\n" + html.slice(bas, bit);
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

test("0) eski koşulsuz yazma (belgenin tamamı, yalnız _u) artık telefondaki kaydı silmez: sunucu birleştirir ve eski sekmeyi yeniden okumaya yönlendirir", async () => {
  const c = await kisi("as0@ornek.com");
  await uygulama(c, "mistakes", () => ({ mistakes: { telefon: y("telefon") } }));
  const r = await cagir(c.tok, "PUT", "veri/mistakes", { _u: Date.now() + 5, mistakes: { site: y("site") } }); assert.equal(r.status, 409); assert.equal((await r.json()).birlesti, true);
  assert.deepEqual(Object.keys((await uzak(c, "mistakes")).d.mistakes).sort(), ["site", "telefon"]);   // önceden telefon kaydı siliniyordu (ayrıntı: tests/eski-sekme.test.mjs)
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

/* ---- "kaç kez yanlış" sayacı: her yanlışın olay kimliği (e) vardır; birleşimde kimlikler toplanır. Gerçek addMistake() kodu kullanılır. ---- */
const kes = (b, son) => { const i = html.indexOf(b); assert.ok(i > 0, b); return html.slice(i, html.indexOf(son, i) + son.length); };
const yanlisYap = (w, id, secim = 0, an = Date.now()) => {
  class D extends Date { constructor(...a) { super(...(a.length ? a : [an])); } static now() { return an; } }
  vm.runInNewContext(kes("function snap(q)", "return o; }") + kes("const TEKRAR_GUN =", "TEKRAR_HEDEF = 3;") + kes("const gunSonra =", "};") + "\n" + kes("const YANLIS_OLAY =", ";") + "\n" + kes("function addMistake(q, chosen) {", "\n}") + "\naddMistake(q, secim)",
    { S: w.S, touch: () => w.dokun("mistakes"), Date: D, dayKey: d => new Date(d ? +d : an).toISOString().slice(0, 10), Math, Object, Array, Set, q: y(id).q, secim });
};
const say = async (c, id) => (await uzak(c, "mistakes")).d.mistakes[id];
/* taşan ağ hatasında site gibi sonra yeniden dener */
const yazBitir = async w => { for (let k = 0; ; k++) try { return await w.yaz("mistakes"); } catch (e) { if (k > 30) throw e; } };

test("13) iki cihaz aynı soruyu eş zamanlı yanlış yapar: sayaç ikisini de sayar", async () => {
  const c = await kisi("as13@ornek.com"), a = cihaz(c), b = cihaz(c);
  yanlisYap(a, "s"); await a.yaz("mistakes"); await b.esitle("mistakes"); assert.equal(b.S.mistakes.s.n, 1);
  yanlisYap(a, "s", 2, 5000); yanlisYap(b, "s", 3, 9000);
  await Promise.all([yazBitir(a), yazBitir(b)]);
  const k = await say(c, "s"); assert.equal(k.n, 3); assert.equal(k.last, 3, "son yanlış seçimi en yenisidir"); assert.equal(k.ok, 0);
  await a.esitle("mistakes"); await b.esitle("mistakes"); assert.deepEqual(temiz(a.S.mistakes), temiz(b.S.mistakes)); assert.equal(a.S.mistakes.s.n, 3);
});
test("14) hesapta hiç yokken iki cihazda ilk kez yanlış: sayaç 2", async () => {
  const c = await kisi("as14@ornek.com"), a = cihaz(c), b = cihaz(c);
  yanlisYap(a, "s"); yanlisYap(b, "s"); await Promise.all([yazBitir(a), yazBitir(b)]);
  assert.equal((await say(c, "s")).n, 2);
});
test("15) site ve uygulama (sunucunun yazdığı) eş zamanlı yanlış: ikisi de sayılır", async () => {
  const { defterIsle } = await import("../lib/yanlis-defteri.js");
  const c = await kisi("as15@ornek.com"), w = cihaz(c), satir = (no, ms) => ({ id: "s", ders: "mat", konu: "Sayılar", d: 2, govde: JSON.stringify({ q: "?", o: ["1", "2", "3", "4", "5"] }), a: 1, x: "", secim: 0, dogru: 0, ms, olay: "o" + no });
  yanlisYap(w, "s"); await w.yaz("mistakes");
  yanlisYap(w, "s"); await uygulama(c, "mistakes", d => defterIsle(defterIsle(d, [satir(1, 7000)], 180), [satir(2, 8000)], 180)); await yazBitir(w);
  assert.equal((await say(c, "s")).n, 4);
});
test("16) yanıt kaybolur ve yeniden denenirse aynı yanlış iki kez sayılmaz (araya başka cihaz girse de)", async () => {
  const c = await kisi("as16@ornek.com"), a = cihaz(c), b = cihaz(c);
  yanlisYap(a, "s"); await a.yaz("mistakes"); await b.esitle("mistakes");
  yanlisYap(a, "s"); a.h.kayipYanit = 1; await assert.rejects(a.yaz("mistakes"));   // sunucuya yazıldı ama yanıt gelmedi
  assert.equal((await say(c, "s")).n, 2);
  yanlisYap(b, "s"); await yazBitir(b); await yazBitir(a); await yazBitir(a);
  assert.equal((await say(c, "s")).n, 3);
});
test("17) olay kimliği olmayan eski kayıtlar: sayaç küçülmez, yeni yanlışlar üstüne eklenir; eski sürüm sekmesi sayacı şişirmez", async () => {
  const c = await kisi("as17@ornek.com"), a = cihaz(c), b = cihaz(c);
  await uygulama(c, "mistakes", () => ({ mistakes: { s: y("s", { n: 4 }) } })); await a.esitle("mistakes"); await b.esitle("mistakes");
  yanlisYap(a, "s"); yanlisYap(b, "s"); await Promise.all([yazBitir(a), yazBitir(b)]); assert.equal((await say(c, "s")).n, 6);
  await a.esitle("mistakes"); await b.esitle("mistakes");
  await uygulama(c, "mistakes", d => { const m = d.mistakes.s; d.mistakes.s = { q: m.q, n: m.n + 1, ts: 1e13, ok: 0, learned: false, last: 1, dk: "2026-12-25" }; return d; });   // eski sürüm kaydı baştan kurar (e yok)
  await a.esitle("mistakes"); yanlisYap(a, "s"); await yazBitir(a); assert.equal((await say(c, "s")).n, 8);
  yanlisYap(b, "s"); await yazBitir(b); assert.equal((await say(c, "s")).n, 9, "b eski kopyasından yazar: 4 + 2 + eski sürüm 1 + a 1 + b 1");
});
test("18) öğrenildi işareti ile eş zamanlı yanlış: soru yeniden açılır, sayaç doğru", async () => {
  const c = await kisi("as18@ornek.com"), a = cihaz(c), b = cihaz(c);
  yanlisYap(a, "s"); await a.yaz("mistakes"); await b.esitle("mistakes");
  a.S.mistakes.s.learned = true; a.dokun("mistakes"); yanlisYap(b, "s"); await Promise.all([yazBitir(a), yazBitir(b)]);
  const k = await say(c, "s"); assert.equal(k.n, 2); assert.equal(k.learned, false);
});
test("19) rastgele 60 senaryo: 2-4 cihaz, kopan yanıt, geç eşitleme, uygulama yazması; sonunda her sorunun sayacı gerçek yanlış sayısına eşit ve bütün cihazlar aynı", async () => {
  const { defterIsle } = await import("../lib/yanlis-defteri.js"); let t = 20261223; const r = n => (t = (t * 1103515245 + 12345) & 0x7fffffff) % n;
  for (let sen = 0; sen < 60; sen++) {
    const c = await kisi(`as19-${sen}@ornek.com`), l = Array.from({ length: 2 + r(3) }, () => cihaz(c)), gercek = {}; let olay = 0;
    const yaz = async w => { try { await w.esitle("mistakes"); } catch (e) { if (e.code !== "network" && !(e instanceof TypeError)) throw e; } };
    for (let k = 0; k < 25; k++) {
      const is = r(10), id = "q" + r(3), w = l[r(l.length)];
      if (is < 5) { gercek[id] = (gercek[id] || 0) + 1; yanlisYap(w, id, r(5), 1e6 + k * 1000); }
      else if (is === 5) { gercek[id] = (gercek[id] || 0) + 1; await uygulama(c, "mistakes", d => defterIsle(d, [{ id, ders: "mat", konu: "Sayılar", d: 2, govde: JSON.stringify({ q: "?", o: ["1", "2", "3", "4", "5"] }), a: 1, x: "", secim: 0, dogru: 0, ms: 1e6 + k * 1000, olay: "o" + olay++ }], 180)); }
      else if (is === 6) { w.h.kayipYanit = 1; await yaz(w); }
      else if (is === 7) await Promise.all(l.map(yaz));
      else await yaz(w);
    }
    for (let k = 0; k < 4; k++) for (const w of l) { w.h.kayipYanit = 0; await yaz(w); }
    const son = (await uzak(c, "mistakes")).d; const m = son ? son.mistakes : {};
    assert.deepEqual(Object.fromEntries(Object.entries(m).map(([k, v]) => [k, v.n]).sort()), Object.fromEntries(Object.entries(gercek).sort()), "senaryo " + sen);
    for (const w of l) assert.deepEqual(temiz(w.S.mistakes), temiz(m), "cihaz, senaryo " + sen);
  }
});

/* ---- önceki sürümden kalan plan/profil kopyası (taban yok): bayat mı, hesaba ulaşmamış değişiklik mi ---- */
const gorevler = d => (d.plan.tasks || []).map(g => g.id).sort().join();
const g1 = id => ({ id, day: 0, text: id, s: "mat", min: 30, done: false });
async function gecmisli(e) {
  const c = await kisi(e); const u = [];
  u.push(await uygulama(c, "plan", d => ({ plan: { tasks: [g1("a"), g1("silinecek")] } }))); u.push(await uygulama(c, "plan", d => ({ plan: { tasks: [g1("a")] } })));
  return { c, u };
}
test("eski kopya hesaba hiç ulaşmamışsa ezilmez: sunucu birleştirir, silinen görev geri gelmez", async () => {
  const { c, u } = await gecmisli("ulasmamis@ornek.com"); await new Promise(r => setTimeout(r, 5));
  const yerel = Date.now(); await new Promise(r => setTimeout(r, 5)); const son = await uygulama(c, "plan", d => ({ plan: { tasks: [...d.plan.tasks, g1("b")] } })); assert.ok(u[1] < yerel && yerel < son);
  const S = bos(); delete S.sv; delete S.tb; S.plan = { tasks: [g1("a"), g1("silinecek"), g1("yerelde")] }; S.upd.plan = yerel;
  const w = cihaz(c, S); await w.esitle("plan");
  assert.equal(gorevler((await uzak(c, "plan")).d), "a,b,yerelde"); assert.equal(gorevler(w.S), "a,b,yerelde"); assert.equal(w.S.uy.plan, undefined);
  const once = w.h.put; await w.esitle("plan"); assert.equal(w.h.put, once, "ikinci eşitleme yeniden yazmaz");
});
test("yalnız bayat kopya (sürümü geçmişte var) ve geçmişten eski kopya değişiklik sayılmaz: hesaptaki alınır, yazma yapılmaz", async () => {
  for (const sec of [0, 1]) {
    const { c, u } = await gecmisli("bayat" + sec + "@ornek.com"); await uygulama(c, "plan", d => ({ plan: { tasks: [...d.plan.tasks, g1("b")] } }));
    const S = bos(); delete S.sv; delete S.tb; S.plan = { tasks: [g1("a"), g1("silinecek")] }; S.upd.plan = sec ? u[0] : u[0] - 5000;
    const w = cihaz(c, S); await w.esitle("plan"); assert.equal(gorevler(w.S), "a,b"); assert.equal(w.h.put, 0);
  }
});
test("ulaşmamış kopya gönderilirken bağlantı kopar ya da yeni değişiklik olursa hiçbiri kaybolmaz", async () => {
  const { c } = await gecmisli("ulasmamis2@ornek.com"); await new Promise(r => setTimeout(r, 5)); const yerel = Date.now(); await new Promise(r => setTimeout(r, 5)); await uygulama(c, "plan", d => ({ plan: { tasks: [...d.plan.tasks, g1("b")] } }));
  const S = bos(); delete S.sv; delete S.tb; S.plan = { tasks: [g1("a"), g1("yerelde")] }; S.upd.plan = yerel;
  const w = cihaz(c, S); w.h.kayipYanit = 1; await assert.rejects(w.esitle("plan")); assert.equal(gorevler(w.S), "a,yerelde");
  let bir = true; w.h.kanca = async m => { if (m === "PUT" && bir) { bir = false; w.S.plan.tasks.push(g1("gonderirken")); w.S.upd.plan = Date.now(); } };
  await w.yaz("plan"); assert.equal(gorevler((await uzak(c, "plan")).d), "a,b,gonderirken,yerelde"); assert.equal(gorevler(w.S), "a,b,gonderirken,yerelde");
});
test("sürüm geçmişi yalnız sunucunundur ve sınırlıdır", async () => {
  const { c } = await gecmisli("gecmis@ornek.com"); const { d, u } = await uzak(c, "plan"); const r = await cagir(c.tok, "PUT", "veri/plan", { plan: { tasks: [] }, _b: u, _ug: [1, 2, 3] }); assert.equal(r.status, 200);
  const s = (await uzak(c, "plan")).d; assert.ok(!s._ug.includes(1) && s._ug.includes(u)); for (let i = 0; i < 130; i++) await uygulama(c, "plan", x => x); assert.equal((await uzak(c, "plan")).d._ug.length, 120);
});
