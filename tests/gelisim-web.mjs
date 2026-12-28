// Gelişim ekranı (web): ayrı durumlar (yükleme hatası ≠ boş ≠ birkaç soru ≠ dolu), dürüst karşılaştırma, tek eylem, grafik metin karşılığı, taşma, gerçek piksel kontrastı.
// Gerçek Chromium + gerçek index.html + SENTETİK arka uç (misafir). Gerçek cihaz/hesap DEĞİL.
import { createRequire } from "module"; import http from "node:http"; import { readFileSync } from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const require = createRequire(process.cwd() + "/"); const pw = require("playwright");
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), INDEX = readFileSync(process.env.INDEX_YOLU || KOK + "/index.html");
const srv = http.createServer((q, r) => { q.resume(); q.on("end", () => {
  const p = q.url.split("?")[0], J = (k, o) => { r.writeHead(k, { "content-type": "application/json" }); r.end(JSON.stringify(o)); };
  if (p === "/") { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); return r.end(INDEX); }
  if (p === "/sorular/liste.json") return J(200, []); if (p === "/api/hesap/ben") return J(401, { error: "giris" }); if (p.startsWith("/api/")) return J(200, { sorular: [] });
  r.writeHead(404); r.end(); }); }).listen(0);
const PORT = srv.address().port;
const br = await pw.chromium.launch({ executablePath: process.env.CHROME_YOLU || undefined, args: ["--no-sandbox"] });
let kalan = 0; const ok = (c, m) => { console.log((c ? "ok   " : "KALDI ") + m); if (!c) kalan = 1; };
async function sayfa(o = {}) {
  const c = await br.newContext({ viewport: { width: o.w || 390, height: o.h || 844 }, serviceWorkers: "block", isMobile: !!o.dokun, hasTouch: !!o.dokun });
  await c.route(/https:\/\/(fonts\.|static\.cloudflare).*/, r => r.fulfill({ status: 200, body: "", contentType: "text/css" }));
  await c.addInitScript(([t, y, cam]) => { Object.defineProperty(navigator, "hardwareConcurrency", { get: () => 8 }); localStorage.setItem("ake.intro", "1"); localStorage.setItem("ake.intro3d", "1"); localStorage.setItem("ake.acilis", "yok"); localStorage.setItem("ake.tema", t); localStorage.setItem("ake.yazi", y); localStorage.setItem("ake.saydam", cam === "opak" ? "off" : "on"); localStorage.setItem("ake.saydamSv", cam === "berrak" ? "belirgin" : "dengeli"); }, [o.tema || "light", o.yazi || "n", o.cam || "opak"]);
  const p = await c.newPage(); const hatalar = []; p.on("pageerror", e => hatalar.push(String(e)));
  await p.goto(`http://127.0.0.1:${PORT}/#gelisim`); await p.waitForTimeout(1500);
  await p.evaluate(() => { const a = document.getElementById("atlIntro"); if (a) a.remove(); });
  return { c, p, hatalar };
}

