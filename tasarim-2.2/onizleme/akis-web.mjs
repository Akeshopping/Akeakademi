// Ortak akış listesinin (ortak-akis.json) web tarafı: site gerçek index.html ile açılır, örnek öğrenci yüklenir, her bilginin ekranda olduğu denetlenir.
// node tasarim-2.2/onizleme/akis-web.mjs   (CHROME_YOLU gerekebilir). Sunucuya ve gerçek veriye gitmez.
import { createRequire } from "module"; import http from "node:http"; import { readFileSync } from "node:fs";
const require = createRequire(process.cwd() + "/"), pw = require("playwright"), KOK = process.cwd(), ORN = readFileSync(new URL("./ornek.js", import.meta.url), "utf8");
const TUR = { webp: "image/webp", svg: "image/svg+xml", woff2: "font/woff2", png: "image/png", js: "text/javascript", json: "application/json", jpg: "image/jpeg", css: "text/css" };
const srv = http.createServer((q, r) => { const p = q.url.split("?")[0]; try { if (p === "/") { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); return r.end(readFileSync("index.html", "utf8").replace("<head>", "<head><script>" + ORN + "</script>")); } const b = readFileSync(KOK + p); r.writeHead(200, { "content-type": TUR[p.split(".").pop()] || "text/plain" }); r.end(b); } catch (e) { r.writeHead(404); r.end(); } }).listen(0); await new Promise(o => srv.on("listening", o));
const br = await pw.chromium.launch({ executablePath: process.env.CHROME_YOLU, args: ["--no-sandbox"] });
const c = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, serviceWorkers: "block", timezoneId: "Europe/Istanbul", locale: "tr-TR" });
await c.route(/^https:\/\//, r => r.fulfill({ status: 200, body: "", contentType: "text/css" }));
const p = await c.newPage(); await p.clock.setFixedTime(new Date("2026-12-28T12:00:00+03:00")); p.on("pageerror", e => console.log("HATA", String(e).slice(0, 200)));
await p.addInitScript(() => { localStorage.setItem("ake.tema", "light"); });
await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForTimeout(1500);
const LISTE = JSON.parse(readFileSync(new URL("./ortak-akis.json", import.meta.url), "utf8")), sade = m => m.replace(/\s*\n+\s*/g, " | ").replace(/ · /g, ", ").replace(/[−–]/g, "-").replace(/[ \t]+/g, " ");
const metin = () => p.evaluate(() => (document.querySelector("dialog[open]") || document.body).innerText).then(sade);
let kotu = 0;
for (const e of ["bugun", "plan", "yanlislar", "gelisim", "studyo", "deneme", "ayarlar", "soru", "cozum"]) {
  if (e === "soru") await p.evaluate(() => { const q = JSON.parse(JSON.stringify(BANK.concat(EKQ).find(x => x.id === "ornek-m1"))); startRun({ kind: "practice", title: "Test", mode: "study", qs: [q] }); });
  else if (e === "cozum") { await p.locator(".opt, [data-opt]").nth(1).click(); await p.getByRole("button", { name: "Cevapla" }).click(); }
  else await p.evaluate(x => { location.hash = x; }, e);
  await p.waitForTimeout(700); const m = await metin();
  for (const b of LISTE[e]) if (!m.includes(sade(b))) { kotu++; console.log("WEB'DE YOK |", e, "|", b); if (process.env.AYRINTI) console.log(m.slice(0, 1500)); }
}
console.log(kotu ? `${kotu} bilgi web'de bulunamadı` : "Web: ortak listenin tamamı görünüyor"); process.exit(kotu ? 1 : 0);
