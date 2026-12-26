// macOS'taki GERÇEK Safari'yi (safaridriver) cihaz testi sayfasında sürer. Masaüstü Safari'dir; iPhone/iPad Safari DEĞİLDİR. Kullanım: node tests/cihaz-testi-safari.mjs [adres]
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { spawn } from "node:child_process"; import { fileURLToPath } from "node:url";
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), TUR = { html: "text/html; charset=utf-8", js: "text/javascript", css: "text/css", webp: "image/webp", png: "image/png", svg: "image/svg+xml", webmanifest: "application/json" };
const srv = http.createServer((q, r) => { let y = decodeURIComponent(q.url.split("?")[0]); if (y.endsWith("/")) y += "index.html"; const f = path.join(KOK, y); if (y.startsWith("/api/") || !f.startsWith(KOK) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.statusCode = 404; return r.end("yok"); } r.setHeader("content-type", TUR[path.extname(f).slice(1)] || "application/octet-stream"); fs.createReadStream(f).pipe(r); }); await new Promise(o => srv.listen(8137, "127.0.0.1", o));
const adres = process.argv[2] || "http://localhost:8137/cihaz-testi/?sn=8&tikla=1", s = spawn("safaridriver", ["-p", "4477"], { stdio: "inherit" }), bekle = ms => new Promise(r => setTimeout(r, ms)); await bekle(2500);
const wd = async (m, y, g) => { const r = await fetch("http://localhost:4477" + y, { method: m, headers: { "content-type": "application/json" }, body: g ? JSON.stringify(g) : undefined }), j = await r.json(); if (!r.ok) throw new Error(JSON.stringify(j.value).slice(0, 400)); return j.value; };
let kod = 1, o;
try {
  const v = await wd("POST", "/session", { capabilities: { alwaysMatch: { browserName: "safari" } } }); o = "/session/" + v.sessionId; await wd("POST", o + "/window/rect", { width: 1200, height: 860 }); await wd("POST", o + "/url", { url: adres });
  const js = k => wd("POST", o + "/execute/sync", { script: k, args: [] }), KIM = "element-6066-11e4-a52e-4f735466cecf", bul = async c => ({ [KIM]: (await wd("POST", o + "/element", { using: "css selector", value: c }))[KIM] });
  let d = 0, bitti = false, son = "", yok = 0;
  for (let i = 0; i < 900 && !bitti; i++) {
    const [b, is, tik, var_, adr] = await js("return [window.__CIHAZ&&__CIHAZ.bitti,window.__CIHAZ&&__CIHAZ.istek,window.__CIHAZ&&__CIHAZ.tikla,!!window.__CIHAZ,location.href]"); bitti = !!b;
    if (!var_) await wd("POST", o + "/frame", { id: null });   /* Safari, tıklamadan sonra "üst çerçeveye dön" isteğini bazen uygulamıyor; sürücü sınanan sitenin çerçevesinde kalıyordu (koşu 160704618361) */
    if (!var_ && ++yok > 50) throw new Error("test sayfası yok; Safari'nin durduğu adres: " + adr);   /* geri tuşu test sayfasından çıkarırsa nedeni görünsün */
    if (tik && tik !== son) { son = tik; await wd("POST", o + "/frame", { id: await bul("#sahne") }); try { await wd("POST", o + "/element/" + (await bul(tik))[KIM] + "/click", {}); } finally { await wd("POST", o + "/frame/parent", {}); } }
    if (is === "yatay ve dikey" && !d) { d = 1; await wd("POST", o + "/window/rect", { width: 560, height: 980 }); } await bekle(tik ? 100 : 600);
  }
  const m = await js("return __CIHAZ.metin||'BİTMEDİ'"); console.log(`TÜR: gerçek masaüstü Safari ${v.capabilities.browserVersion} (macOS) · iPhone/iPad DEĞİL\n${m}`); if (process.env.KANIT) { fs.mkdirSync(process.env.KANIT, { recursive: true }); fs.writeFileSync(process.env.KANIT + "/safari-macos.txt", m); fs.writeFileSync(process.env.KANIT + "/safari-macos.png", Buffer.from(await wd("GET", o + "/screenshot"), "base64")); }
  kod = bitti && /kaldi=0/.test(m) ? 0 : 1;
} catch (e) { console.log("KALDI Safari sürülemedi: " + e.message); } finally { if (o) await wd("DELETE", o).catch(() => { }); s.kill(); srv.close(); process.exit(kod); }
