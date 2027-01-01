// Kendiliğinden oynayan açılış, sayfa istendikten en geç 5 sn sonra kapanmıştır; ekran kartı yoksa 3B sahne hiç açılmaz; Geç düğmesi, azaltılmış hareket ve kapalı ayar çalışır.
// Avlu açılışları ve önceki 3B kapı ("klasik"). Gerçek index.html ve gerçek acilis/ dosyaları; sahte sunucu. Bu Chromium yazılımla çizer: "3B" satırları en yavaş aygıtın yerine geçer.
import assert from "node:assert/strict"; import { readFileSync, existsSync, statSync } from "node:fs"; import { chromium } from "playwright";
const html = readFileSync(process.env.INDEX_YOLU || "index.html", "utf8"), b = await chromium.launch(process.env.CHROME_YOLU ? { executablePath: process.env.CHROME_YOLU } : {}), hata = [];
const tur = { js: "text/javascript", css: "text/css", html: "text/html; charset=utf-8" };
async function ac({ kartVar = false, gecikme = 0, depo = {}, azalt = false, gorselYok = false } = {}) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", reducedMotion: azalt ? "reduce" : "no-preference" }), p = await c.newPage(); p.on("pageerror", e => hata.push(String(e)));
  await p.addInitScript(([k, d]) => { if (top !== self) return; for (const [a, v] of Object.entries(d)) try { localStorage.setItem(a, v); } catch (e) { }
if (k) for (const S of [WebGLRenderingContext, WebGL2RenderingContext]) { const g = S.prototype.getParameter; S.prototype.getParameter = function (n) { return n === 0x9246 || n === 0x1F01 ? "Sınama ekran kartı" : g.call(this, n); }; }
    window.__z = {}; const bak = () => { const v = document.getElementById("atlIntro"); if (v && !__z.ac) { __z.ac = performance.now(); __z.src = (v.querySelector("iframe") || {}).src || ""; } if (!v && __z.ac && !__z.kapa) __z.kapa = performance.now(); setTimeout(bak, 20); }; bak(); }, [kartVar, depo]);
  await c.route("**/*", async r => { const y = new URL(r.request().url()).pathname; if (y === "/") { if (gecikme) await new Promise(o => setTimeout(o, gecikme)); return r.fulfill({ contentType: tur.html, body: html }); }
    if (y.startsWith("/api/")) return r.fulfill({ status: 404, json: {} }); if (gorselYok && y.startsWith("/icons/avlu/") && y.endsWith(".webp")) return; let f = "." + y; if (existsSync(f) && statSync(f).isDirectory()) f += "index.html"; return /^\/(acilis|icons)\//.test(y) && existsSync(f) ? r.fulfill({ contentType: tur[f.split(".").pop()] || "application/octet-stream", body: readFileSync(f) }) : r.abort(); });
  await p.goto("https://akeakademi.com/#bugun", { waitUntil: "commit" }); await p.waitForSelector(".view", { state: "attached" }); return { c, p };
}
const bekle = async (p, ms = 20000) => { await p.waitForFunction(() => __z.kapa, null, { timeout: ms }); return p.evaluate(() => __z); };
/* Dört Avlu açılışı: düz tuval, ekran kartı gerekmez */
for (const t of ["esik", "iz", "yogunlas", "sayfa"]) { const { c, p } = await ac({ depo: { "ake.acilis": t } }), z = await bekle(p); console.log(`${t}: açılış ${Math.round(z.ac)} ms, kapanış ${Math.round(z.kapa)} ms`); assert.ok(z.kapa <= 5000, `${t}: en geç 5 sn, ölçülen ${Math.round(z.kapa)}`); await c.close(); }
/* Görseller gelmiyorsa açılış beklemez */
{ const { c, p } = await ac({ depo: { "ake.acilis": "esik" }, gorselYok: true }), z = await bekle(p); console.log(`görsel gelmezse: kapanış ${Math.round(z.kapa)} ms`); assert.ok(z.kapa <= 2600, "görsel gelmezse " + Math.round(z.kapa)); await c.close(); }
/* Önceki 3B kapı ("klasik"): ekran kartı yoksa açılmaz, varsa o da 5 sn'yi aşmaz */
{ const { c, p } = await ac({ depo: { "ake.acilis": "klasik" } }); await p.waitForTimeout(1200); assert.equal(await p.evaluate(() => !!__z.ac), false, "ekran kartı yoksa 3B açılış beklemez, ana sayfa hemen görünür"); await c.close(); }
{ const { c, p } = await ac({ kartVar: true, depo: { "ake.acilis": "klasik" } }), z = await bekle(p); assert.match(z.src, /&son=\d+/); console.log(`klasik 3B, en yavaş çizim: kapanış ${Math.round(z.kapa)} ms`); assert.ok(z.kapa <= 5000, "en geç 5 sn: " + Math.round(z.kapa)); await c.close(); }
/* Sahne hazır olduğunda süre dolmuşsa tek kare bile çizilmez (yavaş aygıtta ilk kare sayfayı yarım ile bir saniye tutar); süre varsa çizilir */
for (const [kalan, cizer] of [[300, false], [60000, true]]) { const { c, p } = await ac({ depo: { "ake.acilis": "yok" } }); const r = await p.evaluate(kalan => new Promise(ok => { const f = document.createElement("iframe"); let bitti = false; addEventListener("message", e => { if (e.data && e.data.ake === "acilis-bitti") bitti = true; if (e.data && e.data.ake === "acilis-hazir") setTimeout(() => ok({ bitti, n: f.contentWindow.__cizim }), 900); });
  f.style.cssText = "width:390px;height:800px"; f.src = "/acilis/sinema/?sinema=1&say=1&son=" + (Date.now() + kalan); document.body.appendChild(f); const say = () => { const w = f.contentWindow; if (!w || !/say=1/.test(w.location.search)) return setTimeout(say, 0); w.__cizim = 0; for (const S of [w.WebGLRenderingContext, w.WebGL2RenderingContext]) for (const a of ["drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced"]) { const g = S.prototype[a]; if (g) S.prototype[a] = function (...k) { if (!w.__hazir) return g.apply(this, k); w.__cizim++; return g.apply(this, k); }; } }; say(); const gonder = window.postMessage.bind(window); window.postMessage = (m, o) => { if (m && m.ake === "acilis-hazir") f.contentWindow.__hazir = true; return gonder(m, o); }; }), kalan);
  console.log(`süre ${kalan} ms: hazır olduktan sonra çizim ${r.n}`); assert.equal(r.n > 0, cizer, JSON.stringify(r)); if (!cizer) assert.ok(r.bitti); await c.close(); }
/* Sayfanın kendisi geç geldiyse açılış beklemeyi uzatmaz */
for (const t of ["esik", "klasik"]) { const { c, p } = await ac({ kartVar: true, gecikme: 2800, depo: { "ake.acilis": t } }); await p.waitForTimeout(1500); assert.equal(await p.evaluate(() => !!__z.ac), false, t + ": geç gelen sayfada açılış oynamaz"); await c.close(); }
/* Azaltılmış hareket ve kapalı ayar */
for (const o of [{ azalt: true }, { depo: { "ake.hareket": "off" } }]) { const { c, p } = await ac({ kartVar: true, ...o }); await p.waitForTimeout(1000); assert.equal(await p.evaluate(() => !!__z.ac), false); await c.close(); }
/* Geç düğmesi hemen kapatır; Ayarlar'daki önizleme tam boydur */
{ const { c, p } = await ac({ depo: { "ake.acilis": "iz" } }); await p.locator(".av-ac-atla").click(); const z = await bekle(p, 2000); assert.ok(z.kapa - z.ac < 2500);
  await p.waitForTimeout(3000); await p.evaluate(() => { ERISIM.acilis = "esik"; atlIntro(true); }); await p.waitForTimeout(1500); assert.ok(await p.evaluate(() => !!document.querySelector("#atlIntro canvas")), "önizleme süre sınırına takılmaz"); await c.close(); }
assert.deepEqual(hata, []); await b.close(); console.log("acilis-sure-web: GEÇTİ");
