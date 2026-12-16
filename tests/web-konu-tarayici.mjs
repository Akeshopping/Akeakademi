// Konu Anlatımı web sayfası GERÇEK TARAYICIDA (Chromium) + gerçek index.html + GERÇEK sunucu mantığı (lib/konu-api.js, gerçek oturum/paket, SQLite D1 kabuğu).
// Kanıt sınıfı: "web=Chromium". Gerçek cihaz DEĞİL. Çalıştırma: CHROME_YOLU=/usr/bin/google-chrome node tests/web-konu-tarayici.mjs
import { createRequire } from "module"; import http from "node:http"; import { readFileSync, existsSync, statSync } from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const require = createRequire(process.cwd() + "/"); const pw = require("playwright");
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { kur } = await import("./yardim/soru-v2.mjs"); const { konuApi } = await import("../lib/konu-api.js"); const { KONULAR } = await import("../lib/konu-icerik/index.js");
const { konuSemaKur } = await import("./yardim/konu-sema.mjs");
const T = await kur({ bayrak: null }); await T.hazirla(); konuSemaKur(T.DB); const { env } = T; const oturumlu = await T.giris("konu-tarayici@ornek.com");
const MAT = KONULAR.find(k => k.id === "tyt-mat-uslu-sayilar");
const srv = http.createServer(async (q, r) => { const f = decodeURIComponent(q.url.split("?")[0]);
  if (f === "/" || f === "/index.html") { r.setHeader("content-type", "text/html; charset=utf-8"); return r.end(readFileSync(KOK + "/index.html")); }
  const y = path.join(KOK, f); if (y.startsWith(KOK + path.sep) && existsSync(y) && !y.includes("node_modules") && !/\/\./.test(f) && statSync(y).isFile() && !/^\/(lib|fabrika|docs|tests|migrations|functions|mobile)\//.test(f)) { r.setHeader("content-type", f.endsWith(".json") ? "application/json" : f.endsWith(".js") ? "text/javascript" : "application/octet-stream"); return r.end(readFileSync(y)); }
  r.statusCode = 404; r.end("{}"); });
await new Promise(r => srv.listen(0, "127.0.0.1", r)); const URL0 = "http://127.0.0.1:" + srv.address().port + "/";
const b = await pw.chromium.launch(process.env.CHROME_YOLU ? { executablePath: process.env.CHROME_YOLU } : {}); let gecen = 0, kalan = 0;
const t = (ad, ok, ek = "") => { ok ? gecen++ : kalan++; console.log(ok ? "GEÇTİ " : "KALDI ", ad, ok ? "" : ek); };
const J = (o, st = 200) => ({ status: st, contentType: "application/json", body: JSON.stringify(o) });
async function sayfa({ genislik = 1280, koyu = false, girisli = true } = {}) {
  const c = await b.newContext({ viewport: { width: genislik, height: 900 }, serviceWorkers: "block", reducedMotion: "reduce", colorScheme: koyu ? "dark" : "light" });
  const p = await c.newPage(), hata = [], istekler = []; p.on("pageerror", e => hata.push(String(e)));
  await p.route("**/api/**", async r => {
    const u = new URL(r.request().url()), y = u.pathname; istekler.push(y);
    if (y.startsWith("/api/konu/")) { const yol = y.replace("/api/konu/", "").split("/"); const h = { "content-type": "application/json", origin: u.origin, ...(girisli ? { cookie: oturumlu.cookie } : {}) };
      const res = await konuApi(new Request(u.origin + y, { method: r.request().method(), headers: h, body: r.request().method() === "GET" ? undefined : r.request().postData() || "{}" }), env, { yol });
      return r.fulfill({ status: res.status, contentType: "application/json", body: await res.text() }); }
    if (y === "/api/hesap/ben") return r.fulfill(J(girisli ? { kullanici: { id: oturumlu.kid, eposta: "konu-tarayici@ornek.com", ad: "Test" }, paket: null, kullanim: { mesaj: 0, guclu: 0 }, limit: { mesaj: 0, guclu: 0 }, ucretsiz: { sinirsiz: false, limit: { soru: 20, deneme: 1 }, kalanSoru: 20, kalanDeneme: 1 } } : { kullanici: null }));
    return r.fulfill(J({}, 404));
  });
  await p.goto(URL0 + "#konu"); await p.waitForTimeout(700); return { c, p, hata, istekler };
}
const metin = p => p.evaluate(() => document.body.innerText);
const tasma = p => p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

/* 1) bayraklar kapalı → dürüst boş durum */
env.AKE_KONU = undefined; env.AKE_KONU_TASLAK = undefined;
{ const { c, p, hata } = await sayfa(); const m = await metin(p); t("1 bayrak kapalı: 'henüz açık değil' + sahte içerik yok", /henüz açık değil/.test(m) && !m.includes(MAT.kisa.metin) && hata.length === 0, m.slice(0, 200) + hata); await c.close(); }

/* 2) taslak önizleme: liste → özet → tam → kontrol → soru sayısı → plan → bitir */
env.AKE_KONU_TASLAK = "1"; env.AKE_KONU_ONIZLEYEN = "konu-tarayici@ornek.com";
const ikinci = { ...MAT, id: "tyt-mat-ikinci-test", sira: 2, konu: "Üslü sayılar II" }; KONULAR.push(ikinci);
{ const { c, p, hata, istekler } = await sayfa();
  let m = await metin(p);
  t("2a liste: TYT/AYT/YDT, ders bazlı, TASLAK etiketi, hazır olmayan ders için dürüst mesaj", /TYT/.test(m) && /TASLAK — eğitmen incelemesi bekliyor/.test(m) && /henüz hazır değil/.test(m) && /taslak 4 · onaylı 0 · yayında 0/.test(m), m.slice(0, 400));
  t("2a2 dört erişim sınırı öğrenciye düz metinle: ücretsiz özet, her dersin bir tam konusu, Atılım, Premium; satın alma eylemi YOK (satın alma kapalı)", /Ücretsiz özet/.test(m) && /Her dersin bir tam konusu/.test(m) && /Atılım:/.test(m) && /Premium:/.test(m) && /Satın alma henüz açılmadı/.test(m) && !/Paketleri gör/.test(m), m.slice(0, 700));
  await p.click('[data-a="konuAc"][data-id="tyt-mat-uslu-sayilar"]'); await p.waitForTimeout(400); m = await metin(p);
  t("2b özet açık, tam metin henüz YOK (ağ ve ekran)", m.includes(MAT.kisa.metin.slice(0, 40)) && !m.includes(MAT.tam.bolumler[0].govde.slice(0, 40)) && !istekler.includes("/api/konu/tyt-mat-uslu-sayilar/tam"));
  await p.click('[data-a="konuTam"]'); await p.waitForTimeout(500); m = await metin(p);
  t("2c ilk tam anlatım ücretsiz açıldı: bölümler, örnek, hata kutusu, 3 soru", m.includes(MAT.tam.bolumler[0].govde.slice(0, 40)) && /Çözümlü örnek/.test(m) && /Sık yapılan hatalar/.test(m) && (await p.locator("fieldset").count()) === 3);
  t("2d ücretli metin sayfa kaynağına/statik dosyaya sızmadı (index.html'de bölüm gövdesi yok)", !readFileSync(KOK + "/index.html", "utf8").includes(MAT.tam.bolumler[0].govde.slice(0, 40)));
  const dugme = await p.locator('button[type=submit]').isDisabled(); t("2e 3 cevap verilmeden 'Kontrol et' kapalı", dugme === true);
  for (let i = 0; i < 3; i++) await p.check(`input[name=y${i}][value="${MAT.yoklama[i].dogru}"]`);
  await p.click('button[type=submit]'); await p.waitForTimeout(500); m = await metin(p);
  t("2f kontrol sunucuda puanlandı: 3/3, kişisel tekrar Premium'a bağlı mesaj", /3\/3/.test(m) && /Premium/.test(m));
  t("2g erişilebilirlik: fieldset+legend, sonuç role=status", (await p.locator("fieldset legend").count()) === 3 && (await p.locator('[role=status]').count()) >= 3);
  t("2h ilgili soru: sayı konu adından değil incelenen kimliklerden; etiket \"eğitmen incelemesi bekliyor\" (sahte onay yok)", /Önerilen sorular — eğitmen incelemesi bekliyor: \d+ soru/.test(m) && /Bu dersten soru çöz/.test(m), m.slice(-400));
  await p.click('[data-a="konuPlan"]'); await p.waitForTimeout(200);
  const plan = await p.evaluate(() => S.plan.tasks.filter(x => /5 soruluk tekrar/.test(x.text)).length); t("2i tekrar adımı plana eklendi (bir kez)", plan === 1);
  await p.click('[data-a="konuPlan"]'); await p.waitForTimeout(200); t("2j ikinci tıklama çift görev eklemez", (await p.evaluate(() => S.plan.tasks.filter(x => /5 soruluk tekrar/.test(x.text)).length)) === 1);
  await p.click('[data-a="konuBitir"]'); await p.waitForTimeout(500); m = await metin(p);
  t("2k bitir → ücretsiz limit görünür: 'Sonraki konular kilitli', 'Erişim kodum var'; satın alma kapalıyken 'Paketleri gör' YOK", /Sonraki konular kilitli/.test(m) && /Erişim kodum var/.test(m) && !/Paketleri gör/.test(m) && /Satın alma henüz açılmadı/.test(m), m.slice(-500));
  t("2l hata yok", hata.length === 0, hata); await c.close(); }
/* 3) satın alma açıkken düğme görünür; kilitli konuya doğrudan istek 402 (arayüz değil sunucu karar verir) */
env.AKE_KONU_SATIN_ALMA = "1";
{ const { c, p } = await sayfa(); await p.click('[data-a="konuAc"][data-id="tyt-mat-ikinci-test"]'); await p.waitForTimeout(300); await p.click('[data-a="konuTam"]'); await p.waitForTimeout(500); const m = await metin(p);
  t("3a ikinci konu kilitli; tam metin yok; satın alma AÇIKKEN 'Paketleri gör' görünür", /Sonraki konular kilitli/.test(m) && /Paketleri gör/.test(m) && !m.includes(MAT.tam.bolumler[0].govde.slice(0, 40))); await c.close(); }
env.AKE_KONU_SATIN_ALMA = undefined;
/* 4) oturumsuz: taslak HİÇ görünmez (yalnız önizleyen görür); yayında olsaydı özet var, tam giriş ister */
{ const { c, p } = await sayfa({ girisli: false }); const m = await metin(p); t("4a oturumsuz ziyaretçi taslağı görmez (konu yok, metin yok)", (await p.locator('[data-a="konuAc"]').count()) === 0 && !m.includes(MAT.kisa.metin.slice(0, 40)), m.slice(0, 200)); await c.close(); }
{ const eski = MAT.durum; MAT.durum = "yayinda"; env.AKE_KONU = "1"; env.AKE_KONU_TASLAK = undefined; env.AKE_KONU_ONIZLEYEN = undefined;
  const { c, p } = await sayfa({ girisli: false }); await p.click('[data-a="konuAc"][data-id="tyt-mat-uslu-sayilar"]'); await p.waitForTimeout(300); const m = await metin(p); t("4b yayında + oturumsuz: özet var, tam yok", m.includes(MAT.kisa.metin.slice(0, 40)) && !m.includes(MAT.tam.bolumler[0].govde.slice(0, 40))); await c.close();
  MAT.durum = eski; env.AKE_KONU = undefined; env.AKE_KONU_TASLAK = "1"; env.AKE_KONU_ONIZLEYEN = "konu-tarayici@ornek.com"; }
/* 5) ekran ölçüleri: 320/390 telefon, 820/1180 tablet; 2× metin; koyu tema; yatay taşma yok */
for (const w of [320, 390, 820, 1180]) for (const koyu of [false, true]) {
  const { c, p } = await sayfa({ genislik: w, koyu }); await p.click('[data-a="konuAc"][data-id="tyt-mat-uslu-sayilar"]'); await p.waitForTimeout(300); await p.click('[data-a="konuTam"]'); await p.waitForTimeout(500);
  const x1 = await tasma(p); await p.evaluate(() => { document.documentElement.style.fontSize = "200%"; }); await p.waitForTimeout(200); const x2 = await tasma(p);
  t(`5 ${w}px ${koyu ? "koyu" : "açık"}: yatay taşma yok (1×: ${x1}, 2× metin: ${x2})`, x1 <= 1 && x2 <= 1); await c.close(); }
KONULAR.pop();
await b.close(); srv.close(); console.log(`\n${gecen} geçti, ${kalan} kaldı`); process.exit(kalan ? 1 : 0);
