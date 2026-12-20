// Web "Soru Çözüm Merkezi": soru sayısı 3 · 5 · 10 · 20 · 30 · 70 · 80. 3 ve 5 eklendi; eski seçenekler ve deneme modları değişmez.
// Gerçek Chromium + gerçek index.html + SENTETİK arka uç. İki yol ayrı ayrı:
//   V2 KAPALI (Production yolu): /api/soru/web-calisma → 404, hak /api/hesap/kota ile ayrılır.
//   V2 AÇIK (Preview yolu): /api/soru/web-calisma → 200, hak sunucuda min(sorular, kalan) olarak ayrılır.
// Her durumda ayrı ayrı doğrulanır: SEÇİLEN · STOK · KALAN HAK · AYRILACAK (bildirim) · FİİLEN AYRILAN (sunucu çağrısı) · açılan test uzunluğu.
// Çalıştırma: node tests/web-soru-sayisi-3-5.mjs   (EKRAN_DIR=/tmp/ekran verilirse 360/390/820/1280 ekran görüntüleri yazar)
import { createRequire } from "module"; import http from "node:http"; import { readFileSync, mkdirSync } from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const require = createRequire(process.cwd() + "/"); const pw = require("playwright");
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const srv = http.createServer((q, r) => { const f = q.url.split("?")[0]; if (f === "/" || f === "/index.html") { r.setHeader("content-type", "text/html; charset=utf-8"); return r.end(readFileSync(KOK + "/index.html")); } r.statusCode = 404; r.end(); });
await new Promise(r => srv.listen(0, "127.0.0.1", r)); const URL0 = "http://127.0.0.1:" + srv.address().port + "/";
const b = await pw.chromium.launch(process.env.CHROME_YOLU ? { executablePath: process.env.CHROME_YOLU } : {}); let gecen = 0, kalan = 0;
const t = (ad, ok, ek = "") => { ok ? gecen++ : kalan++; console.log(ok ? "GEÇTİ " : "KALDI ", ad, ok ? "" : ek); };
const J = (o, st = 200) => ({ status: st, contentType: "application/json", body: JSON.stringify(o) });
const KULLANICI = { id: "k1", eposta: "test@ornek.com", ad: "Test" };
const EKRAN = process.env.EKRAN_DIR; if (EKRAN) mkdirSync(EKRAN, { recursive: true });

/* v2: true → /api/soru/web-calisma açık; kalanBasi: günlük kalan soru hakkı */
async function sayfa({ v2, kalanBasi, genislik = 1200 }) {
  const c = await b.newContext({ viewport: { width: genislik, height: 900 }, serviceWorkers: "block", reducedMotion: "reduce" });
  const p = await c.newPage(), cagri = { kota: [], web: [] }; const d = { sinirsiz: false, limit: { soru: 20, deneme: 1 }, kalanSoru: kalanBasi, kalanDeneme: 1 };
  await p.route("**/api/**", async r => {
    const u = new URL(r.request().url()), y = u.pathname;
    if (y === "/api/soru/web-calisma") {
      if (!v2) return r.fulfill(J({}, 404));
      const g = JSON.parse(r.request().postData() || "{}"); cagri.web.push(g);
      const v = g.mod === "exam" ? 1 : Math.min(g.sorular.length, d.kalanSoru); if (v < 1) return r.fulfill(J({ error: "limit", ...d }, 402));
      d.kalanSoru -= g.mod === "exam" ? 0 : v; return r.fulfill(J({ calisma: g.calisma, verildi: v, izinli: v, tekrar: false, ...d }));
    }
    if (!y.startsWith("/api/hesap/")) return r.fulfill(J({}, 404));
    const a = y.replace("/api/hesap/", "");
    if (a === "ben") return r.fulfill(J({ kullanici: KULLANICI, paket: null, kullanim: { mesaj: 0, guclu: 0 }, limit: { mesaj: 0, guclu: 0 }, ucretsiz: d }));
    if (a === "kota" && r.request().method() === "POST") {
      const g = JSON.parse(r.request().postData() || "{}"); cagri.kota.push(g);
      const v = Math.min(g.adet, d.kalanSoru); if (v < 1) return r.fulfill(J({ error: "limit", ...d }, 402));
      d.kalanSoru -= v; return r.fulfill(J({ ...d, verildi: v }));
    }
    return r.fulfill(J({}, a === "veri" ? 200 : 404));
  });
  await p.goto(URL0 + "#studyo", { waitUntil: "load" }); await p.waitForFunction(() => HESAP.hazir, null, { timeout: 8000 }); await p.waitForTimeout(400);
  return { c, p, cagri, d };
}
/* Studyo'da dersi seç, uzunluğu tıkla, "Teste başla"ya bas. Dönen: bildirim gövdesi, açık test uzunluğu */
async function baslat(p, n, ders = "mat") {
  await p.evaluate(() => { RUN = null; UI.modal = null; });
  await p.evaluate(d => { UI.studio.s = d; UI.studio.t = ""; render(); }, ders); await p.waitForTimeout(100);
  await p.click("#sc3-n-" + n); await p.waitForTimeout(100);
  await p.click("#sc3-go"); await p.waitForTimeout(450);
  return p.evaluate(() => ({ modal: UI.modal ? UI.modal.title : null, govde: UI.modal ? UI.modal.body : "", run: RUN ? RUN.qs.length : 0, toast: UI.toast || "" }));
}
const onayla = async p => { await p.evaluate(() => ACT.kotaOnayla()); await p.waitForTimeout(500); return p.evaluate(() => RUN ? RUN.qs.length : 0); };
const satir = (govde, ad) => { const m = new RegExp("<dt>" + ad + "</dt><dd>(?:<b>)?(\\d+) soru").exec(govde); return m ? +m[1] : null; };
const stokDers = (p, ders) => p.evaluate(d => allQ().filter(q => q.s === d && !q.p).length, ders);

