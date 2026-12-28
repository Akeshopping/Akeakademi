// Geri çekilen sorunun gerekçeli yeniden yayımı. YEREL SQLite; D1/Cloudflare/Resend/Anthropic çağrısı YOK.
// Sahip/uzman kayıtları SENTETİK sınama verisidir: gerçek öğretmen/uzman onayı değildir.
import test from "node:test";
import assert from "node:assert/strict";
import { kur, yonetimIstek, belgele } from "./yardim/soru-v2.mjs";
import { ADAY10_V2 } from "./yardim/cevrimdisi-aday10.mjs";
import { fabrikaSema, yayimKarari } from "../lib/fabrika.js";
import { cevrimdisiIceAl } from "../lib/fabrika-cevrimdisi.js";

const SAHIP = "sahip@ornek.com", DIGER = "diger@ornek.com", ONAY = "ogretmen-onayi-yok-proje-sahibi-sorumlulugu";
const env0 = { AKE_YONETICI: `${SAHIP},${DIGER}`, AKE_SAHIP_EPOSTA: SAHIP, AKE_SAHIP_YAYIM: "1" };
const GEREKCE = "Süzgeç yanlış pozitifi düzeltildi; içerik değişmedi, yeniden yayım.";
async function hazir() {
  const T = await kur({ ekEnv: env0 }); await T.hazirla(); await fabrikaSema(T.env);
  const sahip = await T.giris(SAHIP), diger = await T.giris(DIGER);
  const y = (yol, kim, govde) => yonetimIstek(T, yol, { m: "POST", cookie: kim.cookie, govde });
  const k = ADAY10_V2[0], id = k.id;
  assert.equal((await cevrimdisiIceAl(T.env, { kayit: k, neden: "Sentetik sınama içe alımı", kaydeden: SAHIP })).ok, true);
  assert.equal((await y("fabrika-sahip-kabul", sahip, { soru_id: id, aciklama: "Öğretmen incelemesi yok; sorumluluk proje sahibindedir.", onay: ONAY })).s, 200);
  assert.equal((await y("fabrika-karar", sahip, { id: [id], karar: "yayin", sahipKabul: true })).s, 200);
  assert.equal((await y("fabrika-geri-cek", sahip, { soru_id: id, gerekce: "Sentetik sınama: süzgeç yüzünden görünmüyordu." })).s, 200);
  return { T, sahip, diger, y, id };
}
const ids = async T => { const m = await import("../functions/api/sorular.js"); const j = await (await m.onRequest({ request: new Request("https://akeakademi.com/api/sorular"), env: T.env })).json(); return (j.sorular || []).map(q => q.id); };
const sql = (T, s, ...p) => T.DB.db.prepare(s).get(...p);
const RY = id => ({ soru_id: id, gerekce: GEREKCE, onay: ONAY });

