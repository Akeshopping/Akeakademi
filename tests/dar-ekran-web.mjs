// 320 ve 375 piksel telefon, normal ve "Çok büyük" yazı: test adı sürenin altında kalmaz, uzun düğme yazısı kesilmez, alt çubuk tek satırdır, beş şıkka kaydırarak ulaşılır.
// Sahte sunucu, sentetik hesap ve soru; dış bağlantı açılmaz.
import assert from "node:assert/strict"; import { readFileSync } from "node:fs"; import { chromium } from "playwright";
const html = readFileSync(process.env.INDEX_YOLU || "index.html", "utf8"), b = await chromium.launch(process.env.CHROME_YOLU ? { executablePath: process.env.CHROME_YOLU } : {}), hata = [];
for (const [w, h] of [[320, 568], [375, 667]]) for (const yazi of ["n", "xl"]) {
  const ad = `${w} piksel, yazı ${yazi}`, c = await b.newContext({ viewport: { width: w, height: h }, serviceWorkers: "block" }), p = await c.newPage(); p.on("pageerror", e => hata.push(String(e)));
  await p.addInitScript(y => { try { localStorage.setItem("ake.intro", "1"); localStorage.setItem("ake.yazi", y); localStorage.setItem("ake.hareket", "off"); } catch (e) { } }, yazi);
  await c.route("**/*", r => { const y = new URL(r.request().url()).pathname; return y === "/" ? r.fulfill({ contentType: "text/html; charset=utf-8", body: html }) : y === "/api/hesap/ben" ? r.fulfill({ json: { kullanici: { id: "k1", eposta: "y@ornek.test", ad: "Y" }, paket: { plan: "premium", bitis: "2099-05-01" } } }) : y.startsWith("/api/") ? r.fulfill({ status: 404, json: {} }) : r.abort(); });
  await p.goto("https://akeakademi.com/#deneme"); await p.waitForFunction(() => !!HESAP.user);
  const kesik = await p.locator(".btn.wide").evaluateAll(l => l.filter(e => e.getClientRects().length && e.scrollWidth > e.clientWidth + 1).map(e => e.textContent)); assert.deepEqual(kesik, [], ad + ": düğme yazısı kesilmez");
  await p.evaluate(() => { const q = [1, 2].map(i => ({ id: "dar" + i, s: "geo", t: "Çokgenler", d: 1, q: "Sentetik soru " + i + "?", o: ["60", "80", "100", "108", "120"], a: 4, x: "Sentetik çözüm." })); baslatRun({ kind: "practice", title: "Geometri: Çokgenler ve özel dörtgenler", mode: "study", qs: q }); });
  for (const son of [false, true]) {
    if (son) await p.locator('[data-a="next"]').click();
    const o = await p.evaluate(() => { const k = s => { const r = document.querySelector(s).getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom }; }, g = document.createRange(); g.selectNodeContents(document.querySelector(".runbar .ttl")); const m = g.getBoundingClientRect(), t = document.querySelector(".runbar .ttl");
      const gizli = getComputedStyle(t).overflowX !== "visible", sag = gizli ? Math.min(m.right, t.getBoundingClientRect().right) : m.right;
      return { ttl: { l: m.left, r: sag, t: m.top, b: m.bottom }, sure: k("#timer"), onceki: k('[data-a="prev"]'), ileri: k(".qnav .btn.pri"), sayfa: document.documentElement.scrollWidth }; });
    const ust = (a, z) => Math.min(a.r, z.r) - Math.max(a.l, z.l) > 1 && Math.min(a.b, z.b) - Math.max(a.t, z.t) > 1;
    assert.ok(!ust(o.ttl, o.sure), `${ad}: test adı süreyle çakışmaz ${JSON.stringify(o)}`); assert.ok(o.ileri.t < o.onceki.b && o.onceki.t < o.ileri.b, ad + ": alt çubuk tek satır"); assert.ok(o.sayfa <= w && o.ileri.r <= w, ad + ": yana taşma yok");
  }
  for (let i = 0; i < 5; i++) { const s = p.locator(".opt").nth(i); await s.evaluate(e => e.scrollIntoView({ block: "center" })); const r = await s.evaluate(e => { const k = e.getBoundingClientRect(), u = document.elementFromPoint(k.left + k.width / 2, k.top + k.height / 2); return e.contains(u); }); assert.ok(r, `${ad}: ${i + 1}. şıkka ulaşılır`); }
  await c.close();
}
assert.deepEqual(hata, []); await b.close(); console.log("dar-ekran-web: GEÇTİ");
