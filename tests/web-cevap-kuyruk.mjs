// Web çalışma kaydı + cevap kuyruğu regresyonu: webde çözülen soru, SUNUCUNUN açtığı çalışma kaydına (/api/soru/web-calisma) bağlı olarak /api/soru/web-cevap ucuna gider
// (Premium rota/analiz aynı tabloyu okur); çevrimdışıyken kuyrukta bekler, tekrar gönderimde çift gitmez, hesaplar karışmaz; kabul edilmeyen cevap SİLİNMEZ, arşive alınır. Gerçek Chromium + gerçek index.html + SENTETİK arka uç.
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

/* Sunucuyu taklit eder (gerçek kural lib/soru-api.js testlerinde): kayıt yoksa 404 calisma_yok; izinli liste = ilk "verildi" kimlik; izin dışı soru izinsiz sayılır.
   durum.kullanici: { id, eposta }; durum.paket: PAKET | null (ücretsiz); durum.kayit / durum.web: "ok" | "ag" | "yok" (404 yok = özellik kapalı) | sayı (durum kodu) */
const sunucu = {};   // kullanıcı → Map(calisma → { izinli:Set, cevap:Set })
async function sayfa(durum, c0) {
  const c = c0 || await b.newContext({ viewport: { width: 1200, height: 900 }, serviceWorkers: "block", reducedMotion: "reduce" });
  const p = await c.newPage(), web = [], kayitlar = [], kotalar = [], hatalar = [];
  durum.kayit = durum.kayit || "ok"; durum.web = durum.web || "ok"; durum.kalan = durum.kalan == null ? 20 : durum.kalan; durum.dizin = sunucu;
  p.on("pageerror", e => hatalar.push(e.message));
  await p.route("**/api/**", async r => {
    const u = new URL(r.request().url()), y = u.pathname, kid = durum.kullanici && durum.kullanici.id, k = sunucu[kid] || (sunucu[kid] = new Map());
    if (y === "/api/soru/web-calisma") {
      const g = JSON.parse(r.request().postData() || "{}"); kayitlar.push({ h: kid, g });
      if (durum.kayit === "ag") return r.abort("failed");
      if (durum.kayit === "yok") return r.fulfill(J({ error: "yok" }, 404));
      if (durum.kayit !== "ok") return r.fulfill(J({ error: "x" }, durum.kayit));
      if (k.has(g.calisma)) { const o = k.get(g.calisma); return r.fulfill(J({ calisma: g.calisma, verildi: o.verildi, izinli: o.izinli.size, tekrar: true, sinirsiz: !!durum.paket, limit: { soru: 20, deneme: 1 }, kalanSoru: durum.kalan, kalanDeneme: 1 })); }
      let verildi = g.sorular.length;
      if (!durum.paket) { if (durum.kalan < 1) return r.fulfill(J({ error: "limit", sinirsiz: false, limit: { soru: 20, deneme: 1 }, kalanSoru: 0, kalanDeneme: 1 }, 402)); verildi = g.mod === "exam" ? 1 : Math.min(g.sorular.length, durum.kalan); if (g.mod !== "exam") durum.kalan -= verildi; }
      k.set(g.calisma, { verildi, izinli: new Set(g.mod === "exam" ? g.sorular : g.sorular.slice(0, verildi)), cevap: new Set() });
      return r.fulfill(J({ calisma: g.calisma, verildi, izinli: k.get(g.calisma).izinli.size, tekrar: false, sinirsiz: !!durum.paket, limit: { soru: 20, deneme: 1 }, kalanSoru: durum.kalan, kalanDeneme: 1 }));
    }
    if (y === "/api/soru/web-cevap") {
      const g = JSON.parse(r.request().postData() || "{}"); web.push({ h: kid, g });
      if (durum.web === "ag") return r.abort("failed");
      if (durum.web === "yok") return r.fulfill(J({ error: "yok" }, 404));
      if (durum.web !== "ok") return r.fulfill(J({ error: durum.webHata || "x" }, durum.web));
      const o = k.get(g.calisma); if (!o) return r.fulfill(J({ error: "calisma_yok" }, 404));
      let yeni = 0, tekrar = 0; const izinsizSoru = [];
      for (const x of g.cevaplar) { if (!o.izinli.has(x.soru)) izinsizSoru.push(x.soru); else if (o.cevap.has(x.soru)) tekrar++; else { o.cevap.add(x.soru); yeni++; } }
      return r.fulfill(J({ kaydedilen: yeni, tekrar, izinsiz: izinsizSoru.length, izinsizSoru }));
    }
    if (y === "/api/hesap/kota") { kotalar.push(r.request().method()); return r.fulfill(J({ sinirsiz: false, verildi: 20, limit: { soru: 20, deneme: 1 }, kalanSoru: 0, kalanDeneme: 1 })); }
    if (y === "/api/hesap/ben") return r.fulfill(J({ kullanici: durum.kullanici, paket: durum.paket === undefined ? PAKET : durum.paket, kullanim: { mesaj: 0, guclu: 0 }, limit: { mesaj: 0, guclu: 0 }, ucretsiz: durum.paket === null ? { sinirsiz: false, limit: { soru: 20, deneme: 1 }, kalanSoru: durum.kalan, kalanDeneme: 1 } : { sinirsiz: true }, ayar: { google: false, eposta: true } }));
    if (y.startsWith("/api/hesap/veri")) return r.fulfill(J({}, 200));
    if (y === "/api/hesap/sil") return r.fulfill(J({ ok: true }));
    return r.fulfill(J({}, 404));
  });
  await p.goto(URL0 + "#bugun", { waitUntil: "load" });
  await p.waitForFunction(() => HESAP.hazir, null, { timeout: 8000 }); await p.waitForTimeout(400);
  return { c, p, web, kayitlar, kotalar, hatalar };
}
const coz = (p, n, { yanlis = [], gen = [], onayla = false, once = null } = {}) => p.evaluate(async ([n, yanlis, gen, onayla]) => {
  RUN = null; UI.modal = null;
  const qs = BANK.filter(x => !x.p && x.o && x.o.length >= 4).slice(0, n).map((x, i) => Object.assign({}, x, { id: "WEBQ-" + i }, gen.includes(i) ? { gen: "uretilmis" } : {}));
  startRun({ kind: "practice", title: "Test", mode: "study", qs, secs: [{ n: "T", from: 0, to: qs.length }], dur: 0 });
  if (onayla) { for (let i = 0; i < 30 && !RUN; i++) { if (UI.kotaBekleyen) ACT.kotaOnayla(); await new Promise(r => setTimeout(r, 100)); } }
  await new Promise(r => setTimeout(r, 400));
  const secimler = [];
  for (let i = 0; i < RUN.qs.length; i++) { RUN.cur = i; const o = yanlis.includes(i) ? (RUN.qs[i].a + 1) % RUN.qs[i].o.length : RUN.qs[i].a; secimler.push(o); pickAnswer(o); ACT.answer(); }
  return { id: RUN.id, secimler, n: RUN.qs.length };
}, [n, yanlis, gen, onayla]);
const oku = (p, k) => p.evaluate(k => { try { return JSON.parse(localStorage.getItem(k) || "[]"); } catch (e) { return "bozuk"; } }, k);
const kuyruk = p => oku(p, "ake.wq"), arsiv = p => oku(p, "ake.wq.eski"), kayitDefteri = p => oku(p, "ake.wcal");
const tum = web => web.flatMap(x => x.g.cevaplar || []);
const online = async (p, ms = 1500) => { await p.evaluate(() => window.dispatchEvent(new Event("online"))); await p.waitForTimeout(ms); };
const K1 = () => ({ id: "k1", eposta: "a@ornek.com", ad: "A" });

