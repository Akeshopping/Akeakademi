// Ortak örnekler · SİTE tarafı: seri, konu yüzdesi, ısı haritası rengi, zayıf konu ve net tahmini. Uygulama tarafı: mobile/test/ortak_gelisim_test.dart.
// AKE_ORNEK_YAZ=1: net tahmininin sayılarını sitenin bugünkü sonucundan dosyaya yazar (yalnız elle; kural bilerek değişince).
process.env.TZ = "Europe/Istanbul";
import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import { siteIslev } from "./yardim/site-islev.mjs";
const Y = new URL("./ortak/gelisim.json", import.meta.url), O = JSON.parse(fs.readFileSync(Y, "utf8"));
const yerel = a => new Date(a[0], a[1] - 1, a[2], a[3]).getTime(), duz = x => JSON.parse(JSON.stringify(x));
test("seri", () => { for (const o of O.seri) { const S = { daily: Object.fromEntries(Object.entries(o.gunluk).map(([k, q]) => [k, { q, c: 0, fm: 25 }])) }; assert.deepEqual(duz(siteIslev(["dayKey", "haftaYerel", "streakInfo"], { S }, yerel(o.simdi)).streakInfo()), { n: o.n, bridged: o.koprulu, hazir: o.hazir }, o.ad); } });
test("konu yüzdesi, ısı rengi ve zayıf konu", () => { for (const o of O.konu) { const S = { topic: { "mat|Örnek": o.konu } }, f = siteIslev(["pct", "konuOzet", "isiSinif", "ZAYIF_SORU", "weakTopics"], { S, SUBJ: { mat: { n: "Matematik" } } }), k = f.konuOzet("mat", "Örnek"); assert.equal(k.acc, o.yuzde, o.ad); assert.equal(f.isiSinif(k.acc), "h" + o.isi, o.ad); assert.equal(f.weakTopics().length > 0, o.zayif, o.ad); } });
test("net tahmini", () => {
  const yaz = process.env.AKE_ORNEK_YAZ === "1";
  for (const o of O.tahmin) { const S = { profile: { examDate: o.sinav }, exams: o.denemeler.map(([type, date, d, y, b]) => ({ type: type || null, date, d, y, b, net: d - y / 4 })) }, r = duz(siteIslev(["EXAM_DEFAULT", "EXAMS", "netTahmin"], { S }, o.simdiMs).netTahmin()).map(x => ({ tur: x.t, adet: x.n, tam: x.full, simdi: +x.simdi.toFixed(6), tahmin: +x.tahmin.toFixed(6), hafta: +x.hafta.toFixed(6), yeter: x.yeter }));
    if (yaz) o.sonuc = r; else assert.deepEqual(r, o.sonuc, o.ad); }
  if (yaz) fs.writeFileSync(Y, JSON.stringify(O, null, 1).replace(/\[\n\s+([^[\]{}]*?)\n\s+\]/g, (m, a) => "[" + a.replace(/\n\s+/g, " ") + "]") + "\n");
});
