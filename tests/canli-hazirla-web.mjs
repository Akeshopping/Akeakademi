// Yönetici tarayıcıda canlı deneme planlar: yalnız sunucunun açık saydığı kimlikler gönderilir; yetersizse hiçbir şey gönderilmez. (Sahte sunucu, sentetik.)
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { chromium } from "playwright";
const html = readFileSync(process.env.INDEX_YOLU || "index.html", "utf8");
const b = await chromium.launch(process.env.CHROME_YOLU ? { executablePath: process.env.CHROME_YOLU } : {}), p = await b.newPage();
let onayli = [], gelen = [], hata = [];
p.on("pageerror", e => hata.push(String(e)));
await p.route("**/*", async r => {
  const u = new URL(r.request().url());
  if (u.pathname === "/") return r.fulfill({ contentType: "text/html; charset=utf-8", body: html });
  if (u.pathname === "/api/sosyal/canli/onayli") return r.fulfill({ json: { idler: onayli } });
  if (u.pathname === "/api/sosyal/canli/olustur") { gelen.push(r.request().postDataJSON()); return r.fulfill({ json: { id: "c1" } }); }
  if (u.pathname.startsWith("/api/")) return r.fulfill({ status: 404, json: {} });
  return r.abort();
});
await p.goto("https://akeakademi.com/"); await p.waitForFunction(() => typeof canliSorulariHazirla === "function");
const planla = () => p.evaluate(async () => { const f = new FormData(); f.set("tur", Object.keys(EXAMS)[0]); f.set("boy", "quarter"); f.set("bas", "2030-01-01T20:00"); f.set("baslik", "Deneme"); f.set("sure", "40"); await SOS_SUB.canliPlanla(f); await new Promise(r => setTimeout(r, 300)); return document.body.innerText; });
onayli = []; const m = await planla(); assert.equal(gelen.length, 0, "onaylı soru yokken istek gitmemeli"); assert.match(m, /Yayımlanabilir soru yetersiz/);
/* havuzdaki şekilsiz sorular onaylı sayılırsa ve yeterse deneme gider; giden her kimlik listededir */
const havuz = await p.evaluate(() => { const ex = EXAMS[Object.keys(EXAMS)[0]]; return [...new Set(ex.sec.flatMap(s => s.p.map(x => x[0])))].map(s => [s, poolOf(s, {}).filter(q => !q.fig).map(q => q.id)]); });
onayli = havuz.flatMap(x => x[1]); await planla();
if (gelen.length) { const set = new Set(onayli); assert.ok(gelen[0].sorular.length >= 5 && gelen[0].sorular.every(q => set.has(q.id) && Object.keys(q).join() === "id")); }
else assert.fail("yeterli soru varken deneme gönderilmedi: " + JSON.stringify(havuz.map(x => [x[0], x[1].length])));
assert.deepEqual(hata, []); await b.close(); console.log("canli-hazirla-web: GEÇTİ ·", gelen[0].sorular.length, "soru");
