// Web karantinası: etiketi eğitmen onayı bekleyen ake-mat-200 soruları web havuzuna GİRMEZ; kaynak dosyalar değişmez.
// Sayaç (soruSayisi), konu stoku (topicsOf) ve hata listeleri aynı havuzdan beslenir. Yerel, ağ yok; sentetik değil, depodaki statik dosyalarla çalışır.
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
const oku = y => readFileSync(new URL("../" + y, import.meta.url), "utf8");
const html = oku("index.html");
const karantina = JSON.parse(oku("fabrika/karantina.json"));
const KIMLIKLER = karantina["ake-mat-200"].idler;
const liste = JSON.parse(oku("sorular/liste.json"));
const statik = liste.flatMap(d => JSON.parse(oku("sorular/" + d)));

/* sayfadaki gerçek kod: icerikOzeti … findQ (havuz + karantina) ve topicsOf; bağımlılıklar test tarafından verilir */
const a = html.indexOf("const icerikOzeti = q => {"), bitis = "function findQ(id) {";
const b = html.indexOf("\n", html.indexOf(bitis, a));
const t0 = html.indexOf("function topicsOf(s) {"), t1 = html.indexOf("\n}\n", t0) + 3;
assert.ok(a > 0 && b > a && t0 > 0, "sayfadaki havuz kodu bulunamadı");
const kur = ({ bank, ekq = [], mistakes = {} }) => new Function("BANK", "EKQ", "S", "GENS", "gensAcik",
  html.slice(a, b + 1) + "\n" + html.slice(t0, t1) + "\nreturn { allQ, soruSayisi, findQ, havuzRaporu, topicsOf, hataEntries, hataValues, KARANTINA };")(bank, ekq, { aiQs: [], mistakes }, [], () => []);
const kopya = l => l.map(q => ({ ...q }));

test("sayfadaki KARANTINA, fabrika/karantina.json ile (göç karantinasıyla) birebir aynı 20 kimlik", () => {
  const h = kur({ bank: [] });
  assert.equal(KIMLIKLER.length, 20);
  assert.deepEqual([...h.KARANTINA].sort(), [...KIMLIKLER].sort());
});

test("karantina gizler, silmez: 20 soru statik dosyada ve liste.json'da duruyor", () => {
  assert.ok(liste.includes("ake-mat-200.json"));
  const mat = JSON.parse(oku("sorular/ake-mat-200.json"));
  assert.equal(mat.length, 200);
  for (const id of KIMLIKLER) assert.ok(mat.some(q => q.id === id), id);
});

test("havuz: karantinadaki 20 soru allQ'da yok; sayaç = statik − 20; diğer 180 mat-200 sorusu duruyor", () => {
  const h = kur({ bank: kopya(statik) });
  const ids = new Set(h.allQ().map(q => q.id));
  for (const id of KIMLIKLER) assert.ok(!ids.has(id), id + " havuzda");
  assert.equal(h.soruSayisi(), statik.length - 20);
  assert.equal(h.allQ().filter(q => q.id.startsWith("AKE-MAT-200-")).length, 180);
});

test("sunucudan (EKQ) gelen karantina kimliği de havuza girmez; sunucu özeti raporda sayılmaz", () => {
  const mat = JSON.parse(oku("sorular/ake-mat-200.json")).filter(q => KIMLIKLER.includes(q.id));
  const h = kur({ bank: kopya(statik), ekq: kopya(mat) });
  assert.equal(h.soruSayisi(), statik.length - 20);
  assert.equal(h.havuzRaporu().cakisma.length, 0);
});

test("konu stoku gerçek görünür havuzla eşleşir (ders ve konu başına)", () => {
  const h = kur({ bank: kopya(statik) });
  const gorunen = statik.filter(q => !KIMLIKLER.includes(q.id));
  for (const s of [...new Set(statik.map(q => q.s))]) {
    const beklenen = {}; gorunen.filter(q => q.s === s).forEach(q => { beklenen[q.t] = (beklenen[q.t] || 0) + 1; });
    const sayfa = {}; h.topicsOf(s).forEach(x => { sayfa[x.t] = x.n; });
    assert.deepEqual(sayfa, beklenen, s);
    assert.equal(h.topicsOf(s).reduce((n, x) => n + x.n, 0), h.allQ().filter(q => q.s === s).length);
  }
});

test("hata listesi: karantinadaki sorunun eski hata kaydı görünmez, findQ bulmaz; diğer kayıtlar korunur (veri silinmez)", () => {
  const k = statik.find(q => q.id === KIMLIKLER[0]), n = statik.find(q => !KIMLIKLER.includes(q.id));
  const mistakes = { [k.id]: { q: k, n: 1, ts: 1, learned: false }, [n.id]: { q: n, n: 1, ts: 2, learned: false } };
  const h = kur({ bank: kopya(statik), mistakes });
  assert.deepEqual(h.hataEntries().map(([id]) => id), [n.id]);
  assert.equal(h.hataValues().length, 1);
  assert.equal(h.findQ(k.id), null);
  assert.equal(h.findQ(n.id).id, n.id);
  assert.ok(mistakes[k.id], "yerel kayıt silinmemeli");
});
