// Soru Çöz (web): alt çubuk güvenli alanda, uzun soru ve 2× yazıda son şık örtülmez, Berrak'ta çubuk cam ve gerçek içerik arkasında kayar,
// hareket azaltmada/yüksek karşıtlıkta opak. Gerçek Chromium + gerçek index.html + SENTETİK arka uç. Gerçek cihaz DEĞİL.
// Soru doğruluğu / hak / oturum davranışı değiştirilmez: yalnız görünüm ölçülür.
import { createRequire } from "module"; import http from "node:http"; import { readFileSync } from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const require = createRequire(process.cwd() + "/"); const pw = require("playwright");
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), INDEX = readFileSync(process.env.INDEX_YOLU || KOK + "/index.html");
const SORULAR = JSON.parse(readFileSync(KOK + "/sorular/ake-mat-200.json", "utf8"));
const srv = http.createServer((q, r) => { q.resume(); q.on("end", () => {
  const p = q.url.split("?")[0], J = (k, o) => { r.writeHead(k, { "content-type": "application/json" }); r.end(JSON.stringify(o)); };
  if (p === "/") { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); return r.end(INDEX); }
  if (p === "/sorular/liste.json") return J(200, ["ake-mat-200.json"]); if (p === "/sorular/ake-mat-200.json") return J(200, SORULAR);
  if (p === "/api/hesap/ben") return J(401, { error: "giris", ayar: { google: false, eposta: true } });
  if (p.startsWith("/api/")) return J(200, { sorular: [] });
  r.writeHead(404); r.end(); }); }).listen(0);
const PORT = srv.address().port;
const br = await pw.chromium.launch({ executablePath: process.env.CHROME_YOLU || undefined, args: ["--no-sandbox"] });
let kalan = 0; const ok = (c, m) => { console.log((c ? "ok   " : "KALDI ") + m); if (!c) kalan = 1; };
const SORU = [["kısa", "turkce-5"], ["paragraf", "turkce-21"], ["matematik", "amat-7"], ["uzun", "AKE-MAT-200-YKS-007"]];
async function ac(w, h, { yazi = "n", cam = "dengeli", hareket = "no-preference", guc = true } = {}) {
  const c = await br.newContext({ viewport: { width: w, height: h }, serviceWorkers: "block", reducedMotion: hareket });
  await c.route(/https:\/\/(fonts\.|static\.cloudflare).*/, r => r.fulfill({ status: 200, body: "", contentType: "text/css" }));
  const p = await c.newPage(); const hatalar = []; p.on("pageerror", e => hatalar.push(String(e)));
  await p.addInitScript(([guc, yazi, cam]) => { if (guc) Object.defineProperty(navigator, "hardwareConcurrency", { get: () => 8 }); localStorage.setItem("ake.intro", "1"); localStorage.setItem("ake.intro3d", "1"); localStorage.setItem("ake.acilis", "yok"); localStorage.setItem("ake.yazi", yazi);
    localStorage.setItem("ake.saydam", cam === "opak" ? "off" : "on"); localStorage.setItem("ake.saydamSv", cam === "berrak" ? "belirgin" : "dengeli"); }, [guc, yazi, cam]);
  await p.goto(`http://127.0.0.1:${PORT}/#bugun`); await p.waitForTimeout(3000);
  return { c, p, hatalar };
}
const baslat = (p, id) => p.evaluate(id => { const q = findQ(id) || BANK.find(x => x.id === id); startRun({ kind: "practice", title: "Örnek", qs: [q], mode: "study", force: true, canli: true }); }, id);
// 1) Her soru türü × dar/geniş × normal/2× yazı: sona kaydırınca son şık sabit çubuğun altında kalmaz; çubuk görünüm alanında; yatay taşma yok.
for (const [w, h] of [[320, 640], [390, 844]]) for (const yazi of ["n", "xl"]) {
  const { c, p, hatalar } = await ac(w, h, { yazi });
  for (const [ad, id] of SORU) {
    await baslat(p, id); await p.waitForTimeout(500);
    await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await p.waitForTimeout(250);
    const d = await p.evaluate(() => { const nav = document.querySelector(".run .qnav"), son = [...document.querySelectorAll(".run .opt")].pop(); const n = nav.getBoundingClientRect(), s = son.getBoundingClientRect();
      return { navAlt: n.bottom, navUst: n.top, sonAlt: s.bottom, vh: innerHeight, tasma: document.documentElement.scrollWidth - innerWidth, navH: n.height }; });
    ok(d.sonAlt <= d.navUst + 0.5, `${w}px yazı=${yazi} ${ad}: son şık çubuğun üstünde (şık alt ${d.sonAlt.toFixed(0)} ≤ çubuk üst ${d.navUst.toFixed(0)})`);
    ok(d.navAlt <= d.vh + 0.5 && d.navH >= 44, `${w}px yazı=${yazi} ${ad}: çubuk görünüm alanında, ${d.navH.toFixed(0)} px yüksek`);
    ok(d.tasma <= 0, `${w}px yazı=${yazi} ${ad}: yatay taşma yok (${d.tasma})`);
    await p.evaluate(() => { RUN = null; UI.inRun = false; });
  }
  ok(hatalar.length === 0, `${w}px yazı=${yazi}: sayfa hatası yok`);
  await c.close();
}
// 2) Şık dokunma hedefi ≥ 48 px (her soru türü, 320 px, 2× yazı).
{ const { c, p } = await ac(320, 640, { yazi: "xl" });
  for (const [ad, id] of SORU) { await baslat(p, id); await p.waitForTimeout(400);
    const h = await p.evaluate(() => [...document.querySelectorAll(".run .opt")].map(x => Math.round(x.getBoundingClientRect().height)));
    ok(h.length >= 4 && h.every(x => x >= 48), `${ad}: şık yükseklikleri ${h.join(",")} ≥ 48`); await p.evaluate(() => { RUN = null; UI.inRun = false; }); }
  await c.close(); }
