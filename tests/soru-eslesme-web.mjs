// Web: ekrandaki soru, şık, doğru cevap, çözüm ve sonuç kaydı AYNI soruya mı ait? · Gerçek Chromium + gerçek index.html + GERÇEK sunucu kodu (bellek içi D1).
// Her sorunun şıkları ve çözümü kendi kimliğini taşır; ayrıca sunucu yanıtları bilerek geciktirilir (hızlı geçişte karışma var mı?).
// Çalıştırma: CHROME_YOLU=... node tests/soru-eslesme-web.mjs
import { createRequire } from "module"; import http from "node:http"; import { readFileSync } from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { kur, tohumla } from "./yardim/soru-v2.mjs";
import { onRequest as sorularUcu } from "../functions/api/sorular.js";
const pw = createRequire(process.cwd() + "/")("playwright"), KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const T = await kur(); await T.hazirla();
tohumla(T.DB, 6, { onek: "esl-t", s: "turkce", konular: ["Paragraf"] }); tohumla(T.DB, 6, { onek: "esl-m", s: "mat", konular: ["Sayılar"] });
T.DB.db.exec("UPDATE soru SET kaynak = 'ai'");   // sayfada gömülü olmayan soru: metin /api/sorular'dan gelir
const A = new Map(T.DB.db.prepare("SELECT id, a FROM soru").all().map(r => [r.id, r.a]));
const kul = await T.giris("eslesme@ornek.com"); T.premiumYap(kul.kid);
const html = readFileSync(KOK + "/index.html", "utf8");
const srv = http.createServer((q, r) => { if (q.url.split("?")[0] === "/") { r.setHeader("content-type", "text/html; charset=utf-8"); return r.end(html); } r.statusCode = 404; r.end(); });
await new Promise(r => srv.listen(0, "127.0.0.1", r));
const b = await pw.chromium.launch({ executablePath: process.env.CHROME_YOLU || undefined, args: ["--no-sandbox"] });
let gecen = 0, kalan = 0; const t = (ad, ok, ek = "") => { ok ? gecen++ : kalan++; console.log((ok ? "GEÇTİ " : "KALDI ") + ad + (ok ? "" : " · " + JSON.stringify(ek))); };
const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", reducedMotion: "reduce" }), p = await c.newPage(), hata = []; p.on("pageerror", e => hata.push(e.message));
await c.addInitScript(() => { for (const k of ["ake.intro", "ake.intro3d", "ake.acilis.goruldu"]) localStorage.setItem(k, "1"); });
await c.route(/https?:\/\/(?!127)/, r => r.abort());
let gecikme = 0; const J = (o, s = 200) => ({ status: s, contentType: "application/json", body: JSON.stringify(o) });
await p.route("**/api/**", async r => {
  const y = new URL(r.request().url()).pathname;
  if (y === "/api/sorular") { const s = await sorularUcu({ request: new Request("https://akeakademi.com/api/sorular"), env: T.env }); return r.fulfill({ status: 200, contentType: "application/json", body: await s.text() }); }
  if (y.startsWith("/api/soru/")) { const ad = y.slice(10), g = JSON.parse(r.request().postData() || "{}"), s = await T.api(ad, { m: r.request().method(), govde: g, cookie: kul.cookie });
    if (gecikme && ad === "web-cevap") await new Promise(f => setTimeout(f, gecikme)); return r.fulfill({ status: s.s, contentType: "application/json", body: s.t }); }
  if (y === "/api/hesap/ben") return r.fulfill(J({ kullanici: { id: kul.kid, eposta: "eslesme@ornek.com", ad: "T" }, paket: { plan: "premium", bitis: "2099-01-01", kod: "T" }, kullanim: { mesaj: 0, guclu: 0 }, limit: { mesaj: 0, guclu: 0 }, ucretsiz: { sinirsiz: true }, ayar: { google: false, eposta: true } }));
  return r.fulfill(J({}, y.startsWith("/api/hesap/veri") ? 200 : 404));
});
await p.goto(`http://127.0.0.1:${srv.address().port}/#bugun`);
await p.waitForFunction(() => typeof HESAP !== "undefined" && HESAP.hazir && EKQ.length === 12, null, { timeout: 15000 });
const idler = await p.evaluate(() => EKQ.map(q => q.id));
t("sunucudaki 12 soru sayfaya cevapsız geldi", idler.length === 12 && await p.evaluate(() => EKQ.every(q => q.a === undefined && q.x === undefined)), idler);
const baslat = (mod, ids) => p.evaluate(([mod, ids]) => { RUN = null; UI.modal = null; const qs = ids.map(findQ); baslatRun({ kind: mod === "exam" ? "exam" : "practice", title: "T", mode: mod, qs, secs: [{ n: "T", from: 0, to: qs.length }], dur: mod === "exam" ? 30 : 0 }); }, [mod, ids]);
const ekran = () => p.evaluate(() => { const y = s => (document.querySelector(s) || {}).innerText || ""; return { i: RUN.cur, id: RUN.qs[RUN.cur].id, soru: y(".run .qtext") || y(".qsoru"), o: [...document.querySelectorAll(".run .opt")].map(e => ({ oi: +e.dataset.o, m: e.querySelector(".ot").innerText.trim(), d: e.classList.contains("right"), y: e.classList.contains("wrong"), h: e.querySelector(".bub").innerText.trim() })), res: y(".expl .res"), coz: y(".expl p") }; });
const cozuldu = i => p.waitForFunction(i => RUN && RUN.rev[i] === true && document.querySelector(".expl"), i, { timeout: 8000 });

