// "Sıradaki adım" sırası, web tarafı (sira-akisi.json): site gerçek index.html ile açılır, örnek öğrencinin günü adım adım ilerletilir.
// node tasarim-2.2/onizleme/sira-web.mjs   (CHROME_YOLU gerekebilir). Sunucuya ve gerçek veriye gitmez. Uygulama tarafı: mobile/test/avlu_sira_test.dart
import { createRequire } from "module"; import http from "node:http"; import { readFileSync } from "node:fs";
const require = createRequire(process.cwd() + "/"), pw = require("playwright"), KOK = process.cwd(), ORN = readFileSync(new URL("./ornek.js", import.meta.url), "utf8"), L = JSON.parse(readFileSync(new URL("./sira-akisi.json", import.meta.url), "utf8"));
const TUR = { webp: "image/webp", svg: "image/svg+xml", woff2: "font/woff2", js: "text/javascript", json: "application/json" };
const srv = http.createServer((q, r) => { const p = q.url.split("?")[0]; try { if (p === "/") { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); return r.end(readFileSync("index.html", "utf8").replace("<head>", "<head><script>" + ORN + "</script>")); } const b = readFileSync(KOK + p); r.writeHead(200, { "content-type": TUR[p.split(".").pop()] || "text/plain" }); r.end(b); } catch (e) { r.writeHead(404); r.end(); } }).listen(0); await new Promise(o => srv.on("listening", o));
const br = await pw.chromium.launch({ executablePath: process.env.CHROME_YOLU, args: ["--no-sandbox"] });
const c = await br.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", timezoneId: "Europe/Istanbul", locale: "tr-TR" });
await c.route(/^https:\/\//, r => r.fulfill({ status: 200, body: "", contentType: "text/css" }));
const p = await c.newPage(); await p.clock.setFixedTime(new Date("2026-12-28T12:00:00+03:00"));
await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForTimeout(1500); await p.evaluate(() => { location.hash = "bugun"; }); await p.waitForTimeout(600);
let kotu = 0; const bak = (ad, b, g) => { const ok = JSON.stringify(b) === JSON.stringify(g); if (!ok) kotu++; console.log(ok ? "GEÇTİ" : "KALDI", "|", ad, "|", JSON.stringify(g), ok ? "" : "beklenen " + JSON.stringify(b)); };
bak("sorusu olmayan konular", L.sorusuz, await p.evaluate(() => JSON.parse(LS.get("ake.gp")).w.filter(x => !poolOf(x.s, { topic: x.t }).length && !gensOf(x.s, x.t).length).map(x => x.s + "|" + x.t)));
for (const a of L.adimlar) {
  await p.evaluate(a => { const d = S.daily[dayKey()]; d.q = a.q; d.tp = Object.fromEntries(a.biten.map(k => [k, 10])); if (a.tekrar) tekrarBekleyen().forEach(([, m]) => { m.ok = 1; m.dk = "2026-12-31"; }); render(); }, a);
  await p.waitForTimeout(200);
  const g = await p.evaluate(() => ({ alt: document.querySelector(".rota-odak .hedef-alt").innerText.trim(), satir: [...document.querySelectorAll(".today .gtask")].map(x => [x.querySelector(".t").innerText, (x.querySelector(".g-durum") || x.querySelector("button")).innerText]) }));
  bak(a.ad + " · kart", a.sirada === null ? "Bugünkü adımlar bitti" : a.sirada === "hedef" ? "Sırada karışık test" : "Sırada " + a.sirada, g.alt); bak(a.ad + " · liste", a.satir, g.satir);
}
console.log(kotu ? `${kotu} fark` : "Web: sıra listedekiyle aynı"); process.exit(kotu ? 1 : 0);
