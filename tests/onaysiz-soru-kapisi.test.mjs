// KARAR 2026-12-20: öğrenciye YALNIZ eğitmen onaylı ('onayli') soru sunulur. Teknik kabul / içe aktarma ('banka') eğitmen onayı yerine geçmez.
// Web (/api/sorular, web-calisma, web-cevap), mobil ortak API (oturum/özet) ve mevcut ilerlemenin korunması · GERÇEK sunucu kodu + node:sqlite, SENTETİK veri.
// Çalıştırma: node --import ./tests/yardim/ag-kapali.mjs --test tests/onaysiz-soru-kapisi.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { kur, tohumla, belgele } from "./yardim/soru-v2.mjs";

const T = await kur();
const { giris, api, DB, premiumYap, yeniIstek } = T;
await T.hazirla();
tohumla(DB, 12, { onek: "ok", s: "mat", konular: ["Sayılar"], durum: "onayli" });
tohumla(DB, 12, { onek: "bk", s: "mat", konular: ["Sayılar"], durum: "banka" });
tohumla(DB, 4, { onek: "bl", s: "mat", konular: ["Sayılar"], durum: "bekliyor" });
const sorularUc = async () => { const m = await import(pathToFileURL(resolve("functions/api/sorular.js")).href); const r = await m.onRequest({ request: new Request("https://akeakademi.com/api/sorular"), env: T.env }); return { s: r.status, j: await r.json() }; };
const idler = d => DB.db.prepare("SELECT id FROM soru WHERE durum = ? ORDER BY id").all(d).map(r => r.id);

