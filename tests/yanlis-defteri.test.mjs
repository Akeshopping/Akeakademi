// Yanlış defteri (sunucu) + "yanlışları yeniden çöz" ve "benzer soru" oturumları · gerçek functions/lib kodu + node:sqlite.
// Son bölüm: site (index.html addMistake/tekrarDogru) ile sunucu kuralı AYNI girdiyle AYNI sonucu verir.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { kur, tohumla } from "./yardim/soru-v2.mjs";
import { defterIsle, DEFTER_EN_COK, DEFTER_BAYT, TEKRAR_GUN, TEKRAR_HEDEF } from "../lib/yanlis-defteri.js";

const T = await kur(); const { env, giris, api, yeniIstek } = T, DB = T.DB.db; await T.hazirla();
tohumla(T.DB, 40, { onek: "yd", s: "mat", konular: ["Sayılar"], zorluklar: [1, 2, 3] });
tohumla(T.DB, 12, { onek: "yt", s: "turkce", konular: ["Paragraf"], zorluklar: [2] });
const anahtar = id => DB.prepare("SELECT a, x, govde FROM soru WHERE id = ?").get(id);
const kisi = async (e, premium = true) => { const g = await giris(e); if (premium) T.premiumYap(g.kid); return g; };
const alan = (c, a) => { const r = DB.prepare("SELECT json, u FROM veri WHERE kid = ? AND alan = ?").get(c.kid, a); return r ? JSON.parse(r.json) : null; };
const defter = c => (alan(c, "mistakes") || { mistakes: {} }).mistakes;
const yazDefter = (c, m) => DB.prepare("INSERT INTO veri (kid, alan, json, u) VALUES (?, 'mistakes', ?, ?) ON CONFLICT (kid, alan) DO UPDATE SET json = excluded.json, u = MAX(excluded.u, veri.u + 1)").run(c.kid, JSON.stringify({ mistakes: m }), Date.now());   // sürüm hep artar (sunucunun koşullu yazması gibi)
const ac = (c, ek) => api("oturum", { cookie: c.cookie, govde: { istek: yeniIstek(), mod: "practice", adet: 5, ...ek } });
const cevap = (c, oturum, soru, dogru) => { const a = anahtar(soru).a; return api("cevap", { cookie: c.cookie, govde: { oturum, soru, secim: dogru ? a : (a + 1) % 5 } }); };
const ilerle = (c, oturum) => api("ilerleme", { cookie: c.cookie, govde: { ...(oturum ? { oturum } : {}), tz: 180 } });
const bugun = n => new Date(Date.now() + 180 * 60000 + (n || 0) * 86400000).toISOString().slice(0, 10);

