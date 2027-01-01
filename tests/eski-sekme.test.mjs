// Canlı site (Avlu, 1 Ocak 2027) ve uygulama koşullu yazar. 1 Ocak öncesinden açık kalmış sekmeler (f390054b eşitleme kodu) belgenin tamamını yazar; sunucu ikisini birleştirir.
// Yeni sürüm yayınlandıktan sonra açık kalmış ESKİ sekme (canlıdaki f390054b'nin gerçek eşitleme kodu) + güncel site (index.html'deki gerçek blok) + mobil uygulama
// (gerçek /api/soru oturumu; yanlışı sunucu yazar) + kopan bağlantı + tekrar gönderme. Hesap sunucusu gerçektir (node:sqlite). Hepsi aynı hesapta, aynı sorularda.
import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import vm from "node:vm";
import { kur, tohumla } from "./yardim/soru-v2.mjs"; import { eskiBirles, kayitBirles, farkliMi } from "../lib/eski-sekme.js"; import { defterIsle, zamanKimlik } from "../lib/yanlis-defteri.js";

const T = await kur(); await T.hazirla(); tohumla(T.DB, 12, { onek: "es", s: "mat", konular: ["Sayılar"], zorluklar: [2] }); const DB = T.DB.db;
const { onRequest } = await import("../functions/api/hesap/[[yol]].js"); let ipn = 0;
const cagir = (tok, yontem, yol, govde) => onRequest({ request: new Request("https://akeakademi.com/api/hesap/" + yol, { method: yontem, headers: { "content-type": "application/json", authorization: "Bearer " + tok, "cf-connecting-ip": "10.8.0." + (++ipn % 250) }, body: govde === undefined ? undefined : JSON.stringify(govde) }), env: T.env, params: { yol: yol.split("/") } });
const kisi = async e => { const g = await T.giris(e); T.premiumYap(g.kid); return { ...g, tok: decodeURIComponent(/^ake_s=([^;]*)/.exec(g.cookie)[1]) }; };
const belge = (c, a = "mistakes") => { const r = DB.prepare("SELECT json, u FROM veri WHERE kid = ? AND alan = ?").get(c.kid, a); return r ? { ...JSON.parse(r.json), u: r.u } : null; };
const defter = c => (belge(c) || { mistakes: {} }).mistakes, sayac = c => Object.fromEntries(Object.entries(defter(c)).map(([k, m]) => [k, m.n]).sort());
const ESKI = fs.readFileSync(new URL("./eski-surum/web-f390054b.js", import.meta.url), "utf8"), html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
const kes = (b, son) => { const i = html.indexOf(b); assert.ok(i > 0, b); return html.slice(i, html.indexOf(son, i) + son.length); };
const YENI = fs.readFileSync(new URL("./eski-surum/kosullu-istemci.js", import.meta.url), "utf8");
const soru = id => ({ id, s: "mat", t: "Sayılar", d: 2, q: "?", o: ["1", "2", "3", "4", "5"], a: 1, x: "" }), kopya = o => (o === undefined ? undefined : JSON.parse(JSON.stringify(o)));
/* tek ortak saat: her olay ayrı milisaniyede olur (gerçekteki gibi), sunucu saatiyle aynı */
let saat = Date.now() - 5e6; const simdi = () => ++saat; const asilNow = Date.now; Date.now = simdi; class D extends Date { constructor(...a) { super(...(a.length ? a : [simdi()])); } static now() { return simdi(); } }
test.after(() => { Date.now = asilNow; });
const bosS = () => ({ upd: {}, profile: { name: "" }, exams: [], mistakes: {}, plan: { tasks: [] }, cards: {}, myCards: [], aiQs: [], reports: {}, daily: {}, para: { times: [] }, ans: {}, topic: {}, sv: {}, tb: {} });
const ortak = (S, h) => ({ S, Date: D, Math, Object, Array, Set, JSON, TextEncoder, String, Number, Promise, clone: kopya, dayKey: d => new Date(d ? +d : simdi()).toISOString().slice(0, 10), normalize() { }, saveLocal() { }, render() { }, rozetSoon() { }, memSoon() { }, paintSave() { }, wqPlanla() { }, setTimeout: () => 0, clearTimeout() { }, HESAP: { user: { id: h.kid } }, IN_CLAUDE: false, SAHIP_KONTROL: false, yerelSahipUyumu: () => true, statsSenkron: async () => { } });

