// AKE Security 2.0: ikinci adım, kaynak denetimi, acil durdurma, olay kaydı, oturum kapatma, Google girişi. Ağ yok; hesaplar ve anahtarlar sentetik.
import test from "node:test";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { readFileSync } from "node:fs";
import { kur, yonetimIstek } from "./yardim/soru-v2.mjs";
import { totp, b32oku, b32yaz } from "../lib/iki-adim.js";
import { kaynakRed } from "../lib/koken.js";
import { yolSalteri, _salterSifirla } from "../lib/salter.js";
import { olayYaz } from "../lib/olay.js";

const al = y => import(pathToFileURL(resolve(y)).href), KOK = "https://akeakademi.com", Y = "yonetici@ornek.test";
const gercek = Date.now.bind(Date); let kayma = 0; Date.now = () => gercek() + kayma;
const postalar = []; globalThis.fetch = async (u, o) => { assert.equal(String(u), "https://api.resend.com/emails", "beklenmeyen ağ: " + u); postalar.push(JSON.parse(o.body)); return Response.json({ id: "x" }); };
const T = await kur({ ekEnv: { AKE_YONETICI: Y, RESEND_API_KEY: "sahte" } }); await T.hazirla(); T.DB.db.exec(readFileSync("migrations/0001_hiz_siniri.sql", "utf8"));
const yon = (yol, o) => yonetimIstek(T, yol, o), sql = (s, ...a) => T.DB.db.prepare(s).all(...a), hizSil = () => T.DB.db.exec("DELETE FROM hiz");
const kodu = (k, kac = 0) => totp(b32oku(k), Math.floor(Date.now() / 30000) + kac);

