// /api/sorular numaralı-öncül süzgeci: yanlış pozitifler (cümle/sözcük numaralama soruları) görünür; gerçek bozuk öncül soruları GİZLİ kalır.
// YEREL SQLite; dış servis YOK. Çalıştırma: node --import ./tests/yardim/ag-kapali.mjs --test tests/soru-gorunur.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { numaraliBozukMu } from "../lib/soru-gorunur.js";
import { kur, belgele } from "./yardim/soru-v2.mjs";

/* Referans: dar düzeltmeden ÖNCEKİ süzgeç (functions/api/sorular.js, f2e5225) — birebir. */
const eskiGizli = q => { const nm = (((q.p || "") + "\n" + q.q).match(/(^|\n)\s*(I{1,3}|IV|V)[.)]\s|\((I{1,3}|IV|V)\)/g) || []).length >= 2; return !!(nm && (q.o || []).filter(x => /^(yalnız\s+)?(I{1,3}|IV|V)(\s|,|$)/i.test(String(x).trim())).length < 3); };

const ONCUL = "I. Kitap okumak bilgiyi artırır.\nII. Düzenli çalışmak başarıyı getirir.\nIII. Dinlenmek verimi düşürür.\n\nYukarıdaki yargılardan hangileri doğrudur?";
const ROMEN = ["Yalnız I", "Yalnız II", "I ve II", "II ve III", "I, II ve III"], DUZ = ["Kitap okumak", "Çalışmak", "Dinlenmek", "Verim", "Başarı"];
const S = (id, q, o) => ({ id, s: "turkce", t: "x", d: 2, q, o, a: 0, x: "çözüm" });

const OLGULAR = {
  /* gerçek öncül soruları: ESKİ davranış korunur */
  oncul_sağlam: [S("o1", ONCUL, ROMEN), false, false],
  oncul_siklar_kayip: [S("o2", ONCUL, DUZ), true, true],
  oncul_iki_romen_sik: [S("o3", ONCUL, ["Yalnız I", "I ve II", DUZ[2], DUZ[3], DUZ[4]]), true, true],
  oncul_parantezli_bozuk: [S("o4", "(I) A. (II) B. (III) C.\nBunlardan hangileri doğrudur?", DUZ), true, true],
  numarasiz_soru: [S("o5", "Aşağıdakilerden hangisi doğrudur?", DUZ), false, false],
  /* YANLIŞ POZİTİFLER (üretimde 104, 110, 064, 163): eski süzgeç gizliyordu, yeni görünür */
  sozcuk_numaralama_110: [S("y1", "Kimi (I) eleştirmenler, modern şiirin oldukça (II) kapalı bir anlatıma sahip olduğunu (III) ileri sürer; ancak (IV) dikkatli bir okur, gizli anlamı kolaylıkla (V) yakalayabilir.\n\nBu cümledeki numaralanmış sözcüklerle ilgili aşağıdakilerden hangisi yanlıştır?", ["I. sözcük belgisiz sıfattır.", "II. sözcük bir zarftır.", "III. sözcük fiilimsidir.", "IV. sözcük bir edattır.", "V. sözcük bir zarftır."]), true, false],
  cumle_numaralama_064: [S("y2", "(I) Kazılarda çıkan eşyalar ipuçları sunar.\n(II) Nitekim bir höyükteki kaplar beslenmeyi aydınlatmıştır.\n\nNumaralanmış II. cümleyle ilgili aşağıdakilerden hangisi söylenebilir?", ["I. cümledeki görüşü çürütmektedir.", "I. cümlenin ön koşuludur.", "I. cümledeki araştırmaları yetersiz bulur.", "I. cümledeki yargıyı örneklendirir.", "I. cümleyi bir coğrafyayla sınırlar."]), true, false],
  cumle_numaralama_163: [S("y3", "(I) A. (II) B. (III) C. (IV) D. (V) E.\n\nBu parçadaki cümlelerle ilgili aşağıdakilerden hangisi yanlıştır?", ["I. cümlede bir saptama vardır.", "II. cümlede gerekçe vardır.", "III. cümlede sonuç vardır.", "IV. cümlede yakınma vardır.", "V. cümlede kesin çözüm vardır."]), true, false],
  iki_cumle_birlestir_104: [S("y4", "I. Geleneksel el sanatları estetik anlayışı taşır.\nII. Seri üretim nedeniyle ustalar çırak bulamıyor.\n\nBu iki cümlede ifade edilenlerin anlamca doğru birleştirilmiş hâli aşağıdakilerden hangisidir?", ["Seri üretim yüzünden ustalar görevini ihmal ediyor.", "Geleneksel el sanatlarında seri üretim nedeniyle çırak bulmak zorlaşmıştır.", "El sanatları çırağa bağlıdır.", "Seri üretime geçilmedikçe el sanatları yok olur.", "Seri üretim estetiği değiştirmiştir."]), true, false],
  /* 104 benzeri ama öncül işareti var → hâlâ GİZLİ (şıklar kayıpsa) */
  birlestir_ama_hangileri: [S("y5", "I. A.\nII. B.\n\nBu iki cümleden hangileri doğrudur?", DUZ), true, true],
};

for (const [ad, [q, eski, yeni]] of Object.entries(OLGULAR)) {
  test(`süzgeç · ${ad}`, () => { assert.equal(eskiGizli(q), eski, "referans (eski) beklentisi"); assert.equal(numaraliBozukMu(q), yeni); });
}

test("yeni süzgeç eskisinden FAZLA gizlemez (tüm olgular + depodaki tüm soru dosyaları)", async () => {
  const fs = await import("node:fs"), path = await import("node:path");
  const havuz = Object.values(OLGULAR).map(x => x[0]);
  for (const d of ["sorular", "matematik-yks-sorulari"]) if (fs.existsSync(d)) for (const f of fs.readdirSync(d)) if (f.endsWith(".json")) { try { const a = JSON.parse(fs.readFileSync(path.join(d, f), "utf8")); if (Array.isArray(a)) havuz.push(...a.filter(q => q && Array.isArray(q.o) && typeof q.q === "string")); } catch { } }
  assert.ok(havuz.length > 100);
  const fazla = havuz.filter(q => numaraliBozukMu(q) && !eskiGizli(q)); assert.deepEqual(fazla, []);
});

test("uç nokta: /api/sorular yanlış pozitifleri gösterir, bozuk öncül sorusunu GİZLER", async () => {
  const T = await kur(); await T.hazirla();
  const ekle = (q, i) => T.DB.db.prepare("INSERT INTO soru (id, s, t, d, json, durum, tarih, karar, govde, a, x) VALUES (?, ?, ?, ?, ?, 'onayli', ?, ?, ?, ?, ?)").run(q.id, q.s ?? "mat", q.t ?? "K", q.d ?? 1, JSON.stringify(q), 1000 + i, 1000 + i, JSON.stringify({ ...(q.p ? { p: q.p } : {}), q: q.q, o: q.o }), q.a ?? 0, q.x ?? "Çözüm");
  Object.values(OLGULAR).forEach(([q], i) => ekle(q, i)); belgele(T.DB.db);
  const m = await import("../functions/api/sorular.js");
  const j = await (await m.onRequest({ request: new Request("https://akeakademi.com/api/sorular"), env: T.env })).json();
  const gorunen = new Set(j.sorular.map(q => q.id));
  for (const [ad, [q, , yeni]] of Object.entries(OLGULAR)) assert.equal(gorunen.has(q.id), !yeni, ad);
});
