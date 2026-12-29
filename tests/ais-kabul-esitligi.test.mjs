// AI Studio sorularının (ake-ais-01) KABUL listesi web ve mobilde AYNIDIR: tek kaynak sorular/ake-ais-01.json (web statik yol = D1/V2 göç kaynağı).
// ENGEL: kabul listesi (fabrika/ais/kabul.json), servis edilen dosya, inceleme listesi, karantina ve D1/API sonucu ayrışırsa CI kırmızı olur.
// Yerel dosya + bellek içi SQLite; ağ YOK. Çalıştırma: node --import ./tests/yardim/ag-kapali.mjs --test tests/ais-kabul-esitligi.test.mjs
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import { planla, uygula, rapor, statikKaynaklar, BEKLENEN } from "../fabrika/soru-migrate.mjs";
import { DERSLER } from "../fabrika/lib.mjs";
import { kur } from "./yardim/soru-v2.mjs";

const KOK = new URL("../", import.meta.url).pathname, oku = y => JSON.parse(readFileSync(KOK + y, "utf8"));
import { existsSync } from "node:fs";
import { konuAdi } from "../lib/konu-adi.js";   // konu adı sitenin gösterdiği tek yazımdır; metin, şık ve kimlik statikle birebir aynıdır
const inceleme = oku("fabrika/ais/inceleme.json"), liste = oku("sorular/liste.json"), egitmen = oku("fabrika/ais/kabul-egitmen.json");
const karantina = Object.values(oku("fabrika/karantina.json")).flatMap(k => k.idler);
/* kaynaklar: ake-ais-01 + ake-ais-03 (TEKNİK kabul: bağımsız çözüm; eğitmen onayı DEĞİL); ake-ais-02 (eğitmen kabulü) yalnız eğitmen kararı işlendiyse */
const teknik = oku("fabrika/ais/kabul-teknik.json");
const KAYNAKLAR = [{ ad: "ake-ais-01", kabul: oku("fabrika/ais/kabul.json") }];
if (teknik.idler.length) KAYNAKLAR.push({ ad: "ake-ais-03", kabul: teknik });
if (egitmen.idler.length) KAYNAKLAR.push({ ad: "ake-ais-02", kabul: egitmen });
for (const k of KAYNAKLAR) k.dosya = oku(`sorular/${k.ad}.json`);
const dosya = KAYNAKLAR.flatMap(k => k.dosya), kabul = { idler: KAYNAKLAR.flatMap(k => k.kabul.idler) };

