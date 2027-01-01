// GÖRÜNÜM DENETİMİ (web): dolu hesap verisiyle bütün bölümler × telefon, katlanabilir, tablet, masaüstü × normal ve en büyük yazı.
// Ölçülen: yatay taşma, ortasından bölünen kelime ("Eşitsizl|ikler"), düğmesinin dışına taşan yazı, "…" ile kesilen metin, görünmeyen açık sekme,
// yatay telefonda içeriği örten boş çubuk. Gerçek Chromium + gerçek index.html + SENTETİK arka uç. Gerçek cihaz DEĞİL.
import { createRequire } from "module"; import http from "node:http"; import { readFileSync } from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), require = createRequire(process.cwd() + "/"), pw = require("playwright");
const INDEX = readFileSync(process.env.INDEX_YOLU || KOK + "/index.html");
const srv = http.createServer((q, r) => { q.resume(); q.on("end", () => { const p = q.url.split("?")[0], J = (k, o) => { r.writeHead(k, { "content-type": "application/json" }); r.end(JSON.stringify(o)); };
  if (p === "/") { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); return r.end(INDEX); }
  if (/^\/(icons|fontlar|gorsel|assets|font)\//.test(p) && !p.includes("..")) { try { const b = readFileSync(KOK + p); r.writeHead(200, { "content-type": p.endsWith(".webp") ? "image/webp" : p.endsWith(".svg") ? "image/svg+xml" : p.endsWith("woff2") ? "font/woff2" : "image/png" }); return r.end(b); } catch (e) { r.writeHead(404); return r.end(); } }
  if (p === "/sorular/liste.json") return J(200, []);
  if (p === "/api/hesap/ben") return J(401, { error: "giris", ayar: { google: false, eposta: true } }); if (p.startsWith("/api/")) return J(200, { sorular: [] }); r.writeHead(404); r.end(); }); }).listen(0);
const PORT = srv.address().port, br = await pw.chromium.launch({ executablePath: process.env.CHROME_YOLU || undefined, args: ["--no-sandbox"] });
const VP = [["dar telefon", 320, 640], ["telefon", 390, 844], ["yatay telefon", 844, 390], ["katlanabilir", 673, 841], ["tablet yatay", 1024, 768], ["iPad 11 yatay", 1210, 834], ["masaüstü", 1440, 900]];
const EK = "bugun deneme plan gelisim premium ayarlar yanlislar studyo ogretmen kartlar banka paragraf osym koc hesap".split(" ");
let kalan = 0; const ok = (c, m) => { console.log((c ? "ok   " : "KALDI ") + m); if (!c) kalan = 1; };
const olc = () => { const W = innerWidth, out = [];
  const ad = e => (e.tagName.toLowerCase() + (typeof e.className === "string" && e.className ? "." + e.className.trim().split(/\s+/).slice(0, 2).join(".") : "") + ":" + (e.textContent || "").trim().replace(/\s+/g, " ").slice(0, 34));
  const gor = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && (!e.checkVisibility || e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true, contentVisibilityAuto: true })); };
  if (document.documentElement.scrollWidth > W + 1) out.push("TASMA " + (document.documentElement.scrollWidth - W));
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; const g = document.createRange();
  while (n = w.nextNode()) { const pe = n.parentElement; if (!pe || /SCRIPT|STYLE|TEXTAREA|OPTION/.test(pe.tagName) || !gor(pe) || !n.data.trim()) continue;
    for (const m of n.data.matchAll(/[\p{L}]{2,}/gu)) { g.setStart(n, m.index); g.setEnd(n, m.index + m[0].length); const t = new Set([...g.getClientRects()].filter(r => r.width > 0).map(r => Math.round(r.top))); if (t.size > 1 && !n.data.includes("@")) out.push("BOLUNEN " + m[0] + " «" + ad(pe) + "»"); }
    const cs = getComputedStyle(pe); if (cs.textOverflow === "ellipsis" && pe.scrollWidth > pe.clientWidth + 1) out.push("KESIK " + ad(pe)); }
  for (const e of document.querySelectorAll("button,.btn,.pill,.hap,a.btn,.chip")) { if (!gor(e) || !(e.textContent || "").trim()) continue; const k = e.getBoundingClientRect(); g.selectNodeContents(e); const rs = [...g.getClientRects()].filter(r => r.width > 1); if (!rs.length) continue; const sol = Math.min(...rs.map(r => r.left)) - k.left, sag = k.right - Math.max(...rs.map(r => r.right)); if (Math.min(sol, sag) < -1) out.push("DISARI " + ad(e) + " " + Math.round(Math.min(sol, sag))); }
  const sek = document.querySelector("#main .subtabs"), on = sek && sek.querySelector(".on"); if (on) { const k = sek.getBoundingClientRect(), o = on.getBoundingClientRect(); if (o.left < k.left - 1 || o.right > k.right + 1) out.push("SEKME " + ad(on)); }
  const yap = document.querySelector(".sc3-yap"); if (yap && gor(yap) && innerHeight < 520 && yap.querySelector(".btn[disabled]") && yap.getBoundingClientRect().top < innerHeight) out.push("ORTEN " + ad(yap));
  return [...new Set(out)]; };
