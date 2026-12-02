// Web'de (Claude paneli dışında) soru bildirimi sunucuya iletilmeli (gerçek tarayıcı, gerçek index.html, SENTETİK arka uç).
// Çalıştırma: node tests/soru-bildirim-web.mjs   (Playwright + chromium gerekir; CHROME_YOLU ile tarayıcı yolu verilebilir)
import { createRequire } from "module"; import http from "node:http"; import { readFileSync } from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const require = createRequire(process.cwd() + "/"); const pw = require("playwright");
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), INDEX = readFileSync(KOK + "/index.html");
let gecen = 0, kalan = 0; const t = (ad, ok, ek = "") => { ok ? gecen++ : kalan++; console.log(ok ? "GEÇTİ " : "KALDI ", ad, ok ? "" : ek); };
const gelen = []; let gbDurum = 200;
const srv = http.createServer((q, r) => { let g = ""; q.on("data", c => g += c); q.on("end", () => {
  const p = q.url.split("?")[0], J = (k, o) => { r.writeHead(k, { "content-type": "application/json" }); r.end(JSON.stringify(o)); };
  if (p === "/" ) { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); return r.end(INDEX); }
  if (p === "/api/geribildirim") { gelen.push(JSON.parse(g)); return gbDurum === 200 ? J(200, { ok: true }) : J(502, { error: "gonderilemedi" }); }
  if (p === "/api/hesap/ben") return J(401, { error: "giris", ayar: { google: false, eposta: true } });
  if (p.startsWith("/api/")) return J(200, { sorular: [], s: 0 });
  r.writeHead(404); r.end(); }); }).listen(0);
const PORT = srv.address().port;
const br = await pw.chromium.launch({ executablePath: process.env.CHROME_YOLU || undefined, args: ["--no-sandbox"] });
const c = await br.newContext({ viewport: { width: 1280, height: 900 } });
await c.route(/https:\/\/(fonts\.|static\.cloudflare).*/, r => r.fulfill({ status: 200, body: "", contentType: "text/css" }));
const sf = await c.newPage(); const hatalar = []; sf.on("pageerror", e => hatalar.push(String(e)));
await sf.addInitScript(() => { localStorage.setItem("ake.intro", "1"); localStorage.setItem("ake.intro3d", "1"); });
await sf.goto(`http://127.0.0.1:${PORT}/`); await sf.waitForTimeout(1500);
const bildir = async (not) => sf.evaluate(async not => {
  const q = allQ().find(x => x.s === "mat"); startRun({ kind: "practice", title: "T", qs: [q], mode: "study", force: true, canli: true });
  await new Promise(r => setTimeout(r, 300)); ACT.reportAsk(); await new Promise(r => setTimeout(r, 200));
  document.getElementById("rnote").value = not; await ACT.reportSend(); await new Promise(r => setTimeout(r, 300));
  return { id: q.id, toast: UI.toast, yerel: !!S.reports[q.id] }; }, not);
const a = await bildir("anahtar yanlış görünüyor");
t("1 bildirim geri bildirim ucuna gitti (tur=soru)", gelen.length === 1 && gelen[0].tur === "soru", JSON.stringify(gelen));
t("2 iletide soru kimliği, neden ve not var", gelen[0] && gelen[0].mesaj.includes(a.id) && gelen[0].mesaj.includes("Cevap anahtarı yanlış") && gelen[0].mesaj.includes("anahtar yanlış görünüyor"), gelen[0] && gelen[0].mesaj);
t("3 başarılıysa 'iletildi' denir ve soru yerelde gizlenir", /iletildi/.test(a.toast || "") && a.yerel, JSON.stringify(a));
gbDurum = 502; gelen.length = 0;
const b2 = await sf.evaluate(async () => { const q = allQ().filter(x => x.s === "mat")[1]; startRun({ kind: "practice", title: "T", qs: [q], mode: "study", canli: true, force: true }); await new Promise(r => setTimeout(r, 300)); ACT.reportAsk(); await new Promise(r => setTimeout(r, 200)); await ACT.reportSend(); await new Promise(r => setTimeout(r, 300)); return { toast: UI.toast, yerel: !!S.reports[q.id] }; });
t("4 sunucu hata verirse dürüst ileti: 'bu cihaza kaydedildi' (iletildi denmez)", /cihaza kaydedildi/.test(b2.toast || "") && !/iletildi/.test(b2.toast || "") && b2.yerel, JSON.stringify(b2));
t("5 sayfa hatası yok", hatalar.length === 0, hatalar.join(" | "));
await br.close(); srv.close(); console.log(`\n${gecen} geçti, ${kalan} kaldı`); process.exit(kalan ? 1 : 0);
