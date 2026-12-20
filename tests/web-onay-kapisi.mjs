// Web istemcisi eğitmen onayı kapısı: sayfa paketindeki gömülü BANK yalnız sunucunun 'izinli' dediği kimliklerle görünür.
// Gerçek Chromium + gerçek index.html + SENTETİK arka uç. Bu test tests/yardim/izinli-onyukle.mjs'yi KULLANMAZ.
// Çalıştırma: CHROME_YOLU=/usr/bin/google-chrome node tests/web-onay-kapisi.mjs
import { createRequire } from "module"; import http from "node:http"; import { readFileSync } from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const require = createRequire(process.cwd() + "/"); const pw = require("playwright");
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), INDEX = readFileSync(KOK + "/index.html");
let izinliYanit = null, durum = 200;   // sunucunun döneceği izinli liste (null → alan hiç yok)
const srv = http.createServer((q, r) => { q.resume(); q.on("end", () => {
  const p = q.url.split("?")[0], J = (k, o) => { r.writeHead(k, { "content-type": "application/json" }); r.end(JSON.stringify(o)); };
  if (p === "/") { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); return r.end(INDEX); }
  if (p === "/api/hesap/ben") return J(401, { error: "giris", ayar: { google: false, eposta: true } });
  if (p === "/api/sorular") return durum !== 200 ? J(durum, {}) : J(200, izinliYanit === null ? { sorular: [] } : { sorular: [], izinli: izinliYanit });
  if (p.startsWith("/api/")) return J(200, {});
  r.writeHead(404); r.end(); }); }).listen(0);
const PORT = srv.address().port;
const br = await pw.chromium.launch({ executablePath: process.env.CHROME_YOLU || undefined, args: ["--no-sandbox"] });
let kalan = 0; const ok = (c, m) => { console.log((c ? "GEÇTİ " : "KALDI ") + m); if (!c) kalan = 1; };
async function ac(onYukle) {
  const c = await br.newContext({ serviceWorkers: "block", viewport: { width: 390, height: 844 } }); const p = await c.newPage();
  await p.addInitScript(() => { localStorage.setItem("ake.intro", "1"); });
  if (onYukle) await p.addInitScript(onYukle);
  await p.goto(`http://127.0.0.1:${PORT}/#bugun`); await p.waitForTimeout(2500); return { c, p };
}
const say = p => p.evaluate(() => ({ bank: BANK.length, tum: BANK_TUM.length, ids: BANK.map(q => q.id) }));
{ izinliYanit = null; durum = 503; const { c, p } = await ac(); const s = await say(p);   // 1) ilk ziyaret + sunucu yok → hiçbiri
  ok(s.tum > 500 && s.bank === 0, `ilk ziyaret, liste yok: gömülü ${s.tum} sorunun 0'ı gösterilir (gösterilen ${s.bank})`); await c.close(); }
{ izinliYanit = ["turkce-1", "mat-3", "yok-kimlik"]; durum = 200; const { c, p } = await ac(); const s = await say(p);   // 2) sunucu 2 gömülü kimliği onayladı
  ok(s.bank === 2 && s.ids.includes("turkce-1") && s.ids.includes("mat-3"), `yalnız onaylı gömülü kimlikler görünür (${s.ids.join()})`);
  const kayit = await p.evaluate(() => JSON.parse(localStorage.getItem("ake.izinli"))); ok(kayit.length === 3, "son bilinen liste saklandı"); await c.close(); }
{ izinliYanit = ["turkce-1"]; durum = 200; const { c, p } = await ac(); await p.evaluate(() => { });   // 3) sonra sunucu hata verirse önbellek korunur, genişlemez
  durum = 503; await p.reload(); await p.waitForTimeout(2500); const s = await say(p);
  ok(s.bank === 1 && s.ids[0] === "turkce-1", `sunucu hatasında son bilinen liste korunur, genişlemez (${s.ids.join()})`); await c.close(); }
{ izinliYanit = []; durum = 200; const { c, p } = await ac(() => { localStorage.setItem("ake.izinli", JSON.stringify(["turkce-1", "turkce-2"])); }); const s = await say(p);   // 4) onay geri çekildi
  ok(s.bank === 0, `sunucu boş liste dönerse (onay geri çekildi) eski önbellek de temizlenir (gösterilen ${s.bank})`); await c.close(); }
{ izinliYanit = null; durum = 200; const { c, p } = await ac(() => { localStorage.setItem("ake.izinli", JSON.stringify(["turkce-1"])); localStorage.setItem("ake.ek", JSON.stringify([{ id: "banka-sizdi", s: "mat", t: "K", q: "Q", o: ["a", "b", "c", "d", "e"] }, { id: "turkce-1", s: "turkce", t: "K", q: "Q", o: ["a", "b", "c", "d", "e"] }])); });
  const e = await p.evaluate(() => ({ ek: EKQ.map(q => q.id) })); ok(!e.ek.includes("banka-sizdi"), `eski önbellekteki onaysız sunucu sorusu EKQ'ya girmez (${e.ek.join()})`); await c.close(); }
await br.close(); srv.close(); process.exit(kalan);
