// Hesap verisi senkronu · ileri tarihli sürüm (veri.u) hesabı kilitleyemez ve KURTARILIR.
// Gerçek /api/hesap/veri ucu + SQLite D1 kabuğu. İki durum: (1) yeni yazma _u'yu sınırlar, (2) DB'de ZATEN ileri tarihli kayıt varsa kurtarma.
import test from "node:test";
import assert from "node:assert/strict";
import { kur } from "./yardim/soru-v2.mjs";

const T = await kur(), { DB, giris } = T;
const KOK = "https://akeakademi.com";
let n = 0;
async function yaz(k, alan, govde) {
  const mod = await import("../functions/api/hesap/[[yol]].js");
  const r = await mod.onRequest({ request: new Request(`${KOK}/api/hesap/veri/${alan}`, { method: "PUT", headers: { "content-type": "application/json", cookie: k.cookie, "cf-connecting-ip": "10.9.9.9" }, body: JSON.stringify(govde) }), env: T.env, params: { yol: ["veri", alan] } });
  return { s: r.status, j: await r.json().catch(() => null) };
}
const oku = (kid, alan) => DB.db.prepare("SELECT json, u FROM veri WHERE kid = ? AND alan = ?").get(kid, alan);
const IKI_YIL = 2 * 365 * 864e5;

test("yeni yazma: istemci _u'yu yıllarca ileri verse bile saklanan sürüm en çok +10 dk", async () => {
  const k = await giris(`saat${++n}@ornek.com`), simdi = Date.now();
  const r = await yaz(k, "stats", { _u: simdi + IKI_YIL, v: 1 });
  assert.equal(r.s, 200);
  assert.ok(oku(k.kid, "stats").u <= Date.now() + 600000 + 5, "sürüm sınırlanmadı");
});

test("KURTARMA: DB'de önceden yazılmış ileri tarihli kayıt (eski sürümden kalma) yeni yazmayı 409 ile kilitlememeli", async () => {
  const k = await giris(`saat${++n}@ornek.com`), simdi = Date.now();
  await yaz(k, "stats", { v: 1 });
  DB.db.prepare("UPDATE veri SET u = ? WHERE kid = ? AND alan = 'stats'").run(simdi + IKI_YIL, k.kid);   // eski sürümün bıraktığı bozuk sürüm
  const r = await yaz(k, "stats", { v: 2, _u: Date.now() });
  assert.equal(r.s, 200, "ileri tarihli kayıt hesabı kilitledi: " + JSON.stringify(r.j));
  const s = oku(k.kid, "stats"); assert.equal(JSON.parse(s.json).v, 2); assert.ok(s.u <= Date.now() + 600000 + 5);
});

test("sağlam kayıt korunur: gerçekten daha yeni (≤ +10 dk) kaydın üzerine ESKİ zaman damgası yazamaz", async () => {
  const k = await giris(`saat${++n}@ornek.com`), simdi = Date.now();
  await yaz(k, "stats", { v: 1, _u: simdi + 60000 });
  const r = await yaz(k, "stats", { v: 2, _u: simdi - 60000 });
  assert.equal(r.s, 409); assert.equal(JSON.parse(oku(k.kid, "stats").json).v, 1);
});

test("_b (koşullu) yolu ileri tarihli kayıtta takılmaz: istemci okuduğu sürümle yazar, yeni sürüm sınırlıdır", async () => {
  const k = await giris(`saat${++n}@ornek.com`), simdi = Date.now();
  await yaz(k, "stats", { v: 1 });
  DB.db.prepare("UPDATE veri SET u = ? WHERE kid = ? AND alan = 'stats'").run(simdi + IKI_YIL, k.kid);
  const b = oku(k.kid, "stats").u, r = await yaz(k, "stats", { v: 2, _b: b });
  assert.equal(r.s, 200); assert.ok(oku(k.kid, "stats").u <= Date.now() + 600000 + 5, "ileri tarih _b yolunda yayılıyor");
});
