// Web matematik gösterimi: ake-mat-200.json'daki 200 sorunun soru/şık/çözüm metinlerinde ham işaretleme (^{ _{ √{ ** satır başı *) KALMAZ
// ve görünen metin, işaretleme çıkarılmış özgün metinle aynıdır (anlam/harf kaybı yok). Gerçek Chromium + gerçek index.html + SENTETİK arka uç.
// Çalıştırma: CHROME_YOLU=/usr/bin/google-chrome node tests/mat-gosterim-web.mjs
// SHOT_DIR=klasör: ek olarak gerçek soru ekranından 320/390/820 px, açık/koyu ekran görüntüsü alır (önce/sonra kanıtı; INDEX_YOLU ile eski sürüm).
import { createRequire } from "module"; import http from "node:http"; import { readFileSync, mkdirSync } from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { anahtarEnjekte } from "./yardimci/web-sahte.mjs";
const require = createRequire(process.cwd() + "/"); const pw = require("playwright");
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), INDEX = readFileSync(process.env.INDEX_YOLU || KOK + "/index.html");
const SORULAR = JSON.parse(readFileSync(process.env.SORU_YOLU || KOK + "/sorular/ake-mat-200.json", "utf8"));
let gecen = 0, kalan = 0; const t = (ad, ok, ek = "") => { ok ? gecen++ : kalan++; console.log(ok ? "GEÇTİ " : "KALDI ", ad, ok ? "" : ek); };
const srv = http.createServer((q, r) => { q.resume(); q.on("end", () => {
  const p = q.url.split("?")[0], J = (k, o) => { r.writeHead(k, { "content-type": "application/json" }); r.end(JSON.stringify(o)); };
  if (p === "/") { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); return r.end(INDEX); }
  if (p === "/sorular/liste.json") return J(200, ["ake-mat-200.json"]);
  if (p === "/sorular/ake-mat-200.json") return J(200, SORULAR);
  if (p === "/api/hesap/ben") return J(401, { error: "giris", ayar: { google: false, eposta: true } });
  if (p.startsWith("/api/")) return J(200, { sorular: [] });
  r.writeHead(404); r.end(); }); }).listen(0);
const PORT = srv.address().port;
const br = await pw.chromium.launch({ executablePath: process.env.CHROME_YOLU || undefined, args: ["--no-sandbox"] });
const c = await br.newContext({ viewport: { width: 1280, height: 900 } });
await c.route(/https:\/\/(fonts\.|static\.cloudflare).*/, r => r.fulfill({ status: 200, body: "", contentType: "text/css" }));
const sf = await c.newPage(); const hatalar = []; sf.on("pageerror", e => hatalar.push(String(e)));
await sf.addInitScript(() => { localStorage.setItem("ake.intro", "1"); localStorage.setItem("ake.intro3d", "1"); });
  await anahtarEnjekte(sf);
await sf.goto(`http://127.0.0.1:${PORT}/`); await sf.waitForTimeout(2500);

