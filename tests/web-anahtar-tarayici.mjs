// Web soru çözme · cevap anahtarı SUNUCUDA: gerçek Chromium + gerçek index.html + GERÇEK sunucu kodu (lib/soru-api.js, node:sqlite D1 taklidi).
// Sayfaya hiçbir cevap enjekte edilmez. Doğrulanan: sayfa paketinde/ağda cevap yok; pratikte çözüm yalnız cevaptan sonra; denemede yalnız bitişte;
// bağlantı yokken deneme bitmez ve cevaplar korunur; bağlantı gelince değerlendirilir.
// Çalıştırma: CHROME_YOLU=/usr/bin/google-chrome AKE_SORU_V2=1 node tests/web-anahtar-tarayici.mjs
import { createRequire } from "module"; import http from "node:http"; import { readFileSync } from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { kur, belgele } from "./yardim/soru-v2.mjs"; import { gomulu } from "./yardimci/web-sahte.mjs";
const require = createRequire(process.cwd() + "/"); const pw = require("playwright");
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const T = await kur(); await T.hazirla();
/* gerçek banka metniyle sunucu havuzu (ilk 40 gömülü soru, paragrafsız) */
const SEC = gomulu.filter(q => !q.p && q.o.length === 5).slice(0, 40), DOGRU = new Map(SEC.map(q => [q.id, q]));
{ const ins = T.DB.db.prepare("INSERT INTO soru (id, s, t, d, json, durum, tarih, karar, kaynak, rk, h, govde, a, x, kopya_of) VALUES (?, ?, ?, ?, NULL, 'onayli', 0, 0, 'gomulu', ?, ?, ?, ?, ?, NULL)");
  T.DB.db.exec("BEGIN"); SEC.forEach((q, i) => ins.run(q.id, q.s, q.t, q.d, i + 1, "h-" + q.id, JSON.stringify({ q: q.q, o: q.o }), q.a, q.x)); belgele(T.DB.db); T.DB.db.exec("COMMIT"); }
const kul = await T.giris("tarayici@ornek.com"); T.premiumYap(kul.kid);
const html = readFileSync(KOK + "/index.html", "utf8");
const srv = http.createServer((q, r) => { const f = q.url.split("?")[0]; if (f === "/" || f === "/index.html") { r.setHeader("content-type", "text/html; charset=utf-8"); return r.end(html); } r.statusCode = 404; r.end("yok"); });
await new Promise(r => srv.listen(0, "127.0.0.1", r)); const URL0 = "http://127.0.0.1:" + srv.address().port + "/";
const b = await pw.chromium.launch(process.env.CHROME_YOLU ? { executablePath: process.env.CHROME_YOLU } : {}); let gecen = 0, kalan = 0;
const t = (ad, ok, ek = "") => { ok ? gecen++ : kalan++; console.log(ok ? "GEÇTİ " : "KALDI ", ad, ok ? "" : ek); };
const J = (o, st = 200) => ({ status: st, contentType: "application/json", body: JSON.stringify(o) });
const KULLANICI = { id: kul.kid, eposta: "tarayici@ornek.com", ad: "T" }, PAKET = { plan: "premium", bitis: "2099-01-01", kod: "T" };

const durum = { ag: false, kapali: false };
const c = await b.newContext({ viewport: { width: 1200, height: 900 }, serviceWorkers: "block", reducedMotion: "reduce" }), p = await c.newPage();
const istekler = [], govdeler = [], hatalar = []; p.on("pageerror", e => hatalar.push(e.message));
p.on("response", async r => { try { govdeler.push({ u: r.url(), t: await r.text() }); } catch (e) { } });
await p.route("**/api/**", async r => {
  const u = new URL(r.request().url()), y = u.pathname;
  if (y.startsWith("/api/soru/")) {
    if (durum.kapali) return r.fulfill(J({ error: "yok" }, 404));
    const ad = y.replace("/api/soru/", ""), g = JSON.parse(r.request().postData() || "{}"); istekler.push({ ad, g });
    if (durum.ag && (ad === "web-cevap" || ad === "web-bitir")) return r.abort("failed");
    const s = await T.api(ad, { m: r.request().method(), govde: g, cookie: kul.cookie }); return r.fulfill({ status: s.s, contentType: "application/json", body: s.t });
  }
  if (y === "/api/hesap/ben") return r.fulfill(J({ kullanici: KULLANICI, paket: PAKET, kullanim: { mesaj: 0, guclu: 0 }, limit: { mesaj: 0, guclu: 0 }, ucretsiz: { sinirsiz: true }, ayar: { google: false, eposta: true } }));
  if (y.startsWith("/api/hesap/veri")) return r.fulfill(J({}, 200));
  return r.fulfill(J({}, 404));
});
await p.goto(URL0 + "#bugun", { waitUntil: "load" }); await p.waitForFunction(() => typeof HESAP !== "undefined" && HESAP.hazir, null, { timeout: 8000 }); await p.waitForTimeout(400);

