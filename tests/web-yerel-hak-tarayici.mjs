// Yalnız-web (yerel) sorular · TARAYICI + GERÇEK SUNUCU KODU: gerçek Chromium + gerçek index.html; /api/hesap/* ve /api/soru/* istekleri
// gerçek sunucu işleyicilerine (functions/api/**, lib/soru-api.js, node:sqlite) köprülenir. Arka uç sentetik hesap/sentetik soru satırlarıyla çalışır.
// Doğrulananlar: yalnız-web 180 sorunun erişimi geri geldi; hak AYNI çalışma kaydında bir kez ayrılır (/api/hesap/kota ÇAĞRILMAZ); yerel cevaplar sunucuya GİTMEZ;
// yanıt kaybında yeniden deneme çift ücretlendirmez; çevrimdışı kuyruk yalnız sunucu sorularını taşır; sonuç metni "kaydedildi" demez.
// Çalıştırma: CHROME_YOLU=/usr/bin/google-chrome node tests/web-yerel-hak-tarayici.mjs
import { createRequire } from "module"; import http from "node:http"; import { readFileSync } from "node:fs"; import path from "node:path"; import { fileURLToPath, pathToFileURL } from "node:url"; import { resolve } from "node:path";
import { kur, tohumla } from "./yardim/soru-v2.mjs";
import { kotaKimligiEposta } from "../lib/kota.js";
const require = createRequire(process.cwd() + "/"); const pw = require("playwright");
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const oku = y => readFileSync(KOK + "/" + y, "utf8");
const yayim = JSON.parse(oku("sorular/liste.json")).flatMap(d => JSON.parse(oku("sorular/" + d)).map(q => q.id));
const KAR = new Set(JSON.parse(oku("fabrika/karantina.json"))["ake-mat-200"].idler);
const YEREL = yayim.filter(id => /^AKE-MAT-200-TYT-\d{3}$/.test(id) && !KAR.has(id));
const OK = Array.from({ length: 40 }, (_, i) => `ok-${i}`);

const T = await kur(), { giris, DB } = T; await T.hazirla();
{ const tk = await giris("yerel-tarayici-tohum@ornek.com"); await T.api("web-calisma", { cookie: tk.cookie, govde: {} }); }   // lazy şemayı oluşturur
for (const q of readFileSync(new URL("../migrations/0005_web_calisma_imza.sql", import.meta.url), "utf8").split("\n").filter(l => /^ALTER/.test(l))) DB.db.exec(q);   // migration 0005 (taslak) uygulanmış D1
tohumla(DB, 40, { onek: "ok", s: "mat", konular: ["A", "B"] });
const hesapMod = await import(pathToFileURL(resolve("functions/api/hesap/[[yol]].js")).href), soruMod = await import(pathToFileURL(resolve("functions/api/soru/[[yol]].js")).href);
const ORIGIN = "https://akeakademi.test";

const srv = http.createServer((q, r) => { const f = q.url.split("?")[0]; if (f === "/" || f === "/index.html") { r.setHeader("content-type", "text/html; charset=utf-8"); return r.end(readFileSync(KOK + "/index.html")); } r.statusCode = 404; r.end(); });
await new Promise(r => srv.listen(0, "127.0.0.1", r)); const URL0 = "http://127.0.0.1:" + srv.address().port + "/";
const b = await pw.chromium.launch(process.env.CHROME_YOLU ? { executablePath: process.env.CHROME_YOLU } : {});
let gecen = 0, kalan = 0;
const t = (ad, ok, ek = "") => { ok ? gecen++ : kalan++; console.log(ok ? "GEÇTİ " : "KALDI ", ad, ok ? "" : ek); };
const J = (o, st = 200) => ({ status: st, contentType: "application/json", body: JSON.stringify(o) });
let no = 0;

