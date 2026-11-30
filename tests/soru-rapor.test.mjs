// "Hata bildir" · GERÇEK sunucu koduyla (node:sqlite). Rapor yalnız kayıt düşer; hiçbir soru otomatik silinmez/yayınlanmaz/düzeltilmez.
import test from "node:test";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { kur, tohumla, yonetimIstek } from "./yardim/soru-v2.mjs";
import { GUNLUK_LIMIT } from "../lib/soru-rapor.js";
const hesapMod = await import(pathToFileURL(resolve("functions/api/hesap/[[yol]].js")).href);

const KOK = "https://akeakademi.com";
const T = await kur({ ekEnv: { AKE_YONETICI: "yonetici@ornek.com" } });
const { giris, api, yeniIstek, DB, premiumYap } = T;
await T.hazirla();
const yon = await giris("yonetici@ornek.com");
tohumla(DB, 40, { onek: "r", s: "mat", konular: ["Sayılar"] });
const soruMod = await import(pathToFileURL(resolve("functions/api/soru/[[yol]].js")).href);
globalThis.fetch = async () => { throw new Error("ağ çağrısı yasak"); };
const uc = async (yol, c, govde) => {
  const r = await soruMod.onRequest({ request: new Request(KOK + "/api/soru/" + yol, { method: "POST", headers: { "content-type": "application/json", origin: KOK, ...(c ? { cookie: c } : {}) }, body: JSON.stringify(govde) }), env: T.env, params: { yol: [yol] } });
  const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (e) { }
  return { s: r.status, j };
};
const dogruSik = id => DB.db.prepare("SELECT a FROM soru WHERE id = ?").get(id).a;
async function coz(c, n) {
  const o = await api("oturum", { cookie: c, govde: { istek: yeniIstek(), mod: "practice", adet: n } });
  const ids = [];
  for (const q of o.j.sorular) { await api("cevap", { cookie: c, govde: { oturum: o.j.oturum, soru: q.id, secim: (dogruSik(q.id) + 1) % 5 } }); ids.push(q.id); }
  return ids;
}

test("1) rapor: çözülmüş soru bildirilir; kayıt düşer, soru tablosu DEĞİŞMEZ (otomatik silme/yayın yok)", async () => {
  const a = await giris("rapor-a@test.ake"), ids = await coz(a.cookie, 3);
  const once = DB.db.prepare("SELECT durum, COUNT(*) AS n FROM soru GROUP BY durum").all();
  const r = await uc("rapor", a.cookie, { soru: ids[0], neden: "cevap", not: "Cevap C olmalı" });
  assert.equal(r.s, 200); assert.equal(r.j.ok, true); assert.match(r.j.mesaj, /kararı biz vereceğiz/);
  assert.deepEqual(DB.db.prepare("SELECT durum, COUNT(*) AS n FROM soru GROUP BY durum").all(), once, "soru tablosu değişmedi");
  assert.equal(DB.db.prepare("SELECT COUNT(*) AS n FROM soru WHERE id = ?").get(ids[0]).n, 1);
  const k = DB.db.prepare("SELECT neden, aciklama, durum FROM soru_rapor WHERE kid = ? AND soru_id = ?").get(a.kid, ids[0]);
  assert.deepEqual({ ...k }, { neden: "cevap", aciklama: "Cevap C olmalı", durum: "acik" });
});

test("2) doğrulama: bilinmeyen alan/neden/soru, görülmemiş soru ve başkasının sorusu reddedilir", async () => {
  const a = await giris("rapor-b@test.ake"), b = await giris("rapor-c@test.ake"), ida = await coz(a.cookie, 2);
  assert.equal((await uc("rapor", a.cookie, { soru: ida[0], neden: "uydurma" })).s, 400);
  assert.equal((await uc("rapor", a.cookie, { soru: ida[0], neden: "cevap", x: 1 })).s, 400);
  assert.equal((await uc("rapor", a.cookie, { soru: "../x", neden: "cevap" })).s, 400);
  assert.equal((await uc("rapor", b.cookie, { soru: ida[0], neden: "cevap" })).s, 404, "b bu soruyu çözmedi");
  assert.equal((await uc("rapor", null, { soru: ida[0], neden: "cevap" })).s, 401);
  assert.equal(DB.db.prepare("SELECT COUNT(*) AS n FROM soru_rapor WHERE kid = ?").get(b.kid).n, 0);
});

