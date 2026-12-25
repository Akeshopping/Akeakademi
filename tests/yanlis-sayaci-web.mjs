// İki ayrı tarayıcı (iki cihaz) · GERÇEK index.html + GERÇEK hesap sunucusu kodu (node:sqlite, bellekte). Aynı soru iki cihazda aynı anda yanlış yapılır.
// Çalıştırma: CHROME_YOLU=... node --import ./tests/yardim/izinli-onyukle.mjs tests/yanlis-sayaci-web.mjs
import { createRequire } from "module"; import http from "node:http"; import { readFileSync, existsSync, statSync } from "node:fs"; import path from "node:path";
import { bankaCikar } from "../fabrika/web-banka-uret.mjs"; import { kur } from "./yardim/soru-v2.mjs"; import { onRequest as hesap } from "../functions/api/hesap/[[yol]].js";
const pw = createRequire(process.cwd() + "/")("playwright"), KOK = process.cwd(), T = await kur(); await T.hazirla();
let gecen = 0, kalan = 0; const t = (ad, ok, ek = "") => { ok ? gecen++ : kalan++; console.log((ok ? "GEÇTİ " : "KALDI ") + ad + (ok ? "" : " · " + JSON.stringify(ek))); };
const IZINLI = JSON.stringify({ sorular: [], izinli: bankaCikar().map(q => q.id) });
let kopar = 0;   // bu kadar PUT mistakes yanıtı sunucuda işlendikten sonra kaybolur
const srv = http.createServer((q, r) => { const g = []; q.on("data", x => g.push(x)); q.on("end", async () => {
  const u = new URL(q.url, "http://127.0.0.1:" + srv.address().port);
  if (u.pathname.startsWith("/api/hesap/")) {
    const y = await hesap({ request: new Request(u, { method: q.method, headers: q.headers, body: ["GET", "HEAD"].includes(q.method) ? undefined : Buffer.concat(g) }), env: T.env, params: { yol: u.pathname.slice(11).split("/") } });
    if (kopar > 0 && q.method === "PUT" && u.pathname.endsWith("/mistakes") && y.status === 200) { kopar--; return q.socket.destroy(); }
    r.writeHead(y.status, { "content-type": "application/json" }); return r.end(await y.text());
  }
  if (u.pathname.startsWith("/api/")) { r.writeHead(200, { "content-type": "application/json" }); return r.end(IZINLI); }
  const f = path.join(KOK, u.pathname === "/" ? "index.html" : decodeURIComponent(u.pathname)); if (!f.startsWith(KOK) || !existsSync(f) || statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { "content-type": f.endsWith(".html") ? "text/html; charset=utf-8" : f.endsWith(".js") ? "text/javascript" : "application/octet-stream" }); r.end(readFileSync(f));
}); }); await new Promise(o => srv.listen(0, "127.0.0.1", o));
const URL0 = `http://127.0.0.1:${srv.address().port}/`, br = await pw.chromium.launch({ executablePath: process.env.CHROME_YOLU || undefined, args: ["--no-sandbox"] }), k = await T.giris("iki-cihaz@ornek.com"), hata = [];
const cihaz = async () => { const c = await br.newContext({ serviceWorkers: "block", locale: "tr-TR", timezoneId: "Europe/Istanbul", reducedMotion: "reduce" });
  const [ad, ...d] = k.cookie.split(";")[0].split("="); await c.addCookies([{ name: ad, value: d.join("="), url: URL0 }]); await c.route(/https?:\/\/(?!127)/, r => r.abort());
  await c.addInitScript(() => { for (const x of ["ake.intro", "ake.intro3d", "ake.acilis.goruldu"]) localStorage.setItem(x, "1"); });
  const p = await c.newPage(); p.on("pageerror", e => hata.push(e.message)); await p.goto(URL0); await p.waitForFunction(() => typeof HESAP !== "undefined" && HESAP.hazir && HESAP.user && S.sv && cloud.state === "cloud", null, { timeout: 20000 }).catch(() => { }); return p; };
const A = await cihaz(), B = await cihaz(), id = await A.evaluate(() => BANK[0].id);
const yanlis = (p, sec) => p.evaluate(([id, sec]) => { const q = Object.assign({}, BANK.find(x => x.id === id), { a: 1, x: "ç" }); record(q, 0, sec, "t"); }, [id, sec]);
const kayit = () => { const r = T.DB.db.prepare("SELECT json FROM veri WHERE kid = ? AND alan = 'mistakes'").get(k.kid); return r ? JSON.parse(r.json).mistakes[id] : null; };
const bekle = async n => { for (let i = 0; i < 150; i++) { const m = kayit(); if (m && m.n >= n) break; await A.waitForTimeout(100); } await A.waitForTimeout(1500); return (kayit() || {}).n; };
t("iki cihaz da aynı hesapta", await A.evaluate(() => HESAP.user.id) === await B.evaluate(() => HESAP.user.id));
await Promise.all([yanlis(A, 0), yanlis(B, 2)]); t("ilk kez, aynı anda iki cihazda yanlış: hesapta 2", await bekle(2) === 2, kayit());
await Promise.all([yanlis(A, 3), yanlis(B, 4)]); t("yeniden aynı anda: hesapta 4", await bekle(4) === 4, kayit());
kopar = 1; await yanlis(A, 0); await A.waitForTimeout(3000); await yanlis(B, 0); await A.evaluate(() => touch("mistakes")); t("yanıt kopar ve yeniden denenir: tek yanlış bir kez sayılır, hesapta 6", await bekle(6) === 6, kayit());
await Promise.all([A.reload(), B.reload()]); const son = async p => { await p.waitForFunction(() => typeof HESAP !== "undefined" && HESAP.hazir && HESAP.user, null, { timeout: 20000 }); await p.waitForTimeout(1500); return p.evaluate(id => S.mistakes[id] && S.mistakes[id].n, id); };
t("yenileyince iki cihazda da 6", (await son(A)) === 6 && (await son(B)) === 6); t("kopan yanıt gerçekten yaşandı", kopar === 0); t("sayfa hatası yok", !hata.length, hata);
await br.close(); srv.close(); console.log(`\n${gecen} geçti, ${kalan} kaldı`); process.exit(kalan ? 1 : 0);
