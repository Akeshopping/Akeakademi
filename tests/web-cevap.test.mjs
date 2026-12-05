// Web'de çözülen soruların sunucuya doğrulanarak işlenmesi (POST /api/soru/web-cevap) · GERÇEK sunucu kodu + node:sqlite.
// Sorun: web testi sunucu oturumu açmadan çözülüyordu (yalnız /api/hesap/kota + veri/stats); Premium rota/analiz ise yalnız
// soru_oturum / soru_oturum_soru okur. Bu yüzden webde çözülen sorular analize hiç girmiyordu.
// Çalıştırma: node --test tests/web-cevap.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { kur, tohumla } from "./yardim/soru-v2.mjs";

const KOK = "https://akeakademi.com";
const T = await kur();
const { giris, api, DB, premiumYap, hesapKota } = T;
await T.hazirla();
tohumla(DB, 60, { onek: "w", s: "mat", konular: ["Sayılar", "Fonksiyonlar"], zorluklar: [1, 2, 3] });
const soruMod = await import(pathToFileURL(resolve("functions/api/soru/[[yol]].js")).href);
const hesapMod = await import(pathToFileURL(resolve("functions/api/hesap/[[yol]].js")).href);

const dogruSik = id => DB.db.prepare("SELECT a FROM soru WHERE id = ?").get(id).a;
const idler = (konu, n) => DB.db.prepare("SELECT id FROM soru WHERE t = ? ORDER BY id LIMIT ?").all(konu, n).map(r => r.id);
const kullanici = async (e, plan) => { const g = await giris(e); if (plan === "premium") premiumYap(g.kid); return g; };
const cevap = (soru, secim) => ({ soru, secim, ts: Date.now() });
const gonder = (c, calisma, cevaplar, ek = {}) => api("web-cevap", { cookie: c.cookie, govde: { calisma, cevaplar, ...ek } });
/* web testi başlarken sunucu hakkı + izinli listeyi ayırır (POST /api/soru/web-calisma); web-cevap yalnız bu kayda yazar */
const kayit = (c, calisma, sorular, ek = {}) => api("web-calisma", { cookie: c.cookie, govde: { calisma, sorular, ...ek } });
const analiz = async c => { const r = await soruMod.onRequest({ request: new Request(KOK + "/api/soru/analiz?tz=180", { headers: { origin: KOK, cookie: c.cookie } }), env: T.env, params: { yol: ["analiz"] } }); return r.json(); };
const sayi = (sql, ...a) => DB.db.prepare(sql).get(...a).n;

test("1) web cevabı Premium analizine girer: sunucu soru kimliğini ve doğruluğu kendi bankasından hesaplar", async () => {
  const c = await kullanici("wc1@ornek.com", "premium");
  const liste = idler("Sayılar", 20);
  /* ilk 12'si yanlış şık, kalanı doğru; istemci doğruluk iddiası GÖNDERMEZ (yalnız seçilen şık) */
  const cev = liste.map((id, i) => cevap(id, i < 12 ? (dogruSik(id) + 1) % 5 : dogruSik(id)));
  assert.equal((await kayit(c, "calisma-wc1-0123456789", liste)).s, 200, "önce sunucu çalışma kaydı (Premium: hak düşmez)");
  const r = await gonder(c, "calisma-wc1-0123456789", cev);
  assert.equal(r.s, 200, JSON.stringify(r.j));
  assert.deepEqual([r.j.kaydedilen, r.j.tekrar, r.j.izinsiz], [20, 0, 0]);
  const a = await analiz(c);
  assert.equal(a.cevap, 20, "web cevapları analizde");
  assert.equal(a.farkliSoru, 20);
  assert.equal(a.yanlis, 12);
  assert.equal(a.zayifKonular[0].konu, "Sayılar");
});

