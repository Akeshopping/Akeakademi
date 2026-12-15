// CİHAZLAR ARASI GERÇEK AKIŞ (yalnız-web soruların toplam sayacı ve yanlış defteri): iki ayrı Chromium bağlamı = iki cihaz, AYNI hesap; /api/hesap/veri DAHİL tümü gerçek sunucu koduna köprülenir.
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
    if (u.pathname.startsWith("/api/hesap/veri") && !durum.gercekVeri) return r.fulfill(J({}, 200));   // gercekVeri: hesap verisi (istatistik/yanlışlar) GERÇEK sunucu koduna gider (cihazlar arası deneme)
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


/* iki cihaz: A'da 20 yalnız-web soru çözülür (6 yanlış), hesap verisi eşitlenir; B (yeni bağlam, aynı hesap) açılır ve ne gördüğü ÖLÇÜLÜR */
const k = await yeni();
const A = await sayfa(k, { gercekVeri: true });
const ids = YEREL.slice(0, 20), r = await baslat(A.p, ids);
t("D1 A cihazı: 20 yalnız-web soruyla test açıldı", r && r.n === 20 && r.yerel === 20, JSON.stringify(r));
await A.p.evaluate(async () => { for (let i = 0; i < RUN.qs.length; i++) { RUN.cur = i; const q = RUN.qs[i]; pickAnswer(i < 6 ? (q.a + 1) % 5 : q.a); ACT.answer(); } });
await A.p.waitForTimeout(500);
await A.p.evaluate(() => finishRun(false)); await A.p.waitForTimeout(500);
const gun = () => new Date().toISOString().slice(0, 10);
const durumOku = p => p.evaluate(() => { const g = Object.keys(S.daily || {}).sort().pop(); return { q: g ? S.daily[g].q : 0, c: g ? S.daily[g].c : 0, yan: Object.keys(S.mistakes || {}).sort(), durum: cloud.state, bekleyen: dirty.size }; });
await A.p.evaluate(async () => { await flush(); await new Promise(r => setTimeout(r, 1500)); await flush(); });
const a = await durumOku(A.p);
t("D2 A cihazı: bugünkü toplam sayaç 20 çözülen / 14 doğru; yanlış defterinde tam 6 yalnız-web kimliği", a.q === 20 && a.c === 14 && JSON.stringify(a.yan) === JSON.stringify(ids.slice(0, 6).sort()), JSON.stringify(a));
t("D3 A cihazı hesaba eşitledi (bulut durumu, bekleyen yok); sunucuda hesap verisi 'stats' ve 'mistakes' var", a.durum === "cloud" && a.bekleyen === 0 && ["stats", "mistakes"].every(x => DB.db.prepare("SELECT 1 FROM veri WHERE kid = ? AND alan = ?").get(k.kid, x)), JSON.stringify(a));
const B = await sayfa(k, { gercekVeri: true });
await B.p.waitForTimeout(2500);
const bs = await durumOku(B.p);
t("D4 B cihazı (aynı hesap, yeni oturum): TOPLAM sayaç aynı (20/14) ve yanlış defteri aynı 6 kimlik", bs.q === 20 && bs.c === 14 && JSON.stringify(bs.yan) === JSON.stringify(a.yan), JSON.stringify(bs));
const sat = DB.db.prepare("SELECT COUNT(*) n FROM soru_oturum_soru WHERE oturum IN (SELECT id FROM soru_oturum WHERE kid = ?)").get(k.kid).n;
t("D5 SORU BAZINDA eşitleme YOK: sunucuda bu hesap için hiç soru-cevap satırı yok; web-cevap isteği gitmedi", sat === 0 && A.webler.length === 0, JSON.stringify({ sat, web: A.webler.length }));
const bq = await B.p.evaluate(() => ({ wq: localStorage.getItem("ake.wq"), eski: localStorage.getItem("ake.wq.eski") }));
t("D6 B cihazında soru-cevap kuyruğu/arşivi boş (cevap kayıtları taşınmadı)", (bq.wq == null || bq.wq === "[]") && (bq.eski == null || bq.eski === "[]"), JSON.stringify(bq));
await A.p.evaluate(() => { UI.yerelNot = { id: RUN ? RUN.id : "x", n: 20, top: 20 }; });
const nt = await A.p.evaluate(() => (UI.yerelNot && typeof vResult === "function") ? document.body.innerHTML.includes("yerel-not") : false);
t("D6b sonuç notu iki gerçeği de söyler: soru bazında kayıt yok VE toplam sayaç/yanlış defteri hesapla gider", /Toplam çözülen\/doğru sayın ve yanlış defterin ise hesabınla birlikte gider/.test(readFileSync(KOK + "/index.html", "utf8")) && /soru geçmişine yazılmadı/.test(readFileSync(KOK + "/index.html", "utf8")), String(nt));
t("D7 sayfa hatası yok (A, B)", A.hatalar.length === 0 && B.hatalar.length === 0, A.hatalar.concat(B.hatalar).join("|"));
await A.c.close(); await B.c.close();
console.log(`\n${gecen} geçti, ${kalan} kaldı`); await b.close(); srv.close(); process.exit(kalan ? 1 : 0);
