// DENEME (web): durum şeridi, boş sorulara dönüş, bitirme onayı, son 5 dk, sonuç süzgeci. (Soru Çöz başlığından uyarlandı) alt çubuk güvenli alanda, uzun soru ve 2× yazıda son şık örtülmez, Berrak'ta çubuk cam ve gerçek içerik arkasında kayar,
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

const ID = ["turkce-5", "turkce-21", "amat-7", "AKE-MAT-200-YKS-007"];
const deneme = (p, dur) => p.evaluate(([ids, dur]) => { const qs = ids.map(id => findQ(id) || BANK.find(x => x.id === id)).filter(Boolean); baslatRun({ kind: "exam", title: "Deneme", qs, mode: "exam", dur }); return qs.length; }, [ID, dur]);
const durum = p => p.evaluate(() => ({ n: RUN.qs.length, ans: RUN.ans.filter(a => a != null).length, cur: RUN.cur, bitti: !RUN, strip: (document.getElementById("rstat") || {}).innerText || "", timer: (document.getElementById("timer") || {}).className || "", modal: UI.modal ? UI.modal.title : null, tasma: document.documentElement.scrollWidth - innerWidth }));
const tasma = (p) => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);

for (const [w, h] of [[320, 640], [390, 844], [820, 1180], [1280, 800]]) for (const yazi of ["n", "xl"]) for (const tema of ["light", "dark"]) {
  const { c, p, hatalar } = await ac(w, h, { yazi, tema });
  const n = await deneme(p, 4); await p.waitForTimeout(500);
  const e = `${w}px yazı=${yazi} ${tema}`;
  let d = await durum(p);
  ok(n === 4 && /0\s*cevaplandı/.test(d.strip) && /4\s*boş/.test(d.strip), `${e}: durum şeridi 0 cevaplandı / 4 boş: ${d.strip.replace(/\n/g, " ")}`);
  ok(/low/.test(d.timer), `${e}: süre 4 dk → son 5 dk durumu (low) belirgin`);
  ok(await p.evaluate(() => { const t = document.getElementById("timer"); return !t.hasAttribute("aria-live") && !t.closest("[aria-live]") && !t.getAttribute("role"); }), `${e}: süre için canlı anons (aria-live/role) YOK`);
  ok(await p.evaluate(() => { const b = document.querySelector('[data-a="siradakiBos"]'); if (!b) return false; const r = b.getBoundingClientRect(); return r.height >= 44; }), `${e}: "Sıradaki boş soru" düğmesi ≥44 px`);
  await p.click('[data-a="siradakiBos"]'); await p.waitForTimeout(250);
  d = await durum(p); ok(d.cur === 1, `${e}: Sıradaki boş soru → 2. soru`);
  await p.click(".run .opt >> nth=0"); await p.waitForTimeout(250); d = await durum(p);
  ok(d.ans === 1 && /1\s*cevaplandı/.test(d.strip) && /3\s*boş/.test(d.strip), `${e}: bir cevaptan sonra şerit güncel: ${d.strip.replace(/\n/g, " ")}`);
  // bitirme onayı her zaman sorulur
  await p.click('.runbar [data-a="finishAsk"]'); await p.waitForTimeout(300); d = await durum(p);
  ok(d.modal === "Bitirmek istiyor musun?" && !d.bitti, `${e}: Bitir onay ister, deneme bitmedi`);
  const m = await p.evaluate(() => { const chips = [...document.querySelectorAll(".bosnolar button")]; const r = chips.map(b => { const q = b.getBoundingClientRect(); return [q.width, q.height]; }); const kut = document.querySelector(".modal, [role=dialog]"); const kr = kut ? kut.getBoundingClientRect() : null; return { n: chips.length, min: Math.min(...r.flat()), txt: chips.map(b => b.textContent).join(","), tasma: kut ? kut.scrollWidth - kut.clientWidth : 0, ust: kr ? kr.top : 0, alt: kr ? kr.bottom : 0, vh: innerHeight }; });
  ok(m.n === 3 && m.txt === "1,3,4" && m.min >= 44, `${e}: boş sorular numaralı (${m.txt}) ve ≥44 px`);
  ok(m.alt <= m.vh + 1 && m.ust >= -1, `${e}: onay penceresi görünüm alanında`);
  await p.click('.modal [data-a="modalClose"], [role=dialog] [data-a="modalClose"]'); await p.waitForTimeout(200); d = await durum(p); ok(!d.bitti && d.modal === null, `${e}: Devam et → bitmez`);
  await p.click('.runbar [data-a="finishAsk"]'); await p.waitForTimeout(250);
  await p.click('.bosnolar button >> nth=2'); await p.waitForTimeout(250); d = await durum(p); ok(d.cur === 3 && !d.bitti && d.modal === null, `${e}: boş soru numarası → o soruya gider, bitmez`);
  ok(await tasma(p) <= 0, `${e}: yatay taşma yok`);
  { await p.evaluate(() => scrollTo(0, 300)); const bh = await p.evaluate(() => { const r = document.querySelector('.runbar').getBoundingClientRect(); const q = document.querySelector('.qnav').getBoundingClientRect(); return [r.bottom, q.height, innerHeight]; });
    const kul = bh[2] - bh[0] - bh[1]; console.log(`ALAN ${e}: kullanılabilir soru alanı ${Math.round(kul)} / ${bh[2]} px (%${Math.round(100 * kul / bh[2])}); sabit üst ${Math.round(bh[0])} + alt ${Math.round(bh[1])}`);
    ok(kul >= bh[2] * 0.55, `${e}: kullanılabilir soru alanı görünümün %55'inden az değil (${Math.round(kul)}/${bh[2]})`); }
  await p.click('.runbar [data-a="finishAsk"]'); await p.waitForTimeout(250);
  await p.click('[data-a="finishGo"]'); await p.waitForFunction(() => !RUN && !!UI.resultId, null, { timeout: 8000 }).catch(() => { }); await p.waitForTimeout(400);
  ok(await p.evaluate(() => !RUN && !!UI.resultId), `${e}: Bitir → sonuç`);
  ok(await p.evaluate(() => !!document.querySelector(".rvf")), `${e}: sonuç süzgeci var`);
  await p.click('.rvf [data-k="b"]'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => document.querySelectorAll("details.rv").length) === 3, `${e}: Boş süzgeci 3 soru gösterir`);
  await p.click('.rvf [data-k="d"]'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => document.querySelector('.rvf [data-k="d"]').getAttribute("aria-pressed") === "true"), `${e}: Doğru süzgeci seçili işaretlenir (aria-pressed)`);
  ok(await tasma(p) <= 0, `${e}: sonuç yatay taşma yok`);
  ok(hatalar.length === 0, `${e}: sayfa hatası yok ${hatalar.join("|")}`);
  await c.close();
}
// Süresiz ve süre dolunca: ayrı durum
{ const { c, p } = await ac(390, 844, {}); await deneme(p, 0); await p.waitForTimeout(400);
  ok(!/low/.test((await durum(p)).timer), "süresiz deneme: son 5 dk durumu yok");
  await c.close(); }
{ const { c, p } = await ac(390, 844, {}); await deneme(p, 1); await p.waitForTimeout(400);
  await p.evaluate(() => { RUN.start -= 61000; saveRun(); }); await p.waitForTimeout(1600);
  ok(await p.evaluate(() => !RUN && !!UI.resultId), "süre dolunca deneme otomatik değerlendirilir");
  await c.close(); }
await br.close(); srv.close(); process.exit(kalan);
