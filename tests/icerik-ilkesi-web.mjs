// İçerik güvenlik ilkesi (CSP): _headers'taki GERÇEK satırla site gezilir; hiçbir ekran ihlal üretmez, dışarıya veri gönderme ve dış betik engellenir.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
const CSP = /Content-Security-Policy: (.*)/.exec(readFileSync("_headers", "utf8"))[1], TUR = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".json": "application/json" };
const srv = createServer((q, r) => { let y = decodeURIComponent(q.url.split("?")[0]); if (y.endsWith("/")) y += "index.html"; const d = path.join(process.cwd(), path.normalize(y)); r.setHeader("content-security-policy", CSP);
  if (y.startsWith("/api/") || !existsSync(d) || !statSync(d).isFile()) { r.statusCode = 404; r.setHeader("content-type", "application/json"); return r.end("{}"); } r.setHeader("content-type", TUR[path.extname(d)] || "application/octet-stream"); r.end(readFileSync(d)); });
await new Promise(r => srv.listen(0, "127.0.0.1", r)); const U = `http://127.0.0.1:${srv.address().port}/`;
const b = await chromium.launch(process.env.CHROME_YOLU ? { executablePath: process.env.CHROME_YOLU } : {}), c = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await c.newPage(), ihlal = [];
p.on("console", m => { if (/Content Security Policy/i.test(m.text())) ihlal.push(m.text().slice(0, 200)); });
await p.addInitScript(() => addEventListener("securitypolicyviolation", e => console.error("Content Security Policy " + e.violatedDirective + " " + e.blockedURI)));
await p.goto(U); await p.waitForTimeout(3500);   // açılış animasyonu da oynar
const yollar = await p.evaluate(() => Object.keys(ROUTES)); assert.ok(yollar.length > 25);
for (const y of yollar) { await p.evaluate(x => { location.hash = x; }, y); await p.waitForTimeout(60); }
for (const s of ["sss/", "gizlilik/", "hesap-silme/", "matematik-yks-sorulari/", "acilis/sinema/", "acilis/konseptler/4-esik-yasayan-bilgi-final/"]) if (existsSync(s + "index.html")) { await p.goto(U + s); await p.waitForTimeout(500); }
assert.deepEqual(ihlal, [], "ihlal: " + ihlal.join("\n"));
await p.goto(U); const s = await p.evaluate(async () => { const o = {}; o.fetch = await fetch("https://kotu.example/?v=1").then(() => "gitti", () => "engellendi"); o.img = await new Promise(r => { const i = new Image(); i.onload = () => r("gitti"); i.onerror = () => r("engellendi"); i.src = "https://kotu.example/a.png"; }); o.js = await new Promise(r => { const x = document.createElement("script"); x.onload = () => r("gitti"); x.onerror = () => r("engellendi"); x.src = "https://kotu.example/a.js"; document.head.append(x); }); return o; });
assert.deepEqual(s, { fetch: "engellendi", img: "engellendi", js: "engellendi" }); await p.waitForTimeout(100); assert.ok(ihlal.length >= 3, "engelleyen CSP olmalı, ağ hatası değil: " + ihlal.length);
await b.close(); srv.close(); console.log("icerik-ilkesi-web: GEÇTİ ·", yollar.length, "ekran");