/* 1) Premium: kayıt TEMBEL açılır (ilk cevap gönderilirken), sonra cevaplar gider; gen soru gitmez; çalışma = RUN.id; istemci doğruluk göndermez */
{ const d = { kullanici: K1(), paket: PAKET }; const s = await sayfa(d);
  const r = await coz(s.p, 4, { yanlis: [1], gen: [3] }); await s.p.waitForTimeout(2800);
  const c = tum(s.web);
  t("1a Premium: önce çalışma kaydı, tek istek, ücretsiz hak ucu yok", s.kayitlar.length === 1 && s.kotalar.length === 0, JSON.stringify({ k: s.kayitlar, kota: s.kotalar }));
  t("1b kayıt gövdesi: calisma = RUN.id, mod practice, tüm soru kimlikleri, basla sayı", s.kayitlar[0] && s.kayitlar[0].g.calisma === r.id && s.kayitlar[0].g.mod === "practice" && s.kayitlar[0].g.sorular.join() === "WEBQ-0,WEBQ-1,WEBQ-2,WEBQ-3" && Number.isInteger(s.kayitlar[0].g.basla), JSON.stringify(s.kayitlar));
  t("1c 3 soru (gen hariç) sunucuya gitti", c.length === 3, JSON.stringify(s.web));
  t("1d seçilen şık ve soru kimliği doğru", c.map(x => x.soru).join() === "WEBQ-0,WEBQ-1,WEBQ-2" && c.map(x => x.secim).join() === r.secimler.slice(0, 3).join(), JSON.stringify({ c, r }));
  t("1e çalışma kimliği = RUN.id, yalnız {soru,secim,ts}", s.web.every(x => x.g.calisma === r.id) && c.every(x => Object.keys(x).sort().join() === "secim,soru,ts"), JSON.stringify(s.web));
  t("1f kuyruk boşaldı, arşiv boş, kayıt defterinde ok", JSON.stringify(await kuyruk(s.p)) === "[]" && JSON.stringify(await arsiv(s.p)) === "[]" && (await kayitDefteri(s.p))[0].ok === true, JSON.stringify({ q: await kuyruk(s.p), a: await arsiv(s.p), w: await kayitDefteri(s.p) }));
  t("1g sayfa hatası yok", s.hatalar.length === 0, s.hatalar.join("|")); await s.c.close(); }

