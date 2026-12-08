// Hesaplar arası yerel veri ayrımı (gerçek tarayıcı, gerçek index.html, SENTETİK arka uç; Production/D1'e dokunmaz).
// Çalıştırma: node tests/hesap-yerel-veri-ayrimi.mjs   (Playwright + chromium gerekir; CHROME_YOLU ile tarayıcı yolu verilebilir)
import { createRequire } from "module"; import http from "node:http"; import { readFileSync } from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const require = createRequire(process.cwd() + "/"); const pw = require("playwright");
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), INDEX = readFileSync(KOK + "/index.html");
let gecen = 0, kalan = 0; const t = (ad, ok, ek = "") => { ok ? gecen++ : kalan++; console.log(ok ? "GEÇTİ " : "KALDI ", ad, ok ? "" : ek); };

/* Sentetik hesap sunucusu: sözleşme (kod-dogrula, ben, veri, cikis) kadar */
const kullanicilar = {}, veri = {}, oturumlar = {};
const kidOf = e => "u-" + e.split("@")[0];
const srv = http.createServer((q, r) => {
  const url = new URL(q.url, "http://x"), p = url.pathname, tok = /ake_s=([^;]+)/.exec(q.headers.cookie || ""), kid = tok && oturumlar[tok[1]];
  const J = (kod, o, h = {}) => { r.writeHead(kod, { "content-type": "application/json", ...h }); r.end(JSON.stringify(o)); };
  let g = ""; q.on("data", c => g += c); q.on("end", () => {
    if (p === "/" || p === "/index.html") { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); return r.end(INDEX); }
    if (p === "/api/hesap/kod-dogrula") { const e = JSON.parse(g).eposta, k = kidOf(e); kullanicilar[k] = { id: k, eposta: e, ad: "", yonetici: false }; oturumlar["t-" + k] = k;
      return J(200, { kullanici: kullanicilar[k], paket: null, ucretsiz: { kalanSoru: 20, kalanDeneme: 1 } }, { "set-cookie": `ake_s=t-${k}; Path=/` }); }
    if (p === "/api/hesap/ben") return kid ? J(200, { kullanici: kullanicilar[kid], paket: null, kullanim: { mesaj: 0 }, ucretsiz: { kalanSoru: 20, kalanDeneme: 1 }, ayar: { google: false, eposta: true } }) : J(401, { error: "giris", ayar: { google: false, eposta: true } });
    if (p === "/api/hesap/cikis") { if (tok) delete oturumlar[tok[1]]; return J(200, { ok: true }, { "set-cookie": "ake_s=; Max-Age=0; Path=/" }); }
    if (!kid && p.startsWith("/api/hesap/")) return J(401, { error: "giris" });
    if (p === "/api/hesap/veri" && q.method === "GET") return J(200, { alanlar: veri[kid] || {} });
    if (p.startsWith("/api/hesap/veri/") && q.method === "PUT") { const a = p.split("/").pop(), o = JSON.parse(g), d = veri[kid] = veri[kid] || {}; if (d[a] && d[a]._u > o._u) return J(409, { error: "eski" }); d[a] = o; return J(200, { ok: true }); }
    if (p.startsWith("/api/")) return J(200, { sorular: [], s: 0 });
    r.writeHead(404); r.end();
  });
}).listen(0);
const PORT = srv.address().port;
const ad = k => veri[k] && veri[k].profile && veri[k].profile.profile && veri[k].profile.profile.name;
const br = await pw.chromium.launch({ executablePath: process.env.CHROME_YOLU || undefined, args: ["--no-sandbox"] });
const c = await br.newContext({ viewport: { width: 1280, height: 900 } });
await c.route(/https:\/\/(fonts\.|static\.cloudflare).*/, r => r.fulfill({ status: 200, body: "", contentType: "text/css" }));
const sf = await c.newPage(); const hatalar = []; sf.on("pageerror", e => hatalar.push(String(e)));
await sf.addInitScript(() => { localStorage.setItem("ake.intro", "1"); localStorage.setItem("ake.intro3d", "1"); });
await sf.goto(`http://127.0.0.1:${PORT}/`); await sf.waitForTimeout(1500);
const giris = e => sf.evaluate(async e => { const { r, j } = await hesapIstek("kod-dogrula", { method: "POST", body: JSON.stringify({ eposta: e, kod: "12345678" }) }); await girisSonrasi(j); }, e);
const yaz = n => sf.evaluate(n => { S.profile.name = n; touch("profile"); }, n);
const yerel = () => sf.evaluate(() => S.profile.name);

/* 0) misafir verisi ilk girişte hesaba geçer (davranış korunur) */
await yaz("MİSAFİR"); await giris("a@x.com"); await sf.waitForTimeout(800);
t("0 misafir ilerlemesi ilk girişte hesaba taşındı", ad("u-a") === "MİSAFİR", String(ad("u-a")));
/* 1) A düzenler ve hemen (6 sn dolmadan) çıkar: bekleyen kayıt A'ya yazılmalı */
await yaz("A KİŞİSİ"); await sf.evaluate(() => OZ_ACT.cikis()); await sf.waitForTimeout(500);
t("1 çıkıştan önce bekleyen kayıt hesaba yüklendi", ad("u-a") === "A KİŞİSİ", String(ad("u-a")));
/* 2) B girişi: A'nın verisi B'ye geçmemeli */
await giris("b@x.com"); await sf.waitForTimeout(1200);
t("2 B hesabına A'nın verisi yazılmadı", ad("u-b") !== "A KİŞİSİ" && !ad("u-b"), String(ad("u-b")));
t("2b B oturumunda A'nın yerel verisi görünmüyor", (await yerel()) !== "A KİŞİSİ", await yerel());
/* 3) B kendi verisini yazar, çıkar, A geri döner: A'nın verisi geri gelir, B'ninki A'ya karışmaz */
await yaz("B KİŞİSİ"); await sf.evaluate(() => OZ_ACT.cikis()); await sf.waitForTimeout(500);
await giris("a@x.com"); await sf.waitForTimeout(1200);
t("3 A geri girince kendi verisi geldi", (await yerel()) === "A KİŞİSİ", await yerel());
t("3b A'nın hesabına B'nin verisi karışmadı", ad("u-a") === "A KİŞİSİ" && ad("u-b") === "B KİŞİSİ", `${ad("u-a")} / ${ad("u-b")}`);
t("4 sayfa hatası yok", hatalar.length === 0, hatalar.join(" | "));
await br.close(); srv.close(); console.log(`\n${gecen} geçti, ${kalan} kaldı`); process.exit(kalan ? 1 : 0);
