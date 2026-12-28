// Ortak üyelik bütünlüğü: Shopier + Google Play + App Store aynı hesapta. Sentetik imzalı bildirimler; ağ yok, gerçek ödeme yok.
import test from "node:test";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { kur, yonetimIstek } from "./yardim/soru-v2.mjs";
import { aktifPaket, hmacHex, ayarYaz, kodBagla } from "../lib/ortak.js";
import { uygula, tablo } from "../lib/magaza.js";
import { readFileSync } from "node:fs";
const al = y => import(pathToFileURL(resolve(y)).href), Y = "yonetici@ornek.test", TOK = "sentetik-imza";
globalThis.fetch = async u => { throw new Error("ağ kapalı: " + u); };
const T = await kur({ ekEnv: { AKE_YONETICI: Y, AKE_GIZLI: "ab".repeat(32), AKE_MAGAZA: "sandbox", AKE_MAGAZA_PREMIUM: "acik" } }); await T.hazirla(); T.DB.db.exec(readFileSync("migrations/0001_hiz_siniri.sql", "utf8")); await tablo(T.env); await ayarYaz(T.env, "shopier_webhook_token", TOK);
const shopier = await al("functions/api/shopier.js"), y = await T.giris(Y), sql = (s, ...a) => T.DB.db.prepare(s).all(...a), GUN = 86400000; let no = 900;
const bildir = async (o, { olay = "order.created", imza } = {}) => { const ham = JSON.stringify(o), r = await shopier.onRequest({ request: new Request("https://akeakademi.com/api/shopier", { method: "POST", headers: { "shopier-event": olay, "shopier-signature": imza || (await hmacHex(TOK, ham)).hex }, body: ham }), env: T.env }); return { s: r.status, j: await r.json() }; };
const siparis = (eposta, ek = {}) => ({ id: "s" + ++no, paymentStatus: "paid", currency: "TRY", totals: { total: "199.00" }, billingInfo: { email: eposta }, lineItems: [{ productId: "52547800", quantity: 1 }], refunds: [], ...ek });
const uye = async () => { const e = `odeme${++no}@ornek.test`, u = await T.giris(e); return { ...u, e }; }, paket = u => aktifPaket(T.env, u.kid);
const magaza = (u, platform, ek = {}) => uygula(T.env, u.kid, { platform, ana: platform + u.kid, urun: "atilim_aylik", durum: "aktif", bitis: Date.now() + 40 * GUN, test: true, otoYenile: true, ...ek }, { hesapDogrula: false });
const iade = id => yonetimIstek(T, "siparis-iade", { cookie: y.cookie, govde: { id } });

