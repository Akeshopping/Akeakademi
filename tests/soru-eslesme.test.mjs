// Soru ↔ şık sırası ↔ doğru cevap ↔ çözüm ↔ sonuç kaydı AYNI soruya mı ait? · GERÇEK sunucu kodu + node:sqlite, sentetik sorular.
// Her sorunun şıkkı ve çözümü kendi kimliğini taşır; karışma olsa metin başka kimlik gösterir.
// Çalıştırma: node --test tests/soru-eslesme.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { kur, tohumla } from "./yardim/soru-v2.mjs";
import { onRequest as sorularUcu } from "../functions/api/sorular.js";

const T = await kur();
await T.hazirla();
tohumla(T.DB, 10, { onek: "trk", s: "turkce", konular: ["Paragraf"] });
tohumla(T.DB, 10, { onek: "mat", s: "mat", konular: ["Sayılar"] });
const banka = new Map(T.DB.db.prepare("SELECT id, s, t, a, x, govde FROM soru").all().map(r => [r.id, { ...r, ...JSON.parse(r.govde) }]));
const post = (c, yol, govde) => T.api(yol, { cookie: c.cookie, govde });
const oturum = async (c, ek) => { const r = await post(c, "oturum", { istek: T.yeniIstek(), mod: "practice", adet: 10, ...ek }); assert.equal(r.s, 200, r.t); return r.j; };
/* karışık sıra: soruları geliş sırasından farklı sırada cevapla */
const karisik = l => l.map((q, i) => [i * 7 % l.length, q]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
const soruAyni = q => { const b = banka.get(q.id); assert.ok(b, q.id); assert.deepEqual([q.s, q.t, q.q, q.o], [b.s, b.t, b.q, b.o], q.id + ": metin, ders, konu ve ŞIK SIRASI kayıttakiyle aynı"); };
const anahtarAyni = (id, k) => { const b = banka.get(id); assert.equal(k.a, b.a, id + ": doğru şık"); assert.equal(k.x, "COZUM-" + id, id + ": çözüm bu sorunun"); };

test("uygulama yolu, alıştırma: konu süzgeci, karışık sırada cevap, devam ve bitiş", async () => {
  const c = await T.giris("es1@ornek.com"); T.premiumYap(c.kid);
  const o = await oturum(c, { ders: "turkce", konu: "Paragraf" });
  assert.ok(o.sorular.every(q => q.s === "turkce" && q.t === "Paragraf"), "Paragraf çalışmasına matematik sorusu girmez");
  o.sorular.forEach(soruAyni);
  const secim = new Map();
  for (const [i, q] of karisik(o.sorular).entries()) {
    const s = i % 2 ? banka.get(q.id).a : (banka.get(q.id).a + 1) % 5; secim.set(q.id, s);
    const r = await post(c, "cevap", { oturum: o.oturum, soru: q.id, secim: s });
    assert.equal(r.s, 200, r.t); anahtarAyni(q.id, r.j); assert.equal(r.j.dogru, s === banka.get(q.id).a);
    if (i === 4) {
      const d = (await post(c, "devam", { oturum: o.oturum })).j;
      assert.deepEqual(d.sorular.map(x => x.id), o.sorular.map(x => x.id), "devamda soru sırası değişmez"); d.sorular.forEach(soruAyni);
      assert.equal(d.cevaplar.length, 5);
      for (const x of d.cevaplar) { anahtarAyni(x.soru, x); assert.equal(x.secim, secim.get(x.soru)); }
    }
  }
  const b = (await post(c, "bitir", { oturum: o.oturum })).j;
  assert.deepEqual(b.sorular.map(x => x.id), o.sorular.map(x => x.id));
  for (const x of b.sorular) { anahtarAyni(x.id, x); assert.equal(x.secim, secim.get(x.id)); assert.equal(x.dogru, x.secim === banka.get(x.id).a); }
  assert.deepEqual([b.dogru, b.yanlis, b.bos], [5, 5, 0]);
});

test("uygulama yolu, deneme: anahtar yalnız bitişte ve kendi sorusunda; boş soru boş kalır", async () => {
  const c = await T.giris("es2@ornek.com"); T.premiumYap(c.kid);
  const o = await oturum(c, { mod: "exam" }); o.sorular.forEach(soruAyni);
  const secim = new Map();
  for (const q of karisik(o.sorular).slice(0, 8)) {
    const s = (banka.get(q.id).a + secim.size) % 5; secim.set(q.id, s);
    const r = await post(c, "cevap", { oturum: o.oturum, soru: q.id, secim: s }); assert.deepEqual(r.j, { kaydedildi: true });
  }
  const b = (await post(c, "bitir", { oturum: o.oturum })).j;
  for (const x of b.sorular) { anahtarAyni(x.id, x); assert.equal(x.secim, secim.has(x.id) ? secim.get(x.id) : null); assert.equal(x.dogru, secim.has(x.id) ? x.secim === banka.get(x.id).a : null); }
  assert.equal(b.bos, 2);
});

test("site yolu: soru listesi cevapsız, anahtar aynı kimlikte; alıştırma ve deneme", async () => {
  const liste = (await (await sorularUcu({ request: new Request("https://akeakademi.com/api/sorular"), env: T.env })).json());
  assert.ok(liste.sorular.every(q => !("a" in q) && !("x" in q)));
  liste.sorular.forEach(soruAyni);
  const ids = [...banka.keys()].filter((_, i) => i % 2);
  for (const mod of ["practice", "exam"]) {
    const c = await T.giris(`es3-${mod}@ornek.com`); T.premiumYap(c.kid); const calisma = `calisma-es3-${mod}-0123456789`;
    assert.equal((await post(c, "web-calisma", { calisma, sorular: ids, mod, ...(mod === "exam" ? { surum: 2 } : {}) })).s, 200);
    const cev = karisik(ids).map((soru, i) => ({ soru, secim: (banka.get(soru).a + i) % 5, ts: Date.now() })), secim = new Map(cev.map(x => [x.soru, x.secim]));
    const r = await post(c, "web-cevap", { calisma, cevaplar: cev }); assert.equal(r.s, 200, r.t);
    if (mod === "exam") assert.ok(!r.t.includes("COZUM-"), "deneme bitmeden çözüm yok");
    const anahtarlar = mod === "exam" ? (await post(c, "web-bitir", { calisma })).j.anahtarlar : r.j.anahtarlar;
    assert.equal(anahtarlar.length, ids.length);
    for (const k of anahtarlar) { anahtarAyni(k.soru, k); assert.equal(k.secim, secim.get(k.soru)); assert.equal(k.dogru, k.secim === k.a); }
  }
});
