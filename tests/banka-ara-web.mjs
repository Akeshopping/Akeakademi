// Soru ara (banka) tasarımı (web): durumlar (ilk açılış, sonuç, sonuç yok, az soru, uzun konu adı, hak 0), çiplerin birincil eylemi itmemesi (320 px, 2× yazı),
// klavye (kısa görünüm), palet × açık/koyu × Opak/Dengeli/Berrak matrisinde kontrast. Web yerel soru bankasında arar: ağ/yükleme/bağlantı hatası durumu YOKTUR (Flutter'da var).
// Gerçek Chromium + gerçek index.html + SENTETİK arka uç (misafir). Gerçek cihaz/hesap DEĞİL; Android tablet/iPad kanıtı yerine geçmez.
// Gerçek Chromium + gerçek index.html + SENTETİK arka uç (misafir). Gerçek cihaz/hesap DEĞİL.
import { createRequire } from "module"; import http from "node:http"; import { readFileSync } from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const require = createRequire(process.cwd() + "/"); const pw = require("playwright");
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), INDEX = readFileSync(process.env.INDEX_YOLU || KOK + "/index.html");
const srv = http.createServer((q, r) => { q.resume(); q.on("end", () => {
  const p = q.url.split("?")[0], J = (k, o) => { r.writeHead(k, { "content-type": "application/json" }); r.end(JSON.stringify(o)); };
  if (p === "/") { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); return r.end(INDEX); }
  if (p === "/sorular/liste.json") return J(200, []);
  if (p === "/api/hesap/ben") return J(401, { error: "giris", ayar: { google: false, eposta: true } });
  if (p.startsWith("/api/")) return J(200, { sorular: [] });
  r.writeHead(404); r.end(); }); }).listen(0);
const PORT = srv.address().port;
const br = await pw.chromium.launch({ executablePath: process.env.CHROME_YOLU || undefined, args: ["--no-sandbox"] });
let kalan = 0; const ok = (c, m) => { console.log((c ? "ok   " : "KALDI ") + m); if (!c) kalan = 1; };
async function sayfa(opts = {}, kur) {
  const c = await br.newContext({ viewport: { width: opts.w || 390, height: opts.h || 844 }, serviceWorkers: "block", reducedMotion: opts.hareket || "no-preference" });
  await c.route(/https:\/\/(fonts\.|static\.cloudflare).*/, r => r.fulfill({ status: 200, body: "", contentType: "text/css" }));
  const p = await c.newPage(); const hatalar = []; p.on("pageerror", e => hatalar.push(String(e)));
  await p.addInitScript((guc) => { if (guc) Object.defineProperty(navigator, "hardwareConcurrency", { get: () => 8 }); localStorage.setItem("ake.intro", "1"); localStorage.setItem("ake.intro3d", "1"); localStorage.setItem("ake.acilis", "yok"); }, !!opts.guc);
  await p.goto(`http://127.0.0.1:${PORT}/#banka`); await p.waitForTimeout(1500);
  if (kur) await kur(p);
  return { c, p, hatalar };
}
const sayi = t => { const m = /(\d+) soru/.exec(t); return m ? +m[1] : -1; };
const gor = p => p.evaluate(() => ({ n: document.getElementById("bankCount").textContent, q: document.getElementById("bankQin").value, xGizli: document.getElementById("bankQx").hidden, tasma: document.documentElement.scrollWidth > innerWidth + 1,
  btn: Math.round(document.getElementById("bankAllBtn").getBoundingClientRect().top+scrollY), btnAlt: Math.round(document.getElementById("bankAllBtn").getBoundingClientRect().bottom+scrollY),
  chipUst: Math.round(document.querySelector(".bk-oner").getBoundingClientRect().top+scrollY), girdi: Math.round(document.getElementById("bankQin").getBoundingClientRect().height),
  chip: [...document.querySelectorAll(".bk-c")].map(e => Math.round(e.getBoundingClientRect().height)), bos: !!document.querySelector(".bk-bos"), dis: document.getElementById("bankAllBtn").disabled }));