/* 1) seçici: 3 ve 5 var, eski seçenekler duruyor, seçim özeti ve stOpt */
{ const s = await sayfa({ v2: false, kalanBasi: 20 }); await s.p.evaluate(() => { UI.studio.s = "mat"; render(); }); await s.p.waitForTimeout(100);
  const dugmeler = await s.p.$$eval("#sc3-n-3, #sc3-n-5, #sc3-n-10, #sc3-n-20, #sc3-n-30, #sc3-n-70, #sc3-n-80", e => e.map(x => x.textContent.trim()));
  t("1a seçenekler 3·5·10·20·30·70·80", JSON.stringify(dugmeler) === JSON.stringify(["3", "5", "10", "20", "30", "70", "80"]), JSON.stringify(dugmeler));
  await s.p.click("#sc3-n-3"); await s.p.waitForTimeout(80);
  t("1b 3 seçilince on + aria-pressed + stOpt", (await s.p.evaluate(() => stOpt().n)) === 3 && (await s.p.getAttribute("#sc3-n-3", "aria-pressed")) === "true" && (await s.p.getAttribute("#sc3-n-10", "aria-pressed")) === "false");
  t("1c seçim özeti 3 soru", /3<\/dd>/.test(await s.p.innerHTML(".sc3-sum")));
  await s.p.click("#sc3-n-5"); t("1d 5 seçilir", (await s.p.evaluate(() => stOpt().n)) === 5);
  await s.p.evaluate(() => { UI.studio.n = 40; }); t("1e geçersiz değer (40) 10'a döner", (await s.p.evaluate(() => stOpt().n)) === 10);
  await s.c.close(); }

/* 2) iki yolda da: seçilen 3/5/10 → bildirim ayrı satırlar → onay → fiilen ayrılan = açılan test; sunucu kuralıyla aynı */
for (const v2 of [false, true]) for (const n of [3, 5, 10]) {
  const y = v2 ? "V2 AÇIK" : "V2 KAPALI"; const s = await sayfa({ v2, kalanBasi: 20 }); const stok = n; const bek = Math.min(n, stok, 20);   /* web: bank + üreteçler seçimi doldurur; 'bulunan' = seçilen */
  const r = await baslat(s.p, n);
  t(`2 ${y} seç ${n}: bildirim açıldı, test henüz başlamadı, sunucu çağrısı yok`, r.run === 0 && /hak/i.test(r.modal || "") && s.cagri.kota.length + s.cagri.web.length === 0, JSON.stringify({ r: r.modal, run: r.run, c: s.cagri }));
  t(`2 ${y} seç ${n}: bildirim satırları seçilen=${n} stok=${stok} kalan=20 ayrılacak=${bek}`, satir(r.govde, "Seçtiğin") === n && satir(r.govde, "Bu seçimde bulunan soru") === stok && satir(r.govde, "Bugün kalan hakkın") === 20 && satir(r.govde, "Ayrılacak hak") === bek, r.govde.slice(-420));
  const acilan = await onayla(s.p); const cag = v2 ? s.cagri.web : s.cagri.kota;
  const fiili = v2 ? Math.min(cag[0].sorular.length, 20) : Math.min(cag[0].adet, 20);
  t(`2 ${y} seç ${n}: tek sunucu çağrısı, fiilen ayrılan=${bek}, açılan test=${bek}`, cag.length === 1 && fiili === bek && acilan === bek && s.d.kalanSoru === 20 - bek, JSON.stringify({ cag: cag.length, fiili, acilan, kalan: s.d.kalanSoru }));
  await s.c.close(); }