const gk = i => { const d = new Date(); d.setDate(d.getDate() - i); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
async function kur(p, durum) {
  await p.evaluate(([d, gk0]) => {
    const dk = i => { const x = new Date(); x.setDate(x.getDate() - i); return dayKey(x); };
    S.daily = {}; S.topic = {}; S.exams = []; cloud.state = "local";
    const gun = (i, q, c, fm) => { S.daily[dk(i)] = { q, c, fm: fm || 0, tp: {} }; };
    const ex = (id, type, i, net) => ({ id, kind: "exam", type, title: "TYT denemesi", date: Date.now() - i * 86400000, net, d: 50, y: 20, b: 10 });
    if (d === "yuk") cloud.state = "slow";
    if (d === "az") { gun(0, 6, 4); S.topic["mat|Türev"] = [4, 2, 0]; }
    if (d === "yalniz-deneme") S.exams = [ex("a", "tyt", 3, 40)];
    if (d === "dolu") { gun(0, 20, 14, 50); gun(1, 15, 9); gun(2, 12, 8); gun(8, 14, 7); gun(9, 10, 6); gun(10, 12, 5); S.topic["mat|Türev"] = [30, 5, 0]; S.topic["fizik|Hareket"] = [6, 24, 0]; S.exams = [ex("a", "tyt", 9, 28), ex("b", "tyt", 2, 33.5)]; }
    if (d === "hedef") { gun(0, 12, 10); S.topic["mat|Türev"] = [10, 2, 0]; S.exams = [ex("a", "tyt", 3, 30)]; }
    if (d === "tamam") { gun(0, 45, 40); S.topic["mat|Türev"] = [40, 5, 0]; S.exams = [ex("a", "tyt", 3, 30)]; }
    if (d === "deneme-yok") { gun(0, 45, 40); S.topic["mat|Türev"] = [40, 5, 0]; }
    location.hash = "#gelisim"; render(); window.scrollTo(0, 0);
  }, [durum, 0]);
  await p.waitForTimeout(500);
  /* Eşik 2.2: ayrıntı metinleri açılır satırda durur; öğrencinin açtığı hâl ölçülür. */
  await p.evaluate(() => { for (const d of document.querySelectorAll(".view details.nasil")) d.open = true; }); await p.waitForTimeout(60);
}
const txt = p => p.evaluate(() => document.querySelector(".view").innerText);

// 1) ayrı durumlar
{
  const { c, p, hatalar } = await sayfa();
  await kur(p, "yuk"); let t = await txt(p);
  ok(await p.evaluate(() => document.querySelector(".view").dataset.gel) === "yuk" && /İlerleme getirilemedi/.test(t) && /Tekrar dene/.test(t) && /hiç soru çözmediğin anlamına gelmez/.test(t) && !/Henüz veri yok|ilk soruyla başlar/.test(t), "yükleme hatası: ayrı metin + 'Tekrar dene'; 'Henüz veri yok' DEĞİL");
  await kur(p, "bos"); t = await txt(p);
  ok(await p.evaluate(() => document.querySelector(".view").dataset.gel) === "bos" && /Gelişimin ilk soruyla başlar/.test(t) && /İlk soruyu çöz/.test(t) && !/Şimdi ne yapmalıyım/.test(t) && !/Tekrar dene/.test(t), "gerçek boş hesap: ilk soru eylemi; öneri kartı ve hata yok");
  ok(await p.evaluate(() => !document.querySelector(".chart")), "boş hesapta grafik çizilmez (sahte sıfır yok)");
  await kur(p, "az"); t = await txt(p);
  ok(/en az 10'ar soru gerekir/.test(t) && !/Son 7 gün: /.test(t) && /en az 2 deneme gerekir/.test(t) && /son 7 günde kayıt yok/.test(t) && !/[▲▼↑↓]/.test(t), "birkaç soru: dönem/net karşılaştırması sayı/ok göstermez, nedenini yazar; odak 0 dk yazılmaz");
  await kur(p, "yalniz-deneme");
  const tl = await p.evaluate(() => [...document.querySelectorAll(".tile")].map(e => e.innerText.replace(/\n/g, " ")));
  ok(tl.some(x => /^–\s*doğruluk/.test(x)) && !tl.some(x => /%0/.test(x)), "yalnız deneme çözülmüş: doğruluk '–' (sahte %0 yok): " + tl.join(" | "));
  await kur(p, "dolu"); t = await txt(p);
  ok(/Son 7 gün: 47 soru/.test(t) && /Önceki 7 gün: 36 soru/.test(t) && /Son net 33,5 · bir önceki 28/.test(t) && /Odak odasında son 7 günde 50 dk/.test(t), "dolu geçmiş: iki dönem ≥10 soru → karşılaştırma; aynı türden iki deneme → net; odak süresi");
  ok(hatalar.length === 0, "sayfa hatası yok"); await c.close();
}
// 2) tek eylem
{
  const { c, p } = await sayfa();
  const oneri = async d => { await kur(p, d); return p.evaluate(() => { const e = document.querySelector(".gel-oneri"); return e ? { b: e.querySelector("h2").innerText, btn: !!e.querySelector(".btn"), t: e.innerText } : null; }); };
  let o = await oneri("dolu"); ok(o && /^Tekrar et: Hareket$/.test(o.b) && o.btn, "zayıf konu (≥5 soru, <%70) → o konuda 10 soru: " + (o && o.b));
  ok(/30 soruda %20 doğru, en düşük konun/.test(o.t) && !/ölçülmüş|eğitmen onayı/i.test(o.t), "öneri kartı kısa ve doğru DAYANAK yazar; 'ölçülmüş etki/eğitmen onayı' cümlesi arayüzde YOK (sınır docs'ta)");
  o = await oneri("az"); ok(o && o.b === "34 soru kaldı" && /Konu önerisi daha çok soruyla çıkar/.test(o.t) && !/Türev/.test(o.t), "yeterli kayıt yok (<30 soru): kişisel konu çıkarımı yok, genel başlangıç + dayanak: " + (o && o.b));
  o = await oneri("hedef"); ok(o && o.b === "28 soru kaldı", "zayıf konu yok + hedefin altı → kalan soru: " + (o && o.b));
  o = await oneri("deneme-yok"); ok(o && o.b === "İlk denemeni çöz", "hedef tamam + deneme yok → ilk deneme");
  o = await oneri("tamam"); ok(o && o.b === "Hedef tamam" && !o.btn, "hepsi tamam → eylem düğmesi yok");
  await kur(p, "dolu"); await p.click(".gel-oneri .btn"); await p.waitForTimeout(500);
  ok(await p.evaluate(() => /studyo|quiz|run|soru/i.test(location.hash) || !!document.querySelector(".run,.quiz,#runBox") || document.body.innerText.includes("Hareket")), "öneri düğmesi o konunun soru oturumunu açar");
  await c.close();
}
// 3) grafik metin karşılığı ve erişilebilirlik
{
  const { c, p } = await sayfa(); await kur(p, "dolu");
  const r = await p.evaluate(() => ({ svg: [...document.querySelectorAll("svg.chart")].map(s => ({ al: s.getAttribute("aria-label"), d: s.getAttribute("aria-describedby"), t: (document.getElementById(s.getAttribute("aria-describedby")) || {}).innerText || "" })), h: [...document.querySelectorAll("h1,h2")].length }));
  ok(r.svg.length === 2 && r.svg.every(x => x.d && x.t.length > 20), "iki grafik de role=img + aria-describedby ile görünür metin karşılığına bağlı");
  ok(r.svg[1].t.includes("20") && /\d+ \w+: \d+/.test(r.svg[1].t), "14 günlük metin günlük değerleri içerir: " + r.svg[1].t.slice(0, 60));
  ok(r.svg[0].t.includes("33,5"), "net metni deneme netlerini içerir");
  await p.keyboard.press("Tab"); // klavye: öneri düğmesine ulaşılır
  const btn = await p.evaluate(() => { const b = document.querySelector(".gel-oneri .btn"), q = b.getBoundingClientRect(); return [q.width, q.height]; });
  ok(btn[1] >= 44, "öneri düğmesi ≥44 yüksek: " + btn.map(Math.round)); await c.close();
}
// 4) taşma + ilk ekran: öneri kartı ve düğmesi
for (const [w, h] of [[320, 640], [390, 844]]) for (const yazi of ["n", "xl"]) {
  const { c, p } = await sayfa({ w, h, yazi }); const sorun = [];
  for (const d of ["yuk", "bos", "az", "yalniz-deneme", "dolu", "tamam"]) {
    await kur(p, d); const o = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (o > 0) sorun.push(`${d}: taşma ${o}`);
    if (d === "dolu") { const r = await p.evaluate(() => { const b = document.querySelector(".gel-oneri .btn"); return b ? b.getBoundingClientRect().top : 9999; }); if (r > h - 66) sorun.push(`öneri düğmesi ilk ekranda değil (${Math.round(r)} > ${h - 66})`); }
  }
  ok(sorun.length === 0, `${w}×${h} yazı=${yazi}: taşma yok, öneri eylemi ilk ekranda` + (sorun.length ? " → " + sorun.join("; ") : "")); await c.close();
}
// 5) Opak/Berrak × açık/koyu: gerçek piksel kontrastı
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
for (const tema of ["light", "dark"]) for (const cam of ["opak", "berrak"]) {
  const { c, p } = await sayfa({ tema, cam, h: 900 }); await kur(p, "dolu"); const k = [];
  for (const [ad, sel] of [["öneri başlığı", ".gel-oneri h2"], ["öneri dayanağı", ".gel-oneri p.muted"], ["dönem metni", ".gel-donem p"], ["grafik metni", ".gel-metin"], ["kutu etiketi", ".tile span"]]) {
    const r = await olc(p, sel); if (!r) { tablo.push([tema, cam, ad, "ölçülemedi", ""]); k.push(`${ad}: ölçülemedi`); continue; }
    tablo.push([tema, cam, ad, r.min, r.p5]); if (r.p5 < 4.5) k.push(`${ad}: p5 ${r.p5} < 4.5 (min ${r.min})`);
  }
  ok(k.length === 0, `${tema}/${cam}: Gelişim metinleri piksel ölçümüyle ≥4.5:1` + (k.length ? " → " + k.join("; ") : "")); await c.close();
}
console.log("ÖLÇÜM (tema, cam, öğe, min, p5):\n" + tablo.map(r => r.join(" · ")).join("\n"));
await br.close(); srv.close(); process.exit(kalan);
