// GİRİŞ + AÇILIŞ (web): açılış politikası (yalnız ilk ziyaret), hareketi azalt, "Önizle", giriş sayfası marka/taşma/dokunma/odak/hata duyurusu, gerçek piksel kontrastı.
// Gerçek Chromium + gerçek index.html + SENTETİK arka uç (e-posta kodu/oturum YOK: /api/hesap/* uçları sahte). Gerçek cihaz/hesap DEĞİL.
import { createRequire } from "module"; import http from "node:http"; import { readFileSync, existsSync } from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const require = createRequire(process.cwd() + "/"); const pw = require("playwright");
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), INDEX = readFileSync(process.env.INDEX_YOLU || KOK + "/index.html");
const MIME = { html: "text/html; charset=utf-8", js: "text/javascript", mjs: "text/javascript", css: "text/css", json: "application/json" };
let kodCevap = { k: 200, o: { ok: true } };
const srv = http.createServer((q, r) => { q.resume(); q.on("end", () => {
  const p = q.url.split("?")[0], J = (k, o) => { r.writeHead(k, { "content-type": "application/json" }); r.end(JSON.stringify(o)); };
  if (p === "/") { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); return r.end(INDEX); }
  if (p.startsWith("/acilis/")) { const f = path.join(KOK, p.endsWith("/") ? p + "index.html" : p); if (existsSync(f)) { r.writeHead(200, { "content-type": MIME[f.split(".").pop()] || "application/octet-stream" }); return r.end(readFileSync(f)); } }
  if (/^\/icons\/[\w./-]+$/.test(p) && !p.includes("..") && existsSync(KOK + p)) { r.writeHead(200, { "content-type": p.endsWith(".webp") ? "image/webp" : p.endsWith("woff2") ? "font/woff2" : p.endsWith(".svg") ? "image/svg+xml" : "image/png" }); return r.end(readFileSync(KOK + p)); }
  if (p === "/sorular/liste.json") return J(200, []); if (p === "/api/hesap/ben") return J(401, { error: "giris" });
  if (p === "/api/hesap/kod-gonder") return J(200, { ok: true }); if (p === "/api/hesap/kod-dogrula") return J(kodCevap.k, kodCevap.o);
  if (p.startsWith("/api/")) return J(200, { sorular: [] });
  r.writeHead(404); r.end(); }); }).listen(0);
