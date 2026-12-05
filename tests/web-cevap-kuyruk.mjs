// Web cevap kuyruğu regresyonu: webde çözülen soru /api/soru/web-cevap ucuna GİDER (Premium rota/analiz aynı tabloyu okur),
// çevrimdışıyken kuyrukta bekler, tekrar gönderimde çift gitmez, hesaplar karışmaz. Gerçek Chromium + gerçek index.html + SENTETİK arka uç.
// Çalıştırma: node tests/web-cevap-kuyruk.mjs   (Playwright + chromium gerekir)
import { createRequire } from "module"; import http from "node:http"; import { readFileSync } from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const require = createRequire(process.cwd() + "/"); const pw = require("playwright");
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const srv = http.createServer((q, r) => { const f = q.url.split("?")[0]; if (f === "/" || f === "/index.html") { r.setHeader("content-type", "text/html; charset=utf-8"); return r.end(readFileSync(KOK + "/index.html")); } r.statusCode = 404; r.end(); });
await new Promise(r => srv.listen(0, "127.0.0.1", r)); const URL0 = "http://127.0.0.1:" + srv.address().port + "/";
const b = await pw.chromium.launch(process.env.CHROME_YOLU ? { executablePath: process.env.CHROME_YOLU } : {}); let gecen = 0, kalan = 0;
const t = (ad, ok, ek = "") => { ok ? gecen++ : kalan++; console.log(ok ? "GEÇTİ " : "KALDI ", ad, ok ? "" : ek); };
const J = (o, st = 200) => ({ status: st, contentType: "application/json", body: JSON.stringify(o) });
const PAKET = { plan: "premium", bitis: "2099-01-01", kod: "TEST-KOD" };

/* durum.kullanici: { id, eposta }; durum.web: "ok" | "ag" (bağlantı kopar) | 404 | 401 | 400 */
async function sayfa(durum, c0) {
  const c = c0 || await b.newContext({ viewport: { width: 1200, height: 900 }, serviceWorkers: "block", reducedMotion: "reduce" });
  const p = await c.newPage(), web = [], hatalar = [];
  p.on("pageerror", e => hatalar.push(e.message));
  await p.route("**/api/**", async r => {
    const u = new URL(r.request().url()), y = u.pathname;
    if (y === "/api/soru/web-cevap") {
      web.push({ h: durum.kullanici && durum.kullanici.id, g: JSON.parse(r.request().postData() || "{}") });
      if (durum.web === "ag") return r.abort("failed");
      if (durum.web === "ok") return r.fulfill(J({ kaydedilen: 1, tekrar: 0, atlanan: 0 }));
      return r.fulfill(J({ error: "x" }, durum.web));
    }
    if (y === "/api/hesap/ben") return r.fulfill(J({ kullanici: durum.kullanici, paket: PAKET, kullanim: { mesaj: 0, guclu: 0 }, limit: { mesaj: 0, guclu: 0 }, ucretsiz: { sinirsiz: true }, ayar: { google: false, eposta: true } }));
    if (y.startsWith("/api/hesap/veri")) return r.fulfill(J({}, 200));
    if (y === "/api/hesap/sil") return r.fulfill(J({ ok: true }));
    return r.fulfill(J({}, 404));
  });
  await p.goto(URL0 + "#bugun", { waitUntil: "load" });
  await p.waitForFunction(() => HESAP.hazir, null, { timeout: 8000 }); await p.waitForTimeout(400);
  return { c, p, web, hatalar };
}
const coz = (p, n, { yanlis = [], gen = [] } = {}) => p.evaluate(async ([n, yanlis, gen]) => {
  RUN = null; UI.modal = null;
  const qs = BANK.filter(x => !x.p && x.o && x.o.length >= 4).slice(0, n).map((x, i) => Object.assign({}, x, { id: "WEBQ-" + i }, gen.includes(i) ? { gen: "uretilmis" } : {}));
  startRun({ kind: "practice", title: "Test", mode: "study", qs, secs: [{ n: "T", from: 0, to: qs.length }], dur: 0 });
  await new Promise(r => setTimeout(r, 400));
  const secimler = [];
  for (let i = 0; i < qs.length; i++) { RUN.cur = i; const o = yanlis.includes(i) ? (RUN.qs[i].a + 1) % RUN.qs[i].o.length : RUN.qs[i].a; secimler.push(o); pickAnswer(o); }
  return { id: RUN.id, secimler };
}, [n, yanlis, gen]);
const kuyruk = p => p.evaluate(() => { try { return JSON.parse(localStorage.getItem("ake.wq") || "[]"); } catch (e) { return "bozuk"; } });
const tum = web => web.flatMap(x => x.g.cevaplar || []);

/* 1) çözülen soru web-cevap ucuna gider: seçilen ORİJİNAL şık, çalışma = RUN.id; üretilmiş (gen) soru gitmez; istemci doğruluk göndermez */
{ const d = { kullanici: { id: "k1", eposta: "a@ornek.com", ad: "A" }, web: "ok" }; const s = await sayfa(d);
  const r = await coz(s.p, 4, { yanlis: [1], gen: [3] }); await s.p.waitForTimeout(2500);
  const c = tum(s.web);
  t("1a 3 soru (gen hariç) sunucuya gitti", c.length === 3, JSON.stringify(s.web));
  t("1b seçilen şık ve soru kimliği doğru", c.map(x => x.soru).join() === "WEBQ-0,WEBQ-1,WEBQ-2" && c.map(x => x.secim).join() === r.secimler.slice(0, 3).join(), JSON.stringify({ c, r }));
  t("1c çalışma kimliği = RUN.id, yalnız {soru,secim,ts}", s.web.every(x => x.g.calisma === r.id) && c.every(x => Object.keys(x).sort().join() === "secim,soru,ts"), JSON.stringify(s.web));
  t("1d gönderilen kuyruk boşaldı", JSON.stringify(await kuyruk(s.p)) === "[]", JSON.stringify(await kuyruk(s.p)));
  t("1e sayfa hatası yok", s.hatalar.length === 0, s.hatalar.join("|")); await s.c.close(); }