/* 2) çevrimdışı: bağlantı koparsa kuyrukta kalır (sürüm 2, hesaba bağlı); çevrimiçi olunca kayıt açılır, cevaplar BİR kez gider; ikinci tetiklemede çift gitmez */
{ const d = { kullanici: K1(), paket: PAKET, web: "ag", kayit: "ag" }; const s = await sayfa(d);
  await coz(s.p, 3); await s.p.waitForTimeout(2800);
  const q1 = await kuyruk(s.p), w1 = await kayitDefteri(s.p);
  t("2a bağlantı yokken 3 cevap kuyrukta, hesaba bağlı, sürüm 2", Array.isArray(q1) && q1.length === 3 && q1.every(x => x.h === "k1" && x.v === 2), JSON.stringify(q1));
  t("2b çalışma kaydı yerelde bekliyor (ok=false, soru listesiyle)", w1.length === 1 && w1[0].ok === false && w1[0].ids.length === 3, JSON.stringify(w1));
  d.web = "ok"; d.kayit = "ok"; s.web.length = 0; await online(s.p);
  t("2c çevrimiçi olunca kayıt açıldı, 3 cevap gitti, kuyruk boş", tum(s.web).length === 3 && JSON.stringify(await kuyruk(s.p)) === "[]" && (await kayitDefteri(s.p))[0].ok === true, JSON.stringify({ web: s.web, q: await kuyruk(s.p) }));
  s.web.length = 0; await online(s.p, 1200);
  t("2d ikinci tetiklemede tekrar gönderim yok", s.web.length === 0, JSON.stringify(s.web)); await s.c.close(); }

/* 3) hesap ayrımı: k1'in cevapları k2 oturumunda GÖNDERİLMEZ; k1 dönünce gider */
{ const d = { kullanici: K1(), paket: PAKET, web: "ag", kayit: "ag" }; const s = await sayfa(d);
  await coz(s.p, 2); await s.p.waitForTimeout(2400);
  d.kullanici = { id: "k2", eposta: "b@ornek.com", ad: "B" }; d.web = "ok"; d.kayit = "ok"; s.web.length = 0; s.kayitlar.length = 0; await s.p.reload({ waitUntil: "load" });
  await s.p.waitForFunction(() => HESAP.hazir && HESAP.user && HESAP.user.id === "k2", null, { timeout: 8000 }); await online(s.p, 2200);
  const qk2 = await kuyruk(s.p);
  t("3a k2 oturumunda k1'in cevabı ve kaydı gönderilmedi", s.web.length === 0 && s.kayitlar.length === 0, JSON.stringify({ w: s.web, k: s.kayitlar }));
  t("3b k1'in 2 cevabı kuyrukta bekliyor", Array.isArray(qk2) && qk2.filter(x => x.h === "k1").length === 2, JSON.stringify(qk2));
  d.kullanici = K1(); await s.p.reload({ waitUntil: "load" });
  await s.p.waitForFunction(() => HESAP.hazir && HESAP.user && HESAP.user.id === "k1", null, { timeout: 8000 }); await online(s.p, 2400);
  t("3c k1 dönünce 2 cevap k1 oturumuyla gitti", tum(s.web).length === 2 && s.web.every(x => x.h === "k1"), JSON.stringify(s.web)); await s.c.close(); }

