// Tarayıcı regresyonları için ortak yardımcı: gerçek index.html + SENTETİK hesap sunucusu. Production/D1'e dokunmaz.
import { createRequire } from "module"; import http from "node:http"; import { readFileSync } from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const INDEX = readFileSync(process.env.INDEX_YOLU || KOK + "/index.html"); /* INDEX_YOLU: eski sürümle kırmızı kanıt almak için */
export function sonuc() { let g = 0, k = 0; return { t(ad, ok, ek = "") { ok ? g++ : k++; console.log(ok ? "GEÇTİ " : "KALDI ", ad, ok ? "" : ek); }, bitir(kapat) { kapat(); console.log(`\n${g} geçti, ${k} kaldı`); process.exit(k ? 1 : 0); } }; }
export async function sunucuBaslat() {
  const S = { kullanicilar: {}, veri: {}, oturum: {}, log: [], putGecikme: 0, putHata: 0, cikisHata: false, veriGetirHata: false, putSayisi: 0, benGecikme: 0, veriGecikme: 0, benHata: false };
  const kidOf = e => "u-" + e.split("@")[0];
  const srv = http.createServer((q, r) => { let g = ""; q.on("data", c => g += c); q.on("end", async () => {
    const p = q.url.split("?")[0], tok = /ake_s=([^;]+)/.exec(q.headers.cookie || ""), kid = tok && S.oturum[tok[1]];
    const J = (k, o, h = {}) => { r.writeHead(k, { "content-type": "application/json", ...h }); r.end(JSON.stringify(o)); };
    S.log.push(q.method + " " + p);
    if (p === "/" || p === "/index.html") { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); return r.end(INDEX); }
    if (p === "/api/hesap/kod-dogrula") { const e = JSON.parse(g).eposta, k = kidOf(e); S.kullanicilar[k] = { id: k, eposta: e, ad: "", yonetici: false }; S.oturum["t-" + k] = k;
      return J(200, { kullanici: S.kullanicilar[k], paket: null, ucretsiz: { kalanSoru: 20, kalanDeneme: 1 } }, { "set-cookie": `ake_s=t-${k}; Path=/` }); }
    if (p === "/api/hesap/ben" && S.benHata) return r.destroy();
    if (p === "/api/hesap/ben" && S.benGecikme) await new Promise(z => setTimeout(z, S.benGecikme));
    if (p === "/api/hesap/ben") return kid ? J(200, { kullanici: S.kullanicilar[kid], paket: null, kullanim: { mesaj: 0 }, ucretsiz: { kalanSoru: 20, kalanDeneme: 1 }, ayar: { google: false, eposta: true } }) : J(401, { error: "giris", ayar: { google: false, eposta: true } });
    if (p === "/api/hesap/cikis") { if (S.cikisHata) return r.destroy(); if (tok) delete S.oturum[tok[1]]; return J(200, { ok: true }, { "set-cookie": "ake_s=; Max-Age=0; Path=/" }); }
    if (!kid && p.startsWith("/api/hesap/")) return J(401, { error: "giris" });
    if (p === "/api/hesap/veri" && q.method === "GET" && S.veriGecikme) await new Promise(z => setTimeout(z, S.veriGecikme));
    if (p === "/api/hesap/veri" && q.method === "GET") return S.veriGetirHata ? r.destroy() : J(200, { alanlar: S.veri[kid] || {} });
    if (p.startsWith("/api/hesap/veri/") && q.method === "PUT") {
      S.putSayisi++; if (S.putGecikme) await new Promise(z => setTimeout(z, S.putGecikme)); if (S.putHata) return J(503, { error: "gecici" });
      const a = p.split("/").pop(), o = JSON.parse(g), d = S.veri[kid] = S.veri[kid] || {}; if (d[a] && d[a]._u > o._u) return J(409, { error: "eski" }); d[a] = o; return J(200, { ok: true }); }
    if (p.startsWith("/api/")) return J(200, { sorular: [], s: 0 });
    r.writeHead(404); r.end(); }); }).listen(0);
  S.port = srv.address().port; S.kapat = () => srv.close(); S.ad = (k, alan = "profile") => S.veri[k] && S.veri[k][alan] && S.veri[k][alan].profile && S.veri[k][alan].profile.name; return S;
}
export async function tarayici(init, ek = {}) {
  const require = createRequire(process.cwd() + "/"), pw = require("playwright");
  const br = await pw.chromium.launch({ executablePath: process.env.CHROME_YOLU || undefined, args: ["--no-sandbox", ...(ek.args || [])] });
  const c = await br.newContext({ viewport: { width: 1280, height: 900 } });
  await c.route(/https:\/\/(fonts\.|static\.cloudflare).*/, r => r.fulfill({ status: 200, body: "", contentType: "text/css" }));
  const sf = await c.newPage(); const hatalar = []; sf.on("pageerror", e => hatalar.push(String(e)));
  await sf.addInitScript(() => { try { if (!sessionStorage.getItem("__ilk")) { sessionStorage.setItem("__ilk", "1"); } localStorage.setItem("ake.intro", "1"); localStorage.setItem("ake.intro3d", "1"); } catch (e) { } });
  if (init) await sf.addInitScript(init);
  return { br, c, sf, hatalar, kapat: () => br.close() };
}
export const giris = (sf, e) => sf.evaluate(async e => { const { r, j } = await hesapIstek("kod-dogrula", { method: "POST", body: JSON.stringify({ eposta: e, kod: "12345678" }) }); await girisSonrasi(j); await new Promise(z => setTimeout(z, 700)); }, e);
export const yaz = (sf, n) => sf.evaluate(n => { S.profile.name = n; touch("profile"); }, n);
export const yerelAd = sf => sf.evaluate(() => S.profile.name);
export const bekle = (sf, ms) => sf.waitForTimeout(ms);
/* Sayfa açılmadan ÖNCE oturum çerezi açık bir kullanıcı (ör. dünden kalan oturum). Sentetik kullanıcı sunucuda oluşturulur. */
export function oturumKur(sv, c, eposta, anaMakine = "127.0.0.1") {
  const k = "u-" + eposta.split("@")[0]; sv.kullanicilar[k] = { id: k, eposta, ad: "", yonetici: false }; sv.oturum["t-" + k] = k;
  return c.addCookies([{ name: "ake_s", value: "t-" + k, url: `http://${anaMakine}:${sv.port}/` }]);
}