test("1) mobil ortak API: oturum yalnız onaylı soru verir; banka/bekliyor asla", async () => {
  const k = await giris("kapi1@ornek.com"); premiumYap(k.kid);
  const r = await api("oturum", { cookie: k.cookie, govde: { istek: yeniIstek(), mod: "practice", adet: 20, ders: "mat" } });
  assert.equal(r.s, 200); assert.equal(r.j.sorular.length, 12);
  assert.ok(r.j.sorular.every(q => q.id.startsWith("ok-")), "onaysız soru sunuldu: " + r.j.sorular.map(q => q.id).join());
});
test("2) özet sayıları yalnız onaylı soruyu sayar", async () => {
  const k = await giris("kapi2@ornek.com"); premiumYap(k.kid);
  const oz = await api("ozet", { m: "GET", cookie: k.cookie });
  assert.equal(oz.s, 200); assert.equal(oz.j.dersler.mat.toplam, 12);
});
test("3) web havuzu /api/sorular: yalnız onaylı; 'izinli' liste yalnız onaylı kimlikleri içerir; cevap/çözüm yok", async () => {
  const ins = DB.db.prepare("INSERT INTO soru (id, s, t, d, json, durum, tarih, karar, kaynak, rk, h, govde, a, x, kopya_of) VALUES (?, 'mat', 'Sayılar', 1, NULL, ?, 0, 0, 'statik', 1, ?, ?, 0, 'COZUM-x', NULL)");
  for (const [id, d] of [["st-ok-1", "onayli"], ["st-ok-2", "onayli"], ["st-bk-1", "banka"]]) ins.run(id, d, "h-" + id, JSON.stringify({ q: "Soru " + id, o: ["a", "b", "c", "d", "e"] }));
  assert.deepEqual((await sorularUc()).j.sorular, [], "'onayli' etiketli ama belgesi olmayan soru sunulmaz");
  belgele(DB.db, "id LIKE 'st-%'");
  const r = await sorularUc(); assert.equal(r.s, 200);
  const sorular = r.j.sorular.map(q => q.id), izinli = r.j.izinli;
  assert.deepEqual([...sorular].sort(), ["st-ok-1", "st-ok-2"], "yalnız onaylı statik/sunucu soruları gövdeyle gelir (gömülüler sayfa paketindedir)");
  assert.deepEqual([...izinli].sort(), idler("onayli").sort());
  assert.ok(!izinli.includes("st-bk-1") && !sorular.includes("st-bk-1"));
  for (const b of [...idler("banka"), ...idler("bekliyor")]) { assert.ok(!sorular.includes(b), b); assert.ok(!izinli.includes(b), b); }
  const ham = JSON.stringify(r.j); assert.ok(!/COZUM-/.test(ham), "çözüm sızdı"); assert.ok(r.j.sorular.every(q => !("a" in q) && !("x" in q)));
});
test("4) web çalışma kaydı: onaysız (banka) kimlik izinli listeye GİRMEZ, cevabı/anahtarı alınamaz", async () => {
  const k = await giris("kapi4@ornek.com");
  const liste = [idler("onayli")[0], idler("banka")[0], idler("bekliyor")[0]];
  const w = await api("web-calisma", { cookie: k.cookie, govde: { calisma: "calisma-kapi4-0123456789", sorular: liste } });
  assert.equal(w.s, 200, w.t);
  const c = await api("web-cevap", { cookie: k.cookie, govde: { calisma: "calisma-kapi4-0123456789", cevaplar: liste.map(soru => ({ soru, secim: 0, ts: Date.now() })) } });
  assert.equal(c.s, 200, c.t);
  assert.equal(c.j.kaydedilen, 1, "yalnız onaylı soru kaydedilmeli"); assert.equal(c.j.izinsiz, 2, "onaysız 2 soru reddedilmeli");
  assert.ok(!c.t.includes("COZUM-" + liste[1]) && !c.t.includes("COZUM-" + liste[2]), "onaysız sorunun çözümü sızdı");
});
test("5) eğitmen onayı sonrası (banka → onayli) soru sunulur; geri çekilince (→ banka) tekrar kapanır; ÖĞRENCİ İLERLEMESİ ve kimlikler korunur", async () => {
  const k = await giris("kapi5@ornek.com"); premiumYap(k.kid);
  const hedef = idler("banka")[0];
  DB.db.prepare("UPDATE soru SET durum = 'onayli' WHERE id = ?").run(hedef);
  assert.ok((await sorularUc()).j.izinli.includes(hedef), "onaylanan soru görünmedi");
  /* öğrenci bu soruyu çözdü (ilerleme kaydı) */
  const w = await api("web-calisma", { cookie: k.cookie, govde: { calisma: "calisma-kapi5-0123456789", sorular: [hedef] } }); assert.equal(w.s, 200, w.t);
  const c = await api("web-cevap", { cookie: k.cookie, govde: { calisma: "calisma-kapi5-0123456789", cevaplar: [{ soru: hedef, secim: 0, ts: Date.now() }] } }); assert.equal(c.s, 200, c.t);
  const once = DB.db.prepare("SELECT COUNT(*) n FROM ilerleme_olay WHERE kid = ?").get(k.kid).n; assert.ok(once >= 1);
  DB.db.prepare("UPDATE soru SET durum = 'banka' WHERE id = ?").run(hedef);   /* geri çekildi */
  assert.ok(!(await sorularUc()).j.izinli.includes(hedef), "geri çekilen soru hâlâ görünüyor");
  assert.equal(DB.db.prepare("SELECT COUNT(*) n FROM ilerleme_olay WHERE kid = ?").get(k.kid).n, once, "ilerleme kaydı silindi");
  assert.equal(DB.db.prepare("SELECT COUNT(*) n FROM soru WHERE id = ?").get(hedef).n, 1, "soru satırı/kimliği silindi");
});
test("6) hiç onaylı soru yoksa güvenli açık hata (503 banka_yok), boş liste", async () => {
  tohumla(DB, 10, { onek: "yk", s: "fizik", konular: ["K"], durum: "banka" });
  const k = await giris("kapi6@ornek.com"); premiumYap(k.kid);
  const r = await api("oturum", { cookie: k.cookie, govde: { istek: yeniIstek(), mod: "practice", adet: 5, ders: "fizik" } });
  assert.equal(r.s, 503); assert.equal(r.j.error, "banka_yok");
});
test("7) kaynak denetimi: öğrenciye soru sunan uçlar 'durum IN (banka...)' kullanmaz", async () => {
  const { readFileSync } = await import("node:fs");
  assert.ok(!/durum IN \('banka','onayli'\)/.test(readFileSync("lib/soru-api.js", "utf8").split("\n").filter(s => /export const UYGUN/.test(s)).join("\n")), "UYGUN banka içeriyor");
  assert.ok(!/durum IN \('banka'/.test(readFileSync("functions/api/sorular.js", "utf8").split("\n").filter(s => !/^\s*(\/\/|\/\*)/.test(s)).join("\n")), "/api/sorular banka sunuyor");
});
