// AI ile soru üretimi VARSAYILAN KAPALI: yönetici oturumu olsa da AI çağrılmaz, D1'e satır yazılmaz; öğrenci/oturumsuz istek de reddedilir.
// Bekleyenleri inceleme uçları (sorular, soru-karar) açık kalır. Gerçek Anthropic çağrısı yok (fetch sahte).
import test from "node:test";
import assert from "node:assert/strict";
import { kur, yonetimIstek, aiStub, sentetik } from "./yardim/soru-v2.mjs";
import { soruSema } from "../lib/ortak.js";

const T = await kur({ bayrak: null, kanonik: false, ekEnv: { AKE_YONETICI: "yonetici@ornek.com", ANTHROPIC_API_KEY: "test-anahtar-sahte", AKE_SORU_GUNLUK: "1000" } });
const { DB, giris } = T;
await T.hazirla(); await soruSema(T.env);
const yonetici = await giris("yonetici@ornek.com");
const ogrenci = await giris("ogrenci@ornek.com");
const satir = () => DB.db.prepare("SELECT COUNT(*) n FROM soru").get().n;
const govde = { s: "mat", t: "Sentetik Konu", d: 2, n: 3 };

test("yönetici oturumu: soru-uret 410 uretim_kapali, AI çağrılmaz, soru satırı eklenmez", async () => {
  const once = satir(), st = aiStub([sentetik(1)]);
  try {
    const r = await yonetimIstek(T, "soru-uret", { cookie: yonetici.cookie, govde, uretKapali: true });
    assert.equal(r.s, 410); assert.equal(r.j.error, "uretim_kapali");
    assert.equal(st.cagri.n, 0, "Anthropic çağrısı yapılmamalı");
  } finally { st.geriAl(); }
  assert.equal(satir(), once);
});

test("öğrenci ve oturumsuz istek: soru-uret reddedilir (410 değil yetki hatası), AI çağrılmaz", async () => {
  const st = aiStub([sentetik(1)]);
  try {
    for (const cookie of [ogrenci.cookie, undefined]) {
      const r = await yonetimIstek(T, "soru-uret", { cookie, govde, uretKapali: true });
      console.log("durum", cookie ? "ogrenci" : "oturumsuz", r.s, r.j && r.j.error);
      assert.ok([401, 403, 404].includes(r.s), "durum: " + r.s);
    }
    assert.equal(st.cagri.n, 0);
  } finally { st.geriAl(); }
});

test("GET ile de üretim başlamaz; bekleyenleri inceleme ucu çalışır", async () => {
  const st = aiStub([sentetik(1)]);
  try {
    const r = await yonetimIstek(T, "soru-uret", { m: "GET", cookie: yonetici.cookie, uretKapali: true });
    assert.notEqual(r.s, 200); assert.equal(st.cagri.n, 0);
    const l = await yonetimIstek(T, "sorular", { m: "GET", cookie: yonetici.cookie, uretKapali: true });
    assert.equal(l.s, 200);
  } finally { st.geriAl(); }
});

test("AKE_SORU_URET_ACIK=1 olmayan her değer kapalı sayılır", async () => {
  for (const v of ["", "0", "true", "yes", " 1"]) {
    const st = aiStub([sentetik(1)]);
    try {
      const mod = await import("../functions/api/yonetim/[[yol]].js");
      const r = await mod.onRequest({ request: new Request("https://akeakademi.com/api/yonetim/soru-uret", { method: "POST", headers: { "content-type": "application/json", origin: "https://akeakademi.com", cookie: yonetici.cookie }, body: JSON.stringify(govde) }), env: { ...T.env, AKE_SORU_URET_ACIK: v }, params: { yol: ["soru-uret"] } });
      assert.equal(r.status, 410, "değer: " + JSON.stringify(v)); assert.equal(st.cagri.n, 0);
    } finally { st.geriAl(); }
  }
});
