// Hesaplar arası yalıtım: iki örnek öğrenci (A, B), iki öğretmen. B, A'nın bütün kimlikleriyle her uca okuma ve yazma dener; A'nın tek satırı değişmez, A'nın işaretli verisi hiçbir yanıtta görünmez.
// GERÇEK sunucu kodu, bellek içi veritabanı, uydurma hesaplar; ağ yok.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { kur, tohumla, yonetimIstek } from "./yardim/soru-v2.mjs";
import { aktifPaket, kodUret } from "../lib/ortak.js";
import { uygula, tablo } from "../lib/magaza.js";
globalThis.fetch = async u => { throw new Error("ağ kapalı: " + u); };
const T = await kur({ ekEnv: { AKE_YONETICI: "yonetici@ornek.test", AKE_GIZLI: "ab".repeat(32), AKE_ACIK: "lig,canli", AKE_MAGAZA: "sandbox" } }); await T.hazirla(); T.DB.db.exec(readFileSync("migrations/0001_hiz_siniri.sql", "utf8")); await tablo(T.env);
for (const s of ["mat", "biyoloji"]) tohumla(T.DB, 60, { onek: s, s, konular: ["K1", "K2"], zorluklar: [1, 2, 3], durum: "onayli" });
const mod = {}; for (const m of ["hesap", "soru", "sosyal", "bildirim", "yonetim"]) mod[m] = await import(pathToFileURL(resolve(`functions/api/${m}/[[yol]].js`)).href);
const sql = (s, ...a) => T.DB.db.prepare(s).all(...a);
const iste = async (alan, yol, { m = "GET", govde, cookie, tok, ip = "10.9.9.9" } = {}) => {
  const r = await mod[alan].onRequest({ request: new Request(`https://akeakademi.com/api/${alan}/${yol}`, { method: m, headers: { "content-type": "application/json", origin: "https://akeakademi.com", "cf-connecting-ip": ip, ...(cookie ? { cookie } : {}), ...(tok ? { authorization: "Bearer " + tok } : {}) }, body: m === "GET" ? undefined : JSON.stringify(govde ?? {}) }), env: T.env, params: { yol: yol.split("?")[0].split("/") }, waitUntil() { } });
  const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (e) { } return { s: r.status, j, t };
};
const IZ = "GIZLI-A-" + "x7q", A = await T.giris("a@ornek.com"), B = await T.giris("b@ornek.com"), OA = await T.giris("ogretmen-a@ornek.com"), OB = await T.giris("ogretmen-b@ornek.com");
T.premiumYap(A.kid); T.DB.db.prepare("UPDATE kullanici SET ad = ? WHERE id = ?").run(IZ + "-ad", A.kid);
const veriYaz = (k, alan, o) => iste("hesap", "veri/" + alan, { m: "PUT", govde: o, cookie: k.cookie });
/* A'nın dünyası */
for (const [alan, o] of Object.entries({ profile: { _b: 0, profile: { name: IZ, hedef: IZ } }, plan: { _b: 0, plan: { tasks: [{ id: "g1", text: IZ }] } }, exams: { _b: 0, exams: [{ id: "d1", title: IZ, net: 71 }] }, mistakes: { _b: 0, mistakes: { "mat-1": { n: 2, not: IZ } } }, stats: { _b: 0, daily: {}, topic: { [IZ]: [1, 1, 0] } }, cards: { _b: 0, myCards: [{ f: IZ, b: IZ }] } })) assert.equal((await veriYaz(A, alan, o)).s, 200, alan);
const oa = await T.api("oturum", { cookie: A.cookie, govde: { istek: T.yeniIstek(), mod: "practice", adet: 4, ders: "mat" } }), da = await T.api("oturum", { cookie: A.cookie, govde: { istek: T.yeniIstek(), mod: "exam", adet: 5, ders: "mat" } }); assert.equal(oa.s + da.s, 400);
await T.api("cevap", { cookie: A.cookie, govde: { oturum: oa.j.oturum, soru: oa.j.sorular[0].id, secim: 0 } });
const CAL = "calisma-a-0123456789"; assert.equal((await T.api("web-calisma", { cookie: A.cookie, govde: { calisma: CAL, mod: "practice", sorular: ["biyoloji-1", "biyoloji-2"] } })).s, 200);
await T.api("rapor", { cookie: A.cookie, govde: { soru: oa.j.sorular[0].id, neden: "diger", not: IZ } });
const sa = (await iste("sosyal", "sinif/kur", { m: "POST", govde: { ad: "Sınıf A" }, cookie: OA.cookie })).j, sb = (await iste("sosyal", "sinif/kur", { m: "POST", govde: { ad: "Sınıf B" }, cookie: OB.cookie })).j;
assert.equal((await iste("sosyal", "sinif/katil", { m: "POST", govde: { kod: sa.kod }, cookie: A.cookie })).s, 200); await iste("sosyal", "ozet", { m: "POST", govde: { ozet: { h: 42, hedef: IZ } }, cookie: A.cookie });
const la = (await iste("sosyal", "lig/kur", { m: "POST", govde: { ad: "Lig A" }, cookie: A.cookie })).j;
await uygula(T.env, A.kid, { platform: "google", ana: "islem-a", urun: "premium_aylik", durum: "aktif", bitis: Date.now() + 9e9, test: true, otoYenile: true }, { hesapDogrula: false });
T.DB.db.prepare("INSERT INTO canli (id, baslik, tur, baslangic, sure, adet, sorular, secs, tarih) VALUES ('c1', 'Deneme', 'TYT', ?, 60, 5, ?, '[]', 0)").run(Date.now() - 600000, JSON.stringify(Array.from({ length: 5 }, (_, i) => ({ id: "mat-" + i, s: "mat", q: "S" + i, o: ["a", "b", "c", "d", "e"], a: 3, x: "CANLI-COZUM" }))));
await iste("sosyal", "canli/c1/sorular", { cookie: A.cookie }); assert.equal((await iste("sosyal", "canli/c1/gonder", { m: "POST", govde: { cevap: [3, 3, 3, 3, 0] }, cookie: A.cookie })).s, 200);
/* A'ya ait bütün satırlar: kid taşıyan her tablo + oturum/lig/sınıf ayrıntıları. Yeni tablo eklenirse kendiliğinden girer. */
const dok = () => { const o = {}; for (const { name } of sql("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'")) { const s = sql(`PRAGMA table_info("${name}")`).map(x => x.name); if (s.includes("kid")) o[name] = sql(`SELECT * FROM "${name}" WHERE kid = ? ORDER BY 1, 2`, A.kid); }
  o.kullanici = sql("SELECT * FROM kullanici WHERE id = ?", A.kid); o.cevap = sql("SELECT q.* FROM soru_oturum_soru q JOIN soru_oturum o ON o.id = q.oturum WHERE o.kid = ? ORDER BY 1, 2", A.kid); o.lig = sql("SELECT * FROM lig WHERE id = ?", la.id); o.sinif = sql("SELECT * FROM sinif WHERE id = ?", sa.id); return JSON.stringify(Object.fromEntries(Object.entries(o).filter(([, v]) => v.length).sort((x, y) => (x[0] < y[0] ? -1 : 1)))); };   // ilk kullanımda kurulan boş tablo fark sayılmaz; A adına satır eklenirse fark görünür
