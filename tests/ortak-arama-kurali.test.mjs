// Ortak arama kuralı: web (index.html bankFiltered) ve sunucu (lib/soru-api.js aramaKosulu) AYNI sözcük için AYNI kimlikleri bulur.
// Sentetik satırlar (gerçek soru metni yok). Kural: büyük/küçük harf ve Türkçe harf farkı (İ/I/ı/i, Ç/ç, Ğ/ğ, Ö/ö, Ş/ş, Ü/ü) yok sayılır.
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs"; import { DatabaseSync } from "node:sqlite";
import { aramaKosulu, ARA_KATLA, araKatla } from "../lib/soru-api.js";
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const webTablo = JSON.parse(html.match(/const ARA_KATLA = (\{[^}]*\});/)[1]);
const webKatla = new Function(`const ARA_KATLA = ${JSON.stringify(webTablo)}; return ${html.match(/const araKatla = (s => [^\n]*);/)[1]};`)();
const SATIRLAR = [
  ["a1", "Işık hızı ile ilgili hangisi doğrudur?", "", "Optik"], ["a2", "ISI ve sıcaklık", "", "Isı"], ["a3", "isim ve sıfat", "", "Dilbilgisi"],
  ["a4", "İlk çağ uygarlıkları", "", "Tarih"], ["a5", "ılık iklim kuşağı", "", "Coğrafya"], ["a6", "ÇEMBERİN ÇEVRESİ", "", "Geometri"],
  ["a7", "çember ve daire", "", "Geometri"], ["a8", "İSTANBUL'un fethi", "", "Tarih"], ["a9", "istanbul boğazı", "", "Coğrafya"], ["b1", "Gözlem şöyle ÖZETLENİR", "ŞÜKRÜ bey", "Özet"], ["b2", "ağaç ve yağmur", "", "Doğa"], ["b3", "yıl, YIL ve Yil", "", "Zaman"],
];
const db = new DatabaseSync(":memory:"); db.exec("CREATE TABLE soru(id TEXT,s TEXT,t TEXT,d INT,govde TEXT)");
for (const [id, q, p, t] of SATIRLAR) db.prepare("INSERT INTO soru VALUES(?,?,?,?,?)").run(id, "x", t, 1, JSON.stringify({ q, ...(p ? { p } : {}) }));
const web = a => SATIRLAR.filter(([, q, p, t]) => webKatla(`${q} ${p} ${t}`).includes(webKatla(a.trim()))).map(r => r[0]).sort();
const sun = a => { const k = aramaKosulu(a); return db.prepare("SELECT id FROM soru WHERE " + k.sql).all(...k.bag).map(r => r.id).sort(); };
test("tablo web ve sunucuda birebir aynı", () => { assert.deepEqual(webTablo, ARA_KATLA); for (const s of ["İlk ISI ışık ÇEMBER ğ Ö ş Ü", "yıl YIL"]) assert.equal(webKatla(s), araKatla(s)); });
test("Türkçe İ/I/ı/i ve Ç/ç örneklerinde web ve sunucu aynı kimlikleri bulur", () => {
  for (const a of ["ısı", "ISI", "isi", "Isı", "ışık", "IŞIK", "isik", "çember", "ÇEMBER", "cember", "Çember", "ilk", "İlk", "ILK", "ılık", "istanbul", "İSTANBUL", "ISTANBUL", "yıl", "YIL", "yil", "özet", "ÖZET", "ozet", "şükrü", "SUKRU", "ağaç", "AGAC"]) assert.deepEqual(sun(a), web(a), `"${a}"`);
});
test("kural gerçekten Türkçe harf farkını yok sayar (boş sonuç değil)", () => {
  assert.deepEqual(sun("ısı"), ["a1", "a2", "a3"]); assert.deepEqual(sun("ISI"), sun("isi")); assert.deepEqual(sun("ısı"), sun("İSİ")); assert.deepEqual(sun("ILK"), ["a4"]); assert.deepEqual(sun("cember"), ["a6", "a7"]); assert.deepEqual(sun("ISTANBUL"), ["a8", "a9"]); assert.deepEqual(sun("sukru"), ["b1"]);
});
test("LIKE özel karakterleri sözcük sayılır", () => { assert.deepEqual(sun("%"), []); assert.deepEqual(sun("_"), []); });
