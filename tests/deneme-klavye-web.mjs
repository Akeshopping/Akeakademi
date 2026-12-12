// DENEME (web) · KLAVYE VE ODAK DENETİMİ: gerçek Chromium + gerçek index.html + sentetik arka uç; hesaplanan renkler gerçek arka planla birleştirilir (alfa dahil). Gerçek cihaz DEĞİL.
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
for (const [w, h] of [[390, 844], [320, 640]]) {
  const { c, p, hatalar } = await ac(w, h, { yazi: "n" });
  const E = `${w}px`;
  await p.evaluate(([ids]) => { const qs = ids.map(id => findQ(id) || BANK.find(x => x.id === id)).filter(Boolean); baslatRun({ kind: "exam", title: "Deneme", qs, mode: "exam", dur: 20 }); }, [ID]); await p.waitForTimeout(500);
  const ad = () => p.evaluate(() => { const a = document.activeElement; return a ? (a.getAttribute("aria-label") || a.textContent || a.tagName).trim().slice(0, 60) + " | " + (a.getAttribute("data-a") || "") : "yok"; });
  // araçlar: Sonra bak / Cevabı sil klavyeyle erişilir ve adlandırılmış
  const araclar = await p.evaluate(() => [...document.querySelectorAll(".qtools .btn")].map(b => ({ ad: b.getAttribute("aria-label") || b.textContent.trim(), tab: b.tabIndex, pressed: b.getAttribute("aria-pressed") })));
  ok(araclar.length >= 1 && araclar.every(a => a.ad && a.tab >= 0), `${E}: Soru araçları adlı ve Tab ile erişilir ${JSON.stringify(araclar)}`);
  const grup = await p.evaluate(() => { const g = document.querySelector(".qtools"); return g && g.getAttribute("role") + "|" + g.getAttribute("aria-label"); });
  ok(grup === "group|Soru araçları", `${E}: araç grubu role=group, aria-label (${grup})`);
  // Sonra bak: Enter ile işaretlenir, aria-pressed true olur
  await p.focus('.qtools [data-a="flag"]'); await p.keyboard.press("Enter"); await p.waitForTimeout(200);
  const pr = await p.evaluate(() => document.querySelector('.qtools [data-a="flag"]').getAttribute("aria-pressed"));
  ok(pr === "true", `${E}: Sonra bak Enter ile işaretlenir, aria-pressed=${pr}`);
  // bitirme onayı: odak düğmesinden Enter ile açılır
  await p.focus('.runbar [data-a="finishAsk"]'); await p.keyboard.press("Enter"); await p.waitForTimeout(300);
  const dlg = await p.evaluate(() => { const d = document.querySelector('[role=dialog]'); return d ? { modal: d.getAttribute("aria-modal"), ad: d.getAttribute("aria-label"), odakIcinde: d.contains(document.activeElement), bos: [...d.querySelectorAll(".bosnolar button")].map(b => b.getAttribute("aria-label")) } : null; });
  ok(!!dlg && dlg.modal === "true", `${E}: bitirme onayı role=dialog aria-modal (${JSON.stringify(dlg && { modal: dlg.modal, ad: dlg.ad })})`);
  ok(!!dlg && dlg.bos.length === 3 && dlg.bos.every(x => /bu soruya git/.test(x)), `${E}: boş soru düğmeleri adlı (${dlg && dlg.bos.join("; ")})`);
  console.log(`BİLGİ ${E}: onay açılınca odak diyalog içinde mi: ${dlg && dlg.odakIcinde}; etkin öğe: ${await ad()}`);
  ok(!!dlg && dlg.odakIcinde, `${E}: onay açılınca klavye odağı diyalog içine taşınır`);
  // Tab döngüsü diyalog içinde kalıyor mu (10 Tab)
  let dis = 0; for (let i = 0; i < 12; i++) { await p.keyboard.press("Tab"); if (!(await p.evaluate(() => { const d = document.querySelector('[role=dialog]'); return d && d.contains(document.activeElement); }))) dis++; }
  console.log(`BİLGİ ${E}: 12 Tab'ta diyalog dışına çıkan odak sayısı: ${dis}`);
  ok(dis === 0, `${E}: Tab odağı diyalog dışına kaçmaz (${dis})`);
  // boş soruya dönüş: boş soru düğmesine Enter → o soruya gider, diyalog kapanır
  await p.focus('.bosnolar button >> nth=2'); await p.keyboard.press("Enter"); await p.waitForTimeout(300);
  const g = await p.evaluate(() => ({ cur: RUN.cur, dlg: !!document.querySelector('[role=dialog]'), ad: (document.activeElement && (document.activeElement.getAttribute("aria-label") || document.activeElement.tagName)) }));
  ok(g.cur === 2 && !g.dlg, `${E}: boş soruya dönüş klavyeyle çalışır (soru ${g.cur + 1}, diyalog kapalı=${!g.dlg}); odak: ${g.ad}`);
  // Escape diyaloğu kapatır
  await p.focus('.runbar [data-a="finishAsk"]'); await p.keyboard.press("Enter"); await p.waitForTimeout(300); await p.keyboard.press("Escape"); await p.waitForTimeout(300);
  const esc = await p.evaluate(() => !document.querySelector('[role=dialog]'));
  const geri = await p.evaluate(() => document.activeElement && document.activeElement.getAttribute("data-a"));
  ok(geri === "finishAsk", `${E}: Escape sonrası odak Bitir düğmesine döner (${geri})`);
  ok(esc, `${E}: Escape bitirme onayını kapatır (bitirme yapılmadı: ${await p.evaluate(() => !!RUN && !RUN.done)})`);
  ok(hatalar.length === 0, `${E}: sayfa hatası yok ${hatalar.join("|")}`);
  await c.close();
}
await br.close(); srv.close(); process.exit(kalan);
