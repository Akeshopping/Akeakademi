// Fabrika robotu · 1. düzeltme, AKE_SORU_V2 KAPALI: doğrudan AI soru üretimi ucu (soru-uret) kaldırıldı (PR #46) — V2 kapalıyken de 404, soru tablosu boş kalır.
import test from "node:test";
import assert from "node:assert/strict";
import { kur, yonetimIstek } from "./yardim/soru-v2.mjs";
import { soruSema } from "../lib/ortak.js";

const T = await kur({ bayrak: null, kanonik: false, ekEnv: { AKE_YONETICI: "yonetici@ornek.com", ANTHROPIC_API_KEY: "test-anahtar-sahte", AKE_SORU_GUNLUK: "1000" } });
await T.hazirla(); await soruSema(T.env);
const yon = await T.giris("yonetici@ornek.com");

test("soru-uret (V2 kapalı): uç yok (404); soru yazılmaz, kanonik kolon eklenmez", async () => {
  const r = await yonetimIstek(T, "soru-uret", { cookie: yon.cookie, govde: { s: "mat", t: "Sentetik Konu", d: 2, n: 2 } });
  assert.equal(r.s, 404);
  assert.equal(T.DB.db.prepare("SELECT COUNT(*) n FROM soru").get().n, 0);
  assert.ok(!T.DB.db.prepare("PRAGMA table_info(soru)").all().some(c => c.name === "kaynak"));
});