/* sayfa: gerçek sunucuya köprü. durum.kayipIlk: ilk web-calisma yanıtı İSTEMCİYE ULAŞMAZ (sunucu hakkı ayırmıştır) */
async function sayfa(k, durum = {}) {
  const c = await b.newContext({ viewport: { width: 1200, height: 900 }, serviceWorkers: "block", reducedMotion: "reduce" });
  const p = await c.newPage(), kayitlar = [], webler = [], kotalar = [], hatalar = [];
  p.on("pageerror", e => hatalar.push(e.message));
  await p.route("**/api/**", async r => {
    const rq = r.request(), u = new URL(rq.url()), m = u.pathname.match(/^\/api\/(hesap|soru)\/(.+)$/);
    if (!m) return r.fulfill(J({}, 404));
    if (u.pathname.startsWith("/api/hesap/veri")) return r.fulfill(J({}, 200));
    const govde = rq.postData();
    if (m[2] === "web-calisma") kayitlar.push(JSON.parse(govde || "{}"));
    if (m[2] === "web-cevap") webler.push(JSON.parse(govde || "{}"));
    if (m[2] === "kota") kotalar.push(rq.method());
    const mod = m[1] === "hesap" ? hesapMod : soruMod;
    const yanit = await mod.onRequest({ request: new Request(ORIGIN + u.pathname + u.search, { method: rq.method(), headers: { "content-type": "application/json", origin: ORIGIN, cookie: k.cookie, "cf-connecting-ip": "10.77.0.1" }, body: ["GET", "HEAD"].includes(rq.method()) ? undefined : govde }), env: T.env, params: { yol: m[2].split("/") } });
    const metin = await yanit.text();
    if (m[2] === "web-calisma" && durum.kayipIlk && kayitlar.length === 1) return r.abort("failed");   // sunucu işledi, yanıt kayboldu
    return r.fulfill({ status: yanit.status, contentType: "application/json", body: metin });
  });
  await p.goto(URL0 + "#bugun", { waitUntil: "load" });
  await p.waitForFunction(() => HESAP.hazir && HESAP.user, null, { timeout: 8000 }); await p.waitForTimeout(300);
  return { c, p, kayitlar, webler, kotalar, hatalar };
}
/* test başlat: verilen kimliklerle RUN açılana kadar onay penceresini kabul eder; sonra tüm soruları doğru cevaplar (isteğe bağlı) */
const baslat = (p, ids) => p.evaluate(async ids => {
  RUN = null; UI.modal = null; window.__toast = []; const eski = window.toast; window.toast = (m, ...a) => { window.__toast.push(String(m)); return eski && eski(m, ...a); };
  const hav = BANK.filter(x => !x.p && x.o && x.o.length >= 4);
  const qs = ids.map((id, i) => Object.assign({}, hav[i % hav.length], { id }));
  startRun({ kind: "practice", title: "Test", mode: "study", qs, secs: [{ n: "T", from: 0, to: qs.length }], dur: 0 });
  for (let i = 0; i < 40 && !RUN; i++) { if (UI.kotaBekleyen) ACT.kotaOnayla(); await new Promise(r => setTimeout(r, 100)); }
  await new Promise(r => setTimeout(r, 500));
  return RUN ? { id: RUN.id, n: RUN.qs.length, yerel: (RUN.yerel || []).length, ids: RUN.qs.map(q => q.id) } : null;
}, ids);
const cevapla = p => p.evaluate(async () => { for (let i = 0; i < RUN.qs.length; i++) { RUN.cur = i; pickAnswer(RUN.qs[i].a); ACT.answer(); } return RUN.qs.length; });
const oku2 = (p, k) => p.evaluate(k => { try { return JSON.parse(localStorage.getItem(k) || "[]"); } catch (e) { return "bozuk"; } }, k);
const toastlar = p => p.evaluate(() => window.__toast || []);
const kullanim = async k => { const e = DB.db.prepare("SELECT eposta FROM kullanici WHERE id = ?").get(k.kid).eposta, kimlik = await kotaKimligiEposta(T.env, e); const r = DB.db.prepare("SELECT adet FROM ucretsiz_kimlik WHERE kimlik = ? AND tur = 'soru'").get(kimlik); return r ? r.adet : 0; };
const kayitSay = k => DB.db.prepare("SELECT COUNT(*) n FROM soru_oturum WHERE kid = ?").get(k.kid).n;
const satirlar = k => DB.db.prepare("SELECT soru_id, secim FROM soru_oturum_soru WHERE oturum IN (SELECT id FROM soru_oturum WHERE kid = ?)").all(k.kid);
const yeni = async (premium) => { const k = await giris(`ty${++no}@ornek.com`); if (premium) T.premiumYap(k.kid); return k; };