test("üç kanalda da üyeyken birinin iadesi, iptali ya da bitişi öbürlerini kapatmaz", async () => {
  const u = await uye(), o = siparis(u.e); assert.equal((await bildir(o)).j.durum !== "tutar_uyusmuyor", true); await magaza(u, "google"); await magaza(u, "apple");
  assert.equal((await iade(o.id)).s, 200); assert.equal((await paket(u)).kod, "Mağaza aboneliği");
  await magaza(u, "google", { durum: "iade", bitis: Date.now() }); assert.ok(await paket(u), "Apple üyeliği sürer"); await magaza(u, "apple", { durum: "bitti", bitis: Date.now() - 1 }); assert.equal(await paket(u), null);
  const o2 = siparis(u.e); await bildir(o2); assert.equal((await paket(u)).plan, "orta"); await magaza(u, "google", { durum: "iade", bitis: Date.now() }); assert.equal((await paket(u)).plan, "orta", "mağaza iadesi Shopier paketine dokunmaz");
});
test("üst paket bitince alt paket sürer; en yüksek plan geçerlidir", async () => {
  const u = await uye(); await bildir(siparis(u.e)); await magaza(u, "google", { urun: "premium_aylik" }); assert.equal((await paket(u)).plan, "premium"); await magaza(u, "google", { urun: "premium_aylik", durum: "askida" }); assert.equal((await paket(u)).plan, "orta", "alınamayan ödeme yalnız kendi üyeliğini durdurur");
});
test("aynı bildirim 40 kez eşzamanlı gelse de tek üyelik oluşur; iadeden sonra yeniden oynatılan bildirim üyelik açmaz", async () => {
  const u = await uye(), o = siparis(u.e); await Promise.all(Array.from({ length: 40 }, () => bildir(o))); assert.equal(sql("SELECT 1 FROM kod WHERE kid = ?", u.kid).length, 1);
  await iade(o.id); for (let i = 0; i < 3; i++) await bildir(o); assert.equal(await paket(u), null); assert.equal(sql("SELECT 1 FROM kod WHERE siparis = ?", o.id).length, 1);
  const kod = "AKE-" + sql("SELECT anahtar FROM kod WHERE siparis = ?", o.id)[0].anahtar; assert.equal((await kodBagla(T.env, u.kid, kod)).hata, "baska_hesap", "iade edilen kod yeniden bağlanamaz"); assert.equal((await yonetimIstek(T, "tekrar-gonder", { cookie: y.cookie, govde: { id: o.id } })).s, 409);
});
test("sahte imza, yanlış tutar, para birimi, ürün ve ödenmemiş/iadeli sipariş üyelik açmaz", async () => {
  const u = await uye(), n = () => sql("SELECT COUNT(*) AS n FROM kod")[0].n, once = n();
  assert.equal((await bildir(siparis(u.e), { imza: "0".repeat(64) })).s, 401); assert.equal((await bildir(siparis(u.e), { olay: "refund.updated", imza: "x" })).s, 401);
  for (const ek of [{ totals: { total: "1.00" } }, { totals: { total: "198.99" } }, { currency: "USD" }, { currency: "" }, { paymentStatus: "pending" }, { paymentStatus: undefined }, { refunds: [{ id: 1 }] }, { lineItems: [{ productId: "1", quantity: 1 }] }, { lineItems: [{ productId: "52547968", quantity: 1 }] }, { lineItems: [{ productId: "52547800", quantity: 3 }] }]) await bildir(siparis(u.e, ek));
  assert.equal(n(), once); assert.equal(await paket(u), null);
});
test("iade bildirimi üyeliği kendiliğinden kapatmaz, incelemeye alır; bilinmeyen sipariş kayıt oluşturmaz", async () => {
  const u = await uye(), o = siparis(u.e); await bildir(o); for (let i = 0; i < 3; i++) assert.equal((await bildir({ id: "iade-1", orderId: o.id }, { olay: "refund.updated" })).j.durum, "iade_inceleme");
  assert.ok(await paket(u)); assert.equal(sql("SELECT durum FROM siparis WHERE id = ?", o.id + "!iade").length, 1); const d = await yonetimIstek(T, "durum", { m: "GET", cookie: y.cookie }); assert.ok(d.j.siparisler.some(s => s.id === o.id + "!iade" && s.durum === "iade_inceleme"));
  assert.equal((await iade(o.id + "!iade")).j.kapatilan, 1); assert.equal(await paket(u), null); assert.equal(sql("SELECT durum FROM siparis WHERE id = ?", o.id + "!iade")[0].durum, "iade");
  assert.equal((await bildir({ id: "x", orderId: "yok-1" }, { olay: "refund.requested" })).j.durum, "bilinmeyen_siparis"); assert.equal(sql("SELECT 1 FROM siparis WHERE id LIKE 'yok-1%'").length, 0);
});
test("çok kalemli siparişte tek kalem iade edilir; işlem tekrarlanabilir; başka öğrencinin üyeliği etkilenmez", async () => {
  const u = await uye(), v = await uye(), o = siparis(u.e, { lineItems: [{ productId: "52547800", quantity: 2 }], totals: { total: "398.00" } }), o2 = siparis(v.e); await bildir(o); await bildir(o2);
  assert.equal((await iade(o.id + "#1")).j.kapatilan, 1); assert.ok(await paket(u)); assert.equal((await iade(o.id + "#1")).j.kapatilan, 0); assert.equal((await iade(o.id)).j.kapatilan, 1); assert.equal(await paket(u), null); assert.ok(await paket(v));
  for (const id of ["", "%", "s%", "' OR 1=1 --", "yok", o2.id.slice(0, -1), null, { a: 1 }]) assert.notEqual((await iade(id)).s, 200, String(id)); assert.ok(await paket(v));
});
test("iade işlemi yöneticiye özeldir ve yeni doğrulama kodu ister", async () => {
  const u = await uye(); assert.equal((await yonetimIstek(T, "siparis-iade", { cookie: u.cookie, govde: { id: "x" } })).s, 403); T.DB.db.exec("UPDATE yonetici_onay SET zaman = zaman - 1200000"); assert.equal((await iade("x")).j.error, "iki_adim_taze"); T.DB.db.exec("UPDATE yonetici_onay SET zaman = zaman + 1200000");
});
test("satın alma kapatılınca ödenmiş sipariş ve mağaza doğrulaması işlemeye devam eder", async () => {
  const h = await al("functions/api/hesap/[[yol]].js"), u = await uye(); T.env.AKE_KAPALI = "odeme"; const r = await (await h.onRequest({ request: new Request("https://akeakademi.com/api/hesap/magaza", { headers: { cookie: u.cookie } }), env: T.env, params: { yol: ["magaza"] } })).json(); assert.deepEqual(r.urunler, []);
  await bildir(siparis(u.e)); assert.ok(await paket(u), "parası alınan öğrenci üyeliksiz kalmaz"); delete T.env.AKE_KAPALI;
});
test("sipariş kaydında kart bilgisi saklanmaz ve günlüğe yazılmaz", async () => {
  const u = await uye(), l = console.log, e = console.error, g = []; console.log = console.error = (...a) => g.push(a.join(" ")); await bildir(siparis(u.e, { payment: { cardNumber: "4111111111111111", cvv: "123" }, id: "kart1" })); console.log = l; console.error = e;
  assert.doesNotMatch(JSON.stringify(sql("SELECT * FROM siparis WHERE id LIKE 'kart1%'")) + g.join(), /4111111111111111|"cvv"/);
});
