// Web karantinası GERÇEK TARAYICIDA (Chromium) + gerçek index.html + depodaki gerçek sorular/*.json; arka uç SENTETİK.
// 20 karantina kimliği; havuzda, soru aramada, "yanlışlarım"da, sayaçta, konu stokunda ve fiilen açılan testlerde (3/5/10/80) GÖRÜNMEMELİ;
// sunucu (EKQ) ve yerel önbellek (ake.ek) yolundan da girememeli; öğrencinin yerel yanlış kaydı silinmemeli.
// Çalıştırma: CHROME_YOLU=/usr/bin/google-chrome node tests/web-karantina-tarayici.mjs   (INDEX_DOSYASI=... ile başka bir index.html denenebilir: karşılaştırma için)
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
const gorunen = (p) => p.evaluate(ids => { const h = new Set(allQ().map(q => q.id)); return ids.filter(i => h.has(i)); }, KIM);

/* 1) havuz + sayaç + arama + konu stoku (statik dosyalar, hesapsız ziyaretçi gibi) */
{ const s = await sayfa();
  const bankIds = await s.p.evaluate(() => [...new Set(BANK.map(q => q.id))]);
  const beklenen = bankIds.filter(i => !KAR.has(i)).length;   /* bağımsız: BANK'ın tekil kimlikleri − karantina.json'daki 20 */
  const g = await gorunen(s.p);
  if (BEKLENEN_GIZLI) t("1a havuzda karantina kimliği yok (allQ)", g.length === 0, JSON.stringify(g)); else console.log("ÖLÇÜM  1a havuzda görünen karantina kimliği:", g.length);
  const f = await s.p.evaluate(ids => ids.filter(i => findQ(i)), KIM);
  if (BEKLENEN_GIZLI) t("1b findQ karantina kimliği döndürmüyor", f.length === 0, JSON.stringify(f)); else console.log("ÖLÇÜM  1b findQ ile bulunan:", f.length);
  const sayac = await s.p.evaluate(() => ({ soruSayisi: soruSayisi(), allQ: allQ().length }));
  t("1c sayaç = allQ = bağımsız beklenen (BANK tekil − karantina)", BEKLENEN_GIZLI ? sayac.soruSayisi === beklenen && sayac.allQ === beklenen : true, JSON.stringify({ sayac, beklenen }));
  const dom = await s.p.evaluate(() => ({ adet: document.querySelector("#bankCount").textContent.trim(), baslik: document.querySelector(".vhead p").textContent.trim().slice(0, 40) }));
  t("1d ekrandaki sayaç ('N soru' ve başlık) görünen havuzla aynı", dom.adet === sayac.soruSayisi + " soru" && dom.baslik.startsWith(sayac.soruSayisi + " özgün"), JSON.stringify(dom));
  /* arama: karantinadaki 3 sorunun soru metninden ayırt edici parça → sonuç listesinde yok; kontrol sorusu bulunur */
  for (const i of [0, 9, 19]) { const q = kar_q[i], parca = q.q.trim().slice(0, 48);
    await s.p.fill('[data-i="bankQ"]', parca); await s.p.waitForTimeout(250);
    const r = await s.p.evaluate(() => ({ liste: document.querySelector("#bankList").innerText, adet: document.querySelector("#bankCount").textContent.trim() }));
    const var_ = r.liste.includes(parca.slice(0, 30));
    BEKLENEN_GIZLI ? t(`1e arama: ${q.id} sonuçta yok (sayaç "${r.adet}")`, !var_ && r.adet === "0 soru", JSON.stringify({ var_, adet: r.adet })) : console.log(`ÖLÇÜM  1e arama ${q.id}: sonuçta ${var_ ? "VAR" : "yok"}, sayaç ${r.adet}`); }
  { const parca = normal.q.trim().slice(0, 48); await s.p.fill('[data-i="bankQ"]', parca); await s.p.waitForTimeout(250);
    const r = await s.p.evaluate(() => document.querySelector("#bankList").innerText); t("1f kontrol: karantinada olmayan mat-200 sorusu aramada bulunur", r.includes(parca.slice(0, 30))); }
  await s.p.fill('[data-i="bankQ"]', ""); await s.p.waitForTimeout(150);
  /* konu stoku: tüm derslerde topicsOf toplamı = o dersin görünen havuzu; ve Stüdyo ekranındaki "N soru" yazıları topicsOf ile aynı */
  const konu = await s.p.evaluate(() => Object.keys(SUBJ).map(d => ({ d, topla: topicsOf(d).reduce((a, x) => a + x.n, 0), havuz: allQ().filter(q => q.s === d).length })).filter(x => x.topla !== x.havuz));
  t("1g her derste konu stokları toplamı = görünen havuz (uyuşmayan ders yok)", konu.length === 0, JSON.stringify(konu));
  /* etkilenen konular: her (ders, konu) için görünen stok = BANK'taki tekil sorular − o konudaki karantina soruları; konusu tamamen boşalan ve kalıp üreteci olmayan konu listeden düşer */
  const etk = await s.p.evaluate(ids => { const k = new Set(ids), tek = new Map(); BANK.forEach(q => tek.set(q.id, q));
    const onceki = {}; tek.forEach(q => { const a = q.s + "|" + q.t; onceki[a] = (onceki[a] || 0) + 1; });
    const cikan = {}; ids.forEach(i => { const q = tek.get(i); if (q) { const a = q.s + "|" + q.t; cikan[a] = (cikan[a] || 0) + 1; } });
    return Object.keys(cikan).map(a => { const [d, tt] = a.split("|"), e = topicsOf(d).find(x => x.t === tt); return { konu: a, onceki: onceki[a], cikan: cikan[a], simdi: e ? e.n : 0 }; }); }, KIM);
  t(`1h etkilenen ${etk.length} konunun stoku = önceki − karantina (${etk.map(e => e.konu.split("|")[1] + " " + e.onceki + "→" + e.simdi).join("; ")})`, etk.length > 0 && etk.every(e => e.simdi === e.onceki - e.cikan), JSON.stringify(etk));
  await s.p.evaluate(() => { UI.studio.s = "mat"; UI.studio.t = ""; location.hash = "#studyo"; render(); }); await s.p.waitForTimeout(250);
  const stud = await s.p.evaluate(() => { const tops = topicsOf("mat"), konu = new Map(tops.map(x => [x.t, x])), bozuk = []; let sayilan = 0, satir = 0;
    document.querySelectorAll(".sc3-kl .sc3-k").forEach(b => { const ad = b.querySelector(".sc3-k-t").textContent.trim(), alt = b.querySelector(".sc3-k-s").textContent.trim(); if (!b.dataset.t) return; satir++; const e = konu.get(ad); if (!e) { bozuk.push(ad + ": kodda yok"); return; }
      const m = /^(\d+) soru/.exec(alt); if (m) { sayilan++; if (+m[1] !== e.n) bozuk.push(ad + ": ekran " + m[1] + " kod " + e.n); } else if (!e.g) bozuk.push(ad + ": 'N soru' yok ama kalıp da yok"); });
    return { tumu: document.querySelector(".sc3-kl .sc3-k-s").textContent.trim(), konuSayisi: tops.length, satir, sayilan, bozuk }; });
  t(`1i Stüdyo (mat): "Tüm konular" yazısı konu sayısıyla (${stud.konuSayisi}) aynı, ekrandaki her konu satırı kodla tutarlı (${stud.satir} satır, ${stud.sayilan} sayılı)`, stud.tumu.startsWith(stud.konuSayisi + " konudan") && stud.satir === stud.konuSayisi && stud.bozuk.length === 0, JSON.stringify(stud));
  t("1j sayfada betik hatası yok", s.hata.length === 0, s.hata.join(" | ")); await s.c.close(); }