/* 1) ücretsiz: 10 yalnız-web + 10 sunucu sorusu */
{ const k = await yeni(), s = await sayfa(k), ids = [...YEREL.slice(0, 10), ...OK.slice(0, 10)];
  const r = await baslat(s.p, ids);
  t("1a test AÇILDI (180 yalnız-web sorudan 10'u dahil), 20 soru", r && r.n === 20, JSON.stringify(r));
  t("1b yerel kimlikler RUN'a işlendi: 10", r && r.yerel === 10, JSON.stringify(r));
  t("1c TEK web-calisma isteği, /api/hesap/kota HİÇ çağrılmadı (ikinci ücretlendirme yok)", s.kayitlar.length === 1 && s.kotalar.length === 0, JSON.stringify({ k: s.kayitlar.length, kota: s.kotalar }));
  t("1d hak sunucuda tam 20", await kullanim(k) === 20, String(await kullanim(k)));
  const tt = (await toastlar(s.p)).join(" | ");
  t("1e başlangıç metni: yalnız bu cihazda çözülür + sunucu kaydına yazılmaz + hak düştü; 'kaydedildi/eşitlendi' YOK", /10 soru yalnız bu cihazda çözülür/.test(tt) && /soru kaydına yazılmaz/.test(tt) && /hakkından düştü/.test(tt) && !/kaydedildi|eşitlen/.test(tt), tt);
  await cevapla(s.p); await s.p.waitForTimeout(3000);
  const gonderilen = s.webler.flatMap(x => x.cevaplar.map(c => c.soru));
  t("1f web-cevap yalnız 10 SUNUCU sorusunu taşıdı, hiçbir yerel soru gitmedi", gonderilen.length === 10 && gonderilen.every(id => OK.includes(id)), JSON.stringify(gonderilen));
  const sat = satirlar(k);
  t("1g sunucuda 10 satır, hepsi cevaplanmış; yerel soru satırı yok", sat.length === 10 && sat.every(x => x.secim != null && OK.includes(x.soru_id)), JSON.stringify(sat));
  t("1h kuyruk boş, arşiv boş (yerel cevaplar 'izinsiz' diye arşive düşmedi)", JSON.stringify(await oku2(s.p, "ake.wq")) === "[]" && JSON.stringify(await oku2(s.p, "ake.wq.eski")) === "[]", JSON.stringify({ q: await oku2(s.p, "ake.wq"), a: await oku2(s.p, "ake.wq.eski") }));
  await s.p.evaluate(() => finishRun(false)); await s.p.waitForTimeout(500);
  const not = await s.p.evaluate(() => { const e = document.getElementById("yerel-not"); return e ? e.innerText : null; });
  t("1i sonuç ekranı notu: 10 soru yalnız bu cihazda, soru geçmişine yazılmadı, Premium/mobilde görünmez; 'kaydedildi' demiyor", !!not && /10 soru yalnız bu cihazda çözüldü/.test(not) && /yazılmadı/.test(not) && /mobil/.test(not) && !/kaydedildi|eşitlendi/.test(not), String(not));
  t("1j sayfa hatası yok", s.hatalar.length === 0, s.hatalar.join("|")); await s.c.close(); }

