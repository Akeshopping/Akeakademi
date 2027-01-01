// Ücretsiz test hakkı BAŞLARKEN ayrılır (soru sayısı kadar, yarım bırakılan geri verilmez). Bu kasıtlı rezervasyon öğrenciye başlamadan açıkça gösterilmeli;
// onaylanmadan hak düşmemeli; "Kaydet ve çık" + "Devam et" ikinci kez hak düşmemeli. Gerçek Chromium + gerçek index.html + SENTETİK arka uç.
// Çalıştırma: node tests/kota-rezervasyon-bildirim.mjs
import { createRequire } from "module"; import http from "node:http"; import { readFileSync } from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { anahtarEnjekte } from "./yardimci/web-sahte.mjs";
const require = createRequire(process.cwd() + "/"); const pw = require("playwright");
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const srv = http.createServer((q, r) => { const f = q.url.split("?")[0]; if (f === "/" || f === "/index.html") { r.setHeader("content-type", "text/html; charset=utf-8"); return r.end(readFileSync(KOK + "/index.html")); } r.statusCode = 404; r.end(); });
await new Promise(r => srv.listen(0, "127.0.0.1", r)); const URL0 = "http://127.0.0.1:" + srv.address().port + "/";
const b = await pw.chromium.launch(process.env.CHROME_YOLU ? { executablePath: process.env.CHROME_YOLU } : {}); let gecen = 0, kalan = 0;
const t = (ad, ok, ek = "") => { ok ? gecen++ : kalan++; console.log(ok ? "GEÇTİ " : "KALDI ", ad, ok ? "" : ek); };
const J = (o, st = 200) => ({ status: st, contentType: "application/json", body: JSON.stringify(o) });
const KULLANICI = { id: "k1", eposta: "test@ornek.com", ad: "Test" };

async function sayfa(ucretli) {
  const c = await b.newContext({ viewport: { width: 1200, height: 900 }, serviceWorkers: "block", reducedMotion: "reduce" });
  const p = await c.newPage(), kota = []; let serbest = { sinirsiz: false, limit: { soru: 20, deneme: 1 }, kalanSoru: 20, kalanDeneme: 1 };
  await p.route("**/api/**", async r => {
    const u = new URL(r.request().url()), y = u.pathname.replace("/api/hesap/", "");
    if (!u.pathname.startsWith("/api/hesap/")) return r.fulfill(J({}, 404));
    if (y === "ben") return r.fulfill(J({ kullanici: KULLANICI, paket: ucretli ? { plan: "premium", bitis: "2099-01-01", kod: "T" } : null, kullanim: { mesaj: 0, guclu: 0 }, limit: { mesaj: 0, guclu: 0 }, ucretsiz: ucretli ? { sinirsiz: true } : { ...serbest }, ayar: { google: false, eposta: true } }));
    if (y === "kota" && r.request().method() === "POST") {
      const g = JSON.parse(r.request().postData() || "{}"); kota.push(g);
      if (g.tur === "deneme") { serbest.kalanDeneme--; return r.fulfill(J({ ...serbest, verildi: 1 })); }
      const v = Math.min(g.adet, serbest.kalanSoru); if (v < 1) return r.fulfill(J({ error: "limit", ...serbest }, 402));
      serbest.kalanSoru -= v; return r.fulfill(J({ ...serbest, verildi: v }));
    }
    return r.fulfill(J({}, y === "veri" ? 200 : 404));
  });
  await anahtarEnjekte(p);
  await p.goto(URL0 + "#bugun", { waitUntil: "load" }); await p.waitForFunction(() => HESAP.hazir, null, { timeout: 8000 }); await p.waitForTimeout(400);
  return { c, p, kota };
}
const dene = (p, n, mod = "study") => p.evaluate(async ([n, mod]) => {
  RUN = null; UI.modal = null; const qs = BANK.filter(x => !x.p && x.o && x.o.length >= 4).slice(0, n).map((x, i) => Object.assign({}, x, { id: "R-" + i }));
  startRun({ kind: mod === "exam" ? "exam" : "practice", title: "Test", mode: mod, qs, secs: [{ n: "T", from: 0, to: qs.length }], dur: mod === "exam" ? 5 : 0 });
  await new Promise(r => setTimeout(r, 400)); return { run: RUN ? RUN.qs.length : 0, modal: UI.modal ? UI.modal.title : null, govde: UI.modal ? UI.modal.body : "" };
}, [n, mod]);

