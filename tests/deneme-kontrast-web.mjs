// DENEME (web) · KONTRAST ÖLÇÜMÜ: gerçek Chromium + gerçek index.html + sentetik arka uç; hesaplanan renkler gerçek arka planla birleştirilir (alfa dahil). Gerçek cihaz DEĞİL.
// hareket azaltmada/yüksek karşıtlıkta opak. Gerçek Chromium + gerçek index.html + SENTETİK arka uç. Gerçek cihaz DEĞİL.
// Soru doğruluğu / hak / oturum davranışı değiştirilmez: yalnız görünüm ölçülür.
import { createRequire } from "module"; import http from "node:http"; import { readFileSync } from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const require = createRequire(process.cwd() + "/"); const pw = require("playwright");
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), INDEX = readFileSync(process.env.INDEX_YOLU || KOK + "/index.html");
const SORULAR = JSON.parse(readFileSync(KOK + "/sorular/ake-mat-200.json", "utf8"));
const srv = http.createServer((q, r) => { q.resume(); q.on("end", () => {
  const p = q.url.split("?")[0], J = (k, o) => { r.writeHead(k, { "content-type": "application/json" }); r.end(JSON.stringify(o)); };
  if (p === "/") { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); return r.end(INDEX); }
  if (p === "/sorular/liste.json") return J(200, ["ake-mat-200.json"]); if (p === "/sorular/ake-mat-200.json") return J(200, SORULAR);
  if (p === "/api/hesap/ben") return J(401, { error: "giris", ayar: { google: false, eposta: true } });
  if (p.startsWith("/api/")) return J(200, { sorular: [] });
  r.writeHead(404); r.end(); }); }).listen(0);
const PORT = srv.address().port;
const br = await pw.chromium.launch({ executablePath: process.env.CHROME_YOLU || undefined, args: ["--no-sandbox"] });
let kalan = 0; const ok = (c, m) => { console.log((c ? "ok   " : "KALDI ") + m); if (!c) kalan = 1; };
const SORU = [["kısa", "turkce-5"], ["paragraf", "turkce-21"], ["matematik", "amat-7"], ["uzun", "AKE-MAT-200-YKS-007"]];
async function ac(w, h, { yazi = "n", cam = "dengeli", hareket = "no-preference", guc = true, tema = null } = {}) {
  const c = await br.newContext({ viewport: { width: w, height: h }, serviceWorkers: "block", reducedMotion: hareket });
  await c.route(/https:\/\/(fonts\.|static\.cloudflare).*/, r => r.fulfill({ status: 200, body: "", contentType: "text/css" }));
  const p = await c.newPage(); const hatalar = []; p.on("pageerror", e => hatalar.push(String(e)));
  await p.addInitScript(([guc, yazi, cam, tema]) => { Object.defineProperty(navigator, "hardwareConcurrency", { get: () => (guc ? 8 : 2) }); localStorage.setItem("ake.intro", "1"); localStorage.setItem("ake.intro3d", "1"); localStorage.setItem("ake.acilis", "yok"); localStorage.setItem("ake.yazi", yazi);
    localStorage.setItem("ake.yazi", yazi); if (tema) localStorage.setItem("ake.tema", tema); localStorage.setItem("ake.saydam", cam === "opak" ? "off" : "on"); localStorage.setItem("ake.saydamSv", cam === "berrak" ? "belirgin" : "dengeli"); }, [guc, yazi, cam, tema]);
  await p.goto(`http://127.0.0.1:${PORT}/#bugun`); await p.waitForTimeout(3000);
  return { c, p, hatalar };
}


