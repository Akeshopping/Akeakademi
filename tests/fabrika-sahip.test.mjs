// Proje sahibi yayın yolu · geri çekme · eski şemadan geçiş. YEREL SQLite; D1/Cloudflare/Resend/Anthropic çağrısı YOK (ag-kapali.mjs ile ağ engelli çalıştırılır).
// Buradaki sahip/uzman kayıtları SENTETİK sınama verisidir: gerçek öğretmen/uzman onayı değildir.
import test from "node:test";
import assert from "node:assert/strict";
import { kur, yonetimIstek, belgele } from "./yardim/soru-v2.mjs";
import { ADAY10_V2 } from "./yardim/cevrimdisi-aday10.mjs";
import { fabrikaSema, semaGecisi, uzmanSema, yayimKarari, sahipKabulu, geriCek } from "../lib/fabrika.js";
import { cevrimdisiIceAl, cevrimdisiDurum } from "../lib/fabrika-cevrimdisi.js";
import { SORU_TABLO_SQL } from "../lib/soru-kanonik.js";

const SAHIP = "sahip@ornek.com", DIGER = "diger@ornek.com";
const ONAY = "ogretmen-onayi-yok-proje-sahibi-sorumlulugu";
const env0 = { AKE_YONETICI: `${SAHIP},${DIGER}`, AKE_SAHIP_EPOSTA: SAHIP, AKE_SAHIP_YAYIM: "1" };
async function ortam(ek = env0) { const T = await kur({ ekEnv: ek }); await T.hazirla(); await fabrikaSema(T.env); return T; }
const ice = (T, k) => cevrimdisiIceAl(T.env, { kayit: k, neden: "Sentetik sınama içe alımı", kaydeden: SAHIP });
const onayli = T => T.DB.db.prepare("SELECT COUNT(*) n FROM soru WHERE durum = 'onayli'").get().n;
const sorularUc = async T => { const m = await import("../functions/api/sorular.js"); const j = await (await m.onRequest({ request: new Request("https://akeakademi.com/api/sorular"), env: T.env })).json(); return (Array.isArray(j) ? j : j.sorular || []).map(q => q.id); };

test("uçtan uca: yalnız proje sahibi kabul eder/yayımlar/geri çeker; uzman ve model kaydı OLUŞMAZ", async () => {
  const T = await ortam(); const sahip = await T.giris(SAHIP), diger = await T.giris(DIGER);
  const y = (yol, kim, govde, m = "POST") => yonetimIstek(T, yol, { m, cookie: kim.cookie, govde });
  const id = ADAY10_V2[0].id; assert.equal((await ice(T, ADAY10_V2[0])).ok, true);
  const gov = { soru_id: id, aciklama: "Öğretmen incelemesi yok; sorumluluk proje sahibindedir.", onay: ONAY };
  /* başka yönetici sahip yolunu kullanamaz */
  assert.equal((await y("fabrika-sahip-kabul", diger, gov)).j.error, "proje_sahibi_degil");
  assert.equal((await y("fabrika-karar", diger, { id: [id], karar: "yayin", sahipKabul: true })).j.error, "proje_sahibi_degil");
  assert.equal((await y("fabrika-geri-cek", diger, { soru_id: id, gerekce: "x".repeat(25) })).j.error, "proje_sahibi_degil");
  /* bayrak kapalıyken uçlar 403 (aynı oturumla) */
  T.env.AKE_SAHIP_YAYIM = "0";
  assert.equal((await y("fabrika-sahip-kabul", sahip, gov)).j.error, "sahip_yolu_kapali");
  assert.equal((await y("fabrika-geri-cek", sahip, { soru_id: id, gerekce: "x".repeat(25) })).j.error, "sahip_yolu_kapali");
  T.env.AKE_SAHIP_YAYIM = "1";
  /* kabul kaydı olmadan yayım yok; yanlış onay cümlesi kabul edilmez */
  assert.equal((await y("fabrika-karar", sahip, { id: [id], karar: "yayin", sahipKabul: true })).s, 409);
  assert.equal((await y("fabrika-sahip-kabul", sahip, { ...gov, onay: "evet" })).s, 400);
  const k = await y("fabrika-sahip-kabul", sahip, gov); assert.equal(k.s, 200); assert.equal(k.j.uzman_onayi, false);
  const d = (await cevrimdisiDurum(T.env)).find(x => x.id === id); assert.equal(d.sahip_kabul, true); assert.equal(d.uzman_kabul, false);
  /* yayım → öğrenci uç noktası görür */
  assert.equal((await y("fabrika-karar", sahip, { id: [id], karar: "yayin", sahipKabul: true })).s, 200);
  assert.equal(onayli(T), 1); assert.deepEqual(await sorularUc(T), [], "proje sahibi kabulü eğitmen onayı değildir: öğrenci görmez");
  belgele(T.DB.db, `id = '${id}'`); assert.deepEqual(await sorularUc(T), [id]);
  for (const t of ["fabrika_uzman", "fabrika_cevrimdisi"]) assert.equal(T.DB.db.prepare(`SELECT COUNT(*) n FROM ${t}`).get().n, 0, t);
  /* geri çekme: kısa gerekçe reddedilir; sonra öğrenciden kalkar; kayıt değiştirilemez; ikinci kez çekilemez */
  assert.equal((await y("fabrika-geri-cek", sahip, { soru_id: id, gerekce: "kısa" })).s, 409);
  const g = await y("fabrika-geri-cek", sahip, { soru_id: id, gerekce: "Sentetik sınama: yayından geri çekme yolu doğrulanıyor." }); assert.equal(g.s, 200, g.t);
  assert.equal(onayli(T), 0); assert.deepEqual(await sorularUc(T), []);
  assert.equal(T.DB.db.prepare("SELECT durum FROM soru WHERE id = ?").get(id).durum, "geri_cekildi");
  assert.equal(T.DB.db.prepare("SELECT yayim_durum FROM fabrika_soru WHERE soru_id = ?").get(id).yayim_durum, "geri_cekildi");
  assert.throws(() => T.DB.db.prepare("DELETE FROM fabrika_geri_cekme").run(), /degistirilemez/);
  assert.throws(() => T.DB.db.prepare("UPDATE fabrika_geri_cekme SET gerekce = 'x'").run(), /degistirilemez/);
  assert.equal((await y("fabrika-geri-cek", sahip, { soru_id: id, gerekce: "Sentetik ikinci deneme, zaten çekilmiş." })).s, 409);
  /* geri çekilen yeniden 'onayli' yapılamaz (DB düzeyi): yayım kararı artık 'karar_verilmis' */
  assert.equal((await yayimKarari(T.env, [id], "yayin", SAHIP, { sahipKabul: true })).ok, false);
});

