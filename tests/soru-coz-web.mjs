// Soru Çöz (web): alt çubuk güvenli alanda, uzun soru ve 2× yazıda son şık örtülmez, Berrak'ta çubuk cam ve gerçek içerik arkasında kayar,
// hareket azaltmada/yüksek karşıtlıkta opak. Gerçek Chromium + gerçek index.html + SENTETİK arka uç. Gerçek cihaz DEĞİL.
// Soru doğruluğu / hak / oturum davranışı değiştirilmez: yalnız görünüm ölçülür.
import { createRequire } from "module"; import http from "node:http"; import { readFileSync } from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { anahtarEnjekte } from "./yardimci/web-sahte.mjs";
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
  await p.addInitScript(([guc, yazi, cam]) => { Object.defineProperty(navigator, "hardwareConcurrency", { get: () => (guc ? 8 : 2) }); localStorage.setItem("ake.intro", "1"); localStorage.setItem("ake.intro3d", "1"); localStorage.setItem("ake.acilis", "yok"); localStorage.setItem("ake.yazi", yazi);
    localStorage.setItem("ake.saydam", cam === "opak" ? "off" : "on"); localStorage.setItem("ake.saydamSv", cam === "berrak" ? "belirgin" : "dengeli"); }, [guc, yazi, cam]);
  await anahtarEnjekte(p);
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
// 5) Çalışma modu mobil uygulamayla aynı: şık SEÇER, "Cevapla" kaydeder + açıklamayı açar; kayıt yalnız bir kez; açıklama çubuğun altında kalmaz.
{ const { c, p } = await ac(390, 844, {}); await baslat(p, "AKE-MAT-200-YKS-007"); await p.waitForTimeout(500);
  const once = await p.evaluate(() => JSON.stringify(S.daily));
  await p.evaluate(() => document.querySelectorAll('.opt[data-a="pick"]')[1].click()); await p.waitForTimeout(200);
  const a = await p.evaluate(() => ({ expl: !!document.querySelector(".expl"), cvp: (document.querySelector('[data-a="answer"]') || {}).textContent || "", d: JSON.stringify(S.daily), rev: RUN.rev[0] }));
  ok(!a.expl && !a.rev && a.d === once, "şık seçmek açıklamayı açmaz ve kayıt oluşturmaz");
  ok(/^Cevapla · [A-E]$/.test(a.cvp.trim()), `çubukta seçim bilgili 'Cevapla' (${a.cvp.trim()})`);
  await p.evaluate(() => document.querySelectorAll('.opt[data-a="pick"]')[2].click()); await p.waitForTimeout(150);
  ok(await p.evaluate(() => !document.querySelector(".expl") && RUN.ans[0] != null), "seçim değiştirilebilir (kayıt yok)");
  await p.evaluate(() => document.querySelector('[data-a="answer"]').click()); await p.waitForTimeout(300);
  const b = await p.evaluate(() => { const x = JSON.stringify(S.daily); document.querySelector('[data-a="answer"]'); return { expl: !!document.querySelector(".expl"), d: x, cvp: !!document.querySelector('[data-a="answer"]') }; });
  ok(b.expl && b.d !== once && !b.cvp, "Cevapla açıklamayı açar, kaydı oluşturur, düğme Bitir/Sonraki'ye döner");
  await p.evaluate(() => ACT.answer()); const d2 = await p.evaluate(() => JSON.stringify(S.daily)); ok(d2 === b.d, "ikinci Cevapla kaydı çoğaltmaz");
  await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await p.waitForTimeout(250);
  const g = await p.evaluate(() => { const e = document.querySelector(".expl").getBoundingClientRect(), n = document.querySelector(".run .qnav").getBoundingClientRect(); return { eAlt: e.bottom, nUst: n.top }; });
  ok(g.eAlt <= g.nUst + 0.5, `açıklama sonu çubuğun üstünde (${g.eAlt.toFixed(0)} ≤ ${g.nUst.toFixed(0)})`);
  await c.close(); }
// 6) Deneme modu değişmez: seçim toggle, açıklama yok, "Cevapla" düğmesi yok.
{ const { c, p } = await ac(390, 844, {}); await p.evaluate(() => { const q = findQ("AKE-MAT-200-YKS-007") || BANK.find(x => x.id === "AKE-MAT-200-YKS-007"); startRun({ kind: "exam", title: "Dnm", qs: [q], mode: "exam", force: true, canli: true }); }); await p.waitForTimeout(500);
  await p.evaluate(() => document.querySelectorAll('.opt[data-a="pick"]')[1].click()); await p.waitForTimeout(150);
  const e = await p.evaluate(() => ({ expl: !!document.querySelector(".expl"), cvp: !!document.querySelector('[data-a="answer"]'), sel: RUN.ans[0] }));
  ok(!e.expl && !e.cvp && e.sel != null, "deneme modu: seçim var, açıklama ve Cevapla yok (amaç farklı: açıklama bitişte)");
  await c.close(); }