for (const w of [320, 390, 820, 1280]) {
  const { c, p, hatalar } = await sayfa({ w, h: w > 800 ? 900 : 844 });
  const a = await gor(p);
  ok(a.q === "" && a.xGizli, `${w}px ilk açılış: temizle gizli, sayaç "${a.n}"`);
  ok(sayi(a.n) > 100 && !a.tasma, `${w}px ilk açılış: tüm sorular sayılır, yatay taşma yok`);
  ok(a.chip.length === 5 && a.chip.every(h => h >= 36) && a.girdi >= 44, `${w}px: çip ≥36px, girdi ≥44px (${a.chip.join("/")}, ${a.girdi})`);
  ok(a.chipUst >= a.btnAlt, `${w}px: öneri çipleri birincil eylemin ALTINDA (eylem alt ${a.btnAlt}, çip üst ${a.chipUst})`);
  await p.click('.bk-c[data-q="asal"]'); await p.waitForTimeout(150);
  const b = await gor(p);
  ok(b.q === "asal" && !b.xGizli && /“asal” için \d+ soru/.test(b.n), `${w}px sonuç: sayaç aranan kelimeyi söyler ("${b.n}")`);
  ok(sayi(b.n) > 0 && sayi(b.n) < sayi(a.n), `${w}px sonuç: sayı azaldı (${sayi(a.n)} → ${sayi(b.n)})`);
  ok(b.btn === a.btn, `${w}px: çip tıklaması birincil eylemin yerini değiştirmedi (${a.btn} → ${b.btn})`);
  const satir = await p.evaluate(() => { const li = document.querySelector("#bankList .li"); return li ? { s: li.querySelector(".s").textContent, eylem: !!li.querySelector('[data-a="bankOne"]') } : null; });
  ok(satir && / · /.test(satir.s) && satir.eylem, `${w}px sonuç satırı: ders · konu · seviye etiketi ve "Çöz" eylemi var (${satir && satir.s})`);
  await p.click("#bankQx"); await p.waitForTimeout(150);
  const d = await gor(p);
  ok(d.q === "" && sayi(d.n) === sayi(a.n), `${w}px temizle: tüm sorular geri geldi (${d.n})`);
  await p.fill("#bankQin", "zzzxqq"); await p.waitForTimeout(150);
  const e = await gor(p);
  ok(e.bos && e.dis && sayi(e.n) === 0 && !e.tasma, `${w}px sonuç yok: açıklama + pasif eylem + sayaç 0 ("${e.n}")`);
  await p.click("#bankList .bk-bos .btn"); await p.waitForTimeout(150);
  const f = await gor(p);
  ok(!f.bos && f.q === "" && sayi(f.n) === sayi(a.n), `${w}px sonuç yok → "Aramayı temizle" tüm sorulara döner`);
  ok(hatalar.length === 0, `${w}px: sayfa hatası yok ${hatalar[0] || ""}`);
  await c.close();
}
// az soru: nadir kelimeyle 1–3 sonuç; etiket ve eylem tek tek görünür
{ const { c, p } = await sayfa({ w: 390 });
  const nadir = await p.evaluate(() => { const L = allQ(); for (const k of ["fosil", "rönesans", "mitoz", "elektron", "ozmos"]) { const n = L.filter(q => (q.q + " " + (q.p || "") + " " + q.t).toLocaleLowerCase("tr").includes(k)).length; if (n >= 1 && n <= 3) return k; } return null; });
  ok(!!nadir, `az soru testi için nadir kelime bulundu (${nadir})`);
  if (nadir) { await p.fill("#bankQin", nadir); await p.waitForTimeout(150);
    const g = await gor(p); const adet = await p.evaluate(() => document.querySelectorAll("#bankList .li").length);
    ok(sayi(g.n) === adet && adet >= 1 && adet <= 3 && !g.dis, `az soru: sayaç (${g.n}) satır sayısıyla (${adet}) aynı, eylem açık`); }
  await c.close(); }
