// Üst çubuktaki kalan-gün rozeti: ekran okuyucu adı + dar ekranda görünür "gün" ve taşma yok. Gerçek Chromium, gerçek index.html, sentetik arka uç.
import { createRequire } from "module"; import http from "node:http"; import { readFileSync } from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const require = createRequire(process.cwd() + "/"); const pw = require("playwright");
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), INDEX = readFileSync(KOK + "/index.html");
let g = 0, k = 0; const t = (ad, ok, ek = "") => { ok ? g++ : k++; console.log(ok ? "GEÇTİ " : "KALDI ", ad, ok ? "" : ek); };
const srv = http.createServer((q, r) => { q.resume(); q.on("end", () => { const p = q.url.split("?")[0], J = (c, o) => { r.writeHead(c, { "content-type": "application/json" }); r.end(JSON.stringify(o)); };
  if (p === "/") { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); return r.end(INDEX); }
  if (p === "/sorular/liste.json") return J(200, []); if (p === "/api/hesap/ben") return J(401, { error: "giris", ayar: { google: false, eposta: true } });
  if (p.startsWith("/api/")) return J(200, {}); r.writeHead(404); r.end(); }); }).listen(0);
const br = await pw.chromium.launch({ executablePath: process.env.CHROME_YOLU || undefined, args: ["--no-sandbox"] });
for (const w of [320, 390, 820]) {
  const c = await br.newContext({ viewport: { width: w, height: 700 }, serviceWorkers: "block", reducedMotion: "reduce" });
  await c.route(/https:\/\/(fonts\.|static\.cloudflare).*/, r => r.fulfill({ status: 200, body: "", contentType: "text/css" }));
  const p = await c.newPage(); await p.addInitScript(() => { localStorage.setItem("ake.intro", "1"); localStorage.setItem("ake.intro3d", "1"); });
  await p.goto(`http://127.0.0.1:${srv.address().port}/#bugun`); await p.waitForTimeout(1500);
  const d = await p.evaluate(() => { const e = document.querySelector(".chip-cd"), r = e.getBoundingClientRect(); const gor = [...e.children].filter(x => getComputedStyle(x).display !== "none").map(x => x.textContent.trim()).join(" ");
    return { ad: e.getAttribute("aria-label") || "", rol: e.getAttribute("role") || "", gorunen: gor, sag: Math.round(r.right), tasma: document.documentElement.scrollWidth - innerWidth }; });
  t(`${w}px: rozetin erişilebilir adı yıl + kalan gün söyler`, /YKS 2027.*\d+ gün kaldı/.test(d.ad) && d.rol === "img", JSON.stringify(d));
  t(`${w}px: görünen metin sayıyı birimiyle verir ("194 gün")`, /^\d+ gün/.test(d.gorunen), d.gorunen);
  t(`${w}px: yatay taşma yok, rozet ekran içinde`, d.tasma <= 0 && d.sag <= w, JSON.stringify(d));
  await c.close();
}
await br.close(); srv.close(); console.log(`\n${g} geçti, ${k} kaldı`); process.exit(k ? 1 : 0);