function eskiSekme(c) {   // canlıdaki sürümün gerçek kodu
  const S = bosS(), h = { kid: c.kid, kopar: 0, put: 0 }, zaman = [];
  const f = vm.runInNewContext("let dirty = new Set(), saveTimer = 0; const cloud = { col: null, writable: null, busy: false, state: '' };\n" + ESKI + "\n({ addMistake, tekrarDogru, touch, flush, hesapEsitle, cloud, kirli: () => dirty.size })", { ...ortak(S, h), setTimeout: (g, ms) => { zaman.push([g, ms]); return zaman.length; },
    hesapIstek: async yol => { const r = await cagir(c.tok, "GET", yol); return { r, j: await r.json() }; },
    fetch: async (u, o) => { h.put++; const r = await cagir(c.tok, o.method, u.replace("/api/hesap/", ""), JSON.parse(o.body)); if (h.kopar > 0) { h.kopar--; throw new TypeError("bağlantı koptu"); } return r; } });
  const w = { S, h, f, ac: () => f.hesapEsitle(), yanlis: (id, s = 0) => f.addMistake(soru(id), s),
    /* 6 sn'lik yazma + (409 gelirse) 1,5 sn sonraki yeniden okuma */
    yaz: async () => { zaman.length = 0; await f.flush(); const g = zaman.filter(([, ms]) => ms === 1500).map(([x]) => x); zaman.length = 0; if (g.length) await f.hesapEsitle(); /* zamanlayıcının çağırdığı iş; bitmesi beklenir */ } };
  return w;
}
function yeniSekme(c) {
  const S = bosS(), h = { kid: c.kid, kopar: 0 };
  const f = vm.runInNewContext(YENI + "\n({ alanYaz, alanAl, addMistake })", { ...ortak(S, h), AREA: { profile: ["profile"], exams: ["exams"], mistakes: ["mistakes"], plan: ["plan"], cards: ["cards", "myCards"], ai: ["aiQs"], reports: ["reports"] }, hesapKimlik: () => c.kid, touch: a => { S.upd[a] = simdi(); }, pack: a => ({ _u: S.upd[a], ...Object.fromEntries({ cards: ["cards", "myCards"], ai: ["aiQs"] }[a] ? { cards: ["cards", "myCards"], ai: ["aiQs"] }[a].map(k => [k, S[k]]) : [[a, S[a]]]) }),
    hesapIstek: async (yol, o = {}) => { const r = await cagir(c.tok, o.method || "GET", yol, o.body ? JSON.parse(o.body) : undefined); if (o.method === "PUT" && h.kopar > 0) { h.kopar--; throw new TypeError("yanıt kayboldu"); } return { r, j: await r.json() }; } });
  return { S, h, f, yanlis: (id, s = 0) => f.addMistake(soru(id), s), dokun: (a = "mistakes") => { S.upd[a] = simdi(); },
    yaz: async (a = "mistakes") => { const b = belge(c, a); if (b && S.sv[a] !== b.u) { const { u, ...d } = b; if (f.alanAl(a, d, u)) await f.alanYaz(a); } else if (S.upd[a] && S.upd[a] !== S.sv[a]) await f.alanYaz(a); } };
}
/* mobil uygulama: gerçek soru oturumu; ilerleme çağrısını iki kez gönderir (tekrar gönderme) */
const uygulama = async (c, id, cift = 1) => {
  const o = (await T.api("oturum", { cookie: c.cookie, govde: { istek: T.yeniIstek(), mod: "practice", adet: 12, ders: "mat" } })).j, a = DB.prepare("SELECT a FROM soru WHERE id = ?").get(id).a;
  assert.ok(o.sorular.some(s => s.id === id)); const r = await T.api("cevap", { cookie: c.cookie, govde: { oturum: o.oturum, soru: id, secim: (a + 1) % 5 } }); assert.equal(r.s, 200);
  for (let k = 0; k <= cift; k++) assert.equal((await T.api("ilerleme", { cookie: c.cookie, govde: { oturum: o.oturum, tz: 180 } })).s, 200); await T.api("bitir", { cookie: c.cookie, govde: { oturum: o.oturum } });
};
const Q = "es-0";