/* 1) alıştırma: 12 soru, karışık sırada, gerçek dokunma; yanıt 250 ms geç gelir */
await baslat("study", idler); gecikme = 250; const secim = {}; let kotu = [];
for (let k = 0; k < 12; k++) {
  const i = k * 5 % 12; await p.evaluate(i => moveTo(i), i); let e = await ekran();
  if (!e.soru.includes("Soru metni " + e.id) || e.o.length !== 5 || !e.o.every(o => o.m === `secenek-${e.id}-${o.oi}`)) kotu.push(["soru/şık", e]);
  const s = k % 2 ? A.get(e.id) : (A.get(e.id) + 2) % 5; secim[e.id] = s;
  await p.click(`.run .opt[data-o="${s}"]`); await p.click('.run [data-a="answer"]');
  if (k === 3) { await p.evaluate(() => moveTo(RUN.cur + 1)); await p.waitForTimeout(500); const y = await ekran(); if (y.coz) kotu.push(["cevap beklerken geçilen soruda çözüm açıldı", y]); await p.evaluate(i => moveTo(i), i); }
  await cozuldu(i); e = await ekran(); const d = e.o.find(o => o.d), y = e.o.find(o => o.y);
  if (!d || d.oi !== A.get(e.id) || !e.coz.includes("COZUM-" + e.id) || (s === A.get(e.id) ? y || !e.res.startsWith("Doğru") : !y || y.oi !== s || !e.res.includes("Doğru cevap " + d.h))) kotu.push(["çözüm", e]);
}
gecikme = 0; t("alıştırma: 12 soruda metin, şık, doğru şık, sonuç yazısı ve çözüm aynı soruya ait (yanıtlar gecikmeli, sıra karışık)", !kotu.length, kotu);
await p.reload(); await p.waitForFunction(() => typeof HESAP !== "undefined" && HESAP.hazir && EKQ.length === 12, null, { timeout: 15000 });
const saklanan = await p.evaluate(() => { const r = RUN || (typeof loadRun === "function" ? loadRun() : null) || JSON.parse(localStorage.getItem("ake.run") || "null"); return r && r.qs ? r.qs.map((q, i) => [q.id || q, r.ans[i], q.a, q.x]) : null; });
t("yenilemeden sonra seçimler kendi sorusunda", !!saklanan && saklanan.length === 12 && saklanan.every(([id, s]) => s === secim[id]), saklanan);
const defter = await p.evaluate(() => Object.entries(S.mistakes).map(([id, m]) => [id, m.q.id, m.q.a, m.q.x, m.last, m.q.o[0]]));
t("yanlış defteri: 6 kayıt; soru, doğru şık, çözüm ve verilen cevap aynı soruya ait", defter.length === 6 && defter.every(([id, q, a, x, l, o]) => q === id && a === A.get(id) && x === "COZUM-" + id && l === secim[id] && o === `secenek-${id}-0`), defter);

/* 2) deneme: sonuç ve inceleme */
const ids = idler.slice().reverse(); await baslat("exam", ids); const ds = {};
for (let i = 0; i < 10; i++) { await p.evaluate(i => moveTo(i), i); const s = (A.get(ids[i]) + (i % 3)) % 5; ds[ids[i]] = s; await p.click(`.run .opt[data-o="${s}"]`); }
t("deneme bitmeden hiçbir soruda cevap yok", await p.evaluate(() => RUN.qs.every(q => q.a === undefined)));
await p.evaluate(() => { finishRun(false); }); await p.waitForFunction(() => !RUN && S.exams.length > 0, null, { timeout: 10000 });
const s = await p.evaluate(() => { const e = S.exams[S.exams.length - 1]; return { d: e.d, y: e.y, b: e.b, qs: e.qs.map(q => ({ id: q.id, a: q.a, x: q.x, your: q.your })) }; });
t("sonuç kaydı: her satırda kendi doğru şıkkı, çözümü ve cevabı", s.qs.length === 12 && s.qs.every((q, i) => q.id === ids[i] && q.a === A.get(q.id) && q.x === "COZUM-" + q.id && (q.your ?? null) === (ds[q.id] ?? null)), s);
t("sayılar cevaplardan çıkıyor: 4 doğru, 6 yanlış, 2 boş", s.d === 4 && s.y === 6 && s.b === 2, s);
const inc = await p.evaluate(() => { const d = document.createElement("div"), e = S.exams[S.exams.length - 1]; d.innerHTML = e.qs.map(reviewItem).join(""); return [...d.querySelectorAll("details")].map(x => ({ q: x.querySelector(".qtext").textContent, dogru: x.querySelector(".opt.right .ot").textContent, coz: x.querySelector(".rvb p").textContent })); });
t("inceleme ekranı: soru, doğru şık ve çözüm aynı kimlikte", inc.every((x, i) => x.q.includes(ids[i]) && x.dogru === `secenek-${ids[i]}-${A.get(ids[i])}` && x.coz.includes("COZUM-" + ids[i])), inc);
t("sayfa hatası yok", !hata.length, hata);
await b.close(); srv.close(); console.log(`\n${gecen} geçti, ${kalan} kaldı`); process.exit(kalan ? 1 : 0);