const ID = ["turkce-5", "turkce-21", "amat-7", "AKE-MAT-200-YKS-007"];
const KONTRAST = `(() => {
  const ayr = s => { const m = s.match(/rgba?\\(([^)]+)\\)/); if (!m) return null; const a = m[1].split(/[ ,\\/]+/).filter(Boolean).map(Number); return { r: a[0], g: a[1], b: a[2], a: a.length > 3 ? a[3] : 1 }; };
  const kar = (ust, alt) => ({ r: ust.r * ust.a + alt.r * (1 - ust.a), g: ust.g * ust.a + alt.g * (1 - ust.a), b: ust.b * ust.a + alt.b * (1 - ust.a), a: 1 });
  const arka = el => { const zincir = []; for (let n = el; n; n = n.parentElement) { const c = ayr(getComputedStyle(n).backgroundColor); if (c && c.a > 0) { zincir.push(c); if (c.a >= 1) break; } } let t = { r: 255, g: 255, b: 255, a: 1 }; if (!zincir.length || zincir[zincir.length - 1].a < 1) { const b = ayr(getComputedStyle(document.body).backgroundColor); if (b && b.a > 0) t = kar(b, t); } for (let i = zincir.length - 1; i >= 0; i--) t = kar(zincir[i], t); return t; };
  const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const oran = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  return { metin(el) { const cs = getComputedStyle(el); const bg = arka(el); let fg = ayr(cs.color); fg = kar(fg, bg); return oran(fg, bg); },
    kenar(el) { const cs = getComputedStyle(el); const ust = arka(el.parentElement || el); const k = ayr(cs.borderTopColor); if (!k || parseFloat(cs.borderTopWidth) < 1 || k.a === 0) return null; return oran(kar(k, ust), ust); },
    dolgu(el) { const cs = getComputedStyle(el); const ust = arka(el.parentElement || el); const d = ayr(cs.backgroundColor); if (!d || d.a === 0) return null; return oran(kar(d, ust), ust); } };
})()`;
let kalan2 = 0; const rapor = [];
const olc = async (p, etiket, sel, tur) => {   // tur: m = metin ≥4.5, k = kenar/dolgu ≥3
  const r = await p.evaluate(([K, sel]) => { const E = eval(K); const els = [...document.querySelectorAll(sel)].filter(e => { const q = e.getBoundingClientRect(); return q.width > 0 && q.height > 0; }); return els.slice(0, 6).map(e => ({ m: E.metin(e), k: E.kenar(e), d: E.dolgu(e), t: (e.innerText || "").trim().slice(0, 18) })); }, [KONTRAST, sel]);
  if (!r.length) { console.log("YOK   " + etiket + " (" + sel + ")"); return; }
  const mn = Math.min(...r.map(x => x.m)); const kk = r.map(x => x.k).filter(x => x != null); const dd = r.map(x => x.d).filter(x => x != null);
  rapor.push(`${etiket}: metin ${mn.toFixed(2)}${kk.length ? " kenar " + Math.min(...kk).toFixed(2) : ""}${dd.length ? " dolgu " + Math.min(...dd).toFixed(2) : ""}`);
  ok(mn >= 4.5, `${etiket}: metin kontrastı ≥4.5 (${mn.toFixed(2)})`);
  if (tur === "k" && kk.length) ok(Math.min(...kk) >= 3, `${etiket}: kenar kontrastı ≥3 (${Math.min(...kk).toFixed(2)})`);
};
for (const [w, h] of [[390, 844], [1280, 800]]) for (const tema of ["light", "dark"]) for (const cam of ["opak", "berrak"]) {
  const { c, p } = await ac(w, h, { yazi: "n", tema, cam });
  await p.evaluate(([ids]) => { const qs = ids.map(id => findQ(id) || BANK.find(x => x.id === id)).filter(Boolean); baslatRun({ kind: "exam", title: "Deneme", qs, mode: "exam", dur: 4 }); }, [ID]); await p.waitForTimeout(500);
  await p.click(".run .opt >> nth=1"); await p.click('.qtools [data-a="flag"]'); await p.mouse.move(0, 0); await p.waitForTimeout(300);
  const e = `${w}px ${tema} ${cam}`;
  await olc(p, e + " süre (son 5 dk)", ".timer", "k"); await olc(p, e + " durum satırı", ".rstat span, .rstat .btn", "m"); await olc(p, e + " soru metni", ".qtext", "m");
  await olc(p, e + " şıklar", ".opts .opt", "k"); await olc(p, e + " Sonra bak/Cevabı sil", ".qtools .btn", "k"); await olc(p, e + " Önceki/Sonraki", ".qnav .btn", "k"); await olc(p, e + " Bitir", ".runbar .btn", "k");
  await p.click('.runbar [data-a="finishAsk"]'); await p.waitForTimeout(300);
  await olc(p, e + " onay: boş numaraları", ".bosnolar button", "k"); await olc(p, e + " onay: düğmeler", ".modal .btn, [role=dialog] .btn", "k");
  await c.close();
}
console.log("\n=== KONTRAST ÖZETİ ==="); rapor.forEach(x => console.log(x));
await br.close(); srv.close(); process.exit(kalan);
