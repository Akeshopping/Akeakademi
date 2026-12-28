// Web'de yeni paket satışının kapalı hâli (ayar.js › satis). Sahte sunucu, sentetik hesap; dış bağlantı açılmaz.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium } from "playwright";
const html = readFileSync(process.env.INDEX_YOLU || "index.html", "utf8"), ham = readFileSync("ayar.js", "utf8");
assert.equal((ham.match(/satis: "(acik|kapali)"/g) || []).length, 1, "ayar.js tek ve geçerli satış değeri taşır");
const b = await chromium.launch(process.env.CHROME_YOLU ? { executablePath: process.env.CHROME_YOLU } : {}), hata = [], giden = []; let paket = null, kodSonuc = { ok: true, plan: "orta" };
async function ac(satir, hash = "premium", en = 390) {
  const c = await b.newContext({ viewport: { width: en, height: 844 } }), p = await c.newPage(); p.on("pageerror", e => hata.push(String(e)));
  await p.addInitScript(() => { try { localStorage.setItem("ake.intro", "1"); } catch (e) { } window.open = u => { (window.__acilan = window.__acilan || []).push(u); return null; }; });
  const ayar = ham.replace(/ *satis: "\w+",.*\n/, satir ? "  " + satir + ",\n" : "");
  await c.route("**/*", r => { const y = new URL(r.request().url()).pathname; if (y === "/") return r.fulfill({ contentType: "text/html; charset=utf-8", body: html }); if (y === "/ayar.js") return r.fulfill({ contentType: "text/javascript", body: ayar });
    if (y === "/api/hesap/ben") return r.fulfill({ json: { kullanici: { id: "k1", eposta: "y@ornek.test", ad: "Y" }, paket } });
    if (r.request().method() === "POST") giden.push(y); return y.startsWith("/api/") ? r.fulfill({ status: 404, json: {} }) : r.abort(); });
  await p.goto("https://akeakademi.com/#" + hash); await p.waitForTimeout(900); await p.evaluate(() => document.querySelectorAll(".atl-intro,.atl-intro3d,#atlIntro,#intro").forEach(e => e.remove())); return p;
}
/* kapalı, eksik ve tanınmayan değer: hepsi kapalı sayılır */
for (const s of ['satis: "kapali"', "", 'satis: ""', 'satis: "Açık"', "satis: true"]) for (const en of [390, 1280]) {
  const p = await ac(s, "premium", en); assert.equal((await p.$$('[data-a="premSec"]')).length, 0, s + ": seçim düğmesi yok"); assert.equal(await p.$("#odeme"), null);
  assert.match(await p.innerText("#satisKapali"), /Yeni paket satışı şu an kapalı[\s\S]*Var olan üyeliğin etkilenmez[\s\S]*Erişim kodum var/); assert.equal(await p.locator("a[href*='shopier.com']").count(), 0);
  await p.evaluate(() => { UI.prem.sel = "orta"; UI.prem.a = UI.prem.b = UI.prem.c = true; ACT.premBuy(); }); assert.equal(await p.evaluate(() => window.__acilan), undefined, "doğrudan çağrı da ödeme açmaz");
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "taşma yok"); await p.context().close();
}
/* var olan üye: paketi görünür, kapalı satış onu etkilemez; kod girişi durur */
paket = { plan: "premium", bitis: "2030-05-01", kod: "AKE-1234-••••" }; let p = await ac('satis: "kapali"'); assert.match(await p.innerText(".uy-ozet"), /Premium paket[\s\S]*1 Mayıs 2030/); assert.match(await p.innerText(".plans"), /Mevcut paketin/);
paket = null; p = await ac('satis: "kapali"', "hesap"); assert.ok(await p.locator('form[data-f="kod"], #kodGir, input[placeholder*="AKE-"]').count(), "erişim kodu girişi açık");
/* açık değer satışı geri getirir */
p = await ac('satis: "acik"'); assert.equal((await p.$$('[data-a="premSec"]')).length, 2); assert.equal(await p.$("#satisKapali"), null);
assert.deepEqual(hata, []); await b.close(); console.log("satis-kapali-web: GEÇTİ");
