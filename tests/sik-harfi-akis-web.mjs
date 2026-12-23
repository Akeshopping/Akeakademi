// Şık sırası düzeltmesinin (sikSirasi, runHarfDuzelt) son regresyonu: puanlama, yarım kalan oturum, benzer soru ve deneme incelemesi baştan sona GERÇEK düğmelerle.
// Beklenen sonuç sayfadan değil, testin kendi cevap planından hesaplanır. Gerçek Chromium + gerçek index.html + sentetik arka uç.
// Çalıştırma: CHROME_YOLU=... node tests/sik-harfi-akis-web.mjs   (KOK_YOLU=<eski main> ile önceki davranış ölçülür)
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
const s = await sayfaAc({ kim: "premium", w: 390, h: 844 }), p = s.p, LET5 = "ABCDE", KARISIK = [2, 0, 4, 1, 3], net = (d, y) => Math.round((d - y / 4) * 100) / 100;
/* 10 karışabilen gerçek gömülü soru, iki ders */
const qs = await p.evaluate(() => { const al = d => BANK.filter(q => q.s === d && !sabitSira(q) && !q.fix && q.x && !q.p).slice(0, 5); return [...al("biyoloji"), ...al("tarih")].map(q => ({ id: q.id, a: q.a, o: q.o.map(x => { const e = document.createElement("span"); e.innerHTML = fq(x); return e.innerHTML; }), s: q.s })); });
t("karıştırma gerçekten çalışıyor", (await p.evaluate(ids => { baslatRun({ kind: "practice", title: "K", mode: "study", qs: ids.map(findQ) }); return RUN.perm.filter(x => x.join("") !== "01234").length; }, qs.map(q => q.id))) >= 7);
t("10 karışabilen soru bulundu", qs.length === 10 && new Set(qs.map(q => q.s)).size === 2, qs.length);
/* plan: d doğru, y yanlış, b boş. Yanlışta seçilen şık soruya göre değişir. */
const PLAN = "dydbyydbdy", secim = PLAN.split("").map((h, i) => h === "b" ? null : h === "d" ? qs[i].a : (qs[i].a + 1 + i % 4) % 5), say = (h, a = 0, b = 10) => PLAN.slice(a, b).split(h).length - 1;
const sifirla = () => p.evaluate(() => { RUN = null; UI.modal = null; S.mistakes = {}; S.ans = {}; S.topic = {}; S.daily = {}; S.exams = []; UI.lastResult = null; UI.resultId = null; });
const basla = (mod, dur = 0) => p.evaluate(([ids, mod, dur]) => { baslatRun({ kind: mod === "exam" ? "exam" : "practice", title: "T", mode: mod, qs: ids.map(findQ), secs: [{ n: "Bir", from: 0, to: 5 }, { n: "İki", from: 5, to: 10 }], dur }); }, [qs.map(q => q.id), mod, dur]);
/* öğrenci şıkkı METNİNDEN tanır; ekrandaki yeri ne olursa olsun o düğmeye basar */
const git = i => p.evaluate(i => document.querySelector(`.srow[data-i="${i}"]`) ? document.querySelector(`.srow[data-i="${i}"]`).click() : moveTo(i), i);
const bas = (i, o) => p.evaluate(([m]) => { const d = [...document.querySelectorAll(".run .opt")].find(e => e.querySelector(".ot").innerHTML === m); if (!d) throw new Error("şık yok: " + m); d.click(); const c = document.querySelector('[data-a="answer"]'); if (c) c.click(); /* adayda cevap ayrı "Cevapla" düğmesiyle onaylanır */ }, [qs[i].o[o]]);
const gor = []; /* öğrencinin gördüğü sıra: özgün şık numaraları */
const coz = async (a, b) => { for (let i = a; i < b; i++) { await git(i); const m = await p.evaluate(() => [...document.querySelectorAll(".run .opt .ot")].map(e => e.innerHTML)); gor[i] = m.map(x => qs[i].o.indexOf(x)); if (secim[i] != null) await bas(i, secim[i]); } };
const bitir = async () => { await p.evaluate(() => finishRun()); await p.waitForFunction(() => location.hash === "#sonuc" && document.querySelector(".net-big")); };
const durum = () => p.evaluate(() => ({ an: S.ans, y: Object.fromEntries(Object.entries(S.mistakes).map(([k, m]) => [k, [m.n, m.last]])), g: Object.values(S.daily).map(d => [d.q, d.c]), ekran: { net: document.querySelector(".net-big b").innerText, dyb: [...document.querySelectorAll(".dyb b")].slice(0, 3).map(e => +e.innerText), sec: [...document.querySelectorAll(".sectbl tbody tr")].map(r => [...r.querySelectorAll("td")].slice(1, 4).map(e => +e.innerText)) },
  ince: [...document.querySelectorAll(".rv")].map(e => ({ r: e.querySelector(".pill").textContent, o: [...e.querySelectorAll(".opt")].map(x => [x.querySelector(".bub").textContent, x.querySelector(".ot").innerHTML, /right/.test(x.className) ? "d" : /wrong/.test(x.className) ? "y" : ""]) })) }));
