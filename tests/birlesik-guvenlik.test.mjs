// #132 (lig puanı), #133 (canlı deneme) ve #134 (AI gideri) BİRLİKTE: ek saldırı ve eşzamanlılık senaryoları. Ağ yok, sentetik veri, gerçek AI çağrısı yok.
import test from "node:test";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { readFileSync } from "node:fs";
import { kur, tohumla } from "./yardim/soru-v2.mjs";

const al = y => import(pathToFileURL(resolve(y)).href);
const ai = await al("functions/api/ai.js"), sosyal = await al("functions/api/sosyal/[[yol]].js");
const gercek = Date.now.bind(Date), g0 = gercek(), gun = Math.floor((g0 + 3 * 3600000) / 86400000), pzt = gun - ((gun + 3) % 7);
const kayma = (pzt + 2) * 86400000 + 9 * 3600000 - g0; Date.now = () => gercek() + kayma;   // haftanın çarşambası 12.00
let cagri = 0, yanit = { g: 1000, c: 500 };
globalThis.fetch = async url => { assert.equal(String(url), "https://api.anthropic.com/v1/messages"); cagri++; return Response.json({ content: [{ type: "text", text: "tamam" }], usage: { input_tokens: yanit.g, output_tokens: yanit.c }, stop_reason: "end_turn" }); };

const T = await kur({ ekEnv: { ANTHROPIC_API_KEY: "sahte" } }); await T.hazirla(); tohumla(T.DB, 300); T.DB.db.exec(readFileSync("migrations/0001_hiz_siniri.sql", "utf8"));
let ip = 0, no = 0;
const adres = () => `10.8.${(++ip >> 8) % 250}.${ip % 250}`;
const uye = async () => { const u = await T.giris(`birlesik${++no}@ornek.test`); T.premiumYap(u.kid); return u; };
const sos = async (yol, u, govde) => { const r = await sosyal.onRequest({ request: new Request("https://akeakademi.com/api/sosyal/" + yol, { method: govde === undefined ? "GET" : "POST", headers: { "content-type": "application/json", "cf-connecting-ip": adres(), cookie: u.cookie }, body: govde === undefined ? undefined : JSON.stringify(govde) }), env: T.env, params: { yol: yol.split("/") } }); return { s: r.status, j: await r.json() }; };
const sor = async (u, ek, govde = {}) => { const r = await ai.onRequest({ request: new Request("https://akeakademi.com/api/ai", { method: "POST", headers: { "content-type": "application/json", "cf-connecting-ip": adres(), cookie: u.cookie }, body: JSON.stringify({ prompt: "Merhaba", json: true, ...govde }) }), env: { ...T.env, ...ek } }); return r.status; };
const sayac = d => (T.DB.db.prepare("SELECT deger FROM ai_sayac WHERE anahtar = 'butce' AND length(donem) = ?").get(d) || { deger: 0 }).deger;
const dogru = id => Number(id.split("-")[1]) % 5;