test("1) eski sekme yanlış yapar: telefonda ve güncel sitede eklenen kayıtlar silinmez, sayaç doğru, kimlikler kaybolmaz", async () => {
  const c = await kisi("es1@ornek.com"), e = eskiSekme(c), w = yeniSekme(c);
  w.yanlis(Q); await w.yaz(); await e.ac(); assert.equal(e.S.mistakes[Q].n, 1);
  await uygulama(c, "es-1"); w.yanlis(Q); w.yanlis("es-2"); await w.yaz();   // eski sekme bunları görmedi
  e.yanlis(Q); await e.yaz();
  assert.deepEqual(sayac(c), { "es-0": 3, "es-1": 1, "es-2": 1 }); assert.equal(defter(c)[Q].e.length, 3);
  assert.equal(e.S.mistakes[Q].n, 3, "409'dan sonra eski sekme birleşmiş belgeyi aldı"); assert.ok(e.S.mistakes["es-1"]);
  await w.yaz(); assert.equal(w.S.mistakes[Q].n, 3);
});
test("2) eski sekme aynı belgeyi tekrar tekrar gönderir (başka soru, plan, kopan bağlantı): aynı yanlış bir kez sayılır", async () => {
  const c = await kisi("es2@ornek.com"), e = eskiSekme(c); await e.ac(); e.yanlis(Q); e.h.kopar = 2; await e.yaz(); await e.yaz(); await e.yaz();
  assert.deepEqual(sayac(c), { "es-0": 1 }); e.yanlis("es-3"); await e.yaz(); e.f.touch("mistakes"); await e.yaz(); assert.deepEqual(sayac(c), { "es-0": 1, "es-3": 1 });
  e.yanlis(Q); await e.yaz(); e.yanlis(Q); await e.yaz(); assert.equal(sayac(c)[Q], 3);
});
test("3) uygulama + güncel site + iki eski sekme aynı anda aynı soruyu yanlış yapar: 4 yanlış, sayaç 4", async () => {
  const c = await kisi("es3@ornek.com"), a = eskiSekme(c), b = eskiSekme(c), w = yeniSekme(c); await a.ac(); await b.ac();
  a.yanlis(Q); b.yanlis(Q); w.yanlis(Q);
  await Promise.all([a.yaz(), b.yaz(), w.yaz().catch(() => w.yaz()), uygulama(c, Q)]); await w.yaz(); assert.equal(sayac(c)[Q], 4);
});
test("4) eski sürümden kalma kayıtlar (kimliksiz, n = 4): bayat kopya yeni yanlış sayılmaz, yeni yanlışlar sayılır", async () => {
  const c = await kisi("es4@ornek.com"), t0 = simdi(), eski = { q: soru(Q), n: 4, ts: t0, ok: 0, learned: false, last: 0, dk: "2026-01-01" };
  DB.prepare("INSERT INTO veri (kid, alan, json, u) VALUES (?, 'mistakes', ?, ?)").run(c.kid, JSON.stringify({ _u: t0, mistakes: { [Q]: eski } }), t0);
  const e = eskiSekme(c), w = yeniSekme(c); await e.ac(); await w.yaz(); w.yanlis(Q); await w.yaz(); assert.equal(sayac(c)[Q], 5);
  e.yanlis("es-4"); await e.yaz(); assert.deepEqual(sayac(c), { "es-0": 5, "es-4": 1 });   // Q'nun eski kopyası da gitti
  e.yanlis(Q); await e.yaz(); assert.equal(sayac(c)[Q], 6);
});
test("5) öğrenildi: bayat eski sekme işareti geri almaz; eski sekmede sonradan yanlış yapılırsa soru yeniden açılır", async () => {
  const c = await kisi("es5@ornek.com"), e = eskiSekme(c), w = yeniSekme(c); w.yanlis(Q); await w.yaz(); await e.ac();
  w.S.mistakes[Q].learned = true; w.dokun(); await w.yaz(); e.yanlis("es-5"); await e.yaz(); assert.equal(defter(c)[Q].learned, true);
  e.yanlis(Q); await e.yaz(); assert.equal(defter(c)[Q].learned, false); assert.equal(sayac(c)[Q], 2);
  e.S.mistakes[Q].learned = true; e.f.touch("mistakes"); await e.yaz(); assert.equal(defter(c)[Q].learned, true, "eski sekmedeki Öğrendim de işlenir"); assert.equal(sayac(c)[Q], 2);
});
test("6) sıfırlama: güncel sitede sıfırlanan defteri ve denemeleri açık eski sekme geri getiremez; sonraki yanlışı kaydedilir", async () => {
  const c = await kisi("es6@ornek.com"), e = eskiSekme(c), w = yeniSekme(c); w.yanlis(Q); w.S.exams.push({ id: "d1", date: simdi(), net: 5 }); w.S.upd.exams = simdi(); await w.yaz(); await w.yaz("exams"); await e.ac();
  w.S.mistakes = {}; w.S.exams = []; w.dokun(); w.S.upd.exams = simdi(); await w.yaz(); await w.yaz("exams"); assert.deepEqual(sayac(c), {});
  e.yanlis("es-6"); e.f.touch("exams"); await e.yaz(); assert.deepEqual(sayac(c), { "es-6": 1 }); assert.deepEqual(belge(c, "exams").exams, []);
  await uygulama(c, Q); e.yanlis("es-7"); await e.yaz(); assert.deepEqual(sayac(c), { "es-0": 1, "es-6": 1, "es-7": 1 }, "araya uygulama yazınca da sıfırlama anı korunur");
});
test("7) eski sekmede sıfırlama çalışmaya devam eder; eskimiş sıfırlama yeni kaydı silmez", async () => {
  const c = await kisi("es7@ornek.com"), e = eskiSekme(c), w = yeniSekme(c); w.yanlis(Q); await w.yaz(); await e.ac();
  const eski = simdi(); w.yanlis(Q); await w.yaz(); assert.equal((await cagir(c.tok, "PUT", "veri/mistakes", { _u: eski, mistakes: {} })).status, 409); assert.equal(sayac(c)[Q], 2);
  e.S.mistakes = {}; e.f.touch("mistakes"); await e.yaz(); assert.deepEqual(sayac(c), {});
});
test("8) denemeler: eski sekme, telefondaki deneme kaydını silemez; aynı deneme iki kez eklenmez", async () => {
  const c = await kisi("es8@ornek.com"), e = eskiSekme(c), w = yeniSekme(c); await e.ac(); w.S.exams.push({ id: "m:1", date: simdi(), net: 7 }); w.S.upd.exams = simdi(); await w.yaz("exams");
  e.S.exams.push({ id: "e1", date: simdi(), net: 3, qs: [1] }); e.f.touch("exams"); await e.yaz(); e.f.touch("exams"); await e.yaz();
  assert.deepEqual(belge(c, "exams").exams.map(x => x.id), ["m:1", "e1"]); assert.equal(e.S.exams.length, 2);
});
test("9) rastgele 80 senaryo: eski + güncel sekmeler, uygulama, kopan yanıt, tekrar gönderme; sayaç her soruda gerçek yanlış sayısı", async () => {
  let t = 77; const r = n => (t = (t * 1103515245 + 12345) & 0x7fffffff) % n;
  for (let sen = 0; sen < 80; sen++) {
    const c = await kisi(`es9-${sen}@ornek.com`), E = [eskiSekme(c), eskiSekme(c)], W = [yeniSekme(c), yeniSekme(c)], gercek = {}; for (const e of E) await e.ac();
    const say = id => { gercek[id] = (gercek[id] || 0) + 1; }, yazE = e => e.yaz(), yazW = async w => { try { await w.yaz(); } catch (x) { if (x.code !== "network" && x.message !== "yanıt kayboldu") throw x; } }, bekleyen = E.map(() => new Set());
    for (let k = 0; k < 22; k++) {
      const is = r(9), id = "es-" + r(3), i = r(2);
      if (is < 3) { if (bekleyen[i].has(id)) { await yazE(E[i]); if (!E[i].f.kirli()) bekleyen[i].clear(); else continue; } E[i].yanlis(id, r(5)); say(id); bekleyen[i].add(id); }   // aynı soru, araya eşitleme girmeden iki kez yapılmaz (6 sn)
      else if (is < 5) { W[i].yanlis(id, r(5)); say(id); }
      else if (is === 5) { await uygulama(c, id, r(3)); say(id); }
      else if (is === 6) { E[i].h.kopar = 1; await yazE(E[i]); W[i].h.kopar = 1; await yazW(W[i]); }
      else { await Promise.all([yazE(E[0]), yazE(E[1]), yazW(W[0]), yazW(W[1])]); E.forEach((e, j) => { if (!e.f.kirli()) bekleyen[j].clear(); }); }
    }
    for (let k = 0; k < 5; k++) { for (const e of E) { e.h.kopar = 0; await yazE(e); } for (const w of W) { w.h.kopar = 0; await yazW(w); } }
    assert.deepEqual(sayac(c), Object.fromEntries(Object.entries(gercek).sort()), "senaryo " + sen);
    for (const w of W) assert.deepEqual(kopya(w.S.mistakes), kopya(defter(c)), "güncel sekme, senaryo " + sen);
  }
});
test("10) sayaç hiçbir durumda gerçek sayıyı aşmaz: eski sekme çevrimdışı aynı soruyu 3 kez yanlış yapar, o sırada başka cihaz da yapar", async () => {
  const c = await kisi("es10@ornek.com"), e = eskiSekme(c), w = yeniSekme(c); w.yanlis(Q); await w.yaz(); await e.ac();
  e.yanlis(Q); e.yanlis(Q); e.yanlis(Q); await e.yaz(); assert.equal(sayac(c)[Q], 4, "tek başına: tam");
  await e.yaz(); await w.yaz(); e.yanlis(Q); e.yanlis(Q); w.yanlis(Q); await w.yaz(); await e.yaz(); const n = sayac(c)[Q]; assert.ok(n >= 6 && n <= 7, "gerçek 7; bilinen tek sınır, en çok 1 eksik: " + n);
});
test("11) birleştirme kuralı: bozuk girdi, 250 kayıt sınırı, __proto__, farkliMi", () => {
  const k = { q: soru("a"), n: 1, ts: 5, ok: 0, learned: false, last: 0, dk: "x" };
  assert.deepEqual(eskiBirles("mistakes", null, { mistakes: { a: k, b: null, c: 5 } }), { mistakes: { a: { ...k, e: [zamanKimlik(5)] } } });
  const cok = Object.fromEntries(Array.from({ length: 260 }, (_, i) => ["k" + i, { ...k, ts: i + 1 }])); assert.equal(Object.keys(eskiBirles("mistakes", { mistakes: cok }, { mistakes: { son: { ...k, ts: 999 } } }).mistakes).length, 250);
  const p = eskiBirles("mistakes", {}, JSON.parse('{"mistakes":{"__proto__":{"q":{"id":"x"},"n":1,"ts":1}}}')); assert.equal({}.n, undefined); assert.ok(Object.keys(p.mistakes).includes("__proto__"));
  const x = kayitBirles({ ...k, n: 2, e: ["z1", "z2"] }, { ...k, n: 2, ts: 9, e: undefined }); assert.equal(x.n, 3); assert.equal(farkliMi("mistakes", { mistakes: { a: k } }, { mistakes: { a: { ...k, e: ["t5"] } } }), false);
});
test("14) tanınmayan ek alanlar iki taraftan da korunur; istemci sıfırlama anı (_sf) uyduramaz", () => {
  assert.deepEqual(eskiBirles("exams", { exams: [], h: 1, ortak: "hesap" }, { exams: [], g: 2, ortak: "gelen", _sf: 9e15 }), { exams: [], h: 1, g: 2, ortak: "hesap" });
});
test("12) eski sürümden kalma kayıt: eski sekmenin çevrimdışı yanlışı, daha sonra güncel sitede veya uygulamada yapılan yanlıştan sonra ulaşsa da sayılır", async () => {
  for (const [i, sonra] of [async (c, w) => { w.yanlis(Q); await w.yaz(); }, async c => uygulama(c, Q)].entries()) {
    const c = await kisi(`es12-${i}@ornek.com`), t0 = simdi(); DB.prepare("INSERT INTO veri (kid, alan, json, u) VALUES (?, 'mistakes', ?, ?)").run(c.kid, JSON.stringify({ _u: t0, mistakes: { [Q]: { q: soru(Q), n: 4, ts: t0, ok: 0, learned: false, last: 0, dk: "2026-01-01" } } }), t0);
    const e = eskiSekme(c), w = yeniSekme(c); await e.ac(); await w.yaz(); e.yanlis(Q); /* henüz gitmedi */ await sonra(c, w); await e.yaz(); assert.equal(sayac(c)[Q], 6, ["güncel site", "uygulama"][i]);
  }
});
test("13) eski sürümden kalma kayıt: hesaptakinden de eski bir kopya (n = 3) yeni yanlış sayılmaz", async () => {
  const c = await kisi("es13@ornek.com"), t3 = simdi(), t4 = simdi(), m = (n, ts) => ({ q: soru(Q), n, ts, ok: 0, learned: false, last: 0, dk: "2026-01-01" });
  DB.prepare("INSERT INTO veri (kid, alan, json, u) VALUES (?, 'mistakes', ?, ?)").run(c.kid, JSON.stringify({ _u: t4, mistakes: { [Q]: m(4, t4) } }), t4);
  const e = eskiSekme(c); await e.ac(); e.S.mistakes = { [Q]: m(3, t3) }; e.yanlis("es-8"); await e.yaz(); assert.deepEqual(sayac(c), { "es-0": 4, "es-8": 1 });
});
/* ---- plan, profil, kartlar, AI soruları, bildirimler ---- */
const gorev = (id, ek = {}) => ({ id, day: 0, text: id, s: "mat", min: 30, done: false, ...ek }), planOf = c => Object.fromEntries(((belge(c, "plan") || {}).plan || { tasks: [] }).tasks.map(t => [t.id, t]));
const kart = (b, due) => ({ b, due }), KG = 86400000;
test("15) plan: eski sekme telefonda eklenen görevi silemez, bayat değer yazamaz; kendi eklediği ve işaretlediği korunur; güncel sitede silinen görev geri gelmez", async () => {
  const c = await kisi("es15@ornek.com"), e = eskiSekme(c), w = yeniSekme(c); w.S.plan.tasks.push(gorev("a"), gorev("b"), gorev("sil")); w.dokun("plan"); await w.yaz("plan"); await e.ac(); assert.equal(e.S.plan.tasks.length, 3);
  w.S.plan.tasks.push(gorev("telefon")); w.S.plan.tasks = w.S.plan.tasks.filter(t => t.id !== "sil"); w.S.plan.tasks[0].done = true; w.S.plan.tasks[0].text = "yeni metin"; w.dokun("plan"); await w.yaz("plan");
  e.S.plan.tasks[1].done = true; e.S.plan.tasks.push(gorev("eskiden")); e.f.touch("plan"); await e.yaz();
  const p = planOf(c); assert.deepEqual(Object.keys(p).sort(), ["a", "b", "eskiden", "telefon"]); assert.equal(p.a.done, true); assert.equal(p.a.text, "yeni metin"); assert.equal(p.b.done, true);
  assert.deepEqual(e.S.plan.tasks.map(t => t.id).sort(), ["a", "b", "eskiden", "telefon"], "eski sekme birleşmiş planı aldı");
});
test("16) plan: eski sekmenin boş yazması görevleri silmez; aynı görevin farklı alanları iki taraftan da kalır; tekrar gönderme çoğaltmaz", async () => {
  const c = await kisi("es16@ornek.com"), e = eskiSekme(c), w = yeniSekme(c); w.S.plan.tasks.push(gorev("a")); w.dokun("plan"); await w.yaz("plan"); await e.ac();
  w.S.plan.tasks[0].day = 3; w.dokun("plan"); await w.yaz("plan"); e.S.plan.tasks[0].text = "eski sekmede düzenlendi"; e.f.touch("plan"); e.h.kopar = 2; await e.yaz(); await e.yaz(); await e.yaz();
  assert.deepEqual(planOf(c), { a: gorev("a", { day: 3, text: "eski sekmede düzenlendi" }) });
  e.S.plan.tasks = []; e.f.touch("plan"); await e.yaz(); assert.equal(Object.keys(planOf(c)).length, 1); assert.equal(e.S.plan.tasks.length, 1);
});
test("17) profil: eski sekme tek alan değiştirir, telefonda değişen hedef puan ve ad bayat kopyayla geri alınmaz", async () => {
  const c = await kisi("es17@ornek.com"), e = eskiSekme(c), w = yeniSekme(c); w.S.profile = { name: "Ali", alan: "SAY", gunluk: 40, ok: true }; w.dokun("profile"); await w.yaz("profile"); await e.ac();
  w.S.profile = { ...w.S.profile, name: "Ali Kaan", hedefPuan: 450 }; w.dokun("profile"); await w.yaz("profile"); e.S.profile.gunluk = 60; e.f.touch("profile"); await e.yaz();
  assert.deepEqual(belge(c, "profile").profile, { name: "Ali Kaan", alan: "SAY", gunluk: 60, ok: true, hedefPuan: 450 }); assert.equal(e.S.profile.hedefPuan, 450);
});
test("18) kartlar: iki tarafta çalışılan kartlar kalır, aynı kartta en son çalışma kazanır, kendi kartın silinmez; AI soruları ve bildirimler birleşir", async () => {
  const c = await kisi("es18@ornek.com"), e = eskiSekme(c), w = yeniSekme(c), z = simdi(); w.S.cards = { k1: kart(2, z - KG + 2 * KG), k2: kart(1, z - 5000 + 600000) }; w.S.myCards = [{ id: "m1", f: "x", b: "y" }]; w.dokun("cards"); await w.yaz("cards"); await e.ac();
  w.S.cards.k1 = kart(3, simdi() + 4 * KG); w.S.cards.k3 = kart(1, simdi() + KG); w.S.myCards.push({ id: "m2", f: "q", b: "w" }); w.dokun("cards"); await w.yaz("cards");
  e.S.cards.k2 = kart(2, simdi() + 2 * KG); e.S.myCards.push({ id: "m3", f: "e", b: "r" }); e.f.touch("cards"); e.S.aiQs.push({ id: "ai1" }); e.S.reports.q9 = { r: "yanlis", ts: 5 }; e.f.touch("ai", "reports"); w.S.aiQs.push({ id: "ai2" }); w.dokun("ai"); await w.yaz("ai"); await e.yaz();
  const b = belge(c, "cards"); assert.deepEqual(Object.keys(b.cards).sort(), ["k1", "k2", "k3"]); assert.equal(b.cards.k1.b, 3); assert.equal(b.cards.k2.b, 2); assert.deepEqual(b.myCards.map(x => x.id).sort(), ["m1", "m2", "m3"]);
  e.S.cards.k3 = kart(1, simdi() + 600000); e.f.touch("cards"); await e.yaz(); const son = belge(c, "cards").cards.k3; assert.ok(son.due < simdi() + 700000, "sonradan bilinemeyen kart erken tekrara döner");
  assert.deepEqual(belge(c, "ai").aiQs.map(x => x.id).sort(), ["ai1", "ai2"]); assert.deepEqual(belge(c, "reports").reports, { q9: { r: "yanlis", ts: 5 } });
});
test("19) eski sekmede Sıfırla: bütün alanlar gerçekten sıfırlanır; başka bir eski sekme silinenleri geri getiremez", async () => {
  const c = await kisi("es19@ornek.com"), e = eskiSekme(c), b2 = eskiSekme(c), w = yeniSekme(c); w.S.profile = { name: "Ali", alan: "SAY", ok: true }; w.S.plan.tasks.push(gorev("a")); w.S.cards = { k1: kart(1, simdi() + KG) }; for (const a of ["profile", "plan", "cards"]) { w.dokun(a); await w.yaz(a); }
  await e.ac(); await b2.ac(); Object.assign(e.S, { profile: { name: "", alan: "SAY" }, plan: { tasks: [] }, cards: {}, myCards: [] }); e.f.touch("profile", "plan", "cards"); await e.yaz();
  assert.deepEqual(planOf(c), {}); assert.deepEqual(belge(c, "cards").cards, {}); assert.equal(belge(c, "profile").profile.name, "");
  b2.S.plan.tasks.push(gorev("sonra")); b2.f.touch("plan", "cards", "profile"); await b2.yaz(); assert.deepEqual(Object.keys(planOf(c)), ["sonra"]); assert.deepEqual(belge(c, "cards").cards, {}); assert.equal(belge(c, "profile").profile.name, "");
  await w.yaz("plan"); assert.deepEqual(w.S.plan.tasks.map(t => t.id), ["sonra"]);
});
test("20) saati ileri olan eski sekme sonsuz 409 döngüsüne girmez ve veri silmez", async () => {
  const c = await kisi("es20@ornek.com"), w = yeniSekme(c); w.S.plan.tasks.push(gorev("a")); w.dokun("plan"); await w.yaz("plan");
  for (const [ileri, kod] of [[300000, 409], [7200000, 200]]) { const u = Date.now() + ileri, r = await cagir(c.tok, "PUT", "veri/plan", { _u: u, plan: { tasks: [gorev("s" + ileri)] } }); assert.equal(r.status, kod); if (kod === 409) assert.ok(belge(c, "plan").u > u, "sekme birleşmiş belgeyi alabilir"); }
  assert.deepEqual(Object.keys(planOf(c)).sort(), ["a", "s300000", "s7200000"]);
});
test("21) rastgele 60 senaryo (2 eski + 2 güncel sekme, kopan yanıt): eklenen hiçbir görev ve çalışılan hiçbir kart kaybolmaz, silinen geri gelmez, bütün güncel sekmeler aynı", async () => {
  let t = 5; const r = n => (t = (t * 1103515245 + 12345) & 0x7fffffff) % n;
  for (let sen = 0; sen < 60; sen++) {
    const c = await kisi(`es21-${sen}@ornek.com`), E = [eskiSekme(c), eskiSekme(c)], W = [yeniSekme(c), yeniSekme(c)], olmali = new Set(), silinen = new Set(), sonKart = {}; let no = 0; for (const e of E) await e.ac();
    const yazW = async w => { for (const a of ["plan", "cards"]) try { await w.yaz(a); } catch (x) { if (x.code !== "network" && x.message !== "yanıt kayboldu") throw x; } }, hepsi = [...E, ...W], dokun = (x, a) => (x.dokun ? x.dokun(a) : x.f.touch(a));
    for (let k = 0; k < 25; k++) {
      const x = hepsi[r(4)], is = r(7), w = W[r(2)];
      if (is < 2) { const id = "g" + no++; x.S.plan.tasks.push(gorev(id)); olmali.add(id); dokun(x, "plan"); }
      else if (is === 2 && x.S.plan.tasks.length) { const g = x.S.plan.tasks[r(x.S.plan.tasks.length)]; g.text = "m" + no++; dokun(x, "plan"); }
      else if (is === 3) { const id = "k" + r(4), z = simdi(), b = 1 + r(5); x.S.cards = { ...x.S.cards, [id]: kart(b, b === 1 ? z + 600000 : z + [0, 1, 2, 4, 8, 16][b] * KG) }; sonKart[id] = z; dokun(x, "cards"); }
      else if (is === 4) { await yazW(w); if (w.S.plan.tasks.length) { const g = w.S.plan.tasks[r(w.S.plan.tasks.length)]; if (belge(c, "plan") && planOf(c)[g.id]) { w.S.plan.tasks = w.S.plan.tasks.filter(y => y !== g); silinen.add(g.id); w.dokun("plan"); await yazW(w); } } }
      else if (is === 5) { E[r(2)].h.kopar = 1; w.h.kopar = 1; }
      else await Promise.all([E[0].yaz(), E[1].yaz(), yazW(W[0]), yazW(W[1])]);
    }
    for (let k = 0; k < 6; k++) { for (const e of E) { e.h.kopar = 0; await e.yaz(); } for (const w of W) { w.h.kopar = 0; await yazW(w); } }
    const p = planOf(c); for (const id of olmali) if (!silinen.has(id)) assert.ok(p[id], `senaryo ${sen}: ${id} kayboldu`);
    const kk = (belge(c, "cards") || { cards: {} }).cards; for (const [id, z] of Object.entries(sonKart)) assert.ok(Math.abs((kk[id].b === 1 ? kk[id].due - 600000 : kk[id].due - [0, 1, 2, 4, 8, 16][kk[id].b] * KG) - z) < 5, `senaryo ${sen}: ${id} son çalışma değil`);
    for (const w of W) { assert.deepEqual(kopya(w.S.plan.tasks).map(jsnG).sort(), Object.values(p).map(jsnG).sort(), "güncel sekme " + sen); assert.deepEqual(kopya(w.S.cards), kopya(kk)); }
  }
});
const jsnG = g => JSON.stringify(Object.keys(g).sort().map(k => [k, g[k]]));

