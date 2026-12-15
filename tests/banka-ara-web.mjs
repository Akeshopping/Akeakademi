// Soru ara (banka) tasarımı (web): arama alanı simgeli, temizle düğmesi, örnek çipleri, taşma yok, dokunma hedefi, hareket azaltma.
// Gerçek Chromium + gerçek index.html + SENTETİK arka uç (misafir). Gerçek cihaz/hesap DEĞİL; Android tablet/iPad kanıtı yerine geçmez.
// Gerçek Chromium + gerçek index.html + SENTETİK arka uç (misafir). Gerçek cihaz/hesap DEĞİL.
import { createRequire } from "module"; import http from "node:http"; import { readFileSync } from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const require = createRequire(process.cwd() + "/"); const pw = require("playwright");
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), INDEX = readFileSync(process.env.INDEX_YOLU || KOK + "/index.html");
const srv = http.createServer((q, r) => { q.resume(); q.on("end", () => {
  const p = q.url.split("?")[0], J = (k, o) => { r.writeHead(k, { "content-type": "application/json" }); r.end(JSON.stringify(o)); };
  if (p === "/") { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); return r.end(INDEX); }
  if (p === "/sorular/liste.json") return J(200, []);
  if (p === "/api/hesap/ben") return J(401, { error: "giris", ayar: { google: false, eposta: true } });
  if (p.startsWith("/api/")) return J(200, { sorular: [] });
  r.writeHead(404); r.end(); }); }).listen(0);
const PORT = srv.address().port;
const br = await pw.chromium.launch({ executablePath: process.env.CHROME_YOLU || undefined, args: ["--no-sandbox"] });
let kalan = 0; const ok = (c, m) => { console.log((c ? "ok   " : "KALDI ") + m); if (!c) kalan = 1; };
async function sayfa(opts = {}, kur) {
  const c = await br.newContext({ viewport: { width: opts.w || 390, height: opts.h || 844 }, serviceWorkers: "block", reducedMotion: opts.hareket || "no-preference" });
  await c.route(/https:\/\/(fonts\.|static\.cloudflare).*/, r => r.fulfill({ status: 200, body: "", contentType: "text/css" }));
  const p = await c.newPage(); const hatalar = []; p.on("pageerror", e => hatalar.push(String(e)));
  await p.addInitScript((guc) => { if (guc) Object.defineProperty(navigator, "hardwareConcurrency", { get: () => 8 }); localStorage.setItem("ake.intro", "1"); localStorage.setItem("ake.intro3d", "1"); localStorage.setItem("ake.acilis", "yok"); }, !!opts.guc);
  await p.goto(`http://127.0.0.1:${PORT}/#banka`); await p.waitForTimeout(1500);
  if (kur) await kur(p);
  return { c, p, hatalar };
}
for (const w of [320, 390, 820, 1280]) {
  const { c, p, hatalar } = await sayfa({ w, h: w > 800 ? 900 : 844 });
  const g = () => p.evaluate(() => ({ n: document.getElementById("bankCount").textContent, q: document.getElementById("bankQin").value, xGizli: document.getElementById("bankQx").hidden, tasma: document.documentElement.scrollWidth > innerWidth + 1,
    chip: [...document.querySelectorAll(".bk-c")].map(e => Math.round(e.getBoundingClientRect().height)), girdi: Math.round(document.getElementById("bankQin").getBoundingClientRect().height), x: Math.round(document.getElementById("bankQx").getBoundingClientRect().width) }));
  const a = await g();
  ok(a.q === "" && a.xGizli, `${w}px: boş aramada temizle düğmesi gizli`);
  ok(!a.tasma, `${w}px: yatay taşma yok`);
  ok(a.chip.length === 5 && a.chip.every(h => h >= 36) && a.girdi >= 44, `${w}px: çip ≥36px, girdi ≥44px (${a.chip.join("/")}, ${a.girdi})`);
  const once = parseInt(a.n);
  await p.click('.bk-c[data-q="asal"]'); await p.waitForTimeout(150);
  const b = await g();
  ok(b.q === "asal" && !b.xGizli, `${w}px: örnek çipi aramayı doldurur ve temizle düğmesi görünür`);
  ok(parseInt(b.n) <= once, `${w}px: sonuç sayısı güncellendi (${once} → ${parseInt(b.n)})`);
  ok(!b.tasma, `${w}px: arama sonrası taşma yok`);
  await p.click("#bankQx"); await p.waitForTimeout(150);
  const d = await g();
  ok(d.q === "" && d.xGizli && parseInt(d.n) === once, `${w}px: temizle aramayı sıfırlar (sayı ${once} geri geldi)`);
  await p.keyboard.type("mol"); await p.waitForTimeout(100);
  ok((await g()).q === "mol", `${w}px: yazarak arama çalışır`);
  ok(hatalar.length === 0, `${w}px: sayfa hatası yok ${hatalar[0] || ""}`);
  await c.close();
}
await br.close(); srv.close(); process.exit(kalan);
