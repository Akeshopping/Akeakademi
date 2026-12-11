// 320 px'te aralıklı yatay taşma koruması: belirme animasyonu (3B dönüşüm) sırasında uzun kartlar kaydırma genişliğini artırmaz.
// Kare kare örnekleme; 2× yazı + az çekirdek (hafif efekt) + 1×/2× piksel oranı + rota geçişleri. Gerçek Chromium; gerçek cihaz DEĞİL.
import { createRequire } from "module"; import http from "node:http"; import { readFileSync } from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const require = createRequire(process.cwd() + "/"); const pw = require("playwright");
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), INDEX = readFileSync(process.env.INDEX_YOLU || KOK + "/index.html");
const srv = http.createServer((q, r) => { q.resume(); q.on("end", () => { const p = q.url.split("?")[0]; if (p === "/") { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); return r.end(INDEX); }
  if (p === "/sorular/liste.json") { r.writeHead(200, { "content-type": "application/json" }); return r.end("[]"); } if (p === "/api/hesap/ben") { r.writeHead(401, { "content-type": "application/json" }); return r.end('{"error":"giris"}'); }
  if (p.startsWith("/api/")) { r.writeHead(200, { "content-type": "application/json" }); return r.end('{"sorular":[]}'); } r.writeHead(404); r.end(); }); }).listen(0);
const PORT = srv.address().port;
const br = await pw.chromium.launch({ executablePath: process.env.CHROME_YOLU || undefined, args: ["--no-sandbox"] });
let kalan = 0; const ok = (c, m) => { console.log((c ? "ok   " : "KALDI ") + m); if (!c) kalan = 1; };
for (const dpr of [1, 2]) for (const yz of ["n", "xl"]) {
  const c = await br.newContext({ viewport: { width: 320, height: 640 }, deviceScaleFactor: dpr, isMobile: true, hasTouch: true, serviceWorkers: "block" });
  await c.route(/https:\/\/(fonts\.|static\.cloudflare).*/, r => r.fulfill({ status: 200, body: "", contentType: "text/css" }));
  await c.addInitScript((yz) => { Object.defineProperty(navigator, "hardwareConcurrency", { get: () => 2 }); localStorage.setItem("ake.intro", "1"); localStorage.setItem("ake.intro3d", "1"); localStorage.setItem("ake.acilis", "yok"); localStorage.setItem("ake.yazi", yz);
    window.__t = []; const f = () => { const W = document.documentElement.clientWidth, d = document.documentElement.scrollWidth - W; if (d > 0) window.__t.push(d); requestAnimationFrame(f); }; requestAnimationFrame(f); }, yz);
  const p = await c.newPage(); await p.goto(`http://127.0.0.1:${PORT}/#bugun`, { waitUntil: "commit" });
  for (const h of ["#ayarlar", "#plan", "#studyo", "#bugun"]) { await p.waitForTimeout(300); await p.evaluate(h => { location.hash = h; }, h); await p.waitForTimeout(1300); }
  const t = await p.evaluate(() => window.__t); ok(t.length === 0, `dpr=${dpr} yazı=${yz}: hiçbir karede yatay taşma yok (${t.length} kare, en çok ${Math.max(0, ...t)} px)`);
  await c.close();
}
await br.close(); srv.close(); process.exit(kalan);
