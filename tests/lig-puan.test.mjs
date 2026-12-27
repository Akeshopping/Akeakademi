// Arkadaş ligi puanı YALNIZ sunucunun kendi cevap kayıtlarından hesaplanır (gerçek handler'lar + yerel SQLite; ağ yok, sentetik veri).
import test from "node:test";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { kur, tohumla } from "./yardim/soru-v2.mjs";

const sosyal = await import(pathToFileURL(resolve("functions/api/sosyal/[[yol]].js")).href);
/* Hafta sınırına denk gelmemek için saat, bu haftanın çarşambası 12.00'ye (Türkiye) sabitlenir; akmaya devam eder. */
const gercek = Date.now.bind(Date), g0 = gercek(), gun = Math.floor((g0 + 3 * 3600000) / 86400000), pzt = gun - ((gun + 3) % 7);
const kayma = (pzt + 2) * 86400000 + 9 * 3600000 - g0; Date.now = () => gercek() + kayma;
let ipNo = 0;
let tek;   /* şema bayrakları modül düzeyinde olduğu için tek veritabanı paylaşılır; her test kendi öğrencisini açar */
const ortam = () => (tek = tek || ortamKur());
async function ortamKur() {
  const T = await kur(); await T.hazirla(); tohumla(T.DB, 300);
  const sos = async (yol, { m = "POST", govde, cookie } = {}) => {
    const r = await sosyal.onRequest({ request: new Request("https://akeakademi.com/api/sosyal/" + yol, { method: m, headers: { "content-type": "application/json", "cf-connecting-ip": "198.51.100." + (++ipNo % 250), ...(cookie ? { cookie } : {}) }, body: m === "GET" ? undefined : JSON.stringify(govde || {}) }), env: T.env, params: { yol: yol.split("/") } });
    return { s: r.status, j: await r.json() };
  };
  const uye = async ad => { const u = await T.giris(ad + "@ornek.test"); T.premiumYap(u.kid); return u; };
  const puan = async u => { const r = await sos("xp", { cookie: u.cookie }); assert.equal(r.s, 200); return r.j.xp; };
  /* web çalışması: kayıt aç + cevapla. dogrular: kaçı doğru */
  let c = 0;
  const calis = async (u, idler, dogruMu, mod = "practice") => {
    const calisma = "calisma-" + String(++c).padStart(8, "0");
    const k = await T.api("web-calisma", { cookie: u.cookie, govde: { calisma, sorular: idler, mod } }); assert.equal(k.s, 200, k.t);
    const cev = idler.map((id, i) => { const a = Number(id.split("-")[1]) % 5, d = dogruMu(i); return d === null ? null : { soru: id, secim: d ? a : (a + 1) % 5 }; }).filter(Boolean);
    for (let i = 0; i < cev.length; i += 50) { const r = await T.api("web-cevap", { cookie: u.cookie, govde: { calisma, cevaplar: cev.slice(i, i + 50) } }); assert.equal(r.s, 200, r.t); }
    return calisma;
  };
  return { T, sos, uye, puan, calis, id: (a, b) => Array.from({ length: b - a }, (_, i) => "t-" + (a + i)) };
}
const saatle = async (ms, f) => { const g = Date.now; Date.now = () => g() + ms; try { return await f(); } finally { Date.now = g; } };

test("istemcinin bildirdiği sayılar puana dönüşmez", async () => {
  const { sos, uye } = await ortam(), u = await uye("beyan");
  const r = await sos("xp", { cookie: u.cookie, govde: { d: 400, y: 400, deneme: 2, odak: 6 } });
  assert.equal(r.s, 200); assert.equal(r.j.xp, 0); assert.equal(r.j.eklenen, 0);
  assert.equal((await sos("ben", { m: "GET", cookie: u.cookie })).j.xp, 0);
});

test("eski (beyana dayalı) xp satırı sıralamada kullanılmaz ama silinmez", async () => {
  const { T, sos, uye } = await ortam(), u = await uye("eski"), h = (await sos("ben", { m: "GET", cookie: u.cookie })).j.hafta;
  T.DB.db.prepare("INSERT INTO xp (kid, hafta, xp, gun, gunxp) VALUES (?, ?, 17500, '2026-01-01', 2500)").run(u.kid, h);
  await sos("lig/kur", { cookie: u.cookie, govde: { ad: "Deneme ligi" } });
  assert.equal((await sos("lig", { m: "GET", cookie: u.cookie })).j.ligler[0].uyeler[0].xp, 0);
  assert.equal(T.DB.db.prepare("SELECT xp FROM xp WHERE kid = ?").get(u.kid).xp, 17500);
});