/* 4) sunucunun yanıtları: özellik kapalı → kuyruk boşalır (sonsuz yeniden deneme yok); calisma_yok / 410 / 400 → SİLİNMEZ, arşive alınır; 401 → kuyrukta kalır */
for (const [ad, web, hata, kuyrukBos, arsivN, neden] of [["404 yok (özellik kapalı)", "yok", null, true, 0, null], ["404 calisma_yok", 404, "calisma_yok", true, 2, "kayit-yok"], ["410 sure_doldu", 410, "sure_doldu", true, 2, "sure-doldu"], ["400 geçersiz", 400, "x", true, 2, "gecersiz"], ["409", 409, "x", true, 2, "gecersiz"], ["401 giriş yok", 401, "oturum", false, 0, null]]) {
  const d = { kullanici: K1(), paket: PAKET, web, webHata: hata }; const s = await sayfa(d);
  await coz(s.p, 2); await s.p.waitForTimeout(2800); const n1 = s.web.length; await online(s.p, 1200);
  const q = await kuyruk(s.p), a = await arsiv(s.p);
  t(`4 ${ad}: kuyruk ${kuyrukBos ? "boşalır" : "korunur (2)"}`, kuyrukBos ? q.length === 0 : q.length === 2, JSON.stringify(q));
  t(`4 ${ad}: arşivde ${arsivN} cevap${neden ? " (" + neden + ")" : ""} — sessiz kayıp yok`, a.length === arsivN && a.every(x => x.n === neden), JSON.stringify(a));
  if (kuyrukBos) t(`4 ${ad}: aynı cevaplar tekrar tekrar denenmez`, s.web.length === n1, JSON.stringify({ n1, simdi: s.web.length }));
  if (arsivN) t(`4 ${ad}: öğrenciye bildirim gösterildi`, await s.p.evaluate(() => /Premium analizine işlenemedi/.test(document.body.innerText)), "");
  await s.c.close(); }

/* 5) izin dışı soru: sunucu 200 + izinsizSoru döner → o cevaplar arşive taşınır, kalanı gider */
{ const d = { kullanici: K1(), paket: PAKET }; const s = await sayfa(d);
  await s.p.evaluate(() => { const o = RUN; });
  const r = await coz(s.p, 3); await s.p.waitForTimeout(2800);   /* Premium: kayıt ilk gönderimde açılır */
  const sunucuK = sunucu["k1"]; const o = sunucuK.get(r.id);
  t("5a kayıt açıldı", !!o, "");
  /* ikinci parti: aynı çalışmaya izinli listede olmayan soruyu yerelde kuyruğa ekle */
  await s.p.evaluate(id => { const q = JSON.parse(localStorage.getItem("ake.wq") || "[]"); q.push({ v: 2, h: "k1", c: id, s: "WEBQ-DISI", o: 1, t: Date.now() }); localStorage.setItem("ake.wq", JSON.stringify(q)); }, r.id);
  await online(s.p, 2000);
  const a = await arsiv(s.p);
  t("5b izin dışı soru arşive taşındı (izinsiz), kuyruk boş", a.length === 1 && a[0].s === "WEBQ-DISI" && a[0].n === "izinsiz" && (await kuyruk(s.p)).length === 0, JSON.stringify({ a, q: await kuyruk(s.p) })); await s.c.close(); }

