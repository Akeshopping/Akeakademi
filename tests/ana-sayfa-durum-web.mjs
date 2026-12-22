// Ana sayfa durumları (web): günlük tamamlanma haftalık mini denemeyi beklemez, misafir düğmesi sonucu doğru söyler,
// hareket azaltmada üst çubuk bulanıklığı kapanır, açılış seçimi kartları rahat dokunulur boyutta.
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
  await p.goto(`http://127.0.0.1:${PORT}/#bugun`); await p.waitForTimeout(1500);
  if (kur) await kur(p);
  return { c, p, hatalar };
}
// 1) Günlük hedef bitti, hiç deneme yok: mini deneme haftalık madde; gün TAMAM sayılır, sayaç yalnız günlük maddeleri sayar.
{
  const { c, p, hatalar } = await sayfa({}, async p => { await p.evaluate(() => { LS.set("ake.gp", ""); const g = gunlukHedef(); S.exams = []; S.plan.tasks = []; const tp = {}; gunlukProgram().forEach(x => { if (x.a === "topicStart") tp[x.ds + "|" + x.dt] = 10; }); S.daily[dayKey()] = { q: g, c: Math.round(g / 2), tp }; render(); }); await p.waitForTimeout(300); });
  const d = await p.evaluate(() => { const gp = gunlukProgram(); const gunluk = gp.filter(x => !x.haftalik && x.id !== "hedef"); /* günlük hedef artık hedef kartında */
    return { durum: (document.querySelector(".rota-odak") || {}).dataset?.durum, metin: (document.querySelector(".rota-odak") || {}).textContent || "", sayac: (document.querySelector(".card.today .card-h .small") || {}).textContent, mini: gp.some(x => x.haftalik && !x.done), gunluk: gunluk.length, gunlukBitti: gunluk.every(x => x.done) }; });
  ok(d.mini, "mini deneme haftalık madde olarak programda (hiç deneme yok)");
  ok(d.gunlukBitti && d.durum === "tamam", `günlük maddeler bitince odak kartı 'tamam' (durum=${d.durum})`);
  ok(/Haftalık mini deneme de hazır/.test(d.metin), "tamam kartı haftalık mini denemeyi ayrıca söyler");
  ok(new RegExp(`^\\s*${d.gunluk}/${d.gunluk} tamam`).test(d.sayac || ""), `sayaç yalnız günlük maddeleri sayar (${(d.sayac || "").trim()})`);
  ok(hatalar.length === 0, "sayfa hatası yok");
  await c.close();
}
// 2) Bugün mini deneme yapıldı: madde 'tamam' kalır (gün başında dondurulmuş), kart yine tamam.
{
  const { c, p } = await sayfa({}, async p => { await p.evaluate(() => { LS.set("ake.gp", ""); const g = gunlukHedef(); S.exams = [{ id: "x1", kind: "exam", title: "Mini", date: Date.now(), net: 5 }]; S.plan.tasks = []; const tp = {}; gunlukProgram().forEach(x => { if (x.a === "topicStart") tp[x.ds + "|" + x.dt] = 10; }); S.daily[dayKey()] = { q: g, c: 1, tp }; LS.set("ake.gp", ""); render(); }); await p.waitForTimeout(300); });
  const d = await p.evaluate(() => { const gp = gunlukProgram(); return { durum: document.querySelector(".rota-odak").dataset.durum, miniVarBitti: gp.some(x => x.haftalik && x.done), metin: document.querySelector(".rota-odak").textContent }; });
  ok(d.durum === "tamam" && !/Haftalık mini deneme de hazır/.test(d.metin), "deneme bugün yapıldıysa 'hazır' uyarısı çıkmaz");
  await c.close();
}
// 3) Günlük hedef bitmedi: sıradaki adım günlük maddedir, haftalık mini deneme öne geçmez.
{
  const { c, p } = await sayfa({}, async p => { await p.evaluate(() => { LS.set("ake.gp", ""); S.daily[dayKey()] = { q: 0, c: 0 }; S.exams = []; S.plan.tasks = []; render(); }); await p.waitForTimeout(300); });
  const d = await p.evaluate(() => ({ durum: document.querySelector(".rota-odak").dataset.durum, baslik: document.querySelector(".rota-odak h1").textContent }));
  ok(d.durum === "ilk" && !/Mini/.test(d.baslik), `ilk adım günlük hedef (${d.baslik})`);
  await c.close();
}
// 4) Misafir: ücretsiz giriş gerektiren eylemde düğme bunu söyler; tıklayınca giriş penceresi açılır.
{
  const { c, p } = await sayfa({}, async p => { await p.evaluate(() => { LS.set("ake.gp", ""); S.daily[dayKey()] = { q: 0, c: 0 }; S.exams = []; S.plan.tasks = []; render(); }); await p.waitForTimeout(400); });
  const d = await p.evaluate(() => ({ hazir: HESAP.hazir, user: !!HESAP.user, dugme: document.querySelector(".rota-e .btn.pri").textContent.trim(), not: !!document.querySelector(".rota-not") }));
  ok(d.hazir && !d.user, "misafir durumu: hesap sorgusu bitti, giriş yok");
  ok(d.dugme === "Giriş yap ve başla" && d.not, `misafir düğmesi sonucu söyler (${d.dugme})`);
  await p.click(".rota-e .btn.pri"); await p.waitForTimeout(500);
  const m = await p.evaluate(() => document.body.textContent.includes("Devam etmek için ücretsiz giriş yap"));
  ok(m, "tıklayınca giriş penceresi açılır (düğme metniyle uyumlu)");
  await c.close();
}
// 5) Hareket azaltma: üst çubuk ve sekme çubuğu bulanıklaştırmaz; hareket açıkken Dengeli'de bulanıklık sürer.
for (const [hareket, beklenen] of [["reduce", "none"], ["no-preference", "blur"]]) {
  const { c, p } = await sayfa({ hareket, guc: true });
  const d = await p.evaluate(() => ({ top: getComputedStyle(document.querySelector(".top")).backdropFilter, lite: document.documentElement.classList.contains("fx-lite") }));
  ok(beklenen === "none" ? d.top === "none" : (d.lite || /blur/.test(d.top)), `reducedMotion=${hareket}: üst çubuk backdrop-filter=${d.top} (fx-lite=${d.lite})`);
  await c.close();
}
// 6) Açılış seçimi kartları ≥ 44 px (rahat dokunma), taşma yok.
for (const w of [320, 390]) {
  const { c, p } = await sayfa({ w, h: 800 }, async p => { await p.evaluate(() => { location.hash = "#ayarlar"; }); await p.waitForTimeout(500); });
  const d = await p.evaluate(() => ({ h: [...document.querySelectorAll(".ake-acilis-kart")].map(e => Math.round(e.getBoundingClientRect().height)), tasma: document.documentElement.scrollWidth - innerWidth }));
  ok(d.h.length === 4 && d.h.every(x => x >= 44), `${w}px: açılış kartı yükseklikleri ${d.h.join(",")}`);
  ok(d.tasma <= 0, `${w}px: yatay taşma yok (${d.tasma})`);
  await c.close();
}
await br.close(); srv.close(); process.exit(kalan);
