// Çözüm metninde 0 tabanlı "N. seçenek" atfı → A–E harfi. Önce/sonra testi. Ağ YOK; yalnız yerel dosya + bellekte SQLite.
// SENTETİK örnekler kullanır (gerçek soru metni içermez). Çalıştırma: node --test tests/cozum-secenek-duzelt.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { cozumDuzelt, yamaUret, yamaSql } from "../fabrika/cozum-secenek-duzelt.mjs";

const L = "ABCDE";
const ornek = (a, x) => ({ id: "t-" + a, s: "din", t: "Deneme", d: 2, q: "Soru?", o: ["a0", "b1", "c2", "d3", "e4"], a, x });

test("her sıra (0..4) doğru harfe çevrilir ve cevap anahtarı ile tutarlıdır", () => {
  for (let a = 0; a < 5; a++) {
    const q = ornek(a, `Adım 1: Gerekçe. Bu nedenle doğru cevap ${a}. seçenektir.`);
    const r = cozumDuzelt(q);
    assert.equal(r.durum, "duzeltildi");
    assert.equal(r.x, `Adım 1: Gerekçe. Bu nedenle doğru cevap ${L[a]} şıkkıdır.`);
    assert.ok(!/\d\.\s*seçenek/.test(r.x));
    assert.equal(L.indexOf(r.x.match(/doğru cevap ([A-E]) şıkkıdır/)[1]), q.a);
  }
});

test("yalnız çözüm cümlesi değişir: kimlik, ders, konu, zorluk, soru, şıklar, cevap, pasaj aynı", () => {
  const q = { ...ornek(3, "İlk cümle. Bu nedenle doğru cevap 3. seçenektir."), p: "Bir pasaj." };
  const once = JSON.stringify(q), r = cozumDuzelt(q);
  const sonra = { ...q, x: r.x };
  for (const k of ["id", "s", "t", "d", "q", "o", "a", "p"]) assert.deepEqual(sonra[k], q[k], k);
  assert.equal(JSON.stringify(q), once, "girdi nesnesi değiştirilmez");
  assert.equal(r.x.replace("D şıkkıdır", "3. seçenektir"), q.x, "farkın tamamı tek ifade");
});

test("atıftaki sayı cevap anahtarına eşit değilse DÜZELTME YAPILMAZ (belirsiz)", () => {
  const q = ornek(2, "Bu nedenle doğru cevap 3. seçenektir.");
  const r = cozumDuzelt(q);
  assert.equal(r.durum, "belirsiz");
  assert.equal(r.x, q.x);
});

test("atıf yoksa dokunulmaz; birden fazla atıf varsa belirsiz", () => {
  assert.equal(cozumDuzelt(ornek(1, "Bu nedenle doğru cevap B şıkkıdır.")).durum, "gerekmiyor");
  assert.equal(cozumDuzelt(ornek(1, "Doğru cevap 1. seçenektir. Yani doğru cevap 1. seçenektir.")).durum, "belirsiz");
  assert.equal(cozumDuzelt(ornek(9, "doğru cevap 9. seçenektir.")).durum, "belirsiz", "geçersiz a");
});

test("SQL yaması: legacy-only, göç sonrası ve idempotent; diğer satırlara dokunmaz", () => {
  const sat = [ornek(0, "Bu nedenle doğru cevap 0. seçenektir."), { ...ornek(4, "Temiz çözüm."), id: "t-temiz" }, { ...ornek(1, "Bu nedenle doğru cevap 3. seçenektir."), id: "t-belirsiz" }];
  const db = new DatabaseSync(":memory:");
  db.exec("CREATE TABLE soru (id TEXT PRIMARY KEY, json TEXT, x TEXT)");
  const ekle = db.prepare("INSERT INTO soru VALUES (?,?,?)");
  // t-0: göç SONRASI (x kolonu dolu); t-temiz: legacy-only (x NULL); t-belirsiz: göç sonrası
  ekle.run(sat[0].id, JSON.stringify(sat[0]), sat[0].x); ekle.run(sat[1].id, JSON.stringify(sat[1]), null); ekle.run(sat[2].id, JSON.stringify(sat[2]), sat[2].x);
  const once = db.prepare("SELECT * FROM soru ORDER BY id").all();
  const yama = yamaUret(db.prepare("SELECT id, json FROM soru ORDER BY id").all());
  assert.deepEqual(yama.duzeltilen.map(r => r.id), ["t-0"]);
  assert.deepEqual(yama.belirsiz.map(r => r.id), ["t-belirsiz"]);
  assert.deepEqual(yama.gerekmeyen.map(r => r.id), ["t-temiz"]);
  const sql = yamaSql(yama);
  db.exec(sql);
  const sonra = db.prepare("SELECT * FROM soru ORDER BY id").all();
  const q0 = JSON.parse(sonra.find(r => r.id === "t-0").json);
  assert.equal(q0.x, "Bu nedenle doğru cevap A şıkkıdır.");
  assert.equal(sonra.find(r => r.id === "t-0").x, q0.x, "x kolonu json ile aynı");
  assert.deepEqual(sonra.filter(r => r.id !== "t-0"), once.filter(r => r.id !== "t-0"), "diğer satırlar aynen");
  const degisen = Object.keys(JSON.parse(once[0].json)).filter(k => JSON.stringify(JSON.parse(once[0].json)[k]) !== JSON.stringify(q0[k]));
  assert.deepEqual(degisen, ["x"], "yalnız x alanı değişti");
  db.exec(sql);   // idempotent: ikinci çalıştırma hiçbir şeyi değiştirmez
  assert.deepEqual(db.prepare("SELECT * FROM soru ORDER BY id").all(), sonra);
});

test("yama, satır başka bir şeye dönüşmüşse (koruma koşulu uymuyorsa) uygulanmaz", () => {
  const q = ornek(2, "Bu nedenle doğru cevap 2. seçenektir.");
  const db = new DatabaseSync(":memory:");
  db.exec("CREATE TABLE soru (id TEXT PRIMARY KEY, json TEXT, x TEXT)");
  const yama = yamaUret([{ id: q.id, json: JSON.stringify(q) }]);
  db.prepare("INSERT INTO soru VALUES (?,?,?)").run(q.id, JSON.stringify({ ...q, x: "Başkası düzenledi." }), "Başkası düzenledi.");
  db.exec(yamaSql(yama));
  assert.equal(JSON.parse(db.prepare("SELECT json FROM soru").get().json).x, "Başkası düzenledi.");
});

test("biçimi bozuk / yeniden serileştirmede değişen json için yama üretilmez (belirsiz)", () => {
  const q = ornek(1, "doğru cevap 1. seçenektir.");
  const bosluklu = JSON.stringify(q, null, 1);
  assert.deepEqual(yamaUret([{ id: "t-1", json: bosluklu }]).belirsiz.map(r => r.id), ["t-1"]);
  assert.deepEqual(yamaUret([{ id: "t-2", json: "{bozuk" }]).belirsiz.map(r => r.id), ["t-2"]);
});

test("depodaki statik kaynaklar ve gömülü olmayan dosyalar: 0 tabanlı seçenek atfı YOK (gerileme koruması)", () => {
  for (const dosya of JSON.parse(readFileSync(new URL("../sorular/liste.json", import.meta.url), "utf8"))) {
    for (const q of JSON.parse(readFileSync(new URL("../sorular/" + dosya, import.meta.url), "utf8"))) {
      assert.ok(!/\d\.\s*(seçenek|şık)/i.test(String(q.x)), dosya + " " + q.id);
    }
  }
});
