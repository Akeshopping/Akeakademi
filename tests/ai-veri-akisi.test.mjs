// /api/ai sunucusu yapay zekâ sağlayıcısına ne iletir, bizde ne kalır? GERÇEK sunucu kodu + node:sqlite; sağlayıcı çağrısı yakalanır, ağa çıkılmaz.
import test from "node:test"; import assert from "node:assert/strict";
import { readFileSync } from "node:fs"; import { kur } from "./yardim/soru-v2.mjs"; import { onRequest } from "../functions/api/ai.js";

test("sağlayıcıya yalnız mesaj gider: e-posta, hesap kimliği, IP, çerez gitmez; mesaj metni veritabanında kalmaz", async () => {
  const T = await kur(); await T.hazirla(); const c = await T.giris("gizli-eposta@ornek.com"); T.premiumYap(c.kid);
  T.DB.db.exec(readFileSync("migrations/0001_hiz_siniri.sql", "utf8"));   // canlıdaki istek sınırı tablosu
  const asil = globalThis.fetch, giden = [];
  globalThis.fetch = async (u, o) => { giden.push({ u: String(u), o }); return new Response(JSON.stringify({ content: [{ type: "text", text: "CEVAP-METNI" }], usage: { input_tokens: 5, output_tokens: 7 }, stop_reason: "end_turn" }), { status: 200 }); };
  let r; try {
    r = await onRequest({ request: new Request("https://akeakademi.com/api/ai", { method: "POST", headers: { cookie: c.cookie, "content-type": "application/json", "cf-connecting-ip": "203.0.113.77", "user-agent": "GIZLI-CIHAZ" }, body: JSON.stringify({ messages: [{ role: "user", content: "MESAJ-METNI" }], tier: "default", json: true }) }), env: { ...T.env, ANTHROPIC_API_KEY: "test" } });
  } finally { globalThis.fetch = asil; }
  assert.equal(r.status, 200, await r.clone().text()); assert.equal(giden.length, 1); assert.match(giden[0].u, /^https:\/\/api\.anthropic\.com\//);
  const govde = JSON.parse(giden[0].o.body);
  assert.deepEqual(Object.keys(govde).sort(), ["max_tokens", "messages", "model", "output_config", "stream"]); assert.deepEqual(govde.messages, [{ role: "user", content: "MESAJ-METNI" }]);
  assert.deepEqual(Object.keys(giden[0].o.headers).sort(), ["anthropic-version", "content-type", "x-api-key"]);
  assert.ok(![JSON.stringify(giden[0].o)].some(x => x.includes("gizli-eposta") || x.includes(String(c.kid)) || x.includes("203.0.113.77") || x.includes("GIZLI-CIHAZ")));
  const db = T.DB.db, tablolar = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all().map(t => t.name);
  for (const t of tablolar) { const m = JSON.stringify(db.prepare(`SELECT * FROM "${t}"`).all()); assert.ok(!m.includes("MESAJ-METNI") && !m.includes("CEVAP-METNI"), t + " tablosunda sohbet metni var"); }
  assert.ok(tablolar.length > 5);
});

test("KVKK metnindeki saklama cümleleri sunucu koduyla aynı: sipariş kaydı hesapla silinmez, oturum 60 gün", async () => {
  const { OTURUM_GUN } = await import("../lib/ortak.js"); assert.equal(OTURUM_GUN, 60);
  const k = readFileSync("functions/api/hesap/[[yol]].js", "utf8"), i = k.indexOf('ad === "sil"'), sil = k.slice(i, k.indexOf("hesap sil", i)); assert.ok(sil.length > 500);
  assert.ok(!/siparis/.test(sil), "sipariş kaydı artık hesapla siliniyorsa metin güncellenmeli"); for (const t of ["veri", "oturum", "kullanim", "kullanici", "giris"]) assert.match(sil, new RegExp("DELETE FROM " + t + " "));
});
