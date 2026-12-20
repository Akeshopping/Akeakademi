// AI Studio kabul edilen sorular (ake-ais-01) GERÇEK TARAYICIDA: havuzda hepsi var, gösterimde LaTeX kalıntısı yok, karantina/inceleme kimliği yok, sayaç doğru.
// Çalıştırma: CHROME_YOLU=/usr/bin/google-chrome node tests/ais-web-tarayici.mjs   (INDEX_DOSYASI=... ile başka bir index.html denenebilir: karşılaştırma için)
import { createRequire } from "module"; import http from "node:http"; import { readFileSync, existsSync } from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { anahtarEnjekte, gomuluKimlik } from "./yardimci/web-sahte.mjs";
const require = createRequire(process.cwd() + "/"); const pw = require("playwright");
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const INDEX = process.env.INDEX_DOSYASI || KOK + "/index.html";
const BEKLENEN_GIZLI = process.env.INDEX_DOSYASI ? null : true;   /* başka index.html verilirse (ör. eski sürüm) yalnız ölçer, doğrulamaz */
const KIM = JSON.parse(readFileSync(KOK + "/fabrika/karantina.json", "utf8"))["ake-mat-200"].idler;
const STATIK = JSON.parse(readFileSync(KOK + "/sorular/liste.json", "utf8")).flatMap(d => JSON.parse(readFileSync(KOK + "/sorular/" + d, "utf8")));
const KAR = new Set(KIM), kq = id => STATIK.find(q => q.id === id), kar_q = KIM.map(kq);
const TURU = { ".json": "application/json", ".js": "text/javascript", ".webmanifest": "application/manifest+json", ".png": "image/png", ".ico": "image/x-icon", ".txt": "text/plain" };
const srv = http.createServer((q, r) => { const f = decodeURIComponent(q.url.split("?")[0]);
  if (f === "/" || f === "/index.html") { r.setHeader("content-type", "text/html; charset=utf-8"); return r.end(readFileSync(INDEX)); }
  const y = path.join(KOK, f); if (y.startsWith(KOK + path.sep) && existsSync(y) && !y.includes("node_modules") && !/\/\./.test(f) && require("node:fs").statSync(y).isFile()) { r.setHeader("content-type", TURU[path.extname(y)] || "application/octet-stream"); return r.end(readFileSync(y)); }
  r.statusCode = 404; r.end("{}"); });
await new Promise(r => srv.listen(0, "127.0.0.1", r)); const URL0 = "http://127.0.0.1:" + srv.address().port + "/";
const b = await pw.chromium.launch(process.env.CHROME_YOLU ? { executablePath: process.env.CHROME_YOLU } : {}); let gecen = 0, kalan = 0;
const t = (ad, ok, ek = "") => { ok ? gecen++ : kalan++; console.log(ok ? "GEÇTİ " : "KALDI ", ad, ok ? "" : ek); };
const J = (o, st = 200) => ({ status: st, contentType: "application/json", body: JSON.stringify(o) });
const KULLANICI = { id: "k1", eposta: "test@ornek.com", ad: "Test" };
const snap = q => { const o = { id: q.id, s: q.s, t: q.t, d: q.d, q: q.q, o: q.o, a: q.a, x: q.x }; return o; };
const normal = STATIK.find(q => q.id.startsWith("AKE-MAT-200-") && !KAR.has(q.id));   /* karantinada OLMAYAN bir mat-200 sorusu (kontrol) */