test("2) tekrar gönderim çift saymaz (aynı olaylar, aynı soru farklı şık); kota hiç değişmez", async () => {
  const c = await kullanici("wc2@ornek.com");
  const liste = idler("Fonksiyonlar", 5);
  const once = await kayit(c, "calisma-wc2-0123456789", liste);          // web testi başlarken hakkı + izinli listeyi bu uçla ayırır
  assert.equal(once.j.verildi, 5);
  const kalan0 = (await (await hesapMod.onRequest({ request: new Request(KOK + "/api/hesap/kota", { headers: { cookie: c.cookie } }), env: T.env, params: { yol: ["kota"] } })).json()).kalanSoru;
  const cev = liste.map(id => cevap(id, dogruSik(id)));
  assert.equal((await gonder(c, "calisma-wc2-0123456789", cev)).j.kaydedilen, 5);
  const tekrar = await gonder(c, "calisma-wc2-0123456789", cev);                       // ağ yeniden denemesi
  assert.deepEqual([tekrar.s, tekrar.j.kaydedilen, tekrar.j.tekrar], [200, 0, 5]);
  const degisik = await gonder(c, "calisma-wc2-0123456789", liste.map(id => cevap(id, (dogruSik(id) + 1) % 5)));   // aynı soru, başka şık: kilitli
  assert.deepEqual([degisik.j.kaydedilen, degisik.j.tekrar], [0, 5]);
  assert.equal(sayi("SELECT COUNT(*) n FROM soru_oturum_soru WHERE oturum IN (SELECT id FROM soru_oturum WHERE kid = ?)", c.kid), 5);
  assert.equal(sayi("SELECT COUNT(*) n FROM soru_oturum_soru WHERE oturum IN (SELECT id FROM soru_oturum WHERE kid = ?) AND dogru = 1", c.kid), 5, "ilk cevap kalır");
  const kalan1 = (await (await hesapMod.onRequest({ request: new Request(KOK + "/api/hesap/kota", { headers: { cookie: c.cookie } }), env: T.env, params: { yol: ["kota"] } })).json()).kalanSoru;
  assert.equal(kalan1, kalan0, "web-cevap kotadan düşmez: hak yalnız web-calisma ile bir kez ayrılır");
});

test("3) web cevabı hesabın ilerleme belgesine ikinci kez işlenmez (web kendi stats'ını zaten yazdı)", async () => {
  const c = await kullanici("wc3@ornek.com");
  const stats = JSON.stringify({ topic: { "mat|Sayılar": [3, 0, 0] }, _u: 5 });
  DB.db.prepare("INSERT INTO veri (kid, alan, json, u) VALUES (?, 'stats', ?, 5)").run(c.kid, stats);
  const cev = idler("Sayılar", 3).map(id => cevap(id, dogruSik(id)));
  assert.equal((await kayit(c, "calisma-wc3-0123456789", cev.map(x => x.soru))).s, 200);
  assert.equal((await gonder(c, "calisma-wc3-0123456789", cev)).j.kaydedilen, 3);
  const r = await api("ilerleme", { cookie: c.cookie, govde: { tz: 180 } });
  assert.equal(r.s, 200);
  assert.equal(DB.db.prepare("SELECT json FROM veri WHERE kid = ? AND alan = 'stats'").get(c.kid).json, stats, "mobil ilerleme süpürmesi web cevabını sayaçlara ekleyemez");
});

test("4) geçersiz girdi: bilinmeyen alan, kötü şık, uzun liste, banka dışı kimlik (üretilmiş soru) atlanır; oturumsuz 401; çapraz hesap yok", async () => {
  const c = await kullanici("wc4@ornek.com", "premium"), d = await kullanici("wc4b@ornek.com", "premium");
  const [id] = idler("Sayılar", 1);
  assert.equal((await gonder(c, "calisma-wc4-0123456789", [cevap(id, 7)])).s, 400, "şık 0-4");
  assert.equal((await gonder(c, "calisma-wc4-0123456789", [{ ...cevap(id, 1), dogru: true }])).s, 400, "istemci doğruluk alanı gönderemez");
  assert.equal((await gonder(c, "kısa", [cevap(id, 1)])).s, 400, "çalışma kimliği");
  assert.equal((await gonder(c, "calisma-wc4-0123456789", Array.from({ length: 51 }, () => cevap(id, 1)))).s, 400, "en çok 50");
  assert.equal((await gonder(c, "calisma-wc4-0123456789", [cevap(id, 1)], { fazla: 1 })).s, 400);
  assert.equal((await kayit(c, "calisma-wc4-0123456789", ["uret-123-yok", id])).s, 200, "bankada olmayan (istemcide üretilen) kimlik izinli listeye girmez");
  const g = await gonder(c, "calisma-wc4-0123456789", [cevap("uret-123-yok", 2), cevap(id, dogruSik(id))]);
  assert.deepEqual([g.s, g.j.kaydedilen, g.j.izinsiz], [200, 1, 1], "izinli listede olmayan soru kaydedilmez ve AÇIKÇA bildirilir (hata değil)");
  assert.equal((await api("web-cevap", { govde: { calisma: "calisma-wc4-0123456789", cevaplar: [cevap(id, 1)] } })).s, 401);
  assert.equal(sayi("SELECT COUNT(*) n FROM soru_oturum WHERE kid = ?", d.kid), 0, "başka hesaba satır yazılmaz");
  assert.equal((await analiz(d)).cevap, 0);
});