/* Yeni açılan hesapta iki cihaz da açık: biri tanışmayı tamamlar, öbürünün profili hâlâ boş varsayılandır. Boş varsayılan "değişiklik" değildir. (24 Aralık'ta cihaz testi buldu.) */
const VARS = (o = {}) => ({ name: "", alan: "SAY", hedef: "", gunluk: 40, examDate: "2027-06-19", ok: false, ...o }), OZ = p => [p.name, p.gunluk, p.ok, p.hedefPuan, p.examDate];
test("22) tanışması tamamlanmamış güncel sekme, başka cihazda tamamlanan profili silmez; kendi değişikliği de kalır", async () => {
  const c = await kisi("es22@ornek.com"), A = yeniSekme(c), B = yeniSekme(c); A.S.profile = VARS({ name: "Deniz", gunluk: 20, ok: true, examDate: "2027-06-20" }); A.dokun("profile"); await A.yaz("profile");
  B.S.profile = VARS({ hedefPuan: 440 }); B.dokun("profile"); await B.yaz("profile"); assert.deepEqual(OZ(belge(c, "profile").profile), ["Deniz", 20, true, 440, "2027-06-20"]);
  await A.yaz("profile"); assert.deepEqual(OZ(A.S.profile), OZ(B.S.profile)); assert.equal(A.S.profile.hedefPuan, 440);
  const d = await kisi("es22b@ornek.com"), X = yeniSekme(d), Y = yeniSekme(d); X.S.profile = VARS({ hedefPuan: 300 }); X.dokun("profile"); await X.yaz("profile"); Y.S.profile = VARS({ name: "Ece", gunluk: 60, ok: true }); Y.dokun("profile"); await Y.yaz("profile");
  assert.deepEqual(OZ(belge(d, "profile").profile), ["Ece", 60, true, 300, "2027-06-19"], "ters sırada da ikisi kalır");
});
test("23) aynı durum ESKİ sekmeyle: boş profil dolu profili silmez, sıfırlama sanılmaz; plan da durur", async () => {
  const c = await kisi("es23@ornek.com"), w = yeniSekme(c), e = eskiSekme(c); w.S.profile = VARS({ name: "Deniz", gunluk: 20, ok: true }); w.S.plan.tasks.push(gorev("a")); for (const a of ["profile", "plan"]) { w.dokun(a); await w.yaz(a); }
  e.S.profile = VARS({ hedefPuan: 440 }); e.f.cloud.col = e.f.cloud.col || null; e.f.touch("profile", "plan"); await e.yaz(); await e.ac();
  assert.deepEqual(OZ(belge(c, "profile").profile), ["Deniz", 20, true, 440, "2027-06-19"]); assert.deepEqual(Object.keys(planOf(c)), ["a"]);
});
test("24) oturum düşünce okuma da yazma da öğrenciyi 'giriş yap' durumuna getirir; bekleyen değişiklik cihazda kalır", async () => {
  for (const ilkOkuma of [true, false]) {
    const c = await kisi("es24" + ilkOkuma + "@ornek.com"), S = bosS(), HESAP = { user: { id: c.kid } };
    const f = vm.runInNewContext(YENI + "\n({ alanYaz })", { ...ortak(S, { kid: c.kid }), HESAP, AREA: { profile: ["profile"] }, hesapKimlik: () => c.kid, pack: () => ({ _u: S.upd.profile, profile: S.profile }), hesapIstek: async () => ({ r: { status: 401, ok: false }, j: { error: "giris" } }) });
    S.profile = VARS({ name: "Ece", ok: true }); S.upd.profile = simdi(); if (!ilkOkuma) S.sv.profile = 5;
    await assert.rejects(f.alanYaz("profile"), e => e.code === "not_granted"); assert.equal(HESAP.user, null); assert.equal(S.profile.name, "Ece"); assert.notEqual(S.upd.profile, S.sv.profile);
  }
});