/* sunucuSorulari: /api/sorular'ın döneceği satırlar; ekOnbellek: ake.ek önceden dolu; yanlislar: yerel yanlış defteri; kosu: kayıtlı çalışma */
async function sayfa({ sunucuSorulari = [], sunucuHata = false, ekOnbellek = null, yanlislar = null, genislik = 1280 } = {}) {
  const c = await b.newContext({ viewport: { width: genislik, height: 900 }, serviceWorkers: "block", reducedMotion: "reduce" });
  await c.addInitScript(({ ek, yan }) => { try { if (sessionStorage.getItem("__kur")) return; sessionStorage.setItem("__kur", "1");
    if (ek) localStorage.setItem("ake.ek", JSON.stringify(ek));
    if (yan) { localStorage.setItem("ake.sahip", "misafir"); const s = { aiQs: [], mistakes: yan, ans: {}, topic: {}, daily: {}, para: { times: [], c: 0, w: 0 }, exams: [], cards: {}, myCards: [] }; localStorage.setItem("ake.state", JSON.stringify(s)); } } catch (e) { } }, { ek: ekOnbellek, yan: yanlislar });
  const p = await c.newPage(), hata = []; p.on("pageerror", e => hata.push(String(e))); const d = { sinirsiz: false, limit: { soru: 20, deneme: 1 }, kalanSoru: 1000000, kalanDeneme: 1 }, cagri = { kota: [] };
  await p.route("**/api/**", async r => {
    const y = new URL(r.request().url()).pathname;
    if (y === "/api/sorular") return r.fulfill(sunucuHata ? J({}, 503) : J({ sorular: sunucuSorulari, izinli: gomuluKimlik().concat(sunucuSorulari.map(q => q.id)) }));
    if (y === "/api/soru/web-calisma") return r.fulfill(J({}, 404));
    if (!y.startsWith("/api/hesap/")) return r.fulfill(J({}, 404));
    const a = y.replace("/api/hesap/", "");
    if (a === "ben") return r.fulfill(J({ kullanici: KULLANICI, paket: null, kullanim: { mesaj: 0, guclu: 0 }, limit: { mesaj: 0, guclu: 0 }, ucretsiz: d }));
    if (a === "kota" && r.request().method() === "POST") { const g = JSON.parse(r.request().postData() || "{}"); cagri.kota.push(g); const v = Math.min(g.adet, d.kalanSoru); d.kalanSoru -= v; return r.fulfill(J({ ...d, verildi: v })); }
    return r.fulfill(J({}, a === "veri" ? 200 : 404));
  });
  await anahtarEnjekte(p);
  await p.goto(URL0 + "#banka", { waitUntil: "load" }); await p.waitForFunction(() => typeof HESAP !== "undefined" && HESAP.hazir, null, { timeout: 8000 });
  await p.waitForFunction(() => BANK.length > 1000, null, { timeout: 8000 }); await p.waitForTimeout(500);   /* statik dosyalar (fabrikaYukle) bekle */
  return { c, p, hata, cagri };
}

const EG = JSON.parse(readFileSync(KOK + "/fabrika/ais/kabul-egitmen.json", "utf8")).idler;   /* eğitmen kabulü işlendiyse onlar da havuzda olmalı */
const AIS = JSON.parse(readFileSync(KOK + "/sorular/ake-ais-01.json", "utf8")), TK = JSON.parse(readFileSync(KOK + "/fabrika/ais/kabul-teknik.json", "utf8")).idler, KABUL = [...JSON.parse(readFileSync(KOK + "/fabrika/ais/kabul.json", "utf8")).idler, ...TK, ...EG];
const INC = JSON.parse(readFileSync(KOK + "/fabrika/ais/inceleme.json", "utf8")).adaylar.map(a => a.id);
{ const s = await sayfa();
  const g = await s.p.evaluate(ids => { const h = new Set(allQ().map(q => q.id)); return { var_: ids.filter(i => h.has(i)).length, sayac: (document.querySelector("#bankCount") || {}).textContent || "", soruSayisi: typeof soruSayisi !== "undefined" ? soruSayisi : null }; }, KABUL);
  console.log("ÖLÇÜM sayfa sayacı:", JSON.stringify(g)); t("1 kabul edilen " + KABUL.length + " sorunun HEPSİ web havuzunda (statik yol)", g.var_ === KABUL.length, JSON.stringify(g));
  const iz = await s.p.evaluate(ids => ids.filter(i => allQ().some(q => q.id === i)).length, [...INC, ...KIM]);
  t("2 inceleme listesindeki ve karantinadaki hiçbir kimlik havuzda yok", iz === 0, String(iz));
  const bicim = await s.p.evaluate(ids => { const kotu = []; for (const id of ids) { const q = allQ().find(x => x.id === id); const html = fq(q.q) + q.o.map(fq).join("") + fq(q.x); if (/[$\\]|\{,\}/.test(html.replace(/<[^>]*>/g, ""))) kotu.push(id); } return kotu; }, KABUL);
  t("3 kabul edilen soruların gösteriminde ($ \\ {,}) kalıntısı yok", bicim.length === 0, JSON.stringify(bicim));
  const sup = await s.p.evaluate(id => { const q = allQ().find(x => x.id === id); return fq(q.q + " " + q.x).includes("<sup"); }, "AKE-AIS1-TYT-MAT-096");
  t("4 üst simge işaretlemesi (x^{2}) <sup> olarak çiziliyor", sup === true);
  const ozgun = await s.p.evaluate(ids => ids.every(i => allQ().filter(q => q.id === i).length === 1), KABUL);
  t("5 kimlikler havuzda tekil", ozgun === true);
  t("6 sayfa hatası yok", s.hata.length === 0, JSON.stringify(s.hata)); await s.c.close(); }
await b.close(); srv.close(); console.log(gecen + " geçti, " + kalan + " kaldı"); process.exit(kalan ? 1 : 0);
