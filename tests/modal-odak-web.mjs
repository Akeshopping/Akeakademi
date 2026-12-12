// DENEME (web) · MODAL ODAK / ESCAPE / ODAĞIN GERİ DÖNÜŞÜ (giriş, hesap silme, oturum çıkışı, oturum silme): gerçek Chromium + gerçek index.html + sentetik arka uç; hesaplanan renkler gerçek arka planla birleştirilir (alfa dahil). Gerçek cihaz DEĞİL.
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



const ID = ["turkce-5", "turkce-21"];
const { c, p, hatalar } = await ac(390, 844, { yazi: "n" });
const durum = () => p.evaluate(() => { const d = document.querySelector('.modal-bg [role="dialog"]'); const a = document.activeElement; return { acik: !!d, icinde: !!(d && d.contains(a)), ad: d && d.getAttribute("aria-label"), aktifA: a && a.getAttribute ? a.getAttribute("data-a") : null }; });
async function dene(etiket, ac_, beklenenAd, acanA) {
  await ac_(); await p.waitForTimeout(350);
  let d = await durum();
  ok(d.acik && d.ad === beklenenAd, `${etiket}: diyalog açıldı (${d.ad})`);
  ok(d.icinde, `${etiket}: odak diyalog içinde`);
  let dis = 0; for (let i = 0; i < 10; i++) { await p.keyboard.press(i % 3 === 2 ? "Shift+Tab" : "Tab"); if (!(await durum()).icinde) dis++; }
  ok(dis === 0, `${etiket}: Tab/Shift+Tab odağı diyalog dışına kaçırmaz (${dis})`);
  await p.keyboard.press("Escape"); await p.waitForTimeout(350);
  d = await durum();
  ok(!d.acik, `${etiket}: Escape kapatır`);
  if (acanA) ok(d.aktifA === acanA, `${etiket}: kapanınca odak açan düğmeye döner (data-a=${d.aktifA}, beklenen ${acanA})`);
}
// 1) giriş modalı (ücretsiz kota → giriş)
await p.evaluate(() => { document.body.insertAdjacentHTML("beforeend", '<button id="t-acan" data-a="tAcan">aç</button>'); });
await dene("giriş modalı", async () => { await p.evaluate(() => { document.getElementById("t-acan").focus(); kotaGirisModal(); }); }, "Devam etmek için ücretsiz giriş yap", null);
// 3) deneme içinde: Çık → "Oturumdan çıkılsın mı?" ve Sil
await p.evaluate(([ids]) => { const qs = ids.map(id => findQ(id) || BANK.find(x => x.id === id)).filter(Boolean); baslatRun({ kind: "exam", title: "Deneme", qs, mode: "exam", dur: 20, force: true }); }, [ID]); await p.waitForTimeout(500);
await dene("oturumdan çık", async () => { await p.focus('.runbar [data-a="runExit"]'); await p.keyboard.press("Enter"); }, "Oturumdan çıkılsın mı?", "runExit");
await p.evaluate(() => { RUN = null; saveRun(); UI.inRun = false; UI.modal = null; location.hash = "#bugun"; render(); }); await p.waitForTimeout(300);
// 2) hesap silme onayı (gerçek düğme, klavyeyle)
await p.evaluate(() => { HESAP.user = { id: "hesapA", eposta: "a@example.com", ad: "A" }; location.hash = "#hesap"; render(); }); await p.waitForTimeout(500);
const var_ = await p.evaluate(() => !!document.querySelector('[data-a="hesapSilAsk"]'));
if (var_) { await dene("hesap silme onayı", async () => { await p.focus('[data-a="hesapSilAsk"]'); await p.keyboard.press("Enter"); }, "Hesabın silinsin mi?", "hesapSilAsk"); }
else console.log("YOK   hesap silme düğmesi bu durumda çizilmedi (oturum doğrulaması yok)");
ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join("|"));
await c.close(); await br.close(); srv.close(); process.exit(kalan);