/* 6) eski sürüm kuyruğu (çalışma kaydı yok): gönderilmez, silinmez, arşive alınır ve bildirilir */
{ const d = { kullanici: K1(), paket: PAKET };
  const c = await b.newContext({ viewport: { width: 1200, height: 900 }, serviceWorkers: "block", reducedMotion: "reduce" });
  await c.addInitScript(() => { if (!localStorage.getItem("ake.wq") && !localStorage.getItem("ake.wq.eski")) localStorage.setItem("ake.wq", JSON.stringify([{ h: "k1", c: "eski-calisma-0123456789", s: "X1", o: 1, t: 1 }, { h: "k1", c: "eski-calisma-0123456789", s: "X2", o: 2, t: 2 }])); });
  const s = await sayfa(d, c); await s.p.waitForTimeout(4200);
  const q = await kuyruk(s.p), a = await arsiv(s.p);
  t("6a eski kuyruk gönderilmedi ve kuyruktan çıktı", s.web.length === 0 && s.kayitlar.length === 0 && q.length === 0, JSON.stringify({ w: s.web, k: s.kayitlar, q }));
  t("6b 2 cevap arşivde (eski-surum), kaybolmadı", a.length === 2 && a.every(x => x.n === "eski-surum" && x.h === "k1"), JSON.stringify(a));
  t("6c öğrenciye açık bildirim", await s.p.evaluate(() => /Güncelleme öncesi 2 cevap/.test(document.body.innerText)), ""); await s.c.close(); }

/* 7) hesap silinince o hesabın kuyruğu, arşivi ve çalışma kayıtları da silinir; başkasınınki kalır */
{ const d = { kullanici: K1(), paket: PAKET, web: "ag", kayit: "ag" }; const s = await sayfa(d);
  await s.p.evaluate(() => { localStorage.setItem("ake.wq", JSON.stringify([{ v: 2, h: "k9", c: "calisma-baska-0123", s: "X1", o: 1, t: 1 }])); localStorage.setItem("ake.wq.eski", JSON.stringify([{ v: 2, h: "k9", c: "c", s: "Z", o: 1, t: 1, n: "gecersiz" }, { v: 2, h: "k1", c: "c", s: "Y", o: 1, t: 1, n: "gecersiz" }])); localStorage.setItem("ake.wcal", JSON.stringify([{ h: "k9", c: "calisma-baska-0123", m: "practice", ok: true }])); });
  await coz(s.p, 2); await s.p.waitForTimeout(2400);
  await s.p.evaluate(() => ACT.hesapSilGo()); await s.p.waitForTimeout(800);
  const q = await kuyruk(s.p), a = await arsiv(s.p), w = await kayitDefteri(s.p);
  t("7a silinen hesabın cevapları, arşivi ve kayıtları gitti; başka hesabınki kaldı", q.length === 1 && q[0].h === "k9" && a.length === 1 && a[0].h === "k9" && w.length === 1 && w[0].h === "k9", JSON.stringify({ q, a, w })); await s.c.close(); }

/* 8) ÜCRETSİZ: hak, çalışma kaydıyla AYNI işlemde ayrılır (eski /api/hesap/kota çağrılmaz); izinli liste hak kadar; "Kaydet ve çık" + "Devam et" ikinci kayıt/hak açmaz */
{ const d = { kullanici: K1(), paket: null, kalan: 20 }; const s = await sayfa(d);
  const r = await coz(s.p, 30, { onayla: true }); await s.p.waitForTimeout(2600);
  t("8a tek web-calisma isteği, eski kota ucu çağrılmadı", s.kayitlar.length === 1 && s.kotalar.length === 0, JSON.stringify({ k: s.kayitlar.length, kota: s.kotalar }));
  t("8b hak kalan kadarla sınırlandı (30 istendi → 20 soru), çalışma = RUN.id", r.n === 20 && s.kayitlar[0].g.calisma === r.id && s.kayitlar[0].g.sorular.length === 30, JSON.stringify({ n: r.n, g: s.kayitlar[0] && s.kayitlar[0].g.sorular.length }));
  t("8c 20 cevap sunucuya gitti, hiçbiri izin dışı sayılmadı, arşiv boş", tum(s.web).length === 20 && (await arsiv(s.p)).length === 0, JSON.stringify({ w: tum(s.web).length, a: await arsiv(s.p) }));
  t("8d sunucuda hak yalnız bir kez düştü (20 → 0)", d.kalan === 0, String(d.kalan));
  /* Kaydet ve çık + Devam et */
  const once = s.kayitlar.length;
  await s.p.evaluate(() => { saveRun(); UI.inRun = false; render(); }); await s.p.waitForTimeout(300);
  await s.p.evaluate(() => ACT.resume && ACT.resume()); await s.p.waitForTimeout(500);
  t("8e devam ederken yeni çalışma kaydı / hak açılmadı", s.kayitlar.length === once && s.kotalar.length === 0, JSON.stringify({ k: s.kayitlar.length, once }));
  await s.c.close(); }