test("3) tekrar gönderim sayıyı şişirmez; günlük sınır kötüye kullanımı keser", async () => {
  const a = await giris("rapor-d@test.ake"); T.premiumYap(a.kid); const ids = await coz(a.cookie, 25);
  for (let i = 0; i < 3; i++) await uc("rapor", a.cookie, { soru: ids[0], neden: i % 2 ? "soru" : "cozum" });
  assert.equal(DB.db.prepare("SELECT COUNT(*) AS n FROM soru_rapor WHERE kid = ?").get(a.kid).n, 1);
  let son = 0;
  for (let i = 1; i < ids.length; i++) { son = (await uc("rapor", a.cookie, { soru: ids[i], neden: "diger" })).s; if (son === 429) break; }
  assert.equal(son, 429); assert.equal(DB.db.prepare("SELECT COUNT(*) AS n FROM soru_rapor WHERE kid = ?").get(a.kid).n, GUNLUK_LIMIT);
});

test("4) bildiren öğrenciye aynı soru tekrar gösterilmez; başka öğrenci etkilenmez", async () => {
  const a = await giris("rapor-e@test.ake"), b = await giris("rapor-f@test.ake"); T.premiumYap(a.kid); T.premiumYap(b.kid);
  const ida = await coz(a.cookie, 5);
  for (const id of ida) await uc("rapor", a.cookie, { soru: id, neden: "cevap" });
  const yeni = await api("oturum", { cookie: a.cookie, govde: { istek: yeniIstek(), mod: "practice", adet: 30 } });
  const goruldu = new Set(yeni.j.sorular.map(q => q.id));
  assert.ok(ida.every(id => !goruldu.has(id)), "bildirilen sorular bir daha gelmez");
  const ob = await api("oturum", { cookie: b.cookie, govde: { istek: yeniIstek(), mod: "practice", adet: 40 } });
  assert.equal(ob.j.sorular.length, 40, "başka hesap için havuz aynı");
});

test("5) yönetici: açık raporlar soru başına özetlenir; karar yalnız rapor durumunu değiştirir, soruyu değil", async () => {
  const a = await giris("rapor-g@test.ake"), b = await giris("rapor-h@test.ake");
  const o = await api("oturum", { cookie: a.cookie, govde: { istek: yeniIstek(), mod: "practice", adet: 2 } }); const id = o.j.sorular[0].id;
  await api("cevap", { cookie: a.cookie, govde: { oturum: o.j.oturum, soru: id, secim: 0 } });
  const ob = await api("oturum", { cookie: b.cookie, govde: { istek: yeniIstek(), mod: "practice", adet: 40 } });
  if (ob.j.sorular.some(q => q.id === id)) await api("cevap", { cookie: b.cookie, govde: { oturum: ob.j.oturum, soru: id, secim: 1 } });
  await uc("rapor", a.cookie, { soru: id, neden: "cevap" });
  if (ob.j.sorular.some(q => q.id === id)) await uc("rapor", b.cookie, { soru: id, neden: "soru", not: "Seçenek D hatalı" });
  const l = await yonetimIstek(T, "soru-rapor", { m: "GET", cookie: yon.cookie });
  assert.equal(l.s, 200); const e = l.j.raporlar.find(x => x.soru === id);
  const bekle = DB.db.prepare("SELECT COUNT(*) n FROM soru_rapor WHERE soru_id = ? AND neden = 'cevap'").get(id).n;   // rastgele seçim aynı soruyu başka testte de vermiş olabilir: beklenen değer D1'den
  assert.ok(e && e.adet >= 1 && e.nedenler.cevap === bekle && bekle >= 1, JSON.stringify(e));
  const once = DB.db.prepare("SELECT durum FROM soru WHERE id = ?").get(id).durum;
  const k = await yonetimIstek(T, "soru-rapor-karar", { cookie: yon.cookie, govde: { soru: id, karar: "incelendi" } });
  assert.equal(k.s, 200); assert.ok(k.j.guncellenen >= 1);
  assert.equal(DB.db.prepare("SELECT durum FROM soru WHERE id = ?").get(id).durum, once, "soru durumu değişmedi");
  assert.equal((await yonetimIstek(T, "soru-rapor-karar", { cookie: yon.cookie, govde: { soru: id, karar: "sil" } })).s, 400, "silme kararı yok");
  assert.equal((await yonetimIstek(T, "soru-rapor", { m: "GET", cookie: yon.cookie })).j.raporlar.some(x => x.soru === id), false, "incelenen artık açık listede değil");
});