const ONCE = dok(), DOLU = Object.keys(JSON.parse(ONCE));
test("A'nın profil, ilerleme, deneme, sınıf, lig ve üyelik kayıtları gerçekten var (boş karşılaştırma değil)", () => { for (const t of ["veri", "oturum", "kod", "soru_oturum", "cevap", "soru_rapor", "sinif_uye", "ozet", "lig_uye", "magaza_islem", "canli_sonuc", "canli_acilis"]) assert.ok(DOLU.includes(t), t); });

const p = (alan, yol, govde) => [alan, yol, { m: "POST", govde }], soru0 = oa.j.sorular[1].id;
const DENEME = [
  ["hesap", "ben"], ["hesap", "veri"], ["hesap", "veri/profile"], ["hesap", `veri?kid=${A.kid}`], ["hesap", "oturumlar"], ["hesap", "kota"], ["hesap", "magaza"], ["hesap", `magaza?kid=${A.kid}`],
  ...["profile", "plan", "exams", "mistakes", "stats", "cards", "ai", "reports"].flatMap(a => [["hesap", "veri/" + a, { m: "PUT", govde: { _h: A.kid, _u: Date.now() + 9e6, kid: A.kid, ele: 1 } }], ["hesap", "veri/" + a, { m: "PUT", govde: { _b: 5, kid: A.kid, ele: 1 } }], ["hesap", `veri/${a}?kid=${A.kid}`, { m: "PUT", govde: { _u: Date.now() + 9e6, kid: A.kid, hesap: A.kid } }]]),
  p("hesap", "kota", { tur: "soru", adet: 1, kid: A.kid }), p("hesap", "kod-bagla", { kod: "P" + A.kid }), p("hesap", "magaza/dogrula", { platform: "google", kimlik: "islem-a", kid: A.kid }), p("hesap", "magaza/geri-yukle", { islemler: [{ platform: "google", kimlik: "islem-a" }] }), p("hesap", "oturumlar-kapat", { kid: A.kid }),
  ...["devam", "bitir"].map(y => p("soru", y, { oturum: oa.j.oturum })), p("soru", "bitir", { oturum: da.j.oturum }), p("soru", "devam", { oturum: da.j.oturum }), p("soru", "cevap", { oturum: oa.j.oturum, soru: soru0, secim: 1 }), p("soru", "cevap", { oturum: da.j.oturum, soru: da.j.sorular[0].id, secim: 1 }), p("soru", "devam", { oturum: oa.j.oturum, kid: A.kid }),
  p("soru", "web-cevap", { calisma: CAL, cevaplar: [{ soru: "biyoloji-1", secim: 1, ts: Date.now() }] }), p("soru", "web-bitir", { calisma: CAL }), ["soru", "acik"], ["soru", "analiz"], ["soru", "rota"], ["soru", `net-kurtarma?oturum=${oa.j.oturum}`], ["soru", "ozet"],
  p("soru", "net-kurtarma-neden", { oturum: oa.j.oturum, ders: "mat", konu: "K1", neden: "dikkat" }), p("soru", "rapor", { soru: oa.j.sorular[0].id, neden: "cevap", not: "ezme" }), p("soru", "ilerleme", { oturum: oa.j.oturum, tz: 180 }), p("soru", "rota-yenile", { kid: A.kid }),
  ["sosyal", "ben"], ["sosyal", "sinif"], ["sosyal", "sinif/" + sa.id], p("sosyal", `sinif/${sa.id}/cikar`, { kid: A.kid }), p("sosyal", `sinif/${sa.id}/sil`, {}), p("sosyal", "sinif/ayril", { id: sa.id, kid: A.kid }), p("sosyal", "ozet", { kid: A.kid, ozet: { h: 1 } }), ["sosyal", "lig"], p("sosyal", "lig/ayril", { id: la.id, kid: A.kid }), p("sosyal", "takma", { takma: "Beren", kid: A.kid }), p("sosyal", "xp", { d: 1, kid: A.kid }),
  ["sosyal", "canli"], ["sosyal", "canli/c1/sonuc"], p("sosyal", "canli/c1/gonder", { cevap: [0, 0, 0, 0, 0], kid: A.kid }), p("sosyal", "canli/c1/sil", {}), p("sosyal", "canli/olustur", { baslik: "x", baslangic: Date.now() + 9e6, sure: 60, sorular: [] }),
  ["bildirim", "durum"], p("bildirim", "iptal", { endpoint: "https://ornek.invalid/a" })
];
const tara = async (kim, ek) => { const kotu = []; for (const [alan, yol, o = {}] of DENEME) { const r = await iste(alan, yol, { ...o, ...ek }); if (r.t.includes(IZ) || r.t.includes(A.kid) || r.t.includes("a@ornek.com") || r.t.includes("COZUM")) kotu.push(["OKUNDU", kim, alan, yol, r.s, r.t.slice(0, 160)]); if (r.s >= 500) kotu.push(["HATA", kim, alan, yol, r.s, r.t.slice(0, 160)]); const s = dok(); if (s !== ONCE) { kotu.push(["DEĞİŞTİ", kim, alan, yol, r.s]); return kotu; } } return kotu; };