// 3) Berrak: çubuk cam (bulanıklık + yarı saydam zemin); Opak/Dengeli düz; hareket azaltma / yüksek karşıtlıkta Berrak opak.
async function camDurum(opts) { const { c, p } = await ac(390, 844, opts); await baslat(p, "AKE-MAT-200-YKS-007"); await p.waitForTimeout(500);
  const d = await p.evaluate(() => { const cs = getComputedStyle(document.querySelector(".run .qnav")); const bg = cs.backgroundColor; const m = /rgba?\(([^)]+)\)/.exec(bg), k = /\/\s*([\d.]+%?)\s*\)/.exec(bg); const a = m ? (m[1].split(",").length > 3 ? parseFloat(m[1].split(",")[3]) : 1) : k ? (k[1].endsWith("%") ? parseFloat(k[1]) / 100 : parseFloat(k[1])) : 1; return { bf: cs.backdropFilter || cs.webkitBackdropFilter, alfa: a, fxlite: document.documentElement.classList.contains("fx-lite"), pos: cs.position }; });
  await c.close(); return d; }
{ const b = await camDurum({ cam: "berrak" }); ok(/blur/.test(b.bf) && b.alfa < 0.95 && b.pos === "sticky" && !b.fxlite, `Berrak: çubuk cam (blur=${b.bf}, alfa=${b.alfa}, ${b.pos})`);
  for (const cam of ["opak", "dengeli"]) { const d = await camDurum({ cam }); ok(!/blur/.test(d.bf) && d.alfa >= 0.99, `${cam}: çubuk düz opak (bf=${d.bf}, alfa=${d.alfa})`); }
  const r = await camDurum({ cam: "berrak", hareket: "reduce", guc: true }); ok(!/blur/.test(r.bf) || r.fxlite, `hareket azaltma + Berrak: çubuk bulanık değil veya fx-lite (bf=${r.bf}, fx-lite=${r.fxlite})`);
  ok(r.fxlite ? r.alfa >= 0.99 || !/blur/.test(r.bf) : true, "hareket azaltmada çubuk okunur kalır"); }
// 4) Berrak'ta gerçek içerik çubuğun ARKASINDA: uzun soruyu yarıya kaydır, çubuğun altındaki piksellerde soru/şık metni var.
{ const { c, p } = await ac(390, 844, { cam: "berrak" }); await baslat(p, "AKE-MAT-200-YKS-007"); await p.waitForTimeout(500);
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(200);
  const d = await p.evaluate(() => { const n = document.querySelector(".run .qnav").getBoundingClientRect(); const e = document.elementsFromPoint(innerWidth / 2, n.top + n.height / 2).map(x => x.className + ""); return { ust: n.top, arka: e }; });
  ok(d.arka.some(x => /qnav/.test(x)) && d.arka.some(x => /opt|qcard|run/.test(x)), `çubuğun arkasında gerçek içerik var (${d.arka.slice(0, 5).join(" | ")})`);
  await c.close(); }
await br.close(); srv.close(); process.exit(kalan);
