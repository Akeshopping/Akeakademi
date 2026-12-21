// 0006 YEREL PROVA (yalnız yerel SQLite D1 kopyası): ÖNCE sayım → UYGULA → doğrula → TEKRAR UYGULA (idempotent) → GERİ AL → SONRA sayım = ÖNCE.
// Preview/Production'a DOKUNMAZ. Çalıştırma: node --test tests/konu-0006-prova.test.mjs
import test from "node:test"; import assert from "node:assert/strict"; import { kur } from "./yardim/soru-v2.mjs"; import { sema0006, geriAlGuvenli } from "./yardim/konu-sema.mjs";
const T = await kur({ bayrak: null }); await T.hazirla();
const db = T.DB.db;
const nesneler = () => db.prepare("SELECT type, name FROM sqlite_master WHERE name NOT LIKE 'sqlite_%' ORDER BY type, name").all().map(x => `${x.type}:${x.name}`);
const sayimlar = () => Object.fromEntries(db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE 'konu_%'").all().map(t => [t.name, db.prepare(`SELECT COUNT(*) n FROM "${t.name}"`).get().n]));
const KONU = ["konu_icerik", "konu_icerik_aktif", "konu_ilerleme"];
test("0006 prova: önce → uygula → doğrula → tekrar uygula → geri al → sonra == önce", () => {
  const once = nesneler(), onceSayim = sayimlar();
  for (const t of KONU) assert.equal(once.includes("table:" + t), false, t + " başlangıçta olmamalı");
  /* UYGULA */
  const sql = sema0006(); db.exec(sql);
  const sonra = nesneler(); for (const t of KONU) assert.ok(sonra.includes("table:" + t), t + " oluşmadı");
  for (const t of KONU) assert.equal(db.prepare(`SELECT COUNT(*) n FROM ${t}`).get().n, 0, t + " boş başlamalı");
  const kolon = ad => db.prepare(`PRAGMA table_info(${ad})`).all().map(c => c.name);
  assert.deepEqual(kolon("konu_ilerleme"), ["kid", "konu", "ilk_acilis", "skor", "toplam", "yanlis", "bitis", "guncelleme"]);
  for (const c of ["id", "surum", "icerik", "sha256", "ders", "sinav", "konu", "sira", "durum", "kazanim_durumu", "icerik_surum"]) assert.ok(kolon("konu_icerik").includes(c), c);
  assert.deepEqual(kolon("konu_icerik_aktif"), ["id", "surum", "guncelleme"]);
  assert.deepEqual(sayimlar(), onceSayim, "mevcut tabloların satır sayıları değişmemeli");
  /* İDEMPOTENT */ db.exec(sql); assert.deepEqual(nesneler(), sonra);
  /* veri yazılabilir (sentetik), sonra GERİ ALMA satırı DOSYADAN okunup çalıştırılır */
  db.prepare("INSERT INTO konu_ilerleme (kid, konu, guncelleme) VALUES ('k', 'konu', 1)").run();
  const geri = (sql.match(/^-- GERİ ALMA[^\n]*?:\s*(DROP TABLE [^\n]+)$/m) || [])[1]; assert.ok(geri, "geri alma satırı dosyada bulunamadı");
  assert.deepEqual([...geri.matchAll(/DROP TABLE (\w+);/g)].map(m => m[1]).sort(), [...KONU].sort(), "geri alma YALNIZ üç konu tablosunu düşürür");
  /* KOŞUL: ilerleme dolu → DROP UYGULANMAZ, tablo ve satır korunur */
  let r = geriAlGuvenli(T.DB, geri); assert.equal(r.uygulandi, false); assert.equal(r.sayilar.konu_ilerleme, 1); assert.deepEqual(nesneler(), sonra, "dolu tabloda şema değişmemeli"); assert.equal(db.prepare("SELECT COUNT(*) n FROM konu_ilerleme").get().n, 1);
  /* içerik dolu (ilerleme boşaltıldı) → yine UYGULANMAZ */
  db.prepare("DELETE FROM konu_ilerleme").run();
  db.prepare("INSERT INTO konu_icerik (id, surum, icerik, sha256, olusturma, kim, ders, sinav, konu, sira, durum, kazanim_durumu) VALUES ('s', 1, '{}', 'x', 0, 't', 'mat', 'TYT', 'k', 1, 'taslak', 'kaynak_bekliyor')").run();
  r = geriAlGuvenli(T.DB, geri); assert.equal(r.uygulandi, false); assert.equal(r.sayilar.konu_icerik, 1); assert.deepEqual(nesneler(), sonra);
  db.prepare("INSERT INTO konu_icerik_aktif (id, surum, guncelleme) VALUES ('s', 1, 0)").run();
  assert.equal(geriAlGuvenli(T.DB, geri).uygulandi, false, "yalnız gösterge dolu olsa da DROP yok");
  db.prepare("DELETE FROM konu_icerik_aktif").run(); db.prepare("DELETE FROM konu_icerik").run();
  /* hepsi boş → uygulanır */
  r = geriAlGuvenli(T.DB, geri); assert.equal(r.uygulandi, true);
  assert.deepEqual(nesneler(), once, "geri aldıktan sonra şema başlangıçla aynı olmalı"); assert.deepEqual(sayimlar(), onceSayim);
});