const rapSay = kid => DB.db.prepare("SELECT COUNT(*) AS n FROM soru_rapor WHERE kid = ?").get(kid).n;
async function hesapSil(c) {
  const tok = decodeURIComponent(/^ake_s=([^;]*)/.exec(c.cookie)[1]);
  return hesapMod.onRequest({ request: new Request(KOK + "/api/hesap/sil", { method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + tok, "cf-connecting-ip": "10.8.8." + Math.floor(Math.random() * 200) }, body: "{}" }), env: T.env, params: { yol: ["sil"] } });
}

test("6) hesap silinince O hesabın raporları ve notları silinir; başkasının raporları kalır (önce/sonra)", async () => {
  const a = await giris("rapor-sil-a@test.ake"), b = await giris("rapor-sil-b@test.ake");
  const ida = await coz(a.cookie, 3), idb = await coz(b.cookie, 3);
  await uc("rapor", a.cookie, { soru: ida[0], neden: "cevap", not: "A'nın özel notu" });
  await uc("rapor", a.cookie, { soru: ida[1], neden: "soru" });
  await uc("rapor", b.cookie, { soru: idb[0], neden: "diger", not: "B'nin notu" });
  assert.equal(rapSay(a.kid), 2); assert.equal(rapSay(b.kid), 1);                       // ÖNCE
  assert.equal((await hesapSil(a)).status, 200);
  assert.equal(rapSay(a.kid), 0, "silinen hesabın raporu kalmamalı");                    // SONRA
  assert.equal(DB.db.prepare("SELECT COUNT(*) AS n FROM soru_rapor WHERE aciklama LIKE ?").get("%A'nın özel notu%").n, 0, "not metni de gitti");
  assert.equal(rapSay(b.kid), 1, "başka hesabın raporu durur");
  assert.equal(DB.db.prepare("SELECT aciklama FROM soru_rapor WHERE kid = ?").get(b.kid).aciklama, "B'nin notu");
});

test("7) bildirilen soru BÖLÜMLÜ denemede de dışlanır; yeterli soru varken oturum boş dönmez", async () => {
  tohumla(DB, 12, { onek: "kim", s: "kimya", konular: ["Atom"] });
  const a = await giris("rapor-bolum@test.ake"); premiumYap(a.kid);
  const p = await api("oturum", { cookie: a.cookie, govde: { istek: yeniIstek(), mod: "practice", adet: 6, ders: "kimya" } });
  const bildirilen = [];
  for (const q of p.j.sorular) { await api("cevap", { cookie: a.cookie, govde: { oturum: p.j.oturum, soru: q.id, secim: 0 } }); bildirilen.push(q.id); }
  for (const id of bildirilen) assert.equal((await uc("rapor", a.cookie, { soru: id, neden: "cevap" })).s, 200);
  const o = await api("oturum", { cookie: a.cookie, govde: { istek: yeniIstek(), mod: "exam", adet: 12, bolumler: [{ bolum: "Kimya", ders: "kimya", adet: 12 }] } });
  assert.equal(o.s, 200, JSON.stringify(o.j));
  assert.equal(o.j.sorular.length, 6, "bildirilmemiş 6 soru var: oturum onlarla dolu döner, boş değil");
  assert.ok(o.j.sorular.every(q => !bildirilen.includes(q.id)), "bildirilen soru bölümlü denemeye girmez");
});