test("yeniden yayım: yalnız sahip, gerekçeli; eski geri çekme KORUNUR; içerik değişmiş/sert uyarılı/süzgeçle gizlenen/yayındaki/taslak soru REDDEDİLİR", async () => {
  const { T, sahip, diger, y, id } = await hazir();
  assert.deepEqual(await ids(T), []);
  /* olağan yayım yolu hâlâ geri çekileni kabul etmez */
  assert.equal((await yayimKarari(T.env, [id], "yayin", SAHIP, { sahipKabul: true })).ok, false);
  assert.equal((await y("fabrika-yeniden-yayim", diger, RY(id))).j.error, "proje_sahibi_degil");
  T.env.AKE_SAHIP_YAYIM = "0"; assert.equal((await y("fabrika-yeniden-yayim", sahip, RY(id))).j.error, "sahip_yolu_kapali"); T.env.AKE_SAHIP_YAYIM = "1";
  assert.equal((await y("fabrika-yeniden-yayim", sahip, { ...RY(id), onay: "evet" })).s, 409);
  assert.equal((await y("fabrika-yeniden-yayim", sahip, { ...RY(id), gerekce: "kısa" })).s, 409);
  assert.deepEqual(await ids(T), [], "reddedilen istekler hiçbir şeyi yayımlamaz");
  const once = sql(T, "SELECT id, gerekce, kayit, icerik_h FROM fabrika_geri_cekme WHERE soru_id = ?", id);
  const r = await y("fabrika-yeniden-yayim", sahip, RY(id));
  assert.equal(r.s, 200); assert.equal(r.j.uzman_onayi, false); assert.equal(r.j.geri_cekme_id, once.id);
  assert.deepEqual(await ids(T), [], "yeniden yayım eğitmen onayı değildir"); belgele(T.DB.db, `id = '${id}'`);
  assert.deepEqual(await ids(T), [id], "öğrenci ekranı belgelenmiş onayla görür");
  /* eski geri çekme kaydı aynen duruyor ve yenisi ona bağlı */
  assert.deepEqual(sql(T, "SELECT id, gerekce, kayit, icerik_h FROM fabrika_geri_cekme WHERE soru_id = ?", id), once);
  assert.equal(sql(T, "SELECT COUNT(*) n FROM fabrika_geri_cekme").n, 1);
  const yy = sql(T, "SELECT * FROM fabrika_yeniden_yayim WHERE soru_id = ?", id); assert.equal(yy.geri_cekme_id, once.id); assert.equal(yy.gerekce, GEREKCE); assert.equal(yy.icerik_h, once.icerik_h);
  assert.match(sql(T, "SELECT aciklama FROM fabrika_sahip_kabul WHERE soru_id = ? ORDER BY kayit DESC LIMIT 1", id).aciklama, /Yeniden yayım/);
  assert.equal(sql(T, "SELECT yayim_durum, asama FROM fabrika_soru WHERE soru_id = ?", id).yayim_durum, "onayli");
  for (const t of ["fabrika_uzman", "fabrika_cevrimdisi"]) assert.equal(sql(T, `SELECT COUNT(*) n FROM ${t}`).n, 0, t);
  /* kayıtlar değiştirilemez */
  assert.throws(() => T.DB.db.prepare("UPDATE fabrika_yeniden_yayim SET gerekce = 'x'").run(), /degistirilemez/);
  assert.throws(() => T.DB.db.prepare("DELETE FROM fabrika_yeniden_yayim").run(), /degistirilemez/);
  assert.throws(() => T.DB.db.prepare("DELETE FROM fabrika_geri_cekme").run(), /degistirilemez/);
  /* yayında olan tekrar yeniden yayımlanamaz */
  assert.equal((await y("fabrika-yeniden-yayim", sahip, RY(id))).j.error, "geri_cekilmis_degil");
  /* yeniden geri çekilebilir (ikinci geri çekme kaydı eklenir, ilki durur) */
  assert.equal((await y("fabrika-geri-cek", sahip, { soru_id: id, gerekce: "Sentetik sınama: ikinci geri çekme." })).s, 200);
  assert.equal(sql(T, "SELECT COUNT(*) n FROM fabrika_geri_cekme").n, 2); assert.deepEqual(await ids(T), []);
  /* ---- reddedilen durumlar (aynı veritabanı; id şu an ikinci kez geri çekilmiş) ---- */
  const dene = async () => (await y("fabrika-yeniden-yayim", sahip, RY(id))).j.error;
  /* içerik geri çekmeden sonra değişmiş → bu yol değil, yeni sürüm yolu */
  const h = sql(T, "SELECT h FROM soru WHERE id = ?", id).h;
  T.DB.db.prepare("UPDATE soru SET h = 'degisti' WHERE id = ?").run(id); assert.equal(await dene(), "icerik_degismis_yeni_surum_gerekli");
  T.DB.db.prepare("UPDATE soru SET h = ? WHERE id = ?").run(h, id);
  /* sert uyarı: pasaja atıf var, pasaj yok */
  const js = sql(T, "SELECT json FROM soru WHERE id = ?", id).json, j = JSON.parse(js);
  T.DB.db.prepare("UPDATE soru SET json = ? WHERE id = ?").run(JSON.stringify({ ...j, p: "", q: "Bu parçada anlatılmak istenen nedir?" }), id); assert.equal(await dene(), "sert_uyari:pasaj_eksik");
  /* öğrenci süzgeci gizleyecek: Romen öncüllü, şıkları bozuk */
  T.DB.db.prepare("UPDATE soru SET json = ? WHERE id = ?").run(JSON.stringify({ ...j, p: "", q: "I. Kitap okumak bilgiyi artırır.\nII. Çalışmak başarıyı getirir.\nIII. Dinlenmek verimi düşürür.\n\nYukarıdaki yargılardan hangileri doğrudur?", o: ["a", "b", "c", "d", "e"] }), id);
  assert.equal(await dene(), "ogrenci_suzgeci_gizler");
  assert.deepEqual(await ids(T), []);
  /* hiç geri çekilmemiş taslak → reddedilir */
  const k2 = ADAY10_V2[1]; assert.equal((await cevrimdisiIceAl(T.env, { kayit: k2, neden: "Sentetik sınama içe alımı", kaydeden: SAHIP })).ok, true);
  assert.equal((await y("fabrika-yeniden-yayim", sahip, RY(k2.id))).j.error, "geri_cekilmis_degil");
  assert.equal(sql(T, "SELECT COUNT(*) n FROM fabrika_yeniden_yayim").n, 1, "reddedilenler yeni kayıt eklemez");
});