test("sahip kabulü konuya (t), cevaba, çözüme, zorluğa ve içeriğe bağlıdır; bayrak kapalıyken uç 403", async () => {
  const T = await ortam(); const id = ADAY10_V2[1].id; await ice(T, ADAY10_V2[1]);
  assert.equal((await sahipKabulu(T.env, { soruId: id, kaydeden: SAHIP, aciklama: "Öğretmen yok; sorumluluk proje sahibinde.", onay: ONAY })).ok, true);
  const sql = T.DB.db, ilk = sql.prepare("SELECT t, x, a, d FROM soru WHERE id = ?").get(id);
  for (const [kol, yeni, eski] of [["t", "Başka konu", ilk.t], ["x", ilk.x + " ek", ilk.x], ["d", ilk.d === 3 ? 1 : ilk.d + 1, ilk.d], ["a", (ilk.a + 1) % 5, ilk.a]]) {
    sql.prepare(`UPDATE soru SET ${kol} = ? WHERE id = ?`).run(yeni, id);
    assert.equal((await yayimKarari(T.env, [id], "yayin", SAHIP, { sahipKabul: true })).ok, false, kol + " değişti");
    assert.throws(() => sql.prepare("UPDATE soru SET durum = 'onayli' WHERE id = ?").run(id), /uzman_veya_sahip_kabulu_yok/, kol + " (tetikleyici)");
    sql.prepare(`UPDATE soru SET ${kol} = ? WHERE id = ?`).run(eski, id);
  }
  T.env.AKE_SAHIP_YAYIM = "0";   // bayrak kapalıyken yayım yolu açılmaz
  assert.equal((await sahipKabulu(T.env, { soruId: id, kaydeden: SAHIP, aciklama: "Öğretmen yok; sorumluluk proje sahibinde.", onay: ONAY })).ok, true);
  assert.equal((await yayimKarari(T.env, [id], "yayin", SAHIP, { sahipKabul: true })).ok, false);
  assert.equal(onayli(T), 0);
});

test("uzman reddi ve açık uzman notu sahip kabulüyle aşılmaz; kopya içerik yayımlanmaz", async () => {
  const T = await ortam(); const id = ADAY10_V2[2].id; await ice(T, ADAY10_V2[2]);
  assert.equal((await sahipKabulu(T.env, { soruId: id, kaydeden: SAHIP, aciklama: "Öğretmen yok; sorumluluk proje sahibinde.", onay: ONAY })).ok, true);
  T.DB.db.prepare("INSERT INTO fabrika_not (id, soru_id, tur, mesaj, durum, olusturan, olusturma) VALUES ('n1', ?, 'uzman_bekliyor', 'bekle', 'acik', 'x', 1)").run(id);
  assert.equal((await yayimKarari(T.env, [id], "yayin", SAHIP, { sahipKabul: true })).ok, false);
  assert.throws(() => T.DB.db.prepare("UPDATE soru SET durum = 'onayli' WHERE id = ?").run(id), /uzman_veya_sahip_kabulu_yok/);
  T.DB.db.prepare("UPDATE fabrika_not SET durum = 'kapali' WHERE id = 'n1'").run();
  T.DB.db.prepare("INSERT INTO fabrika_uzman (id, soru_id, surum, icerik_h, karar, uzman_ad, brans, gerekce, tarih, kayit, kaydeden) SELECT 'uz-red', ?, 1, h, 'red', 'Sentetik Uzman', 'Test', 'Sentetik red kaydı.', ?, 1, 'y' FROM soru WHERE id = ?").run(id, Date.now(), id);
  assert.equal((await yayimKarari(T.env, [id], "yayin", SAHIP, { sahipKabul: true })).ok, false);
  assert.equal(onayli(T), 0);
});