/* 2) sunucu yolu: /api/sorular karantina kimliklerini DÖNERSE bile girmez; ake.ek önbelleği (eski oturum) da girmez */
for (const yol of ["sunucu", "önbellek"]) {
  const satir = kar_q.slice(0, 5).map(q => ({ ...q })), ek = [{ ...normal }];
  const s = yol === "sunucu" ? await sayfa({ sunucuSorulari: [...satir, ...kar_q.slice(5).map(q => ({ ...q }))] }) : await sayfa({ sunucuHata: true, ekOnbellek: [...kar_q.map(q => ({ ...q })), ...ek] });
  await s.p.waitForTimeout(600);
  const g = await gorunen(s.p), ekn = await s.p.evaluate(() => EKQ.length);
  t(`2 ${yol}: ${yol === "sunucu" ? "sunucu 20 karantina sorusunu döndü" : "ake.ek önbelleğinde 20 karantina sorusu var"} (EKQ=${ekn}) → havuzda görünen karantina kimliği 0`, ekn >= 1 && g.length === 0, JSON.stringify({ ekn, g }));
  const cak = await s.p.evaluate(() => havuzRaporu().cakisma.length); t(`2 ${yol}: çatışma raporu üretmedi (statik ile aynı kimlik, farklı içerik hatası değil)`, cak === 0, String(cak));
  await s.c.close(); }

