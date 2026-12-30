// Mağaza inceleme hesabı: kapalı gelir, yalnız ayarlanan adrese işler, yönetici olamaz, süresi dolar; giriş korumaları (tek kullanım, 5 deneme, bekleme) aynen geçerlidir.
import test from "node:test"; import assert from "node:assert/strict"; import { kur } from "./yardim/soru-v2.mjs"; import { onRequest, incelemeKodu } from "../functions/api/hesap/[[yol]].js";
const gun = n => new Date(Date.now() + n * 86400000).toISOString(), AD = "inceleme@ornek.com", KOD = "48210937", TAM = { AKE_INCELEME_EPOSTA: AD, AKE_INCELEME_KOD: KOD, AKE_INCELEME_BITIS: gun(30) };
const t0 = await kur(); await t0.hazirla(); let ip = 0;
const T = ek => { const env = { ...t0.env, ...ek }; t0.DB.db.exec("DELETE FROM giris"); return { iste: async (yol, govde) => { const r = await onRequest({ request: new Request("https://akeakademi.com/api/hesap/" + yol, { method: "POST", headers: { "content-type": "application/json", "cf-connecting-ip": "10.9.0." + ++ip }, body: JSON.stringify(govde) }), env, params: { yol: [yol] } }); return { s: r.status, j: await r.json().catch(() => ({})) }; } }; };
test("ayar yoksa ya da eksikse sabit kod yoktur", async () => {
  for (const ek of [{}, { ...TAM, AKE_INCELEME_KOD: "" }, { ...TAM, AKE_INCELEME_BITIS: "" }, { ...TAM, AKE_INCELEME_BITIS: gun(-1) }, { ...TAM, AKE_INCELEME_BITIS: gun(61) }, { ...TAM, AKE_INCELEME_KOD: "123456" }, { ...TAM, AKE_INCELEME_KOD: "11111111" }, { ...TAM, AKE_YONETICI: AD }]) assert.equal(incelemeKodu(ek, AD, Date.now()), null, JSON.stringify(ek));
  assert.equal(incelemeKodu(TAM, "baska@ornek.com", Date.now()), null); assert.equal(incelemeKodu(TAM, AD, Date.now()), KOD);
  const t = await T({}); assert.equal((await t.iste("kod-gonder", { eposta: AD })).s, 502, "e-posta servisi yokken normal yol"); assert.equal((await t.iste("kod-dogrula", { eposta: AD, kod: KOD })).s, 400);
});
test("inceleme adresi: kod istenmeden giriş yok; istenince sabit kodla bir kez girilir, ikinci kullanım reddedilir, hesap yönetici ve paketli değildir", async () => {
  const t = await T(TAM); assert.equal((await t.iste("kod-dogrula", { eposta: AD, kod: KOD })).s, 400);
  assert.equal((await t.iste("kod-gonder", { eposta: AD })).s, 200); assert.equal((await t.iste("kod-gonder", { eposta: AD })).s, 429, "bekleme süresi geçerli");
  const g = await t.iste("kod-dogrula", { eposta: AD, kod: KOD, istemci: "mobil" }); assert.equal(g.s, 200); assert.ok(g.j.oturumAnahtari); assert.equal(g.j.kullanici.yonetici, false); assert.ok(!g.j.paket || !g.j.paket.plan);
  assert.equal((await t.iste("kod-dogrula", { eposta: AD, kod: KOD })).s, 400, "tek kullanımlık");
});
test("5 yanlış denemeden sonra doğru sabit kod da reddedilir; başka adres sabit kodla giremez", async () => {
  const t = await T(TAM); await t.iste("kod-gonder", { eposta: AD }); for (let i = 0; i < 5; i++) assert.equal((await t.iste("kod-dogrula", { eposta: AD, kod: "0000000" + i })).s, 400);
  assert.equal((await t.iste("kod-dogrula", { eposta: AD, kod: KOD })).s, 400); await t.iste("kod-gonder", { eposta: "baska@ornek.com" }); assert.equal((await t.iste("kod-dogrula", { eposta: "baska@ornek.com", kod: KOD })).s, 400);
});