/* 2) çevrimdışı: bağlantı koparsa kuyrukta kalır; çevrimiçi olunca BİR kez gider; ikinci tetiklemede çift gitmez */
{ const d = { kullanici: { id: "k1", eposta: "a@ornek.com", ad: "A" }, web: "ag" }; const s = await sayfa(d);
  await coz(s.p, 3); await s.p.waitForTimeout(2500);
  const q1 = await kuyruk(s.p); t("2a bağlantı yokken 3 cevap kuyrukta, hesaba bağlı", Array.isArray(q1) && q1.length === 3 && q1.every(x => x.h === "k1"), JSON.stringify(q1));
  d.web = "ok"; s.web.length = 0; await s.p.evaluate(() => window.dispatchEvent(new Event("online"))); await s.p.waitForTimeout(1500);
  t("2b çevrimiçi olunca 3 cevap gitti, kuyruk boş", tum(s.web).length === 3 && JSON.stringify(await kuyruk(s.p)) === "[]", JSON.stringify({ web: s.web, q: await kuyruk(s.p) }));
  s.web.length = 0; await s.p.evaluate(() => window.dispatchEvent(new Event("online"))); await s.p.waitForTimeout(1200);
  t("2c ikinci tetiklemede tekrar gönderim yok", s.web.length === 0, JSON.stringify(s.web)); await s.c.close(); }

/* 3) hesap ayrımı: k1'in cevapları k2 oturumunda GÖNDERİLMEZ; k1 dönünce gider */
{ const d = { kullanici: { id: "k1", eposta: "a@ornek.com", ad: "A" }, web: "ag" }; const s = await sayfa(d);
  await coz(s.p, 2); await s.p.waitForTimeout(2200);
  d.kullanici = { id: "k2", eposta: "b@ornek.com", ad: "B" }; d.web = "ok"; s.web.length = 0; await s.p.reload({ waitUntil: "load" });
  await s.p.waitForFunction(() => HESAP.hazir && HESAP.user && HESAP.user.id === "k2", null, { timeout: 8000 }); await s.p.evaluate(() => window.dispatchEvent(new Event("online"))); await s.p.waitForTimeout(2200);
  const qk2 = await kuyruk(s.p);
  t("3a k2 oturumunda k1'in cevabı gönderilmedi", s.web.length === 0, JSON.stringify(s.web));
  t("3b k1'in 2 cevabı kuyrukta bekliyor", Array.isArray(qk2) && qk2.filter(x => x.h === "k1").length === 2, JSON.stringify(qk2));
  d.kullanici = { id: "k1", eposta: "a@ornek.com", ad: "A" }; await s.p.reload({ waitUntil: "load" });
  await s.p.waitForFunction(() => HESAP.hazir && HESAP.user && HESAP.user.id === "k1", null, { timeout: 8000 }); await s.p.evaluate(() => window.dispatchEvent(new Event("online"))); await s.p.waitForTimeout(2200);
  t("3c k1 dönünce 2 cevap k1 oturumuyla gitti", tum(s.web).length === 2 && s.web.every(x => x.h === "k1"), JSON.stringify(s.web)); await s.c.close(); }

/* 4) bayrak kapalı (404) ya da geçersiz (400): kuyruk boşalır, sonsuz yeniden deneme yok; 401'de cevap korunur */
for (const [kod, bosalir] of [[404, true], [400, true], [401, false]]) {
  const d = { kullanici: { id: "k1", eposta: "a@ornek.com", ad: "A" }, web: kod }; const s = await sayfa(d);
  await coz(s.p, 2); await s.p.waitForTimeout(2200); const n1 = s.web.length; await s.p.evaluate(() => window.dispatchEvent(new Event("online"))); await s.p.waitForTimeout(1200);
  const q = await kuyruk(s.p);
  t(`4 ${kod}: kuyruk ${bosalir ? "boşalır" : "korunur"}`, bosalir ? q.length === 0 : q.length === 2, JSON.stringify(q));
  if (bosalir) t(`4 ${kod}: aynı cevaplar tekrar tekrar denenmez`, s.web.length === n1, JSON.stringify({ n1, simdi: s.web.length }));
  await s.c.close(); }

/* 5) hesap silinince o hesabın bekleyen cevapları da silinir; başkasınınki kalır */
{ const d = { kullanici: { id: "k1", eposta: "a@ornek.com", ad: "A" }, web: "ag" }; const s = await sayfa(d);
  await s.p.evaluate(() => localStorage.setItem("ake.wq", JSON.stringify([{ h: "k9", c: "calisma-baska-0123", s: "X1", o: 1, t: 1 }])));
  await coz(s.p, 2); await s.p.waitForTimeout(2200);
  await s.p.evaluate(() => ACT.hesapSilGo()); await s.p.waitForTimeout(800);
  const q = await kuyruk(s.p);
  t("5 silinen hesabın cevapları gitti, başka hesabınki kaldı", Array.isArray(q) && q.length === 1 && q[0].h === "k9", JSON.stringify(q)); await s.c.close(); }

console.log(`\n${gecen} geçti, ${kalan} kaldı`); await b.close(); srv.close(); process.exit(kalan ? 1 : 0);