// uzun konu adı: taşma yok
for (const w of [320, 390]) { const { c, p } = await sayfa({ w });
  await p.evaluate(() => { const uzun = "Çokuzunbirkonuadıkesintisizyazıdizisi".repeat(3) + " ve ikinci uzun konu başlığı"; const l = document.getElementById("bankList"); l.insertAdjacentHTML("afterbegin", `<div class="list"><div class="li"><div class="grow"><div class="t">${uzun}</div><div class="s">Matematik · ${uzun} · Orta</div></div><button class="btn sm">Çöz</button></div></div>`); });
  const t = await p.evaluate(() => ({ tasma: document.documentElement.scrollWidth > innerWidth + 1, btn: (() => { const r = document.querySelector("#bankList .li .btn").getBoundingClientRect(); return r.right <= innerWidth && r.width > 30; })() }));
  ok(!t.tasma && t.btn, `${w}px uzun konu adı: yatay taşma yok, "Çöz" düğmesi ekranda`); await c.close(); }
// hak 0 / hak var: yalnız bilgi satırı; eylem davranışı (kota, soru seçimi) değişmez
{ const { c, p } = await sayfa({ w: 390 });
  const r = await p.evaluate(() => { HESAP.user = { id: 1 }; HESAP.paket = null; HESAP.hazir = true; HESAP.ucr = { kalanSoru: 0, kalanDeneme: 1 }; render(); const e0 = document.getElementById("bankHak"); const t0 = e0 ? e0.textContent : ""; const k0 = e0 ? e0.classList.contains("bad") : false; const dis0 = document.getElementById("bankAllBtn").disabled;
    HESAP.ucr = { kalanSoru: 12, kalanDeneme: 1 }; render(); const e1 = document.getElementById("bankHak"); return { t0, k0, dis0, t1: e1 ? e1.textContent : "", k1: e1 ? e1.classList.contains("bad") : null, tasma: document.documentElement.scrollWidth > innerWidth + 1 }; });
  ok(/hakkın bitti/.test(r.t0) && r.k0, `günlük hak 0: uyarı satırı görünür ("${r.t0.slice(0, 45)}")`);
  ok(!r.dis0, "günlük hak 0: web'de eylem düğmesi tasarım nedeniyle pasifleşmez (kota davranışı kotaAl'da kalır)");
  ok(/12 soru/.test(r.t1) && !r.k1 && !r.tasma, `günlük hak 12: bilgi satırı ("${r.t1}")`);
  await c.close(); }
// çipler 320 px ve 2× yazıda birincil eylemi aşağı itmez: çipler gizliyken ve görünürken eylemin üst konumu aynı
for (const [w, yazi] of [[320, "100%"], [320, "200%"], [390, "200%"]]) { const { c, p } = await sayfa({ w, h: 700 });
  await p.addStyleTag({ content: `html{font-size:${yazi}!important}` }); await p.waitForTimeout(200);
  const m = await p.evaluate(() => { const b = document.getElementById("bankAllBtn"), o = document.querySelector(".bk-oner"); const ust1 = Math.round(b.getBoundingClientRect().top + scrollY); const g = o.style.display; o.style.display = "none"; const ust0 = Math.round(b.getBoundingClientRect().top + scrollY); o.style.display = g; return { ust1, ust0, tasma: document.documentElement.scrollWidth > innerWidth + 1 }; });
  ok(m.ust1 === m.ust0 && !m.tasma, `${w}px ${yazi} yazı: çipler eylemi itmedi (çiplerle ${m.ust1}, çipsiz ${m.ust0}), yatay taşma yok`); await c.close(); }
