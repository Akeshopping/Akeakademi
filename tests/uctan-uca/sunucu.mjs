// YALITILMIŞ uçtan uca test sunucusu: sitenin KENDİSİ + GERÇEK sunucu kodu (functions/) + bellekte boş veritabanı + YAPAY hesaplar. Production'a, D1'e, gerçek öğrenciye ve dış ağa erişemez.
// Yapay olan yalnız iki şeydir: veritabanı bellektedir; giriş e-postası gönderilmez, kod test tarafından okunur (Resend çağrısı burada yakalanır). Kod üretimi, sınırlar ve doğrulama gerçektir.
// Tek başına: node tests/uctan-uca/sunucu.mjs 8790     (site: http://127.0.0.1:8790 · Android emülatörü: http://10.0.2.2:8790)
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath, pathToFileURL } from "node:url"; import { execFileSync } from "node:child_process";
import { d1 } from "../yardim/soru-v2.mjs"; import { soruSema } from "../../lib/ortak.js"; import { SEMA_SQL } from "../../lib/soru-api.js"; import { soruKanonikSema } from "../../lib/soru-kanonik.js"; import { bankaCikar } from "../../fabrika/web-banka-uret.mjs"; import { konuSemaKur } from "../yardim/konu-sema.mjs";
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), TUR = { html: "text/html; charset=utf-8", js: "text/javascript", css: "text/css", webp: "image/webp", png: "image/png", svg: "image/svg+xml", webmanifest: "application/json", woff2: "font/woff2" };
export const ESKI_SURUM = "f390054bb3906aedc6faeb73b0e662fa2bfa3d0c";   // canlıdaki sürüm: açık kalmış eski sekme
const git = (...a) => execFileSync("git", a, { cwd: KOK, maxBuffer: 1 << 26, stdio: ["ignore", "pipe", "ignore"] });
/* Uygulamadaki soru testi şıkları ekrandaki metinden tanır: biyolojide yalnız düz metinli sorular sunulur, işaretli olanlar bu bellek içi havuzda beklemededir. */
export const duzMu = q => !q.p && !/[\^_{}\\<>*₀-₉⁰-⁹]/.test(q.o.join("") + q.q) && q.o.every(x => x.length < 50) && new Set(q.o).size === 5;
export async function baslat({ port = 0, vt } = {}) {   // vt: test veritabanı dosyası (yalnız sürüm geçişi provası); dosya doluysa olduğu gibi kullanılır
  const DB = d1(vt), dolu = !!DB.db.prepare("SELECT 1 FROM sqlite_master WHERE name = 'soru'").get(), env = { DB, AKE_GIZLI: "uctan-uca", RESEND_API_KEY: "yapay", AKE_SORU_V2: "1" }, kodlar = {}, gercekFetch = globalThis.fetch;
  globalThis.fetch = async (a, o = {}) => {
    const u = String(a && a.url || a); if (u !== "https://api.resend.com/emails") throw new Error("uçtan uca testte dış ağ kapalı: " + u);
    const m = JSON.parse(o.body); if (!m.to.every(x => x.endsWith("@ornek.com"))) throw new Error("yapay olmayan e-posta: gönderilmez"); kodlar[m.to[0]] = /\b(\d{8})\b/.exec(m.text)[1]; return new Response("{}", { status: 200 }); };
  const ROTA = {}; const tara = (d, on) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const y = path.join(d, f.name); if (f.isDirectory()) tara(y, on + "/" + f.name); else if (f.name === "[[yol]].js") ROTA[on + "/*"] = y; else if (!f.name.startsWith("_") && f.name.endsWith(".js")) ROTA[on + "/" + f.name.slice(0, -3)] = y; } }; tara(path.join(KOK, "functions/api"), "/api");
  const mod = {}; for (const [k, y] of Object.entries(ROTA)) mod[k] = await import(pathToFileURL(y).href);
  const { onRequest: koruma } = await import(pathToFileURL(path.join(KOK, "functions/_middleware.js")).href);
  const calis = async (istek, u) => { const k = mod[u.pathname] ? u.pathname : Object.keys(mod).filter(x => x.endsWith("/*")).find(x => u.pathname.startsWith(x.slice(0, -1))); if (!k) return new Response("yok", { status: 404 });
    return mod[k].onRequest({ request: istek, env, params: { yol: k.endsWith("/*") ? u.pathname.slice(k.length - 1).split("/") : [] }, waitUntil(p) { Promise.resolve(p).catch(() => { }); }, next: async () => new Response("yok", { status: 404 }) }); };
  if (!dolu) { await calis(new Request("http://127.0.0.1/api/hesap/ben"), new URL("http://127.0.0.1/api/hesap/ben")); await soruSema(env); await soruKanonikSema(DB); for (const q of SEMA_SQL) DB.db.exec(q); konuSemaKur(DB); for (const f of fs.readdirSync(path.join(KOK, "migrations")).filter(f => f.endsWith(".sql")).sort()) try { DB.db.exec(fs.readFileSync(path.join(KOK, "migrations", f), "utf8")); } catch (e) { if (!/duplicate column|already exists/.test(e.message)) throw e; } }
  /* Sayfaya gömülü soruların aynısı, yalnız BU bellek içi veritabanında "onaylı" sayılır (gerçek havuzun yayın durumuna dokunmaz) */
  const BANKA = bankaCikar(), ins = DB.db.prepare("INSERT INTO soru (id, s, t, d, json, durum, tarih, karar, kaynak, rk, h, govde, a, x) VALUES (?, ?, ?, ?, NULL, ?, 0, 0, 'gomulu', ?, ?, ?, ?, ?)");
  if (!dolu) { DB.db.exec("BEGIN"); BANKA.forEach((q, i) => ins.run(q.id, q.s, q.t, q.d, q.s === "biyoloji" && !duzMu(q) ? "banka" : "onayli", (i * 2654435761) % 2147483647, "h-" + q.id, JSON.stringify({ ...(q.p ? { p: q.p } : {}), q: q.q, o: q.o }), q.a, q.x)); DB.db.exec("COMMIT"); }
  let ESKI = null; const eskiSayfa = () => { if (!ESKI) try { ESKI = git("show", ESKI_SURUM + ":index.html"); } catch (e) { git("fetch", "--depth=1", "--no-tags", "origin", ESKI_SURUM); ESKI = git("show", ESKI_SURUM + ":index.html"); } return ESKI; };
  const asama = new Set(), kesinti = [], kapali = new Set(), gunluk = []; const kimlik = q => (/^Dart/i.test(q.headers["user-agent"] || "") ? "mobil" : "web");
  const kisi = e => DB.db.prepare("SELECT id FROM kullanici WHERE eposta = ?").get(e), belge = e => { const k = kisi(e), o = {}; if (k) for (const r of DB.db.prepare("SELECT alan, json, u FROM veri WHERE kid = ?").all(k.id)) o[r.alan] = { ...JSON.parse(r.json), __u: r.u }; return o; };
  /* test kumandası: yalnız bu dosyada vardır, yayımlanan sitede böyle bir uç yoktur */
  const kumanda = {
    kod: async p => { for (let i = 0; i < 100 && !kodlar[p.eposta]; i++) await new Promise(z => setTimeout(z, 100)); const k = kodlar[p.eposta]; delete kodlar[p.eposta]; return { kod: k || "" }; },
    beklemesiz: async p => { DB.db.prepare("UPDATE giris SET son_gonderim = 0 WHERE eposta = ?").run(p.eposta); return {}; },   // ikinci cihazda giriş: 60 saniyelik gerçek bekleme beklenmesin
    premium: async p => { const k = kisi(p.eposta).id; DB.db.prepare("INSERT OR REPLACE INTO kod (anahtar, kid, plan, bitis, tarih) VALUES (?, ?, 'premium', '2999-01-01', 0)").run("P" + k, k); return {}; },
    veri: async p => belge(p.eposta), soru: async p => { const q = BANKA.find(x => x.id === p.id); return { ...q }; },
    cevaplar: async p => ({ satir: DB.db.prepare("SELECT c.oturum, c.soru_id, c.secim, c.dogru, o.mod FROM soru_oturum_soru c JOIN soru_oturum o ON o.id = c.oturum WHERE o.kid = ? AND c.secim IS NOT NULL").all(kisi(p.eposta).id) }),
    oturum: async p => { const o = DB.db.prepare("SELECT id FROM soru_oturum WHERE kid = ? AND mod = 'practice' AND id IN (SELECT oturum FROM soru_oturum_soru) ORDER BY olusturma DESC").all(kisi(p.eposta).id).map(x => DB.db.prepare("SELECT soru_id, sira FROM soru_oturum_soru WHERE oturum = ? ORDER BY sira").all(x.id).map(y => y.soru_id)); return { sorular: o.find(x => x.length === 3) || [] }; },
    dusur: async p => { const k = kisi(p.eposta).id; const o = DB.db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='oturum'").get(); if (o) DB.db.prepare("DELETE FROM oturum WHERE kid = ?").run(k); return {}; },
    kes: async p => { kesinti.push({ kim: p.kim || "web", yol: new RegExp(p.yol), m: p.m || "", tur: p.tur || "yanit", n: +p.n || 1 }); return {}; }, kesinti: async () => ({ kalan: kesinti.reduce((a, k) => a + k.n, 0) }),
    baglanti: async p => { p.acik === "1" ? kapali.delete(p.kim) : kapali.add(p.kim); return {}; },
    koy: async p => { asama.add(p.ad); console.log("  · aşama: " + p.ad); return {}; }, bekle: async p => { for (let i = 0; i < 250 && !asama.has(p.ad); i++) await new Promise(z => setTimeout(z, 100)); return { geldi: asama.has(p.ad) }; }, gunluk: async () => gunluk
  };
  const srv = http.createServer((q, r) => { const g = []; q.on("data", x => g.push(x)); q.on("end", async () => { try {
    const u = new URL(q.url, "http://" + (q.headers.host || "127.0.0.1")), kim = kimlik(q);
    if (u.pathname.startsWith("/__test/")) { const f = kumanda[u.pathname.slice(8)]; r.writeHead(f ? 200 : 404, { "content-type": "application/json" }); return r.end(JSON.stringify(f ? await f(Object.fromEntries(u.searchParams)) : {})); }
    if (u.pathname.startsWith("/api/")) {
      const k = kesinti.find(k => k.n > 0 && k.kim === kim && k.yol.test(u.pathname) && (!k.m || k.m === q.method));
      if (kapali.has(kim) || (k && k.tur === "istek")) { if (k && !kapali.has(kim)) k.n--; gunluk.push([kim, q.method, u.pathname, "KESİK"]); return q.socket.destroy(); }
      const b = { ...q.headers, "cf-connecting-ip": kim === "mobil" ? "10.1.1.1" : "10.1.1.2" }; delete b.connection; delete b["transfer-encoding"]; delete b["content-length"]; delete b.upgrade; delete b["keep-alive"];
      const y = await calis(new Request(u, { method: q.method, headers: b, body: ["GET", "HEAD"].includes(q.method) ? undefined : Buffer.concat(g) }), u); const v = Buffer.from(await y.arrayBuffer()); gunluk.push([kim, q.method, u.pathname, y.status]);
      if (k && k.tur === "yanit") { k.n--; gunluk.push([kim, q.method, u.pathname, "YANIT KAYIP"]); return q.socket.destroy(); }
      const h = {}; y.headers.forEach((d, a) => { if (a !== "set-cookie") h[a] = d; }); const c = y.headers.getSetCookie(); if (c.length) h["set-cookie"] = c; r.writeHead(y.status, h); return r.end(v);
    }
    const kor = await koruma({ request: new Request(u), next: () => null }); if (kor) { r.writeHead(kor.status); return r.end(); }
    if ((u.pathname === "/" || u.pathname === "/index.html") && /eski=1/.test(q.headers.cookie || "")) { r.writeHead(200, { "content-type": TUR.html }); return r.end(eskiSayfa()); }
    const f = path.join(KOK, u.pathname === "/" ? "index.html" : decodeURIComponent(u.pathname)); if (!f.startsWith(KOK) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { "content-type": TUR[path.extname(f).slice(1)] || "application/octet-stream" }); r.end(fs.readFileSync(f));
  } catch (e) { console.error("sunucu:", q.method, q.url, e); try { r.writeHead(500); r.end(); } catch (x) { } } }); });
  /* Node boştaki bağlantıyı 5-6 saniyede kapatır; uygulama (Dart) aynı bağlantıyı 15 saniye saklar. İstek tam kapanırken giderse "sunucudan cevap alınamadı" olur (iPhone simülatörü, koşu 51821897016: iki kod denemesi arası).
     Canlıdaki Cloudflare boştaki bağlantıyı dakikalarca tutar; burada da istemciden uzun tutulur. Kopan bağlantı günlüğe düşer: yinelenirse nedeni görülür. */
  srv.keepAliveTimeout = 75000; srv.on("clientError", (e, y) => { gunluk.push(["bağlantı", "", "", e.code || e.message]); console.log("  · bağlantı hatası: " + (e.code || e.message)); y.destroy(); });
  await new Promise(o => srv.listen(port, "127.0.0.1", o)); const adres = "http://127.0.0.1:" + srv.address().port;
  return { adres, DB, BANKA, kumanda, asama, gunluk, belge, kapat: () => { globalThis.fetch = gercekFetch; srv.closeAllConnections(); srv.close(); } };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { const s = await baslat({ port: +process.argv[2] || 8790 }); console.log("uçtan uca test sunucusu: " + s.adres); }
