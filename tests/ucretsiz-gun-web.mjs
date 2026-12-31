// Ücretsiz günün 20 sorusu: iki konudan 5'er, karışık testten 10; karışık test ilk andan seçilebilir. Paketli hesapta 10 + 10 ve 20 soruluk karışık test değişmez.
// Gerçek index.html, sahte sunucu, sentetik hesap; dış bağlantı açılmaz.
import assert from "node:assert/strict"; import { readFileSync } from "node:fs"; import { chromium } from "playwright";
const html = readFileSync(process.env.INDEX_YOLU || "index.html", "utf8"), b = await chromium.launch(process.env.CHROME_YOLU ? { executablePath: process.env.CHROME_YOLU } : {}), hata = [];
async function ac(paket) {
  const c = await b.newContext({ serviceWorkers: "block" }), p = await c.newPage(); p.on("pageerror", e => hata.push(String(e)));
  await p.addInitScript(() => { for (const k of ["ake.intro", "ake.intro3d"]) try { localStorage.setItem(k, "1"); } catch (e) { } });
  await c.route("**/*", r => { const y = new URL(r.request().url()).pathname; if (y === "/") return r.fulfill({ contentType: "text/html; charset=utf-8", body: html });
    if (y === "/api/hesap/ben") return r.fulfill({ json: { kullanici: { id: "k1", eposta: "y@ornek.test", ad: "Y" }, paket } });
    if (y === "/api/hesap/veri") return r.fulfill({ json: { alanlar: { profile: { _u: 1, profile: { name: "Örnek", alan: "SAY", gunluk: 40, ok: true } } } } });
    if (y.startsWith("/api/hesap/veri/")) return r.fulfill({ json: { ok: true } });
    if (y === "/api/sorular") return r.fulfill({ json: { sorular: [], kapali: [] } });
    return y.startsWith("/api/") ? r.fulfill({ status: 404, json: {} }) : r.abort(); });
  await p.goto("https://akeakademi.com/#ana"); await p.waitForFunction(() => cloud.state === "cloud" && HESAP.user); await p.waitForTimeout(300);
  await p.evaluate(() => { window.__t = []; startRun = cfg => { __t.push({ n: cfg.qs.length, baslik: cfg.title, farkli: new Set(cfg.qs.map(q => q.id)).size }); }; render(); }); return { c, p };
}
const adimlar = p => p.evaluate(() => gunlukProgram().filter(x => x.id === "hedef" || x.ds).map(x => [x.s, x.done]));
const bas = async (p, sec) => { await p.locator(sec).first().click(); return p.evaluate(() => __t.pop()); };
{ const { c, p } = await ac(null);
  const pay = (await adimlar(p)).slice(1).map(x => +x[0].split(" ")[0]), karma = 20 - pay.reduce((a, n) => a + n, 0); assert.ok(pay.length && pay.every(n => n >= 1 && n <= 5) && karma >= 10, JSON.stringify(pay));
  assert.equal((await adimlar(p))[0][0], `Bugün 0/20, karışık test ${karma} soru`);
  const k = await bas(p, '.tasks [data-a="quick"][data-k="mix"]'); assert.deepEqual([k.n, k.farkli], [karma, karma], "karışık test ilk andan; konu paylarıyla birlikte 20 farklı soru");
  const t = await bas(p, '.tasks [data-a="topicStart"]'); assert.ok(t.n >= 1 && t.n <= 5, JSON.stringify(t));
  /* 5 + 5 + 10 = 20: iki konu bitince yalnız karışık pay kalır, o da bitince gün tamamdır */
  await p.evaluate(() => { const g = JSON.parse(localStorage.getItem("ake.gp")), d = S.daily[dayKey()] = { q: 10, c: 5, tp: {} }; g.w.forEach(x => { d.tp[x.s + "|" + x.t] = 5; }); render(); });
  assert.deepEqual((await adimlar(p)).map(x => x[1]), [false, true, true]); await p.evaluate(() => { S.daily[dayKey()].q = 20; }); assert.deepEqual((await adimlar(p)).map(x => x[1]), [true, true, true]);
  /* Konu seçme ekranından açılan test öğrencinin seçtiği sayıdadır, bu düzen onu değiştirmez */
  assert.equal(await p.evaluate(() => { ACT.topicStart({ s: "turkce", t: topicsOf("turkce").sort((a, b) => poolOf("turkce", { topic: b.t }).length - poolOf("turkce", { topic: a.t }).length)[0].t }); return __t.pop().n; }), 10); await c.close(); }
{ const { c, p } = await ac({ plan: "premium", bitis: "2099-01-01" });
  const a = await adimlar(p); assert.match(a[0][0], /^Bugün 0\/40$/); assert.ok(a.slice(1).every(x => /^\d+ soru, bugün 0\/\d+$/.test(x[0]) && !x[0].startsWith("5 soru, bugün 0/5") || +x[0].split(" ")[0] <= 10));
  assert.equal((await bas(p, '.tasks [data-a="quick"][data-k="mix"]')).n, 20); await c.close(); }
assert.deepEqual(hata, []); await b.close(); console.log("ucretsiz-gun-web: GEÇTİ");