test("TOTP, RFC 6238 ek B'deki SHA-1 örnekleriyle aynı", async () => {
  const s = new TextEncoder().encode("12345678901234567890");
  for (const [t, b] of [[59, "94287082"], [1111111109, "07081804"], [1111111111, "14050471"], [1234567890, "89005924"], [2000000000, "69279037"], [20000000000, "65353130"]]) assert.equal(await totp(s, Math.floor(t / 30), 8), b);
  const r = crypto.getRandomValues(new Uint8Array(20)); assert.deepEqual([...b32oku(b32yaz(r))], [...r]);
});
test("e-posta oturumu tek başına yönetici yetkisi vermez; bütün uçlar kapalıdır", async () => {
  const y = await T.giris(Y, { ikiAdim: false });
  for (const u of ["durum", "aboneler", "bildirim", "maliyet", "sorular", "soru-rapor", "guvenlik", "soru-taslak-oku", "fabrika-durum"]) { const r = await yon(u, { m: "GET", cookie: y.cookie }); assert.equal(r.s, 403, u); }
  for (const u of ["shopier-kur", "deneme-siparis", "abone-iptal", "soru-karar", "tekrar-gonder", "siparis-tamamla", "salter", "iki-adim-sifirla", "fabrika-robot"]) assert.equal((await yon(u, { cookie: y.cookie })).j.error, "iki_adim", u);
  const h = await al("functions/api/hata.js"), i = (m, y2) => h.onRequest({ request: new Request(KOK + "/api/hata" + y2, { method: m, headers: { cookie: y.cookie } }), env: T.env });
  assert.equal((await i("GET", "")).status, 403); assert.equal((await i("POST", "/temizle")).status, 403);
  const s = await al("functions/api/sosyal/[[yol]].js"); assert.equal((await s.onRequest({ request: new Request(KOK + "/api/sosyal/canli/onayli", { headers: { cookie: y.cookie } }), env: T.env, params: { yol: ["canli", "onayli"] } })).status, 403);
  const o = await T.giris("ogrenci@ornek.test"); for (const u of ["iki-adim-kur", "iki-adim-dogrula", "salter"]) assert.equal((await yon(u, { cookie: o.cookie })).j.error, "yetki", "öğrenci " + u);
});
test("eski oturumla kurulum yapılamaz; yeni girişte kurulur, gizli anahtar veritabanında açık durmaz", async () => {
  const eski = await T.giris(Y, { ikiAdim: false }); kayma += 16 * 60000; assert.equal((await yon("iki-adim-kur", { cookie: eski.cookie })).j.error, "yeniden_gir");
  const y = await T.giris(Y, { ikiAdim: false }), k = await yon("iki-adim-kur", { cookie: y.cookie }); assert.equal(k.s, 200); assert.match(k.j.adres, /^otpauth:\/\/totp\//);
  assert.equal((await yon("durum", { m: "GET", cookie: y.cookie })).j.error, "iki_adim", "doğrulanmadan yetki açılmaz");
  assert.equal((await yon("iki-adim-dogrula", { cookie: y.cookie, govde: { kod: "000000" } })).j.error, "kod");
  const kod = await kodu(k.j.anahtar), d = await yon("iki-adim-dogrula", { cookie: y.cookie, govde: { kod } }); assert.equal(d.s, 200); assert.equal(d.j.yeniKurtarma.length, 10);
  assert.equal((await yon("durum", { m: "GET", cookie: y.cookie })).s, 200);
  const r = sql("SELECT * FROM yonetici_2fa")[0], ham = JSON.stringify(r); assert.ok(!ham.includes(k.j.anahtar)); d.j.yeniKurtarma.forEach(x => assert.ok(!ham.includes(x.replace(/-/g, ""))));
  assert.equal((await yon("iki-adim-dogrula", { cookie: y.cookie, govde: { kod } })).j.error, "kod", "aynı kod ikinci kez geçmez");
  assert.equal((await yon("durum", { m: "GET", cookie: eski.cookie })).j.error, "iki_adim", "onay oturuma bağlıdır");
  assert.equal((await yon("iki-adim-kur", { cookie: eski.cookie })).j.error, "iki_adim", "kurulu ikinci adım, kodsuz oturumdan değiştirilemez");
  T.k = k.j.anahtar; T.kurt = d.j.yeniKurtarma; T.y = y; assert.ok(postalar.some(p => /ikinci adımı kuruldu/.test(p.subject)));
});
test("aynı kodla eşzamanlı 20 istekten yalnız biri geçer; 5 yanlıştan sonra doğru kod da kabul edilmez", async () => {
  hizSil(); kayma += 60000; const b = await T.giris(Y, { ikiAdim: false }), kod = await kodu(T.k);
  const r = await Promise.all(Array.from({ length: 20 }, () => yon("iki-adim-dogrula", { cookie: b.cookie, govde: { kod } }))); assert.equal(r.filter(x => x.s === 200).length, 1);
  hizSil(); kayma += 60000; for (let i = 0; i < 5; i++) assert.equal((await yon("iki-adim-dogrula", { cookie: b.cookie, govde: { kod: "11111" + i } })).j.error, "kod");
  assert.equal((await yon("iki-adim-dogrula", { cookie: b.cookie, govde: { kod: await kodu(T.k) } })).s, 429); assert.ok(sql("SELECT 1 FROM guvenlik_olay WHERE tur = 'iki_adim_kilit' AND onem = 'kritik'").length); hizSil();
});
test("sınırlayıcı çalışmazsa kod denemesi kapalı kalır", async () => {
  T.DB.db.exec("ALTER TABLE hiz RENAME TO hiz_x"); assert.equal((await yon("iki-adim-dogrula", { cookie: T.y.cookie, govde: { kod: await kodu(T.k) } })).s, 503); T.DB.db.exec("ALTER TABLE hiz_x RENAME TO hiz");
});
test("kurtarma kodu bir kez geçer; onay 8 saatte biter; kritik işlem yeni kod ister", async () => {
  kayma += 9 * 3600000; assert.equal((await yon("durum", { m: "GET", cookie: T.y.cookie })).j.error, "iki_adim");
  const c = T.kurt[3].toLowerCase(), r = await Promise.all([1, 2, 3].map(() => yon("iki-adim-dogrula", { cookie: T.y.cookie, govde: { kod: c } }))); assert.equal(r.filter(x => x.s === 200).length, 1);
  assert.equal((await yon("iki-adim-dogrula", { cookie: T.y.cookie, govde: { kod: c } })).j.error, "kod"); hizSil();
  kayma += 20 * 60000; assert.equal((await yon("durum", { m: "GET", cookie: T.y.cookie })).s, 200);
  for (const u of ["abone-iptal", "shopier-kur", "siparis-tamamla", "salter", "iki-adim-sifirla"]) assert.equal((await yon(u, { cookie: T.y.cookie })).j.error, "iki_adim_taze", u);
  assert.equal((await yon("iki-adim-dogrula", { cookie: T.y.cookie, govde: { kod: await kodu(T.k) } })).s, 200);
});
test("şifreli anahtar başka yöneticinin satırına taşınırsa açılmaz", async () => {
  const { kodDogrula } = await al("lib/iki-adim.js"); T.DB.db.exec("INSERT INTO yonetici_2fa (kid, sir, acik, tarih) SELECT 'baska', sir, 1, 0 FROM yonetici_2fa LIMIT 1");
  await assert.rejects(kodDogrula(T.env, new Request(KOK, { headers: { cookie: T.y.cookie } }), "baska", await kodu(T.k))); T.DB.db.exec("DELETE FROM yonetici_2fa WHERE kid = 'baska'");
});

const mw = await al("functions/_middleware.js");
const iste = (yol, { m = "POST", ek = {}, env = T.env } = {}) => mw.onRequest({ request: new Request(KOK + yol, { method: m, headers: ek }), env, next: () => new Response("gecti") });
test("başka siteden gelen yazma isteği bütün API uçlarında reddedilir", async () => {
  const c = { cookie: "ake_s=" + "a".repeat(64) };
  for (const y of ["/api/hesap/sil", "/api/hesap/cikis", "/api/hesap/oturumlar-kapat", "/api/hesap/kod-bagla", "/api/hesap/veri/plan", "/api/ai", "/api/sosyal/sinif/katil", "/api/soru/oturum", "/api/bildirim/iptal", "/api/yonetim/salter"]) {
    for (const ek of [{ origin: "https://kotu.example" }, { origin: "null" }, { origin: "https://www.akeakademi.com" }, { origin: "http://akeakademi.com" }, { "sec-fetch-site": "cross-site" }, { referer: "https://kotu.example/x" }, {}]) assert.equal((await iste(y, { ek: { ...c, ...ek } })).status, 403, y + JSON.stringify(ek));
    for (const ek of [{ origin: KOK }, { "sec-fetch-site": "same-origin" }, { referer: KOK + "/" }]) assert.equal((await iste(y, { ek: { ...c, ...ek }, env: { ...T.env, AKE_ACIK: "sinif" } })).status, 200, y);   /* sınıf ilk sürümde kapalı gelir: kaynak denetimi açık hâlinde sınanır */
  }
  assert.equal((await iste("/api/hesap/kod-dogrula", { ek: { origin: "https://kotu.example" } })).status, 403, "başka hesaba sokma");
});
test("mobil uygulama, okuma ve ödeme bildirimleri etkilenmez", async () => {
  assert.equal((await iste("/api/hesap/veri/plan", { m: "PUT", ek: { authorization: "Bearer " + "b".repeat(64) } })).status, 200); assert.equal((await iste("/api/hesap/kod-dogrula")).status, 200);
  assert.equal((await iste("/api/hesap/ben", { m: "GET", ek: { cookie: "ake_s=x", origin: "https://kotu.example" } })).status, 200);
  for (const y of ["/api/shopier", "/api/magaza/google", "/api/magaza/apple"]) assert.equal((await iste(y)).status, 200);
  assert.equal(kaynakRed(new Request(KOK + "/x", { method: "POST" }), "/x"), false);
});
test("her bölüm ayrı kapanır; kapanan bölüm anlaşılır 503 verir, öbürleri çalışır", async () => {
  hizSil(); const s = (ad, kapali) => yon("salter", { cookie: T.y.cookie, govde: { ad, kapali } });
  assert.equal((await s("ai", true)).s, 200); let r = await iste("/api/ai"); assert.equal(r.status, 503); assert.equal((await r.json()).error, "bakim"); assert.equal((await iste("/api/sosyal/lig", { m: "GET", env: { ...T.env, AKE_ACIK: "lig" } })).status, 200);
  assert.equal((await s("ai", false)).s, 200); assert.equal((await iste("/api/ai")).status, 200);
  await s("canli", true); assert.equal((await iste("/api/sosyal/canli/c1/sorular", { m: "GET" })).status, 503); assert.equal((await iste("/api/sosyal/canli/c1/gonder")).status, 200, "başlayan öğrencinin cevabı kabul edilir"); assert.equal((await iste("/api/sosyal/canli/c1/sonuc", { m: "GET" })).status, 200); await s("canli", false);
  { const r = await s("sinif", false); assert.deepEqual([r.s, r.j.error], [409, "karar_bekliyor"], "KVKK kararını bekleyen bölüm düğmeyle açılmaz"); assert.equal((await iste("/api/sosyal/sinif", { m: "GET" })).status, 503); }
  assert.equal((await s("yok", true)).s, 400); assert.equal((await s("__proto__", true)).s, 400); assert.equal((await s("ai", "evet")).s, 400);
  for (const y of ["/api/shopier", "/api/magaza/google", "/api/hesap/ben", "/api/soru/oturum", "/api/yonetim/salter"]) assert.equal(yolSalteri(y, "POST"), null, y + " şalterle kapanmaz");
});
test("Cloudflare ayarındaki AKE_KAPALI veritabanı çalışmasa da geçerlidir; veritabanı arızası siteyi kapatmaz", async () => {
  const bozuk = { prepare: () => ({ all: async () => { throw new Error("D1 yok"); } }) };
  assert.equal((await iste("/api/ai", { env: { DB: bozuk, AKE_KAPALI: "ai, lig" } })).status, 503); assert.equal((await iste("/api/sosyal/lig", { env: { AKE_KAPALI: "ai, lig" } })).status, 503); assert.equal((await iste("/api/ai", { env: { DB: bozuk } })).status, 200); _salterSifirla();
});
test("yeni kayıt kapalıyken var olan öğrenci girer, yeni hesap açılmaz", async () => {
  await T.giris("eski@ornek.test"); T.env.AKE_KAPALI = "kayit"; const once = sql("SELECT COUNT(*) AS n FROM kullanici")[0].n;
  await T.giris("eski@ornek.test"); await assert.rejects(T.giris("yeni@ornek.test"), /503/); assert.equal(sql("SELECT COUNT(*) AS n FROM kullanici")[0].n, once); delete T.env.AKE_KAPALI;
});
test("öbür cihazların oturumu kapanır; bu cihaz ve başka hesap açık kalır", async () => {
  const h = await al("functions/api/hesap/[[yol]].js"), c = (yol, cookie, m = "POST") => h.onRequest({ request: new Request(KOK + "/api/hesap/" + yol, { method: m, headers: { cookie } }), env: T.env, params: { yol: [yol] } });
  const a = await T.giris("cok@ornek.test"), b = await T.giris("cok@ornek.test"), z = await T.giris("baska@ornek.test");
  assert.equal((await (await c("oturumlar", a.cookie, "GET")).json()).adet, 2); assert.equal((await (await c("oturumlar-kapat", a.cookie)).json()).kapatilan, 1);
  assert.equal((await c("ben", b.cookie, "GET")).status, 401); assert.equal((await c("ben", a.cookie, "GET")).status, 200); assert.equal((await c("ben", z.cookie, "GET")).status, 200); assert.equal((await c("oturumlar-kapat", "ake_s=yok")).status, 401);
});
test("olay kaydında kişisel veri yok; yönetici yazmaları izlenir; uyarı e-postası sınırlıdır", async () => {
  await yon("soru-karar", { cookie: T.y.cookie, govde: { id: "gizli@ornek.test", karar: "red" } });
  const l = (await yon("guvenlik", { m: "GET", cookie: T.y.cookie })).j; assert.ok(l.olaylar.some(o => o.tur === "yonetim" && /soru-karar/.test(o.ayrinti))); assert.ok(l.olaylar.some(o => o.tur === "salter"));
  assert.doesNotMatch(JSON.stringify(sql("SELECT * FROM guvenlik_olay")), /@ornek|10\.0\.0\.|AKE-/);
  const n = postalar.length; for (let i = 0; i < 30; i++) await olayYaz(T.env, { tur: "deneme", onem: "kritik" }); assert.equal(postalar.length - n, 1); for (let i = 0; i < 30; i++) await olayYaz(T.env, { tur: "deneme" + i, onem: "kritik" }); assert.ok(postalar.length - n <= 10);
  const bozuk = { DB: { batch: async () => { throw new Error("x"); }, prepare: () => ({ bind: () => ({ run: async () => { throw new Error("x"); } }) }) } }, ce = console.error; console.error = () => { }; assert.equal(await olayYaz(bozuk, { tur: "a" }), false); console.error = ce;
});
test("Google girişi: PKCE ve nonce; yanlış nonce, state ya da eksik çerez reddedilir", async () => {
  const h = await al("functions/api/hesap/[[yol]].js"), env = { ...T.env, GOOGLE_CLIENT_ID: "cid", GOOGLE_CLIENT_SECRET: "s" }, c = (yol, q = "", cookie = "") => h.onRequest({ request: new Request(KOK + "/api/hesap/" + yol + q, { headers: { cookie } }), env, params: { yol: [yol] } });
  const g = await c("google"), q = new URL(g.headers.get("location")).searchParams, ck = g.headers.get("set-cookie").split(";")[0], [state, dog, nonce] = decodeURIComponent(ck.slice(6)).split(".");
  assert.equal(q.get("state"), state); assert.equal(q.get("nonce"), nonce); assert.equal(q.get("code_challenge_method"), "S256"); assert.ok(!g.headers.get("location").includes(dog));
  assert.equal(q.get("code_challenge"), Buffer.from(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(dog))).toString("base64url"));
  const f = globalThis.fetch; let gn = nonce, gelen = null; const jwt = o => "a." + Buffer.from(JSON.stringify(o)).toString("base64url") + ".b";
  globalThis.fetch = async (u, o) => { gelen = o.body; return Response.json({ id_token: jwt({ aud: "cid", iss: "https://accounts.google.com", exp: Date.now() / 1000 + 600, email: "g@ornek.test", email_verified: true, sub: "1", nonce: gn }) }); };
  const don = (s, cc) => c("google-donus", `?code=k&state=${s}`, cc).then(r => r.headers.get("location"));
  assert.match(await don("baska", ck), /hata/); assert.match(await don(state, ""), /hata/); assert.match(await don("", "ake_g="), /hata/); assert.equal(gelen, null, "Google'a istek gitmez");
  gn = "baska"; assert.match(await don(state, ck), /hata/); gn = nonce; assert.match(await don(state, ck), /giris=ok/); assert.equal(gelen.get("code_verifier"), dog); globalThis.fetch = f;
});
test("yöneticinin hesabı silinince ikinci adım ve kimliği de silinir", async () => {
  const h = await al("functions/api/hesap/[[yol]].js"); assert.equal(sql("SELECT 1 FROM yonetici_2fa").length, 1);
  assert.equal((await h.onRequest({ request: new Request(KOK + "/api/hesap/sil", { method: "POST", headers: { cookie: T.y.cookie } }), env: T.env, params: { yol: ["sil"] } })).status, 200);
  assert.equal(sql("SELECT (SELECT COUNT(*) FROM yonetici_2fa) + (SELECT COUNT(*) FROM yonetici_onay) + (SELECT COUNT(*) FROM guvenlik_olay WHERE kid IS NOT NULL) AS n")[0].n, 0);
});
test("ilk sürüm: sınıf kapalı gelir, öğrenci ayrılabilir; AKE_ACIK ile açılır", async () => {
  hizSil(); for (const y of ["/api/sosyal/sinif", "/api/sosyal/sinif/kur", "/api/sosyal/sinif/katil", "/api/sosyal/sinif/s1", "/api/sosyal/ozet"]) for (const m of ["GET", "POST"]) assert.equal((await iste(y, { m })).status, 503, y);
  assert.equal((await iste("/api/sosyal/sinif/ayril")).status, 200, "ayrılmak serbest"); assert.equal((await iste("/api/sosyal/lig", { m: "GET", env: { ...T.env, AKE_ACIK: "lig" } })).status, 200);
  assert.equal((await iste("/api/sosyal/sinif", { m: "GET", env: { ...T.env, AKE_ACIK: "sinif" } })).status, 200);
});
test("ilk sürüm: güvenlik kaydına kimlik, IP özeti ve sipariş numarası yazılmaz; AKE_OLAY_KIMLIK=1 ile yazılır", async () => {
  const istek = new Request(KOK + "/x", { headers: { "cf-connecting-ip": "10.9.8.7" } }), son = () => sql("SELECT kid, ip, ayrinti FROM guvenlik_olay ORDER BY id DESC LIMIT 1")[0], b = { kid: "u0123456789", request: istek, ayrinti: "Sipariş 987654321: 1 üyelik kapatıldı" };
  await olayYaz({ ...T.env, AKE_OLAY_KIMLIK: "" }, { tur: "odeme_iade", ...b }); let o = son(); assert.deepEqual([o.kid, o.ip, o.ayrinti], [null, null, "Sipariş [kimlik] 1 üyelik kapatıldı"]);
  await olayYaz({ ...T.env, AKE_OLAY_KIMLIK: "1" }, { tur: "odeme_iade", ...b }); o = son(); assert.equal(o.kid, "u0123456789"); assert.match(o.ip, /^[0-9a-f]{12}$/); assert.match(o.ayrinti, /987654321/);
});