for (const [vad, w, h] of VP) for (const yazi of ["n", "xl"]) { const c = await br.newContext({ viewport: { width: w, height: h }, serviceWorkers: "block", reducedMotion: "reduce" });
  await c.route(/https:\/\//, r => r.fulfill({ status: 200, body: "", contentType: "text/css" })); const p = await c.newPage(); const hatalar = []; p.on("pageerror", e => hatalar.push(String(e).slice(0, 200)));
  await p.addInitScript(yazi => { localStorage.setItem("ake.intro", "1"); localStorage.setItem("ake.intro3d", "1"); localStorage.setItem("ake.acilis", "yok"); localStorage.setItem("ake.yazi", yazi); localStorage.setItem("ake.hareket", "off"); }, yazi);
  await p.goto(`http://127.0.0.1:${PORT}/#bugun`); await p.waitForTimeout(1500);
  await p.evaluate(() => { S.profile.name = "Deniz"; S.profile.ok = true; S.profile.alan = "SAY"; const t = Date.now(); for (let i = 0; i < 14; i++) { const d = new Date(t - i * 864e5); S.daily[d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0")] = { q: 20 + i, c: 12 + (i >> 1), fm: 25 }; }
    Object.assign(S.topic, { "mat|Birinci dereceden denklemler": [30, 5, 0], "fizik|Hareket": [6, 24, 0], "kimya|Mol kavramı": [18, 9, 1], "turkce|Paragraf": [61, 49, 0], "bio|Hücre": [25, 21, 0] });
    S.exams = [0, 1, 2, 3].map(i => ({ id: "d" + i, kind: "exam", type: "tyt", title: "TYT Deneme " + (4 - i), date: t - i * 7 * 864e5, secs: 3600, dur: 8100, mode: "exam", sections: [{ n: "Türkçe", d: 25, y: 8, b: 7, net: 23 }, { n: "Matematik", d: 20, y: 10, b: 10, net: 17.5 }], d: 70 - 3 * i, y: 24, b: 26, net: 64 - 3 * i })).reverse();
    S.plan.tasks = [{ id: "a", day: (new Date().getDay() + 6) % 7, text: "Eşitsizlikler: 20 soru", s: "mat", min: 40, done: false }, { id: "b", day: 2, text: "Paragraf 25 soru", s: "turkce", min: 30, done: true }]; render(); });
  const kotu = [];
  for (const ek of EK) { await p.evaluate(x => { location.hash = "#" + x; }, ek); await p.waitForTimeout(220); await p.evaluate(() => scrollTo(0, 0)); kotu.push(...(await p.evaluate(olc)).map(x => `${ek}: ${x}`)); }
  ok(!kotu.length, `${vad} ${w}×${h} yazı=${yazi}: ${EK.length} bölümde görünüm kusuru yok${kotu.length ? "\n        " + kotu.join("\n        ") : ""}`); ok(!hatalar.length, `${vad} yazı=${yazi}: sayfa hatası yok ${hatalar.join(" ")}`);
  await c.close(); }
await br.close(); srv.close(); process.exit(kalan);