/* 2) ücretsiz: yalnızca 20 yalnız-web soru → ESKİDEN (#80) açılmıyordu */
{ const k = await yeni(), s = await sayfa(k), r = await baslat(s.p, YEREL.slice(20, 40));
  t("2a yalnız 20 yalnız-web soruyla test AÇILDI (#80'de açılmıyordu)", r && r.n === 20 && r.yerel === 20, JSON.stringify(r));
  t("2b hak 20, çalışma kaydı 1, sunucu soru satırı 0", await kullanim(k) === 20 && kayitSay(k) === 1 && satirlar(k).length === 0, JSON.stringify({ hak: await kullanim(k), kayit: kayitSay(k), sat: satirlar(k).length }));
  await cevapla(s.p); await s.p.waitForTimeout(2500);
  t("2c hiç web-cevap isteği yok; kuyruk ve arşiv boş", s.webler.length === 0 && JSON.stringify(await oku2(s.p, "ake.wq")) === "[]" && JSON.stringify(await oku2(s.p, "ake.wq.eski")) === "[]", JSON.stringify({ w: s.webler.length }));
  t("2d /api/hesap/kota çağrılmadı", s.kotalar.length === 0, JSON.stringify(s.kotalar)); await s.c.close(); }

/* 3) yanıt kaybı: sunucu hakkı ayırdı, yanıt istemciye ulaşmadı; aynı sorularla yeniden başlatınca İKİNCİ hak ayrılmaz */
{ const k = await yeni(), s = await sayfa(k, { kayipIlk: true }), ids = [...YEREL.slice(40, 50), ...OK.slice(10, 20)];
  const r1 = await baslat(s.p, ids);
  t("3a ilk deneme: yanıt kayboldu, test açılmadı, sunucu hakkı 20 ayırdı", r1 === null && await kullanim(k) === 20 && kayitSay(k) === 1, JSON.stringify({ r1, hak: await kullanim(k), kayit: kayitSay(k) }));
  const cid1 = s.kayitlar[0].calisma;
  const r2 = await baslat(s.p, ids.slice().reverse());   // aynı kimlikler (sıra farklı)
  t("3b yeniden denemede AYNI çalışma kimliği kullanıldı", s.kayitlar.length === 2 && s.kayitlar[1].calisma === cid1, JSON.stringify(s.kayitlar.map(x => x.calisma)));
  t("3b2 yeniden denemede ilk gönderilen liste BİREBİR (aynı sırayla) tekrar gönderildi → sunucu 409 vermez", JSON.stringify(s.kayitlar[1].sorular) === JSON.stringify(s.kayitlar[0].sorular) && s.kayitlar[1].mod === s.kayitlar[0].mod, JSON.stringify(s.kayitlar.map(x => x.sorular.slice(0, 2))));
  t("3c ikinci hak ayrılmadı: sayaç hâlâ 20, kayıt 1; test açıldı", await kullanim(k) === 20 && kayitSay(k) === 1 && r2 && r2.n === 20, JSON.stringify({ hak: await kullanim(k), kayit: kayitSay(k), r2 }));
  t("3d bekleyen kimlik temizlendi (başarıdan sonra)", (await s.p.evaluate(() => localStorage.getItem("ake.wcbek"))) === null);
  const baska = await baslat(s.p, YEREL.slice(60, 65));   // farklı seçim: yeni çalışma, yeni hak (meşru)
  t("3e farklı bir seçim yeni çalışma kimliğiyle ayrı hak ayırır (5 soru, toplam 25 > 20 → kalan 0 olduğundan açılmaz)", baska === null && await kullanim(k) === 20, JSON.stringify({ baska, hak: await kullanim(k) }));
  await s.c.close(); }