test("AI: aylık sınır günlük sınırdan önce gelir; günlük bütçe boş olsa da ay dolunca istek gitmez", async () => {
  const u = await uye(); T.DB.db.exec("DELETE FROM ai_sayac"); assert.equal(await sor(u), 200);
  T.DB.db.prepare("UPDATE ai_sayac SET deger = 100000000 - 1000 WHERE anahtar = 'butce' AND length(donem) = 7").run();   // ayda 100 $'dan 0,001 $ kaldı; günde ise neredeyse 10 $ boş
  const once = cagri; assert.ok(sayac(10) < 100000); assert.equal(await sor(u), 503); assert.equal(await sor(u, {}, { tier: "solve" }), 503); assert.equal(cagri, once, "ücretli istek gitmemeli"); assert.ok(sayac(7) <= 100000000);
});
test("AI: 40 ayrı hesabın eşzamanlı istekleri günlük ve aylık toplamı aşamaz", async () => {
  const U = []; for (let i = 0; i < 40; i++) U.push(await uye());
  for (const ek of [{ AKE_AI_GUNLUK_USD: "0.10" }, { AKE_AI_AYLIK_USD: "0.10" }]) {
    T.DB.db.exec("DELETE FROM ai_sayac"); T.DB.db.exec("DELETE FROM hiz"); yanit = { g: 9000, c: 8000 }; const once = cagri;
    const r = await Promise.all(U.flatMap(u => [sor(u, ek), sor(u, ek, { tier: "solve" })]));
    const ok = r.filter(s => s === 200).length; assert.ok(ok > 0 && ok < 80, "geçen " + ok); assert.equal(cagri - once, ok); assert.ok(Math.max(sayac(10), sayac(7)) <= 100000, "harcanan " + Math.max(sayac(10), sayac(7)));
  }
  yanit = { g: 1000, c: 500 };
});
test("lig: aynı cevabın yeniden gönderilmesi ve iki cihazın aynı anda göndermesi puanı artırmaz", async () => {
  const u = await uye(), idler = Array.from({ length: 10 }, (_, i) => "t-" + i);
  for (const c of ["cihaz-a-0001", "cihaz-b-0001"]) assert.equal((await T.api("web-calisma", { cookie: u.cookie, govde: { calisma: c, sorular: idler, mod: "practice" } })).s, 200);
  const g = c => T.api("web-cevap", { cookie: u.cookie, govde: { calisma: c, cevaplar: idler.map(soru => ({ soru, secim: dogru(soru) })) } });
  await Promise.all([g("cihaz-a-0001"), g("cihaz-b-0001"), g("cihaz-a-0001"), g("cihaz-b-0001"), g("cihaz-a-0001")]);
  const p = await Promise.all(Array.from({ length: 8 }, () => sos("xp", u, { d: 999, y: 999, deneme: 9, odak: 99, xp: 99999 })));
  for (const r of p) { assert.equal(r.s, 200); assert.equal(r.j.xp, 100, "10 soru × 10 puan"); }
  assert.equal(T.DB.db.prepare("SELECT COUNT(*) n FROM lig_puan WHERE kid = ?").get(u.kid).n, 1);
});
test("lig: başka öğrencinin çalışmasına cevap gönderilemez, puanı değişmez", async () => {
  const a = await uye(), b = await uye(), soru = "t-50";
  assert.equal((await T.api("web-calisma", { cookie: a.cookie, govde: { calisma: "sahip-a-0001", sorular: [soru], mod: "practice" } })).s, 200);
  const r = await T.api("web-cevap", { cookie: b.cookie, govde: { calisma: "sahip-a-0001", cevaplar: [{ soru, secim: dogru(soru) }] } }); assert.ok(r.s >= 400, "durum " + r.s);
  assert.equal((await sos("xp", a, {})).j.xp, 0); assert.equal((await sos("xp", b, {})).j.xp, 0);
});
test("üç güvenlik parçası birlikte: yeni tablolar tek veritabanında çakışmadan yaşar, hesap silinince üçünün de izi kalmaz", async () => {
  const u = await uye(); T.DB.db.exec("DELETE FROM ai_sayac"); await sor(u); await sos("xp", u, {});
  assert.ok(T.DB.db.prepare("SELECT 1 FROM ai_sayac WHERE anahtar = ?").get("k:" + u.kid)); assert.ok(T.DB.db.prepare("SELECT 1 FROM lig_puan WHERE kid = ?").get(u.kid));
  const hesap = await al("functions/api/hesap/[[yol]].js");
  const r = await hesap.onRequest({ request: new Request("https://akeakademi.com/api/hesap/sil", { method: "POST", headers: { "content-type": "application/json", cookie: u.cookie, origin: "https://akeakademi.com", "cf-connecting-ip": adres() }, body: JSON.stringify({ onay: "SİL", sifre: "Sifre-12345", parola: "Sifre-12345" }) }), env: T.env, params: { yol: ["sil"] } });
  const t = await r.text(); assert.equal(r.status, 200, t);
  assert.equal(T.DB.db.prepare("SELECT 1 FROM ai_sayac WHERE anahtar LIKE ?").get("%" + u.kid), undefined); assert.equal(T.DB.db.prepare("SELECT 1 FROM lig_puan WHERE kid = ?").get(u.kid), undefined);
});