const sonuc = await sf.evaluate(metinler => {
  const kal = [], fark = [];
  const beklenen = s => matOn(String(s)).replace(/\^\{([^}]*)\}/g, "$1").replace(/_\{([^}]*)\}/g, "$1").replace(/√\{([^}]*)\}/g, "√$1").replace(/\*\*([^*]+)\*\*/g, "$1").replace(/(^|\n)\* /g, "$1• ").replace(/\n/g, "");
  for (const m of metinler) {
    const d = document.createElement("div"); d.innerHTML = fq(m.s);
    const g = d.textContent;
    if (/\^\{|_\{|√\{|\*\*|(^|\n)\* /.test(g)) kal.push(m.id + ": " + g.slice(0, 60));
    if (g.replace(/\n/g, "") !== beklenen(m.s)) fark.push(m.id + "\n  görünen: " + g.slice(0, 80) + "\n  beklenen: " + beklenen(m.s).slice(0, 80));
  }
  return { n: metinler.length, kal: kal.slice(0, 5), kalSay: kal.length, fark: fark.slice(0, 3), farkSay: fark.length };
}, SORULAR.flatMap(q => [{ id: q.id + ".q", s: q.q }, { id: q.id + ".x", s: q.x }, ...q.o.map((o, i) => ({ id: q.id + ".o" + i, s: o }))]));
t(`1 ${sonuc.n} metinde (200 soru × soru+5 şık+çözüm) ham işaretleme kalmadı`, sonuc.kalSay === 0, JSON.stringify(sonuc.kal));
t("2 görünen metin = işaretlemesi çıkarılmış özgün metin (anlam/harf kaybı yok)", sonuc.farkSay === 0, JSON.stringify(sonuc.fark));
const madde = await sf.evaluate(() => fq("Şunlar bilinir:\n* x irrasyonel\n* y rasyonel\n3 * 4 = 12"));
t("3 satır başı '* ' madde işareti '•' olur, satır ortası yıldıza dokunulmaz", madde.includes("• x irrasyonel<br>• y rasyonel") && madde.includes("3 * 4 = 12"), madde);
/* 200'lük dosya yüklenir (BANK'ta 200 kimlik); etiketi onay bekleyen 20'si web KARANTİNASINDA olduğundan havuzda (findQ/allQ) 180'i görünür (tests/web-karantina*.mjs) */
const yuklu = await sf.evaluate(() => ({ dosya: new Set(BANK.filter(q => q.id.startsWith("AKE-MAT-200-")).map(q => q.id)).size, havuz: allQ().filter(q => q.id.startsWith("AKE-MAT-200-")).length, kontrol: (() => { const i = BANK.map(q => q.id).find(x => x.startsWith("AKE-MAT-200-") && !KARANTINA.has(x)); return !!findQ(i); })(), k005: findQ("AKE-MAT-200-YKS-005") }));
t("4 gerçek 200'lük dosya sayfada yüklü (200 kimlik) ve karantina dışındaki 180'i havuzda", yuklu.dosya === 200 && yuklu.havuz === 180 && yuklu.kontrol && yuklu.k005 === null, JSON.stringify(yuklu));

if (process.env.SHOT_DIR) {
  mkdirSync(process.env.SHOT_DIR, { recursive: true });
  const ekran = [[320, 640, "320"], [390, 844, "390"], [820, 1180, "820"]];
  for (const id of ["AKE-MAT-200-YKS-005", "AKE-MAT-200-YKS-013", "AKE-MAT-200-YKS-019"]) {
    for (const tema of ["light", "dark"]) for (const [w, h, ad] of ekran) {
      await sf.setViewportSize({ width: w, height: h });
      await sf.evaluate(([id, tema]) => { document.documentElement.setAttribute("data-theme", tema); const q = findQ(id); startRun({ kind: "practice", title: "Örnek", qs: [q], mode: "study", force: true, canli: true }); }, [id, tema]);
      await sf.waitForSelector(".run .qcard .opt", { timeout: 8000 }); await sf.evaluate(() => document.querySelectorAll("#intro,.atl-intro,.atl-intro3d").forEach(e => e.remove())); await sf.waitForTimeout(500);
      const dosya = `${process.env.SHOT_DIR}/web-${id.slice(-7)}-${ad}-${tema}.png`;
      const png = await sf.screenshot({ path: dosya, fullPage: false });
      t(`ekran görüntüsü boş değil: ${id.slice(-7)} ${ad} ${tema} (${png.length} bayt)`, png.length > 8000, "boş/perde görüntüsü: dosya kanıt olarak kullanılamaz");
    }
  }
}
t("5 sayfa hatası yok", hatalar.length === 0, hatalar.join(" | "));
await br.close(); srv.close(); console.log(`\n${gecen} geçti, ${kalan} kaldı`); process.exit(kalan ? 1 : 0);