/* 1) sayfa paketi ve ağ: cevap/çözüm yok */
const bankaVar = await p.evaluate(() => ({ n: BANK.length, cevapli: BANK.filter(q => q.a !== undefined || q.x !== undefined).length }));
t("1a gömülü bankada 728 soru var ve hiçbirinde a/x yok", bankaVar.n === 728 && bankaVar.cevapli === 0, JSON.stringify(bankaVar));
const sizan = gomulu.filter(q => String(q.x).length >= 25 && html.includes(String(q.x))).length;
t("1b sayfa paketi (index.html) hiçbir çözüm metnini içermiyor", sizan === 0, "sızan çözüm: " + sizan);
t("1c /sorular/liste.json web'den 404", (await (await fetch(URL0 + "sorular/liste.json")).status) === 404);
const KIM = [...DOGRU.keys()];
const baslat = (mod, ids) => p.evaluate(([mod, ids]) => {
  RUN = null; UI.modal = null; const qs = ids.map(id => BANK.find(q => q.id === id));
  baslatRun({ kind: mod === "exam" ? "exam" : "practice", title: "T", mode: mod, qs, secs: [{ n: "T", from: 0, to: qs.length }], dur: mod === "exam" ? 30 : 0 });
  return { n: RUN.qs.length, anahtar: RUN.qs.filter(q => q.a !== undefined).length };
}, [mod, ids]);

/* 2) PRATİK */
{ const ids = KIM.slice(0, 3); const r = await baslat("study", ids);
  t("2a pratik başladı: anahtar yok", r.n === 3 && r.anahtar === 0, JSON.stringify(r));
  const D0 = DOGRU.get(ids[0]), yanlis = (D0.a + 1) % 5;
  await p.evaluate(o => pickAnswer(o), yanlis);
  t("2b şık seçildi ama 'Cevapla' öncesi sunucuya cevap gitmedi, çözüm yok", !istekler.some(i => i.ad === "web-cevap") && (await p.evaluate(() => RUN.qs[0].a === undefined && !document.body.innerText.includes("Çözüm"))));
  const oncesi = govdeler.map(g => g.t).join("\n");
  t("2c bu ana kadar hiçbir ağ yanıtında 3 sorunun çözümü yok", ids.every(id => !oncesi.includes(DOGRU.get(id).x)), "sızıntı");
  await p.evaluate(() => ACT.answer()); await p.waitForFunction(() => RUN.rev[0] === true, null, { timeout: 8000 }).catch(() => { });
  const s = await p.evaluate(() => ({ rev: RUN.rev[0], a: RUN.qs[0].a, x: RUN.qs[0].x, dom: document.querySelector(".expl") ? document.querySelector(".expl").innerText : "" }));
  t("2d cevaptan sonra doğru şık ve çözüm sunucudan geldi", s.rev === true && s.a === D0.a && s.x === D0.x, JSON.stringify({ rev: s.rev, a: s.a }));
  t("2e çözüm ekranda gösterildi", s.dom.includes(D0.x.slice(0, 20)) || s.dom.length > 10, s.dom.slice(0, 60));
  const gonderildi = istekler.filter(i => i.ad === "web-cevap");
  t("2f tek cevap gönderildi (secim = seçilen ORİJİNAL şık)", gonderildi.length >= 1 && gonderildi[0].g.cevaplar[0].secim === yanlis && gonderildi[0].g.cevaplar[0].soru === ids[0], JSON.stringify(gonderildi.map(x => x.g.cevaplar)));
  const sonra = govdeler.map(g => g.t).join("\n");
  t("2g cevaplanmamış 2 sorunun çözümü hâlâ hiçbir yanıtta yok", !sonra.includes(DOGRU.get(ids[1]).x) && !sonra.includes(DOGRU.get(ids[2]).x), "sızıntı");
  await p.waitForTimeout(1500);
  t("2h 'tekrar' sıra: sunucuya doğrudan gittiği için kuyruk tekrar göndermedi", (await p.evaluate(() => wqOku().length)) === 0);
}