// klavye açık (kısa görünüm): girdi ve sayaç/eylem görünür alanda ya da kaydırılarak erişilir
for (const w of [320, 390]) { const { c, p } = await sayfa({ w, h: 360 });
  await p.focus("#bankQin"); await p.fill("#bankQin", "asal"); await p.waitForTimeout(150);
  await p.evaluate(() => document.getElementById("bankAllBtn").scrollIntoView({ block: "center" }));
  const k = await p.evaluate(() => { const r = e => document.querySelector(e).getBoundingClientRect(); const bt = r("#bankAllBtn"); return { eylem: bt.top >= 0 && bt.bottom <= innerHeight, sayac: r("#bankCount").bottom <= innerHeight && r("#bankCount").top >= 0 }; });
  ok(k.eylem && k.sayac, `${w}px klavye (kısa görünüm 360 px): sayaç ve birincil eylem kaydırınca görünür alanda`); await c.close(); }
// palet × açık/koyu × Opak/Dengeli/Berrak: çip, sayaç, sonuç-yok metni, hak satırı kontrastı ≥ 4.5
const PAL = ["", "zumrut", "lavanta", "bakir"], TEMA = ["light", "dark"], CAM = [["off", ""], ["on", ""], ["on", "belirgin"]];
let enAz = 99, enAzAd = "";
for (const pal of PAL) for (const tema of TEMA) for (const [sy, sv] of CAM) {
  const c = await br.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" }); await c.route(/https:\/\/(fonts\.|static\.cloudflare).*/, r => r.fulfill({ status: 200, body: "", contentType: "text/css" }));
  const p = await c.newPage(); await p.addInitScript(([pal, tema, sy, sv]) => { localStorage.setItem("ake.intro", "1"); localStorage.setItem("ake.intro3d", "1"); localStorage.setItem("ake.tema", tema); if (pal) localStorage.setItem("ake.pal", pal); localStorage.setItem("ake.saydam", sy); if (sv) localStorage.setItem("ake.saydamSv", sv); }, [pal, tema, sy, sv]);
  await p.goto(`http://127.0.0.1:${PORT}/#banka`); await p.waitForTimeout(1200);
  await p.fill("#bankQin", "zzzxqq"); await p.waitForTimeout(150);
  const r = await p.evaluate(() => { const cv = document.createElement("canvas"); cv.width = cv.height = 1; const x = cv.getContext("2d", { willReadFrequently: true });
    const px = (css, ust) => { x.clearRect(0, 0, 1, 1); if (ust) { x.fillStyle = ust; x.fillRect(0, 0, 1, 1); } x.fillStyle = css; x.fillRect(0, 0, 1, 1); const d = x.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2]]; };
    const lum = ([r, g, b]) => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
    const zemin = e => { for (let n = e; n; n = n.parentElement) { const bg = getComputedStyle(n).backgroundColor; const a = px(bg, "#808080"), b0 = px(bg, "#000000"); if (bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent") return a.every((v, i) => Math.abs(v - b0[i]) < 3) ? bg : bg; } return getComputedStyle(document.body).backgroundColor; };
    const oran = sel => { const e = document.querySelector(sel); if (!e) return null; const z = zemin(e), tem = px(z, getComputedStyle(document.body).backgroundColor), y = px(getComputedStyle(e).color, "rgb(" + tem.join(",") + ")"); const a = lum(tem), b = lum(y); return +((Math.max(a, b) + .05) / (Math.min(a, b) + .05)).toFixed(2); };
    return { cip: oran(".bk-c"), sayac: oran("#bankCount"), bos: oran(".bk-bos span"), bosBaslik: oran(".bk-bos b"), tasma: document.documentElement.scrollWidth > innerWidth + 1, cam: document.documentElement.getAttribute("data-cam") }; });
  const ad = `${pal || "varsayılan"}/${tema}/${r.cam}`; const min = Math.min(r.cip, r.sayac, r.bos, r.bosBaslik); if (min < enAz) { enAz = min; enAzAd = ad; }
  ok(min >= 4.5 && !r.tasma, `${ad}: kontrast çip ${r.cip} · sayaç ${r.sayac} · sonuç-yok ${r.bos}/${r.bosBaslik} (≥4.5), taşma yok`);
  await c.close(); }
console.log(`EN DÜŞÜK KONTRAST: ${enAz} (${enAzAd})`);
await br.close(); srv.close(); process.exit(kalan);
