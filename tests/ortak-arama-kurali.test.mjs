// Ortak arama kuralı: web (index.html bankFiltered) ve sunucu (lib/soru-api.js aramaKosulu) AYNI sözcük için AYNI kimlikleri bulur.
// Sentetik satırlar (gerçek soru metni yok). Kural: büyük/küçük harf ve Türkçe harf farkı (İ/I/ı/i, Ç/ç, Ğ/ğ, Ö/ö, Ş/ş, Ü/ü) yok sayılır.
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs"; import { DatabaseSync } from "node:sqlite";
import { aramaKosulu, ARA_KATLA, araKatla, araKucuk, ARA_KUCUK } from "../lib/soru-api.js";
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const webTablo = JSON.parse(html.match(/const ARA_KATLA = (\{[^}]*\});/)[1]);
const webKatla = new Function(`const ARA_KATLA = ${JSON.stringify(webTablo)}; return ${html.match(/const araKatla = (s => [^\n]*);/)[1]};`)();
const webKucuk = new Function(`return ${html.match(/const araKucuk = (s => [^\n]*);/)[1]};`)();
const SATIRLAR = [
  ["a1", "Işık hızı ile ilgili hangisi doğrudur?", "", "Optik"], ["a2", "ISI ve sıcaklık", "", "Isı"], ["a3", "isim ve sıfat", "", "Dilbilgisi"],
  ["a4", "İlk çağ uygarlıkları", "", "Tarih"], ["a5", "ılık iklim kuşağı", "", "Coğrafya"], ["a6", "ÇEMBERİN ÇEVRESİ", "", "Geometri"],
  ["a7", "çember ve daire", "", "Geometri"], ["a8", "İSTANBUL'un fethi", "", "Tarih"], ["a9", "istanbul boğazı", "", "Coğrafya"], ["b1", "Gözlem şöyle ÖZETLENİR", "ŞÜKRÜ bey", "Özet"], ["b2", "ağaç ve yağmur", "", "Doğa"], ["b3", "yıl, YIL ve Yil", "", "Zaman"],
  ["c1", "su ve şu sözcükleri", "", "Dil"], ["c2", "ŞU an SU içmek", "", "Dil"], ["c3", "cok ve çok", "", "Dil"], ["c4", "Âşık ve ÂŞIK", "", "Edebiyat"],
];
const db = new DatabaseSync(":memory:"); db.exec("CREATE TABLE soru(id TEXT,s TEXT,t TEXT,d INT,govde TEXT)");
for (const [id, q, p, t] of SATIRLAR) db.prepare("INSERT INTO soru VALUES(?,?,?,?,?)").run(id, "x", t, 1, JSON.stringify({ q, ...(p ? { p } : {}) }));
const webK = a => SATIRLAR.filter(([, q, p, t]) => webKucuk(`${q} ${p} ${t}`).includes(webKucuk(a.trim()))).map(r => r[0]).sort();
const webG = a => SATIRLAR.filter(([, q, p, t]) => webKatla(`${q} ${p} ${t}`).includes(webKatla(a.trim()))).map(r => r[0]).sort();
const sunK = a => { const k = aramaKosulu(a); return db.prepare("SELECT id FROM soru WHERE " + k.sql).all(...k.bag).map(r => r.id).sort(); };
const sunG = a => { const k = aramaKosulu(a, true); return db.prepare("SELECT id FROM soru WHERE " + k.sql).all(...k.bag).map(r => r.id).sort(); };
const SORGULAR = ["ısı", "ISI", "isi", "Isı", "İSİ", "ışık", "IŞIK", "isik", "çember", "ÇEMBER", "cember", "Çember", "ilk", "İlk", "ILK", "ılık", "ilik", "istanbul", "İSTANBUL", "ISTANBUL", "yıl", "YIL", "yil", "özet", "ÖZET", "ozet", "şükrü", "SUKRU", "ağaç", "AGAC", "şu", "su", "ŞU", "SU", "çok", "cok", "âşık", "ÂŞIK", "asik"];
test("geniş tablo web ve sunucuda birebir aynı; küçültme kuralı aynı sonucu verir", () => {
  assert.deepEqual(webTablo, ARA_KATLA);
  for (const s of ["İlk ISI ışık ÇEMBER ğ Ö ş Ü", "yıl YIL", "ÂŞIK Îİ"]) { assert.equal(webKatla(s), araKatla(s)); assert.equal(webKucuk(s), araKucuk(s)); }
  assert.equal(araKucuk("IŞIK İLK"), "ışık ilk"); assert.equal(araKucuk("ISI"), "ısı");
});
test("ANA kural katı Türkçe: web ve sunucu AYNI kimlikleri bulur", () => { for (const a of SORGULAR) assert.deepEqual(sunK(a), webK(a), `"${a}"`); });
test("GENİŞ kural: web ve sunucu AYNI kimlikleri bulur", () => { for (const a of SORGULAR) assert.deepEqual(sunG(a), webG(a), `"${a}"`); });
test("katı kural Türkçe harfi AYIRIR: ısı≠isi, şu≠su, çok≠cok; yalnız BÜYÜK/küçük farkı yok sayılır", () => {
  assert.deepEqual(sunK("ısı"), ["a2"]); assert.deepEqual(sunK("ISI"), sunK("ısı")); assert.deepEqual(sunK("isi"), ["a1", "a3"]); assert.deepEqual(sunK("İSİ"), sunK("isi")); assert.notDeepEqual(sunK("ısı"), sunK("isi"));
  assert.deepEqual(sunK("şu"), ["c1", "c2"]); assert.deepEqual(sunK("su"), ["c1", "c2"]); assert.notDeepEqual(sunK("şu"), sunK("ısı"));
  assert.ok(sunK("şu").every(i => !["c3"].includes(i)) && sunG("su").length >= sunK("su").length);
  assert.deepEqual(sunK("ILK"), []); assert.deepEqual(sunK("ılık"), ["a5"]); assert.deepEqual(sunK("çok"), ["c3"]); assert.deepEqual(sunK("cok"), ["c3"]);
});
test("geniş kural ayrıca ısı≈isi eşler (ana sonuçtan AYRI)", () => { assert.deepEqual(sunG("ısı"), sunG("isi")); assert.ok(sunG("ısı").length > sunK("ısı").length); assert.deepEqual(sunG("cember"), ["a6", "a7"]); });
test("katı kural tablosunda tanımlı her büyük harf için sunucu ve web küçültmesi aynı", () => { for (const [b, k] of Object.entries(ARA_KUCUK)) assert.equal(webKucuk(b), k, b); });
test("LIKE özel karakterleri sözcük sayılır", () => { assert.deepEqual(sunK("%"), []); assert.deepEqual(sunK("_"), []); assert.deepEqual(sunG("%"), []); });