/* 4) çevrimdışı: yerel cevaplar kuyruğa hiç girmez; sunucu cevapları kuyrukta bekler, çevrimiçi olunca BİR kez gider */
{ const k = await yeni(), s = await sayfa(k), ids = [...YEREL.slice(70, 75), ...OK.slice(20, 25)];
  const r = await baslat(s.p, ids); await s.c.setOffline(true);
  await cevapla(s.p); await s.p.waitForTimeout(1800);
  const q = await oku2(s.p, "ake.wq");
  t("4a çevrimdışı: kuyrukta YALNIZ 5 sunucu sorusu (yerel 5 soru kuyruğa girmedi)", Array.isArray(q) && q.length === 5 && q.every(x => OK.includes(x.s)), JSON.stringify(q.map(x => x.s)));
  await s.c.setOffline(false); s.webler.length = 0; await s.p.evaluate(() => window.dispatchEvent(new Event("online"))); await s.p.waitForTimeout(2800);
  const g = s.webler.flatMap(x => x.cevaplar.map(c => c.soru));
  t("4b çevrimiçi olunca 5 sunucu cevabı gitti, yerel yok; kuyruk boş", g.length === 5 && g.every(id => OK.includes(id)) && JSON.stringify(await oku2(s.p, "ake.wq")) === "[]", JSON.stringify(g));
  s.webler.length = 0; await s.p.evaluate(() => window.dispatchEvent(new Event("online"))); await s.p.waitForTimeout(1500);
  t("4c ikinci tetiklemede tekrar gönderim yok; sunucuda 5 cevaplı satır", s.webler.length === 0 && satirlar(k).filter(x => x.secim != null).length === 5, JSON.stringify({ w: s.webler.length, s: satirlar(k).length }));
  t("4d hak 10 (5 yerel + 5 sunucu), tek kayıt", await kullanim(k) === 10 && kayitSay(k) === 1, JSON.stringify({ hak: await kullanim(k) })); await s.c.close(); }

/* 5) Premium: hak düşmez; yalnız-web için sunucu kaydı açılmaz; yerel cevaplar gitmez, 'izinsiz/kayıt yok' uyarısı çıkmaz */
{ const k = await yeni(true), s = await sayfa(k), r = await baslat(s.p, YEREL.slice(80, 90));
  t("5a Premium: test açıldı (10 yalnız-web soru), /api/hesap/kota çağrılmadı", r && r.n === 10 && s.kotalar.length === 0, JSON.stringify(r));
  await cevapla(s.p); await s.p.waitForTimeout(3000);
  t("5b sunucuda kayıt ve satır yok, hak sayacı 0", kayitSay(k) === 0 && satirlar(k).length === 0 && await kullanim(k) === 0, JSON.stringify({ kayit: kayitSay(k), hak: await kullanim(k) }));
  t("5c hiçbir cevap gönderilmedi (web-cevap yok); kuyruk ve arşiv boş", s.webler.length === 0 && JSON.stringify(await oku2(s.p, "ake.wq")) === "[]" && JSON.stringify(await oku2(s.p, "ake.wq.eski")) === "[]", JSON.stringify({ w: s.webler.length, a: await oku2(s.p, "ake.wq.eski") }));
  const tt = (await toastlar(s.p)).join(" | ");
  t("5d Premium kullanıcıya doğru metin: yalnız bu cihazda, soru kaydına yazılmaz; 'Premium analize işlenemedi' hatası YOK", /yalnız bu cihazda çözülür/.test(tt) && !/analizine işlenemedi/.test(tt), tt); await s.c.close(); }

/* 6) karışık Premium: sunucu soruları gider, yerel gitmez */
{ const k = await yeni(true), s = await sayfa(k), r = await baslat(s.p, [...YEREL.slice(90, 94), ...OK.slice(30, 34)]);
  await cevapla(s.p); await s.p.waitForTimeout(3200);
  const g = s.webler.flatMap(x => x.cevaplar.map(c => c.soru));
  t("6a Premium karışık: 4 sunucu cevabı gitti, yerel yok; satır 4; arşiv boş", g.length === 4 && g.every(id => OK.includes(id)) && satirlar(k).length === 4 && JSON.stringify(await oku2(s.p, "ake.wq.eski")) === "[]", JSON.stringify({ g, sat: satirlar(k).length })); await s.c.close(); }

console.log(`\n${gecen} geçti, ${kalan} kaldı`); await b.close(); srv.close(); process.exit(kalan ? 1 : 0);