const PORT = srv.address().port;
const br = await pw.chromium.launch({ executablePath: process.env.CHROME_YOLU || undefined, args: ["--no-sandbox", "--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
let kalan = 0; const ok = (c, m) => { console.log((c ? "ok   " : "KALDI ") + m); if (!c) kalan = 1; };
async function sayfa(o = {}) {
  const c = await br.newContext({ viewport: { width: o.w || 390, height: o.h || 844 }, serviceWorkers: "block", reducedMotion: o.azalt ? "reduce" : "no-preference" });
  await c.route(/https:\/\/(fonts\.|static\.cloudflare).*/, r => r.fulfill({ status: 200, body: "", contentType: "text/css" }));
  await c.addInitScript(([t, y, cam, ilk, eski]) => { Object.defineProperty(navigator, "hardwareConcurrency", { get: () => 8 }); if (!sessionStorage.getItem("__kur")) { sessionStorage.setItem("__kur", "1"); if (!ilk) { localStorage.setItem("ake.intro", "1"); localStorage.setItem("ake.intro3d", "1"); } if (eski) localStorage.setItem("ake.intro", "1"); localStorage.setItem("ake.tema", t); localStorage.setItem("ake.yazi", y); localStorage.setItem("ake.saydam", cam); localStorage.setItem("ake.saydamSv", cam); } }, [o.tema || "light", o.yazi || "n", o.cam || "opak", !!o.ilk, !!o.eski]);
  const p = await c.newPage(); const hatalar = []; p.on("pageerror", e => hatalar.push(String(e)));
  await p.goto(`http://127.0.0.1:${PORT}/${o.rota || "#hesap"}`); await p.waitForTimeout(o.bekle || 1200);
  return { c, p, hatalar };
}
const ivar = p => p.evaluate(() => !!document.getElementById("atlIntro"));

// 0) Açılış SÜRESİ (yazılım GL = en kötü durum; gerçek cihaz/GPU ölçümü DEĞİL): kendiliğinden biter, Geç düğmesi hemen çalışır
{
  const c = await br.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: "block" });
  await c.route(/https:\/\/(fonts\.|static\.cloudflare).*/, r => r.fulfill({ status: 200, body: "", contentType: "text/css" }));
  await c.addInitScript(() => { Object.defineProperty(navigator, "hardwareConcurrency", { get: () => 8 }); });
  const p = await c.newPage(); const t0 = Date.now(); await p.goto(`http://127.0.0.1:${PORT}/#bugun`);
  await p.waitForFunction(() => !!document.getElementById("atlIntro"), null, { timeout: 15000 }).catch(() => { });
  const basladi = Date.now() - t0;
  await p.waitForFunction(() => !document.getElementById("atlIntro"), null, { timeout: 20000, polling: 100 }).catch(() => { });
  const toplam = Date.now() - t0;
  console.log(`ÖLÇÜM açılış (yazılım GL, ilk ziyaret): katman ${basladi} ms'de göründü, ${toplam} ms'de kapandı`);
  ok(toplam <= 9500, `açılış kendiliğinden ≤9,5 sn'de kapanır (yazılım GL; ölçülen ${toplam} ms; aynı yöntemle eski kod bu sandbox’ta 19,4 sn sürdü)`);
  await c.close();
  const k = await sayfa({ ilk: true, rota: "#bugun", w: 1280, h: 800, bekle: 300 });
  const tg = Date.now(); await k.p.evaluate(() => { const f = document.querySelector("#atlIntro iframe"); const b = f && f.contentDocument && f.contentDocument.querySelector(".atla"); if (b) b.click(); else document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" })); });
  await k.p.waitForFunction(() => !document.getElementById("atlIntro"), null, { timeout: 4000, polling: 50 }).catch(() => { });
  ok(!(await ivar(k.p)), `"Animasyonu geç" ilk saniyelerde de çalışır (kapanma ${Date.now() - tg} ms)`);
  await k.c.close();
}
// 1) Açılış politikası
{
  const { c, p } = await sayfa({ ilk: true, rota: "#bugun", w: 1280, h: 800, bekle: 1500 });
  ok(await ivar(p), "ilk ziyaret: açılış otomatik oynar");
  ok(await p.evaluate(() => !!document.querySelector("#atlIntro .av-ac-atla, #atlIntro .atl-skip, #atlIntro iframe")), "ilk ziyaret: açılış katmanı (geç düğmesi ya da sahne çerçevesi) var");
  await p.keyboard.press("Escape"); await p.waitForTimeout(1400);
  ok(!(await ivar(p)), "Escape açılışı kapatır");
  ok(await p.evaluate(() => localStorage.getItem("ake.acilis.goruldu") === "1"), "ilk açılış 'görüldü' olarak kaydedilir");
  await p.reload(); await p.waitForTimeout(1500);
  ok(!(await ivar(p)), "tekrar gelen ziyaretçi (yenileme): açılış OYNAMAZ");
  await p.evaluate(() => atlIntro(true)); await p.waitForTimeout(500);
  ok(await ivar(p), "Ayarlar 'Önizle' (zorla) görülmüş olsa bile çalışır");
  await p.keyboard.press("Escape"); await p.waitForTimeout(1400);
  ok(!(await ivar(p)), "önizleme Escape ile kapanır"); await c.close();
}
{ const { c, p } = await sayfa({ ilk: true, eski: true, rota: "#bugun", w: 1280, h: 800, bekle: 1500 }); ok(!(await ivar(p)), "eski kayıt (ake.intro) olan ziyaretçi 'görüldü' sayılır: açılış yok"); await c.close(); }
{ const { c, p } = await sayfa({ ilk: true, azalt: true, rota: "#bugun", w: 1280, h: 800, bekle: 1500 }); ok(!(await ivar(p)), "hareketi azalt açık + ilk ziyaret: animasyon yok, sayfa doğrudan sabit görünür"); await c.close(); }
{ const { c, p } = await sayfa({ ilk: true, rota: "#tanitim", w: 390, h: 844, bekle: 1500 }); ok(await ivar(p), "tanıtım sayfası ilk ziyarette açılışı oynatır"); await p.keyboard.press("Escape"); await p.waitForTimeout(1400);
  ok(await p.evaluate(() => !!document.querySelector('a[href="#hesap"]')), "tanıtım: hesap/giriş bağlantısı #hesap'a gider"); await c.close(); }

// 2) Giriş sayfası: düzen, dokunma, taşma
async function hesapHazirla(p) { await p.evaluate(() => { HESAP.hazir = true; HESAP.yok = false; HESAP.hata = false; HESAP.user = null; HESAP.ayar = { google: true, eposta: true }; HESAP.adim = "eposta"; HESAP.eposta = ""; HESAP.busy = false; HESAP.err = ""; location.hash = "#hesap"; render(); window.scrollTo(0, 0); }); await p.waitForTimeout(400); }
for (const [w, h, yazi] of [[320, 640, "xl"], [320, 640, "n"], [390, 844, "n"], [820, 1180, "n"], [1440, 900, "n"]]) for (const tema of ["light", "dark"]) {
  const { c, p } = await sayfa({ w, h, yazi, tema }); await hesapHazirla(p); const sorun = [];
  const d = await p.evaluate(() => { const r = s => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return { t: b.top, b: b.bottom, h: b.height, w: b.width }; }; return { tasma: document.documentElement.scrollWidth - innerWidth, marka: r(".giris-marka"), google: r("a.btn.google"), eposta: r('input[name="eposta"]'), gonder: r('form[data-s="girisEposta"] button'), ih: innerHeight, etiket: document.querySelector('input[name="eposta"]')?.getAttribute("aria-label"), h1: !!document.querySelector(".giris-kart h1") }; });
  if (d.tasma > 1) sorun.push("yatay taşma " + d.tasma); if (!d.marka) sorun.push("marka başlığı yok");
  if (!d.google || d.google.h < 44) sorun.push("Google düğmesi <44px"); if (!d.eposta || d.eposta.h < 44) sorun.push("e-posta alanı <44px"); if (!d.gonder || d.gonder.h < 40) sorun.push("kod gönder düğmesi <40px");
  if (d.eposta && d.eposta.t > d.ih - 20) sorun.push("e-posta alanı ilk ekranda değil (üst " + Math.round(d.eposta.t) + " / " + d.ih + ")");
  if (d.etiket !== "E-posta adresi") sorun.push("e-posta alanının ekran okuyucu adı yok"); if (!d.h1) sorun.push("h1 yok");
  ok(sorun.length === 0, `giriş ${w}×${h} yazı=${yazi} ${tema}: marka başlığı, ≥44px hedefler, taşma yok, e-posta alanı ilk ekranda` + (sorun.length ? " → " + sorun.join("; ") : "")); await c.close();
}

// 3) Akış: e-posta → kod → hata duyurusu → geri (sahte uç; gerçek kod/oturum yok)
{
  const { c, p } = await sayfa({ w: 390, h: 844 }); await hesapHazirla(p);
  await p.fill('input[name="eposta"]', "ogrenci@ornek.com"); await p.press('input[name="eposta"]', "Enter"); await p.waitForTimeout(700);
  ok(await p.evaluate(() => document.activeElement && document.activeElement.classList.contains("kod-in")), "kod adımına geçince odak kod alanında");
  const a = await p.evaluate(() => { const k = document.querySelector(".kod-in"); return { ac: k.getAttribute("autocomplete"), im: k.getAttribute("inputmode"), et: k.getAttribute("aria-label") }; });
  ok(a.ac === "one-time-code" && a.im === "numeric" && a.et === "8 haneli kod", "kod alanı: one-time-code, sayısal klavye, ekran okuyucu adı");
  kodCevap = { k: 400, o: { error: "kod_gecersiz" } };
  await p.fill(".kod-in", "12345678"); await p.press(".kod-in", "Enter"); await p.waitForTimeout(700);
  const al = await p.evaluate(() => { const e = document.querySelector('p[role="alert"]'); return e ? e.textContent.trim() : ""; });
  ok(al.length > 5, "hata metni role=alert ile duyurulur: «" + al.slice(0, 60) + "»");
  await p.click('button[data-a="girisGeri"]'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => document.activeElement && document.activeElement.getAttribute("name") === "eposta"), "'E-postayı değiştir' sonrası odak e-posta alanında");
  kodCevap = { k: 200, o: { ok: true } }; await c.close();
}
{ const { c, p } = await sayfa({ w: 1440, h: 900 }); await hesapHazirla(p); let n = 0, bulundu = false; await p.evaluate(() => document.activeElement && document.activeElement.blur());
  for (; n < 40 && !bulundu; n++) { await p.keyboard.press("Tab"); bulundu = await p.evaluate(() => document.activeElement?.getAttribute("name") === "eposta"); }
  ok(bulundu, "klavye: Tab ile e-posta alanına ulaşılır (" + n + " adım)"); await c.close(); }

// 4) Kapı penceresi (misafir hak bitince)
{ const { c, p } = await sayfa({ w: 390, h: 844, rota: "#bugun" }); await p.evaluate(() => kotaGirisModal()); await p.waitForTimeout(300);
  const g = await p.evaluate(() => { const m = document.querySelector('[role="dialog"]'); const b = m && m.querySelector("a.btn.pri"); return { dialog: !!m, h: b ? b.getBoundingClientRect().height : 0, tasma: document.documentElement.scrollWidth - innerWidth }; });
  ok(g.dialog && g.h >= 44 && g.tasma <= 1, `kapı penceresi: dialog rolü, 'Giriş yap' ≥44px, taşma yok (${JSON.stringify(g)})`); await c.close(); }

// 5) Gerçek piksel kontrastı
async function olc(p, sel) {
  const el = p.locator(sel).first(); if (!(await el.count())) return null;
  await el.evaluate(e => e.scrollIntoView({ block: "center" })); await p.waitForTimeout(200);
  const bilgi = await el.evaluate(e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); const cv = document.createElement("canvas").getContext("2d"); cv.fillStyle = cs.color; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return { r: [r.left, r.top, r.width, r.height], renk: [d[0], d[1], d[2]] }; });
  if (bilgi.r[1] < 70 || bilgi.r[1] + bilgi.r[3] > 780) return null;
  const png = await p.screenshot({ clip: { x: Math.max(0, bilgi.r[0]), y: bilgi.r[1], width: Math.max(1, Math.min(bilgi.r[2], 800)), height: Math.max(1, bilgi.r[3]) } });
  return p.evaluate(async ([b64, yr]) => { const img = new Image(); img.src = "data:image/png;base64," + b64; await img.decode(); const cv = document.createElement("canvas"); cv.width = img.width; cv.height = img.height; const cx = cv.getContext("2d"); cx.drawImage(img, 0, 0); const px = cx.getImageData(0, 0, cv.width, cv.height).data;
    const L = (r, g, b) => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); }, K = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
    const ps = []; for (let i = 0; i < px.length; i += 4) ps.push([px[i], px[i + 1], px[i + 2]]); if (ps.length < 20) return null;
    const ls = ps.map(p => L(...p)).sort((a, b) => a - b), med = ls[ls.length >> 1], ref = ps.reduce((a, b) => Math.abs(L(...a) - med) <= Math.abs(L(...b) - med) ? a : b);
    const dist = p => Math.hypot(p[0] - yr[0], p[1] - yr[1], p[2] - yr[2]), ar = dist(ref); if (ar < 40) return null;
    const yl = L(...yr), k = []; for (const p of ps) if (dist(p) > .9 * ar) k.push(K(yl, L(...p))); if (k.length < 10) return null; k.sort((a, b) => a - b);
    return { min: +k[0].toFixed(2), p5: +k[Math.floor(k.length * .05)].toFixed(2), n: k.length }; }, [png.toString("base64"), bilgi.renk]);
}
const tablo = [];
for (const tema of ["light", "dark"]) {
  const { c, p } = await sayfa({ tema, h: 900 }); await hesapHazirla(p); const k = [];
  for (const [ad, sel] of [["marka etiketi YKS 2027", ".giris-marka small"], ["marka adı", ".giris-marka b"], ["başlık", ".giris-kart h1"], ["açıklama", ".giris-kart p.muted"], ["Google düğmesi", "a.btn.google span"], ["ya da e-postayla", ".ya-da span"], ["yasal not", ".giris-kart .xs"]]) {
    const r = await olc(p, sel); if (!r) { tablo.push([tema, ad, "ölçülemedi", ""]); k.push(`${ad}: ölçülemedi`); continue; }
    tablo.push([tema, ad, r.min, r.p5]); if (r.p5 < 4.5) k.push(`${ad}: p5 ${r.p5} < 4.5 (min ${r.min})`);
  }
  ok(k.length === 0, `${tema}: giriş metinleri piksel ölçümüyle ≥4.5:1` + (k.length ? " → " + k.join("; ") : "")); await c.close();
}
console.log("ÖLÇÜM (tema, öğe, min, p5):\n" + tablo.map(r => r.join(" · ")).join("\n"));
await br.close(); srv.close(); process.exit(kalan);
