// TOPLU VERİ TOPLAMA + KOTA KORUMASI (gerçek sunucu kodu + node:sqlite). Öğrenci akışı kısıtlanmaz; toplu çekme sunucu tarafında sınırlanır.
import test from "node:test";
import assert from "node:assert/strict";
import { kur, tohumla } from "./yardim/soru-v2.mjs";

const T = await kur(), { giris, api, DB, premiumYap } = T;
await T.hazirla();
tohumla(DB, 1700, { onek: "t", s: "mat", konular: ["Sayılar"], zorluklar: [1, 2] });
const idler = (n, atla = 0) => DB.db.prepare("SELECT id FROM soru ORDER BY id LIMIT ? OFFSET ?").all(n, atla).map(r => r.id);
let k = 0; const kul = async premium => { const g = await giris(`tp${++k}@ornek.com`); if (premium) premiumYap(g.kid); return g; };
const kayit = (c, calisma, sorular, ek) => api("web-calisma", { cookie: c.cookie, govde: { calisma, sorular, ...ek } });
const gonder = (c, calisma, cevaplar) => api("web-cevap", { cookie: c.cookie, govde: { calisma, cevaplar } });

test("Premium: büyük kayıtlarla (gövde sınırı 4 KB ≈ 250 kimlik) günlük toplam 1500 soru kimliğinde durur (eskiden 60×500=30.000)", async () => {
  const c = await kul(true); let verilen = 0, ret = null;
  for (let i = 0; i < 10; i++) {
    const r = await kayit(c, `gunluk-${String(i).padStart(2, "0")}-000000`, idler(250, i * 100), {});
    if (r.s === 200) verilen += r.j.izinli; else { ret = r; break; }
  }
  assert.ok(verilen <= 1500, "izinli toplam " + verilen); assert.equal(verilen, 1500, "toplam " + verilen);
  assert.ok(ret && ret.s === 429 && ret.j.error === "gunluk_soru_siniri", ret && ret.t);
});

test("istemci 'basla' ile geriye tarih vererek günlük pencereyi kaydıramaz (sunucu saati)", async () => {
  const c = await kul(true), eski = Date.now() - 13 * 86400000; let verilen = 0, ret = null;
  for (let i = 0; i < 8; i++) {
    const r = await kayit(c, `geri-${String(i).padStart(2, "0")}-00000000`, idler(250, i), { basla: eski });
    if (r.s === 200) verilen += r.j.izinli; else { ret = r; break; }
  }
  assert.ok(verilen <= 1500, "geriye tarihle pencere aşıldı: " + verilen); assert.ok(ret && ret.s === 429);
});

test("deneme en çok 200 soru; 240'lık 'boş deneme' ile anahtar çekilemez", async () => {
  const c = await kul(true);
  const r = await kayit(c, "deneme-uzun-00001", idler(240), { mod: "exam" });
  assert.equal(r.s, 400);
  assert.equal((await kayit(c, "deneme-120-000001", idler(120), { mod: "exam" })).s, 200);   // TYT boyu serbest
});

test("seri kayıt açma: 10 dakikada en çok 12 kayıt (küçük kayıtlarla da)", async () => {
  const c = await kul(true); let son = null, kabul = 0;
  for (let i = 0; i < 20; i++) { const r = await kayit(c, `seri-${String(i).padStart(2, "0")}-0000000`, idler(2, i), {}); if (r.s === 200) kabul++; else { son = r; break; } }
  assert.equal(kabul, 12); assert.equal(son.s, 429); assert.equal(son.j.error, "cok_hizli");
});

test("pratik cevap hızı: 60 sn'de 100 cevaptan sonra 429; normal öğrenci hızında sorun yok", async () => {
  const c = await kul(true), ids = idler(200);
  await kayit(c, "hiz-0000000000001", ids.slice(0, 200), {});
  let gec = 0, ret = null;
  for (let i = 0; i < 200; i += 50) { const r = await gonder(c, "hiz-0000000000001", ids.slice(i, i + 50).map(s => ({ soru: s, secim: 0 }))); if (r.s === 200) gec += r.j.kaydedilen; else { ret = r; break; } }
  assert.equal(gec, 100); assert.ok(ret && ret.s === 429 && ret.j.error === "cok_hizli");
  const d = await kul(true), kimlik = idler(10);
  await kayit(d, "hiz-0000000000002", kimlik, {});
  for (const s of kimlik) assert.equal((await gonder(d, "hiz-0000000000002", [{ soru: s, secim: 1 }])).s, 200);   // tek tek: sorun yok
});

test("aynı çalışma kimliğiyle ağ yeniden denemesi sınırlara takılmaz (idempotent) ve hak yeniden düşmez", async () => {
  const c = await kul(true), ids = idler(300);
  const a = await kayit(c, "tekrar-0000000001", ids, {}), b = await kayit(c, "tekrar-0000000001", ids, {});
  assert.equal(a.s, 200); assert.equal(b.s, 200); assert.equal(b.j.tekrar, true);
  const top = DB.db.prepare("SELECT COALESCE(SUM(adet),0) n FROM soru_oturum WHERE kid = ?").get(c.kid).n; assert.equal(top, 300);
});

test("ücretsiz hesap: günlük 20 hak sınırı korunur (yeni koruma onu gevşetmez)", async () => {
  const c = await kul(false);
  const r = await kayit(c, "ucretsiz-00000001", idler(60), {});
  assert.equal(r.s, 200); assert.ok(r.j.izinli <= 20, "ücretsiz izinli " + r.j.izinli);
});
