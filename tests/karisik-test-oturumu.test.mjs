// Ana sayfadan açılan karışık testin sunucu tarafı, GERÇEK soru API koduyla: hak onaydan sonra bir kez düşer, çift istek tek oturumdur, hak bitince 402,
// yarım test açık kalır ve sürdürmek hak düşürmez. Uygulama: mobile/test/karisik_test_test.dart. Çalıştırma: node --test tests/karisik-test-oturumu.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { kur, tohumla } from "./yardim/soru-v2.mjs";
import { KARISIK } from "../lib/soru-api.js";

const T = await kur(); await T.hazirla();
tohumla(T.DB, 40, { onek: "m", s: "mat", konular: ["Limit"], zorluklar: [2] });
tohumla(T.DB, 40, { onek: "t", s: "turkce", konular: ["Deyimler"], zorluklar: [1] });
let n = 0; const ogr = async () => (await T.giris(`karisik${++n}@ornek.com`)).cookie;
const ac = (ck, istek = T.yeniIstek(), adet = 20) => T.api("oturum", { cookie: ck, govde: { istek, mod: "practice", adet } });
const acik = async ck => (await T.api("acik", { m: "GET", cookie: ck })).j.oturumlar;

test("20 soruluk karışık test: birden çok dersten gelir, hak soru sayısı kadar bir kez düşer, sonraki test 402", async () => {
  const ck = await ogr(), a = await ac(ck);
  assert.equal(a.s, 200); assert.equal(a.j.sorular.length, 20); assert.equal(a.j.kota.kalan, a.j.kota.limit - 20);
  assert.ok(new Set(a.j.sorular.map(q => q.s)).size > 1);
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

/* ---- alana göre ders dağılımı (site mixParts) ---- */
const D = T;
const dersler = [...new Set(Object.values(KARISIK).flat().map(x => x[0]))]; dersler.concat("afizik").forEach(s => tohumla(D.DB, 20, { onek: "a-" + s, s, konular: ["K"], zorluklar: [2] }));
const kar = (ck, karisik, ek = {}) => D.api("oturum", { cookie: ck, govde: { istek: D.yeniIstek(), mod: "practice", adet: 20, karisik, ...ek } });
const say = l => Object.fromEntries(dersler.map(s => [s, l.filter(q => q.s === s).length]).filter(x => x[1]));

test("dağılım tablosu site ile aynı", () => {
  const h = readFileSync("index.html", "utf8"), i = h.indexOf("function mixParts()"), oku = new Function("S", h.slice(i, h.indexOf("\n}", i) + 2) + "; return mixParts();");
  for (const [alan, l] of Object.entries(KARISIK)) { assert.deepEqual(l, oku({ profile: { alan: alan === "TYT" ? "" : alan } }), alan); assert.equal(l.reduce((a, x) => a + x[1], 0), 20, alan); }
});
test("her alan yalnız kendi derslerinden, sitedeki sayılarla 20 soru alır; dersler karışık sırada gelir", async () => {
  for (const alan of Object.keys(KARISIK)) {
    const g = await D.giris(`alan-${alan.toLowerCase()}@ornek.com`), r = await kar(g.cookie, alan); assert.equal(r.s, 200, r.t);
    assert.deepEqual(say(r.j.sorular), Object.fromEntries(dersler.map(s => [s, (KARISIK[alan].find(x => x[0] === s) || [])[1]]).filter(x => x[1])), alan);
    assert.equal(new Set(r.j.sorular.map(q => q.id)).size, 20); assert.equal(r.j.kota.kalan, r.j.kota.limit - 20);
    for (const q of r.j.sorular) assert.ok(!("a" in q) && !("x" in q));
    if (alan === "SAY") assert.notDeepEqual(r.j.sorular.map(q => q.s), KARISIK.SAY.flatMap(([s, n]) => Array(n).fill(s)));
  }
});
test("az hak: karışık listenin kalan hak kadarı gelir ve o kadar düşer", async () => {
  const g = await D.giris("alan-az@ornek.com"); await D.api("oturum", { cookie: g.cookie, govde: { istek: D.yeniIstek(), mod: "practice", adet: 13 } });
  const r = await kar(g.cookie, "SAY"); assert.equal(r.j.sorular.length, r.j.kota.limit - 13); assert.equal(r.j.kota.kalan, 0);
  assert.equal((await kar(g.cookie, "SAY")).s, 402);
});
test("eşzamanlı aynı istek tek oturum ve tek hak; farklı alanla aynı kimlik 409", async () => {
  const g = await D.giris("alan-cift@ornek.com"); D.premiumYap(g.kid); const istek = D.yeniIstek(), [a, b] = await Promise.all([kar(g.cookie, "EA", { istek }), kar(g.cookie, "EA", { istek })]);
  assert.equal(a.j.oturum, b.j.oturum); assert.deepEqual(a.j.sorular.map(q => q.id), b.j.sorular.map(q => q.id)); assert.equal((await kar(g.cookie, "SOZ", { istek })).s, 409);
});
test("karisik geçersiz değerle, deneme modunda ya da başka seçimle birlikte reddedilir", async () => {
  const ck = (await D.giris("alan-kotu@ornek.com")).cookie;
  for (const [k, ek] of [["LGS", {}], ["", {}], ["constructor", {}], [1, {}], ["SAY", { mod: "exam" }], ["SAY", { ders: "mat" }], ["SAY", { ara: "kelime" }], ["SAY", { zorluk: 1 }], ["SAY", { bolumler: [{ bolum: "A", ders: "mat", adet: 20 }] }], ["SAY", { yeni: true }], ["SAY", { adet: 51 }]]) { const r = await kar(ck, k, ek); assert.equal(r.s, 400, JSON.stringify([k, ek])); }
});

/* ---- site buildSet kuralı: önce hiç çözülmemiş, yetmezse en uzun süredir görülmeyen; bildirilen soru gelmez; stok azsa başka dersle doldurulmaz ---- */
const cevapla = async (ck, r, idler) => { for (const id of idler) assert.equal((await T.api("cevap", { cookie: ck, govde: { oturum: r.j.oturum, soru: id, secim: 1 } })).s, 200); };
const havuz = f => { const once = T.DB.db.prepare("SELECT id, durum FROM soru").all(); T.DB.db.exec("UPDATE soru SET durum = 'bekliyor'"); const ac = T.DB.db.prepare("UPDATE soru SET durum = 'onayli' WHERE id IN (SELECT id FROM soru WHERE s = ? ORDER BY id LIMIT ?)"); return (async () => { for (const [s, n] of Object.entries(f.stok)) ac.run(s, n); try { await f.is(); } finally { const g = T.DB.db.prepare("UPDATE soru SET durum = ? WHERE id = ?"); for (const x of once) g.run(x.durum, x.id); } })(); };
const idler = r => r.j.sorular.map(q => q.id);
test("önce çözülmemiş sorular gelir; bitince en eski çözülen döner", () => havuz({ stok: { ingilizce: 14, turkce: 4, mat: 4 }, is: async () => {
  const g = await T.giris("taze@ornek.com"); T.premiumYap(g.kid);
  const mat = r => r.j.sorular.filter(q => q.s === "mat").map(q => q.id).sort();
  const a = await kar(g.cookie, "DIL"), m1 = mat(a); assert.equal(m1.length, 2); await cevapla(g.cookie, a, m1);
  const b = await kar(g.cookie, "DIL"), m2 = mat(b); assert.equal(m2.length, 2); assert.equal(m2.filter(x => m1.includes(x)).length, 0, "çözülmüş soru, çözülmemişi varken gelmez"); await cevapla(g.cookie, b, [m2[1], m2[0]]);
  T.DB.db.prepare("UPDATE soru_oturum_soru SET cevap_zamani = CASE soru_id WHEN ? THEN 10 WHEN ? THEN 20 WHEN ? THEN 30 ELSE 40 END WHERE dogru IS NOT NULL AND soru_id IN (?, ?, ?, ?)").run(m2[0], m1[1], m1[0], ...m1, ...m2);
  assert.deepEqual(mat(await kar(g.cookie, "DIL")), [m2[0], m1[1]].sort(), "hepsi çözülmüşse en uzun süredir görülmeyenler");
} }));
test("stok az: ders başına eldeki kadar, eksik başka dersle dolmaz; hak gelen soru kadar düşer; bildirilen soru ne gelir ne sayılır", () => havuz({ stok: { ingilizce: 4, turkce: 2, mat: 1, afizik: 9, fizik: 9 }, is: async () => {
  const g = await T.giris("azstok@ornek.com"), a = await kar(g.cookie, "DIL");
  assert.deepEqual(say(a.j.sorular), { ingilizce: 4, turkce: 2, mat: 1 }); assert.equal(a.j.kota.kalan, a.j.kota.limit - 7);
  const x = a.j.sorular.find(q => q.s === "ingilizce").id; await cevapla(g.cookie, a, [x]); assert.equal((await T.api("rapor", { cookie: g.cookie, govde: { soru: x, neden: "cevap" } })).s, 200);
  const o = await T.api("ozet", { m: "GET", cookie: g.cookie }); assert.equal(o.j.dersler.ingilizce.toplam, 4, "genel sayı değişmez"); assert.deepEqual(o.j.bildirilen, { ingilizce: 1 });
  const b = await kar(g.cookie, "DIL"); assert.deepEqual(say(b.j.sorular), { ingilizce: 3, turkce: 2, mat: 1 }); assert.ok(!idler(b).includes(x)); assert.equal(b.j.kota.kalan, a.j.kota.kalan - 6);
  const y = await T.giris("baska@ornek.com"); assert.deepEqual((await T.api("ozet", { m: "GET", cookie: y.cookie })).j.bildirilen, {}, "başkasının bildirimi sayılmaz");
} }));
test("en kalabalık alanda bile açılış 50 sorgu sınırının altında kalır", () => havuz({ stok: Object.fromEntries(dersler.map(s => [s, 1])), is: async () => {
  const g = await T.giris("sorgu@ornek.com"); await kar(g.cookie, "SOZ"); const once = T.DB.sayac.prepare; await kar(g.cookie, "SOZ"); const n = T.DB.sayac.prepare - once; assert.ok(n < 45, "sorgu: " + n);
} }));
test("bütün soruları çözmüş öğrencide ve bakım silmeleri de denk gelince açılış 45 sorgunun altında", () => havuz({ stok: Object.fromEntries(dersler.map(s => [s, 1])), is: async () => {
  const g = await T.giris("hepsi@ornek.com"), a = await kar(g.cookie, "SOZ"); await cevapla(g.cookie, a, idler(a));
  const eski = Math.random; Math.random = () => 0;   // hız sınırı ve olay kaydı bakım silmeleri kesin çalışsın
  try { const once = T.DB.sayac.prepare, b = await kar(g.cookie, "SOZ"), n = T.DB.sayac.prepare - once; assert.equal(b.j.sorular.length, 8); assert.ok(n < 45, "sorgu: " + n); } finally { Math.random = eski; }
} }));
