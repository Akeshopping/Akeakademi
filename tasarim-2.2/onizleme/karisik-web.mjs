// Öneriler bitince ana sayfadan başlayan karışık test, web tarafı: uygulamanın izlediği kural (mobile/test/karisik_test_test.dart) burada sitenin kendisinden doğrulanır.
// Gerçek index.html, sahte sunucu, uydurma hesap; ağ ve gerçek veri yok. node tasarim-2.2/onizleme/karisik-web.mjs (CHROME_YOLU gerekebilir)
import { createRequire } from "module"; import http from "node:http"; import { readFileSync } from "node:fs";
const require = createRequire(process.cwd() + "/"), pw = require("playwright"), KOK = process.cwd();
const TUR = { webp: "image/webp", svg: "image/svg+xml", woff2: "font/woff2", js: "text/javascript", json: "application/json" };
const DERS = ["turkce", "mat", "geo", "fizik", "kimya", "biyoloji", "amat"], SORULAR = DERS.flatMap(s => Array.from({ length: 6 }, (_, i) => ({ id: `k-${s}-${i}`, s, t: "Konu", d: 2, q: `Soru ${s} ${i}`, o: ["1", "2", "3", "4", "5"] })));
let hak = 20, acilan = [];
const srv = http.createServer((q, r) => {
  const p = q.url.split("?")[0], J = (k, o) => { r.writeHead(k, { "content-type": "application/json" }); r.end(JSON.stringify(o)); };
  if (p === "/") { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); return r.end(readFileSync("index.html")); }
  if (p === "/api/hesap/ben") return J(200, { kullanici: { id: "ornek", ad: "Örnek", eposta: "o@ornek.test" }, paket: null, kullanim: {}, limit: {}, ucretsiz: { kalanSoru: hak, kalanDeneme: 1 }, ayar: {} });
  if (p.startsWith("/api/hesap/veri")) return q.method === "GET" ? J(200, { alanlar: { profile: { _u: 1, profile: { name: "Örnek", ok: true, alan: "SAY", gunluk: 40 } }, stats: { _u: 1, _g: 1, _ev: [], daily: {}, topic: {}, tr: {} }, exams: { _u: 1, exams: [] }, mistakes: { _u: 1, mistakes: {} }, plan: { _u: 1, plan: { tasks: [] } } }, u: { profile: 1, stats: 1, exams: 1, mistakes: 1, plan: 1 } }) : J(200, { ok: true, u: Date.now() });
  if (p === "/api/sorular") return J(200, { sorular: SORULAR, izinli: SORULAR.map(x => x.id), s: 1 });
  if (p === "/api/soru/web-calisma") { let g = ""; q.on("data", x => g += x); return q.on("end", () => { const b = JSON.parse(g), v = Math.min(b.sorular.length, hak), t = acilan.some(a => a[0] === b.calisma); if (!t && v < 1) return J(402, { error: "limit", kalanSoru: 0, kalanDeneme: 1 }); if (!t) { hak -= v; acilan.push([b.calisma, v]); } J(200, { calisma: b.calisma, verildi: v, izinli: v, tekrar: t, kalanSoru: hak, kalanDeneme: 1 }); }); }
  if (p.startsWith("/api/")) return J(404, { error: "yok" });
  try { const b = readFileSync(KOK + p); r.writeHead(200, { "content-type": TUR[p.split(".").pop()] || "text/plain" }); r.end(b); } catch (e) { r.writeHead(404); r.end(); }
}).listen(0); await new Promise(o => srv.on("listening", o));
const br = await pw.chromium.launch({ executablePath: process.env.CHROME_YOLU, args: ["--no-sandbox"] });
let kotu = 0; const bak = (ad, b, g) => { const ok = JSON.stringify(b) === JSON.stringify(g); if (!ok) kotu++; console.log(ok ? "GEÇTİ" : "KALDI", "|", ad, ok ? "" : `| ${JSON.stringify(g)} beklenen ${JSON.stringify(b)}`); };
async function sayfa(h) {   // önerilen iki konusu bitmiş, hedefi süren öğrenci
  hak = h; acilan = [];
  const c = await br.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", timezoneId: "Europe/Istanbul", locale: "tr-TR" });
  await c.addInitScript(() => { localStorage.setItem("ake.intro", "1"); localStorage.setItem("ake.acilis", "yok"); }); await c.route(/^https:\/\//, r => r.fulfill({ status: 200, body: "", contentType: "text/css" }));
  const p = await c.newPage(); p.on("pageerror", e => { kotu++; console.log("SAYFA HATASI", e.message); }); await p.goto(`http://localhost:${srv.address().port}/#bugun`);
  await p.waitForFunction(() => HESAP.hazir && cloud.state === "cloud" && allQ().length > 0 && LS.get("ake.gp")); await p.waitForTimeout(300);
  await p.evaluate(() => { const w = JSON.parse(LS.get("ake.gp")).w; S.daily[dayKey()] = { q: 19, c: 0, tp: Object.fromEntries(w.map(x => [x.s + "|" + x.t, 10])) }; render(); }); return p;
}
const D = ".rota-odak .rota-e .btn.pri", dur = p => p.evaluate(() => ({ kosu: RUN && RUN.qs.length, icinde: !!UI.inRun, pencere: UI.modal ? document.querySelector("[role=dialog] h2, .modal h2").innerText : null }));
{ const p = await sayfa(12);
  bak("öneriler bitti: kart", "Sırada karışık test", await p.evaluate(() => document.querySelector(".rota-odak .hedef-alt").innerText.trim()));
  await p.click(D); await p.waitForTimeout(200);
  bak("ücretsiz: hak önce gösterilir, henüz düşmez", [{ kosu: null, icinde: false, pencere: "Bu test günlük hakkından düşer" }, 12, 0], [await dur(p), hak, acilan.length]);
  await p.getByRole("button", { name: "Vazgeç" }).click(); await p.waitForTimeout(150); bak("vazgeçince test yok, hak aynı", [null, 12], [(await dur(p)).kosu, hak]);
  await p.click(D); await p.waitForTimeout(150); await p.getByRole("button", { name: /Başla · 12 soru hakkı/ }).dblclick().catch(() => {}); await p.waitForTimeout(500);
  bak("onayla başlar; çift tıklama tek çalışma, tek hak", [{ kosu: 12, icinde: true, pencere: null }, 0, 1], [await dur(p), hak, acilan.length]); await p.context().close(); }
{ const p = await sayfa(0); await p.click(D); await p.waitForTimeout(400); bak("hak dolu: sınır penceresi, test yok", [{ kosu: null, icinde: false, pencere: "Bugünkü ücretsiz sorun bitti" }, 0], [await dur(p), acilan.length]); await p.context().close(); }
{ const p = await sayfa(20); const kur = () => p.evaluate(() => { startRun({ kind: "practice", title: "Karma test", mode: "study", qs: allQ().slice(0, 5) }); });
  await kur(); await p.waitForTimeout(150); await p.getByRole("button", { name: /Başla · 5/ }).click(); await p.waitForTimeout(400); await p.evaluate(() => { RUN.ans[0] = 1; UI.inRun = false; saveRun(); render(); });
  const id = await p.evaluate(() => RUN.id), quick = () => p.evaluate(() => ACT.quick({ k: "mix" }));
  await quick(); await p.waitForTimeout(150); bak("yarım test: üç seçenek", ["Yarım kalan oturum var", ["Vazgeç", "Eskisine devam et", "Yenisini başlat"]], [(await dur(p)).pencere, await p.evaluate(() => UI.modal.btns ? UI.modal.btns.map(b => b.l) : [...document.querySelectorAll("[role=dialog] button")].map(b => b.innerText.trim()).filter(x => /Vazgeç|Eskisine|Yenisini/.test(x)))]);
  await p.getByRole("button", { name: "Vazgeç" }).click(); await p.waitForTimeout(150); bak("vazgeç: aynı oturum, aynı cevap, aynı hak", [id, 1, 15, 1], [...(await p.evaluate(() => [RUN.id, RUN.ans.filter(a => a != null).length])), hak, acilan.length]);
  await quick(); await p.getByRole("button", { name: "Eskisine devam et" }).click(); await p.waitForTimeout(150); bak("eskisine devam: aynı oturum açılır, hak düşmez", [id, true, 15], [...(await p.evaluate(() => [RUN.id, UI.inRun])), hak]);
  await p.evaluate(() => { UI.inRun = false; render(); }); await quick(); await p.getByRole("button", { name: "Yenisini başlat" }).click(); await p.waitForTimeout(150); bak("yenisini başlat: hak yine önce gösterilir", "Bu test günlük hakkından düşer", (await dur(p)).pencere);
  await p.getByRole("button", { name: /Başla · 15/ }).click(); await p.waitForTimeout(400); bak("yeni test başladı, hak bir kez düştü", [true, 15, 0, 2], [await p.evaluate(i => RUN.id !== i, id), (await dur(p)).kosu, hak, acilan.length]); await p.context().close(); }
await br.close(); srv.close(); console.log(kotu ? `${kotu} fark` : "Web: karışık test kuralı doğrulandı"); process.exit(kotu ? 1 : 0);