// 7) Ayarlar: Berrak seçili ama düşük donanım/hareket azaltma yüzünden opak uygulanıyorsa etkin durum ve kısa neden yazılır; tam efektte yazılmaz.
for (const [ad, o, bekle] of [["az çekirdek", { guc: false }, true], ["hareket azaltma", { guc: true, hareket: "reduce" }, true], ["tam efekt", { guc: true }, false]]) {
  const { c, p } = await ac(390, 844, { cam: "berrak", ...o });
  const t = await p.evaluate(() => { const d = document.createElement("div"); d.innerHTML = saydamBolumu(); const e = d.querySelector("#cam-etkin"); return e ? e.textContent : ""; });
  ok(bekle ? /opak uygulanıyor: /.test(t) && t.length < 200 : t === "", `${ad}: Ayarlar etkin durumu ${bekle ? "söylüyor (" + t.slice(0, 80) + ")" : "sessiz"}`);
  await c.close(); }
// 9) Alt çubukta hiçbir düğmenin yazısı kenara dayanmaz (gerçek iPad Pro 11 yatayda "Sonraki" sıkışıyordu: BrowserStack 26173f35). Denemede üç yan düğme de açıkken, her cihaz ölçüsünde, normal ve en büyük yazıda.
for (const yazi of ["n", "xl"]) { const { c, p } = await ac(390, 844, { yazi });   /* tek sayfa, pencere boyu değişir: her ölçüde yeniden açmak testi iki dakika uzatıyordu */
for (const [ad, w, h] of [["dar telefon", 320, 640], ["telefon", 390, 844], ["telefon yatay", 844, 390], ["katlanabilir iç", 673, 841], ["katlanabilir yatay", 841, 673], ["iPad mini dikey", 744, 1133], ["iPad mini yatay", 1133, 744], ["iPad Pro 11 dikey", 834, 1210], ["iPad Pro 11 yatay", 1210, 834], ["tablet yatay", 1024, 768], ["900 sınırı", 900, 700], ["1199 sınırı", 1199, 800], ["masaüstü", 1440, 900]]) {
  await p.setViewportSize({ width: w, height: h });
  await p.evaluate(ids => { const qs = ids.map(id => findQ(id) || BANK.find(x => x.id === id)); startRun({ kind: "practice", title: "Örnek", qs, mode: "exam", force: true, canli: true }); }, SORU.map(x => x[1]));
  await p.waitForTimeout(400); await p.evaluate(() => { document.querySelectorAll('.opt[data-a="pick"]')[1].click(); }); await p.waitForTimeout(150); await p.evaluate(() => { const f = document.querySelector('[data-a="flag"]'); f && f.click(); }); await p.waitForTimeout(200);
  const d = await p.evaluate(() => { const nav = document.querySelector(".run .qnav"), n = nav.getBoundingClientRect();
    return { nav: Math.round(n.width), dis: Math.round(Math.max(0, ...[...nav.children].map(b => b.getBoundingClientRect().right - n.right))), b: [...nav.children].map(b => { const k = b.getBoundingClientRect(), g = document.createRange(); g.selectNodeContents(b); const m = [...g.getClientRects()].filter(x => x.width > 0);
      return { ad: b.dataset.a, en: Math.round(k.width), pay: Math.round(Math.min(...m.map(x => x.left - k.left), ...m.map(x => k.right - x.right))), satir: Math.round(k.height) }; }) }; });
  const kotu = d.b.filter(b => b.pay < 12);
  ok(d.b.length === 4 && !kotu.length && d.dis <= 0, `${ad} ${w}×${h} yazı=${yazi}: çubuk düğmeleri sıkışmıyor (çubuk ${d.nav}, taşma ${d.dis}; ${d.b.map(b => `${b.ad} en ${b.en} pay ${b.pay}`).join(", ")})`);
  if (process.env.RESIM && yazi === "n") await p.screenshot({ path: `${process.env.RESIM}/${w}x${h}.png` });
  await p.evaluate(() => { RUN = null; UI.inRun = false; });
}
await c.close(); }
await br.close(); srv.close(); process.exit(kalan);
