// Tasarım turu D: ekran görüntüsü (Chromium, gerçek index.html, SENTETİK arka uç; gerçek cihaz/hesap DEĞİL).
// Çalıştırma: CHROME_YOLU=/usr/bin/google-chrome OUT=docs/gorsel-d/once [INDEX_YOLU=...] node tests/gorsel-d-ekran.mjs
import { createRequire } from "module"; import http from "node:http"; import { readFileSync, mkdirSync } from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const require = createRequire(process.cwd() + "/"); const pw = require("playwright");
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), INDEX = readFileSync(process.env.INDEX_YOLU || KOK + "/index.html"), OUT = process.env.OUT || "/tmp/gorsel-d"; mkdirSync(OUT, { recursive: true });
const SORULAR = JSON.parse(readFileSync(KOK + "/sorular/ake-mat-200.json", "utf8"));
const srv = http.createServer((q, r) => { q.resume(); q.on("end", () => { const p = q.url.split("?")[0], J = (k, o) => { r.writeHead(k, { "content-type": "application/json" }); r.end(JSON.stringify(o)); };
  if (p === "/") { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); return r.end(INDEX); }
  if (p === "/sorular/liste.json") return J(200, ["ake-mat-200.json"]); if (p === "/sorular/ake-mat-200.json") return J(200, SORULAR);
  if (p === "/api/hesap/ben") return J(401, { error: "giris", ayar: { google: false, eposta: true } });
  if (p.startsWith("/api/")) return J(200, { sorular: [] }); r.writeHead(404); r.end(); }); }).listen(0);
const PORT = srv.address().port;
const br = await pw.chromium.launch({ executablePath: process.env.CHROME_YOLU || undefined, args: ["--no-sandbox"] });
const VP = [["320", 320, 640], ["390", 390, 844], ["820", 820, 1180], ["1440", 1440, 900]];
const EKR = (process.env.EKRANLAR || "onboarding,ana,studyo,banka,premium,ayarlar").split(",");
for (const [vad, w, h] of VP) for (const tema of (vad === "390" ? ["light", "dark"] : ["light"])) {
  for (const ek of EKR) {
    const c = await br.newContext({ viewport: { width: w, height: h }, serviceWorkers: "block", reducedMotion: "reduce" });
    await c.route(/https:\/\/(fonts\.|static\.cloudflare).*/, r => r.fulfill({ status: 200, body: "", contentType: "text/css" }));
    const p = await c.newPage(); const hat = []; p.on("pageerror", e => hat.push(String(e)));
    await p.addInitScript(([tema, ek]) => { localStorage.setItem("ake.intro", "1"); localStorage.setItem("ake.intro3d", "1"); localStorage.setItem("ake.tema", tema); if (ek !== "onboarding") { localStorage.setItem("ake.ob", "1"); } }, [tema, ek]);
    await p.goto(`http://127.0.0.1:${PORT}/#${ek === "onboarding" ? "bugun" : ek === "ana" ? "bugun" : ek}`); await p.waitForTimeout(1800);
    await p.screenshot({ path: `${OUT}/${ek}-${vad}${tema === "dark" ? "-dark" : ""}.png`, fullPage: true });
    if (hat.length) console.log("SAYFA HATASI", ek, vad, hat[0].slice(0, 120));
    await c.close();
  }
}
await br.close(); srv.close(); console.log("tamam →", OUT);