test("1) yanlış cevap deftere bir kez girer (site biçimi); doğru cevap girmez; tekrar çağrı çift saymaz", async () => {
  const c = await kisi("yd1@ornek.com"), o = (await ac(c, { ders: "mat", adet: 3 })).j, [s1, s2, s3] = o.sorular.map(x => x.id);
  await cevap(c, o.oturum, s1, false); await cevap(c, o.oturum, s2, true);
  assert.equal(alan(c, "mistakes"), null, "işlenmeden önce yazılmaz");
  for (let k = 0; k < 3; k++) assert.equal((await ilerle(c, o.oturum)).s, 200);
  const d = defter(c), k = anahtar(s1), g = JSON.parse(k.govde);
  assert.deepEqual(Object.keys(d), [s1]);
  assert.deepEqual(d[s1], { q: { id: s1, s: "mat", t: "Sayılar", d: d[s1].q.d, q: g.q, o: g.o, a: k.a, x: k.x }, n: 1, ts: d[s1].ts, ok: 0, learned: false, last: (k.a + 1) % 5, dk: bugun(1), e: [String(o.oturum).slice(-16)] });
  assert.equal(alan(c, "stats").topic["mat|Sayılar"].slice(0, 2).join(), "1,1");
  assert.ok(!(s3 in d), "cevaplanmayan sorunun anahtarı deftere sızmaz");
});
test("2) deneme: yanlış ve boşlar yalnız BİTİŞTEN sonra, bir kez girer", async () => {
  const c = await kisi("yd2@ornek.com"), o = (await api("oturum", { cookie: c.cookie, govde: { istek: yeniIstek(), mod: "exam", adet: 4, ders: "mat" } })).j, id = o.sorular.map(x => x.id);
  await cevap(c, o.oturum, id[0], true); await cevap(c, o.oturum, id[1], false);
  assert.equal((await ilerle(c, o.oturum)).s, 409); assert.equal(alan(c, "mistakes"), null);
  await api("bitir", { cookie: c.cookie, govde: { oturum: o.oturum } });
  await Promise.all([ilerle(c, o.oturum), ilerle(c, o.oturum), ilerle(c)]); await ilerle(c, o.oturum);
  const d = defter(c); assert.deepEqual(Object.keys(d).sort(), id.slice(1).sort()); assert.ok(Object.values(d).every(m => m.n === 1)); assert.equal(d[id[2]].last, -1); assert.notEqual(d[id[1]].last, -1);
  assert.equal(alan(c, "exams").exams.length, 1); assert.deepEqual(alan(c, "stats").topic["mat|Sayılar"], [1, 1, 2]);
});
test("3) eşzamanlı işleme + araya giren site yazması: n bir kez artar, sitenin kaydı kalır", async () => {
  const c = await kisi("yd3@ornek.com"), oturumlar = [];
  for (let k = 0; k < 3; k++) { const o = (await ac(c, { ders: "mat", adet: 5 })).j; for (const s of o.sorular) await cevap(c, o.oturum, s.id, false); await api("bitir", { cookie: c.cookie, govde: { oturum: o.oturum } }); oturumlar.push(o); }
  const orj = env.DB.batch.bind(env.DB); let n = 0;
  env.DB.batch = async st => { if (n++ < 2) { const m = defter(c); m["site-" + n] = { q: { id: "site-" + n, s: "mat", t: "x", d: 1, q: "q", o: [1, 2, 3, 4, 5], a: 0, x: "" }, n: 1, ts: 1, ok: 0, learned: false, last: 0, dk: "2026-01-01" }; yazDefter(c, m); DB.prepare("UPDATE veri SET u = u + 1 WHERE kid = ? AND alan = 'stats'").run(c.kid); } return orj(st); };
  await Promise.all(oturumlar.flatMap(o => [ilerle(c, o.oturum), ilerle(c, o.oturum)])); env.DB.batch = orj; for (const o of oturumlar) await ilerle(c, o.oturum);
  const beklenen = {}; oturumlar.forEach(o => o.sorular.forEach(s => { beklenen[s.id] = (beklenen[s.id] || 0) + 1; }));
  const d = defter(c); for (const [id, k] of Object.entries(beklenen)) assert.equal(d[id].n, k, id);
  assert.ok(d["site-1"] && d["site-2"], "sitenin kaydı duruyor"); assert.equal(alan(c, "stats").topic["mat|Sayılar"][1], 15);
});
test("4) yanlışları yeniden çöz: istenen sıra, yalnız kendi defteri; doğru cevap ilerletir, 3. doğruda öğrenildi", async () => {
  const c = await kisi("yd4@ornek.com"), b = await kisi("yd4b@ornek.com"), o = (await ac(c, { ders: "mat", adet: 3 })).j, id = o.sorular.map(x => x.id);
  for (const s of id) await cevap(c, o.oturum, s, false); await ilerle(c, o.oturum);
  assert.equal((await ac(b, { tekrar: id })).j.error, "banka_yok", "başka hesabın defterindeki soru açılmaz");
  const yabanci = DB.prepare("SELECT id FROM soru WHERE id LIKE 'yt%' LIMIT 1").get().id;
  const t = (await ac(c, { tekrar: [id[2], yabanci, id[0]], adet: 30 })).j;
  assert.deepEqual(t.sorular.map(x => x.id), [id[2], id[0]]); assert.ok(t.sorular.every(x => !("a" in x) && !("x" in x)), "anahtar gelmez");
  await cevap(c, t.oturum, id[0], true); await ilerle(c, t.oturum); assert.equal(defter(c)[id[0]].ok, 0, "tekrar günü gelmeden doğru çözmek ilerletmez");
  for (let k = 1; k <= 3; k++) {
    const m = defter(c); m[id[0]].dk = bugun(0); yazDefter(c, m);
    const r = (await ac(c, { tekrar: [id[0]] })).j; assert.equal((await cevap(c, r.oturum, id[0], true)).j.dogru, true); await ilerle(c, r.oturum); await api("bitir", { cookie: c.cookie, govde: { oturum: r.oturum } });
    const y = defter(c)[id[0]]; assert.equal(y.ok, k); assert.equal(y.learned, k === 3); if (k < 3) assert.equal(y.dk, bugun(TEKRAR_GUN[k]));
  }
  const r = (await ac(c, { tekrar: [id[0]] })).j; await cevap(c, r.oturum, id[0], false); await ilerle(c, r.oturum);
  const y = defter(c)[id[0]]; assert.equal(y.learned, false); assert.equal(y.n, 2); assert.equal(y.ok, 0);
});
test("5) ücretsiz hesap: yeniden çözme ve benzer soru normal günlük hakkı kullanır; aynı istek ikinci kez düşürmez", async () => {
  const c = await kisi("yd5@ornek.com", false), o = (await ac(c, { ders: "mat", adet: 3 })).j, id = o.sorular.map(x => x.id);
  for (const s of id) await cevap(c, o.oturum, s, false); await ilerle(c, o.oturum); await api("bitir", { cookie: c.cookie, govde: { oturum: o.oturum } });
  const istek = yeniIstek(), g = { istek, mod: "practice", adet: 3, tekrar: id }; const a1 = await api("oturum", { cookie: c.cookie, govde: g }), a2 = await api("oturum", { cookie: c.cookie, govde: g });
  assert.equal(a1.j.kota.kalan, 14); assert.equal(a2.j.oturum, a1.j.oturum); assert.equal(a2.j.kota.kalan, 14);
  assert.equal((await api("oturum", { cookie: c.cookie, govde: { ...g, tekrar: id.slice(0, 2) } })).j.error, "istek_cakisma");
});
test("6) benzer soru: aynı konudan ve verilen soru hariç; konu tükenince banka_yok", async () => {
  const c = await kisi("yd6@ornek.com"), hepsi = DB.prepare("SELECT id FROM soru WHERE id LIKE 'yt%'").all().map(r => r.id);
  for (let k = 0; k < 6; k++) { const r = (await ac(c, { ders: "turkce", konu: "Paragraf", haric: [hepsi[0]], adet: 11 })).j; assert.equal(r.sorular.length, 11); assert.ok(r.sorular.every(x => x.id !== hepsi[0] && x.t === "Paragraf")); await api("bitir", { cookie: c.cookie, govde: { oturum: r.oturum } }); }
  assert.equal((await ac(c, { ders: "turkce", konu: "Paragraf", haric: hepsi })).j.error, "banka_yok");
});
test("7) geçersiz istekler reddedilir", async () => {
  const c = await kisi("yd7@ornek.com"), u = (x) => ac(c, x).then(r => [r.s, r.j.error].join());
  for (const [g, e] of [[{ tekrar: [] }, "tekrar"], [{ tekrar: "a" }, "tekrar"], [{ tekrar: ["a", "a"] }, "tekrar"], [{ tekrar: Array.from({ length: 31 }, (_, i) => "k" + i) }, "tekrar"], [{ tekrar: ["a"], ders: "mat" }, "tekrar"], [{ tekrar: ["a"], mod: "exam" }, "tekrar"], [{ haric: ["a"] }, "haric"], [{ haric: ["a"], ders: "mat" }, "haric"], [{ haric: [1], ders: "mat", konu: "Sayılar" }, "haric"]]) assert.equal(await u(g), "400," + e, JSON.stringify(g));
});
test("8) havuzdan çıkan ve bildirilen soru yeniden çözmede de sunulmaz", async () => {
  const c = await kisi("yd8@ornek.com"), o = (await ac(c, { ders: "mat", adet: 3 })).j, id = o.sorular.map(x => x.id);
  for (const s of id) await cevap(c, o.oturum, s, false); await ilerle(c, o.oturum);
  DB.prepare("UPDATE soru SET durum = 'bekliyor' WHERE id = ?").run(id[0]); await api("rapor", { cookie: c.cookie, govde: { soru: id[1], neden: "cevap" } });
  const r = await ac(c, { tekrar: id }); DB.prepare("UPDATE soru SET durum = 'onayli' WHERE id = ?").run(id[0]);
  const raporlu = DB.prepare("SELECT COUNT(*) AS n FROM soru_rapor WHERE kid = ?").get(c.kid).n; assert.equal(raporlu, 1);
  assert.deepEqual(r.j.sorular.map(x => x.id), [id[2]]);
});
test("9) sınırlar ve bozuk belge: 250 kayıt, 230 KB, önce öğrenilenler düşer; bozuk defter ilerlemeyi durdurmaz ve ezilmez", async () => {
  const s = (id, x = "") => ({ id, ders: "mat", konu: "k", d: 1, govde: JSON.stringify({ q: "q", o: ["1", "2", "3", "4", "5"] }), a: 0, x, secim: 1, dogru: 0 });
  const doc = { mistakes: {} }; for (let i = 0; i < DEFTER_EN_COK; i++) doc.mistakes["e" + i] = { q: {}, n: 1, ts: i + 1, ok: 0, learned: i === 200, last: 0, dk: "2026-01-01" };
  const y = defterIsle(doc, [{ ...s("yeni"), ms: Date.now() }], 180); assert.equal(Object.keys(y.mistakes).length, DEFTER_EN_COK); assert.ok(y.mistakes.yeni && !y.mistakes.e200 && y.mistakes.e0);
  const b = defterIsle({}, Array.from({ length: 60 }, (_, i) => ({ ...s("b" + i, "ç".repeat(4000)), ms: 1000 + i })), 180); assert.ok(new TextEncoder().encode(JSON.stringify(b)).length <= DEFTER_BAYT); assert.ok(b.mistakes.b59 && !b.mistakes.b0);
  assert.equal(defterIsle({ mistakes: {} }, [{ ...s("__proto__"), ms: 1 }], 0).mistakes.__proto__.n, 1); assert.equal({}.n, undefined);
  const c = await kisi("yd9@ornek.com"); DB.prepare("INSERT INTO veri (kid, alan, json, u) VALUES (?, 'mistakes', '{bozuk', 5)").run(c.kid);
  const o = (await ac(c, { ders: "mat", adet: 1 })).j; await cevap(c, o.oturum, o.sorular[0].id, false); assert.equal((await ilerle(c, o.oturum)).s, 200);
  assert.equal(DB.prepare("SELECT json FROM veri WHERE kid = ? AND alan = 'mistakes'").get(c.kid).json, "{bozuk"); assert.equal(alan(c, "stats").topic["mat|Sayılar"][1], 1);
});
test("10) site ile sunucu aynı kuralı uygular (index.html'deki gerçek fonksiyonlar, 400 rastgele adım)", () => {
  const html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const al = (bas, son) => { const i = html.indexOf(bas); assert.ok(i > 0, bas); return html.slice(i, html.indexOf(son, i) + son.length); };
  const kod = [al("const YANLIS_OLAY =", ";"), al("function snap(q)", "return o; }"), al("function addMistake(q, chosen) {", "\n}"), al("const TEKRAR_GUN =", "TEKRAR_HEDEF = 3;"), al("const gunSonra =", "};"), al("const tekrarGunu =", ";\n"), al("const tekrarVakti =", ";\n"), al("function tekrarDogru(m) {", "\n}")].join("\n");
  let simdi = Date.UTC(2026, 11, 1, 9); class D extends Date { constructor(...a) { super(...(a.length ? a : [simdi])); } static now() { return simdi; } }
  const S = { mistakes: {} }, f = vm.runInNewContext(kod + "\n({ addMistake, tekrarDogru, TEKRAR_GUN, TEKRAR_HEDEF })", { S, touch() { }, Date: D, dayKey: d => new Date((d ? +d : simdi) + 180 * 60000).toISOString().slice(0, 10), Math, Object });
  assert.deepEqual([...f.TEKRAR_GUN], TEKRAR_GUN); assert.equal(f.TEKRAR_HEDEF, TEKRAR_HEDEF);
  let doc = { mistakes: {} }, t = 12345; const r = n => (t = (t * 1103515245 + 12345) & 0x7fffffff) % n, o = ["1", "2", "3", "4", "5"];
  for (let k = 0; k < 400; k++) {
    simdi += r(20) * 3600e3; const id = "s" + r(12), a = 2, secim = r(3) ? 2 : r(4) ? 1 : null, q = { id, s: "mat", t: "k", d: 1, q: "q", o, a, x: "ç" };
    if (secim !== a) f.addMistake(q, secim); else if (S.mistakes[id] && !S.mistakes[id].learned) f.tekrarDogru(S.mistakes[id]);
    doc = defterIsle(doc, [{ id, ders: "mat", konu: "k", d: 1, govde: JSON.stringify({ q: "q", o }), a, x: "ç", secim, dogru: secim === a ? 1 : 0, ms: simdi }], 180) || doc;
    const olaysiz = M => Object.fromEntries(Object.entries(JSON.parse(JSON.stringify(M))).map(([id, { e, ...m }]) => [id, m]));   // olay kimliğinin (e) biçimi iki tarafta farklıdır; kaydın kalanı birebir aynı olmalı
    assert.deepEqual(olaysiz(doc.mistakes), olaysiz(S.mistakes), "adım " + k); for (const m of Object.values(doc.mistakes)) assert.equal(m.e.length, Math.min(40, m.n));
  }
});