test("aynı milisaniye: başka cihazın yanlışıyla aynı anda yapılan eski sekme yanlışı da sayılır; yeniden gönderilince fazladan sayılmaz", () => {
  const q = { id: "x", s: "mat", t: "t", d: 1, q: "s", o: ["a", "b", "c", "d", "e"], a: 1, x: "" }, r = { q, n: 2, ts: 5000, ok: 0, learned: false, last: 3, dk: "2026-12-26", e: ["bir", "iki"] };   // hesaptaki kayıt: olay kimlikleri biliniyor
  const c = { q, n: 2, ts: 5000, ok: 0, learned: false, last: 2, dk: "2026-12-26" };   // eski sekmenin aynı milisaniyede yaptığı AYRI yanlış (kimliksiz)
  const bir = kayitBirles(r, c); assert.equal(bir.n, 3); assert.ok(bir.e.includes(zamanKimlik(5000)));
  assert.equal(kayitBirles(bir, c).n, 3, "aynı belge yeniden gelince sayılmaz");
  assert.equal(kayitBirles({ ...r, e: undefined }, c).n, 2, "kimliksiz eski kayıtta aynı zaman aynı yanlıştır");
});

test("sitenin eşitleme kodu donmuş koşullu istemciyle birebir aynı: 'güncel site' sonuçları yayınlanacak site için geçerli; f390054b artık yalnız eski sekmedir", () => {
  const satir = new Set(html.split("\n")), fark = YENI.split("\n").slice(1).filter(l => l.trim() && !satir.has(l) && !html.includes(l)); assert.deepEqual(fark, []);
  assert.ok(ESKI.split("\n").slice(2).some(l => l.trim() && !satir.has(l)), "eski sekme kodu yeni siteden farklıdır");
});
