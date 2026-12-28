// Yayın geçişi (migrations/yayin-2027-01): tablolar koddakiyle aynı, ikinci koşu etkisiz, bozuk ve onaysız satıra dokunmaz. Gerçek D1 provası: tests/yayin/d1-prova.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { ONAY_SQL } from "../lib/soru-onay-sema.js";
import { SEMA_SQL, UYGUN } from "../lib/soru-api.js";
import { SORU_TABLO_SQL, INDEKS_SQL, YENI_SUTUNLAR, govdeOf } from "../lib/soru-kanonik.js";
const D = "migrations/yayin-2027-01/", oku = f => readFileSync(D + f, "utf8"), yalin = s => s.replace(/--.*$/gm, "").replace(/\s+/g, " ").replace(/\( /g, "(").replace(/ \)/g, ")").trim();
const gecis = oku("2-gecis.sql"), tablolar = db => Object.fromEntries(db.prepare("SELECT name, sql FROM sqlite_master WHERE sql IS NOT NULL ORDER BY name").all().map(r => [r.name, yalin(r.sql)]));
const taban = () => { const db = new DatabaseSync(":memory:"); db.exec(SORU_TABLO_SQL + ";" + oku("1b-sutunlar.sql")); return db; };
const soru = (id, ek = {}) => ({ id, s: "din", t: "K", d: 1, q: ` Kök "${id}" ğüş `, o: [" a ", "b", "c", "d", "e"], a: 2, x: "Çözüm " + id, ...ek });
const koy = (db, q, durum = "onayli", ham) => db.prepare("INSERT INTO soru (id, s, t, d, json, durum, tarih, karar) VALUES (?, 'din', 'K', 1, ?, ?, 1, 1)").run(q.id, ham ?? JSON.stringify(q), durum);
const dok = db => JSON.stringify(db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name").all().map(({ name }) => [name, db.prepare(`SELECT * FROM ${name}`).all()]));

test("geçişin kurduğu tablo ve indeksler, kodun çalışırken kurduklarıyla birebir aynıdır", () => {
  const a = taban(); a.exec(oku("2a-onay-defteri.sql")); a.exec(gecis); const b = taban(); b.exec([INDEKS_SQL, ...ONAY_SQL, ...SEMA_SQL].join(";")); for (const f of ["0001_hiz_siniri", "0002_canli_acilis", "0005_lig_puan", "0007_ai_sayac", "0008_guvenlik"]) b.exec(readFileSync(`migrations/${f}.sql`, "utf8"));
  assert.deepEqual(tablolar(a), tablolar(b)); assert.deepEqual(YENI_SUTUNLAR.map(([ad, t]) => ad + " " + t), [...oku("1b-sutunlar.sql").matchAll(/ADD COLUMN (\w+ \w+);/g)].map(m => m[1]));
});
test("silme, tablo değiştirme ve veri ekleme içermez; tek güncelleme onaylı sorulardadır", () => {
  const s = yalin(gecis); assert.doesNotMatch(s, /\b(DROP|DELETE|ALTER|REPLACE|INSERT)\b/i); assert.equal((s.match(/\bUPDATE\b/g) || []).length, 1); assert.match(s, /UPDATE soru SET .* WHERE durum = 'onayli'/);
  assert.ok(s.split(";").filter(x => /CREATE/.test(x)).every(x => /IF NOT EXISTS/.test(x))); for (const f of ["1-on-kontrol.sql", "3-dogrula.sql"]) assert.ok(yalin(oku(f)).split(";").map(x => x.trim()).filter(Boolean).every(x => /^(SELECT|PRAGMA table_info)/.test(x)), f + " yalnız okur");
  assert.deepEqual(readdirSync("migrations").filter(f => /yayin/.test(f) && f.endsWith(".sql")), [], "otomatik göç klasöründe değil");
});
test("onaylı eski soru koddaki kuralla aynı gövdeyi alır; ikinci koşu hiçbir baytı değiştirmez", () => {
  const db = taban(), l = [soru("ok-1"), soru("ok-2", { p: " Parça 'x' " }), soru("ok-3", { p: "  " })]; l.forEach(q => koy(db, q)); koy(db, soru("ok-4")); db.exec("UPDATE soru SET govde = '{\"q\":\"elle\"}', a = 4, x = 'elle', rk = 7, kaynak = 'statik' WHERE id = 'ok-4'");
  db.exec(gecis); for (const q of l) { const r = db.prepare("SELECT * FROM soru WHERE id = ?").get(q.id); assert.equal(r.govde, govdeOf(q)); assert.equal(r.a, 2); assert.equal(r.x, q.x); assert.ok(r.rk >= 0 && r.rk < 2 ** 31); assert.equal(r.json, JSON.stringify(q)); }
  const e = db.prepare("SELECT govde, a, x, rk, kaynak FROM soru WHERE id = 'ok-4'").get(); assert.deepEqual({ ...e }, { govde: "{\"q\":\"elle\"}", a: 4, x: "elle", rk: 7, kaynak: "statik" }, "dolu alan ezilmez");
  assert.equal(db.prepare(`SELECT COUNT(*) AS n FROM soru WHERE ${UYGUN}`).get().n, 0, "geçiş hiçbir soruya onay vermez"); assert.equal(db.prepare("SELECT COUNT(*) AS n FROM soru WHERE durum = 'onayli' AND govde IS NOT NULL AND a IS NOT NULL AND x IS NOT NULL").get().n, 4); const once = dok(db); db.exec(gecis); assert.equal(dok(db), once);
});
test("biçimi bozuk ya da onaysız soru sunulabilir hâle gelmez", () => {
  const db = taban(); [["4 şık", { o: ["a", "b", "c", "d"] }], ["cevap 5", { a: 5 }], ["cevap metin", { a: "2" }], ["cevap yok", { a: undefined }], ["çözüm boş", { x: " " }], ["kök boş", { q: " " }], ["şık yok", { o: null }]].forEach(([id, ek]) => koy(db, soru(id, ek)));
  koy(db, soru("json bozuk"), "onayli", "{bozuk"); koy(db, soru("json yok"), "onayli", ""); for (const d of ["bekliyor", "banka", "red"]) koy(db, soru(d), d); const once = JSON.stringify(db.prepare("SELECT * FROM soru").all());
  db.exec(gecis); assert.equal(JSON.stringify(db.prepare("SELECT * FROM soru").all()), once); assert.equal(db.prepare(`SELECT COUNT(*) AS n FROM soru WHERE ${UYGUN.replace(" AND onay IS NOT NULL", "")}`).get().n, 0);
});
