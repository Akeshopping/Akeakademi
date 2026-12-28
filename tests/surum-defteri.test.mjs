/* Sürüm defteri: SENTETİK sorularla. Gerçek soru metni/anahtar kullanılmaz. */
import test from "node:test"; import assert from "node:assert/strict";
import { defterUret, farkla, kararTasi } from "../fabrika/surum-defteri.mjs";
import { olc, olcDavranis } from "../fabrika/sizinti-olcum.mjs";
const S = (id, q, a = 1, x = "çözüm") => ({ id, s: "mat", q, o: ["a", "b", "c", "d", "e"], a, x });
test("defter metin, şık, anahtar veya çözüm taşımaz", async () => {
  const d = await defterUret([S("T-1", "SENTETIK-KOK-1", 2, "SENTETIK-COZUM")]);
  const s = JSON.stringify(d); assert.ok(!s.includes("SENTETIK")); assert.deepEqual(Object.keys(d[0]).sort(), ["asama", "c", "h", "id", "no", "parti", "v"]);
});
test("kök değişirse h, anahtar/çözüm değişirse c değişir; aynı içerik aynı özet", async () => {
  const [a] = await defterUret([S("T-1", "k1")]), [b] = await defterUret([S("T-1", "k1")]), [k] = await defterUret([S("T-1", "k2")]), [z] = await defterUret([S("T-1", "k1", 3)]);
  assert.equal(a.h, b.h); assert.equal(a.c, b.c); assert.notEqual(a.h, k.h); assert.equal(a.h, z.h); assert.notEqual(a.c, z.c);
});
test("düzelen içerikte eski karar otomatik taşınmaz; değişmeyende taşınır", async () => {
  const eski = await defterUret([S("T-1", "k1"), S("T-2", "k2"), S("T-3", "k3")]);
  const kararlar = Object.fromEntries(eski.map(e => [e.id, { karar: "kabul", h: e.h, c: e.c }]));
  const yeni = await defterUret([S("T-1", "k1"), S("T-2", "k2-DUZELTILDI"), S("T-4", "k4")]);
  const f = farkla(eski, yeni); assert.deepEqual([f.ayni, f.degisti, f.yeni, f.kayip], [["T-1"], ["T-2"], ["T-4"], ["T-3"]]);
  const { tasinan, dusen } = kararTasi(kararlar, yeni); assert.deepEqual(Object.keys(tasinan), ["T-1"]); assert.deepEqual(dusen.sort(), ["T-2", "T-3"]);
});
test("yinelenen kimlik fark raporunda görünür", async () => {
  const d = await defterUret([S("T-1", "k1"), S("T-1", "k1")]); assert.deepEqual(farkla([], d).tekrarKimlik, ["T-1"]);
});
test("sızıntı ölçümü depodaki durumu sayı olarak verir (metin yok)", () => {
  const r = olc(); assert.ok(r.toplamStatik > 0 && r.statikAnahtarli <= r.toplamStatik); assert.ok(!JSON.stringify(r).includes('"q"'));
});
test("sızıntı ölçümü davranışa bakar: cevaplı soru dosyaları kapalı, /api/sorular cevapsız", async () => {
  assert.deepEqual(await olcDavranis(), { soruDosyasi: "kapalı (404)", herkeseAcikUc: "cevapsız" });
});
