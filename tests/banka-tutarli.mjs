// Soru bankası: sayaç, listelenen satır ve "çöz" düğmesi AYNI sayıyı söylemeli. Eskiden "928 soru" yazıp "Bu soruları sırayla çöz" yalnız 40 soru açıyordu.
// Gerçek Chromium + gerçek index.html + SENTETİK arka uç.
import { createRequire } from "module"; import http from "node:http"; import { readFileSync } from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const require = createRequire(process.cwd() + "/"); const pw = require("playwright");
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), INDEX = readFileSync(KOK + "/index.html"), SOR = readFileSync(KOK + "/sorular/ake-mat-200.json");
let g = 0, k = 0; const t = (ad, ok, ek = "") => { ok ? g++ : k++; console.log(ok ? "GEÇTİ " : "KALDI ", ad, ok ? "" : ek); };
const srv = http.createServer((q, r) => { q.resume(); q.on("end", () => { const p = q.url.split("?")[0], J = (c, o) => { r.writeHead(c, { "content-type": "application/json" }); r.end(JSON.stringify(o)); };
  if (p === "/") { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); return r.end(INDEX); } if (p === "/sorular/liste.json") return J(200, ["ake-mat-200.json"]);
  if (p === "/sorular/ake-mat-200.json") { r.writeHead(200, { "content-type": "application/json" }); return r.end(SOR); } if (p === "/api/hesap/ben") return J(401, { error: "giris", ayar: {} });
  if (p.startsWith("/api/")) return J(200, { sorular: [] }); r.writeHead(404); r.end(); }); }).listen(0);
const br = await pw.chromium.launch({ executablePath: process.env.CHROME_YOLU || undefined, args: ["--no-sandbox"] });
const c = await br.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" }); const p = await c.newPage(); const hat = []; p.on("pageerror", e => hat.push(String(e)));
await p.addInitScript(() => { localStorage.setItem("ake.intro", "1"); localStorage.setItem("ake.intro3d", "1"); localStorage.setItem("ake.ob", "1"); });
await p.goto(`http://127.0.0.1:${srv.address().port}/#banka`); await p.waitForFunction(() => document.getElementById("bankCount"), null, { timeout: 15000 });
await p.evaluate(() => { window.__cfg = null; startRun = c => { window.__cfg = c; }; });   /* misafirde giriş kapısı açılmasın: açılacak soru kümesini yakalıyoruz */
const oku = () => p.evaluate(() => ({ sayac: document.getElementById("bankCount").textContent, dugme: document.getElementById("bankAllBtn") ? document.getElementById("bankAllBtn").textContent.trim() : null, dis: document.getElementById("bankAllBtn") ? document.getElementById("bankAllBtn").disabled : null, n: bankFiltered().length, satir: document.querySelectorAll("#bankList .li").length }));
const a = await oku();
t("tüm banka: sayaç gerçek filtre sayısını verir", a.sayac.startsWith(a.n + " soru"), JSON.stringify(a));
t("tüm banka (>40): düğme yalnız ilk 40'ı açacağını söyler", a.n > 40 && /İlk 40/.test(a.dugme || ""), JSON.stringify(a));
await p.click("#bankAllBtn"); await p.waitForTimeout(400);
t("tüm banka: düğme tam olarak 40 soru açar (söylediği sayı)", await p.evaluate(() => window.__cfg && window.__cfg.qs.length) === 40);
await p.evaluate(() => { window.__cfg = null; });
await p.fill("[data-i=bankQ]", "Ardışık"); await p.waitForTimeout(500);
const b = await oku();
t("dar filtre: sayaç = filtre sayısı = listelenen satır (≤40)", b.n > 0 && b.n <= 40 && new RegExp("(^|\\s)"+b.n+" soru").test(b.sayac) && b.satir === b.n, JSON.stringify(b));
t("dar filtre: düğme 'Bu soruları sırayla çöz' ve hepsini açar", /Bu soruları sırayla çöz/.test(b.dugme || "") && !b.dis, JSON.stringify(b));
await p.click("#bankAllBtn"); await p.waitForTimeout(400);
t("dar filtre: düğme filtredeki TÜM soruları açar", await p.evaluate(() => window.__cfg && window.__cfg.qs.length) === b.n);
await p.fill("[data-i=bankQ]", "zzzzyokboylebirsey"); await p.waitForTimeout(500);
const d = await oku();
t("sonuçsuz filtre: sayaç 0, düğme pasif", d.n === 0 && /(^|\s)0 soru/.test(d.sayac) && d.dis === true, JSON.stringify(d));
t("sayfa hatası yok", hat.length === 0, hat.join("|"));
await br.close(); srv.close(); console.log(`\n${g} geçti, ${k} kaldı`); process.exit(k ? 1 : 0);
