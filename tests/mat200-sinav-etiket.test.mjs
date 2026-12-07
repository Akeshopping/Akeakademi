// ake-mat-200.json: 20 "YKS ileri düzey" sorunun sınav (TYT/AYT) ve konu etiketi soru bazında.
// Yerel dosya okur; ağ YOK. Çalıştırma: node --test tests/mat200-sinav-etiket.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

const yol = new URL("../sorular/ake-mat-200.json", import.meta.url);
const bugun = JSON.parse(readFileSync(yol, "utf8"));
const BEKLENEN = {
  1: ["mat", "Bölme ve bölünebilme", "orta"],
  2: ["mat", "Mutlak değer", "yüksek"],
  3: ["amat", "Üstel fonksiyon", "orta"],
  4: ["mat", "EBOB - EKOK", "yüksek"],
  5: ["mat", "Özdeşlikler", "orta"],
  6: ["mat", "Hareket problemleri", "yüksek"],
  7: ["mat", "Yüzde problemleri", "yüksek"],
  8: ["mat", "Mantık", "yüksek"],
  9: ["mat", "Fonksiyonlar", "orta"],
  10: ["amat", "Polinomlar", "yüksek"],
  11: ["amat", "Karmaşık sayılar", "yüksek"],
  12: ["amat", "Parabol", "yüksek"],
  13: ["amat", "Logaritma", "yüksek"],
  14: ["amat", "Diziler", "yüksek"],
  15: ["mat", "Olasılık", "orta"],
  16: ["amat", "Trigonometri", "yüksek"],
  17: ["amat", "Limit ve süreklilik", "yüksek"],
  18: ["amat", "Türev uygulamaları", "yüksek"],
  19: ["amat", "İntegral", "yüksek"],
  20: ["amat", "Çember (analitik geometri)", "yüksek"]
};

test("200 sorunun hepsi var, kimlikler tekil ve değişmemiş", () => {
  assert.equal(bugun.length, 200);
  assert.equal(new Set(bugun.map(q => q.id)).size, 200);
});

test("180 TYT kimlikli soru TYT Matematik (mat) kalır", () => {
  const tyt = bugun.filter(q => q.id.startsWith("AKE-MAT-200-TYT-"));
  assert.equal(tyt.length, 180);
  assert.ok(tyt.every(q => q.s === "mat"));
});

test("YKS-001..020: etiketler soru bazında; topluca AYT değil, topluca TYT de değil", () => {
  const yks = bugun.filter(q => q.id.startsWith("AKE-MAT-200-YKS-"));
  assert.equal(yks.length, 20);
  for (const q of yks) {
    const [s, t] = BEKLENEN[Number(q.id.slice(-3))];
    assert.equal(q.s, s, q.id + " ders/sınav");
    assert.equal(q.t, t, q.id + " konu");
  }
  const ayt = yks.filter(q => q.s === "amat").length;
  assert.ok(ayt > 0 && ayt < 20, "dağılım: " + ayt + " AYT");
  assert.ok(yks.every(q => q.t !== "YKS ileri düzey karma"), "genel çöp konu etiketi kalmamalı");
});

test("AYT-yalnız konular (polinom, logaritma, trigonometri, parabol, karmaşık, limit, türev, integral) TYT'ye yazılmamış", () => {
  const AYT_KONU = /polinom|logaritma|trigonometri|parabol|karmaşık|limit|türev|integral|dizi|çember/i;
  for (const q of bugun) if (AYT_KONU.test(q.t)) assert.equal(q.s, "amat", q.id + " (" + q.t + ")");
});

test("soru metni, şıklar, cevap, çözüm ve zorluk ana sürüm (93c46c5) ile birebir aynı: yalnız s ve t değişti", () => {
  const ozet = JSON.parse(readFileSync(new URL("./veri/mat200-govde-ozet.json", import.meta.url), "utf8"));
  assert.equal(Object.keys(ozet).length, 200);
  for (const q of bugun) {
    const h = createHash("sha256").update(JSON.stringify([q.q, q.o, q.a, q.x, q.d])).digest("hex").slice(0, 16);
    assert.equal(h, ozet[q.id], q.id + " gövdesi değişmiş");
  }
  assert.deepEqual(bugun.map(q => Object.keys(q).join()), bugun.map(() => "id,s,t,d,q,o,a,x"));
});