/* 3) yanlışlarım: 2 karantina + 1 normal yerel kayıt → listede yalnız normal; yerel kayıtlar SİLİNMEZ */
{ const k = {}; for (const q of [kar_q[0], kar_q[1], normal]) k[q.id] = { q: snap(q), n: 2, ts: Date.now(), ok: 0, learned: false, last: -1, dk: "2000-01-01" };
  const s = await sayfa({ yanlislar: k });
  const once = await s.p.evaluate(() => Object.keys(S.mistakes).length);
  await s.p.evaluate(() => { location.hash = "#yanlislar"; render(); }); await s.p.waitForTimeout(300);
  const r = await s.p.evaluate(() => ({ satir: document.querySelectorAll(".mli").length, metin: document.body.innerText, acik: openMistakes().length, tum: hataEntries().length }));
  t("3a yerel kayıt 3 (2 karantina + 1 normal) yüklendi", once === 3, String(once));
  t("3b yanlışlar listesinde yalnız 1 satır (normal soru)", r.satir === 1 && r.acik === 1 && r.tum === 1, JSON.stringify({ satir: r.satir, acik: r.acik, tum: r.tum }));
  t("3c karantina sorularının metni ekranda yok, normal soru var", !r.metin.includes(kar_q[0].q.trim().slice(0, 30)) && !r.metin.includes(kar_q[1].q.trim().slice(0, 30)) && r.metin.includes(normal.q.trim().slice(0, 30)));
  await s.p.evaluate(() => { saveLocal(); }); const sonra = await s.p.evaluate(() => Object.keys(JSON.parse(localStorage.getItem("ake.state")).mistakes).length);
  t("3d kayıtlar gizlendi ama SİLİNMEDİ (kayıtlı durumda hâlâ 3)", sonra === 3, String(sonra));
  const ac = await s.p.evaluate(() => { location.hash = "#bugun"; render(); return document.body.innerText; }); await s.p.waitForTimeout(200);
  t("3e ana sayfada 'Yanlış defterim (N)' yalnız görünen kayıtları sayar", !/Yanlış defterim \(3\)/.test(await s.p.innerText("body")) , "ana sayfa 3 sayıyor");
  await s.c.close(); }

/* 4) fiilen açılan testlerde karantina sorusu yok: Matematik, her uzunluk (3/5/10/80), çok tekrar */
{ const s = await sayfa(); let ihlal = 0, toplam = 0, acilan = [];
  /* uzunluk düğmeleri sayfadan okunur: 3/5 yalnız #67 sonrası var; olanlar denenir */
  const mevcut = await s.p.evaluate(() => { UI.studio.s = "mat"; location.hash = "#studyo"; render(); return [...document.querySelectorAll('[id^="sc3-n-"]')].map(b => +b.id.slice(6)); }); await s.p.waitForTimeout(200);
  const uzunluklar = [3, 5, 10, 80].filter(n => mevcut.includes(n));
  for (const n of uzunluklar) for (let i = 0; i < (n === 80 ? 12 : 25); i++) {
    await s.p.evaluate(() => { RUN = null; UI.modal = null; UI.studio.s = "mat"; UI.studio.t = ""; if (location.hash !== "#studyo") location.hash = "#studyo"; render(); }); await s.p.waitForTimeout(30);
    await s.p.click("#sc3-n-" + n); await s.p.click("#sc3-go"); await s.p.waitForTimeout(60);
    await s.p.evaluate(() => { if (UI.modal) ACT.kotaOnayla(); }); await s.p.waitForTimeout(90);
    const r = await s.p.evaluate(ids => RUN ? { n: RUN.qs.length, bad: RUN.qs.filter(q => ids.includes(q.id)).length } : { n: 0, bad: 0 }, KIM);
    toplam += r.n; ihlal += r.bad; if (i === 0) acilan.push(n + "→" + r.n); }
  t(`4 Matematik testleri (${uzunluklar.join("/")} × çok tekrar; ${acilan.join(", ")}; toplam ${toplam} soru) içinde karantina sorusu 0`, ihlal === 0 && toplam > 0, "ihlal=" + ihlal);
  await s.c.close(); }

console.log(`\n${gecen} geçti, ${kalan} kaldı`); await b.close(); srv.close(); process.exit(kalan ? 1 : 0);