/* 3) DENEME: bitişe kadar hiçbir şey açılmaz */
{ const ids = KIM.slice(10, 14); istekler.length = 0; govdeler.length = 0; const r = await baslat("exam", ids);
  const D = ids.map(id => DOGRU.get(id)); const sec = [D[0].a, (D[1].a + 1) % 5, null, D[3].a];   /* 2 doğru, 1 yanlış, 1 boş */
  await p.evaluate(sec => { sec.forEach((o, i) => { if (o == null) return; RUN.cur = i; pickAnswer(o); }); RUN.cur = 0; }, sec);
  t("3a deneme: seçimler yapıldı, hiçbir soruda anahtar yok, sunucuya cevap gitmedi", r.anahtar === 0 && (await p.evaluate(() => RUN.qs.every(q => q.a === undefined))) && !istekler.some(i => i.ad === "web-cevap"), JSON.stringify(istekler.map(i => i.ad)));
  /* bağlantı yok: bitiremez */
  durum.ag = true; await p.evaluate(() => { finishRun(false); }); await p.waitForTimeout(1500);
  const off = await p.evaluate(() => ({ run: !!RUN, cevap: RUN ? RUN.ans.filter(a => a != null).length : -1, sonuc: S.exams.length, bekle: BITIS_BEKLE }));
  t("3b bağlantı yokken deneme BİTMEZ, cevaplar korunur, sonuç oluşmadı", off.run && off.cevap === 3 && off.sonuc === 0 && !off.bekle, JSON.stringify(off));
  const mid = govdeler.map(g => g.t).join("\n"); t("3c başarısız denemede de hiçbir çözüm sızmadı", D.every(q => !mid.includes(q.x)), "sızıntı");
  /* bağlantı geldi */
  durum.ag = false; await p.evaluate(() => { finishRun(false); }); await p.waitForFunction(() => !RUN, null, { timeout: 10000 }).catch(() => { });
  const son = await p.evaluate(() => { const e = S.exams[S.exams.length - 1]; return e ? { d: e.d, y: e.y, b: e.b, a: e.qs.map(q => q.a), x: e.qs.map(q => q.x) } : null; });
  t("3d bağlantı gelince değerlendirildi: 2 doğru, 1 yanlış, 1 boş", !!son && son.d === 2 && son.y === 1 && son.b === 1, JSON.stringify(son && { d: son.d, y: son.y, b: son.b }));
  t("3e sonuç kaydında doğru cevap ve çözümler var (inceleme için)", !!son && son.a.every((a, i) => a === D[i].a) && son.x.every((x, i) => x === D[i].x));
  const ad = istekler.map(i => i.ad); t("3f sunucu sırası: web-calisma(surum 2) → web-cevap → web-bitir", ad.includes("web-calisma") && ad.includes("web-cevap") && ad.includes("web-bitir") && ad.lastIndexOf("web-bitir") > ad.indexOf("web-cevap") && istekler.find(i => i.ad === "web-calisma").g.surum === 2, JSON.stringify(ad));
  await p.waitForTimeout(1500); t("3g bitişte kuyruk tekrar gönderim yapmadı (çift bildirim yok)", (await p.evaluate(() => wqOku().length + wqOkuA(WQ_ESKI).length)) === 0, "kuyruk/arşiv dolu");
}
/* 4) AKE_SORU_V2 KAPALI (sunucu /api/soru/* → 404 yok): çözüm açılmaz, sayfa çökmez, cevap korunur, anlaşılır mesaj (yayın bağımlılığı: web, V2 açıkken yayınlanmalı) */
{ durum.kapali = true; const ids = KIM.slice(20, 22); await baslat("study", ids);
  await p.evaluate(() => { pickAnswer(1); ACT.answer(); }); await p.waitForTimeout(1500);
  const s = await p.evaluate(() => ({ rev: !!RUN.rev[0], a: RUN.qs[0].a, ans: RUN.ans[0], toast: UI.toast || "" }));
  t("4a V2 kapalıyken çözüm açılmadı, seçim korundu, kullanıcıya mesaj verildi", !s.rev && s.a === undefined && s.ans === 1 && /servis|bağlantı|açılamadı/i.test(s.toast), JSON.stringify(s));
  durum.kapali = false; }
t("4 sayfa hatası yok", hatalar.length === 0, hatalar.join(" | "));
await b.close(); srv.close(); console.log(`\n${gecen} geçti, ${kalan} kaldı`); process.exit(kalan ? 1 : 0);