/* 1) ücretsiz: başlamadan açık bildirim, onay gelmeden hak düşmez */
{ const s = await sayfa(false); const r = await dene(s.p, 10);
  t("1a başlamadan bildirim penceresi açıldı, test henüz başlamadı", r.run === 0 && /hak/i.test(r.modal || ""), JSON.stringify(r));
  t("1b bildirim: kaç hak ayrılacağı, bugünkü kalan, geri verilmeyeceği, devam yolu", /10 soru/.test(r.govde) && /20/.test(r.govde) && /geri verilmez/.test(r.govde) && /Kaydet ve çık/.test(r.govde), r.govde);
  t("1c onaydan önce kota çağrısı YOK", s.kota.length === 0, JSON.stringify(s.kota));
  await s.p.evaluate(() => ACT.modalClose()); t("1d vazgeçince hak düşmedi, test yok", s.kota.length === 0 && (await s.p.evaluate(() => !RUN)), JSON.stringify(s.kota));
  await dene(s.p, 10); await s.p.evaluate(() => ACT.kotaOnayla()); await s.p.waitForTimeout(500);
  t("1e onayla: tek kota çağrısı (10 soru) ve test başladı", s.kota.length === 1 && s.kota[0].adet === 10 && (await s.p.evaluate(() => RUN && RUN.qs.length)) === 10, JSON.stringify(s.kota));
  /* bir soru çöz, kaydet ve çık, sayfayı yenile, devam et: ikinci hak düşmez */
  await s.p.evaluate(() => { pickAnswer(RUN.qs[0].a); ACT.answer(); ACT.runSaveExit(); }); await s.p.reload({ waitUntil: "load" });
  await s.p.waitForFunction(() => HESAP.hazir, null, { timeout: 8000 }); await s.p.evaluate(() => ACT.resume()); await s.p.waitForTimeout(400);
  t("1f 'Kaydet ve çık' sonrası devam: yeni hak düşmedi, ilerleme duruyor", s.kota.length === 1 && (await s.p.evaluate(() => RUN && RUN.ans.filter(a => a != null).length)) === 1, JSON.stringify(s.kota));
  await s.c.close(); }

/* 2) kalan hak testten azsa: bildirim gerçekten verilecek adedi söyler */
{ const s = await sayfa(false); await dene(s.p, 15); await s.p.evaluate(() => ACT.kotaOnayla()); await s.p.waitForTimeout(400);
  const r = await dene(s.p, 10); t("2 kalan 5 iken 10 soruluk test: bildirim 5 soru diyor", /5 soru/.test(r.govde) && /Bugün kalan hakkın: 5/.test(r.govde), r.govde); await s.c.close(); }

/* 4) yarım test, yeni test GERÇEKTEN başlayana kadar silinmez: hak penceresinde vazgeçmek ya da hakkın bitmiş olması eski testi yok etmez */
{ const s = await sayfa(false), bekle = () => s.p.waitForTimeout(400), yarim = () => s.p.evaluate(() => { const K = Object.keys(localStorage).map(k => localStorage.getItem(k)).some(v => /"R-0"/.test(v || "")); return { baslik: RUN && RUN.title, cevap: RUN ? RUN.ans.filter(a => a != null).length : 0, kayitli: K }; });
  const yeni = n => s.p.evaluate(n => { const qs = BANK.filter(x => !x.p && x.o && x.o.length >= 4).slice(30, 30 + n); startRun({ kind: "practice", title: "Yeni test", mode: "study", qs }); }, n);
  await dene(s.p, 15); await s.p.evaluate(() => ACT.kotaOnayla()); await bekle(); await s.p.evaluate(() => { pickAnswer(RUN.qs[0].a); ACT.runSaveExit(); });
  await yeni(5); await s.p.evaluate(() => ACT.runReplace()); await bekle(); await s.p.evaluate(() => ACT.modalClose()); let y = await yarim();
  t("4a 'Yenisini başlat' sonrası hak penceresinde vazgeçince yarım test duruyor", y.baslik === "Test" && y.cevap === 1 && y.kayitli, JSON.stringify(y));
  await s.p.evaluate(() => { ACT.resume(); ACT.runSaveExit(); }); await yeni(5); await s.p.evaluate(() => { if (UI.pendingRun) ACT.runReplace(); }); await bekle(); await s.p.evaluate(() => { if (UI.kotaBekleyen) ACT.kotaOnayla(); }); await bekle(); y = await yarim();
  t("4b yeni test başlayınca eskisinin yerini alır", y.baslik === "Yeni test" && s.kota.length === 2, JSON.stringify([y, s.kota.length]));
  await s.p.evaluate(() => { pickAnswer(RUN.qs[0].a); ACT.runSaveExit(); }); await yeni(5); await s.p.evaluate(() => ACT.runReplace()); await bekle(); y = await yarim(); const m = await s.p.evaluate(() => UI.modal && UI.modal.title + " " + UI.modal.body + JSON.stringify(UI.modal.btns || UI.modal.b || UI.modal));
  t("4c günlük hak bitmişken yeni test istenirse yarım test duruyor", y.baslik === "Yeni test" && y.cevap === 1, JSON.stringify(y));
  t("4d hak bitti penceresi yarım teste dönüş yolu verir", /resume/.test(m || "") && /yarım/i.test(m || ""), String(m).slice(0, 300)); await s.c.close(); }