test("web çalışması: doğru 10, yanlış 2; istemci gövdesi sonucu değiştirmez", async () => {
  const { sos, uye, calis, id } = await ortam(), u = await uye("web");
  await calis(u, id(0, 10), i => i < 7);
  assert.equal((await sos("xp", { cookie: u.cookie, govde: { d: 400 } })).j.xp, 76);
  assert.equal((await sos("ben", { m: "GET", cookie: u.cookie })).j.xp, 76);
});

test("mobil oturum: cevaplar aynı kuralla sayılır", async () => {
  const { T, uye, puan } = await ortam(), u = await uye("mobil");
  const o = await T.api("oturum", { cookie: u.cookie, govde: { istek: T.yeniIstek(), mod: "practice", adet: 4 } }); assert.ok(o.s < 300, o.t);
  for (const [i, q] of o.j.sorular.entries()) { const a = Number(q.id.split("-")[1]) % 5; const r = await T.api("cevap", { cookie: u.cookie, govde: { oturum: o.j.oturum, soru: q.id, secim: i ? a : (a + 1) % 5 } }); assert.equal(r.s, 200, r.t); }
  assert.equal(await puan(u), 32);
});

test("aynı soru haftada bir kez sayılır; ilk sonuç geçerlidir", async () => {
  const { uye, puan, calis, id } = await ortam(), u = await uye("tekrar");
  await calis(u, id(0, 5), () => false); assert.equal(await puan(u), 10);
  await new Promise(r => setTimeout(r, 5)); await calis(u, id(0, 5), () => true);
  assert.equal(await puan(u), 10, "yanlış yapılan soruyu yeniden çözmek puanı artırmaz");
});

test("boş bitirilip anahtarı açılan denemenin soruları sonradan puan getirmez", async () => {
  const { T, uye, puan, calis, id } = await ortam(), u = await uye("anahtar");
  const c = await calis(u, id(0, 20), i => (i === 0 ? false : null), "exam");
  assert.equal(await puan(u), 0, "bitmemiş deneme puanı sızdırmaz");
  assert.equal((await T.api("web-bitir", { cookie: u.cookie, govde: { calisma: c } })).s, 200); assert.equal(await puan(u), 2);
  await new Promise(r => setTimeout(r, 5)); await calis(u, id(0, 20), () => true);
  assert.equal(await puan(u), 2);
});

test("20 ve daha çok cevaplı deneme 50 puan; günde en çok 3 deneme ödülü", async () => {
  const { T, uye, puan, calis, id } = await ortam(), u = await uye("deneme");
  for (let k = 0; k < 4; k++) { const c = await calis(u, id(k * 20, k * 20 + 20), () => true, "exam"); await T.api("web-bitir", { cookie: u.cookie, govde: { calisma: c } }); }
  assert.equal(await puan(u), 80 * 10 + 3 * 50);
});

test("günlük üst sınır 2.500", async () => {
  const { T, uye, puan } = await ortam(), u = await uye("sinir"), t = Date.now();
  T.DB.db.exec("BEGIN");
  T.DB.db.prepare("INSERT INTO soru_oturum (id, kid, mod, durum, olusturma, sona_erme, adet, istek) VALUES ('o1', ?, 'practice', 'acik', ?, ?, 300, 'i1')").run(u.kid, t, t + 3600e3);
  for (let i = 0; i < 300; i++) T.DB.db.prepare("INSERT INTO soru_oturum_soru (oturum, sira, soru_id, secim, cevap_zamani, dogru) VALUES ('o1', ?, ?, 0, ?, 1)").run(i, "t-" + i, t);
  T.DB.db.exec("COMMIT");
  assert.equal(await puan(u), 2500);
});