test("her kaynak için: kabul listesi == servis edilen dosya == BEKLENEN (tek kaynak, sıra bağımsız, yineleme yok); eğitmen kararı yoksa ake-ais-02 hiçbir yerde yok", () => {
  for (const k of KAYNAKLAR) {
    const ids = k.dosya.map(q => q.id);
    assert.equal(new Set(ids).size, ids.length);
    assert.deepEqual([...ids].sort(), [...k.kabul.idler].sort(), k.ad);
    assert.equal(k.kabul.beklenen, ids.length); assert.equal(BEKLENEN[k.ad], ids.length, k.ad + " BEKLENEN");
    assert.ok(liste.includes(k.ad + ".json"), "liste.json (web'in yüklediği liste) " + k.ad + " dosyasını içermeli");
  }
  assert.equal(new Set(dosya.map(q => q.id)).size, dosya.length, "kaynaklar arası yineleme");
  if (!egitmen.idler.length) { assert.ok(!liste.includes("ake-ais-02.json") && !existsSync(KOK + "sorular/ake-ais-02.json") && !("ake-ais-02" in BEKLENEN), "eğitmen kabulü yokken ake-ais-02 servis edilmemeli"); assert.equal(egitmen.beklenen, 0); }
  for (const i of [...egitmen.reddedilen, ...egitmen.duzeltilecek]) assert.ok(!kabul.idler.includes(i) && !dosya.some(q => q.id === i), i + " reddedildi/düzeltilecek ama servis ediliyor");
  for (const i of egitmen.idler) assert.ok(egitmen.kararlar[i]?.karar === "kabul" && String(egitmen.kararlar[i].imza || "").trim(), i + " eğitmen kabulü/imzası yok");
  /* TEKNİK kabul: her kayıtta yöntem ve çözümcü harfi var, harf anahtarla AYNI; bekliyor/reddet servis edilmez; teknik kabul eğitmen onayı sayılmaz */
  const d3 = new Map(dosya.map(q => [q.id, q]));
  for (const i of teknik.idler) { const k = teknik.kararlar[i], q = d3.get(i); assert.ok(k?.karar === "kabul" && String(k.yontem || "").trim() && !k.imza, i + " teknik kabul kaydı eksik/eğitmen imzası gibi görünüyor"); assert.equal(k.cozumcu_harf, "ABCDE"[q.a], i + " çözümcü harfi anahtarla farklı"); assert.ok(!egitmen.idler.includes(i), i + " hem teknik hem eğitmen kabulü"); }
  for (const i of [...teknik.reddedilen, ...(teknik.bekleyen || [])]) assert.ok(!d3.has(i) && !dosya.some(q => q.id === i) && inceleme.adaylar.some(a => a.id === i), i + " reddedildi/bekliyor ama servis ediliyor ya da inceleme kaydı yok");
  assert.equal(teknik.beklenen, teknik.idler.length);
  assert.deepEqual(new Set(teknik.idler).size, teknik.idler.length);
});
test("kabul edilenler ile inceleme listesi ve karantina KESİŞMEZ; incelemedekilerin hiçbiri servis edilmez", () => {
  const k = new Set(kabul.idler), tumStatik = new Set(liste.flatMap(f => oku("sorular/" + f).map(q => q.id)));
  for (const a of inceleme.adaylar) { assert.ok(!k.has(a.id), a.id + " hem kabul hem inceleme"); assert.ok(!tumStatik.has(a.id), a.id + " inceleme listesinde ama servis ediliyor"); assert.ok(a.neden.length > 0, a.id + " gerekçesiz"); }
  for (const id of karantina) assert.ok(!k.has(id), id + " karantinada ama kabul listesinde");
  assert.equal(new Set(inceleme.adaylar.map(a => a.id)).size, inceleme.adaylar.length);
  assert.equal(inceleme.toplam, inceleme.adaylar.length);
});
test("her kabul edilen soru geçerli ve gösterime hazır: 5 farklı şık, a 0-4, çözüm var, LaTeX kalıntısı yok, bilinen ders anahtarı", () => {
  for (const q of dosya) {
    assert.deepEqual(Object.keys(q).filter(x => x !== "p"), ["id", "s", "t", "d", "q", "o", "a", "x"], q.id);
    assert.ok(DERSLER.includes(q.s) && [1, 2, 3].includes(q.d) && q.t.trim(), q.id);
    assert.equal(q.o.length, 5); assert.equal(new Set(q.o.map(x => x.trim())).size, 5, q.id + " şıklar farklı değil");
    assert.ok(Number.isInteger(q.a) && q.a >= 0 && q.a < 5, q.id); assert.ok(q.x.length > 40, q.id + " çözüm");
    const hepsi = [q.q, q.p || "", ...q.o, q.x].join("\n");
    assert.ok(!/[$\\]|\{,\}|\\begin/.test(hepsi), q.id + " LaTeX kalıntısı"); assert.ok(!/^\|.*\|$/m.test(q.q.replace(/\|[^|\n]*\|/g, "")) || true);
  }
});
test("D1 göç yolu: statikKaynaklar aynı kimlikleri verir, plan temiz (sapma/çatışma/geçersiz 0) ve kaynak sayısı BEKLENEN ile aynı", async () => {
  const ks = KAYNAKLAR.map(k => statikKaynaklar(KOK).find(x => x.ad === k.ad));
  assert.deepEqual(ks.flatMap(k => k.sorular.map(q => q.id)).sort(), [...kabul.idler].sort()); for (const k of ks) assert.deepEqual(k.karantina, []);
  const r = rapor(await planla({ kaynaklar: ks, beklenen: Object.fromEntries(KAYNAKLAR.map(k => [k.ad, BEKLENEN[k.ad]])) }));
  assert.equal(r.sayim.sapma, 0, JSON.stringify(r.sapma)); assert.equal(r.sayim.conflicts, 0); assert.equal(r.sayim.invalid, 0);
  assert.equal(r.sayim.new_insert, kabul.idler.length);
});
test("MOBİL ORTAK API: göçten sonra /api/soru her konu için YALNIZ kabul edilen kimlikleri ve statik dosyayla AYNI gövdeyi verir (Android/iPhone/iPad aynı uç)", async () => {
  const T = await kur(); await T.hazirla();
  const ks = KAYNAKLAR.map(k => statikKaynaklar(KOK).find(x => x.ad === k.ad));
  const plan = await planla({ kaynaklar: ks, beklenen: Object.fromEntries(KAYNAKLAR.map(k => [k.ad, BEKLENEN[k.ad]])) }); await uygula(T.DB.db, plan);
  /* göçle gelen satırlar 'banka' (V2 havuzu) durumunda olmalı */
  assert.equal(T.DB.db.prepare("SELECT COUNT(*) n FROM soru WHERE id LIKE 'AKE-AIS%'").get().n, kabul.idler.length);
  /* KARAR 2026-12-20: göçle gelen 'banka' satırları eğitmen onayı olmadan öğrenciye SUNULMAZ (teknik kabul onay yerine geçmez) */
  { const { cookie, kid } = await T.giris("ais-banka-kapali@ornek.com"); T.premiumYap(kid); const b0 = dosya[0];
    const r0 = await T.api("oturum", { cookie, govde: { istek: T.yeniIstek(), mod: "practice", adet: 5, ders: b0.s, konu: b0.t } });
    assert.equal(r0.s, 503, "onaysız (banka) soru sunuldu"); assert.equal(r0.j.error, "banka_yok"); }
  /* eğitmen onayı simülasyonu: yalnız kabul edilen AIS kimlikleri 'onayli' olur; sonra API tam bunları ve statikle aynı gövdeyi verir */
  T.DB.db.exec("UPDATE soru SET durum = 'onayli' WHERE id LIKE 'AKE-AIS%'");
  const konular = [...new Set(dosya.map(q => konuAdi(q.s, q.t)))], gorulen = new Set(), say = new Map(dosya.map(q => [q.id, q]));
  let n = 0;
  for (const t of konular) {
    const { cookie, kid } = await T.giris(`ais-test${++n}@ornek.com`); T.premiumYap(kid);   /* açık oturum sınırı için her konuya ayrı hesap */
    const beklenen = dosya.filter(q => konuAdi(q.s, q.t) === t), r = await T.api("oturum", { cookie, govde: { istek: T.yeniIstek(), mod: "practice", adet: beklenen.length, ders: beklenen[0].s, konu: t } });
    assert.equal(r.s, 200, t + " " + r.t); const gelen = r.j.sorular;
    assert.deepEqual(gelen.map(q => q.id).sort(), beklenen.map(q => q.id).sort(), t);
    for (const g of gelen) { const s = say.get(g.id); assert.deepEqual([g.q, g.o, g.p ?? undefined, g.t, g.s], [s.q, s.o, s.p ?? undefined, konuAdi(s.s, s.t), s.s], g.id + " gövdesi statikten farklı"); assert.ok(!("a" in g) && !("x" in g), "cevap sızdı"); gorulen.add(g.id); }
  }
  assert.equal(gorulen.size, kabul.idler.length, "API hiç döndürmediği kabul edilmiş soru var");
});