const fark = (a, b) => JSON.stringify(a) === JSON.stringify(b) ? "" : JSON.stringify(a) + " ≠ " + JSON.stringify(b);
const denetle = (ad, r, mod) => {
  const bos = mod === "exam", yan = PLAN.split("").map((h, i) => [h, i]).filter(([h]) => h === "y" || (bos && h === "b"));
  t(ad + ": ekrandaki doğru, yanlış, boş ve net", !fark(r.ekran.dyb, [say("d"), say("y"), say("b")]) && r.ekran.net.replace(",", ".") * 1 === net(say("d"), say("y")), r.ekran);
  t(ad + ": ders ders dağılım", !fark(r.ekran.sec, [[0, 5], [5, 10]].map(([a, b]) => [say("d", a, b), say("y", a, b), say("b", a, b)])), r.ekran.sec);
  t(ad + ": her cevap bir kez kaydedilir (günlük sayı ve soru kayıtları)", !fark(r.g, [[say("d") + say("y"), say("d")]]) && qs.every((q, i) => { const a = r.an[q.id]; return PLAN[i] === "b" && !bos ? !a : a && a[0] === +(PLAN[i] === "d") && a[1] === +(PLAN[i] === "y"); }), [r.g, r.an]);
  t(ad + ": yanlış defteri, seçilen gerçek şıkla", !fark(Object.keys(r.y).sort(), yan.map(([, i]) => qs[i].id).sort()) && yan.every(([, i]) => !fark(r.y[qs[i].id], [1, secim[i] == null ? -1 : secim[i]])), r.y);
  const kotu = r.ince.map((e, i) => fark(e, { r: { d: "Doğru", y: "Yanlış", b: "Boş" }[PLAN[i]], o: gor[i].map((j, k) => [LET5[k], qs[i].o[j], j === qs[i].a ? "d" : j === secim[i] ? "y" : ""]) })).filter(Boolean);
  t(ad + ": inceleme ekranında harf, şık metni, doğru cevap ve öğrencinin cevabı (10 soru)", r.ince.length === 10 && !kotu.length, kotu[0]);
};
for (const mod of ["study", "exam"]) {
  const ad = mod === "study" ? "alıştırma" : "deneme";
  await sifirla(); await basla(mod, mod === "exam" ? 30 : 0); await coz(0, 10);
  if (mod === "exam") {   // cevabı değiştirme ve silme
    await git(0); await bas(0, (qs[0].a + 1) % 5); await bas(0, secim[0]); await git(3); await bas(3, 0); await p.evaluate(() => document.querySelector('[data-a="clearAns"]').click());
    t("deneme: cevap değiştirilir ve silinir", !fark(await p.evaluate(() => [RUN.ans[0], RUN.ans[3]]), [secim[0], null]));
  } else { const once = await p.evaluate(() => JSON.stringify(S.ans)); await git(1); await p.evaluate(([o]) => { pickAnswer(o); const c = document.querySelector('[data-a="answer"]'); if (c) c.click(); }, [qs[1].a]); t("alıştırma: cevaplanan soru yeniden cevaplanamaz", once === await p.evaluate(() => JSON.stringify(S.ans))); }
  await bitir(); denetle(ad, await durum(), mod);
}
/* düzeltmeden önce başlayıp yarım kalan oturum: ilk 5 soru çözülmüş, karışık sırayla kaydedilmiş; sayfa yenilenir, kalan 5 soru çözülür */
for (const mod of ["study", "exam"]) {
  const ad = "yarım kalan " + (mod === "study" ? "alıştırma" : "deneme");
  await sifirla(); await basla(mod, mod === "exam" ? 30 : 0); await p.evaluate(k => { RUN.perm = RUN.perm.map(() => k); delete RUN.sk; saveRun(); }, KARISIK); await coz(0, 5);
  await p.evaluate(() => { saveLocal(); saveRun(); }); await p.reload(); await p.waitForFunction(id => typeof HESAP !== "undefined" && HESAP.hazir && typeof RUN !== "undefined" && RUN && findQ(id), qs[9].id, { timeout: 15000 }); await p.waitForTimeout(700); await doldur(p);
  await p.evaluate(() => { UI.inRun = true; UI.sheetOpen = true; render(); });
  const kagit = await p.evaluate(() => [0, 1, 2, 3, 4].map(i => { moveTo(i); const r = document.querySelector(`.srow[data-i="${i}"]`), k = r.querySelector("small"), n = r.querySelector(".bb") ? [...r.querySelectorAll(".bb")].findIndex(e => /\b(ok|no|f)\b/.test(e.className)) : k ? "ABCDE".indexOf(k.textContent) : -1; return n < 0 ? null : document.querySelectorAll(".run .opt")[n].querySelector(".ot").innerHTML; }));
  t(ad + ": yenileyince cevap kâğıdı verilen cevabın şıkkını işaretler", !fark(kagit, secim.slice(0, 5).map((o, i) => o == null ? null : qs[i].o[o])), kagit);
  if (mod === "study") { const c = await p.evaluate(() => { moveTo(1); return document.querySelector(".expl .res").innerText; }); t(ad + ": çözümdeki doğru cevap harfi özgün harf", c.includes("Doğru cevap " + LET5[qs[1].a]), c); for (let i = 0; i < 5; i++) gor[i] = [0, 1, 2, 3, 4]; }
  await coz(5, 10); await bitir(); denetle(ad, await durum(), mod);
}
/* hesap değişince ayrı saklanan yarım alıştırma geri gelince */
const yedek = await p.evaluate(([ids, k]) => { baslatRun({ kind: "practice", title: "Y", mode: "study", qs: ids.map(findQ) }); RUN.perm = RUN.perm.map(() => k); delete RUN.sk; RUN.ans[0] = 3; RUN.rev[0] = true; const id = HESAP.user.id; LS.set("ake.yedek." + id, JSON.stringify({ state: S, chat: [], run: RUN, ts: Date.now() })); RUN = null; saveRun(); LS.set("ake.sahip", "baska"); const ok = yerelSahipUyumu(); return [ok, RUN && RUN.perm.every(x => x.join("") === "01234"), RUN && RUN.ans[0], RUN && RUN.rev[0]]; }, [qs.map(q => q.id), KARISIK]);
t("hesap yedeğinden dönen yarım alıştırma: sıra özgün, cevap aynı", !fark(yedek, [true, true, 3, true]), yedek);
/* benzer soru: gerçek "Benzerini çöz" düğmesi; eklenen sorular çözülür ve puana girer */
await sifirla(); await basla("study"); await coz(0, 2); await git(1); await p.evaluate(() => { UI.sheetOpen = true; document.querySelector('[data-a="benzerEkle"]').click(); });
await p.waitForFunction(() => RUN.qs.length > 10, null, { timeout: 10000 }).catch(() => { });
const ek = await p.evaluate(() => { const n = RUN.qs.length - 10, L = RUN.qs.slice(2, 2 + n); L.forEach((q, i) => { moveTo(2 + i); const k = document.createElement("span"); k.innerHTML = fq(q.o[q.a]); const m = k.innerHTML, d = [...document.querySelectorAll(".run .opt")].find(e => e.querySelector(".ot").innerHTML === m); d.click(); const c = document.querySelector('[data-a="answer"]'); if (c) c.click(); }); return { n, perm: L.map((q, i) => RUN.perm[2 + i].join("")), harf: L.map((q, i) => { moveTo(2 + i); const d = document.querySelector(".run .opt.right"); return d && d.querySelector(".bub").textContent === "ABCDE"[RUN.perm[2 + i].indexOf(q.a)] && d.querySelector(".ot").textContent === (() => { const e = document.createElement("span"); e.innerHTML = fq(q.o[q.a]); return e.textContent; })() && (karisabilir(q) || RUN.perm[2 + i].join("") === "01234"); }), sec: RUN.secs.map(x => [x.from, x.to]), uz: ["perm", "ans", "rev", "flag", "times"].map(k => RUN[k].length >= 2 + n), hata: document.querySelectorAll(".expl .res.bad").length }; });
t("benzer soru: 3 soru hemen sonraya eklenir, doğru cevap ekrandaki harfinde, belirsiz soru karışmaz", ek.n === 3 && ek.harf.every(Boolean) && ek.uz.every(Boolean), ek);
t("benzer soru: bölüm sınırları kayar", !fark(ek.sec, [[0, 8], [8, 13]]), ek.sec);
for (let i = 2; i < 10; i++) { await p.evaluate(i => moveTo(i), i + 3); if (secim[i] != null) await bas(i, secim[i]); }
await bitir(); const b = await durum(); t("benzer soru: eklenen 3 doğru puana ve günlük sayıya girer", !fark(b.ekran.dyb, [say("d") + 3, say("y"), say("b")]) && !fark(b.g, [[say("d") + say("y") + 3, say("d") + 3]]) && b.ekran.net.replace(",", ".") * 1 === net(say("d") + 3, say("y")), [b.ekran, b.g]);
t("sayfa hatası yok", !s.hata.length, s.hata); await s.kapat(); sonuc();