test("5) aynı çalışma kimliği iki hesapta ayrı kalır; hesap silince web cevapları da silinir", async () => {
  const c = await kullanici("wc5@ornek.com"), d = await kullanici("wc5b@ornek.com");
  const [id] = idler("Sayılar", 1);
  assert.equal((await kayit(c, "calisma-ortak-0123456789", [id])).s, 200);
  assert.equal((await kayit(d, "calisma-ortak-0123456789", [id])).s, 200);
  assert.equal((await gonder(c, "calisma-ortak-0123456789", [cevap(id, 0)])).j.kaydedilen, 1);
  assert.equal((await gonder(d, "calisma-ortak-0123456789", [cevap(id, 0)])).j.kaydedilen, 1, "başka hesap aynı kimlikle çakışmaz");
  const sil = await hesapMod.onRequest({ request: new Request(KOK + "/api/hesap/sil", { method: "POST", headers: { cookie: c.cookie, origin: KOK, "content-type": "application/json", "cf-connecting-ip": "10.9.9.9" }, body: "{}" }), env: T.env, params: { yol: ["sil"] } });
  assert.equal(sil.status, 200, await sil.text());
  assert.equal(sayi("SELECT COUNT(*) n FROM soru_oturum WHERE kid = ?", c.kid), 0);
  assert.equal(sayi("SELECT COUNT(*) n FROM soru_oturum_soru WHERE oturum NOT IN (SELECT id FROM soru_oturum)"), 0, "sahipsiz cevap satırı kalmaz");
  assert.equal(sayi("SELECT COUNT(*) n FROM ilerleme_olay WHERE kid = ?", c.kid), 0);
  assert.equal(sayi("SELECT COUNT(*) n FROM soru_oturum WHERE kid = ?", d.kid), 1, "diğer hesap etkilenmez");
});

test("6) bayrak kapalıyken web-cevap 404 ve D1'e hiç dokunmaz", async () => {
  const K = await kur({ bayrak: null });
  const r = await K.api("web-cevap", { govde: { calisma: "calisma-wc6-0123456789", cevaplar: [] } });
  assert.equal(r.s, 404);
  assert.equal(K.DB.db.prepare("SELECT COUNT(*) n FROM sqlite_master WHERE name IN ('soru_oturum','soru_oturum_soru')").get().n, 0);
  assert.equal(K.DB.sayac.prepare, 0, "D1'e hiç sorgu hazırlanmadı");
});

test("7) eşzamanlı aynı gönderim ve iki ayrı parti: satır sayısı soru sayısını aşmaz, hiçbir cevap kaybolmaz", async () => {
  const c = await kullanici("wc7@ornek.com");
  const liste = idler("Sayılar", 12);
  assert.equal((await kayit(c, "calisma-wc7-0123456789", liste)).s, 200);
  const a = liste.slice(0, 8).map(id => cevap(id, dogruSik(id))), b = liste.slice(4).map(id => cevap(id, dogruSik(id)));
  const [r1, r2, r3] = await Promise.all([gonder(c, "calisma-wc7-0123456789", a), gonder(c, "calisma-wc7-0123456789", a), gonder(c, "calisma-wc7-0123456789", b)]);
  assert.deepEqual([r1.s, r2.s, r3.s], [200, 200, 200]);
  assert.equal(sayi("SELECT COUNT(*) n FROM soru_oturum_soru WHERE oturum IN (SELECT id FROM soru_oturum WHERE kid = ?)", c.kid), 12);
  assert.equal(sayi("SELECT COUNT(*) n FROM soru_oturum WHERE kid = ?", c.kid), 1);
  assert.equal(sayi("SELECT adet n FROM soru_oturum WHERE kid = ?", c.kid), 12);
});

test("8) KARAKTERİZASYON: yarım bırakılan testin hakkı geri verilmez (kasıtlı rezervasyon): 20 → 10 → 0, 1 soru çözülmüş olsa da", async () => {
  const c = await kullanici("wc8@ornek.com");
  const durum = async () => (await (await hesapMod.onRequest({ request: new Request(KOK + "/api/hesap/kota", { headers: { cookie: c.cookie } }), env: T.env, params: { yol: ["kota"] } })).json()).kalanSoru;
  assert.equal(await durum(), 20);
  const on = idler("Sayılar", 10);
  assert.equal((await kayit(c, "calisma-wc8-0123456789", on)).j.verildi, 10);                // web testi başlarken 10 soruluk hak ayırır
  assert.equal((await gonder(c, "calisma-wc8-0123456789", [cevap(on[0], 0)])).j.kaydedilen, 1);   // yalnız 1 soru çözülür ve bırakılır
  assert.equal(await durum(), 10, "çözülmeyen 9 hak geri verilmez; web-cevap kotaya dokunmaz");
  assert.equal((await kayit(c, "calisma-wc8-0123456789", on)).j.verildi, 10);               // "Kaydet ve çık" + "Devam et": aynı çalışma, hak yeniden düşmez
  assert.equal(await durum(), 10, "devam ederken ikinci hak düşmez");
  assert.equal((await kayit(c, "calisma-wc8-yeni-0123456789", on)).j.verildi, 10);           // yepyeni test başlatmak yeniden 10 ayırır
  assert.equal(await durum(), 0, "bu davranış öğrenciye başlamadan gösterilir (web: kotaBildirimIste); sunucu kuralı değişmedi");
});