/* 9) ÜCRETSİZ + sunucu soru API'si kapalı (404): eski hak ayırma yolu çalışır, web-cevap hiç gitmez */
{ const d = { kullanici: K1(), paket: null, kayit: "yok", web: "yok" }; const s = await sayfa(d);
  const r = await coz(s.p, 3, { onayla: true }); await s.p.waitForTimeout(2200);
  t("9a eski /api/hesap/kota yolu kullanıldı, test başladı", s.kotalar.length === 1 && r.n === 3, JSON.stringify({ kota: s.kotalar, n: r.n }));
  t("9b kuyruk/web-cevap yok (özellik kapalı)", s.web.length === 0 && (await kuyruk(s.p)).length === 0, JSON.stringify({ w: s.web.length })); await s.c.close(); }

/* 10) ÜCRETSİZ hak bitmiş: kayıt 402 → test başlamaz, cevap kuyruğu oluşmaz */
{ const d = { kullanici: K1(), paket: null, kalan: 0 }; const s = await sayfa(d);
  await s.p.evaluate(() => { RUN = null; const qs = BANK.filter(x => !x.p && x.o && x.o.length >= 4).slice(0, 3); kotaIste({ kind: "practice", title: "T", mode: "study", qs, secs: [{ n: "T", from: 0, to: 3 }], dur: 0 }); });
  await s.p.waitForTimeout(900);
  t("10 hak yok: test başlamadı, kayıt denendi, kuyruk boş", (await s.p.evaluate(() => !RUN)) && s.kayitlar.length === 1 && (await kuyruk(s.p)).length === 0, JSON.stringify({ k: s.kayitlar.length })); await s.c.close(); }

/* 11) Günün sorusu (Premium): kendi çalışma kaydı (1 soru) açılır ve cevap gider */
{ const d = { kullanici: K1(), paket: PAKET }; const s = await sayfa(d);
  await s.p.evaluate(() => { const q = Object.assign({}, BANK.find(x => !x.p && x.o && x.o.length >= 4), { id: "GSQ-1" }); GS_CUR = q; GS_A = null; OZ_ACT.gsPick({ o: String(q.a) }); });
  await s.p.waitForTimeout(2800);
  t("11 günün sorusu: gs- çalışma kaydı + 1 cevap", s.kayitlar.length === 1 && /^gs-/.test(s.kayitlar[0].g.calisma) && s.kayitlar[0].g.sorular.join() === "GSQ-1" && tum(s.web).length === 1, JSON.stringify({ k: s.kayitlar, w: s.web })); await s.c.close(); }

/* 12) Sunucu kaydı 422 (uygun_soru_yok: yalnız-web sorular) reddederse kayıt SONSUZ yeniden denenmez; cevaplar silinmez, arşive alınır ve bildirilir */
{ const d = { kullanici: K1(), paket: PAKET, kayit: 422 }; const s = await sayfa(d);
  await s.p.evaluate(async () => { RUN = null; UI.modal = null; const qs = BANK.filter(x => !x.p && x.o && x.o.length >= 4).slice(0, 3).map((x, i) => Object.assign({}, x, { id: "AKE-MAT-200-TYT-00" + (i + 1) })); startRun({ kind: "practice", title: "Test", mode: "study", qs, secs: [{ n: "T", from: 0, to: 3 }], dur: 0 }); for (let i = 0; i < 40 && !RUN; i++) await new Promise(r => setTimeout(r, 100)); wqEkle(RUN.qs[0], 1, RUN.id); });
  for (let i = 0; i < 3; i++) { await s.p.waitForTimeout(1500); await s.p.evaluate(() => wqPlanla(10)); }
  await s.p.waitForTimeout(1500);
  const k = await s.p.evaluate(() => ({ kuyruk: wqOku().length, arsiv: wqOkuA(WQ_ESKI).length }));
  t("12 kayıt 422 (yalnız-web): tek istek, cevap arşivde, kuyruk boş (sonsuz deneme yok)", s.kayitlar.length === 1 && k.kuyruk === 0 && k.arsiv === 1, JSON.stringify({ istek: s.kayitlar.length, k })); await s.c.close(); }

console.log(`\n${gecen} geçti, ${kalan} kaldı`); await b.close(); srv.close(); process.exit(kalan ? 1 : 0);