/* 4e) bildirim balonu, açık pencerenin düğmelerini örtmez */
{ const s = await sayfa(false); await s.p.setViewportSize({ width: 390, height: 844 }); await dene(s.p, 10); await s.p.evaluate(() => ACT.kotaOnayla()); await s.p.waitForTimeout(400); await s.p.evaluate(() => { ACT.runSaveExit(); startRun({ kind: "practice", title: "Yeni test", mode: "study", qs: BANK.slice(30, 35) }); toast("Yeni rozet: İlk adım"); }); await s.p.waitForTimeout(300);
  const o = await s.p.evaluate(() => { const T = document.querySelector(".toast").getBoundingClientRect(), D = [...document.querySelectorAll(".modal .acts .btn")].map(e => e.getBoundingClientRect()); return D.length && D.every(r => r.bottom <= T.top || r.top >= T.bottom || r.right <= T.left || r.left >= T.right); });
  t("4e bildirim balonu pencerenin düğmelerini örtmüyor", o === true); await s.c.close(); }

/* 5) Paketler: Premium üyenin "Hesabımda yönet" düğmesi açık ve koyu temada okunur (WCAG AA 4,5) */
{ const s = await sayfa(true); for (const tema of ["light", "dark"]) { await s.p.evaluate(t => { document.documentElement.dataset.theme = t; location.hash = "premium"; }, tema); await s.p.waitForTimeout(500);
  const o = await s.p.evaluate(() => { const e = [...document.querySelectorAll(".uy-ozet a.btn")].find(x => /Hesabımda yönet/.test(x.textContent)), c = getComputedStyle(e), P = v => (v.match(/[\d.]+/g) || []).map(Number), L = ([r, g, b]) => { const f = v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); }, a = L(P(c.color)), ZE = (() => { for (let x = e; x; x = x.parentElement) { const k = getComputedStyle(x); if (k.backgroundImage !== "none") return "resim"; const q = P(k.backgroundColor); if (q[3] === undefined || q[3] === 1) return k.backgroundColor; if (q[3] > 0) return "yarı saydam"; } return "yok"; })(), z = /^rgb/.test(ZE) ? L(P(ZE)) : NaN; return { oran: (Math.max(a, z) + .05) / (Math.min(a, z) + .05), yazi: c.color, zemin: ZE }; });
  t(`5 ${tema}: düğme yazısı okunuyor`, o.oran >= 4.5   /* saydam düğmede ilk dolu üst zemin ölçülür */, JSON.stringify(o)); } await s.c.close(); }

/* 6) Deneme notu: soru kalıpları kapalıyken "yeni soru üretilir" demez */
{ const s = await sayfa(false); await s.p.evaluate(() => { location.hash = "deneme"; }); await s.p.waitForTimeout(500); const r = await s.p.evaluate(() => ({ acik: GEN_ACIK, metin: document.querySelector("main").innerText })); t("6 deneme notu gerçek davranışı anlatır", r.acik === /yeni soru üretilir/.test(r.metin), String(r.acik)); await s.c.close(); }

/* 3) deneme: aylık 1 hak */
{ const s = await sayfa(false); const r = await dene(s.p, 5, "exam"); t("3 deneme bildirimi: 1 deneme hakkı, onaydan önce kota yok", /1 deneme hakkı/.test(r.govde) && s.kota.length === 0 && r.run === 0, JSON.stringify({ r, kota: s.kota })); await s.c.close(); }

/* 4) ücretli: bildirim yok, hak çağrısı yok */
{ const s = await sayfa(true); const r = await dene(s.p, 10); t("4 ücretli: bildirim yok, test başladı, kota çağrısı yok", r.run === 10 && !r.modal && s.kota.length === 0, JSON.stringify({ r, kota: s.kota })); await s.c.close(); }

console.log(`\n${gecen} geçti, ${kalan} kaldı`); await b.close(); srv.close(); process.exit(kalan ? 1 : 0);