/* 3) az stok: seçim stoktan büyük → "bu seçimde N soru var"; ayrılan stok kadar */
for (const v2 of [false, true]) { const s = await sayfa({ v2, kalanBasi: 20 });
  await s.p.evaluate(() => { const hepsi = allQ(); window.__ESKI = hepsi; });   /* stok sınırlamasını gerçek bankada zorluk filtresiyle ara: stok < seçim olana dek zorluk+konu daralt */
  const bulunan = await s.p.evaluate(() => { for (const d of Object.keys(SUBJ)) for (const x of topicsOf(d)) for (const z of [1, 2, 3]) { const c = allQ().filter(q => q.s === d && q.t === x.t && !q.p && q.d === z).length; if (c >= 1 && c <= 4) return { d, t: x.t, z, c }; } return null; });
  if (!bulunan) { t(`3 ${v2 ? "V2 AÇIK" : "V2 KAPALI"} az stok konusu bulunamadı (atlandı)`, true); await s.c.close(); continue; }
  await s.p.evaluate(({ d, t: tt, z }) => { RUN = null; UI.modal = null; UI.studio.s = d; UI.studio.t = tt; UI.studio.d = z; UI.studio.n = 10; render(); }, bulunan);
  await s.p.click("#sc3-go"); await s.p.waitForTimeout(450); const r = await s.p.evaluate(() => ({ govde: UI.modal ? UI.modal.body : "", run: RUN ? RUN.qs.length : 0 }));
  t(`3 ${v2 ? "V2 AÇIK" : "V2 KAPALI"} az stok (${bulunan.c}) seç 10: bildirim ayrılacak=${bulunan.c}, stok=${bulunan.c}, 'stok' nedeni`, satir(r.govde, "Seçtiğin") === 10 && satir(r.govde, "Bu seçimde bulunan soru") === bulunan.c && satir(r.govde, "Ayrılacak hak") === bulunan.c && /bu seçimde \d+ soru var/.test(r.govde), r.govde.slice(-420));
  const ac = await onayla(s.p); const cag = v2 ? s.cagri.web : s.cagri.kota;
  t(`3 ${v2 ? "V2 AÇIK" : "V2 KAPALI"} az stok: fiilen ayrılan ve açılan test = ${bulunan.c}`, ac === bulunan.c && (v2 ? cag[0].sorular.length : cag[0].adet) === bulunan.c && s.d.kalanSoru === 20 - bulunan.c, JSON.stringify({ ac, cag: cag[0] && (cag[0].adet || (cag[0].sorular || []).length), kalan: s.d.kalanSoru }));
  await s.c.close(); }

/* 4) kalan hak seçimden az: ayrılan kalan hak kadar, neden "kalan hakkına göre" */
for (const v2 of [false, true]) { const s = await sayfa({ v2, kalanBasi: 4 }); const r = await baslat(s.p, 10);
  t(`4 ${v2 ? "V2 AÇIK" : "V2 KAPALI"} kalan 4, seç 10: ayrılacak 4, neden kalan hak`, satir(r.govde, "Bugün kalan hakkın") === 4 && satir(r.govde, "Ayrılacak hak") === 4 && /kalan hakkına göre/.test(r.govde) && /testten sonra 0 kalır/.test(r.govde), r.govde.slice(-420));
  const ac = await onayla(s.p); const cag = v2 ? s.cagri.web : s.cagri.kota;
  t(`4 ${v2 ? "V2 AÇIK" : "V2 KAPALI"} kalan 4: fiilen ayrılan 4, açılan test 4, kalan 0`, ac === 4 && s.d.kalanSoru === 0 && cag.length === 1, JSON.stringify({ ac, kalan: s.d.kalanSoru }));
  await s.c.close(); }

