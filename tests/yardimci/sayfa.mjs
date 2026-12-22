// Küçük tarayıcı testleri için ortak kurulum: yerel sunucu + gerçek index.html + dış ağ kapalı + sentetik hesap yanıtı.
import { createRequire } from "module"; import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import { anahtarEnjekte } from "./web-sahte.mjs";
const require = createRequire(process.cwd() + "/"), pw = require("playwright"), KOK = process.env.KOK_YOLU || path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const TUR = { html: "text/html; charset=utf-8", js: "text/javascript", css: "text/css", webp: "image/webp", png: "image/png", svg: "image/svg+xml", webmanifest: "application/json" };
let gecen = 0, kalan = 0;
export const t = (ad, ok, ek = "") => { ok ? gecen++ : kalan++; console.log((ok ? "GEÇTİ " : "KALDI ") + ad + (ok ? "" : " · " + (typeof ek === "string" ? ek : JSON.stringify(ek)))); };
export const sonuc = () => { console.log(`\n${gecen} geçti, ${kalan} kaldı`); process.exit(kalan ? 1 : 0); };
let br, srv, URL0;
export async function sayfaAc(o = {}) {
  if (!srv) { srv = http.createServer((q, r) => { let y = decodeURIComponent(q.url.split("?")[0]); if (y.endsWith("/")) y += "index.html"; const f = path.join(KOK, y); if (!f.startsWith(KOK) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.statusCode = 404; return r.end("yok"); } r.setHeader("content-type", TUR[path.extname(f).slice(1)] || "application/octet-stream"); fs.createReadStream(f).pipe(r); });
    await new Promise(ok => srv.listen(0, "127.0.0.1", ok)); URL0 = "http://127.0.0.1:" + srv.address().port + "/"; br = await pw.chromium.launch({ executablePath: process.env.CHROME_YOLU || undefined, args: ["--no-sandbox"] }); }
  const c = await br.newContext({ viewport: { width: o.w || 1280, height: o.h || 900 }, serviceWorkers: "block", locale: "tr-TR", timezoneId: "Europe/Istanbul", reducedMotion: o.hareket || "reduce", contrast: o.kontrast || "no-preference", hasTouch: !!o.dokun });
  await c.addInitScript(ls => { for (const [k, v] of Object.entries(ls)) if (localStorage.getItem(k) === null) localStorage.setItem(k, v); }, o.lsTam || { "ake.intro": "1", "ake.intro3d": "1", "ake.acilis.goruldu": "1", ...(o.ls || {}) });
  const p = await c.newPage(), istek = [], hata = []; p.on("pageerror", e => { if (!/SecurityError/.test(String(e))) hata.push(e.message); }); await anahtarEnjekte(p); await c.route(/https?:\/\/(?!127)/, r => r.abort());
  const J = (g, s = 200) => ({ status: s, contentType: "application/json", body: JSON.stringify(g) }), kim = o.kim || "misafir", uc = { sinirsiz: false, limit: { soru: 20, deneme: 1 }, kalanSoru: 20, kalanDeneme: 1 };
  await p.route("**/api/**", r => { const y = new URL(r.request().url()).pathname.slice(5); istek.push(y);
    if (y === "hesap/ben") return r.fulfill(kim === "misafir" ? J({ error: "giris", ayar: { google: false, eposta: true } }, 401) : J({ kullanici: { id: "k1", eposta: "test@ornek.com", ad: "Test" }, paket: kim === "premium" ? { plan: "premium", bitis: "2099-01-01", kod: "T" } : null, kullanim: { mesaj: 0, guclu: 0 }, limit: { mesaj: 0, guclu: 0 }, ucretsiz: kim === "premium" ? { sinirsiz: true } : uc, ayar: { google: false, eposta: true } }));
    if (y === "hesap/kota") return r.fulfill(J(kim === "premium" ? { sinirsiz: true, verildi: 10 } : { ...uc, verildi: 10 })); if (y.startsWith("hesap/veri")) return r.fulfill(J({})); return r.fulfill(J({}, 404)); });
  await p.goto(URL0 + (o.yol || "#bugun")); await p.waitForFunction(() => typeof HESAP !== "undefined" && HESAP.hazir && typeof BANK !== "undefined" && BANK.some(q => q.a !== undefined), null, { timeout: 15000 }).catch(() => { }); await p.waitForTimeout(kim === "misafir" ? 250 : 700);
  return { p, c, istek, hata, URL0, kapat: async () => { await br.close(); srv.close(); } };
}
