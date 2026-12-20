// ake-mat-200'ün göç kaynak listesine alınması + 20 etiket-onayı-bekleyen sorunun KARANTİNASI. Ağ YOK; yalnız yerel dosya + saf hesap.
// Etiket kararı ONAYLANMIŞ SAYILMAZ: karantinadaki sorular göçle içe aktarılmaz (yeni 'banka' satırı olmaz). Çalıştırma: node --test tests/mat200-kaynak-listesi.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { planla, rapor, statikKaynaklar, BEKLENEN } from "../fabrika/soru-migrate.mjs";

const kar = JSON.parse(readFileSync(new URL("../fabrika/karantina.json", import.meta.url), "utf8"));
const mat = JSON.parse(readFileSync(new URL("../sorular/ake-mat-200.json", import.meta.url), "utf8"));

test("BEKLENEN ake-mat-200: 200 ve ake-ais-01: 37 içerir; diğer kaynak sayıları değişmedi", () => {
  const { "ake-ais-02": EG = 0, "ake-ais-03": TK = 0, ...TEMEL } = BEKLENEN;   /* ake-ais-02 = eğitmen kabulleri (karar işlenene kadar yok); ake-ais-03 = teknik (bağımsız çözüm) kabulleri */
  assert.deepEqual(TEMEL, { embedded: 728, r01: 99, "pilot-100": 100, "ake-yks-02-200": 200, "ake-mat-200": 200, "ake-ais-01": 37 });
});

test("karantina dosyası: yalnız ake-mat-200'ün 20 'YKS ileri düzey karma' sorusu, gerekçeli, tekil ve kaynakta var", () => {
  const k = kar["ake-mat-200"];
  assert.ok(k && k.neden && /etiket/i.test(k.neden) && /eğitmen/i.test(k.neden));
  assert.equal(k.idler.length, 20);
  assert.equal(new Set(k.idler).size, 20);
  const yks = mat.filter(q => q.t === "YKS ileri düzey karma").map(q => q.id).sort();
  assert.deepEqual([...k.idler].sort(), yks, "karantina = etiketi onay bekleyen 20 soru");
  assert.deepEqual(Object.keys(kar), ["ake-mat-200"]);
});

test("statikKaynaklar karantinadaki soruları ayırır; kaynak dosyası değişmez (200 soru)", () => {
  const m = statikKaynaklar().find(k => k.ad === "ake-mat-200");
  assert.equal(m.sorular.length, 180);
  assert.deepEqual([...m.karantina].sort(), [...kar["ake-mat-200"].idler].sort());
  assert.ok(m.sorular.every(q => !m.karantina.includes(q.id)));
  assert.equal(mat.length, 200);
});

test("planla: mat-200 listede, sapma 0 / çatışma 0 / geçersiz 0; karantina sayılır ve İÇE AKTARILMAZ", async () => {
  const kaynaklar = statikKaynaklar();
  const plan = await planla({ kaynaklar });
  const r = rapor(plan);
  assert.equal(r.sayim.sapma, 0, JSON.stringify(r.sapma));
  assert.equal(r.sayim.conflicts, 0); assert.equal(r.sayim.invalid, 0);
  assert.equal(r.sayim.karantina, 20);
  assert.equal(r.sayim.new_insert, 99 + 100 + 200 + 180 + 37 + (BEKLENEN["ake-ais-02"] || 0) + (BEKLENEN["ake-ais-03"] || 0));
  const eklenen = new Set(plan._ekle.map(e => e.id));
  for (const id of kar["ake-mat-200"].idler) assert.ok(!eklenen.has(id), id + " içe aktarılmamalı");
  assert.equal(plan._ekle.filter(e => e.kaynakAd === "ake-mat-200").length, 180);
});

test("karantina boşaltılırsa (eğitmen kararı sonrası) 200'ün tamamı içe aktarılır ve sapma yine 0", async () => {
  const kaynaklar = statikKaynaklar().map(k => k.ad === "ake-mat-200" ? { ...k, sorular: mat, karantina: undefined } : k);
  const r = rapor(await planla({ kaynaklar }));
  assert.equal(r.sayim.sapma, 0); assert.equal(r.sayim.karantina, 0); assert.equal(r.sayim.new_insert, 99 + 100 + 200 + 200 + 37 + (BEKLENEN["ake-ais-02"] || 0) + (BEKLENEN["ake-ais-03"] || 0));
});

test("sayı yine denetlenir: karantina + kalan ≠ beklenen ise sapma", async () => {
  const kaynaklar = statikKaynaklar().map(k => k.ad === "ake-mat-200" ? { ...k, sorular: k.sorular.slice(1) } : k);
  const r = rapor(await planla({ kaynaklar }));
  assert.equal(r.sayim.sapma, 1);
  assert.equal(r.sapma[0].tur, "sayi_uyusmuyor");
});