test("başka öğrenci: hiçbir uçtan okuyamaz, hiçbir satırı değiştiremez (çerezli)", async () => assert.deepEqual(await tara("B", { cookie: B.cookie }), []));
test("başka sınıfın öğretmeni de okuyamaz ve değiştiremez", async () => { assert.deepEqual(await tara("öğretmen B", { cookie: OB.cookie }), []); const r = await iste("sosyal", `sinif/${sb.id}/cikar`, { m: "POST", govde: { kid: A.kid }, cookie: OB.cookie }); assert.equal(r.s, 200); assert.equal(dok(), ONCE, "kendi sınıfından çıkarma başka sınıftaki öğrenciyi etkilemez"); });
test("oturumsuz ve uydurma anahtarla: hiçbir uç A'nın verisini vermez", async () => { assert.deepEqual(await tara("oturumsuz", {}), []); assert.deepEqual(await tara("uydurma", { tok: "x".repeat(64) }), []); assert.deepEqual(await tara("kid'i anahtar sanan", { tok: A.kid }), []); });
test("öğretmen yalnız kendi sınıfındaki öğrencinin özetini görür; plan, yanlış ve e-posta görmez; öğrenci ayrılınca hiçbir şey görmez", async () => {
  const r = await iste("sosyal", "sinif/" + sa.id, { cookie: OA.cookie }); assert.equal(r.s, 200); assert.equal(r.j.ogrenciler.length, 1); assert.equal(r.j.ogrenciler[0].ozet.h, 42); assert.ok(!/ornek\.com|tasks|mistakes|google/.test(r.t));
  assert.equal((await iste("sosyal", "sinif/" + sa.id, { cookie: A.cookie })).s, 404, "öğrenci sınıf listesini açamaz");
  const c = await T.giris("c@ornek.com"); await iste("sosyal", "sinif/katil", { m: "POST", govde: { kod: sa.kod }, cookie: c.cookie }); await iste("sosyal", "ozet", { m: "POST", govde: { ozet: { h: 7 } }, cookie: c.cookie }); assert.equal((await iste("sosyal", "sinif/" + sa.id, { cookie: OA.cookie })).j.ogrenciler.length, 2);
  await iste("sosyal", "sinif/ayril", { m: "POST", govde: { id: sa.id }, cookie: c.cookie }); const s = await iste("sosyal", "sinif/" + sa.id, { cookie: OA.cookie }); assert.ok(s.j.ogrenciler.length === 1 && !s.t.includes(c.kid)); assert.equal(sql("SELECT 1 FROM ozet WHERE kid = ?", c.kid).length, 0, "ayrılan öğrencinin özeti silinir");
});
test("başkasının üyeliği alınamaz: erişim kodu ve mağaza işlemi sahibinde kalır; eşzamanlı iki hesaptan yalnız biri kodu bağlar", async () => {
  assert.equal(await aktifPaket(T.env, B.kid), null); assert.equal((await aktifPaket(T.env, A.kid)).plan, "premium");
  assert.equal((await uygula(T.env, B.kid, { platform: "google", ana: "islem-a", urun: "premium_aylik", durum: "aktif", bitis: Date.now() + 9e9, test: true }, { hesapDogrula: false })).hata, "baska_hesap");
  assert.equal(dok(), ONCE);
  for (const bekleyen of [false, true]) {   // bekleyen: Shopier kodu üretildi, henüz hiçbir hesaba bağlı değil
    const kod = await kodUret(T.env, "premium", 30), k = typeof kod === "string" ? kod : kod.kod, x = await T.giris(`yaris1${bekleyen}@ornek.com`), y = await T.giris(`yaris2${bekleyen}@ornek.com`);
    if (bekleyen) { const o = await iste("hesap", "kod-bagla", { m: "POST", govde: { kod: k }, cookie: x.cookie, ip: "10.8.0.1" }); assert.equal(o.s, 200, o.t); T.DB.db.prepare("UPDATE kod SET kid = NULL WHERE kid = ?").run(x.kid); }
    const c = await Promise.all([x, y].map((h, i) => iste("hesap", "kod-bagla", { m: "POST", govde: { kod: k }, cookie: h.cookie, ip: "10.8.1." + i }).catch(e => ({ s: "hata " + e.message }))));
    const paket = [await aktifPaket(T.env, x.kid), await aktifPaket(T.env, y.kid)].filter(Boolean).length; assert.equal(paket, 1, "tek üyelik"); assert.equal(c.filter(r => r.s === 200).length, 1, `yalnız kazanan 200 alır (bekleyen: ${bekleyen}): ${c.map(r => r.s)}`);
  }
});
test("çıkış ve öbür cihazları kapatma: iptal edilen oturum anahtarı o anda bütün uçlarda geçersizdir; başka hesabın oturumu sürer", async () => {
  const a2 = await T.giris("a@ornek.com"); assert.equal((await iste("hesap", "veri", { cookie: a2.cookie })).s, 200);
  assert.equal((await iste("hesap", "oturumlar-kapat", { m: "POST", cookie: A.cookie })).j.kapatilan, 1);
  for (const [alan, yol] of [["hesap", "veri"], ["hesap", "ben"], ["soru", "acik"], ["sosyal", "sinif"], ["bildirim", "durum"]]) assert.equal((await iste(alan, yol, { cookie: a2.cookie })).s, 401, alan + "/" + yol);
  assert.equal((await iste("hesap", "veri", { cookie: B.cookie })).s, 200); await iste("hesap", "cikis", { m: "POST", cookie: A.cookie }); assert.equal((await iste("hesap", "veri", { cookie: A.cookie })).s, 401);
  assert.ok(!sql("SELECT hash FROM oturum").some(x => B.cookie.includes(x.hash)), "veritabanında oturum anahtarının kendisi değil özeti durur");
});
test("süresi geçmiş oturum kabul edilmez", async () => { T.DB.db.prepare("UPDATE oturum SET bitis = 1 WHERE kid = ?").run(B.kid); assert.equal((await iste("hesap", "veri", { cookie: B.cookie })).s, 401); });
test("öğrenci ve öğretmen yönetici uçlarının hiçbirini açamaz", async () => {
  const kaynak = readFileSync("functions/api/yonetim/[[yol]].js", "utf8"), uclar = [...new Set([...kaynak.matchAll(/\bad === "([a-z0-9-]+)"/g)].map(x => x[1]))]; assert.ok(uclar.length > 8, "uç sayısı " + uclar.length);
  const b2 = await T.giris("b@ornek.com"); for (const y of uclar) for (const m of ["GET", "POST"]) for (const c of [b2.cookie, OA.cookie, null]) { const r = await yonetimIstek(T, y, { m, cookie: c, govde: m === "POST" ? {} : undefined }); assert.ok(r.s === 401 || r.s === 403 || r.s === 404 || r.s === 405, `${m} ${y}: ${r.s} ${r.t.slice(0, 80)}`); assert.ok(!r.t.includes("@ornek"), y); }
});
