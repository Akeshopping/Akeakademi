// Web görsel/erişilebilirlik ÖLÇÜMÜ: ekranlar × 320/390/820/tablet-yatay/1440/telefon-yatay × açık/koyu × normal/çok büyük yazı.
// Ölçülen (gözle değil, DOM ile): yatay taşma, sabit/yapışık çubuğun altında kalan düğme/seçenek, çok küçük dokunma hedefi.
// Gerçek Chromium + gerçek index.html + SENTETİK arka uç (misafir; hesap/paket verisi yok). Gerçek telefon/gerçek hesap DEĞİL.
// Çalıştırma: CHROME_YOLU=/usr/bin/google-chrome node tests/gorsel-denetim-web.mjs [--rapor dosya.json]  ·  SHOT_DIR=klasör ekran görüntüleri
import { createRequire } from "module"; import http from "node:http"; import { readFileSync, mkdirSync, writeFileSync } from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const require = createRequire(process.cwd() + "/"); const pw = require("playwright");
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), INDEX = readFileSync(process.env.INDEX_YOLU || KOK + "/index.html");
const SORULAR = JSON.parse(readFileSync(KOK + "/sorular/ake-mat-200.json", "utf8"));
const ORNEK = (Array.isArray(SORULAR) ? SORULAR : SORULAR.sorular).find(q => q.id === "AKE-MAT-200-TYT-019");
const srv = http.createServer((q, r) => { q.resume(); q.on("end", () => {
  const p = q.url.split("?")[0], J = (k, o) => { r.writeHead(k, { "content-type": "application/json" }); r.end(JSON.stringify(o)); };
  if (p === "/") { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); return r.end(INDEX); }
  if (/^\/icons\/[\w/.-]+$/.test(p) && !p.includes("..")) { try { const b = readFileSync(KOK + p); r.writeHead(200, { "content-type": p.endsWith(".webp") ? "image/webp" : p.endsWith(".svg") ? "image/svg+xml" : "image/png" }); return r.end(b); } catch (e) { r.writeHead(404); return r.end(); } }   /* Eşik kapısı görselleri */
  if (p === "/sorular/liste.json") return J(200, ["ake-mat-200.json"]);
  if (p === "/sorular/ake-mat-200.json") return J(200, SORULAR);
  if (p === "/api/hesap/ben") return J(401, { error: "giris", ayar: { google: false, eposta: true } });
  if (p.startsWith("/api/")) return J(200, { sorular: [] });
  r.writeHead(404); r.end(); }); }).listen(0);
