// Production'a benzer eski şemada (8 kolonlu soru + eski satırlar) açık şema geçişi uç noktası. YEREL SQLite; dış servis YOK.
import test from "node:test";
import assert from "node:assert/strict";
import { kur, yonetimIstek } from "./yardim/soru-v2.mjs";
import { SORU_TABLO_SQL } from "../lib/soru-kanonik.js";

const SAHIP = "sahip@ornek.com", DIGER = "diger@ornek.com", ONAY = "ogretmen-onayi-yok-proje-sahibi-sorumlulugu";
const T = await kur({ ekEnv: { AKE_YONETICI: `${SAHIP},${DIGER}`, AKE_SAHIP_EPOSTA: SAHIP, AKE_SAHIP_YAYIM: "1" }, kanonik: false });
await T.hazirla(); T.DB.db.exec(SORU_TABLO_SQL);
for (let i = 1; i <= 3; i++) T.DB.db.prepare("INSERT INTO soru (id, s, t, d, json, durum, tarih, karar) VALUES (?, 'din', 'K', 2, ?, 'onayli', ?, ?)").run("eski-" + i, JSON.stringify({ id: "eski-" + i, q: "S" + i }), 1000 + i, i);
const sahip = await T.giris(SAHIP), diger = await T.giris(DIGER);
const y = (yol, kim, govde) => yonetimIstek(T, yol, { cookie: kim.cookie, govde });

test("şema hazır değilken sahip uçları 409 verir; kendiliğinden şema KURMAZ", async () => {
  assert.equal((await y("fabrika-sahip-kabul", sahip, { soru_id: "x", aciklama: "y".repeat(30), onay: ONAY })).j.error, "sema_gecisi_gerekli");
  assert.equal((await y("fabrika-geri-cek", sahip, { soru_id: "x", gerekce: "y".repeat(30) })).j.error, "sema_gecisi_gerekli");
  assert.equal(T.DB.db.prepare("PRAGMA table_info(soru)").all().length, 8);
  assert.equal(T.DB.db.prepare("SELECT COUNT(*) n FROM sqlite_master WHERE name LIKE 'fabrika_%'").get().n, 0);
});
test("şema geçişi: yalnız sahip + açık onay; eski satırlar aynı; yeniden çalıştırmak güvenli", async () => {
  assert.equal((await y("fabrika-sema-gecis", diger, { onay: "sema-gecisini-uygula" })).j.error, "proje_sahibi_degil");
  assert.equal((await y("fabrika-sema-gecis", sahip, { onay: "evet" })).j.error, "onay_eksik");
  assert.equal(T.DB.db.prepare("PRAGMA table_info(soru)").all().length, 8, "reddedilen istekler şemaya dokunmadı");
  const once = JSON.stringify(T.DB.db.prepare("SELECT * FROM soru ORDER BY id").all());
  const r = await y("fabrika-sema-gecis", sahip, { onay: "sema-gecisini-uygula" }); assert.equal(r.s, 200, r.t);
  assert.equal(r.j.eski_satirlar_ayni, true); assert.equal(r.j.sonra.hazir, true);
  assert.equal(JSON.stringify(T.DB.db.prepare("SELECT id,s,t,d,json,durum,tarih,karar FROM soru ORDER BY id").all()), JSON.stringify(JSON.parse(once).map(({ id, s, t, d, json, durum, tarih, karar }) => ({ id, s, t, d, json, durum, tarih, karar }))));
  assert.equal((await y("fabrika-sema-gecis", sahip, { onay: "sema-gecisini-uygula" })).s, 200);   // idempotent
  assert.notEqual((await y("fabrika-sahip-kabul", sahip, { soru_id: "yok", aciklama: "y".repeat(30), onay: ONAY })).j.error, "sema_gecisi_gerekli");
});
