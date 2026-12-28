// "Canlı deneme ve arkadaş ligi geçici olarak kapalı" notu: Paketler, giriş, tanıtım ve SSS. Karar sunucudan gelir. Sahte sunucu, sentetik veri; dış bağlantı açılmaz.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium } from "playwright";
const html = readFileSync(process.env.INDEX_YOLU || "index.html", "utf8"), b = await chromium.launch(process.env.CHROME_YOLU ? { executablePath: process.env.CHROME_YOLU } : {}), hata = [];
const TAM = "Canlı deneme ve arkadaş ligi geçici olarak kapalı";
async function ac(kapali, hash, { en = 390, tema = "light", yazi = "" } = {}) {
  const c = await b.newContext({ viewport: { width: en, height: 844 } }), p = await c.newPage(); p.on("pageerror", e => hata.push(String(e)));
  await p.addInitScript(([t, y]) => { try { localStorage.setItem("ake.intro", "1"); localStorage.setItem("ake.tema", t); if (y) localStorage.setItem("ake.yazi", y); } catch (e) { } }, [tema, yazi]);
  await c.route("**/*", r => { const y = new URL(r.request().url()).pathname; if (y === "/") return r.fulfill({ contentType: "text/html; charset=utf-8", body: html }); if (y === "/ayar.js") return r.fulfill({ contentType: "text/javascript", body: readFileSync("ayar.js", "utf8") }); if (y === "/acilis/alternatifler.css") return r.fulfill({ contentType: "text/css", body: readFileSync("acilis/alternatifler.css", "utf8") });
    if (y === "/api/hesap/ben") return r.fulfill({ status: 401, json: {} }); if (y === "/api/sorular") return kapali === null ? r.fulfill({ status: 503, json: {} }) : r.fulfill({ json: { sorular: [], s: 0, ...(kapali === undefined ? {} : { kapali }) } });
    return y.startsWith("/api/") ? r.fulfill({ status: 404, json: {} }) : r.abort(); });
  await p.goto("https://akeakademi.com/#" + hash); await p.waitForSelector(".view, .atl-sec"); await p.waitForTimeout(900); await p.evaluate(() => document.querySelectorAll(".atl-intro,.atl-intro3d,#atlIntro,#intro").forEach(e => e.remove())); return p;
}
const not = p => p.$$eval(".bolum-notu", l => l.map(e => e.textContent));
/* Paketler: tam metin, görünür, taşma yok; vaat metinleri yerinde */
for (const en of [320, 390, 820, 1280]) for (const tema of ["light", "dark"]) { const p = await ac(["canli", "lig"], "premium", { en, tema, yazi: en === 320 ? "xl" : "" }); assert.deepEqual(await not(p), [TAM]); assert.ok(await p.locator(".bolum-notu").isVisible()); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), en + " taşma yok"); assert.match(await p.innerText(".plans"), /Canlı denemeler ve Türkiye sıralaması[\s\S]*Arkadaş ligi ve odak odası/); if (process.env.KANIT) await p.screenshot({ path: `${process.env.KANIT}/paketler-${en}-${tema}.png` }); await p.context().close(); }
/* Aynı iki özelliği tanıtan öbür yerler */
{ const p = await ac(["canli", "lig"], "hesap"); assert.deepEqual(await not(p), [TAM]); await p.context().close(); }
{ const p = await ac(["canli", "lig"], "sss"); assert.deepEqual(await not(p), [TAM, TAM]); await p.context().close(); }
{ const p = await ac(["canli", "lig"], "tanitim"); assert.equal(await p.textContent("#atl-ozellik .atl-lead"), TAM); assert.ok((await p.textContent("#atl-paket .atl-lead")).endsWith(TAM + ".")); await p.context().close(); }
/* Sunucu kararı izlenir; cevap yoksa ya da eskiyse not kalır */
for (const [k, bek] of [[["canli"], ["Canlı deneme geçici olarak kapalı"]], [["lig"], ["Arkadaş ligi geçici olarak kapalı"]], [[], []], [undefined, [TAM]], [null, [TAM]]]) { const p = await ac(k, "premium"); assert.deepEqual(await not(p), bek, JSON.stringify(k)); await p.context().close(); }
{ const p = await ac([], "tanitim"); assert.equal(await p.$("#atl-ozellik .atl-lead"), null); assert.ok(!(await p.textContent("#atl-paket .atl-lead")).includes("geçici")); await p.context().close(); }
assert.deepEqual(hata, []); await b.close(); console.log("bolum-notu-web: GEÇTİ");