test("ŞEMA GEÇİŞİ: Production'daki eski 8 kolonlu soru tablosu veri kaybetmeden yükselir; öğrenci çıktısı aynı kalır; yeniden çalıştırmak güvenli", async () => {
  const T = await kur({ ekEnv: env0, kanonik: false }); await T.hazirla(); T.DB.db.exec(SORU_TABLO_SQL);   // yalnız eski şema: id,s,t,d,json,durum,tarih,karar (Production soru tablosu)
  const cols0 = T.DB.db.prepare("PRAGMA table_info(soru)").all().map(c => c.name);
  assert.deepEqual(cols0, ["id", "s", "t", "d", "json", "durum", "tarih", "karar"]);
  for (let i = 1; i <= 5; i++) T.DB.db.prepare("INSERT INTO soru (id, s, t, d, json, durum, tarih, karar) VALUES (?, 'din', 'K', 2, ?, ?, ?, ?)")
    .run("eski-" + i, JSON.stringify({ id: "eski-" + i, s: "din", t: "K", d: 2, q: "S" + i, o: ["a", "b", "c", "d", "e"], a: 1, x: "c" + i }), i === 5 ? "bekliyor" : "onayli", 1000 + i, i);
  const once = T.DB.db.prepare("SELECT * FROM soru ORDER BY id").all(), onceUc = await sorularUc(T);
  /* GET yolları (şema öncesi) hata vermez/kurmaz */
  const gec = await semaGecisi(T.env); assert.equal(gec.ok, true, JSON.stringify(gec)); assert.equal(gec.eski_satirlar_ayni, true); assert.equal(gec.once.hazir, false);
  const cols1 = T.DB.db.prepare("PRAGMA table_info(soru)").all().map(c => c.name);
  for (const c of ["h", "govde", "a", "x", "kaynak", "rk", "kopya_of", "grup"]) assert.ok(cols1.includes(c), "kolon eklendi: " + c);
  const sonra = T.DB.db.prepare("SELECT id,s,t,d,json,durum,tarih,karar FROM soru ORDER BY id").all();
  const duz = a => JSON.parse(JSON.stringify(a));
  assert.deepEqual(duz(sonra), duz(once.map(({ id, s, t, d, json, durum, tarih, karar }) => ({ id, s, t, d, json, durum, tarih, karar }))), "eski satırlar birebir aynı");
  assert.deepEqual(await sorularUc(T), onceUc, "öğrenci uç noktası çıktısı aynı");
  for (const n of ["fabrika_sahip_kabul", "fabrika_geri_cekme", "fabrika_uzman", "fabrika_soru"]) assert.ok(T.DB.db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name=?").get(n), n);
  assert.ok(T.DB.db.prepare("SELECT 1 FROM sqlite_master WHERE type='trigger' AND name='fabrika_uzman_yayim_kapisi'").get());
  /* fabrika dışı (pilot_id boş) eski satırların akışı tetikleyiciden etkilenmez */
  assert.doesNotThrow(() => T.DB.db.prepare("UPDATE soru SET durum = 'onayli' WHERE id = 'eski-5'").run());
  /* idempotent */
  const sema1 = T.DB.db.prepare("SELECT name, sql FROM sqlite_master ORDER BY name").all(); await fabrikaSema(T.env);
  assert.deepEqual(duz(T.DB.db.prepare("SELECT name, sql FROM sqlite_master ORDER BY name").all()), duz(sema1));
});

test("GET durum yolu: sahip tablosu henüz yokken (geçiş öncesi Preview) hata vermez", async () => {
  const T = await ortam(); await ice(T, ADAY10_V2[0]);
  T.DB.db.exec("DROP TRIGGER fabrika_uzman_yayim_kapisi; DROP TABLE fabrika_sahip_kabul");
  assert.deepEqual(await cevrimdisiDurum(T.env), []);   // GET yolu tablo kurmaz: hazır değil → boş liste, hata yok
  await uzmanSema(T.DB); const d = await cevrimdisiDurum(T.env); assert.equal(d.length, 1); assert.equal(d[0].sahip_kabul, false);
});
