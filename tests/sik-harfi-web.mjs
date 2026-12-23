// Web: çözüm metni şıkkı harfle anlatır ("B'de …"). Alıştırmada ekrandaki harfler sorunun özgün harfleriyle aynı olmalı; yoksa çözüm başka şıkkı gösterir.
// Kalıcı kural (lib/sik-sira.js): çözümü harf anan soru hiçbir yerde karışmaz; öbürleri alıştırmada ve denemede karışır, inceleme öğrencinin gördüğü sırayı gösterir. Gerçek Chromium + gerçek index.html + sentetik arka uç.
// Çalıştırma: CHROME_YOLU=... node tests/sik-harfi-web.mjs   (KOK_YOLU=<başka çalışma kopyası> ile eski sürüm de ölçülebilir)
import { createRequire } from "module"; import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const require = createRequire(process.cwd() + "/"), pw = require("playwright"), KOK = process.env.KOK_YOLU || path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TUR = { html: "text/html; charset=utf-8", js: "text/javascript", css: "text/css", webp: "image/webp", png: "image/png", svg: "image/svg+xml", webmanifest: "application/json" };
/* Yayın adayında sayfadaki soruların cevabı ve çözümü yoktur (sunucudan gelir); bu test puanlama ve harf eşleşmesini sınadığı için eksik anahtarı kaynak bankadan tamamlar. main'de bir şey yapmaz. */
const BANKA_Y = path.join(KOK, "fabrika/web-banka-uret.mjs"), ANAHTAR = fs.existsSync(BANKA_Y) ? (await import(BANKA_Y)).bankaCikar().map(q => [q.id, q.a, q.x]) : [];
const doldur = p => p.evaluate(L => { const m = new Map(L.map(k => [k[0], k])); const uygula = q => { const k = q && q.a === undefined && m.get(q.id); if (k) { q.a = k[1]; q.x = k[2]; } }; BANK.forEach(uygula); if (typeof RUN !== "undefined" && RUN) RUN.qs.forEach(uygula); }, ANAHTAR);
let gecen = 0, kalan = 0;
const t = (ad, ok, ek = "") => { ok ? gecen++ : kalan++; console.log((ok ? "GEÇTİ " : "KALDI ") + ad + (ok ? "" : " · " + (typeof ek === "string" ? ek : JSON.stringify(ek)))); };
const sonuc = () => { console.log(`\n${gecen} geçti, ${kalan} kaldı`); process.exit(kalan ? 1 : 0); };
let br, srv, URL0;
async function sayfaAc(o = {}) {
  if (!srv) { srv = http.createServer((q, r) => { let y = decodeURIComponent(q.url.split("?")[0]); if (y.endsWith("/")) y += "index.html"; const f = path.join(KOK, y); if (!f.startsWith(KOK) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.statusCode = 404; return r.end("yok"); } r.setHeader("content-type", TUR[path.extname(f).slice(1)] || "application/octet-stream"); fs.createReadStream(f).pipe(r); });
    await new Promise(ok => srv.listen(0, "127.0.0.1", ok)); URL0 = "http://127.0.0.1:" + srv.address().port + "/"; br = await pw.chromium.launch({ executablePath: process.env.CHROME_YOLU || undefined, args: ["--no-sandbox"] }); }
  const c = await br.newContext({ viewport: { width: o.w || 1280, height: o.h || 900 }, serviceWorkers: "block", locale: "tr-TR", timezoneId: "Europe/Istanbul", reducedMotion: o.hareket || "reduce", contrast: o.kontrast || "no-preference", hasTouch: !!o.dokun });
  await c.addInitScript(ls => { for (const [k, v] of Object.entries(ls)) if (localStorage.getItem(k) === null) localStorage.setItem(k, v); }, o.lsTam || { "ake.intro": "1", "ake.intro3d": "1", "ake.acilis.goruldu": "1", ...(o.ls || {}) });
  const p = await c.newPage(), istek = [], hata = []; p.on("pageerror", e => { if (!/SecurityError/.test(String(e))) hata.push(e.message); }); await c.route(/https?:\/\/(?!127)/, r => r.abort());
  const J = (g, s = 200) => ({ status: s, contentType: "application/json", body: JSON.stringify(g) }), kim = o.kim || "misafir", uc = { sinirsiz: false, limit: { soru: 20, deneme: 1 }, kalanSoru: 20, kalanDeneme: 1 };
  await p.route("**/api/**", r => { const y = new URL(r.request().url()).pathname.slice(5); istek.push(y);
    if (y === "hesap/ben") return r.fulfill(kim === "misafir" ? J({ error: "giris", ayar: { google: false, eposta: true } }, 401) : J({ kullanici: { id: "k1", eposta: "test@ornek.com", ad: "Test" }, paket: kim === "premium" ? { plan: "premium", bitis: "2099-01-01", kod: "T" } : null, kullanim: { mesaj: 0, guclu: 0 }, limit: { mesaj: 0, guclu: 0 }, ucretsiz: kim === "premium" ? { sinirsiz: true } : uc, ayar: { google: false, eposta: true } }));
    if (y === "hesap/kota") return r.fulfill(J(kim === "premium" ? { sinirsiz: true, verildi: 10 } : { ...uc, verildi: 10 })); if (y.startsWith("hesap/veri")) return r.fulfill(J({})); return r.fulfill(J({}, 404)); });
  await p.goto(URL0 + (o.yol || "#bugun")); await p.waitForFunction(() => typeof HESAP !== "undefined" && HESAP.hazir && typeof BANK !== "undefined" && BANK.length > 100, null, { timeout: 15000 }).catch(() => { }); await p.waitForTimeout(kim === "misafir" ? 250 : 700);
  await doldur(p);
  return { p, c, istek, hata, URL0, kapat: async () => { await br.close(); srv.close(); } };
}
const s = await sayfaAc({ kim: "premium", w: 390, h: 844 }), p = s.p;
/* çözümü harfle anlatan gerçek gömülü sorular (sayısal ve "I, II" şıklılar zaten karıştırılmıyordu) */
const HARF = String.raw`(?:^|[\s(“"])([A-E])(?:\s+(?:seçene|şıkk)|['’](?:d[ae]|t[ae]|n[ıiuü]n|y[ıi]|[ıi])\b)`;
const ids = await p.evaluate(h => BANK.filter(q => q.x && new RegExp(h).test(q.x) && !sabitSira(q) && !q.fix).map(q => q.id), HARF);
console.log("çözümü harfle anlatan, karışabilen soru: " + ids.length); t("çözümü harfle anlatan sorular bulundu", ids.length >= 10, ids);
const ac = (mod, ek = {}) => p.evaluate(([mod, ids, ek]) => { RUN = null; UI.modal = null; const qs = ids.map(findQ); baslatRun({ kind: mod === "exam" ? "exam" : "practice", title: "T", mode: mod, qs, secs: [{ n: "T", from: 0, to: qs.length }], dur: mod === "exam" ? 30 : 0, canli: true, ...ek }); }, [mod, ids, ek]);
const harfler = () => p.evaluate(() => RUN.qs.map((q, i) => { moveTo(i); return [q.id, [...document.querySelectorAll(".run .opt")].map(e => e.querySelector(".bub").innerText.trim() + "ABCDE"[+e.dataset.o])]; }));
let kotu = [];
for (let k = 0; k < 3; k++) { await ac("study"); kotu.push(...(await harfler()).filter(([, h]) => h.some(x => x[0] !== x[1]))); }
t("alıştırma: ekrandaki A-E, çözümün anlattığı A-E ile aynı şık (hepsi, 3 kez)", !kotu.length, kotu.slice(0, 3));
const c = await p.evaluate(() => { RUN.cur = 0; const q = RUN.qs[0]; pickAnswer((q.a + 1) % 5); const c = document.querySelector('[data-a="answer"]'); if (c) c.click(); return q.a; });
await p.waitForFunction(() => RUN.rev[0] === true && document.querySelector(".expl .res"));
t("yanlış cevapta 'Doğru cevap' harfi özgün harf", (await p.evaluate(() => { moveTo(0); return document.querySelector(".expl .res").innerText; })).includes("Doğru cevap " + "ABCDE"[c]));
const benzer = await p.evaluate(() => { const ek = BANK.filter(q => !sabitSira(q) && !RUN.qs.includes(q)).slice(0, 5); benzerYerlestir(ek); return ek.map((q, i) => [RUN.perm[RUN.cur + i].join(""), karisabilir(q)]); });
t("alıştırmaya eklenen benzer sorularda yalnız uygun olanlar karışır", benzer.every(([s, k]) => k || s === "01234") && benzer.some(([s]) => s !== "01234"), benzer);
const perm = []; for (let k = 0; k < 3; k++) { await ac("exam"); perm.push(...await p.evaluate(() => RUN.perm.map(x => x.join("")))); }
t("çözümü harf anan soru denemede de karışmaz", perm.length > 0 && perm.every(x => x === "01234"), perm);
const uygun = await p.evaluate(() => BANK.filter(q => karisabilir(q) && !q.p).slice(0, 12).map(q => q.id)); ids.splice(0, ids.length, ...uygun);
await ac("exam"); const perm2 = await p.evaluate(() => RUN.perm.map(x => x.join(""))); t("uygun sorular denemede karışır", perm2.filter(x => x !== "01234").length >= 9 && perm2.every(x => [...x].sort().join("") === "01234"), perm2);
/* Denemede şıklar karışıkken verilen cevap ÖZGÜN şık numarasıyla kaydedilir; inceleme ekranında harf, şık metni, "senin cevabın" ve çözüm aynı özgün sıradadır. */
const inceleme = await p.evaluate(() => {
  const qs = RUN.qs, kotu = [], karisik = RUN.perm.filter(x => x.join("") !== "01234").length;
  qs.forEach((q, i) => {
    moveTo(i);
    const dugme = [...document.querySelectorAll(".run .opt")], hedef = (q.a + 1 + i % 4) % 5;           // bilerek yanlış şık, ekrandaki düğmeye basılarak
    const b = dugme.find(e => e.querySelector(".ot").textContent === dugme.find(x => +x.dataset.o === hedef).querySelector(".ot").textContent); b.click();
    const kutu = document.createElement("div"); kutu.innerHTML = reviewItem(Object.assign({}, q, { your: RUN.ans[i], sr: RUN.perm[i].join("") }), i); const yer = o => "ABCDE"[RUN.perm[i].indexOf(o)];
    const satir = [...kutu.querySelectorAll(".opt")].map(e => [e.querySelector(".bub").textContent, e.querySelector(".ot").innerHTML, e.className]);
    const dogru = satir.find(x => /right/.test(x[2])), yanlis = satir.find(x => /wrong/.test(x[2]));
    if (RUN.ans[i] !== hedef || !dogru || !yanlis || dogru[0] !== yer(q.a) || dogru[1] !== fq(q.o[q.a]) || yanlis[0] !== yer(hedef) || yanlis[1] !== fq(q.o[hedef]) || satir.some((x, j) => x[0] !== "ABCDE"[j])) kotu.push([q.id, RUN.perm[i].join(""), RUN.ans[i], hedef]);
  });
  return { kotu, karisik, n: qs.length };
});
t("deneme incelemesi: karışık şıklarda da doğru cevap, senin cevabın ve çözüm harfi aynı şıkkı gösterir", inceleme.karisik > 0 && !inceleme.kotu.length, inceleme);
/* düzeltmeden önce karışık sırayla kaydedilmiş yarım alıştırma: sayfa yenilenince özgün sıraya döner, verilen cevap ve konum aynı kalır; yarım deneme değişmez */
for (const mod of ["study", "exam"]) {
  await ac(mod);
  const once = await p.evaluate(() => { RUN.perm = RUN.perm.map(() => [2, 0, 4, 1, 3]); RUN.ans[0] = 3; RUN.cur = 1; delete RUN.sk; saveRun(); return { a: RUN.ans.slice(0, 3), n: RUN.qs.length }; });
  await p.reload(); await p.waitForFunction(ids => typeof HESAP !== "undefined" && HESAP.hazir && typeof RUN !== "undefined" && RUN && findQ(ids.at(-1)), ids, { timeout: 15000 });
  await doldur(p);
  const sonra = await p.evaluate(() => ({ a: RUN.ans.slice(0, 3), n: RUN.qs.length, cur: RUN.cur, mod: RUN.mode, perm: [...new Set(RUN.perm.map(x => x.join("")))] }));
  t(`yarım ${mod === "study" ? "alıştırma özgün sıraya çevrilir" : "deneme sırası korunur"}, cevap ve konum aynı`, JSON.stringify(sonra.a) === JSON.stringify(once.a) && sonra.n === once.n && sonra.cur === 1 && sonra.mod === mod && sonra.perm.join() === (mod === "study" ? "01234" : "20413"), sonra);
}
await ac("study"); const yeniSira = await p.evaluate(() => { RUN.ans[0] = 3; saveRun(); return JSON.stringify(RUN.perm); }); await p.reload(); await p.waitForFunction(ids => typeof HESAP !== "undefined" && HESAP.hazir && typeof RUN !== "undefined" && RUN && findQ(ids.at(-1)), ids, { timeout: 15000 });
t("yeni kuralla başlamış yarım alıştırma yenileyince aynı sırada açılır", yeniSira === await p.evaluate(() => JSON.stringify(RUN.perm)) && /1,0|2,0|3,0|4,0/.test(yeniSira), yeniSira);
t("sayfa hatası yok", !s.hata.length, s.hata); await s.kapat(); sonuc();