const PORT = srv.address().port;
const br = await pw.chromium.launch({ executablePath: process.env.CHROME_YOLU || undefined, args: ["--no-sandbox"] });
const VP = [["320", 320, 640], ["390", 390, 844], ["820", 820, 1180], ["tablet-yatay", 1180, 820], ["1440", 1440, 900], ["telefon-yatay", 844, 390]];
const EKRANLAR = [["ana", "#bugun"], ["deneme", "#deneme"], ["plan", "#plan"], ["gelisim", "#gelisim"], ["paket", "#premium"], ["ayarlar", "#ayarlar"], ["yanlislar", "#yanlislar"], ["studyo", "#studyo"], ["ogretmen", "#ogretmen"], ["kartlar", "#kartlar"], ["soru", "run"], ["cozum", "run-cozum"]];
const olc = (altta) => {
  /* görünür = boyutu var + gizli değil + KIRPILMIŞ bir üst öğenin (overflow) dışında kalmıyor (kapalı "Daha fazla" panelleri gibi) */
  const kirpik = e => { const r = e.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const s = getComputedStyle(a); if (s.overflow !== "visible" || s.overflowY !== "visible" || s.overflowX !== "visible") { const q = a.getBoundingClientRect(); if (cy < q.top || cy > q.bottom || cx < q.left || cx > q.right || q.height < 2) return true; } if (a.hasAttribute("inert") || a.getAttribute("aria-hidden") === "true") return true; } return false; };
  /* checkVisibility: kapalı <details> içeriği (content-visibility:hidden), display:none, opacity:0 üst öğeleri de eler */
  const gor = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none" && s.opacity !== "0" && !(e.checkVisibility && !e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) && !kirpik(e); };
  /* onay/radyo kutusunun gerçek dokunma alanı: sarmalayan etiket (varsa) */
  const alan = e => { const l = (e.labels && e.labels[0]) || e.closest("label"); return (l && (e.type === "checkbox" || e.type === "radio")) ? l.getBoundingClientRect() : e.getBoundingClientRect(); };
  const ad = e => (e.tagName.toLowerCase() + (e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\s+/)[0] : "") + ":" + (e.textContent || e.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 28));
  const W = innerWidth, out = { tasma: [], ortulen: [], kucuk: [], dar: 0 };
  if (document.documentElement.scrollWidth > W + 1) {
    out.tasmaPx = document.documentElement.scrollWidth - W;
    for (const e of document.body.querySelectorAll("*")) { if (!gor(e)) continue; const r = e.getBoundingClientRect(); if (r.right > W + 1 && out.tasma.length < 4) out.tasma.push(ad(e) + " sağ=" + Math.round(r.right)); }
  }
  const hedefler = [...document.querySelectorAll("button,a[href],input,select,textarea,[role=button]")].filter(gor).filter(e => !e.closest("#intro,.atl-intro,.atl-intro3d"));
  for (const e of hedefler) { const r = alan(e); if (getComputedStyle(e).display === "inline") continue; /* cümle içi bağlantı: dokunma hedefi ölçütünden muaf */ if (r.height < 24 || r.width < 24) out.kucuk.push(ad(e) + " " + Math.round(r.width) + "x" + Math.round(r.height)); else if (r.height < 40) out.dar++; }
  const H = innerHeight;
  for (const e of hedefler) {
    const r = e.getBoundingClientRect(); if (r.bottom < 0 || r.top > H || r.height < 1) continue;
    const kesik = Math.max(r.top, 0), kesik2 = Math.min(r.bottom, H); if (kesik2 - kesik < r.height * .5) continue;
    const cx = Math.min(Math.max(r.left + r.width / 2, 1), W - 1), cy = (kesik + kesik2) / 2, t = document.elementFromPoint(cx, cy);
    /* yalnız SAYFA SONUNDA ve ekranın alt yarısında örtülen: kaydırarak ulaşılamayan öğe. Üstteki yapışık başlık/yan menü ya da kaydırma sırasındaki geçici örtme kusur sayılmaz. */
    if (altta && t && t !== e && !e.contains(t) && !t.contains(e) && t.getBoundingClientRect().top > H * 0.4 && r.top > H * 0.4) { const s = getComputedStyle(t), kk = t.closest("*"); out.ortulen.push(ad(e) + "  ← örten: " + ad(t) + " [" + s.position + "]"); }
  }
  return out;
};
const sonuclar = [], ozet = {};
for (const [vad, w, h] of VP) for (const tema of ["light", "dark"]) for (const yazi of ["n", "xl"]) {
  const c = await br.newContext({ viewport: { width: w, height: h }, serviceWorkers: "block", reducedMotion: "reduce" });
  await c.route(/https:\/\/(fonts\.|static\.cloudflare).*/, r => r.fulfill({ status: 200, body: "", contentType: "text/css" }));
  const p = await c.newPage(); const hatalar = []; p.on("pageerror", e => hatalar.push(String(e)));
  await p.addInitScript(([tema, yazi]) => { localStorage.setItem("ake.intro", "1"); localStorage.setItem("ake.intro3d", "1"); localStorage.setItem("ake.tema", tema); localStorage.setItem("ake.yazi", yazi); localStorage.setItem("ake.hareket", "off"); }, [tema, yazi]);
  await p.goto(`http://127.0.0.1:${PORT}/#bugun`); await p.waitForTimeout(1800);
  for (const [ead, hedef] of EKRANLAR) {
    if (hedef.startsWith("run")) {
      await p.evaluate(([coz, q]) => { startRun({ kind: "practice", title: "Örnek", qs: [q], mode: "study", force: true, canli: true }); if (coz) { const b = document.querySelector('.opt[data-a="pick"]'); b && b.click(); const c = document.querySelector('[data-a="answer"]'); c && c.click(); } }, [hedef === "run-cozum", ORNEK]);   /* statik soru dosyası artık istemciye yüklenmez: örnek soru doğrudan verilir */
    } else { await p.evaluate(x => { location.hash = x; }, hedef); }
    await p.waitForTimeout(500);
    const pozisyonlar = [0, 0.5, 1], birlesik = { tasma: [], ortulen: new Set(), kucuk: new Set(), dar: 0 };
    for (const k of pozisyonlar) {
      await p.evaluate(k => scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * k), k); await p.waitForTimeout(120);
      const o = await p.evaluate(olc, k === 1);
      if (o.tasma.length && !birlesik.tasma.length) birlesik.tasma = o.tasma; birlesik.tasmaPx = Math.max(birlesik.tasmaPx || 0, o.tasmaPx || 0);
      o.ortulen.forEach(x => birlesik.ortulen.add(x)); o.kucuk.forEach(x => birlesik.kucuk.add(x)); birlesik.dar = Math.max(birlesik.dar, o.dar);
    }
    const kayit = { vp: vad, tema, yazi, ekran: ead, tasmaPx: birlesik.tasmaPx || 0, tasma: birlesik.tasma, ortulen: [...birlesik.ortulen], kucuk: [...birlesik.kucuk], dar: birlesik.dar, sayfaHatasi: hatalar.length };
    sonuclar.push(kayit);
    if (process.env.SHOT_DIR && (yazi === "xl" || tema === "dark" || vad !== "tablet-yatay") ) { mkdirSync(process.env.SHOT_DIR, { recursive: true }); await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: `${process.env.SHOT_DIR}/${ead}-${vad}-${tema}-${yazi}.png` }); }
  }
  await c.close();
}
await br.close(); srv.close();
const sorunlu = sonuclar.filter(s => s.tasmaPx > 0 || s.ortulen.length || s.kucuk.length);
const grupla = (f) => { const m = {}; for (const s of sorunlu) { const k = f(s); m[k] = (m[k] || 0) + 1; } return m; };
console.log(`ölçülen ${sonuclar.length} durum (${EKRANLAR.length} ekran × ${VP.length} ekran boyutu × 2 tema × 2 yazı boyutu); sorunlu: ${sorunlu.length}`);
console.log("taşma:", sonuclar.filter(s => s.tasmaPx > 0).length, " örtülen:", sonuclar.filter(s => s.ortulen.length).length, " çok küçük hedef:", sonuclar.filter(s => s.kucuk.length).length, " sayfa hatası:", sonuclar.filter(s => s.sayfaHatasi).length);
console.log("ekrana göre:", JSON.stringify(grupla(s => s.ekran))); console.log("boyuta göre:", JSON.stringify(grupla(s => s.vp)));
const i = process.argv.indexOf("--rapor"); if (i > 0) writeFileSync(process.argv[i + 1], JSON.stringify(sonuclar, null, 1));
