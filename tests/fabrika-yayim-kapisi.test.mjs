// Fabrika robotu · 1. düzeltme: robotun ürettiği hiçbir soru doğrudan canlı bankaya (onayli/banka) girmez.
// Gerçek Anthropic çağrısı YOK (aiStub). Sentetik sorular.
import test from "node:test";
import assert from "node:assert/strict";
import { kur, yonetimIstek, aiStub, sentetik } from "./yardim/soru-v2.mjs";
import { soruYazKanonik } from "../lib/soru-yaz.js";
import { taslagiKuyrugaAl } from "../lib/fabrika.js";

const T = await kur({ ekEnv: { AKE_YONETICI: "yonetici@ornek.com", ANTHROPIC_API_KEY: "test-anahtar-sahte", AKE_SORU_GUNLUK: "1000" } });
const { DB, api, giris } = T;
const yon = await giris("yonetici@ornek.com");
const temizle = () => DB.db.exec("DELETE FROM soru");
const aday = (i, ek = {}) => ({ s: "mat", t: "Sentetik Konu", d: 2, ...sentetik(i), ...ek });
/* soru-uret ucu kaldırıldı (PR #46); taslak kaynağı artık kanonik yazıcı (varsayılan 'taslak') + denetim kuyruğudur. Gerçek model çağrısı YOK. */
const uret = async sorular => { let n = 0; for (const o of sorular) { const r = await soruYazKanonik(T.env, { s: "mat", t: "Sentetik Konu", d: 2, ...o }); if (r.durum === "yazildi" || r.durum === "kopya") { n++; await taslagiKuyrugaAl(T.env, { id: r.id, ders: "mat", konu: "Sentetik Konu" }); } } return { s: 200, j: { gecen: n } }; };
const durumlar = () => DB.db.prepare("SELECT durum, COUNT(*) n FROM soru GROUP BY durum").all();

test("soruYazKanonik varsayılanı 'taslak'; canlı durum istenirse reddedilir", async () => {
  temizle();
  const r = await soruYazKanonik(T.env, aday(1)); assert.equal(r.durum, "yazildi");
  assert.equal(DB.db.prepare("SELECT durum FROM soru WHERE id = ?").get(r.id).durum, "taslak");
  for (const d of ["onayli", "banka"]) await assert.rejects(() => soruYazKanonik(T.env, aday(2), { durum: d }), /canli_durum_yasak/);
  assert.equal(DB.db.prepare("SELECT COUNT(*) n FROM soru").get().n, 1);
});

test("taslak yazımı (V2 açık): satırlar 'taslak'; onayli/banka/bekliyor satır YOK", async () => {
  temizle(); const r = await uret([sentetik(11), sentetik(12)]);
  assert.equal(r.s, 200); assert.equal(r.j.gecen, 2);
  assert.deepEqual(durumlar().map(r => ({ ...r })), [{ durum: "taslak", n: 2 }]);
});

test("taslak soru öğrenciye görünmez: /api/sorular ve /api/soru/oturum", async () => {
  temizle(); await uret([sentetik(31), sentetik(32), sentetik(33), sentetik(34), sentetik(35)]);
  const mod = await import("../functions/api/sorular.js");
  const r = await mod.onRequest({ request: new Request("https://akeakademi.com/api/sorular"), env: T.env }); const j = await r.json();
  assert.equal((Array.isArray(j) ? j : (j.sorular || [])).length, 0);
  const u = await giris("ogrenci@ornek.com"); T.premiumYap(u.kid);
  const o = await api("oturum", { cookie: u.cookie, govde: { istek: T.yeniIstek(), ders: "mat", mod: "practice", adet: 5 } });
  assert.ok(!/SENTETIK-SORU-3/.test(o.t), "taslak soru oturuma sızdı");
});

test("eski soru-karar 'onay' taslağı yayımlayamaz (satır 'taslak' kalır)", async () => {
  temizle(); await uret([sentetik(41)]); const id = DB.db.prepare("SELECT id FROM soru").get().id;
  const r = await yonetimIstek(T, "soru-karar", { cookie: yon.cookie, govde: { id, karar: "onay" } });
  assert.ok(r.s === 200 || r.s === 409);
  assert.equal(DB.db.prepare("SELECT durum FROM soru WHERE id = ?").get(id).durum, "taslak");
});

test("taslak denetim hattına girer: fabrika kaydı + 'denetle' işi; model_durum 'bekliyor' olduğundan yayımlanamaz", async () => {
  const { yayimKarariUzmanli: yayimKarari } = await import("./yardim/uzman.mjs");
  temizle(); for (const t of ["fabrika_soru", "fabrika_is"]) { try { DB.db.exec("DELETE FROM " + t); } catch (e) { } }
  const r = await uret([sentetik(51), sentetik(52)]); assert.equal(r.s, 200);
  assert.equal(DB.db.prepare("SELECT COUNT(*) n FROM fabrika_soru WHERE asama = 'denetim_bekliyor' AND model_durum = 'bekliyor' AND denetim_tam = 0").get().n, 2);
  assert.equal(DB.db.prepare("SELECT COUNT(*) n FROM fabrika_is WHERE tur = 'denetle' AND durum = 'bekliyor'").get().n, 2);
  const id = DB.db.prepare("SELECT soru_id FROM fabrika_soru").get().soru_id;
  const k = await yayimKarari(T.env, [id], "yayin", "y"); assert.equal(k.ok, false); assert.equal(DB.db.prepare("SELECT durum FROM soru WHERE id = ?").get(id).durum, "taslak");
});
