// Erişim kodu bağlama yarışı: iki istek de "kod boş" yanıtını aldıktan SONRA yazar (en kötü kesişme her koşuda zorla kurulur; zamanlamaya bağlı değildir).
// Bulgu: 30 Aralık 2026, tests/iki-ogrenci.test.mjs CI'da bir kez "200,200" verdi. GERÇEK sunucu kodu, bellek içi veritabanı, uydurma hesaplar.
import test from "node:test"; import assert from "node:assert/strict";
import { kur } from "./yardim/soru-v2.mjs"; import { aktifPaket, kodBagla, kodUret } from "../lib/ortak.js";
const T = await kur({ ekEnv: { AKE_GIZLI: "ab".repeat(32) } }); await T.hazirla();
const sahip = k => T.DB.db.prepare("SELECT kid, COUNT(*) n FROM kod WHERE kid IN (?, ?, 'silindi')").get(...k);
/* "SELECT kid FROM kod" okumalarının ilk n tanesi, hepsi okunana kadar bekletilir; araya giren iş (varsa) yazmadan önce çalışır. */
function kapiliEnv(n, araya) {
  let okunan = 0, ac; const kapi = new Promise(r => { ac = r; });
  const DB = new Proxy(T.env.DB, { get(h, a) { const v = h[a]; if (a !== "prepare") return typeof v === "function" ? v.bind(h) : v; return s => { const st = h.prepare(s); if (!/^SELECT kid FROM kod/.test(s)) return st; return { bind: (...x) => { const b = st.bind(...x); return { first: async () => { const r = await b.first(); if (okunan < n) { if (++okunan === n) { if (araya) await araya(); ac(); } await kapi; } return r; } }; } }; }; } });
  return { ...T.env, DB };
}
const yeniKod = async kayitli => { const u = await kodUret(T.env, "premium", 30), k = typeof u === "string" ? u : u.kod; if (kayitli) { const x = await T.giris("gecici" + Math.random() + "@ornek.com"); assert.ok((await kodBagla(T.env, x.kid, k)).paket); T.DB.db.prepare("UPDATE kod SET kid = NULL WHERE kid = ?").run(x.kid); } return k; };
for (const kayitli of [false, true]) test(`iki hesap aynı anda aynı kodu bağlar: yalnız biri başarılı yanıt alır, kazananın üyeliği geri alınmaz (${kayitli ? "Shopier kodu, sahibi yok" : "kod ilk kez kullanılıyor"})`, async () => {
  const k = await yeniKod(kayitli), x = await T.giris(`y1${kayitli}@ornek.com`), y = await T.giris(`y2${kayitli}@ornek.com`), env = kapiliEnv(2);
  const c = await Promise.all([x, y].map(h => kodBagla(env, h.kid, k))), kazanan = c.findIndex(r => r.paket), kaybeden = 1 - kazanan;
  assert.equal(c.filter(r => r.paket).length, 1, "başarılı yanıt sayısı"); assert.deepEqual(c[kaybeden], { hata: "baska_hesap", durum: 409 });
  assert.equal((await aktifPaket(T.env, [x, y][kazanan].kid)).plan, "premium"); assert.equal(await aktifPaket(T.env, [x, y][kaybeden].kid), null);
});
test("aynı öğrenci düğmeye iki kez basar: ikisi de başarılı, tek kayıt", async () => {
  const k = await yeniKod(false), x = await T.giris("cift@ornek.com"), c = await Promise.all([1, 2].map(() => kodBagla(kapiliEnv(1), x.kid, k)));
  assert.ok(c.every(r => r.paket)); assert.equal(sahip([x.kid, x.kid]).n, 1);
});
test("bağlama sırasında iade gelirse iade edilen kod yeniden açılmaz", async () => {
  const k = await yeniKod(true), x = await T.giris("iade@ornek.com");
  const env = kapiliEnv(1, async () => { T.DB.db.prepare("UPDATE kod SET kid = 'silindi' WHERE kid IS NULL").run(); });
  assert.deepEqual(await kodBagla(env, x.kid, k), { hata: "baska_hesap", durum: 409 }); assert.equal(await aktifPaket(T.env, x.kid), null);
});
