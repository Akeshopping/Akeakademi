// macOS Safari'de sayfa DOM'da var ama ekrana çizilmiyor: neden site mi, sanal makinenin grafik katmanı mı? Karşılaştırmalı teşhis (deneme dalı; birleştirilmez).
import http from "node:http"; import { readFileSync, writeFileSync, mkdirSync } from "node:fs"; import { spawn, execFileSync } from "node:child_process";
const uyu = ms => new Promise(r => setTimeout(r, ms)), aday = readFileSync("index.html", "utf8"), ana = readFileSync("/tmp/main-index.html", "utf8"), ayar = readFileSync("ayar.js", "utf8"); mkdirSync("kanit", { recursive: true });
const st = (h, css) => h.replace("</head>", `<style>${css}</style></head>`), Y = "*,*::before,*::after";
const V = {
  "0-duz": "<!doctype html><meta charset=utf-8><body style='background:#f7f3ee;font:40px sans-serif'><main id=main><h1>Düz sayfa</h1><p>Bu yazı görünüyor mu?</p></main>",
  "1-aday": aday, "2-main": ana,
  "3-bulaniksiz": st(aday, `${Y}{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}`),
  "4-filtresiz": st(aday, `${Y}{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;filter:none!important;mix-blend-mode:normal!important;mask:none!important;-webkit-mask:none!important}`),
  "5-katmansiz": st(aday, `${Y}{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;filter:none!important;transform:none!important;will-change:auto!important;animation:none!important;transition:none!important;contain:none!important;content-visibility:visible!important;perspective:none!important;view-transition-name:none!important}canvas{display:none!important}`),
  "6-sabitsiz": st(aday, `body::before,body::after,html::before,html::after{display:none!important}`),
  "7-canvassiz": st(aday, `canvas{display:none!important}`)
};
const srv = http.createServer((q, r) => { const u = new URL(q.url, "http://x"), y = u.pathname; if (y.startsWith("/v/")) { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); return r.end(V[decodeURIComponent(y.slice(3))].replace("<head>", "<head><script>try{localStorage.setItem('ake.intro','1')}catch(e){}</script>")); } if (y === "/ayar.js") { r.writeHead(200, { "content-type": "text/javascript" }); return r.end(ayar); } if (y === "/api/hesap/ben") { r.writeHead(401, { "content-type": "application/json" }); return r.end("{}"); } r.writeHead(404, { "content-type": "application/json" }); r.end("{}"); }).listen(8123);
const sd = spawn("safaridriver", ["-p", "5555"], { stdio: "inherit" }), W = async (m, y, g) => { const r = await fetch("http://localhost:5555" + y, { method: m, headers: { "content-type": "application/json" }, body: g && JSON.stringify(g) }), j = await r.json(); if (!r.ok) throw new Error(JSON.stringify(j.value).slice(0, 200)); return j.value; };
await uyu(2500); let o; for (let i = 0; i < 6 && !o; i++) try { o = await W("POST", "/session", { capabilities: { alwaysMatch: { browserName: "Safari" } } }); } catch (e) { console.log("oturum", e.message); await uyu(15000); }
const K = "/session/" + o.sessionId; console.log("ORTAM Safari", o.capabilities.browserVersion, "macOS", o.capabilities["safari:platformVersion"]); await W("POST", K + "/window/rect", { width: 1280, height: 820, x: 0, y: 0 }).catch(() => 0);
for (const ad of Object.keys(V)) { await W("POST", K + "/url", { url: `http://localhost:8123/v/${encodeURIComponent(ad)}#plan` }); await uyu(4500); const d = await W("POST", K + "/execute/sync", { script: "document.querySelectorAll('.atl-intro,.atl-intro3d,#atlIntro,#intro').forEach(e=>e.remove());return {h:location.hash,m:(document.querySelector('main')||document.body).innerText.length}", args: [] }); await uyu(1200);
  writeFileSync("/tmp/s.png", Buffer.from(await W("GET", K + "/screenshot"), "base64")); execFileSync("screencapture", ["-x", "/tmp/e.png"]);
  for (const [k, f] of [["surucu", "/tmp/s.png"], ["ekran", "/tmp/e.png"]]) { execFileSync("sips", ["-Z", "420", "-s", "format", "jpeg", "-s", "formatOptions", "45", f, "--out", "/tmp/k.jpg"], { stdio: "ignore" }); console.log("GORUNTU", ad + "-" + k, readFileSync("/tmp/k.jpg").toString("base64")); } console.log("SONUC", ad, JSON.stringify(d)); }
await W("DELETE", K).catch(() => 0); sd.kill(); srv.close(); process.exit(0);