/* 5) hak 0: bildirim değil sınır penceresi, test yok, hak düşmez (sunucu 402 de dönerse) */
for (const v2 of [false, true]) { const s = await sayfa({ v2, kalanBasi: 0 }); const r = await baslat(s.p, 5);
  t(`5 ${v2 ? "V2 AÇIK" : "V2 KAPALI"} hak 0: 'Bugünkü ücretsiz sorun bitti' penceresi, test başlamadı`, r.run === 0 && /bitti/.test(r.modal || ""), JSON.stringify(r));
  t(`5 ${v2 ? "V2 AÇIK" : "V2 KAPALI"} hak 0: kalan hak değişmedi`, s.d.kalanSoru === 0); await s.c.close(); }

/* 6) 70/80 ve deneme modu eskisi gibi: 70 seçimi 70 (ya da stok) ile, deneme 1 deneme hakkı */
{ const s = await sayfa({ v2: false, kalanBasi: 20 }); const r = await baslat(s.p, 70);
  t("6a 70 seçilince hâlâ çalışır (bildirimde seçilen 70, ayrılacak kalan hakla 20)", satir(r.govde, "Seçtiğin") === 70 && satir(r.govde, "Ayrılacak hak") === Math.min(20, await stokDers(s.p, "mat")), r.govde.slice(-300));
  await s.c.close(); }
{ const s = await sayfa({ v2: false, kalanBasi: 20 });
  const r = await s.p.evaluate(async () => { RUN = null; UI.modal = null; const qs = BANK.filter(x => !x.p && x.o && x.o.length >= 4).slice(0, 5).map((x, i) => Object.assign({}, x, { id: "R-" + i })); startRun({ kind: "exam", title: "D", mode: "exam", qs, secs: [{ n: "T", from: 0, to: qs.length }], dur: 5 }); await new Promise(r => setTimeout(r, 400)); return { modal: UI.modal ? UI.modal.body : "" }; });
  t("6b deneme modu: 1 deneme hakkı bildirimi, soru satırı özeti yok", /1 deneme hakkı/.test(r.modal) && !/kota-ozet/.test(r.modal)); await s.c.close(); }

/* 7) 360/390/820/1280: seçici taşmaz, 7 düğme görünür ve en az 44px dokunma alanı; yatay kaydırma yok */
for (const w of [360, 390, 820, 1280]) { const s = await sayfa({ v2: true, kalanBasi: 20, genislik: w });
  await s.p.evaluate(() => { UI.studio.s = "mat"; render(); }); await s.p.waitForTimeout(150);
  const o = await s.p.evaluate(() => { const g = document.querySelector('[aria-label="Soru sayısı"]'), r = g.getBoundingClientRect(), bt = [...g.children].map(e => e.getBoundingClientRect());
    return { n: bt.length, tasma: bt.some(e => e.right > innerWidth + 0.5 || e.left < -0.5), kucuk: bt.filter(e => e.height < 44 || e.width < 36).length, yatay: document.documentElement.scrollWidth > innerWidth + 1, kolon: new Set(bt.map(e => Math.round(e.left))).size, satir: new Set(bt.map(e => Math.round(e.top))).size }; });
  t(`7 ${w}px: 7 düğme, taşma yok, yatay kaydırma yok, dokunma alanı yeterli`, o.n === 7 && !o.tasma && !o.yatay && o.kucuk === 0, JSON.stringify(o));
  if (EKRAN) { await s.p.evaluate(() => { UI.studio.s = "mat"; UI.studio.n = 5; render(); }); await s.p.waitForTimeout(150); await s.p.locator('[aria-label="Soru sayısı"]').scrollIntoViewIfNeeded(); await s.p.screenshot({ path: `${EKRAN}/web-${w}-secici.png` }); }
  await s.c.close(); }

console.log(`\n${gecen} geçti, ${kalan} kaldı`); await b.close(); srv.close(); process.exit(kalan ? 1 : 0);
