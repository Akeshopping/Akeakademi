// ENGEL: web karantina listesi (index.html > KARANTINA) ile D1 göç karantinası (fabrika/karantina.json → statikKaynaklar) AYRIŞAMAZ.
// Biri değişip öteki değişmezse bu test kırılır ve CI kırmızı olur (Testler + Mobil iş akışlarının Node adımları ve ayrı "karantina-engeli" işi).
// Neden: web yalnız index.html listesine, mobil/V2 yalnız D1'e bakar; liste ayrışırsa aynı soru bir platformda görünür, ötekinde gizlenir.
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync, readdirSync, existsSync } from "node:fs";
import { statikKaynaklar } from "../fabrika/soru-migrate.mjs";

const KOK = new URL("../", import.meta.url).pathname;
const oku = y => readFileSync(KOK + y, "utf8");

/* index.html içindeki KARANTINA kümesini METİNDEN okur (sayfa kodunu çalıştırmadan; bağımsız ikinci yol). */
export const webKimlikleri = html => {
  const m = html.match(/const KARANTINA = new Set\(\[([^\]]*)\]\)/);
  if (!m) throw new Error("index.html içinde 'const KARANTINA = new Set([...])' bulunamadı");
  return [...m[1].matchAll(/"([^"]+)"/g)].map(x => x[1]);
};
/* Ayrışma raporu: boş dizi = sorun yok. */
export const ayrisma = (web, d1) => {
  const hata = [], w = new Set(web), d = new Set(d1);
  if (w.size !== web.length) hata.push("web listesinde yinelenen kimlik var");
  if (d.size !== d1.length) hata.push("D1 listesinde yinelenen kimlik var");
  for (const id of w) if (!d.has(id)) hata.push(id + ": yalnız web'de karantinada, D1'de değil");
  for (const id of d) if (!w.has(id)) hata.push(id + ": yalnız D1'de karantinada, web'de değil");
  return hata;
};
const d1Kimlikleri = () => statikKaynaklar(KOK).flatMap(k => k.karantina);

test("ENGEL: web KARANTINA == göçün gerçekten karantinaya aldığı kimlikler (iki yönlü, yineleme yok)", () => {
  const web = webKimlikleri(oku("index.html")), d1 = d1Kimlikleri();
  assert.ok(web.length > 0 && d1.length > 0, "listeler boş olamaz");
  assert.deepEqual(ayrisma(web, d1), []);
  assert.deepEqual(web.slice().sort(), d1.slice().sort());
});

test("ENGEL: karantina kimliklerinin tamamı gerçek bir statik soru (yazım hatası iki listede birden gizli kalamaz)", () => {
  const var_ = new Set(JSON.parse(oku("sorular/liste.json")).flatMap(d => JSON.parse(oku("sorular/" + d)).map(q => q.id)));
  for (const id of webKimlikleri(oku("index.html"))) assert.ok(var_.has(id), id + " statik kaynaklarda yok");
  for (const id of JSON.parse(oku("fabrika/karantina.json"))["ake-mat-200"].idler) assert.ok(var_.has(id), id + " statik kaynaklarda yok");
});

test("ENGEL: karantina.json'daki her kimlik göçte 'karantina' sayılır, 'sorular' (içe aktarılacak) içinde değildir", () => {
  const web = new Set(webKimlikleri(oku("index.html")));
  for (const k of statikKaynaklar(KOK)) for (const q of k.sorular) assert.ok(!web.has(q.id), q.id + " web'de karantinada ama göçe girecek");
});

test("DENETÇİ DOĞRULAMASI: ayrışma gerçekten yakalanıyor (listelerden biri bozulunca kırmızı)", () => {
  const html = oku("index.html"), web = webKimlikleri(html), d1 = d1Kimlikleri();
  const ilk = web[0];
  /* 1) web'den bir kimlik silindi */
  const eksikHtml = html.replace(`"${ilk}", `, "");
  assert.notDeepEqual(ayrisma(webKimlikleri(eksikHtml), d1), [], "web'den kimlik silinince fark yakalanmadı");
  /* 2) web'e fazladan kimlik eklendi */
  const fazlaHtml = html.replace("const KARANTINA = new Set([", 'const KARANTINA = new Set(["AKE-MAT-200-YKS-199", ');
  assert.notDeepEqual(ayrisma(webKimlikleri(fazlaHtml), d1), [], "web'e fazla kimlik eklenince fark yakalanmadı");
  /* 3) D1 tarafından kimlik çıktı */
  assert.notDeepEqual(ayrisma(web, d1.slice(1)), [], "D1'den kimlik çıkınca fark yakalanmadı");
  /* 4) yineleme */
  assert.notDeepEqual(ayrisma([...web, ilk], d1), [], "yineleme yakalanmadı");
  /* 5) sağlam durum temiz */
  assert.deepEqual(ayrisma(web, d1), []);
});

test("ENGEL: sunucu/mobil koduna ikinci, elle yazılmış bir karantina listesi girmemiş (tek kaynak: karantina.json + index.html)", () => {
  const gez = (d) => readdirSync(KOK + d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? gez(d + "/" + e.name) : /\.(js|mjs|dart)$/.test(e.name) ? [d + "/" + e.name] : []);
  const bulunan = ["functions", "lib", "mobile/lib"].filter(d => existsSync(KOK + d)).flatMap(gez).filter(y => /AKE-MAT-200-YKS-\d{3}/.test(oku(y)));
  assert.deepEqual(bulunan, [], "kendi karantina kimliklerini taşıyan dosyalar: " + bulunan.join(", "));
});
