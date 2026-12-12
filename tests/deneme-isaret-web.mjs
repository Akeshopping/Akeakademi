// DENEME (web) · İŞARET (Sonra bak) SINIRI VE HESAP/OTURUM AYRIMI: gerçek Chromium + gerçek index.html + sentetik arka uç; hesaplanan renkler gerçek arka planla birleştirilir (alfa dahil). Gerçek cihaz DEĞİL.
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
async function ac(w, h, { yazi = "n", cam = "dengeli", hareket = "no-preference", guc = true, tema = null } = {}) {
  const c = await br.newContext({ viewport: { width: w, height: h }, serviceWorkers: "block", reducedMotion: hareket });
  await c.route(/https:\/\/(fonts\.|static\.cloudflare).*/, r => r.fulfill({ status: 200, body: "", contentType: "text/css" }));
  const p = await c.newPage(); const hatalar = []; p.on("pageerror", e => hatalar.push(String(e)));
  await p.addInitScript(([guc, yazi, cam, tema]) => { Object.defineProperty(navigator, "hardwareConcurrency", { get: () => (guc ? 8 : 2) }); localStorage.setItem("ake.intro", "1"); localStorage.setItem("ake.intro3d", "1"); localStorage.setItem("ake.acilis", "yok"); localStorage.setItem("ake.yazi", yazi);
    localStorage.setItem("ake.yazi", yazi); if (tema) localStorage.setItem("ake.tema", tema); localStorage.setItem("ake.saydam", cam === "opak" ? "off" : "on"); localStorage.setItem("ake.saydamSv", cam === "berrak" ? "belirgin" : "dengeli"); }, [guc, yazi, cam, tema]);
  await p.goto(`http://127.0.0.1:${PORT}/#bugun`); await p.waitForTimeout(3000);
  return { c, p, hatalar };
}



const ID = ["turkce-5", "turkce-21", "amat-7"];
const { c, p, hatalar } = await ac(390, 844, { yazi: "n" });
const baslat = () => p.evaluate(([ids]) => { const qs = ids.map(id => findQ(id) || BANK.find(x => x.id === id)).filter(Boolean); baslatRun({ kind: "exam", title: "Deneme", qs, mode: "exam", dur: 20, force: true }); }, [ID]);
const isaretler = () => p.evaluate(() => RUN ? RUN.qs.map((_, i) => !!RUN.flag[i]) : null);
await p.evaluate(() => { HESAP.user = { id: "hesapA", eposta: "a@example.com" }; localStorage.setItem("ake.sahip", "hesapA"); });
await baslat(); await p.waitForTimeout(400);
await p.click('.qtools [data-a="flag"]'); await p.waitForTimeout(200);
ok(JSON.stringify(await isaretler()) === "[true,false,false]", "işaret konur");
const metin = await p.evaluate(() => { const s = document.querySelector("#rstat"); return { t: s.textContent, ti: [...s.querySelectorAll("span")].map(x => x.title).join("|"), d: document.querySelector('.qtools [data-a="flag"]').title }; });
ok(/bu cihazda/.test(metin.t) && /eşitlenmez/.test(metin.ti) && /bu cihazda/.test(metin.d), `sınır açık yazılı: "${metin.t.replace(/\s+/g, " ").trim()}" | ${metin.ti} | ${metin.d}`);
// sayfa yenile: aynı hesap, aynı oturum → işaret korunur
await p.reload(); await p.waitForTimeout(2500);
ok(JSON.stringify(await isaretler()) === "[true,false,false]", "yenileyince (aynı cihaz/oturum) işaret korunur");
// hesap değişimi: B hesabı A'nın denemesini ve işaretlerini görmez
const b = await p.evaluate(() => { HESAP.user = { id: "hesapB", eposta: "b@example.com" }; const u = yerelSahipUyumu(); return { u, run: RUN ? RUN.flag : null }; });
ok(b.u === true && b.run === null, `hesap B: A'nın denemesi/işareti yok (run=${JSON.stringify(b.run)})`);
// B kendi denemesini başlatır: işaret yok
await baslat(); await p.waitForTimeout(300);
ok(JSON.stringify(await isaretler()) === "[false,false,false]", "hesap B'nin yeni denemesinde işaret yok");
// A'ya dönüş: A'nın kendi denemesi ve işareti geri gelir (B'ninki gitmez/karışmaz)
const a2 = await p.evaluate(() => { HESAP.user = { id: "hesapA", eposta: "a@example.com" }; const u = yerelSahipUyumu(); return { u, flag: RUN ? RUN.qs.map((_, i) => !!RUN.flag[i]) : null }; });
ok(a2.u === true && JSON.stringify(a2.flag) === "[true,false,false]", `hesap A'ya dönünce kendi işareti geri gelir (${JSON.stringify(a2.flag)})`);
// oturum atılırsa (discard) ya da bitirilirse: yeni deneme işaretsiz başlar
await p.evaluate(() => { ACT.discard ? ACT.discard() : (RUN = null, saveRun()); });
await baslat(); await p.waitForTimeout(300);
ok(JSON.stringify(await isaretler()) === "[false,false,false]", "oturum atıldıktan sonra yeni denemede eski işaret görünmez");
await p.click('.qtools [data-a="flag"]'); await p.waitForTimeout(150);
await p.evaluate(() => finishRun(false)); await p.waitForTimeout(500);
await baslat(); await p.waitForTimeout(300);
ok(JSON.stringify(await isaretler()) === "[false,false,false]", "bitirilen denemenin işareti yeni denemeye taşınmaz");
ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join("|"));
await c.close(); await br.close(); srv.close(); process.exit(kalan);
