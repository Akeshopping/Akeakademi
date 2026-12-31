// Web soru havuzu: statik BANK + sunucu EKQ'da aynı kimlik İKİ KEZ çözülmez; sayaç = gerçek çözülebilir tekil soru;
// aynı kimlik FARKLI içerikse biri sessizce seçilmez: ikisi de havuzdan çıkar ve çatışma raporuna yazılır.
// Gerçek Chromium + gerçek index.html + SENTETİK arka uç. Çalıştırma: CHROME_YOLU=/usr/bin/google-chrome node tests/havuz-tekil.mjs
// INDEX_YOLU ile başka bir index.html (ör. eski sürüm) verilebilir: eski sürümde bu test KIRMIZI olmalıdır.
import { createRequire } from "module"; import http from "node:http"; import { readFileSync } from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { gomuluKimlik } from "./yardimci/web-sahte.mjs";
const require = createRequire(process.cwd() + "/"); const pw = require("playwright");
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), INDEX = readFileSync(process.env.INDEX_YOLU || KOK + "/index.html");
let gecen = 0, kalan = 0; const t = (ad, ok, ek = "") => { ok ? gecen++ : kalan++; console.log(ok ? "GEÇTİ " : "KALDI ", ad, ok ? "" : ek); };
let SUNUCU_SORULAR = [];
const srv = http.createServer((q, r) => { q.resume(); q.on("end", () => {
  const p = q.url.split("?")[0], J = (k, o) => { r.writeHead(k, { "content-type": "application/json" }); r.end(JSON.stringify(o)); };
  if (p === "/") { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); return r.end(INDEX); }
  if (p === "/api/hesap/ben") return J(401, { error: "giris", ayar: { google: false, eposta: true } });
  if (p === "/api/sorular") return J(200, { sorular: SUNUCU_SORULAR, izinli: gomuluKimlik().concat(SUNUCU_SORULAR.map(q => q.id)) });
  if (p.startsWith("/api/")) return J(200, {});
  r.writeHead(404); r.end(); }); }).listen(0);
const PORT = srv.address().port;
const br = await pw.chromium.launch({ executablePath: process.env.CHROME_YOLU || undefined, args: ["--no-sandbox"] });
const c = await br.newContext({ viewport: { width: 1280, height: 900 } });
await c.route(/https:\/\/(fonts\.|static\.cloudflare).*/, r => r.fulfill({ status: 200, body: "", contentType: "text/css" }));
async function sayfa(sorular) {
  SUNUCU_SORULAR = sorular; const sf = await c.newPage(); const hatalar = []; sf.on("pageerror", e => hatalar.push(String(e)));
  await sf.addInitScript(() => { localStorage.setItem("ake.intro", "1"); localStorage.setItem("ake.intro3d", "1"); localStorage.removeItem("ake.ek"); });
  await sf.goto(`http://127.0.0.1:${PORT}/`); await sf.waitForTimeout(1800); sf.hatalar = hatalar; return sf;
}
/* 0) temel: sunucu sorusu yokken */
const s0 = await sayfa([]);
const base = await s0.evaluate(() => ({ n: soruSayisi(), tekil: new Set(allQ().filter(q => q.src !== "ai").map(q => q.id)).size, tum: allQ().length, ornek: BANK[0], ornek2: BANK[1] }));
t("1 temel: sayaç = tekil çözülebilir soru sayısı", base.n === base.tekil && base.tum === base.tekil, JSON.stringify({ n: base.n, tekil: base.tekil, tum: base.tum }));
await s0.close();
/* 1) sunucu: BANK[0] ile AYNI içerik (yinelenen), BANK[1] ile aynı kimlik FARKLI cevap/çözüm (çatışma), 1 yepyeni soru */
const ayni = JSON.parse(JSON.stringify(base.ornek));
const catisan = JSON.parse(JSON.stringify(base.ornek2)); catisan.q = String(catisan.q) + " (sunucu sürümü farklı)";   /* cevap/çözüm artık sayfaya gelmez; çatışma metin/şık farkıyla sınanır */
const yeni = { id: "sunucu-yeni-1", s: base.ornek.s, t: base.ornek.t, d: 2, q: "Sentetik tekil soru: 2 + 3 kaçtır?", o: ["1", "2", "3", "4", "5"] };
const s1 = await sayfa([ayni, catisan, yeni]);
const r1 = await s1.evaluate(() => {
  const ids = allQ().map(q => q.id), say = id => ids.filter(x => x === id).length;
  return { ek: EKQ.length, n: soruSayisi(), tum: allQ().length, tekilTum: new Set(ids).size, rapor: typeof havuzRaporu === "function" ? havuzRaporu() : null, ids: ids.length };
});
t("2 sunucu soruları gerçekten yüklendi (EKQ=3)", r1.ek === 3, JSON.stringify(r1));
t("3 aynı kimlik+aynı içerik ikinci kez eklenmedi: havuzda her kimlik en fazla bir kez", r1.tum === r1.tekilTum, JSON.stringify(r1));
const a = await s1.evaluate(([id0, id1]) => ({ b0: allQ().filter(q => q.id === id0).length, b1: allQ().filter(q => q.id === id1).length, y: allQ().filter(q => q.id === "sunucu-yeni-1").length }), [base.ornek.id, base.ornek2.id]);
t("4 yinelenen soru (aynı içerik) tam 1 kez çözülebilir", a.b0 === 1, JSON.stringify(a));
t("5 çatışan kimlik (farklı içerik) sessizce seçilmedi: havuzda YOK", a.b1 === 0, JSON.stringify(a));
t("6 çatışma raporu kimliği ve iki sürümün özetini içeriyor", !!r1.rapor && r1.rapor.cakisma.length === 1 && r1.rapor.cakisma[0].id === base.ornek2.id && r1.rapor.cakisma[0].surumler.length === 2 && r1.rapor.cakisma[0].surumler[0].ozet !== r1.rapor.cakisma[0].surumler[1].ozet, JSON.stringify(r1.rapor));
t("7 yepyeni sunucu sorusu 1 kez havuzda", a.y === 1, JSON.stringify(a));
t("8 sayaç = çözülebilir tekil soru: temel + yeni − çatışan", r1.n === base.n + 1 - 1 && r1.n === r1.tekilTum, JSON.stringify({ n: r1.n, beklenen: base.n, tekilTum: r1.tekilTum }));
t("9 sayfa hatası yok", s1.hatalar.length === 0, s1.hatalar.join(" | "));
await br.close(); srv.close(); console.log(`\n${gecen} geçti, ${kalan} kaldı`); process.exit(kalan ? 1 : 0);