test("web cevabının istemci saati haftayı değiştiremez: sunucu saati esastır", async () => {
  const { T, uye, puan } = await ortam(), u = await uye("saat"), calisma = "calisma-saat-0001", simdi = Date.now();
  await T.api("web-calisma", { cookie: u.cookie, govde: { calisma, sorular: ["t-0", "t-1"], basla: simdi - 13 * 86400000 } });
  await T.api("web-cevap", { cookie: u.cookie, govde: { calisma, cevaplar: [{ soru: "t-0", secim: 0, ts: simdi - 12 * 86400000 }, { soru: "t-1", secim: 1, ts: simdi }] } });
  assert.equal(await puan(u), 20);
});

test("lig sıralaması: üyeler kendi kayıtlarıyla sıralanır, başka öğrencinin cevabı karışmaz", async () => {
  const { sos, uye, calis, id } = await ortam(), a = await uye("aylin"), b = await uye("bora");
  const l = (await sos("lig/kur", { cookie: a.cookie, govde: { ad: "Sayısalcılar" } })).j;
  await sos("lig/katil", { cookie: b.cookie, govde: { kod: l.kod } });
  await calis(a, id(0, 3), () => true); await calis(b, id(0, 5), () => true);
  const L = (await sos("lig", { m: "GET", cookie: a.cookie })).j.ligler[0];
  assert.deepEqual(L.uyeler.map(x => [x.xp, x.ben]), [[50, false], [30, true]]);
});

test("önbellek: iki dakika içinde sıralama yeniden hesaplanmaz, sonra güncellenir; geçen hafta kapanınca sabitlenir", async () => {
  const { T, sos, uye, calis, id } = await ortam(), u = await uye("onbellek"), lig = () => sos("lig", { m: "GET", cookie: u.cookie });
  await sos("lig/kur", { cookie: u.cookie, govde: { ad: "Önbellek" } });
  assert.equal((await lig()).j.ligler[0].uyeler[0].xp, 0);
  await calis(u, id(0, 3), () => true);
  const once = T.DB.sayac.sql.length; assert.equal((await lig()).j.ligler[0].uyeler[0].xp, 0);
  assert.equal(T.DB.sayac.sql.slice(once).filter(s => /soru_oturum_soru/.test(s)).length, 0);
  await saatle(130000, async () => assert.equal((await lig()).j.ligler[0].uyeler[0].xp, 30));
  await saatle(7 * 86400000 + 130000, async () => { const L = (await lig()).j.ligler[0]; assert.equal(L.uyeler[0].xp, 0); assert.equal(L.gecenBirinci.xp, 30); });
});

test("canlı deneme sonucu, sonuç saatinden önce puan üzerinden sızmaz; sonra sayılır", async () => {
  const { T, sos, uye, puan } = await ortam(), u = await uye("canli"), t = Date.now();
  await sos("ben", { m: "GET", cookie: u.cookie });
  T.DB.db.prepare("INSERT INTO canli (id, baslik, tur, baslangic, sure, adet, sorular, secs, tarih) VALUES ('c1', 'x', 'TYT', ?, 20, 30, '[]', '[]', ?)").run(t - 5 * 60000, t);
  T.DB.db.prepare("INSERT INTO canli_sonuc (canli, kid, cevap, d, y, b, net, sure, tarih) VALUES ('c1', ?, '[]', 20, 5, 5, 18.75, 60, ?)").run(u.kid, t);
  assert.equal(await puan(u), 0);
  await saatle(20 * 60000, async () => { assert.equal(await puan(u), 20 * 10 + 5 * 2 + 50); });
});

test("hesap silinince hesaplanan puan satırı da silinir", async () => {
  const { T, uye, puan, calis, id } = await ortam(), u = await uye("sil");
  await calis(u, id(0, 2), () => true); await puan(u);
  const { sosyalSil } = await import("../lib/sosyal.js"); await sosyalSil(T.env, u.kid);
  assert.equal(T.DB.db.prepare("SELECT COUNT(*) n FROM lig_puan WHERE kid = ?").get(u.kid).n, 0);
});

test("soru kayıt tablosu yokken (yeni kurulum) hata vermez: puan 0", async () => {
  const { T, sos, uye } = await ortam(), u = await uye("bos");
  T.DB.db.exec("DROP TABLE IF EXISTS web_bitis"); const r = await sos("xp", { cookie: u.cookie }); assert.equal(r.s, 200); assert.equal(r.j.xp, 0);
});
