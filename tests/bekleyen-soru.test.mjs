// Eğitmen kararı bekleyen 11 soru yeni teste girmez (site havuzu, uygulama seçimi, sayımlar); açık test, yanlış defteri ve kayıt bozulmaz. GERÇEK sunucu kodu + node:sqlite.
import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import { kur, tohumla } from "./yardim/soru-v2.mjs"; import { BEKLEYEN_SORU, bekliyorMu } from "../lib/bekleyen-soru.js"; import { soruSec } from "../lib/soru-api.js";
const T = await kur(); await T.hazirla(); const D = T.DB.db, KONU = "YKS ileri düzey karma", id = n => "AKE-MAT-200-YKS-" + String(n).padStart(3, "0");
tohumla(T.DB, 20, { onek: "k", s: "mat", konular: [KONU], zorluklar: [3] }); const eski = D.prepare("SELECT id FROM soru ORDER BY id").all().map(r => r.id); eski.forEach((e, i) => D.prepare("UPDATE soru SET id = ? WHERE id = ?").run(id(i + 1), e)); tohumla(T.DB, 15, { onek: "d", s: "mat", konular: ["Sayılar"], zorluklar: [1] }); D.exec("UPDATE soru SET kaynak = 'statik'");
const kisi = await T.giris("bekleyen@ornek.com"); T.premiumYap(kisi.kid);
const kayit = () => JSON.stringify(D.prepare("SELECT * FROM soru ORDER BY id").all()), once = kayit(), { onRequest } = await import("../functions/api/sorular.js");
test("liste: önerideki 11 AYT sorusu, tekrarsız ve depodaki kümede var", () => {
  const oneri = [...fs.readFileSync(new URL("../docs/mat-200-etiket-oneri-inceleme.md", import.meta.url), "utf8").matchAll(/^\| YKS-(\d{3}) \|[^|]*\| \*\*AYT\*\*/gm)].map(m => id(+m[1]));
  assert.equal(BEKLEYEN_SORU.length, 11); assert.deepEqual([...BEKLEYEN_SORU].sort(), oneri.sort()); const h = new Set(JSON.parse(fs.readFileSync(new URL("../sorular/ake-mat-200.json", import.meta.url), "utf8")).map(q => q.id)); assert.ok(BEKLEYEN_SORU.every(i => h.has(i)));
});
test("site havuzu: 11 soru listede ve izinli kimliklerde yok, 9 TYT sorusu duruyor", async () => {
  const j = await (await onRequest({ request: new Request("https://akeakademi.com/api/sorular"), env: T.env, waitUntil() { } })).json(), k = j.sorular.filter(q => q.t === KONU);
  assert.equal(k.length, 9); assert.ok(!j.sorular.some(q => bekliyorMu(q.id)) && !j.izinli.some(bekliyorMu)); assert.equal(j.sorular.length, 24);
});
test("uygulama seçimi ve sayımlar: 11 soru seçilmez, konu sayısı 9", async () => {
  const s = new Set(); for (let i = 0; i < 25; i++) for (const r of await soruSec(T.env, { ders: "mat", konu: KONU }, 20)) s.add(r.id); assert.equal(s.size, 9); assert.ok(![...s].some(bekliyorMu));
  const o = await T.api("ozet", { m: "GET", cookie: kisi.cookie }); assert.equal(o.j.dersler.mat.konular[KONU].toplam, 9); assert.equal(o.j.toplam, 24);
});
test("açık kalmış testte ya da yanlış tekrarında duran soru cevaplanabilir", async () => {
  const g = kisi, govde = { calisma: "calisma-bekleyen-001", mod: "practice", sorular: [BEKLEYEN_SORU[0]] };
  assert.equal((await T.api("web-calisma", { cookie: g.cookie, govde })).s, 200); const r = await T.api("web-cevap", { cookie: g.cookie, govde: { calisma: govde.calisma, cevaplar: [{ soru: BEKLEYEN_SORU[0], secim: 1 }] } }); assert.equal(r.s, 200); assert.equal(r.j.anahtarlar[0].soru, BEKLEYEN_SORU[0]);
});
test("karışık test: daha önce çözülmüş olsa bile 11 soru yeni teste gelmez", async () => {
  const g = await T.giris("bekleyen-karisik@ornek.com"); T.premiumYap(g.kid); const hepsi = D.prepare("SELECT id FROM soru WHERE s = 'mat'").all().map(r => r.id).sort((a, b) => bekliyorMu(b) - bekliyorMu(a)); assert.equal(hepsi.length, 35);
  const ac = () => T.api("oturum", { cookie: g.cookie, govde: { istek: T.yeniIstek(), mod: "practice", adet: 20, karisik: "SAY" } });
  const yeni = await ac(); assert.equal(yeni.s, 200, yeni.t); assert.ok(yeni.j.sorular.length > 0 && !yeni.j.sorular.some(q => bekliyorMu(q.id)), "yeni sorular");
  /* matematik havuzunun tamamı çözülür, bekleyen 11 soru en eski tarihli: "en uzun süredir görmediği" sırası onları öne alırdı */
  const c = "calisma-karisik-001"; assert.equal((await T.api("web-calisma", { cookie: g.cookie, govde: { calisma: c, mod: "practice", sorular: hepsi } })).s, 200);
  assert.equal((await T.api("web-cevap", { cookie: g.cookie, govde: { calisma: c, cevaplar: hepsi.map(soru => ({ soru, secim: 1 })) } })).s, 200);
  hepsi.forEach((id, i) => D.prepare("UPDATE soru_oturum_soru SET cevap_zamani = ? WHERE soru_id = ? AND oturum IN (SELECT id FROM soru_oturum WHERE kid = ?)").run(1000 + i, id, g.kid));
  for (let i = 0; i < 4; i++) { const r = await ac(); if (r.s !== 200) { assert.equal(r.s, 429, r.t); D.prepare("UPDATE soru_oturum SET durum = 'bitti' WHERE kid = ?").run(g.kid); continue; } assert.ok(r.j.sorular.length > 0 && !r.j.sorular.some(q => bekliyorMu(q.id)), "tekrar gelenler"); D.prepare("UPDATE soru_oturum SET durum = 'bitti' WHERE kid = ?").run(g.kid); }
});
test("yanlış defteri: bekleyen soru yeniden açılır, cevaplanır ve çözümü gelir", async () => {
  const g = await T.giris("bekleyen-defter@ornek.com"); T.premiumYap(g.kid); const s = BEKLEYEN_SORU[3], r0 = D.prepare("SELECT a, x, govde FROM soru WHERE id = ?").get(s), q = JSON.parse(r0.govde);
  D.prepare("INSERT INTO veri (kid, alan, json, u) VALUES (?, 'mistakes', ?, 1)").run(g.kid, JSON.stringify({ mistakes: { [s]: { q: { id: s, s: "mat", t: KONU, d: 3, q: q.q, o: q.o, a: r0.a, x: r0.x }, n: 1, ts: 1, ok: 0, learned: false, last: 1, dk: "2026-01-01" } } }));
  const o = await T.api("oturum", { cookie: g.cookie, govde: { istek: T.yeniIstek(), mod: "practice", adet: 5, tekrar: [s] } }); assert.equal(o.s, 200, o.t); assert.deepEqual(o.j.sorular.map(x => x.id), [s]);
  const c = await T.api("cevap", { cookie: g.cookie, govde: { oturum: o.j.oturum, soru: s, secim: r0.a } }); assert.equal(c.s, 200, c.t); assert.ok(JSON.stringify(c.j).includes(JSON.stringify(r0.x).slice(1, 12)));
});
test("özet: bildirilmiş bekleyen soru toplamdan ikinci kez düşülmez", async () => {
  const g = await T.giris("bekleyen-rapor@ornek.com"), normal = D.prepare("SELECT id FROM soru WHERE t = 'Sayılar' LIMIT 1").get().id, sutun = D.prepare("PRAGMA table_info(soru_rapor)").all();
  for (const id of [BEKLEYEN_SORU[5], normal]) { const v = sutun.map(k => k.name === "kid" ? g.kid : k.name === "soru_id" ? id : /INT/.test(k.type) ? 1 : "x"); D.prepare(`INSERT INTO soru_rapor (${sutun.map(k => k.name).join(",")}) VALUES (${sutun.map(() => "?").join(",")})`).run(...v.map((x, i) => sutun[i].pk && sutun[i].name === "id" ? null : x)); }
  const o = await T.api("ozet", { m: "GET", cookie: g.cookie }); assert.equal(o.j.bildirilen.mat, 1); assert.equal(o.j.dersler.mat.toplam, 24);
});
test("soru kayıtlarına yazılmaz", () => assert.equal(kayit(), once));