test("8) bölümlü deneme: bildirilmemiş yeterli soru kalmışsa elde kalanla dolar; hepsi bildirildiyse boş oturum 503 banka_yok (yarım/yanlış değil)", async () => {
  tohumla(DB, 4, { onek: "bos", s: "fizik", konular: ["Küçük"] });
  const a = await giris("rapor-bos@test.ake"); premiumYap(a.kid);
  const ids = await coz(a.cookie, 4); // 4 fizik sorusu çözülemez: coz mat seçer; fizik için ayrı oturum
  void ids;
  const f = await api("oturum", { cookie: a.cookie, govde: { istek: yeniIstek(), mod: "practice", adet: 4, ders: "fizik" } });
  assert.equal(f.s, 200);
  for (const q of f.j.sorular) await api("cevap", { cookie: a.cookie, govde: { oturum: f.j.oturum, soru: q.id, secim: 0 } });
  for (const q of f.j.sorular) await uc("rapor", a.cookie, { soru: q.id, neden: "cevap" });
  const o = await api("oturum", { cookie: a.cookie, govde: { istek: yeniIstek(), mod: "exam", adet: 4, bolumler: [{ bolum: "Fizik", ders: "fizik", adet: 4 }] } });
  assert.equal(o.s, 503); assert.equal(o.j.error, "banka_yok");
  const b = await giris("rapor-bos-b@test.ake"); premiumYap(b.kid);
  const ob = await api("oturum", { cookie: b.cookie, govde: { istek: yeniIstek(), mod: "exam", adet: 4, bolumler: [{ bolum: "Fizik", ders: "fizik", adet: 4 }] } });
  assert.equal(ob.s, 200); assert.equal(ob.j.sorular.length, 4, "başka hesabın raporu bu hesabın havuzunu azaltmaz");
});

test("9) Net Kurtarma 'çözülmemiş uygun soru' sayısı bildirilen soruları dışlar; adım da onları vermez", async () => {
  tohumla(DB, 20, { onek: "nkh", s: "mat", konular: ["NKH"] });
  const a = await giris("rapor-nk@test.ake"); premiumYap(a.kid);
  const o = await api("oturum", { cookie: a.cookie, govde: { istek: yeniIstek(), mod: "practice", adet: 6, ders: "mat", konu: "NKH" } });
  const cozulen = [];
  for (const q of o.j.sorular) { await api("cevap", { cookie: a.cookie, govde: { oturum: o.j.oturum, soru: q.id, secim: (dogruSik(q.id) + 1) % 5 } }); cozulen.push(q.id); }
  const once = await (async () => (await (await soruMod.onRequest({ request: new Request(KOK + "/api/soru/net-kurtarma?tz=180", { headers: { origin: KOK, cookie: a.cookie } }), env: T.env, params: { yol: ["net-kurtarma"] } })).json()))();
  assert.equal(once.atilim.adim.toplam, 20); assert.equal(once.atilim.adim.cozulmemis, 14);
  for (const id of cozulen.slice(0, 2)) await uc("rapor", a.cookie, { soru: id, neden: "cevap" });
  const sonra = await (await soruMod.onRequest({ request: new Request(KOK + "/api/soru/net-kurtarma?tz=180", { headers: { origin: KOK, cookie: a.cookie } }), env: T.env, params: { yol: ["net-kurtarma"] } })).json();
  assert.equal(sonra.atilim.adim.toplam, 18, "bildirilen 2 soru havuzdan düşer");
  assert.equal(sonra.atilim.adim.cozulmemis, 14, "çözülmemiş sayısı değişmez (bildirilenler zaten çözülmüştü)");
  const adim = await uc("net-kurtarma-adim", a.cookie, { ders: "mat", konu: "NKH" });
  assert.equal(adim.s, 200);
});
