// konu_ilerleme: hangi istek tablo OLUŞTURUR, hangisi SATIR YAZAR — SQL'i kaydederek gösterir. Çalıştırma: node --test tests/konu-ilerleme-get.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { kur } from "./yardim/soru-v2.mjs";
import { konuSemaKur } from "./yardim/konu-sema.mjs";
import { konuApi } from "../lib/konu-api.js";
import { KONULAR } from "../lib/konu-icerik/index.js";

const T = await kur({ bayrak: null }); await T.hazirla();
const { DB, env, giris } = T;
const KOK = "https://akeakademi.com", MAT = KONULAR.find(k => k.id === "tyt-mat-uslu-sayilar");
env.AKE_KONU = undefined; env.AKE_KONU_TASLAK = "1"; env.AKE_KONU_ONIZLEYEN = "ilerleme1@ornek.com";
const { cookie } = await giris("ilerleme1@ornek.com");

/* DB sarmalayıcı: her prepare/batch SQL'ini kaydeder */
function kayitli(db) { const sqller = []; return { sqller, DB: { prepare(s) { sqller.push(s); return db.prepare(s); }, batch(l) { return db.batch(l); }, exec: db.exec && db.exec.bind(db) } }; }
async function istek(yol, m = "GET", govde) {
  const k = kayitli(DB); const e2 = Object.assign(Object.create(env), { DB: k.DB });
  const r = await konuApi(new Request(KOK + "/api/konu/" + yol, { method: m, headers: { "content-type": "application/json", cookie, origin: KOK }, body: m === "GET" ? undefined : JSON.stringify(govde || {}) }), e2, { yol: yol.split("/") });
  const yazan = k.sqller.filter(s => /^\s*(CREATE|INSERT|UPDATE|DELETE|DROP|ALTER|REPLACE)/i.test(s));
  return { s: r.status, yazan, hepsi: k.sqller };
}
const GETLER = ["katalog", "ilerleme", MAT.id + "/kisa", MAT.id + "/tam", MAT.id + "/ilgili"];

test("1) TABLO YOKKEN: hiçbir GET tablo oluşturmaz/yazmaz; GET'ler 200 (boş ilerleme); yazan uçlar 503 hazir_degil", async () => {
  for (const y of GETLER) { const r = await istek(y); assert.equal(r.yazan.length, 0, y + " yazdı: " + r.yazan.join(" | ")); assert.equal(r.s, 200, y); }
  for (const y of ["ac", "yoklama", "bitir"]) { const r = await istek(MAT.id + "/" + y, "POST", y === "yoklama" ? { cevaplar: [0, 0, 0] } : {}); assert.equal(r.s, 503, y); assert.equal(r.yazan.length, 0, y + " tablosuz yazmaya çalıştı"); }
  assert.equal(DB.db.prepare("SELECT COUNT(*) n FROM sqlite_master WHERE name = 'konu_ilerleme'").get().n, 0, "tablo çalışma anında oluşturulmamalı");
});
test("2) TABLO VARKEN (0006 uygulanmış): GET'lerin HİÇBİRİ yazmaz; satır yalnız açık kullanıcı eylemiyle (POST ac/yoklama/bitir) oluşur", async () => {
  konuSemaKur(DB);
  const say = () => DB.db.prepare("SELECT COUNT(*) n FROM konu_ilerleme").get().n;
  for (const y of GETLER) { const r = await istek(y); assert.equal(r.yazan.length, 0, y + " yazdı"); }
  assert.equal(say(), 0, "yalnız GET ile hiçbir satır oluşmamalı");
  assert.equal((await istek(MAT.id + "/tam")).yazan.length, 0);
  const a = await istek(MAT.id + "/ac", "POST"); assert.equal(a.s, 200); assert.equal(a.yazan.length, 1); assert.match(a.yazan[0], /INSERT INTO konu_ilerleme/); assert.equal(say(), 1);
  const y = await istek(MAT.id + "/yoklama", "POST", { cevaplar: MAT.yoklama.map(x => x.dogru) }); assert.equal(y.s, 200); assert.ok(y.yazan.length >= 1);
  const b = await istek(MAT.id + "/bitir", "POST"); assert.equal(b.s, 200); assert.ok(b.yazan.length >= 1);
  assert.equal((await istek("ilerleme")).yazan.length, 0);
});
test("3) üretim kodunda CREATE TABLE yok (şema yalnız migrations/taslak/0006_konu.sql'de)", async () => {
  const { readFileSync } = await import("node:fs");
  for (const f of ["../lib/konu-api.js", "../lib/konu-depo.js"]) assert.equal(/CREATE\s+TABLE/i.test(readFileSync(new URL(f, import.meta.url), "utf8")), false, f);
});
