// Gereksiz çift ödeme uyarısı ve yönetici iade düğmesi, tarayıcıda. Sahte sunucu, sentetik hesap; dış bağlantı açılmaz.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium } from "playwright";
const html = readFileSync(process.env.INDEX_YOLU || "index.html", "utf8"), ayar = readFileSync("ayar.js", "utf8").replace(/satis: "\w+"/, 'satis: "acik"');   // satış açıkken davranış; kapalı hâli: satis-kapali-web
const b = await chromium.launch(process.env.CHROME_YOLU ? { executablePath: process.env.CHROME_YOLU } : {}), hata = [], giden = []; let paket = null;
const DURUM = { pat: true, eposta: true, webhook: true, inceleme: 1, sayilar: { kullanici: 2, paket: 1 }, siparisler: [{ id: "77!iade", eposta: "", ad: "", paket: "", tutar: "", tarih: 1e12, durum: "iade_inceleme" }, { id: "78", eposta: "a@ornek.test", ad: "Ada", paket: "orta-ay", tutar: "199", tarih: 1e12, durum: "gonderildi" }, { id: "79", eposta: "b@ornek.test", ad: "Bora", paket: "orta-ay", tutar: "199", tarih: 1e12, durum: "iade" }] };
async function ac(hash) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await c.newPage(); p.on("pageerror", e => hata.push(String(e)));
  await p.addInitScript(() => { try { localStorage.setItem("ake.intro", "1"); } catch (e) { } window.open = u => { (window.__acilan = window.__acilan || []).push(u); return null; }; });
  await c.route("**/*", r => { const u = new URL(r.request().url()), y = u.pathname; if (y === "/") return r.fulfill({ contentType: "text/html; charset=utf-8", body: html }); if (y === "/ayar.js") return r.fulfill({ contentType: "text/javascript", body: ayar });
    if (y === "/api/hesap/ben") return r.fulfill({ json: { kullanici: { id: "k1", eposta: "y@ornek.test", ad: "Y", yonetici: true }, paket } }); if (y === "/api/yonetim/durum") return r.fulfill({ json: DURUM }); if (r.request().method() === "POST" && y.startsWith("/api/yonetim/")) { giden.push([y, r.request().postDataJSON()]); return r.fulfill({ json: { ok: true, kapatilan: 1 } }); }
    return y.startsWith("/api/") ? r.fulfill({ status: 404, json: {} }) : r.abort(); });
  await p.goto("https://akeakademi.com/#" + hash); await p.waitForTimeout(900); await p.evaluate(() => document.querySelectorAll(".atl-intro,.atl-intro3d,#atlIntro,#intro").forEach(e => e.remove())); return p;
}
const dugme = p => p.$eval('[data-a="premBuy"]', e => e.disabled), sec = async (p, k) => { await p.click(`[data-a="premSec"][data-k="${k}"]`); for (const x of ["a", "b"]) await p.check(`[data-c="premOk"][data-k="${x}"]`); };
let p = await ac("premium"); await sec(p, "orta"); assert.equal(await dugme(p), false, "paketsiz öğrenci engellenmez"); assert.equal(await p.$('[data-c="premOk"][data-k="c"]'), null);
paket = { plan: "orta", bitis: "2030-05-01", kod: "AKE-1234-••••" }; p = await ac("premium"); await sec(p, "orta"); assert.equal(await dugme(p), true); assert.match(await p.innerText("#odeme"), /1 Mayıs 2030 tarihine kadar sürüyor/);
await p.evaluate(() => ACT.premBuy()); assert.equal(await p.evaluate(() => window.__acilan), undefined, "onaysız ödeme açılmaz"); await p.check('[data-c="premOk"][data-k="c"]'); assert.equal(await dugme(p), false);
await sec(p, "premium"); assert.equal(await dugme(p), false, "üst pakete geçiş sorulmaz");
paket = { plan: "premium", bitis: "2030-05-01", kod: "Mağaza aboneliği" }; p = await ac("premium"); await sec(p, "orta"); assert.equal(await dugme(p), true); assert.match(await p.innerText("#odeme"), /uygulama mağazasından sürüyor/); await p.evaluate(() => { UI.prem.c = true; ACT.premBuy(); }); assert.equal(await p.evaluate(() => window.__acilan), undefined);
p = await ac("yonetim"); await p.click('[data-a="yonTab"][data-k="siparis"]'); assert.equal((await p.$$('[data-a="yonIade"]')).length, 2, "iade edilmiş siparişte düğme yok"); assert.equal((await p.$$('[data-a="yonTekrar"]')).length, 1);
await p.click('[data-a="yonIade"][data-id="78"]'); assert.equal(giden.length, 0, "önce sorulur"); await p.click('[data-a="yonIadeGo"]'); await p.waitForTimeout(200); assert.deepEqual(giden, [["/api/yonetim/siparis-iade", { id: "78" }]]);
assert.deepEqual(hata, []); await b.close(); console.log("odeme-cakisma-web: GEÇTİ");
