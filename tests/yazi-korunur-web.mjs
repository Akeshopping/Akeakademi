// Bağlantı yavaşken yazılan metin: hesap, eşitleme ve soru listesi SONRADAN gelince sayfa yeniden çizilir; o sırada yazılan metin, imleç ve açık bölüm kaybolmaz.
// Sahte sunucu, sentetik hesap; dış bağlantı açılmaz.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium } from "playwright";
const html = readFileSync(process.env.INDEX_YOLU || "index.html", "utf8"), b = await chromium.launch(process.env.CHROME_YOLU ? { executablePath: process.env.CHROME_YOLU } : {}), hata = [];
const soru = { id: "ok-tst-1", s: "turkce", t: "Paragraf", d: 1, q: "Sentetik soru?", o: ["a", "b", "c", "d", "e"], a: 0, x: "Sentetik çözüm" };
async function ac(rota, giris) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await c.newPage(), kapi = {}; p.on("pageerror", e => hata.push(String(e)));
  for (const k of ["ben", "veri", "sorular"]) kapi[k] = new Promise(o => { kapi[k + "Ac"] = o; });
  await p.addInitScript(() => { try { localStorage.setItem("ake.intro", "1"); } catch (e) { } });
  await c.route("**/*", async r => { const y = new URL(r.request().url()).pathname; if (y === "/") return r.fulfill({ contentType: "text/html; charset=utf-8", body: html }); if (y === "/ayar.js") return r.fulfill({ contentType: "text/javascript", body: readFileSync("ayar.js", "utf8") });
    if (y === "/api/hesap/ben") { await kapi.ben; return giris ? r.fulfill({ json: { kullanici: { id: "k1", eposta: "y@ornek.test", ad: "Y" }, paket: { plan: "premium", bitis: "2030-05-01" } } }) : r.fulfill({ status: 401, json: {} }); }
    if (y === "/api/sorular") { await kapi.sorular; return r.fulfill({ json: { izinli: [soru.id], sorular: [soru] } }); }
    if (y.startsWith("/api/")) { if (r.request().method() === "GET") await kapi.veri; return r.fulfill({ status: 404, json: {} }); } return r.abort(); });
  await p.goto("https://akeakademi.com/#" + rota); await p.waitForSelector(".view"); return { p, c, kapi };
}
/* Telefonda görev formu "Görev ekle" ile açılır */
const gorevAc = async p => { await p.locator('[data-a="planIlkGorev"]').first().click(); await p.waitForSelector("#gorevForm.acik"); };
const oku = (p, sec) => p.evaluate(s => { const i = document.querySelector(s); return i && { deger: i.value, odak: document.activeElement === i, bas: i.selectionStart, gorunur: i.getClientRects().length > 0 }; }, sec);
/* 1. Giriş sayfası: e-posta yazılırken soru listesi gelir */
{ const { p, c, kapi } = await ac("hesap", false), sec = 'input[name="eposta"]'; kapi.benAc(); await p.waitForSelector(sec); await p.waitForTimeout(400);
  await p.locator(sec).pressSequentially("ogrenci@ornek.test"); const izin = p.waitForResponse(/\/api\/sorular/); kapi.sorularAc(); await izin; await p.waitForFunction(() => EKQ.length === 1); await p.waitForTimeout(200);
  const v = await oku(p, sec); assert.equal(v.deger, "ogrenci@ornek.test", "e-posta silinmez"); assert.ok(v.odak, "imleç alanda kalır");
  await p.keyboard.type("x"); assert.equal((await oku(p, sec)).deger, "ogrenci@ornek.testx", "yazmaya kaldığı yerden devam edilir"); await c.close(); }
/* 2. Plan: görev yazılırken hesap ve eşitleme biter; açılan bölüm kapanmaz */
{ const { p, c, kapi } = await ac("plan", true), sec = 'form input[name="text"]'; kapi.benAc(); await p.waitForSelector(sec, { state: "attached" }); await p.waitForTimeout(400);
  await p.evaluate(s => { const d = document.querySelector(s).closest("details"); if (d) d.open = true; }, sec); await gorevAc(p); await p.locator(sec).first().pressSequentially("Paragraf tekrarı"); kapi.veriAc(); kapi.sorularAc(); await p.waitForFunction(() => EKQ.length === 1); await p.waitForTimeout(400);
  const v = await oku(p, sec); assert.deepEqual([v.deger, v.odak, v.gorunur], ["Paragraf tekrarı", true, true], "görev metni, odak ve açık bölüm korunur");
  /* Ekleyince alan boşalır: koruma yalnız arka plan çizimindedir */
  await p.keyboard.press("Enter"); await p.waitForFunction(() => S.plan.tasks.some(t => t.text === "Paragraf tekrarı")); assert.equal((await oku(p, sec)).deger, "", "eklenen görevden sonra alan boşalır"); await c.close(); }
/* 3. Yazılmamış alan sunucudan gelen değeri gösterir; yazılmamış metin uydurulmaz */
{ const { p, c, kapi } = await ac("hesap", false), sec = 'input[name="eposta"]'; kapi.benAc(); await p.waitForSelector(sec); kapi.sorularAc(); await p.waitForFunction(() => EKQ.length === 1); await p.waitForTimeout(200); const v = await oku(p, sec); assert.deepEqual([v.deger, v.odak], ["", false]); await c.close(); }
/* 4. Alana dokunuldu ama henüz yazılmadı: çizim odağı düşürmez, ilk harfler boşa gitmez (WebKit koşusu 52337382231'de görüldü) */
for (const [rota, giris, sec] of [["hesap", false, 'input[name="eposta"]'], ["plan", true, 'form input[name="text"]']]) { const { p, c, kapi } = await ac(rota, giris); kapi.benAc(); await p.waitForSelector(sec, { state: "attached" }); await p.waitForTimeout(400);
  if (rota === "plan") await gorevAc(p);
  await p.evaluate(s => { const i = document.querySelector(s), d = i.closest("details"); if (d) d.open = true; i.focus(); }, sec); kapi.veriAc(); kapi.sorularAc(); await p.waitForFunction(() => EKQ.length === 1); await p.waitForTimeout(400);
  await p.keyboard.type("ilk harfler"); const v = await oku(p, sec); assert.deepEqual([v.deger, v.odak, v.gorunur], ["ilk harfler", true, true], rota + ": odak ve ilk harfler korunur"); await c.close(); }
assert.deepEqual(hata, []); await b.close(); console.log("yazi-korunur-web: GEÇTİ");
